export interface CoachMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  viaVoice?: boolean;
  createdAt: number;
}

export interface CoachContext {
  screenLabel: string;
  lessonId?: number;
  lessonTitle?: string;
  lessonIdea?: string;
  trackName?: string;
  gradeLabel?: string;
}

export interface CoachHistoryTurn {
  role: 'user' | 'model';
  text: string;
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

function clampString(value: unknown, maxLen: number): string {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLen);
}

export function sanitizeCoachHistory(raw: unknown): CoachHistoryTurn[] {
  if (!Array.isArray(raw)) return [];
  const out: CoachHistoryTurn[] = [];
  for (const item of raw) {
    if (!item || typeof item !== 'object') continue;
    const role = (item as { role?: unknown }).role;
    const text = clampString((item as { text?: unknown }).text, COACH_MAX_TURN_TEXT);
    if ((role === 'user' || role === 'model') && text.length > 0) {
      out.push({ role, text });
    }
  }
  return out.slice(-COACH_MAX_HISTORY_TURNS);
}

export function sanitizeCoachContext(raw: unknown): CoachContext {
  if (!raw || typeof raw !== 'object') {
    return { screenLabel: 'Math Compass' };
  }
  const src = raw as Record<string, unknown>;
  const screenLabel = clampString(src.screenLabel, 80) || 'Math Compass';
  const ctx: CoachContext = { screenLabel };

  if (typeof src.lessonId === 'number' && Number.isInteger(src.lessonId) && src.lessonId >= 0 && src.lessonId <= 999) {
    ctx.lessonId = src.lessonId;
  }
  const lessonTitle = clampString(src.lessonTitle, 120);
  if (lessonTitle) ctx.lessonTitle = lessonTitle;

  const lessonIdea = clampString(src.lessonIdea, 320);
  if (lessonIdea) ctx.lessonIdea = lessonIdea;

  const trackName = clampString(src.trackName, 80);
  if (trackName) ctx.trackName = trackName;

  const gradeLabel = clampString(src.gradeLabel, 80);
  if (gradeLabel) ctx.gradeLabel = gradeLabel;

  return ctx;
}

export type CoachValidationResult =
  | { ok: true; value: CoachRequestPayload }
  | { ok: false; error: string };

export function validateCoachRequest(body: unknown): CoachValidationResult {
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
  const history = sanitizeCoachHistory((body as { history?: unknown }).history);
  const context = sanitizeCoachContext((body as { context?: unknown }).context);

  return { ok: true, value: { message, history, context } };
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
  if (history.length === 0) {
    return message;
  }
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

// Converts markdown and common math symbols into natural, clear spoken English.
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
