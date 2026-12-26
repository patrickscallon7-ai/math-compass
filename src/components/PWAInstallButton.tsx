import { useEffect, useState } from 'react';
import { Download, MoreVertical, Share, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

export function PWAInstallButton({ compact = false }: { compact?: boolean }) {
  const { isInstallable, isInstalled, isIOS, isAndroid, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState<'ios' | 'android' | null>(null);

  useEffect(() => {
    if (!showGuide) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setShowGuide(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [showGuide]);

  if (isInstalled) {
    return null;
  }

  const buttonClass = `inline-flex items-center justify-center gap-2 rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-surface-2)] font-bold text-[var(--text-primary)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)] whitespace-nowrap shrink-0 ${
    compact ? 'min-h-[40px] px-3 py-1.5 text-xs' : 'min-h-[44px] px-4 py-2 text-sm'
  }`;

  if (isInstallable) {
    return (
      <button type="button" onClick={install} className={buttonClass}>
        <Download className="h-4 w-4 text-[var(--accent)]" aria-hidden="true" />
        <span>Install app</span>
      </button>
    );
  }

  if (isIOS || isAndroid) {
    const mode = isIOS ? 'ios' : 'android';
    return (
      <>
        <button type="button" onClick={() => setShowGuide(mode)} className={buttonClass}>
          {isIOS ? (
            <Share className="h-4 w-4 text-[var(--secondary)]" aria-hidden="true" />
          ) : (
            <MoreVertical className="h-4 w-4 text-[var(--secondary)]" aria-hidden="true" />
          )}
          <span>Install app</span>
        </button>

        {showGuide && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/65 p-4 backdrop-blur-xs"
            role="dialog"
            aria-modal="true"
            aria-labelledby="mobile-install-title"
            onClick={(e) => {
              if (e.target === e.currentTarget) {
                setShowGuide(null);
              }
            }}
          >
            <div className="w-full max-w-sm rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 text-[var(--text-primary)] shadow-2xl">
              <div className="flex items-start justify-between gap-4">
                <h2 id="mobile-install-title" className="font-display text-lg font-bold tracking-tight">
                  {showGuide === 'ios'
                    ? 'Add Math Compass to iPhone / iPad'
                    : 'Install Math Compass on Android'}
                </h2>
                <button
                  type="button"
                  onClick={() => setShowGuide(null)}
                  aria-label="Close install instructions"
                  className="flex min-h-[40px] min-w-[40px] items-center justify-center rounded-lg text-[var(--text-muted)] hover:bg-[var(--bg-surface-2)] hover:text-[var(--text-primary)]"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              {showGuide === 'ios' ? (
                <ol className="mt-4 space-y-2.5 text-sm text-[var(--text-muted)]">
                  <li>
                    1. Tap the <strong className="text-[var(--text-primary)]">Share</strong> button
                    in Safari’s toolbar.
                  </li>
                  <li>
                    2. Scroll down and choose{' '}
                    <strong className="text-[var(--text-primary)]">Add to Home Screen</strong>.
                  </li>
                  <li>
                    3. Tap <strong className="text-[var(--text-primary)]">Add</strong> — Math Compass
                    opens full-screen and works offline.
                  </li>
                </ol>
              ) : (
                <ol className="mt-4 space-y-2.5 text-sm text-[var(--text-muted)]">
                  <li>
                    1. Tap the <strong className="text-[var(--text-primary)]">⋮ Menu</strong> button
                    in your browser.
                  </li>
                  <li>
                    2. Choose{' '}
                    <strong className="text-[var(--text-primary)]">Install app</strong> or{' '}
                    <strong className="text-[var(--text-primary)]">Add to Home screen</strong>.
                  </li>
                  <li>
                    3. Launch Math Compass from your home screen for full-screen offline practice.
                  </li>
                </ol>
              )}
              <button
                type="button"
                onClick={() => setShowGuide(null)}
                className="mt-5 flex min-h-[46px] w-full items-center justify-center rounded-lg bg-[var(--accent)] px-4 py-2.5 text-sm font-bold text-[var(--text-on-accent)] transition-colors hover:bg-[var(--accent-hover)]"
              >
                Got it
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
}
