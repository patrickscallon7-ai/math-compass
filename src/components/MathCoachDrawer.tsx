import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowUp,
  BookOpen,
  Check,
  Copy,
  Lightbulb,
  ListChecks,
  Loader2,
  Mic,
  RotateCcw,
  Sparkles,
  Square,
  Target,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { useVoiceInput } from '../hooks/useVoiceInput';
import { buildCoachContext, getCoachStarterPrompts } from '../math/coachContext';
import {
  COACH_MAX_HISTORY_TURNS,
  COACH_MAX_MESSAGE_LENGTH,
  stripMarkdownForSpeech,
  type CoachMessage,
} from '../math/coachValidation';
import type { AppRoute } from '../math/types';

const STORAGE_KEY = 'math-compass-coach-v1';
const AUTO_READ_KEY = 'math-compass-coach-autoread-v1';
const MAX_STORED_MESSAGES = 30;

function loadStoredMessages(): CoachMessage[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(
        (m): m is CoachMessage =>
          Boolean(m) &&
          typeof m === 'object' &&
          typeof (m as CoachMessage).id === 'string' &&
          ((m as CoachMessage).role === 'user' || (m as CoachMessage).role === 'model') &&
          typeof (m as CoachMessage).text === 'string' &&
          typeof (m as CoachMessage).createdAt === 'number'
      )
      .slice(-MAX_STORED_MESSAGES);
  } catch {
    return [];
  }
}

function loadAutoRead(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return window.localStorage.getItem(AUTO_READ_KEY) === 'true';
  } catch {
    return false;
  }
}

function saveMessages(messages: CoachMessage[]) {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(messages.slice(-MAX_STORED_MESSAGES)));
  } catch {
    // Storage quota errors should never block coaching.
  }
}

function makeMessageId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function formatMessageTime(ts: number): string {
  try {
    return new Date(ts).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
  } catch {
    return '';
  }
}

function base64ToBlobUrl(base64: string, mimeType: string): string {
  const binary = window.atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  const blob = new Blob([bytes], { type: mimeType || 'audio/wav' });
  return URL.createObjectURL(blob);
}

const PREFERRED_VOICE_PATTERNS = [
  /ava.*(premium|enhanced|natural)/i,
  /samantha.*(premium|enhanced)/i,
  /allison.*(premium|enhanced)/i,
  /zoe.*(premium|enhanced)/i,
  /aaron.*(premium|enhanced)/i,
  /microsoft (aria|jenny|guy).*natural/i,
  /google us english/i,
  /samantha/i,
  /ava/i,
  /karen/i,
];

function pickBestEnglishVoice(voices: SpeechSynthesisVoice[]): SpeechSynthesisVoice | null {
  const enUs = voices.filter((v) => /^en[-_]US$/i.test(v.lang));
  const enAny = voices.filter((v) => /^en/i.test(v.lang));
  const pool = enUs.length > 0 ? enUs : enAny;
  if (pool.length === 0) return null;

  for (const pattern of PREFERRED_VOICE_PATTERNS) {
    const match = pool.find((v) => pattern.test(v.name));
    if (match) return match;
  }
  const enhanced = pool.find((v) => /(enhanced|premium|natural|neural)/i.test(v.name));
  return enhanced || pool.find((v) => v.default) || pool[0];
}

// Mini compass orb matching the Home screen's iconic center sphere.
function CoachCompassOrb({ size = 'md' }: { size?: 'sm' | 'md' | 'lg' }) {
  const dims =
    size === 'sm' ? 'h-6 w-6' : size === 'lg' ? 'h-16 w-16' : 'h-10 w-10';
  const strokeW = size === 'sm' ? 2.6 : 2.2;
  return (
    <span
      className={`relative grid ${dims} shrink-0 place-items-center rounded-full border border-blue-200 bg-gradient-to-br from-blue-50 via-white to-blue-100/80 shadow-xs`}
      aria-hidden="true"
    >
      <svg viewBox="0 0 48 48" className="h-full w-full" focusable="false">
        <circle
          cx="24"
          cy="24"
          r="20"
          fill="none"
          stroke="#1d4ed8"
          strokeOpacity="0.28"
          strokeWidth="1.2"
          strokeDasharray="6 4"
        />
        <ellipse
          cx="24"
          cy="24"
          rx="18"
          ry="7"
          fill="none"
          stroke="#1d4ed8"
          strokeOpacity="0.24"
          strokeWidth="1"
          transform="rotate(-22 24 24)"
        />
        <circle cx="24" cy="24" r="10.5" fill="#ffffff" stroke="#1d4ed8" strokeWidth="1.5" />
        <path
          d="M 28.5 19.5 L 19.5 28.5 L 29 28.5"
          fill="none"
          stroke="#0f172a"
          strokeWidth={strokeW}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </span>
  );
}

function SoundBars({ colorClass = 'bg-white' }: { colorClass?: string }) {
  return (
    <span className="inline-flex h-3 items-end gap-[2px]" aria-hidden="true">
      <span className={`coach-eq-1 h-3 w-[2.5px] rounded-full ${colorClass}`} />
      <span className={`coach-eq-2 h-3 w-[2.5px] rounded-full ${colorClass}`} />
      <span className={`coach-eq-3 h-3 w-[2.5px] rounded-full ${colorClass}`} />
    </span>
  );
}

