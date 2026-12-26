import { useState } from 'react';
import { Check, Share2 } from 'lucide-react';

export function ShareAppButton({ compact = false }: { compact?: boolean }) {
  const [copied, setCopied] = useState(false);

  const handleShare = async () => {
    const shareUrl = window.location.origin;
    if (typeof navigator.share === 'function') {
      try {
        await navigator.share({
          title: 'Math Compass',
          text: 'Learn 50 math skills, ask the instant voice Math Coach, and practice offline free with Math Compass.',
          url: shareUrl,
        });
        return;
      } catch (err) {
        if (err instanceof DOMException && err.name === 'AbortError') {
          return;
        }
      }
    }

    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // clipboard unavailable
    }
  };

  return (
    <button
      type="button"
      onClick={handleShare}
      className={`inline-flex items-center justify-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] font-bold text-[var(--text-primary)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)] whitespace-nowrap shrink-0 ${
        compact ? 'min-h-[38px] px-3 py-1.5 text-xs' : 'min-h-[44px] px-4 py-2 text-sm'
      }`}
    >
      {copied ? (
        <>
          <Check className="h-4 w-4 text-[var(--secondary)]" aria-hidden="true" />
          <span>Copied link</span>
        </>
      ) : (
        <>
          <Share2 className="h-4 w-4 text-[var(--secondary)]" aria-hidden="true" />
          <span>Share app</span>
        </>
      )}
    </button>
  );
}
