import { useEffect } from 'react';
import { Award, CheckCircle2, Download, Printer, X } from 'lucide-react';
import {
  buildCertificateCode,
  downloadCertificatePng,
  formatCertificateDate,
  type CertificateItem,
} from '../math/certificates';

interface CertificateModalProps {
  certificate: CertificateItem | null;
  recipientName: string;
  onChangeRecipientName: (next: string) => void;
  onClose: () => void;
}

export function CertificateModal({
  certificate,
  recipientName,
  onChangeRecipientName,
  onClose,
}: CertificateModalProps) {
  useEffect(() => {
    if (!certificate) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [certificate, onClose]);

  if (!certificate) return null;

  const displayName = recipientName.trim() || 'Dedicated Learner';
  const issueDate = formatCertificateDate(certificate.issuedAt);
  const code = buildCertificateCode(certificate.id, certificate.issuedAt);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/65 p-4 backdrop-blur-xs print:static print:bg-white print:p-0"
      role="dialog"
      aria-modal="true"
      aria-labelledby="certificate-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-3xl overflow-hidden rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-2xl print:max-w-none print:rounded-none print:border-0 print:shadow-none">
        {/* Controls Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-hairline)] px-5 py-3.5 print:hidden">
          <div className="flex items-center gap-2">
            <Award className="h-5 w-5 text-[var(--accent)]" aria-hidden="true" />
            <h2
              id="certificate-modal-title"
              className="font-display text-lg font-bold text-[var(--text-primary)]"
            >
              Certificate of Completion
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => downloadCertificatePng(certificate, displayName)}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-[var(--accent)] px-3.5 py-2 text-xs font-bold text-[var(--text-on-accent)] hover:bg-[var(--accent-hover)] whitespace-nowrap"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Download PNG</span>
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-inset)] px-3.5 py-2 text-xs font-bold text-[var(--text-primary)] hover:border-[var(--accent)] whitespace-nowrap"
            >
              <Printer className="h-3.5 w-3.5 text-[var(--secondary)]" aria-hidden="true" />
              <span>Print</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close certificate preview"
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-muted)] hover:border-[var(--accent)] hover:text-[var(--text-primary)]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Name Customizer */}
        <div className="border-b border-[var(--border-hairline)] bg-[var(--bg-inset)] px-5 py-3 print:hidden">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <label
              htmlFor="certificate-recipient-name"
              className="text-xs font-bold text-[var(--text-primary)]"
            >
              Name shown on certificate
            </label>
            <input
              id="certificate-recipient-name"
              type="text"
              maxLength={60}
              value={recipientName}
              onChange={(e) => onChangeRecipientName(e.target.value)}
              placeholder="Enter your name"
              className="min-h-[38px] w-full rounded-lg border border-[var(--border-input)] bg-[var(--bg-surface)] px-3 text-sm font-semibold text-[var(--text-primary)] placeholder:text-[var(--text-placeholder)] sm:max-w-xs"
            />
          </div>
        </div>

        {/* Live Diploma Preview */}
        <div className="bg-[var(--bg-canvas)] p-5 sm:p-7 print:bg-white print:p-6">
          <div className="rounded-xl border-2 border-[var(--accent)] bg-[var(--bg-surface)] p-2 shadow-sm print:shadow-none">
            <div className="rounded-lg border border-[var(--border-subtle)] px-6 py-8 text-center sm:px-10 sm:py-10">
              <div className="inline-flex items-center gap-2">
                <span
                  aria-hidden="true"
                  className="grid h-7 w-7 place-items-center rounded-md bg-[var(--accent)] font-sans text-sm font-extrabold text-[var(--text-on-accent)]"
                >
                  ∠
                </span>
                <span className="font-display text-lg font-bold text-[var(--text-primary)]">
                  Math Compass
                </span>
              </div>

              <p className="font-mono mt-4 text-xs font-bold uppercase tracking-[0.14em] text-[var(--secondary)]">
                Certificate of Completion
              </p>

              <p className="mt-4 text-sm text-[var(--text-muted)]">This certifies that</p>
              <p className="font-display mx-auto mt-1 max-w-md border-b-2 border-[var(--border-subtle)] pb-2 text-3xl font-bold tracking-tight text-[var(--text-primary)] sm:text-4xl">
                {displayName}
              </p>

              <p className="mt-4 text-sm text-[var(--text-muted)]">has successfully completed</p>
              <h3 className="font-display mt-1 text-2xl font-bold text-[var(--accent)] sm:text-3xl">
                {certificate.title}
              </h3>
              <p className="mx-auto mt-2 max-w-[46ch] text-xs leading-relaxed text-[var(--text-muted)] sm:text-sm">
                {certificate.subtitle}
              </p>
              {certificate.detailLine && (
                <p className="font-mono mt-2 text-xs font-semibold text-[var(--secondary)]">
                  {certificate.detailLine}
                </p>
              )}

              <div className="mt-8 grid grid-cols-3 items-end gap-4">
                <div className="text-center">
                  <p className="border-b border-[var(--border-input)] pb-1 text-xs font-bold text-[var(--text-primary)] sm:text-sm">
                    {issueDate}
                  </p>
                  <p className="font-mono mt-1 text-[10px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                    Date awarded
                  </p>
                </div>

                <div className="flex flex-col items-center">
                  <div className="grid h-12 w-12 place-items-center rounded-full border-2 border-[var(--accent)] bg-[var(--compass-bg-start)] text-[var(--accent)]">
                    <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
                  </div>
                  <span className="font-mono mt-1 text-[9px] font-bold uppercase tracking-wider text-[var(--accent)]">
                    Verified
                  </span>
                </div>

                <div className="text-center">
                  <p className="font-display border-b border-[var(--border-input)] pb-1 text-sm font-bold italic text-[var(--text-primary)] sm:text-base">
                    Patrick Scallon
                  </p>
                  <p className="font-mono mt-1 text-[10px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                    Creator, Math Compass
                  </p>
                </div>
              </div>

              <p className="font-mono mt-6 text-[10px] text-[var(--text-muted)]">
                Certificate ID: {code}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
