import { useCallback, useEffect, useState, type FormEvent } from 'react';
import {
  collection,
  getCountFromServer,
  getDocs,
  limit,
  orderBy,
  query,
} from 'firebase/firestore';
import {
  Check,
  Download,
  ExternalLink,
  Instagram,
  RefreshCw,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { db, handleFirestoreError, OperationType } from '../firebase';
import {
  getAgeGroupLabel,
  getGradeLevelOption,
  GRADE_LEVELS,
  isCreatorAccount,
} from '../math/gradeLevels';
import {
  EMPTY_SOCIAL_LINKS,
  getActiveSocialItems,
  normalizeSocialInput,
  SOCIAL_PLATFORMS,
  type CreatorSocialLinks,
  type SocialPlatformId,
} from '../math/socialLinks';
import { WALKTHROUGH_VIDEO_FILENAME, WALKTHROUGH_VIDEO_SRC } from './WalkthroughVideoModal';

interface CreatorInsightsViewProps {
  socialLinks: CreatorSocialLinks;
  savingSocials: boolean;
  onSaveSocialLinks: (next: CreatorSocialLinks) => Promise<CreatorSocialLinks>;
}

interface LearnerRecord {
  uid: string;
  gradeLevel: string;
  age: number | null;
  updatedAtMs: number;
}

interface CreatorSummary {
  totalUsers: number;
  activeLast7Days: number;
  withAgeCount: number;
  averageAge: number | null;
  ageBuckets: Array<{ label: string; count: number }>;
  exactAges: Array<{ age: number; count: number }>;
  gradeCounts: Array<{ label: string; count: number }>;
}

const AGE_BUCKET_ORDER = ['9 & under', '10–13', '14–17', '18–24', '25+', 'Not shared'];

export function CreatorInsightsView({
  socialLinks,
  savingSocials,
  onSaveSocialLinks,
}: CreatorInsightsViewProps) {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [summary, setSummary] = useState<CreatorSummary | null>(null);
  const [draftLinks, setDraftLinks] = useState<CreatorSocialLinks>(socialLinks);
  const [socialFeedback, setSocialFeedback] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);

  const isCreator = isCreatorAccount(user);

  useEffect(() => {
    setDraftLinks(socialLinks);
  }, [socialLinks]);

  const loadInsights = useCallback(async () => {
    if (!isCreator) return;
    setLoading(true);
    const path = 'users';
    try {
      const usersRef = collection(db, 'users');
      const [countSnap, docsSnap] = await Promise.all([
        getCountFromServer(usersRef),
        getDocs(query(usersRef, orderBy('updatedAt', 'desc'), limit(500))),
      ]);

      const now = Date.now();
      const sevenDaysAgo = now - 7 * 24 * 60 * 60 * 1000;
      const records: LearnerRecord[] = docsSnap.docs.map((d) => {
        const data = d.data();
        const ts = data.updatedAt?.toMillis ? data.updatedAt.toMillis() : 0;
        const ageVal =
          typeof data.age === 'number' && Number.isFinite(data.age) ? Math.trunc(data.age) : null;
        return {
          uid: d.id,
          gradeLevel: typeof data.gradeLevel === 'string' ? data.gradeLevel : '',
          age: ageVal,
          updatedAtMs: ts,
        };
      });

      const ageBucketMap = new Map<string, number>();
      const exactAgeMap = new Map<number, number>();
      const gradeMap = new Map<string, number>();
      let ageSum = 0;
      let withAgeCount = 0;
      let activeLast7Days = 0;

      for (const r of records) {
        if (r.updatedAtMs >= sevenDaysAgo) activeLast7Days += 1;

        const bucket = getAgeGroupLabel(r.age);
        ageBucketMap.set(bucket, (ageBucketMap.get(bucket) || 0) + 1);

        if (r.age !== null) {
          withAgeCount += 1;
          ageSum += r.age;
          exactAgeMap.set(r.age, (exactAgeMap.get(r.age) || 0) + 1);
        }

        const gradeLabel = getGradeLevelOption(r.gradeLevel)?.label || 'Not selected yet';
        gradeMap.set(gradeLabel, (gradeMap.get(gradeLabel) || 0) + 1);
      }

      const ageBuckets = AGE_BUCKET_ORDER.map((label) => ({
        label,
        count: ageBucketMap.get(label) || 0,
      })).filter((b) => b.count > 0);

      const exactAges = Array.from(exactAgeMap.entries())
        .sort((a, b) => a[0] - b[0])
        .map(([age, count]) => ({ age, count }));

      const orderedGradeLabels = [
        ...GRADE_LEVELS.map((g) => g.label),
        'Not selected yet',
      ];
      const gradeCounts = orderedGradeLabels
        .map((label) => ({ label, count: gradeMap.get(label) || 0 }))
        .filter((g) => g.count > 0);

      setSummary({
        totalUsers: countSnap.data().count,
        activeLast7Days,
        withAgeCount,
        averageAge: withAgeCount > 0 ? Math.round((ageSum / withAgeCount) * 10) / 10 : null,
        ageBuckets,
        exactAges,
        gradeCounts,
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.LIST, path);
    } finally {
      setLoading(false);
    }
  }, [isCreator]);

  useEffect(() => {
    void loadInsights();
  }, [loadInsights]);

  if (!isCreator) {
    return null;
  }

  const handleFieldChange = (id: SocialPlatformId, value: string) => {
    setSocialFeedback(null);
    setDraftLinks((prev) => ({
      ...prev,
      [id]: value,
    }));
  };

  const handleSaveSocials = async (e: FormEvent) => {
    e.preventDefault();
    setSocialFeedback(null);

    const normalized: CreatorSocialLinks = { ...EMPTY_SOCIAL_LINKS };
    for (const meta of SOCIAL_PLATFORMS) {
      const raw = draftLinks[meta.id].trim();
      if (!raw) {
        normalized[meta.id] = '';
        continue;
      }
      const clean = normalizeSocialInput(meta.id, raw);
      if (!clean) {
        setSocialFeedback({
          type: 'error',
          message: `Please enter a valid ${meta.label} @username or https:// profile link.`,
        });
        return;
      }
      normalized[meta.id] = clean;
    }

    try {
      const saved = await onSaveSocialLinks(normalized);
      setDraftLinks(saved);
      setSocialFeedback({
        type: 'success',
        message: 'Saved! Your social media links now appear on the Home page.',
      });
    } catch {
      setSocialFeedback({
        type: 'error',
        message: 'Could not save right now. Check your connection and try again.',
      });
    }
  };

  const previewItems = getActiveSocialItems({
    instagram: normalizeSocialInput('instagram', draftLinks.instagram),
    tiktok: normalizeSocialInput('tiktok', draftLinks.tiktok),
    youtube: normalizeSocialInput('youtube', draftLinks.youtube),
    x: normalizeSocialInput('x', draftLinks.x),
    linkedin: normalizeSocialInput('linkedin', draftLinks.linkedin),
    website: normalizeSocialInput('website', draftLinks.website),
  });

  return (
    <div className="space-y-8">
      <header className="flex flex-wrap items-end justify-between gap-4 border-b border-[var(--border-subtle)] pb-4">
        <div>
          <p className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--secondary)]">
            <ShieldCheck className="h-4 w-4" aria-hidden="true" />
            <span>Creator-only view · Patrick Scallon</span>
          </p>
          <h1 className="font-display mt-1 text-balance text-3xl font-bold tracking-[-0.02em] text-[var(--text-primary)] sm:text-4xl">
            Creator studio & website stats.
          </h1>
          <p className="mt-1.5 max-w-[60ch] text-sm text-[var(--text-muted)]">
            Manage the social media links displayed in your bio on the Home page and view a private
            summary of how many people use Math Compass, their grades, and their ages.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <a
            href={WALKTHROUGH_VIDEO_SRC}
            download={WALKTHROUGH_VIDEO_FILENAME}
            className="inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-[var(--accent)] px-3.5 py-2 text-xs font-bold text-[var(--text-on-accent)] transition-colors hover:bg-[var(--accent-hover)] whitespace-nowrap"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Download tutorial MP4</span>
          </a>
          <button
            type="button"
            onClick={() => void loadInsights()}
            disabled={loading}
            className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 py-2 text-xs font-bold text-[var(--text-primary)] hover:border-[var(--accent)] disabled:opacity-60"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} aria-hidden="true" />
            <span>Refresh counts</span>
          </button>
        </div>
      </header>

      {/* Creator Social Media Links Manager */}
      <section
        aria-labelledby="creator-socials-heading"
        className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 shadow-[var(--shadow-card)]"
      >
        <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[var(--border-hairline)] pb-4">
          <div>
            <h2
              id="creator-socials-heading"
              className="font-display inline-flex items-center gap-2 text-xl font-bold text-[var(--text-primary)]"
            >
              <Instagram className="h-5 w-5 text-[var(--accent)]" aria-hidden="true" />
              <span>Your social media links</span>
            </h2>
            <p className="mt-1 text-sm text-[var(--text-muted)]">
              Add your @handle or full profile URL. Leave any blank to hide it from your About card.
            </p>
          </div>
          <a
            href="#home"
            className="text-xs font-bold text-[var(--accent)] underline-offset-4 hover:underline"
          >
            View About card →
          </a>
        </div>

        <form onSubmit={handleSaveSocials} className="mt-5 space-y-5">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {SOCIAL_PLATFORMS.map((platform) => (
              <div key={platform.id}>
                <label
                  htmlFor={`social-input-${platform.id}`}
                  className="block text-xs font-bold text-[var(--text-primary)]"
                >
                  {platform.label}
                </label>
                <input
                  id={`social-input-${platform.id}`}
                  type="text"
                  maxLength={200}
                  value={draftLinks[platform.id]}
                  onChange={(e) => handleFieldChange(platform.id, e.target.value)}
                  placeholder={platform.placeholder}
                  className="mt-1.5 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-inset)] px-3 py-2.5 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)]/60 focus:border-[var(--accent)] focus:outline-none"
                />
                <p className="mt-1 text-[11px] text-[var(--text-muted)]">{platform.hint}</p>
              </div>
            ))}
          </div>

          {previewItems.length > 0 && (
            <div className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-inset)] p-3.5">
              <p className="font-mono text-[11px] font-semibold text-[var(--secondary)]">
                Live button preview on Home page
              </p>
              <div className="mt-2 flex flex-wrap gap-2">
                {previewItems.map((item) => (
                  <a
                    key={item.id}
                    href={item.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1.5 text-xs font-bold text-[var(--text-primary)] hover:border-[var(--accent)] hover:text-[var(--accent)]"
                  >
                    <span>{item.label}</span>
                    {item.handle && item.handle !== item.label && (
                      <span className="font-mono font-normal text-[var(--text-muted)]">
                        {item.handle}
                      </span>
                    )}
                    <ExternalLink className="h-3 w-3 text-[var(--text-muted)]" aria-hidden="true" />
                  </a>
                ))}
              </div>
            </div>
          )}

          {socialFeedback && (
            <div
              role="status"
              className={`rounded-lg border px-4 py-2.5 text-sm font-semibold ${
                socialFeedback.type === 'success'
                  ? 'border-[var(--secondary)]/50 bg-[var(--bg-inset)] text-[var(--secondary)]'
                  : 'border-[var(--warn)]/50 bg-[var(--bg-inset)] text-[var(--warn)]'
              }`}
            >
              {socialFeedback.message}
            </div>
          )}

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="submit"
              disabled={savingSocials}
              className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-[var(--accent)] px-5 py-2 text-sm font-bold text-[var(--text-on-accent)] hover:bg-[var(--accent-hover)] disabled:opacity-60"
            >
              <Check className="h-4 w-4" aria-hidden="true" />
              <span>{savingSocials ? 'Saving…' : 'Save social links'}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setDraftLinks(EMPTY_SOCIAL_LINKS);
                setSocialFeedback(null);
              }}
              className="inline-flex min-h-[42px] items-center rounded-lg border border-[var(--border-subtle)] bg-transparent px-4 py-2 text-xs font-bold text-[var(--text-muted)] hover:border-[var(--accent)] hover:text-[var(--text-primary)]"
            >
              Clear all fields
            </button>
          </div>
        </form>
      </section>

      {loading && !summary ? (
        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-8 text-center text-sm text-[var(--text-muted)]">
          Loading learner summary…
        </div>
      ) : summary ? (
        <>
          <section className="grid grid-cols-1 divide-y divide-[var(--border-hairline)] rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-[var(--shadow-card)] sm:grid-cols-3 sm:divide-x sm:divide-y-0">
            <div className="p-5">
              <p className="font-mono text-xs font-semibold text-[var(--secondary)]">
                Signed-in users
              </p>
              <p className="font-mono mt-1 flex items-center gap-2 text-3xl font-bold text-[var(--text-primary)] tabular-nums">
                <Users className="h-6 w-6 text-[var(--accent)]" aria-hidden="true" />
                <span>{summary.totalUsers}</span>
              </p>
              <p className="mt-1 text-xs text-[var(--text-muted)]">
                Total accounts created on the website
              </p>
            </div>
            <div className="p-5">
              <p className="font-mono text-xs font-semibold text-[var(--secondary)]">
                Active (7 days)
              </p>
              <p className="font-mono mt-1 text-3xl font-bold text-[var(--text-primary)] tabular-nums">
                {summary.activeLast7Days}
              </p>
              <p className="mt-1 text-xs text-[var(--text-muted)]">
                Signed-in learners synced in the past week
              </p>
            </div>
            <div className="p-5">
              <p className="font-mono text-xs font-semibold text-[var(--secondary)]">
                Average age
              </p>
              <p className="font-mono mt-1 text-3xl font-bold text-[var(--text-primary)] tabular-nums">
                {summary.averageAge !== null ? summary.averageAge : '—'}
              </p>
              <p className="mt-1 text-xs text-[var(--text-muted)]">
                {summary.withAgeCount} learner{summary.withAgeCount === 1 ? '' : 's'} shared an age
              </p>
            </div>
          </section>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <section className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 shadow-[var(--shadow-card)]">
              <h2 className="font-display text-xl font-bold text-[var(--text-primary)]">
                Ages using the website
              </h2>
              {summary.ageBuckets.length === 0 ? (
                <p className="mt-3 text-sm text-[var(--text-muted)]">No learners recorded yet.</p>
              ) : (
                <ul className="mt-4 divide-y divide-[var(--border-hairline)]">
                  {summary.ageBuckets.map((b) => (
                    <li key={b.label} className="flex items-center justify-between py-2.5 text-sm">
                      <span className="font-semibold text-[var(--text-primary)]">{b.label}</span>
                      <span className="font-mono font-bold text-[var(--accent)] tabular-nums">
                        {b.count}
                      </span>
                    </li>
                  ))}
                </ul>
              )}

              {summary.exactAges.length > 0 && (
                <div className="mt-5 border-t border-[var(--border-hairline)] pt-4">
                  <p className="font-mono text-xs font-semibold text-[var(--secondary)]">
                    Reported ages breakdown
                  </p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {summary.exactAges.map((item) => (
                      <span
                        key={item.age}
                        className="rounded-md border border-[var(--border-hairline)] bg-[var(--bg-inset)] px-2.5 py-1 font-mono text-xs font-semibold text-[var(--text-primary)] tabular-nums"
                      >
                        Age {item.age}: {item.count}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </section>

            <section className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 shadow-[var(--shadow-card)]">
              <h2 className="font-display text-xl font-bold text-[var(--text-primary)]">
                Grade levels selected
              </h2>
              {summary.gradeCounts.length === 0 ? (
                <p className="mt-3 text-sm text-[var(--text-muted)]">No grades selected yet.</p>
              ) : (
                <ul className="mt-4 divide-y divide-[var(--border-hairline)]">
                  {summary.gradeCounts.map((g) => (
                    <li key={g.label} className="flex items-center justify-between py-2.5 text-sm">
                      <span className="font-semibold text-[var(--text-primary)]">{g.label}</span>
                      <span className="font-mono font-bold text-[var(--secondary)] tabular-nums">
                        {g.count}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </div>
        </>
      ) : null}
    </div>
  );
}
