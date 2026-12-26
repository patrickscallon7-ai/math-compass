import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  GraduationCap,
  Loader2,
  Mic,
  Send,
  Square,
  Trash2,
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

// Safely renders simple inline bold (**text**) and code (`expr`) without HTML injection.
function renderInlineTokens(text: string): React.ReactNode[] {
  const parts = text.split(/(\*\*[^*]+\*\*|`[^`]+`)/g);
  return parts.map((part, idx) => {
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      return (
        <strong key={idx} className="font-bold text-[var(--text-primary)]">
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith('`') && part.endsWith('`') && part.length > 2) {
      return (
        <code
          key={idx}
          className="rounded border border-[var(--border-hairline)] bg-[var(--bg-inset)] px-1 py-0.5 font-mono text-[0.9em] text-[var(--text-primary)]"
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    return <span key={idx}>{part}</span>;
  });
}

function FormattedCoachText({ text }: { text: string }) {
  const blocks = text.split(/\n{2,}/).filter((b) => b.trim().length > 0);
  return (
    <div className="space-y-2 text-sm leading-relaxed text-[var(--text-primary)]">
      {blocks.map((block, bIdx) => {
        const lines = block.split('\n').filter((l) => l.trim().length > 0);
        const isBulletList = lines.length > 1 && lines.every((l) => /^\s*[-•*]\s+/.test(l));
        const isNumberList = lines.length > 1 && lines.every((l) => /^\s*\d+[.)]\s+/.test(l));

        if (isBulletList) {
          return (
            <ul key={bIdx} className="list-disc space-y-1 pl-5">
              {lines.map((line, lIdx) => (
                <li key={lIdx}>{renderInlineTokens(line.replace(/^\s*[-•*]\s+/, ''))}</li>
              ))}
            </ul>
          );
        }

        if (isNumberList) {
          return (
            <ol key={bIdx} className="list-decimal space-y-1 pl-5">
              {lines.map((line, lIdx) => (
                <li key={lIdx}>{renderInlineTokens(line.replace(/^\s*\d+[.)]\s+/, ''))}</li>
              ))}
            </ol>
          );
        }

        return (
          <p key={bIdx} className="whitespace-pre-line">
            {renderInlineTokens(block)}
          </p>
        );
      })}
    </div>
  );
}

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

  const speechSynthSupported =
    typeof window !== 'undefined' && 'speechSynthesis' in window;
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
      const timer = window.setTimeout(() => {
        inputRef.current?.focus();
      }, 60);
      return () => window.clearTimeout(timer);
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

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void sendQuestion(draft, false);
  };

  const handleTextareaKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      void sendQuestion(draft, false);
    }
  };

  return (
    <>
      {/* Mobile persistent floating trigger (desktop uses top bar Ask Coach + Home holographic sphere & waveform) */}
      {!open && (
        <button
          type="button"
          onClick={() => onOpenChange(true)}
          aria-label="Ask your Math Coach (type or speak)"
          className="fixed bottom-[76px] right-4 z-40 inline-flex min-h-[46px] items-center gap-2 rounded-full border border-blue-800/20 bg-[var(--accent)] px-4 py-2.5 text-sm font-bold text-white shadow-[0_8px_22px_rgba(29,78,216,0.32)] transition-all hover:bg-[var(--accent-hover)] md:hidden print:hidden"
        >
          <GraduationCap className="h-5 w-5 shrink-0" aria-hidden="true" />
          <span>Ask Coach</span>
        </button>
      )}

      {/* Slide-over Teacher / Coach / Mentor Drawer */}
      {open && (
        <div
          className="fixed inset-0 z-50 flex justify-end bg-slate-900/35 backdrop-blur-[2px] print:hidden"
          onClick={(e) => {
            if (e.target === e.currentTarget) onOpenChange(false);
          }}
        >
          <aside
            role="dialog"
            aria-modal="true"
            aria-label="Your Math Coach, Teacher, and Mentor"
            className="flex h-full w-full max-w-[440px] flex-col border-l border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-2xl"
          >
            {/* Header */}
            <header className="border-b border-[var(--border-subtle)] bg-[var(--bg-inset)] px-5 pb-4 pt-[max(1.25rem,env(safe-area-inset-top))]">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3">
                  <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[var(--accent)] text-[var(--text-on-accent)]">
                    <GraduationCap className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <div>
                    <p className="text-[11px] font-bold uppercase tracking-[0.06em] text-[var(--secondary)]">
                      Teacher · Coach · Mentor
                    </p>
                    <h2 className="font-display text-lg font-bold leading-tight text-[var(--text-primary)]">
                      Your Math Coach
                    </h2>
                  </div>
                </div>

                <div className="flex items-center gap-1 shrink-0">
                  {canReadAloud && (
                    <button
                      type="button"
                      onClick={handleToggleAutoRead}
                      aria-pressed={autoRead}
                      aria-label={
                        autoRead ? 'Turn off auto-read replies aloud' : 'Read coach replies aloud'
                      }
                      title={autoRead ? 'Voice replies on' : 'Voice replies off'}
                      className={`grid h-9 w-9 place-items-center rounded-lg border transition-colors ${
                        autoRead
                          ? 'border-[var(--secondary)] bg-teal-50 text-[var(--secondary)]'
                          : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                      }`}
                    >
                      {autoRead ? (
                        <Volume2 className="h-4 w-4" aria-hidden="true" />
                      ) : (
                        <VolumeX className="h-4 w-4" aria-hidden="true" />
                      )}
                    </button>
                  )}

                  {messages.length > 0 && (
                    <button
                      type="button"
                      onClick={handleClearChat}
                      aria-label="Clear coach conversation"
                      title="Start fresh"
                      className="grid h-9 w-9 place-items-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-muted)] transition-colors hover:border-red-300 hover:text-red-700"
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => onOpenChange(false)}
                    aria-label="Close Math Coach"
                    className="grid h-9 w-9 place-items-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-muted)] transition-colors hover:border-[var(--accent)] hover:text-[var(--text-primary)]"
                  >
                    <X className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </div>

              <p className="mt-2.5 truncate rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2.5 py-1 text-xs font-medium text-[var(--text-muted)]">
                With you on: <span className="font-semibold text-[var(--text-primary)]">{contextBadge}</span>
              </p>
            </header>

            {/* Conversation Stream */}
            <div className="flex-1 overflow-y-auto px-5 py-4 space-y-4">
              {messages.length === 0 ? (
                <div className="space-y-4">
                  <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-inset)] p-4">
                    <p className="text-sm font-bold text-[var(--text-primary)]">
                      Take your time — no question is too small.
                    </p>
                    <p className="mt-1.5 text-sm leading-relaxed text-[var(--text-muted)]">
                      I am here beside you across every lesson, formula, and practice set. Type a
                      question below or tap <strong className="text-[var(--text-primary)]">Speak</strong>{' '}
                      to talk it through out loud.
                    </p>
                  </div>

                  <div className="space-y-2">
                    <p className="text-[11px] font-bold uppercase tracking-[0.06em] text-[var(--text-muted)]">
                      Try asking
                    </p>
                    <div className="grid grid-cols-1 gap-2">
                      {starterPrompts.map((prompt) => (
                        <button
                          key={prompt}
                          type="button"
                          disabled={sending}
                          onClick={() => void sendQuestion(prompt, false)}
                          className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 py-2.5 text-left text-sm font-medium text-[var(--text-primary)] transition-colors hover:border-[var(--accent)] hover:bg-[var(--compass-bg-start)] disabled:opacity-50"
                        >
                          {prompt}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              ) : (
                messages.map((msg) => {
                  const isUser = msg.role === 'user';
                  const isSpeaking = speakingId === msg.id;
                  const isLoadingAudio = loadingAudioId === msg.id;
                  const isStreamingMsg = streamingId === msg.id;
                  return (
                    <div
                      key={msg.id}
                      className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}
                    >
                      <span className="mb-1 flex items-center gap-1.5 px-1 text-[11px] font-semibold text-[var(--text-muted)]">
                        {isUser ? (
                          <>
                            <span>You</span>
                            {msg.viaVoice && (
                              <span className="inline-flex items-center gap-0.5 text-[var(--secondary)]">
                                <Mic className="h-3 w-3" aria-hidden="true" />
                                spoken
                              </span>
                            )}
                          </>
                        ) : (
                          <span className="text-[var(--secondary)]">Math Coach</span>
                        )}
                      </span>
                      <div
                        className={`max-w-[90%] rounded-xl px-4 py-3 ${
                          isUser
                            ? 'bg-[var(--accent)] text-sm leading-relaxed text-[var(--text-on-accent)]'
                            : 'border border-[var(--border-subtle)] bg-[var(--bg-inset)] text-[var(--text-primary)]'
                        }`}
                      >
                        {isUser ? (
                          <p className="whitespace-pre-line">{msg.text}</p>
                        ) : (
                          <FormattedCoachText text={msg.text} />
                        )}
                      </div>

                      {!isUser && canReadAloud && !isStreamingMsg && (
                        <button
                          type="button"
                          onClick={() => void speakMessage(msg)}
                          className="mt-1 inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-xs font-semibold text-[var(--text-muted)] transition-colors hover:text-[var(--accent)]"
                        >
                          {isLoadingAudio ? (
                            <>
                              <Loader2 className="h-3 w-3 animate-spin text-[var(--accent)]" aria-hidden="true" />
                              <span>Loading voice…</span>
                            </>
                          ) : isSpeaking ? (
                            <>
                              <Square className="h-3 w-3 fill-current" aria-hidden="true" />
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
                    </div>
                  );
                })
              )}

              {sending && !streamingId && (
                <div className="flex flex-col items-start">
                  <span className="mb-1 px-1 text-[11px] font-semibold text-[var(--secondary)]">
                    Math Coach
                  </span>
                  <div className="inline-flex items-center gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-inset)] px-4 py-3 text-sm text-[var(--text-muted)]">
                    <Loader2 className="h-4 w-4 animate-spin text-[var(--accent)]" aria-hidden="true" />
                    <span>Thinking…</span>
                  </div>
                </div>
              )}

              {errorMsg && (
                <div
                  role="alert"
                  className="flex items-start gap-2 rounded-xl border border-amber-300 bg-amber-50 px-3.5 py-3 text-xs leading-relaxed text-amber-950"
                >
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" aria-hidden="true" />
                  <p className="flex-1">{errorMsg}</p>
                </div>
              )}

              <div ref={scrollEndRef} />
            </div>

            {/* Composer */}
            <footer className="border-t border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 pt-3 pb-[max(1rem,env(safe-area-inset-bottom))]">
              {(voice.mode === 'listening' ||
                voice.mode === 'recording' ||
                voice.mode === 'transcribing') && (
                <div className="mb-2.5 flex items-center justify-between gap-2 rounded-lg border border-teal-200 bg-teal-50 px-3 py-2 text-xs text-teal-950">
                  <div className="flex min-w-0 items-center gap-2">
                    <span
                      className={`h-2.5 w-2.5 shrink-0 rounded-full ${
                        voice.mode === 'transcribing'
                          ? 'bg-[var(--accent)] animate-pulse'
                          : 'bg-red-500 animate-pulse'
                      }`}
                      aria-hidden="true"
                    />
                    <span className="truncate font-semibold">
                      {voice.mode === 'transcribing'
                        ? 'Transcribing your question…'
                        : interimText
                          ? `"${interimText}"`
                          : 'Listening… ask your math question out loud'}
                    </span>
                  </div>
                  {voice.isActive && (
                    <button
                      type="button"
                      onClick={voice.stop}
                      className="shrink-0 rounded-md bg-teal-700 px-2.5 py-1 text-[11px] font-bold text-white hover:bg-teal-800"
                    >
                      Done
                    </button>
                  )}
                </div>
              )}

              <form onSubmit={handleFormSubmit} className="space-y-2">
                <div className="flex items-end gap-2">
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
                    className="flex-1 resize-none rounded-xl border border-[var(--border-input)] bg-[var(--bg-inset)] px-3.5 py-2.5 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-placeholder)] focus:border-[var(--accent)] focus:bg-[var(--bg-surface)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)]/20 disabled:opacity-60"
                  />

                  <button
                    type="submit"
                    disabled={sending || !draft.trim() || voice.mode === 'transcribing'}
                    aria-label="Send question"
                    className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-[var(--accent)] text-[var(--text-on-accent)] transition-colors hover:bg-[var(--accent-hover)] disabled:opacity-40"
                  >
                    <Send className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>

                <div className="flex items-center justify-between gap-2">
                  {voice.isSupported ? (
                    <button
                      type="button"
                      disabled={sending || voice.mode === 'transcribing'}
                      onClick={voice.start}
                      className={`inline-flex min-h-[38px] items-center gap-2 rounded-lg border px-3.5 py-1.5 text-xs font-bold transition-colors disabled:opacity-50 ${
                        voice.isActive
                          ? 'border-red-300 bg-red-50 text-red-700 hover:bg-red-100'
                          : 'border-[var(--border-subtle)] bg-[var(--bg-inset)] text-[var(--text-primary)] hover:border-[var(--secondary)] hover:text-[var(--secondary)]'
                      }`}
                    >
                      {voice.isActive ? (
                        <>
                          <Square className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                          <span>Stop &amp; ask</span>
                        </>
                      ) : (
                        <>
                          <Mic className="h-3.5 w-3.5 text-[var(--secondary)]" aria-hidden="true" />
                          <span>Speak to coach</span>
                        </>
                      )}
                    </button>
                  ) : (
                    <span className="text-[11px] text-[var(--text-muted)]">
                      Voice requires microphone support
                    </span>
                  )}

                  <span className="text-[11px] text-[var(--text-muted)]">
                    Type or speak · Enter to send
                  </span>
                </div>
              </form>
            </footer>
          </aside>
        </div>
      )}
    </>
  );
}
