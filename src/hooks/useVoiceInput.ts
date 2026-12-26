import { useCallback, useEffect, useRef, useState } from 'react';

interface SpeechRecognitionResultLike {
  readonly isFinal: boolean;
  readonly [index: number]: { readonly transcript: string };
}

interface SpeechRecognitionEventLike {
  readonly resultIndex: number;
  readonly results: {
    readonly length: number;
    readonly [index: number]: SpeechRecognitionResultLike;
  };
}

interface SpeechRecognitionErrorEventLike {
  readonly error: string;
}

interface SpeechRecognitionLike {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: ((event: SpeechRecognitionErrorEventLike) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
}

type SpeechRecognitionCtor = new () => SpeechRecognitionLike;

function getSpeechRecognitionCtor(): SpeechRecognitionCtor | null {
  if (typeof window === 'undefined') return null;
  const win = window as unknown as {
    SpeechRecognition?: SpeechRecognitionCtor;
    webkitSpeechRecognition?: SpeechRecognitionCtor;
  };
  return win.SpeechRecognition || win.webkitSpeechRecognition || null;
}

function getPreferredAudioMimeType(): string {
  if (typeof MediaRecorder === 'undefined' || typeof MediaRecorder.isTypeSupported !== 'function') {
    return '';
  }
  const isIOS =
    typeof navigator !== 'undefined' && /iphone|ipad|ipod/i.test(navigator.userAgent);
  const candidates = isIOS
    ? ['audio/mp4', 'audio/aac', 'audio/webm;codecs=opus', 'audio/webm', 'audio/ogg']
    : ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4', 'audio/ogg;codecs=opus', 'audio/ogg'];
  return candidates.find((type) => MediaRecorder.isTypeSupported(type)) || '';
}

function blobToBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      if (typeof reader.result !== 'string') {
        reject(new Error('Could not read audio recording.'));
        return;
      }
      const comma = reader.result.indexOf(',');
      resolve(comma >= 0 ? reader.result.slice(comma + 1) : reader.result);
    };
    reader.onerror = () => reject(new Error('Could not read audio recording.'));
    reader.readAsDataURL(blob);
  });
}

export type VoiceMode = 'idle' | 'listening' | 'recording' | 'transcribing';

interface UseVoiceInputOptions {
  onTranscript: (text: string, shouldAutoSend: boolean) => void;
  onInterim?: (text: string) => void;
  onError?: (message: string) => void;
}

const MAX_RECORD_MS = 60_000;