// Safely renders simple inline bold (**text**) and code (`expr`) without HTML injection.
function renderInlineTokens(text: string): React.ReactNode[] {
  const parts = text.split(/(\*\*[^*]+\*\*|`[^`]+`)/g);
  return parts.map((part, idx) => {
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      return (
        <strong key={idx} className="font-bold text-[#0f172a]">
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith('`') && part.endsWith('`') && part.length > 2) {
      return (
        <code
          key={idx}
          className="rounded-md border border-blue-200 bg-blue-50/75 px-1.5 py-0.5 font-mono text-[0.88em] font-semibold text-[#1e3a8a]"
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    return <span key={idx}>{part}</span>;
  });
}

function FormattedCoachText({ text, streaming }: { text: string; streaming?: boolean }) {
  const blocks = text.split(/\n{2,}/).filter((b) => b.trim().length > 0);
  return (
    <div className="space-y-2.5 text-[14.5px] leading-[1.6] text-[#0f172a]">
      {blocks.map((block, bIdx) => {
        const isLastBlock = bIdx === blocks.length - 1;
        const lines = block.split('\n').filter((l) => l.trim().length > 0);
        const isBulletList = lines.length > 1 && lines.every((l) => /^\s*[-•*]\s+/.test(l));
        const isNumberList = lines.length > 1 && lines.every((l) => /^\s*\d+[.)]\s+/.test(l));

        if (isBulletList) {
          return (
            <ul key={bIdx} className="space-y-1.5 rounded-xl border border-slate-200/80 bg-slate-50/75 p-3">
              {lines.map((line, lIdx) => (
                <li key={lIdx} className="flex items-start gap-2.5">
                  <span
                    className="mt-[9px] h-1.5 w-1.5 shrink-0 rounded-full bg-[#0f766e]"
                    aria-hidden="true"
                  />
                  <span className="min-w-0 flex-1">
                    {renderInlineTokens(line.replace(/^\s*[-•*]\s+/, ''))}
                    {streaming && isLastBlock && lIdx === lines.length - 1 && (
                      <span className="coach-caret ml-0.5 inline-block h-4 w-[2px] align-middle bg-[#1d4ed8]" />
                    )}
                  </span>
                </li>
              ))}
            </ul>
          );
        }

        if (isNumberList) {
          return (
            <ol key={bIdx} className="space-y-2 rounded-xl border border-blue-100 bg-blue-50/45 p-3">
              {lines.map((line, lIdx) => (
                <li key={lIdx} className="flex items-start gap-2.5">
                  <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-[#1d4ed8] font-mono text-[11px] font-bold text-white">
                    {lIdx + 1}
                  </span>
                  <span className="min-w-0 flex-1">
                    {renderInlineTokens(line.replace(/^\s*\d+[.)]\s+/, ''))}
                    {streaming && isLastBlock && lIdx === lines.length - 1 && (
                      <span className="coach-caret ml-0.5 inline-block h-4 w-[2px] align-middle bg-[#1d4ed8]" />
                    )}
                  </span>
                </li>
              ))}
            </ol>
          );
        }

        return (
          <p key={bIdx} className="whitespace-pre-line">
            {renderInlineTokens(block)}
            {streaming && isLastBlock && (
              <span className="coach-caret ml-0.5 inline-block h-4 w-[2px] align-middle bg-[#1d4ed8]" />
            )}
          </p>
        );
      })}
    </div>
  );
}

const STARTER_META = [
  { icon: Lightbulb, label: 'Explain simply', accent: 'text-[#1d4ed8] bg-blue-50 border-blue-200/80' },
  { icon: ListChecks, label: 'Step-by-step', accent: 'text-[#0f766e] bg-teal-50 border-teal-200/80' },
  { icon: Sparkles, label: 'Real-life tie-in', accent: 'text-indigo-700 bg-indigo-50 border-indigo-200/80' },
  { icon: Target, label: 'Try a practice', accent: 'text-[#0f172a] bg-slate-100 border-slate-200' },
];

interface MathCoachDrawerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  route: AppRoute;
  gradeLevel?: string | null;
}

export function MathCoachDrawer({
  open,
  onOpenChange,
  route,
  gradeLevel,
}: MathCoachDrawerProps) {
  const [messages, setMessages] = useState<CoachMessage[]>(() => loadStoredMessages());
  const [draft, setDraft] = useState('');
  const [interimText, setInterimText] = useState('');
  const [sending, setSending] = useState(false);
  const [streamingId, setStreamingId] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [autoRead, setAutoRead] = useState<boolean>(() => loadAutoRead());
  const [speakingId, setSpeakingId] = useState<string | null>(null);
  const [loadingAudioId, setLoadingAudioId] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const scrollEndRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLTextAreaElement | null>(null);
  const messagesRef = useRef(messages);
  messagesRef.current = messages;

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const audioCacheRef = useRef<Map<string, string>>(new Map());
  const speakAbortRef = useRef<AbortController | null>(null);
  const streamAbortRef = useRef<AbortController | null>(null);
  const activeSpeakTokenRef = useRef(0);

  const context = useMemo(() => buildCoachContext(route, gradeLevel), [route, gradeLevel]);
  const starterPrompts = useMemo(() => getCoachStarterPrompts(context), [context]);

  const contextBadge = context.lessonTitle
    ? context.trackName
      ? `${context.lessonTitle} · ${context.trackName}`
      : context.lessonTitle
    : context.trackName
      ? `${context.screenLabel} · ${context.trackName}`
      : context.screenLabel;

  const speechSynthSupported = typeof window !== 'undefined' && 'speechSynthesis' in window;
  const audioPlaybackSupported = typeof window !== 'undefined' && typeof Audio !== 'undefined';
  const canReadAloud = audioPlaybackSupported || speechSynthSupported;

  const clearAudioCache = useCallback(() => {
    for (const url of audioCacheRef.current.values()) {
      URL.revokeObjectURL(url);
    }
    audioCacheRef.current.clear();
  }, []);

  const stopSpeaking = useCallback(() => {
    activeSpeakTokenRef.current += 1;
    if (speakAbortRef.current) {
      speakAbortRef.current.abort();
      speakAbortRef.current = null;
    }
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
      audioRef.current = null;
    }
    if (speechSynthSupported) {
      window.speechSynthesis.cancel();
    }
    setLoadingAudioId(null);
    setSpeakingId(null);
  }, [speechSynthSupported]);

  useEffect(() => {
    return () => {
      stopSpeaking();
      streamAbortRef.current?.abort();
      clearAudioCache();
    };
  }, [clearAudioCache, stopSpeaking]);

  const speakWithBrowserFallback = useCallback(
    (msg: CoachMessage, token: number) => {
      if (!speechSynthSupported || activeSpeakTokenRef.current !== token) {
        if (activeSpeakTokenRef.current === token) {
          setLoadingAudioId(null);
          setSpeakingId(null);
        }
        return;
      }
      const plain = stripMarkdownForSpeech(msg.text);
      if (!plain) {
        setLoadingAudioId(null);
        setSpeakingId(null);
        return;
      }
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(plain);
      const bestVoice = pickBestEnglishVoice(window.speechSynthesis.getVoices());
      if (bestVoice) {
        utterance.voice = bestVoice;
        utterance.lang = bestVoice.lang;
      } else {
        utterance.lang = 'en-US';
      }
      utterance.rate = 0.98;
      utterance.pitch = 1.0;
      utterance.onend = () => {
        if (activeSpeakTokenRef.current === token) setSpeakingId(null);
      };
      utterance.onerror = () => {
        if (activeSpeakTokenRef.current === token) setSpeakingId(null);
      };
      setLoadingAudioId(null);
      setSpeakingId(msg.id);
      window.speechSynthesis.speak(utterance);
    },
    [speechSynthSupported]
  );

  const playCachedAudioUrl = useCallback(
    (msg: CoachMessage, url: string, token: number): Promise<boolean> =>
      new Promise((resolve) => {
        if (activeSpeakTokenRef.current !== token) {
          resolve(true);
          return;
        }
        const audio = new Audio(url);
        audioRef.current = audio;
        audio.onended = () => {
          if (activeSpeakTokenRef.current === token) {
            setSpeakingId(null);
            audioRef.current = null;
          }
        };
        audio.onerror = () => {
          if (activeSpeakTokenRef.current === token) {
            setSpeakingId(null);
            audioRef.current = null;
          }
          resolve(false);
        };
        setLoadingAudioId(null);
        setSpeakingId(msg.id);
        audio
          .play()
          .then(() => resolve(true))
          .catch(() => {
            if (activeSpeakTokenRef.current === token) {
              setSpeakingId(null);
              audioRef.current = null;
            }
            resolve(false);
          });
      }),
    []
  );

  const speakMessage = useCallback(
    async (msg: CoachMessage) => {
      if (!canReadAloud) return;
      if (speakingId === msg.id || loadingAudioId === msg.id) {
        stopSpeaking();
        return;
      }

      stopSpeaking();
      const token = activeSpeakTokenRef.current;

      const cachedUrl = audioCacheRef.current.get(msg.id);
      if (cachedUrl && audioPlaybackSupported) {
        const played = await playCachedAudioUrl(msg, cachedUrl, token);
        if (!played) {
          speakWithBrowserFallback(msg, token);
        }
        return;
      }

      if (!audioPlaybackSupported) {
        speakWithBrowserFallback(msg, token);
        return;
      }

      setLoadingAudioId(msg.id);
      const controller = new AbortController();
      speakAbortRef.current = controller;

      try {
        const res = await fetch('/api/coach/speak', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ text: msg.text }),
          signal: controller.signal,
        });

        if (activeSpeakTokenRef.current !== token) return;
        if (!res.ok) {
          speakWithBrowserFallback(msg, token);
          return;
        }

        const data = (await res.json().catch(() => ({}))) as {
          audioBase64?: string;
          mimeType?: string;
        };
        if (activeSpeakTokenRef.current !== token) return;

        if (!data.audioBase64) {
          speakWithBrowserFallback(msg, token);
          return;
        }

        const objectUrl = base64ToBlobUrl(data.audioBase64, data.mimeType || 'audio/wav');
        audioCacheRef.current.set(msg.id, objectUrl);
        const played = await playCachedAudioUrl(msg, objectUrl, token);
        if (!played) {
          speakWithBrowserFallback(msg, token);
        }
      } catch (err) {
        if (err instanceof DOMException && err.name === 'AbortError') return;
        if (activeSpeakTokenRef.current !== token) return;
        speakWithBrowserFallback(msg, token);
      } finally {
        if (speakAbortRef.current === controller) {
          speakAbortRef.current = null;
        }
      }
    },
    [
      audioPlaybackSupported,
      canReadAloud,
      loadingAudioId,
      playCachedAudioUrl,
      speakingId,
      speakWithBrowserFallback,
      stopSpeaking,
    ]
  );

  const sendQuestion = useCallback(
    async (rawText: string, viaVoice = false) => {
      const text = rawText.trim();
      if (!text || sending) return;
      if (text.length > COACH_MAX_MESSAGE_LENGTH) {
        setErrorMsg(`Please keep each question under ${COACH_MAX_MESSAGE_LENGTH} characters.`);
        return;
      }

      setErrorMsg(null);
      setInterimText('');
      setDraft('');
      stopSpeaking();
      streamAbortRef.current?.abort();

      const userMsg: CoachMessage = {
        id: makeMessageId(),
        role: 'user',
        text,
        viaVoice,
        createdAt: Date.now(),
      };

      const historyPayload = messagesRef.current
        .slice(-COACH_MAX_HISTORY_TURNS)
        .map((m) => ({ role: m.role, text: m.text }));

      setMessages((prev) => {
        const next = [...prev, userMsg].slice(-MAX_STORED_MESSAGES);
        saveMessages(next);
        return next;
      });
      setSending(true);

      const coachMsgId = makeMessageId();
      const controller = new AbortController();
      streamAbortRef.current = controller;

      try {
        const res = await fetch('/api/coach', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Accept: 'text/event-stream',
          },
          body: JSON.stringify({
            message: text,
            history: historyPayload,
            context,
            stream: true,
          }),
          signal: controller.signal,
        });

        const contentType = res.headers.get('content-type') || '';

        if (!res.ok) {
          const errData = (await res.json().catch(() => ({}))) as { error?: string };
          throw new Error(
            errData.error || 'Could not reach your Math Coach right now. Please try again.'
          );
        }

        let finalReply = '';

        if (contentType.includes('text/event-stream') && res.body) {
          const reader = res.body.getReader();
          const decoder = new TextDecoder();
          let buffer = '';
          let insertedPlaceholder = false;
          let streamError: string | null = null;

          const upsertCoachText = (nextText: string) => {
            setMessages((prev) => {
              const existingIdx = prev.findIndex((m) => m.id === coachMsgId);
              if (existingIdx >= 0) {
                const updated = [...prev];
                updated[existingIdx] = { ...updated[existingIdx], text: nextText };
                return updated;
              }
              const coachPlaceholder: CoachMessage = {
                id: coachMsgId,
                role: 'model',
                text: nextText,
                createdAt: Date.now(),
              };
              return [...prev, coachPlaceholder].slice(-MAX_STORED_MESSAGES);
            });
          };

          while (true) {
            const { value, done } = await reader.read();
            if (done) break;
            buffer += decoder.decode(value, { stream: true });

            let boundary = buffer.indexOf('\n\n');
            while (boundary !== -1) {
              const rawFrame = buffer.slice(0, boundary).trim();
              buffer = buffer.slice(boundary + 2);
              boundary = buffer.indexOf('\n\n');

              if (!rawFrame.startsWith('data:')) continue;
              const jsonText = rawFrame.slice(5).trim();
              if (!jsonText) continue;

              let parsed: { type?: string; text?: string; reply?: string; error?: string };
              try {
                parsed = JSON.parse(jsonText) as typeof parsed;
              } catch {
                continue;
              }

              if (parsed.type === 'delta' && typeof parsed.text === 'string' && parsed.text) {
                finalReply += parsed.text;
                if (!insertedPlaceholder) {
                  insertedPlaceholder = true;
                  setStreamingId(coachMsgId);
                }
                upsertCoachText(finalReply);
              } else if (parsed.type === 'done' && typeof parsed.reply === 'string') {
                finalReply = parsed.reply.trim();
                upsertCoachText(finalReply);
              } else if (parsed.type === 'error') {
                streamError =
                  parsed.error || 'Your coach could not finish that thought. Please try asking again.';
              }
            }
          }

          setStreamingId(null);

          if (streamError && !finalReply.trim()) {
            throw new Error(streamError);
          }
          if (!finalReply.trim()) {
            throw new Error('Could not reach your Math Coach right now. Please try again.');
          }
          if (streamError) {
            setErrorMsg(streamError);
          }

          const finalMsg: CoachMessage = {
            id: coachMsgId,
            role: 'model',
            text: finalReply.trim(),
            createdAt: Date.now(),
          };

          setMessages((prev) => {
            const idx = prev.findIndex((m) => m.id === coachMsgId);
            const next =
              idx >= 0
                ? prev.map((m, i) => (i === idx ? finalMsg : m))
                : [...prev, finalMsg].slice(-MAX_STORED_MESSAGES);
            saveMessages(next);
            return next;
          });

          if (autoRead || viaVoice) {
            void speakMessage(finalMsg);
          }
        } else {
          const data = (await res.json().catch(() => ({}))) as { reply?: string; error?: string };
          if (!data.reply) {
            throw new Error(
              data.error || 'Could not reach your Math Coach right now. Please try again.'
            );
          }
          finalReply = data.reply.trim();
          const coachMsg: CoachMessage = {
            id: coachMsgId,
            role: 'model',
            text: finalReply,
            createdAt: Date.now(),
          };

          setMessages((prev) => {
            const next = [...prev, coachMsg].slice(-MAX_STORED_MESSAGES);
            saveMessages(next);
            return next;
          });

          if (autoRead || viaVoice) {
            void speakMessage(coachMsg);
          }
        }
      } catch (err) {
        if (err instanceof DOMException && err.name === 'AbortError') return;
        setStreamingId(null);
        setMessages((prev) => {
          const cleaned = prev.filter((m) => !(m.id === coachMsgId && !m.text.trim()));
          saveMessages(cleaned);
          return cleaned;
        });
        setErrorMsg(
          err instanceof Error
            ? err.message
            : 'Could not reach your Math Coach right now. Please try again.'
        );
      } finally {
        if (streamAbortRef.current === controller) {
          streamAbortRef.current = null;
        }
        setStreamingId(null);
        setSending(false);
      }
    },
    [autoRead, context, sending, speakMessage, stopSpeaking]
  );

  const voice = useVoiceInput({
    onTranscript: (text, shouldAutoSend) => {
      setInterimText('');
      if (shouldAutoSend) {
        void sendQuestion(text, true);
      } else {
        setDraft((prev) => (prev ? `${prev} ${text}` : text));
      }
    },
    onInterim: (text) => {
      setInterimText(text);
    },
    onError: (msg) => {
      setErrorMsg(msg);
    },
  });

  useEffect(() => {
    if (open) {
      const prevOverflow = document.body.style.overflow;
      document.body.style.overflow = 'hidden';
      const timer = window.setTimeout(() => {
        if (window.innerWidth >= 768) {
          inputRef.current?.focus();
        }
      }, 60);
      return () => {
        document.body.style.overflow = prevOverflow;
        window.clearTimeout(timer);
      };
    } else {
      voice.cancel();
      stopSpeaking();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  useEffect(() => {
    if (!open) return;
    scrollEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, sending, interimText, open]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onOpenChange(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onOpenChange]);

  const handleToggleAutoRead = () => {
    setAutoRead((prev) => {
      const next = !prev;
      try {
        window.localStorage.setItem(AUTO_READ_KEY, String(next));
      } catch {
        // Ignore storage error.
      }
      if (!next) stopSpeaking();
      return next;
    });
  };

  const handleClearChat = () => {
    stopSpeaking();
    clearAudioCache();
    setErrorMsg(null);
    setMessages([]);
    saveMessages([]);
  };

  const handleCopyMessage = async (msg: CoachMessage) => {
    try {
      await navigator.clipboard.writeText(msg.text.replace(/\*\*/g, ''));
      setCopiedId(msg.id);
      window.setTimeout(() => {
        setCopiedId((curr) => (curr === msg.id ? null : curr));
      }, 1600);
    } catch {
      // Clipboard unavailable.
    }
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    inputRef.current?.blur();
    void sendQuestion(draft, false);
  };

  const handleTextareaKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      void sendQuestion(draft, false);
    }
  };

  const liveStatusText = voice.isActive
    ? 'Listening…'
    : voice.mode === 'transcribing'
      ? 'Transcribing…'
      : sending
        ? 'Thinking…'
        : speakingId
          ? 'Speaking aloud'
          : 'Ready · Voice & text';

  const liveStatusTone = voice.isActive
    ? 'bg-red-500'
    : sending || voice.mode === 'transcribing'
      ? 'bg-[#1d4ed8]'
      : speakingId
        ? 'bg-[#0f766e]'
        : 'bg-emerald-500';

  return (
    <>
      {/* Mobile persistent floating trigger */}
      {!open && (
        <button
          type="button"
          onClick={() => onOpenChange(true)}
          aria-label="Ask your Math Coach (type or speak)"
          className="fixed bottom-[78px] right-4 z-40 inline-flex min-h-[48px] items-center gap-2 rounded-full border border-blue-900/20 bg-gradient-to-r from-[#1d4ed8] to-[#1e40af] pl-2.5 pr-4 py-2 text-sm font-bold text-white shadow-[0_10px_28px_rgba(29,78,216,0.38)] transition-all hover:shadow-[0_12px_32px_rgba(29,78,216,0.48)] active:scale-[0.98] md:hidden print:hidden"
        >
          <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-white text-[#0f172a] shadow-xs">
            <svg viewBox="0 0 24 24" className="h-4 w-4" aria-hidden="true">
              <path
                d="M16 7 L7 16 L17 16"
                fill="none"
                stroke="#0f172a"
                strokeWidth="2.4"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </span>
          <span>Ask Coach</span>
        </button>
      )}

      {/* Studio Slide-Over Coach Drawer */}
      {open && (
        <div
          className="fixed inset-0 z-50 flex justify-end bg-slate-950/35 backdrop-blur-[2px] print:hidden"
          onClick={(e) => {
            if (e.target === e.currentTarget) onOpenChange(false);
          }}
        >
          <aside
            role="dialog"
            aria-modal="true"
            aria-label="Your Math Coach, Teacher, and Mentor"
            className="flex h-[100dvh] w-full max-w-[460px] flex-col border-l border-slate-200 bg-white shadow-[-16px_0_48px_rgba(15,23,42,0.16)]"
          >
            {/* Elevated Signature Header */}
            <header className="shrink-0 border-b border-slate-200 bg-gradient-to-b from-blue-50/75 via-white to-white px-4 pb-3.5 pt-[max(1rem,env(safe-area-inset-top))] sm:px-5">
              <div className="flex items-center justify-between gap-3">
                <div className="flex min-w-0 items-center gap-3">
                  <CoachCompassOrb size="md" />
                  <div className="min-w-0">
                    <h2 className="font-display truncate text-lg font-extrabold leading-tight tracking-tight text-[#0f172a]">
                      Math Coach
                    </h2>
                    <p className="mt-0.5 flex items-center gap-1.5 text-[11px] font-semibold text-slate-600">
                      <span
                        className={`h-2 w-2 shrink-0 rounded-full ${liveStatusTone} ${
                          voice.isActive || sending || speakingId ? 'animate-pulse' : ''
                        }`}
                        aria-hidden="true"
                      />
                      <span className="truncate">{liveStatusText}</span>
                    </p>
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-1.5">
                  {canReadAloud && (
                    <button
                      type="button"
                      onClick={handleToggleAutoRead}
                      aria-pressed={autoRead}
                      aria-label={
                        autoRead ? 'Turn off auto-read replies aloud' : 'Read coach replies aloud'
                      }
                      title={autoRead ? 'Auto-read voice is on' : 'Auto-read voice is off'}
                      className={`inline-flex h-9 items-center gap-1.5 rounded-xl border px-2.5 text-xs font-bold transition-colors ${
                        autoRead
                          ? 'border-[#0f766e] bg-teal-50 text-[#0f766e]'
                          : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:text-[#0f172a]'
                      }`}
                    >
                      {autoRead ? (
                        <Volume2 className="h-4 w-4" aria-hidden="true" />
                      ) : (
                        <VolumeX className="h-4 w-4" aria-hidden="true" />
                      )}
                      <span className="hidden sm:inline">{autoRead ? 'Voice On' : 'Voice'}</span>
                    </button>
                  )}

                  {messages.length > 0 && (
                    <button
                      type="button"
                      onClick={handleClearChat}
                      aria-label="Clear coach conversation"
                      title="Start fresh"
                      className="grid h-9 w-9 place-items-center rounded-xl border border-slate-200 bg-white text-slate-600 transition-colors hover:border-red-300 hover:bg-red-50 hover:text-red-700"
                    >
                      <RotateCcw className="h-4 w-4" aria-hidden="true" />
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => onOpenChange(false)}
                    aria-label="Close Math Coach"
                    className="grid h-9 w-9 place-items-center rounded-xl border border-slate-200 bg-white text-slate-600 transition-colors hover:border-[#1d4ed8] hover:text-[#1d4ed8]"
                  >
                    <X className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </div>

              <div className="mt-3 flex items-center gap-2 rounded-xl border border-slate-200/90 bg-slate-50/90 px-3 py-1.5 text-xs">
                <BookOpen className="h-3.5 w-3.5 shrink-0 text-[#1d4ed8]" aria-hidden="true" />
                <span className="truncate text-slate-600">
                  With you on:{' '}
                  <strong className="font-bold text-[#0f172a]">{contextBadge}</strong>
                </span>
              </div>
            </header>

            {/* Conversation Stream */}
            <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain bg-[#f8fafc] px-4 py-4 sm:px-5">
              {messages.length === 0 ? (
                <div className="flex h-full flex-col justify-between gap-5 py-2">
                  {/* Hero Welcome Card */}
                  <div className="flex flex-col items-center rounded-2xl border border-slate-200 bg-white px-5 py-6 text-center shadow-[0_2px_12px_rgba(15,23,42,0.04)]">
                    <div className="relative mb-3">
                      <CoachCompassOrb size="lg" />
                    </div>
                    <h3 className="font-display text-xl font-extrabold tracking-tight text-[#0f172a]">
                      What are we solving?
                    </h3>
                    <p className="mt-1.5 max-w-[300px] text-sm leading-relaxed text-slate-600">
                      Ask anything in plain English—type below or tap{' '}
                      <strong className="text-[#0f172a]">Speak</strong> and I will walk you through
                      it out loud.
                    </p>
                  </div>

                  {/* 2x2 Quick Starter Cards */}
                  <div className="space-y-2.5">
                    <p className="px-0.5 font-mono text-[10px] font-bold uppercase tracking-[0.12em] text-slate-500">
                      Quick starters
                    </p>
                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                      {starterPrompts.map((prompt, idx) => {
                        const meta = STARTER_META[idx % STARTER_META.length];
                        const Icon = meta.icon;
                        return (
                          <button
                            key={prompt}
                            type="button"
                            disabled={sending}
                            onClick={() => void sendQuestion(prompt, false)}
                            className="group flex flex-col items-start gap-2 rounded-xl border border-slate-200 bg-white p-3.5 text-left shadow-[0_1px_3px_rgba(15,23,42,0.04)] transition-all hover:border-[#1d4ed8] hover:shadow-[0_6px_18px_rgba(29,78,216,0.1)] disabled:opacity-50"
                          >
                            <span
                              className={`inline-flex items-center gap-1.5 rounded-lg border px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${meta.accent}`}
                            >
                              <Icon className="h-3 w-3" aria-hidden="true" />
                              {meta.label}
                            </span>
                            <span className="text-[13px] font-semibold leading-snug text-[#0f172a] group-hover:text-[#1d4ed8]">
                              {prompt}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  {messages.map((msg) => {
                    const isUser = msg.role === 'user';
                    const isSpeaking = speakingId === msg.id;
                    const isLoadingAudio = loadingAudioId === msg.id;
                    const isStreamingMsg = streamingId === msg.id;
                    const isCopied = copiedId === msg.id;
                    const timeStr = formatMessageTime(msg.createdAt);

                    if (isUser) {
                      return (
                        <div key={msg.id} className="flex flex-col items-end">
                          <div className="mb-1 flex items-center gap-1.5 px-1 text-[11px] font-semibold text-slate-500">
                            {msg.viaVoice && (
                              <span className="inline-flex items-center gap-0.5 text-[#0f766e]">
                                <Mic className="h-3 w-3" aria-hidden="true" />
                                Spoken
                              </span>
                            )}
                            <span>You</span>
                            {timeStr && <span className="text-slate-400">· {timeStr}</span>}
                          </div>
                          <div className="max-w-[88%] rounded-2xl rounded-br-md bg-gradient-to-br from-[#1d4ed8] to-[#1e40af] px-4 py-3 text-[14.5px] leading-relaxed text-white shadow-[0_4px_14px_rgba(29,78,216,0.22)]">
                            <p className="whitespace-pre-line">{msg.text}</p>
                          </div>
                        </div>
                      );
                    }

                    return (
                      <div key={msg.id} className="flex flex-col items-start">
                        <div className="mb-1.5 flex items-center gap-2 px-0.5">
                          <CoachCompassOrb size="sm" />
                          <span className="text-xs font-bold text-[#0f172a]">Math Coach</span>
                          {timeStr && (
                            <span className="text-[11px] font-medium text-slate-400">{timeStr}</span>
                          )}
                        </div>

                        <div className="w-full max-w-[96%] rounded-2xl rounded-tl-md border border-slate-200 border-l-[3px] border-l-[#1d4ed8] bg-white px-4 py-3.5 shadow-[0_2px_10px_rgba(15,23,42,0.05)]">
                          <FormattedCoachText text={msg.text} streaming={isStreamingMsg} />
                        </div>

                        {!isStreamingMsg && (
                          <div className="mt-1.5 flex flex-wrap items-center gap-1.5 px-0.5">
                            {canReadAloud && (
                              <button
                                type="button"
                                onClick={() => void speakMessage(msg)}
                                className={`inline-flex min-h-[30px] items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-bold transition-all ${
                                  isSpeaking
                                    ? 'border-[#1d4ed8] bg-[#1d4ed8] text-white shadow-xs'
                                    : isLoadingAudio
                                      ? 'border-blue-200 bg-blue-50 text-[#1d4ed8]'
                                      : 'border-slate-200 bg-white text-slate-700 hover:border-[#1d4ed8] hover:text-[#1d4ed8]'
                                }`}
                              >
                                {isLoadingAudio ? (
                                  <>
                                    <Loader2
                                      className="h-3 w-3 animate-spin"
                                      aria-hidden="true"
                                    />
                                    <span>Loading voice…</span>
                                  </>
                                ) : isSpeaking ? (
                                  <>
                                    <SoundBars colorClass="bg-white" />
                                    <span>Stop reading</span>
                                  </>
                                ) : (
                                  <>
                                    <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
                                    <span>Listen</span>
                                  </>
                                )}
                              </button>
                            )}

                            <button
                              type="button"
                              onClick={() => void handleCopyMessage(msg)}
                              aria-label="Copy coach reply"
                              className="inline-flex min-h-[30px] items-center gap-1 rounded-full border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-slate-600 transition-colors hover:border-slate-300 hover:text-[#0f172a]"
                            >
                              {isCopied ? (
                                <>
                                  <Check className="h-3 w-3 text-[#0f766e]" aria-hidden="true" />
                                  <span className="text-[#0f766e]">Copied</span>
                                </>
                              ) : (
                                <>
                                  <Copy className="h-3 w-3" aria-hidden="true" />
                                  <span>Copy</span>
                                </>
                              )}
                            </button>
                          </div>
                        )}
                      </div>
                    );
                  })}

                  {sending && !streamingId && (
                    <div className="flex flex-col items-start">
                      <div className="mb-1.5 flex items-center gap-2 px-0.5">
                        <CoachCompassOrb size="sm" />
                        <span className="text-xs font-bold text-[#0f172a]">Math Coach</span>
                      </div>
                      <div className="inline-flex items-center gap-2.5 rounded-2xl rounded-tl-md border border-slate-200 border-l-[3px] border-l-[#1d4ed8] bg-white px-4 py-3.5 shadow-[0_2px_10px_rgba(15,23,42,0.05)]">
                        <span className="inline-flex items-center gap-1" aria-hidden="true">
                          <span className="coach-dot h-2 w-2 rounded-full bg-[#1d4ed8]" />
                          <span
                            className="coach-dot h-2 w-2 rounded-full bg-[#1d4ed8]"
                            style={{ animationDelay: '0.16s' }}
                          />
                          <span
                            className="coach-dot h-2 w-2 rounded-full bg-[#1d4ed8]"
                            style={{ animationDelay: '0.32s' }}
                          />
                        </span>
                        <span className="text-xs font-semibold text-slate-500">Thinking…</span>
                      </div>
                    </div>
                  )}

                  {errorMsg && (
                    <div
                      role="alert"
                      className="flex items-start gap-2.5 rounded-xl border border-amber-300 bg-amber-50 px-3.5 py-3 text-xs font-medium leading-relaxed text-amber-950 shadow-xs"
                    >
                      <AlertCircle
                        className="mt-0.5 h-4 w-4 shrink-0 text-amber-700"
                        aria-hidden="true"
                      />
                      <p className="flex-1">{errorMsg}</p>
                    </div>
                  )}

                  <div ref={scrollEndRef} />
                </div>
              )}
            </div>

            {/* Studio Floating Composer Dock */}
            <footer className="shrink-0 border-t border-slate-200 bg-white px-4 pt-3 pb-[max(0.9rem,env(safe-area-inset-bottom))] sm:px-5">
              {(voice.mode === 'listening' ||
                voice.mode === 'recording' ||
                voice.mode === 'transcribing') && (
                <div className="mb-2.5 flex items-center justify-between gap-2 rounded-xl border border-teal-200 bg-teal-50 px-3 py-2 text-xs text-teal-950">
                  <div className="flex min-w-0 items-center gap-2.5">
                    {voice.mode === 'transcribing' ? (
                      <Loader2
                        className="h-3.5 w-3.5 shrink-0 animate-spin text-[#1d4ed8]"
                        aria-hidden="true"
                      />
                    ) : (
                      <SoundBars colorClass="bg-red-500" />
                    )}
                    <span className="truncate font-semibold">
                      {voice.mode === 'transcribing'
                        ? 'Turning your voice into text…'
                        : interimText
                          ? `"${interimText}"`
                          : 'Listening… ask your math question out loud'}
                    </span>
                  </div>
                  {voice.isActive && (
                    <button
                      type="button"
                      onClick={voice.stop}
                      className="shrink-0 rounded-lg bg-[#0f766e] px-2.5 py-1 text-[11px] font-bold text-white hover:bg-teal-800"
                    >
                      Done
                    </button>
                  )}
                </div>
              )}

              <form
                onSubmit={handleFormSubmit}
                className="rounded-2xl border border-slate-300 bg-[#f8fafc] p-2 shadow-xs transition-all focus-within:border-[#1d4ed8] focus-within:bg-white focus-within:ring-3 focus-within:ring-blue-500/15"
              >
                <label htmlFor="math-coach-input" className="sr-only">
                  Ask your math coach a question
                </label>
                <textarea
                  ref={inputRef}
                  id="math-coach-input"
                  rows={2}
                  maxLength={COACH_MAX_MESSAGE_LENGTH}
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  onKeyDown={handleTextareaKeyDown}
                  disabled={sending || voice.mode === 'transcribing'}
                  placeholder="Ask anything about math, or tap Speak…"
                  className="w-full resize-none bg-transparent px-2 pt-1 pb-1.5 text-base leading-snug text-[#0f172a] placeholder:text-slate-500 focus:outline-none disabled:opacity-60 sm:text-sm"
                />

                <div className="flex items-center justify-between gap-2 border-t border-slate-200/80 pt-2">
                  {voice.isSupported ? (
                    <button
                      type="button"
                      disabled={sending || voice.mode === 'transcribing'}
                      onClick={voice.start}
                      className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-bold transition-all disabled:opacity-50 ${
                        voice.isActive
                          ? 'border-red-300 bg-red-50 text-red-700 hover:bg-red-100'
                          : 'border-slate-200 bg-white text-[#0f172a] shadow-xs hover:border-[#0f766e] hover:text-[#0f766e]'
                      }`}
                    >
                      {voice.isActive ? (
                        <>
                          <Square className="h-3 w-3 fill-current" aria-hidden="true" />
                          <span>Stop &amp; ask</span>
                        </>
                      ) : (
                        <>
                          <Mic className="h-3.5 w-3.5 text-[#0f766e]" aria-hidden="true" />
                          <span>Speak</span>
                        </>
                      )}
                    </button>
                  ) : (
                    <span className="px-1 text-[11px] text-slate-500">Mic unavailable</span>
                  )}

                  <div className="flex items-center gap-2">
                    <span className="hidden text-[11px] font-medium text-slate-400 sm:inline">
                      Enter to send
                    </span>
                    <button
                      type="submit"
                      disabled={sending || !draft.trim() || voice.mode === 'transcribing'}
                      aria-label="Send question"
                      className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-[#1d4ed8] text-white shadow-xs transition-all hover:bg-[#1e40af] disabled:opacity-35"
                    >
                      <ArrowUp className="h-4.5 w-4.5" strokeWidth={2.5} aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </form>
            </footer>
          </aside>
        </div>
      )}
    </>
  );
}
