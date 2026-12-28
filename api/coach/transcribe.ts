import {
  checkRateLimit,
  COACH_MAX_AUDIO_BYTES,
  getAudioAiClient,
  hasConfiguredApiKey,
  parseAudioMimeType,
  readJsonBody,
  sendJson,
  setSecurityHeaders,
  type VercelRequest,
  type VercelResponse,
} from '../_lib/coachShared.js';

export default async function handler(req: VercelRequest, res: VercelResponse): Promise<void> {
  setSecurityHeaders(res);

  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    sendJson(res, 405, { error: 'Method not allowed.' });
    return;
  }

  if (!checkRateLimit('transcribe', req, 20, 60_000)) {
    sendJson(res, 429, {
      error: 'Too many voice recordings. Please wait a moment and try again.',
    });
    return;
  }

  if (!hasConfiguredApiKey()) {
    sendJson(res, 503, {
      error:
        'Voice transcription is not connected yet because GEMINI_API_KEY has not been configured.',
    });
    return;
  }

  let rawBody: unknown;
  try {
    rawBody = await readJsonBody(req, 5 * 1024 * 1024);
  } catch (err) {
    const isTooLarge = err instanceof Error && err.message === 'PAYLOAD_TOO_LARGE';
    sendJson(res, isTooLarge ? 413 : 400, {
      error: isTooLarge
        ? 'That recording is too large. Please keep spoken questions under about a minute.'
        : 'Invalid JSON request body.',
    });
    return;
  }

  const body = rawBody as { audioBase64?: unknown; mimeType?: unknown } | undefined;
  const mimeType = parseAudioMimeType(body?.mimeType);
  if (!mimeType) {
    sendJson(res, 400, { error: 'Unsupported audio recording format.' });
    return;
  }

  if (typeof body?.audioBase64 !== 'string' || !body.audioBase64.trim()) {
    sendJson(res, 400, { error: 'No recorded audio was received.' });
    return;
  }

  const cleanBase64 = body.audioBase64.replace(/^data:[^;]+;base64,/, '').trim();
  const estimatedBytes = Math.floor((cleanBase64.length * 3) / 4);
  if (estimatedBytes <= 0 || estimatedBytes > COACH_MAX_AUDIO_BYTES) {
    sendJson(res, 400, {
      error: 'That recording is too long. Please keep spoken questions under about a minute.',
    });
    return;
  }

  try {
    const audioAi = getAudioAiClient();
    const interaction = await audioAi.interactions.create({
      model: 'gemini-3.5-transcribe',
      input: [
        {
          type: 'audio',
          data: cleanBase64,
          mime_type: mimeType,
        },
        {
          type: 'text',
          text: 'Transcribe this spoken math question accurately. Return only the spoken words cleanly without quotes or commentary.',
        },
      ],
      store: false,
    });

    const transcript = (interaction.output_text || '').trim();
    if (!transcript) {
      sendJson(res, 422, {
        error: 'I could not catch that clearly. Please try speaking a little closer to your microphone.',
      });
      return;
    }

    sendJson(res, 200, { transcript });
  } catch (err) {
    console.error('[api/coach/transcribe] Gemini error:', err instanceof Error ? err.message : err);
    sendJson(res, 502, {
      error: 'Could not transcribe your voice note right now. You can also type your question.',
    });
  }
}
