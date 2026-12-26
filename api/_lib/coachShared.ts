import { GoogleGenAI } from '@google/genai';
import type { IncomingMessage, ServerResponse } from 'node:http';

export interface VercelRequest extends IncomingMessage {
  body?: unknown;
  query?: Record<string, string | string[] | undefined>;
}

export type VercelResponse = ServerResponse & {
  status?: (code: number) => VercelResponse;
  json?: (body: unknown) => VercelResponse;
};

export interface CoachHistoryTurn {
  role: 'user' | 'model';
  text: string;
}

export interface CoachContext {
  screenLabel: string;
  lessonId?: number;
  lessonTitle?: string;
  lessonIdea?: string;
  trackName?: string;
  gradeLabel?: string;
}

export interface CoachRequestPayload {
  message: string;
  history: CoachHistoryTurn[];
  context: CoachContext;
}

export const COACH_MAX_MESSAGE_LENGTH = 1200;
export const COACH_MAX_HISTORY_TURNS = 8;
export const COACH_MAX_TURN_TEXT = 2000;
export const COACH_MAX_AUDIO_BYTES = 3 * 1024 * 1024;
export const COACH_MAX_SPEECH_LENGTH = 1600;

const ALLOWED_AUDIO_MIME_TYPES = new Set([
  'audio/webm',
  'audio/mp4',
  'audio/ogg',
  'audio/wav',
  'audio/mpeg',
  'audio/mp3',
  'audio/x-m4a',
  'audio/aac',
]);

let cachedAi: GoogleGenAI | null = null;
let cachedAudioAi: GoogleGenAI | null = null;

export function hasConfiguredApiKey(): boolean {
  const key = process.env.GEMINI_API_KEY;
  return Boolean(key && key.trim() && key.trim() !== 'MY_GEMINI_API_KEY');
}

export function getAiClient(): GoogleGenAI {
  if (!cachedAi) {
    cachedAi = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
      httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
    });
  }
  return cachedAi;
}

export function getAudioAiClient(): GoogleGenAI {
  if (!cachedAudioAi) {
    cachedAudioAi = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
      apiVersion: 'v1beta',
      httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
    });
  }
  return cachedAudioAi;
}

const rateBuckets = new Map<string, number[]>();

export function checkRateLimit(bucket: string, req: VercelRequest, maxRequests: number, windowMs: number): boolean {
  const forwarded = req.headers['x-forwarded-for'];
  const ip =
    (Array.isArray(forwarded) ? forwarded[0] : forwarded?.split(',')[0]?.trim()) ||
    req.socket?.remoteAddress ||
    'unknown';
  const key = `${bucket}:${ip}`;
  const now = Date.now();
  const recent = (rateBuckets.get(key) || []).filter((ts) => now - ts < windowMs);
  if (recent.length >= maxRequests) {
    return false;
  }
  recent.push(now);
  rateBuckets.set(key, recent);
  if (rateBuckets.size > 2000) {
    for (const [k, timestamps] of rateBuckets.entries()) {
      if (timestamps.every((ts) => now - ts >= windowMs)) {
        rateBuckets.delete(k);
      }
    }
  }
  return true;
}

export function setSecurityHeaders(res: ServerResponse): void {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
}

export function sendJson(res: ServerResponse, statusCode: number, payload: unknown): void {
  res.statusCode = statusCode;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.end(JSON.stringify(payload));
}

