import {
  checkRateLimit,
  COACH_MAX_SPEECH_LENGTH,
  getAudioAiClient,
  hasConfiguredApiKey,
  readJsonBody,
  sendJson,
  setSecurityHeaders,
  stripMarkdownForSpeech,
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

  if (!checkRateLimit('speak', req, 30, 60_000)) {
    sendJson(res, 429, {
      error: 'Too many voice requests. Please pause a few seconds and try again.',
    });
    return;
  }

  if (!hasConfiguredApiKey()) {
    sendJson(res, 503, { error: 'Voice synthesis is not connected.' });
    return;
  }

  let body: unknown;
  try {
    body = await readJsonBody(req, 50 * 1024);
  } catch (err) {
    const isTooLarge = err instanceof Error && err.message === 'PAYLOAD_TOO_LARGE';
    sendJson(res, isTooLarge ? 413 : 400, {
      error: isTooLarge ? 'Text is too large.' : 'Invalid JSON request body.',
    });
    return;
  }

  const rawText = (body as { text?: unknown } | undefined)?.text;
  if (typeof rawText !== 'string' || !rawText.trim()) {
    sendJson(res, 400, { error: 'Provide text for the coach to speak.' });
    return;
  }

  const cleaned = stripMarkdownForSpeech(rawText).slice(0, COACH_MAX_SPEECH_LENGTH).trim();
  if (!cleaned) {
    sendJson(res, 400, { error: 'Nothing to read aloud.' });
    return;
  }

  try {
    const audioAi = getAudioAiClient();
    const interaction = await audioAi.interactions.create({
      model: 'gemini-3.8-flash-lite-tts',
      input: [
        {
          type: 'text',
          text: cleaned,
          annotations: [
            {
              type: 'speech_metadata',
              style:
                'Warm, calm, encouraging math teacher speaking clearly and naturally at a steady conversational pace',
            },
          ],
        },
      ],
      response_format: { type: 'audio' },
      generation_config: {
        speech_config: [
          {
            language: 'en-US',
            voice: 'Kore',
          },
        ],
      },
      store: false,
    });

    const audio = interaction.output_audio;
    if (!audio?.data) {
      sendJson(res, 502, { error: 'Could not generate voice audio right now.' });
      return;
    }

    sendJson(res, 200, {
      audioBase64: audio.data,
      mimeType: audio.mime_type || 'audio/wav',
    });
  } catch (err) {
    console.error('[api/coach/speak] Gemini TTS error:', err instanceof Error ? err.message : err);
    sendJson(res, 502, { error: 'Could not generate voice audio right now.' });
  }
}
