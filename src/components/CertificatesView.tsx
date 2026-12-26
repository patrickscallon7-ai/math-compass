import { useMemo, useState } from 'react';
import { Award, CheckCircle2, Download, Lock } from 'lucide-react';
import {
  downloadCertificatePng,
  getCertificates,
  type CertificateItem,
} from '../math/certificates';
import type { MathCompassExtras } from '../math/extras';
import type { MathCompassState } from '../math/types';
import { CertificateModal } from './CertificateModal';

interface CertificatesViewProps {
  state: MathCompassState;
  extras: MathCompassExtras;
  onUpdateLearnerName: (name: string) => void;
}

export function CertificatesView({
  state,
  extras,
  onUpdateLearnerName,
}: CertificatesViewProps) {
  const [selectedCert, setSelectedCert] = useState<CertificateItem | null>(null);
  const certificates = useMemo(() => getCertificates(state, extras), [state, extras]);

  const featureCerts = certificates.filter((c) => c.category === 'feature');
  const unitCerts = certificates.filter((c) => c.category === 'unit');
  const graduateCert = certificates.find((c) => c.category === 'milestone');
  const unlockedCount = certificates.filter((c) => c.unlocked).length;

  const renderCard = (cert: CertificateItem) => (
    <article
      key={cert.id}
      className={`flex flex-col justify-between rounded-xl border p-5 shadow-[var(--shadow-card)] ${
        cert.unlocked
          ? 'border-[var(--accent)]/50 bg-[var(--bg-surface)]'
          : 'border-[var(--border-subtle)] bg-[var(--bg-surface)]/80'
      }`}
    >
      <div>
        <div className="flex items-start justify-between gap-2">
          <span
            className={`inline-flex items-center gap-1.5 font-mono text-[11px] font-bold uppercase tracking-wider ${
              cert.unlocked ? 'text-[var(--secondary)]' : 'text-[var(--text-muted)]'
            }`}
          >
            {cert.unlocked ? (
              <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
            ) : (
              <Lock className="h-3.5 w-3.5" aria-hidden="true" />
            )}
            <span>{cert.unlocked ? 'Earned' : 'Locked'}</span>
          </span>
          <Award
            className={`h-5 w-5 shrink-0 ${
              cert.unlocked ? 'text-[var(--accent)]' : 'text-[var(--border-subtle)]'
            }`}
            aria-hidden="true"
          />
        </div>

        <h3 className="font-display mt-2 text-lg font-bold leading-snug text-[var(--text-primary)]">
          {cert.title}
        </h3>
        <p className="mt-1 text-xs leading-relaxed text-[var(--text-muted)]">
          {cert.unlocked ? cert.subtitle : cert.requirement}
        </p>
        <p className="font-mono mt-2.5 text-[11px] font-semibold text-[var(--secondary)] tabular-nums">
          {cert.progressText}
        </p>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-[var(--border-hairline)] pt-3.5">
        {cert.unlocked ? (
          <>
            <button
              type="button"
              onClick={() => setSelectedCert(cert)}
              className="inline-flex min-h-[38px] flex-1 items-center justify-center gap-1.5 rounded-lg bg-[var(--accent)] px-3 py-1.5 text-xs font-bold text-[var(--text-on-accent)] hover:bg-[var(--accent-hover)] whitespace-nowrap"
            >
              <Award className="h-3.5 w-3.5" aria-hidden="true" />
              <span>View / Print</span>
            </button>
            <button
              type="button"
              onClick={() => downloadCertificatePng(cert, extras.learnerName)}
              aria-label={`Download ${cert.title} certificate as PNG`}
              className="inline-flex min-h-[38px] items-center justify-center gap-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-inset)] px-3 py-1.5 text-xs font-bold text-[var(--text-primary)] hover:border-[var(--accent)] whitespace-nowrap"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              <span>PNG</span>
            </button>
          </>
        ) : (
          <a
            href={cert.ctaHref}
            className="inline-flex min-h-[38px] w-full items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-inset)] px-3 py-1.5 text-xs font-bold text-[var(--text-primary)] hover:border-[var(--accent)] hover:text-[var(--accent)] whitespace-nowrap"
          >
            {cert.ctaLabel} →
          </a>
        )}
      </div>
    </article>
  );

  return (
    <div className="space-y-8">
      <header className="flex flex-wrap items-end justify-between gap-4 border-b border-[var(--border-subtle)] pb-4">
        <div>
          <p className="text-sm font-semibold text-[var(--secondary)]">Earned milestones</p>
          <h1 className="font-display mt-1 text-balance text-3xl font-bold tracking-[-0.02em] text-[var(--text-primary)] sm:text-4xl">
            Certificates of Completion
          </h1>
          <p className="mt-1.5 max-w-[60ch] text-sm text-[var(--text-muted)] sm:text-base">
            Every study tool and math unit unlocks a printable, downloadable Certificate of
            Completion signed by Patrick Scallon.
          </p>
        </div>

        <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-2.5 text-right shadow-[var(--shadow-card)]">
          <span className="block text-xs text-[var(--text-muted)]">Certificates earned</span>
          <span className="font-mono text-lg font-bold text-[var(--text-primary)] tabular-nums">
            {unlockedCount} / {certificates.length}
          </span>
        </div>
      </header>

      {/* Learner Name Card */}
      <section className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 shadow-[var(--shadow-card)]">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <label htmlFor="gallery-learner-name" className="font-display text-base font-bold text-[var(--text-primary)]">
              Your name on certificates
            </label>
            <p className="text-xs text-[var(--text-muted)]">
              Saved on this device and automatically printed on every PNG download.
            </p>
          </div>
          <input
            id="gallery-learner-name"
            type="text"
            maxLength={60}
            value={extras.learnerName}
            onChange={(e) => onUpdateLearnerName(e.target.value)}
            placeholder="e.g. Jordan Rivera"
            className="min-h-[42px] w-full rounded-lg border border-[var(--border-input)] bg-[var(--bg-inset)] px-3 text-sm font-semibold text-[var(--text-primary)] placeholder:text-[var(--text-placeholder)] sm:max-w-xs"
          />
        </div>
      </section>

      {/* 4 Core Tool Certificates */}
      <section aria-labelledby="tool-certs-heading" className="space-y-4">
        <h2 id="tool-certs-heading" className="font-display text-2xl font-bold text-[var(--text-primary)]">
          Study tool certificates
        </h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {featureCerts.map(renderCard)}
        </div>
      </section>

      {/* Full Curriculum Grand Certificate */}
      {graduateCert && (
        <section aria-labelledby="grand-cert-heading" className="space-y-4">
          <h2 id="grand-cert-heading" className="font-display text-2xl font-bold text-[var(--text-primary)]">
            Grand milestone
          </h2>
          {renderCard(graduateCert)}
        </section>
      )}

      {/* Unit Mastery Certificates */}
      <section aria-labelledby="unit-certs-heading" className="space-y-4">
        <h2 id="unit-certs-heading" className="font-display text-2xl font-bold text-[var(--text-primary)]">
          Unit mastery certificates (Units 1–10)
        </h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {unitCerts.map(renderCard)}
        </div>
      </section>

      <CertificateModal
        certificate={selectedCert}
        recipientName={extras.learnerName}
        onChangeRecipientName={onUpdateLearnerName}
        onClose={() => setSelectedCert(null)}
      />
    </div>
  );
}