export async function readJsonBody(req: VercelRequest, maxBytes: number): Promise<unknown> {
  if (req.body !== undefined && req.body !== null) {
    if (typeof req.body === 'string') {
      if (Buffer.byteLength(req.body, 'utf8') > maxBytes) {
        throw new Error('PAYLOAD_TOO_LARGE');
      }
      return JSON.parse(req.body);
    }
    return req.body;
  }

  return new Promise((resolve, reject) => {
    const chunks: Buffer[] = [];
    let total = 0;
    req.on('data', (chunk: Buffer) => {
      total += chunk.length;
      if (total > maxBytes) {
        reject(new Error('PAYLOAD_TOO_LARGE'));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => {
      if (total === 0) {
        resolve({});
        return;
      }
      try {
        resolve(JSON.parse(Buffer.concat(chunks).toString('utf8')));
      } catch {
        reject(new Error('INVALID_JSON'));
      }
    });
    req.on('error', reject);
  });
}

function clampString(value: unknown, maxLen: number): string {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLen);
}

export function validateCoachRequest(
  body: unknown
): { ok: true; value: CoachRequestPayload } | { ok: false; error: string } {
  if (!body || typeof body !== 'object') {
    return { ok: false, error: 'Please send a question for your math coach.' };
  }
  const rawMessage = (body as { message?: unknown }).message;
  if (typeof rawMessage !== 'string') {
    return { ok: false, error: 'Your question needs to be text or a voice transcript.' };
  }
  const message = rawMessage.trim();
  if (!message) {
    return { ok: false, error: 'Type or speak a math question first.' };
  }
  if (message.length > COACH_MAX_MESSAGE_LENGTH) {
    return {
      ok: false,
      error: `Please keep each question under ${COACH_MAX_MESSAGE_LENGTH} characters.`,
    };
  }

  const rawHistory = (body as { history?: unknown }).history;
  const history: CoachHistoryTurn[] = [];
  if (Array.isArray(rawHistory)) {
    for (const item of rawHistory) {
      if (!item || typeof item !== 'object') continue;
      const role = (item as { role?: unknown }).role;
      const text = clampString((item as { text?: unknown }).text, COACH_MAX_TURN_TEXT);
      if ((role === 'user' || role === 'model') && text.length > 0) {
        history.push({ role, text });
      }
    }
  }

  const rawCtx = (body as { context?: unknown }).context;
  const src = rawCtx && typeof rawCtx === 'object' ? (rawCtx as Record<string, unknown>) : {};
  const context: CoachContext = {
    screenLabel: clampString(src.screenLabel, 80) || 'Math Compass',
  };
  if (
    typeof src.lessonId === 'number' &&
    Number.isInteger(src.lessonId) &&
    src.lessonId >= 0 &&
    src.lessonId <= 999
  ) {
    context.lessonId = src.lessonId;
  }
  const lessonTitle = clampString(src.lessonTitle, 120);
  if (lessonTitle) context.lessonTitle = lessonTitle;
  const lessonIdea = clampString(src.lessonIdea, 320);
  if (lessonIdea) context.lessonIdea = lessonIdea;
  const trackName = clampString(src.trackName, 80);
  if (trackName) context.trackName = trackName;
  const gradeLabel = clampString(src.gradeLabel, 80);
  if (gradeLabel) context.gradeLabel = gradeLabel;

  return {
    ok: true,
    value: {
      message,
      history: history.slice(-COACH_MAX_HISTORY_TURNS),
      context,
    },
  };
}

export function buildCoachSystemPrompt(context: CoachContext): string {
  const lines: string[] = [
    'You are the learner’s personal Math Coach, Teacher, and Mentor inside Math Compass.',
    'Voice & wording:',
    '- Speak naturally, warmly, and clearly—like a patient, sharp real-life tutor sitting right next to the learner.',
    '- Jump straight into the helpful explanation. Skip filler openers like "Great question!", "Certainly!", "Let’s dive in!", or "Of course!".',
    '- Use plain, everyday English before any math rule or vocabulary word. Write short sentences that sound natural when read aloud.',
    '- Never shame gaps, stay calm, and keep explanations crisp and uncluttered (usually 2–4 short sentences, or a clean 3–4 step list for multi-step problems).',
    '- Write clean readable math using natural symbols like ×, ÷, −, ², √, π, ≤, ≥, ≠, or simple fractions like 3/4. Do not use LaTeX dollar signs or backslashes.',
    '- Use **bold** sparingly—only for the key idea or final answer.',
    'Teaching approach:',
    '- When a learner is stuck on a problem, give the clear first step and a quick hint, then ask them to try the next step.',
    '- When they ask for a full walkthrough or answer, show every step cleanly with simple reasoning, state the final answer plainly, and offer one quick tip to remember it.',
    '- When they ask "why" a rule works, give one vivid everyday comparison and one tiny example with small numbers.',
    '- When they ask for a quiz question, give one fair question at their level and wait for their answer.',
    '- End most replies with one short, natural check-in question (for example: "Want to try one like that?" or "Does that step click?").',
    '- If they drift far off topic, gently bring the focus back to math learning.',
  ];

  const contextLines: string[] = [`Current screen: ${context.screenLabel}.`];
  if (context.trackName) contextLines.push(`Course: ${context.trackName}.`);
  if (context.lessonTitle) contextLines.push(`Lesson: ${context.lessonTitle}.`);
  if (context.lessonIdea) contextLines.push(`Core idea: ${context.lessonIdea}`);
  if (context.gradeLabel) contextLines.push(`Learner level: ${context.gradeLabel}.`);

  return `${lines.join('\n')}\n\nContext:\n${contextLines.join('\n')}`;
}

export function buildCoachInputPrompt(message: string, history: CoachHistoryTurn[]): string {
  if (history.length === 0) return message;
  const transcript = history
    .map((turn) => (turn.role === 'user' ? `Learner: ${turn.text}` : `Coach: ${turn.text}`))
    .join('\n\n');
  return `Recent conversation:\n${transcript}\n\nLearner now says:\n${message}`;
}

export function parseAudioMimeType(raw: unknown): string | null {
  if (typeof raw !== 'string') return null;
  const base = raw.split(';')[0].trim().toLowerCase();
  if (!ALLOWED_AUDIO_MIME_TYPES.has(base)) return null;
  if (base === 'audio/x-m4a') return 'audio/mp4';
  if (base === 'audio/mp3') return 'audio/mpeg';
  return base;
}

export function stripMarkdownForSpeech(text: string): string {
  return text
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/\*([^*]+)\*/g, '$1')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/^#{1,6}\s+/gm, '')
    .replace(/^\s*[-•]\s+/gm, '')
    .replace(/sqrt\(([^)]+)\)/gi, 'square root of $1')
    .replace(/√\s*\(([^)]+)\)/g, 'square root of $1')
    .replace(/√\s*(\d+|[a-zA-Z])/g, 'square root of $1')
    .replace(/([a-zA-Z0-9)])\s*\^2\b/g, '$1 squared')
    .replace(/([a-zA-Z0-9)])\s*\^3\b/g, '$1 cubed')
    .replace(/([a-zA-Z0-9)])²/g, '$1 squared')
    .replace(/([a-zA-Z0-9)])³/g, '$1 cubed')
    .replace(/([a-zA-Z0-9)])\s*\^\s*(\d+|[a-zA-Z])/g, '$1 to the power of $2')
    .replace(/π/g, ' pi ')
    .replace(/≠/g, ' is not equal to ')
    .replace(/≤/g, ' is less than or equal to ')
    .replace(/≥/g, ' is greater than or equal to ')
    .replace(/≈/g, ' is approximately ')
    .replace(/×/g, ' times ')
    .replace(/÷/g, ' divided by ')
    .replace(/−/g, ' minus ')
    .replace(/±/g, ' plus or minus ')
    .replace(/\s*=\s*/g, ' equals ')
    .replace(/(\d+)\s*\/\s*(\d+)/g, '$1 over $2')
    .replace(/\s+/g, ' ')
    .trim();
}

export function formatCoachErrorMessage(err: unknown): { status: number; message: string } {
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
