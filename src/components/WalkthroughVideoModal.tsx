import { useEffect, useRef } from 'react';
import { Download, Video, X } from 'lucide-react';

interface WalkthroughVideoModalProps {
  open: boolean;
  onClose: () => void;
}

export const WALKTHROUGH_VIDEO_SRC = '/videos/math-compass-walkthrough.mp4';
export const WALKTHROUGH_VIDEO_FILENAME = 'math-compass-walkthrough.mp4';

export function WalkthroughVideoModal({ open, onClose }: WalkthroughVideoModalProps) {
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    if (!open) return;
    closeButtonRef.current?.focus();
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/65 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="walkthrough-video-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          onClose();
        }
      }}
    >
      <div className="w-full max-w-4xl overflow-hidden rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-2xl">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-hairline)] px-5 py-4 sm:px-6">
          <div className="flex items-center gap-2.5">
            <Video className="h-5 w-5 text-[var(--accent)]" aria-hidden="true" />
            <div>
              <h2
                id="walkthrough-video-title"
                className="font-display text-lg font-bold text-[var(--text-primary)] sm:text-xl"
              >
                How to use Math Compass
              </h2>
              <p className="text-xs text-[var(--text-muted)]">
                50-second guided tour · Checkup, interactive lessons, formulas, and flashcards
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <a
              href={WALKTHROUGH_VIDEO_SRC}
              download={WALKTHROUGH_VIDEO_FILENAME}
              className="inline-flex min-h-[38px] items-center gap-2 rounded-lg bg-[var(--accent)] px-3.5 py-2 text-xs font-bold text-[var(--text-on-accent)] transition-colors hover:bg-[var(--accent-hover)] whitespace-nowrap"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Download MP4 (4.1 MB)</span>
            </a>
            <button
              ref={closeButtonRef}
              type="button"
              onClick={onClose}
              aria-label="Close video walkthrough"
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-inset)] text-[var(--text-muted)] transition-colors hover:border-[var(--accent)] hover:text-[var(--text-primary)]"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        <div className="bg-slate-950 p-2 sm:p-3">
          <video
            controls
            autoPlay
            playsInline
            preload="metadata"
            src={WALKTHROUGH_VIDEO_SRC}
            className="aspect-[16/10] w-full rounded-lg bg-slate-950"
          >
            Your browser does not support embedded MP4 playback. Use the Download MP4 button above
            to save the video.
          </video>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-hairline)] bg-[var(--bg-inset)] px-5 py-3 text-xs text-[var(--text-muted)] sm:px-6">
          <span>
            Ready for Instagram, iPhone Photos, and desktop players (H.264 MP4).
          </span>
          <button
            type="button"
            onClick={onClose}
            className="font-bold text-[var(--text-primary)] underline-offset-4 hover:text-[var(--accent)] hover:underline"
          >
            Close player
          </button>
        </div>
      </div>
    </div>
  );
}
