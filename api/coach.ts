import {
  buildCoachInputPrompt,
  buildCoachSystemPrompt,
  checkRateLimit,
  formatCoachErrorMessage,
  getAiClient,
  hasConfiguredApiKey,
  readJsonBody,
  sendJson,
  setSecurityHeaders,
  validateCoachRequest,
  type VercelRequest,
  type VercelResponse,
} from './_lib/coachShared.js';

export default async function handler(req: VercelRequest, res: VercelResponse): Promise<void> {
  setSecurityHeaders(res);

  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    sendJson(res, 405, { error: 'Method not allowed.' });
    return;
  }

  if (!checkRateLimit('coach', req, 30, 60_000)) {
    sendJson(res, 429, {
      error: 'You are asking questions very quickly. Take a short breath and try again in a moment.',
    });
    return;
  }

  if (!hasConfiguredApiKey()) {
    sendJson(res, 503, {
      error: 'Your Math Coach is not connected yet because GEMINI_API_KEY has not been configured.',
    });
    return;
  }

  let body: unknown;
  try {
    body = await readJsonBody(req, 100 * 1024);
  } catch (err) {
    const isTooLarge = err instanceof Error && err.message === 'PAYLOAD_TOO_LARGE';
    sendJson(res, isTooLarge ? 413 : 400, {
      error: isTooLarge ? 'Request is too large.' : 'Invalid JSON request body.',
    });
    return;
  }

  const validated = validateCoachRequest(body);
  if (!validated.ok) {
    sendJson(res, 400, { error: validated.error });
    return;
  }

  const { message, history, context } = validated.value;
  const bodyStreamFlag = (body as { stream?: unknown } | undefined)?.stream;
  const acceptHeader = String(req.headers.accept || '');
  const wantsStream =
    bodyStreamFlag === true || (bodyStreamFlag !== false && acceptHeader.includes('text/event-stream'));

  const ai = getAiClient();

  if (wantsStream) {
    res.statusCode = 200;
    res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
    res.setHeader('Cache-Control', 'no-cache, no-transform');
    res.setHeader('Connection', 'keep-alive');
    res.setHeader('X-Accel-Buffering', 'no');
    res.flushHeaders?.();

    let clientClosed = false;
    res.on('close', () => {
      if (!res.writableEnded) {
        clientClosed = true;
      }
    });

    const sendEvent = (payload: Record<string, unknown>) => {
      if (!clientClosed && !res.writableEnded) {
        res.write(`data: ${JSON.stringify(payload)}\n\n`);
      }
    };

    try {
      const stream = await ai.interactions.create({
        model: 'gemini-3.5-flash-lite',
        system_instruction: buildCoachSystemPrompt(context),
        input: buildCoachInputPrompt(message, history),
        store: false,
        stream: true,
      });

      let totalText = '';
      for await (const event of stream) {
        if (clientClosed) break;
        if (event.event_type === 'step.delta' && event.delta.type === 'text') {
          const chunk = event.delta.text || '';
          if (chunk) {
            totalText += chunk;
            sendEvent({ type: 'delta', text: chunk });
          }
        }
      }

      if (!clientClosed) {
        const finalReply = totalText.trim();
        if (!finalReply) {
          sendEvent({
            type: 'error',
            error: 'Your coach could not finish that thought. Please try asking again.',
          });
        } else {
          sendEvent({ type: 'done', reply: finalReply });
        }
        res.end();
      }
    } catch (err) {
      console.error('[api/coach stream] Gemini error:', err instanceof Error ? err.message : err);
      if (!clientClosed && !res.writableEnded) {
        const info = formatCoachErrorMessage(err);
        sendEvent({ type: 'error', error: info.message });
        res.end();
      }
    }
    return;
  }

  try {
    const interaction = await ai.interactions.create({
      model: 'gemini-3.5-flash-lite',
      system_instruction: buildCoachSystemPrompt(context),
      input: buildCoachInputPrompt(message, history),
      store: false,
    });

    const reply = (interaction.output_text || '').trim();
    if (!reply) {
      sendJson(res, 502, {
        error: 'Your coach could not finish that thought. Please try asking again.',
      });
      return;
    }

    sendJson(res, 200, { reply });
  } catch (err) {
    console.error('[api/coach] Gemini error:', err instanceof Error ? err.message : err);
    const info = formatCoachErrorMessage(err);
    sendJson(res, info.status, { error: info.message });
  }
}
