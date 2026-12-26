import 'dotenv/config';
import { GoogleGenAI } from '@google/genai';
import express, { type NextFunction, type Request, type Response } from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import {
  buildCoachInputPrompt,
  buildCoachSystemPrompt,
  COACH_MAX_AUDIO_BYTES,
  COACH_MAX_SPEECH_LENGTH,
  parseAudioMimeType,
  stripMarkdownForSpeech,
  validateCoachRequest,
} from './src/math/coachValidation.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PORT = Number(process.env.PORT) || 3000;
const isProduction = process.env.NODE_ENV === 'production';

// Shared module-scope Gemini clients (API key stays strictly server-side).
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: { 'User-Agent': 'aistudio-build' },
  },
});

// Audio transcription and TTS require v1beta (@google/genai >= 3.0 defaults to v1).
const audioAi = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  apiVersion: 'v1beta',
  httpOptions: {
    headers: { 'User-Agent': 'aistudio-build' },
  },
});

function createRateLimiter(maxRequests: number, windowMs: number) {
  const hits = new Map<string, number[]>();
  return (req: Request, res: Response, next: NextFunction) => {
    const key = req.ip || req.socket.remoteAddress || 'unknown';
    const now = Date.now();
    const recent = (hits.get(key) || []).filter((ts) => now - ts < windowMs);
    if (recent.length >= maxRequests) {
      res.status(429).json({
        error: 'You are asking questions very quickly. Take a short breath and try again in a moment.',
      });
      return;
    }
    recent.push(now);
    hits.set(key, recent);
    if (hits.size > 2000) {
      for (const [k, timestamps] of hits.entries()) {
        if (timestamps.every((ts) => now - ts >= windowMs)) {
          hits.delete(k);
        }
      }
    }
    next();
  };
}

function hasConfiguredApiKey(): boolean {
  const key = process.env.GEMINI_API_KEY;
  return Boolean(key && key.trim() && key.trim() !== 'MY_GEMINI_API_KEY');
}