export function useVoiceInput({ onTranscript, onInterim, onError }: UseVoiceInputOptions) {
  const [mode, setMode] = useState<VoiceMode>('idle');
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const finalTextRef = useRef('');
  const interimTextRef = useRef('');
  const recordTimerRef = useRef<number | null>(null);
  const mountedRef = useRef(true);

  const onTranscriptRef = useRef(onTranscript);
  const onInterimRef = useRef(onInterim);
  const onErrorRef = useRef(onError);
  onTranscriptRef.current = onTranscript;
  onInterimRef.current = onInterim;
  onErrorRef.current = onError;

  const isSupported =
    typeof window !== 'undefined' &&
    Boolean(
      getSpeechRecognitionCtor() ||
        (typeof navigator.mediaDevices?.getUserMedia === 'function' &&
          typeof MediaRecorder !== 'undefined')
    );

  const releaseMediaStream = useCallback(() => {
    if (recordTimerRef.current !== null) {
      window.clearTimeout(recordTimerRef.current);
      recordTimerRef.current = null;
    }
    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach((track) => track.stop());
      mediaStreamRef.current = null;
    }
  }, []);

  const stopAll = useCallback(() => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {
        // Ignore already-stopped recognition instance.
      }
    }
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      try {
        mediaRecorderRef.current.stop();
      } catch {
        // Ignore already-stopped recorder.
      }
    }
  }, []);

  const cancelAll = useCallback(() => {
    if (recognitionRef.current) {
      recognitionRef.current.onresult = null;
      recognitionRef.current.onerror = null;
      recognitionRef.current.onend = null;
      try {
        recognitionRef.current.abort();
      } catch {
        // Ignore abort errors.
      }
      recognitionRef.current = null;
    }
    if (mediaRecorderRef.current) {
      mediaRecorderRef.current.onstop = null;
      mediaRecorderRef.current.ondataavailable = null;
      if (mediaRecorderRef.current.state !== 'inactive') {
        try {
          mediaRecorderRef.current.stop();
        } catch {
          // Ignore stop errors.
        }
      }
      mediaRecorderRef.current = null;
    }
    chunksRef.current = [];
    releaseMediaStream();
    if (mountedRef.current) {
      setMode('idle');
    }
  }, [releaseMediaStream]);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      cancelAll();
    };
  }, [cancelAll]);

  const transcribeRecordedBlob = useCallback(async (blob: Blob, mimeType: string) => {
    if (blob.size < 256) {
      onErrorRef.current?.('I did not hear anything yet. Tap Speak and ask your question.');
      if (mountedRef.current) setMode('idle');
      return;
    }
    if (mountedRef.current) setMode('transcribing');
    try {
      const audioBase64 = await blobToBase64(blob);
      const response = await fetch('/api/coach/transcribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          audioBase64,
          mimeType: mimeType || blob.type || 'audio/webm',
        }),
      });
      const data = (await response.json().catch(() => ({}))) as {
        transcript?: string;
        error?: string;
      };
      if (!response.ok || !data.transcript) {
        throw new Error(
          data.error || 'Could not transcribe your voice note. You can also type your question.'
        );
      }
      if (mountedRef.current) {
        onTranscriptRef.current(data.transcript, true);
      }
    } catch (err) {
      if (mountedRef.current) {
        onErrorRef.current?.(
          err instanceof Error
            ? err.message
            : 'Could not transcribe your voice note right now.'
        );
      }
    } finally {
      if (mountedRef.current) setMode('idle');
    }
  }, []);

  const startMediaRecording = useCallback(async () => {
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') {
      onErrorRef.current?.(
        'Voice input is not supported in this browser. Try Chrome, Edge, or Safari, or type your question.'
      );
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      if (!mountedRef.current) {
        stream.getTracks().forEach((track) => track.stop());
        return;
      }
      mediaStreamRef.current = stream;
      chunksRef.current = [];
      const preferredMime = getPreferredAudioMimeType();
      const recorder = preferredMime
        ? new MediaRecorder(stream, { mimeType: preferredMime })
        : new MediaRecorder(stream);
      mediaRecorderRef.current = recorder;

      recorder.ondataavailable = (event: BlobEvent) => {
        if (event.data && event.data.size > 0) {
          chunksRef.current.push(event.data);
        }
      };

      recorder.onstop = () => {
        const mimeType = recorder.mimeType || preferredMime || 'audio/webm';
        const blob = new Blob(chunksRef.current, { type: mimeType });
        chunksRef.current = [];
        mediaRecorderRef.current = null;
        releaseMediaStream();
        void transcribeRecordedBlob(blob, mimeType);
      };

      recorder.onerror = () => {
        releaseMediaStream();
        mediaRecorderRef.current = null;
        if (mountedRef.current) {
          setMode('idle');
          onErrorRef.current?.('Microphone recording stopped unexpectedly. Please try again.');
        }
      };

      recorder.start();
      setMode('recording');
      recordTimerRef.current = window.setTimeout(() => {
        if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
          mediaRecorderRef.current.stop();
        }
      }, MAX_RECORD_MS);
    } catch (err) {
      releaseMediaStream();
      if (mountedRef.current) {
        setMode('idle');
        const name = err instanceof Error ? err.name : '';
        if (name === 'NotAllowedError' || name === 'PermissionDeniedError') {
          onErrorRef.current?.(
            'Microphone access is blocked. Allow microphone permission in your browser settings to speak to your coach.'
          );
        } else {
          onErrorRef.current?.(
            'Could not access your microphone. Please check your device mic or type your question.'
          );
        }
      }
    }
  }, [releaseMediaStream, transcribeRecordedBlob]);

  const start = useCallback(() => {
    if (mode !== 'idle') {
      stopAll();
      return;
    }

    const SpeechCtor = getSpeechRecognitionCtor();
    if (!SpeechCtor) {
      void startMediaRecording();
      return;
    }

    finalTextRef.current = '';
    onInterimRef.current?.('');
    let fellBack = false;

    try {
      const recognition = new SpeechCtor();
      recognition.lang = 'en-US';
      recognition.continuous = false;
      recognition.interimResults = true;
      recognitionRef.current = recognition;

      recognition.onresult = (event) => {
        let interim = '';
        let finalChunk = finalTextRef.current;
        for (let i = event.resultIndex; i < event.results.length; i++) {
          const result = event.results[i];
          const text = result[0]?.transcript || '';
          if (result.isFinal) {
            finalChunk += `${text} `;
          } else {
            interim += text;
          }
        }
        finalTextRef.current = finalChunk;
        const preview = `${finalChunk}${interim}`.trim();
        interimTextRef.current = preview;
        onInterimRef.current?.(preview);
      };

      recognition.onerror = (event) => {
        const code = event.error;
        if (code === 'not-allowed' || code === 'service-not-allowed') {
          if (code === 'service-not-allowed' && !finalTextRef.current.trim()) {
            fellBack = true;
            recognitionRef.current = null;
            void startMediaRecording();
            return;
          }
          onErrorRef.current?.(
            'Microphone access is blocked. Allow microphone permission in your browser settings to speak to your coach.'
          );
        } else if (code === 'network' && !finalTextRef.current.trim()) {
          fellBack = true;
          recognitionRef.current = null;
          void startMediaRecording();
          return;
        } else if (code === 'no-speech') {
          onErrorRef.current?.('I did not hear anything. Tap Speak and try again.');
        } else if (code !== 'aborted') {
          onErrorRef.current?.('Voice recognition had a hiccup. Try speaking again or typing.');
        }
      };

      recognition.onend = () => {
        recognitionRef.current = null;
        if (fellBack || !mountedRef.current) return;
        const text = (finalTextRef.current.trim() || interimTextRef.current.trim());
        finalTextRef.current = '';
        interimTextRef.current = '';
        onInterimRef.current?.('');
        setMode('idle');
        if (text) {
          onTranscriptRef.current(text, true);
        }
      };

      setMode('listening');
      recognition.start();
    } catch {
      recognitionRef.current = null;
      void startMediaRecording();
    }
  }, [mode, startMediaRecording, stopAll]);

  return {
    mode,
    isSupported,
    isActive: mode === 'listening' || mode === 'recording',
    start,
    stop: stopAll,
    cancel: cancelAll,
  };
}