function formatCoachErrorMessage(err: unknown): { status: number; message: string } {
  const status =
    typeof err === 'object' && err !== null && 'status' in err
      ? Number((err as { status?: unknown }).status)
      : 500;
  if (status === 429) {
    return {
      status: 429,
      message: 'The coach is busy right now. Please pause a few seconds and try again.',
    };
  }
  return {
    status: 502,
    message: 'Could not reach your Math Coach right now. Please try again in a moment.',
  };
}

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);

  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    next();
  });

  const coachRateLimit = createRateLimiter(30, 60_000);
  const transcribeRateLimit = createRateLimiter(20, 60_000);
  const speakRateLimit = createRateLimiter(30, 60_000);

  // Supports both real-time SSE streaming (for instant word-by-word replies)
  // and standard JSON response when stream is not requested.
  app.post(
    '/api/coach',
    coachRateLimit,
    express.json({ limit: '100kb' }),
    async (req: Request, res: Response) => {
      if (!hasConfiguredApiKey()) {
        res.status(503).json({
          error:
            'Your Math Coach is not connected yet because the server API key has not been configured.',
        });
        return;
      }

      const validated = validateCoachRequest(req.body);
      if (!validated.ok) {
        res.status(400).json({ error: validated.error });
        return;
      }

      const { message, history, context } = validated.value;
      const bodyStreamFlag = (req.body as { stream?: unknown } | undefined)?.stream;
      const wantsStream =
        bodyStreamFlag === true ||
        (bodyStreamFlag !== false && Boolean(req.headers.accept?.includes('text/event-stream')));

      if (wantsStream) {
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
          res.status(502).json({
            error: 'Your coach could not finish that thought. Please try asking again.',
          });
          return;
        }

        res.json({ reply });
      } catch (err) {
        console.error('[api/coach] Gemini error:', err instanceof Error ? err.message : err);
        const info = formatCoachErrorMessage(err);
        res.status(info.status).json({ error: info.message });
      }
    }
  );

  // Natural human-sounding voice read-aloud powered by gemini-3.8-flash-lite-tts (unary WAV).
  app.post(
    '/api/coach/speak',
    speakRateLimit,
    express.json({ limit: '50kb' }),
    async (req: Request, res: Response) => {
      if (!hasConfiguredApiKey()) {
        res.status(503).json({ error: 'Voice synthesis is not connected.' });
        return;
      }

      const rawText = (req.body as { text?: unknown } | undefined)?.text;
      if (typeof rawText !== 'string' || !rawText.trim()) {
        res.status(400).json({ error: 'Provide text for the coach to speak.' });
        return;
      }

      const cleaned = stripMarkdownForSpeech(rawText).slice(0, COACH_MAX_SPEECH_LENGTH).trim();
      if (!cleaned) {
        res.status(400).json({ error: 'Nothing to read aloud.' });
        return;
      }

      try {
        const interaction = await audioAi.interactions.create({
          model: 'gemini-3.8-flash-lite-tts',
          input: [
            {
              type: 'text',
              text: cleaned,
              annotations: [
                {
                  type: 'speech_metadata',
                  style: 'Warm, calm, encouraging math teacher speaking clearly and naturally at a steady conversational pace',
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
          res.status(502).json({ error: 'Could not generate voice audio right now.' });
          return;
        }

        res.json({
          audioBase64: audio.data,
          mimeType: audio.mime_type || 'audio/wav',
        });
      } catch (err) {
        console.error('[api/coach/speak] Gemini TTS error:', err instanceof Error ? err.message : err);
        res.status(502).json({ error: 'Could not generate voice audio right now.' });
      }
    }
  );

  app.post(
    '/api/coach/transcribe',
    transcribeRateLimit,
    express.json({ limit: '5mb' }),
    async (req: Request, res: Response) => {
      if (!hasConfiguredApiKey()) {
        res.status(503).json({
          error:
            'Voice transcription is not connected yet because the server API key has not been configured.',
        });
        return;
      }

      const body = req.body as { audioBase64?: unknown; mimeType?: unknown } | undefined;
      const mimeType = parseAudioMimeType(body?.mimeType);
      if (!mimeType) {
        res.status(400).json({ error: 'Unsupported audio recording format.' });
        return;
      }

      if (typeof body?.audioBase64 !== 'string' || !body.audioBase64.trim()) {
        res.status(400).json({ error: 'No recorded audio was received.' });
        return;
      }

      const cleanBase64 = body.audioBase64.replace(/^data:[^;]+;base64,/, '').trim();
      const estimatedBytes = Math.floor((cleanBase64.length * 3) / 4);
      if (estimatedBytes <= 0 || estimatedBytes > COACH_MAX_AUDIO_BYTES) {
        res.status(400).json({
          error: 'That recording is too long. Please keep spoken questions under about a minute.',
        });
        return;
      }

      try {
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
          res.status(422).json({
            error: 'I could not catch that clearly. Please try speaking a little closer to your microphone.',
          });
          return;
        }

        res.json({ transcript });
      } catch (err) {
        console.error('[api/coach/transcribe] Gemini error:', err instanceof Error ? err.message : err);
        res.status(502).json({
          error: 'Could not transcribe your voice note right now. You can also type your question.',
        });
      }
    }
  );

  app.use('/api', (_req, res) => {
    res.status(404).json({ error: 'Not found' });
  });

  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: false,
        ws: false,
      },
      appType: 'spa',
    });

    // Vite 8 injects @vite/client even when hmr/ws are false and still tries to
    // open ws://<host>:24678 in middleware mode. Strip only the HMR socket connect
    // call so CSS helpers and error overlays keep working without WebSocket errors.
    app.get('/@vite/client', async (_req, res, next) => {
      try {
        const result = await vite.transformRequest('/@vite/client');
        if (!result?.code) {
          next();
          return;
        }
        const patched = result.code
          .replace(
            'transport.connect(createHMRHandler(handleMessage));',
            '/* HMR WebSocket disabled in Express middleware mode */'
          )
          .replace(
            'else throw new SendBeforeConnectError("send was called before connect");',
            'else return;'
          )
          .replace(
            'else throw new SendBeforeConnectError("invoke was called before connect");',
            'else return undefined;'
          );
        res.setHeader('Content-Type', 'application/javascript; charset=utf-8');
        res.setHeader('Cache-Control', 'no-store');
        res.send(patched);
      } catch (err) {
        next(err);
      }
    });

    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.use((req, res) => {
      const indexHtml = path.join(distDir, 'index.html');
      if (fs.existsSync(indexHtml)) {
        res.sendFile(indexHtml);
      } else {
        res.status(404).send(`Build output missing for ${req.path}`);
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Math Compass server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start Math Compass server:', err);
  process.exit(1);
});
