import { useMemo, useState } from 'react';
import {
  ArrowRight,
  ArrowRightLeft,
  Award,
  BarChart3,
  BookOpen,
  Calculator,
  CalendarDays,
  Check,
  CheckSquare,
  Compass,
  Download,
  ExternalLink,
  Flame,
  Globe,
  Grid3x3,
  Inbox,
  Instagram,
  Layers,
  Mic,
  Pencil,
  PlayCircle,
  Printer,
  Search,
  Sigma,
  SlidersHorizontal,
  Target,
  Timer,
  Youtube,
  Zap,
} from 'lucide-react';
import { getCertificates } from '../math/certificates';
import { LESSONS, TRACKS } from '../math/curriculum';
import {
  calculateStreakDays,
  countOrganizedSkills,
  type MathCompassExtras,
} from '../math/extras';
import { POPULAR_FORMULAS } from '../math/formulas';
import {
  getActiveSocialItems,
  type CreatorSocialLinks,
  type SocialPlatformId,
} from '../math/socialLinks';
import { getToolkitDateKey, type MathCompassToolkit } from '../math/toolkit';
import type { MathCompassState } from '../math/types';
import { isLessonCompleted, nextRecommendedSkill } from '../math/utils';
import { PWAInstallButton } from './PWAInstallButton';
import { ShareAppButton } from './ShareAppButton';
import {
  WALKTHROUGH_VIDEO_FILENAME,
  WALKTHROUGH_VIDEO_SRC,
  WalkthroughVideoModal,
} from './WalkthroughVideoModal';

interface HomeViewProps {
  state: MathCompassState;
  extras?: MathCompassExtras;
  toolkit?: MathCompassToolkit;
  socialLinks?: CreatorSocialLinks;
  isCreator?: boolean;
  onOpenSearch?: () => void;
  onOpenCoach?: () => void;
}

function SocialIcon({ id }: { id: SocialPlatformId }) {
  if (id === 'instagram') return <Instagram className="h-4 w-4 text-[#1d4ed8]" aria-hidden="true" />;
  if (id === 'youtube') return <Youtube className="h-4 w-4 text-[#1d4ed8]" aria-hidden="true" />;
  return <Globe className="h-4 w-4 text-[#0f766e]" aria-hidden="true" />;
}

const TRACK_ICON_COMPONENTS = [
  Calculator,
  Layers,
  SlidersHorizontal,
  Sigma,
  Compass,
  Zap,
  Target,
  Award,
  BookOpen,
  Grid3x3,
];

const TRACK_ACCENTS = [
  'border-blue-200 bg-blue-50 text-[#1d4ed8]',
  'border-teal-200 bg-teal-50 text-[#0f766e]',
  'border-slate-300 bg-slate-100 text-[#0f172a]',
  'border-indigo-200 bg-indigo-50 text-indigo-700',
  'border-emerald-200 bg-emerald-50 text-emerald-700',
  'border-blue-200 bg-blue-50 text-[#1d4ed8]',
  'border-teal-200 bg-teal-50 text-[#0f766e]',
  'border-amber-200 bg-amber-50 text-amber-800',
  'border-violet-200 bg-violet-50 text-violet-700',
  'border-slate-300 bg-slate-100 text-[#0f172a]',
];

const WAVE_BARS = [
  { x: 10, h: 6, cls: 'holo-wave-bar-slow' },
  { x: 20, h: 10, cls: 'holo-wave-bar' },
  { x: 30, h: 8, cls: 'holo-wave-bar-alt' },
  { x: 40, h: 16, cls: 'holo-wave-bar' },
  { x: 50, h: 12, cls: 'holo-wave-bar-slow' },
  { x: 60, h: 20, cls: 'holo-wave-bar-alt' },
  { x: 70, h: 14, cls: 'holo-wave-bar' },
  { x: 80, h: 24, cls: 'holo-wave-bar-slow' },
  { x: 90, h: 18, cls: 'holo-wave-bar' },
  { x: 100, h: 30, cls: 'holo-wave-bar-alt' },
  { x: 110, h: 22, cls: 'holo-wave-bar' },
  { x: 120, h: 36, cls: 'holo-wave-bar-slow' },
  { x: 130, h: 26, cls: 'holo-wave-bar-alt' },
  { x: 140, h: 42, cls: 'holo-wave-bar' },
  { x: 150, h: 50, cls: 'holo-wave-bar-alt' },
  { x: 160, h: 38, cls: 'holo-wave-bar-slow' },
  { x: 170, h: 58, cls: 'holo-wave-bar' },
  { x: 180, h: 44, cls: 'holo-wave-bar-alt' },
  { x: 190, h: 32, cls: 'holo-wave-bar-slow' },
  { x: 200, h: 42, cls: 'holo-wave-bar' },
  { x: 210, h: 26, cls: 'holo-wave-bar-alt' },
  { x: 220, h: 34, cls: 'holo-wave-bar-slow' },
  { x: 230, h: 22, cls: 'holo-wave-bar' },
  { x: 240, h: 28, cls: 'holo-wave-bar-alt' },
  { x: 250, h: 18, cls: 'holo-wave-bar-slow' },
  { x: 260, h: 24, cls: 'holo-wave-bar' },
  { x: 270, h: 14, cls: 'holo-wave-bar-alt' },
  { x: 280, h: 18, cls: 'holo-wave-bar-slow' },
  { x: 290, h: 11, cls: 'holo-wave-bar' },
  { x: 300, h: 15, cls: 'holo-wave-bar-alt' },
  { x: 310, h: 8, cls: 'holo-wave-bar-slow' },
  { x: 320, h: 10, cls: 'holo-wave-bar' },
  { x: 330, h: 6, cls: 'holo-wave-bar-alt' },
];

function buildMonthCalendar(now: Date) {
  const year = now.getFullYear();
  const month = now.getMonth();
  const firstDayOfWeek = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const monthLabel = now.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
  const cells: Array<{ day: number | null; key: string }> = [];

  for (let i = 0; i < firstDayOfWeek; i += 1) {
    cells.push({ day: null, key: `empty-${i}` });
  }
  for (let day = 1; day <= daysInMonth; day += 1) {
    const m = String(month + 1).padStart(2, '0');
    const d = String(day).padStart(2, '0');
    cells.push({ day, key: `${year}-${m}-${d}` });
  }
  return { monthLabel, cells, todayKey: getToolkitDateKey(now) };
}

function LightCompassSphere() {
  return (
    <svg
      viewBox="0 0 360 320"
      className="h-full w-full select-none"
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <radialGradient id="light-outer-aura" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#dbeafe" stopOpacity="0.82" />
          <stop offset="48%" stopColor="#eff6ff" stopOpacity="0.45" />
          <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="light-inner-core" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="1" />
          <stop offset="55%" stopColor="#eff6ff" stopOpacity="0.96" />
          <stop offset="100%" stopColor="#dbeafe" stopOpacity="0.72" />
        </radialGradient>
      </defs>

      <circle cx="180" cy="160" r="154" fill="url(#light-outer-aura)" />

      {/* Outer calibrated dial rings */}
      <g className="hud-orbit-slow">
        <circle
          cx="180"
          cy="160"
          r="142"
          fill="none"
          stroke="#94a3b8"
          strokeOpacity="0.35"
          strokeWidth="1"
          strokeDasharray="10 14 2 14"
        />
        <circle
          cx="180"
          cy="160"
          r="130"
          fill="none"
          stroke="#1d4ed8"
          strokeOpacity="0.28"
          strokeWidth="1.4"
          strokeDasharray="36 22 8 22 56 26"
        />
        <circle cx="180" cy="30" r="3" fill="#1d4ed8" />
        <circle cx="310" cy="160" r="2.6" fill="#0f766e" />
      </g>

      <g className="hud-orbit-reverse">
        <circle
          cx="180"
          cy="160"
          r="114"
          fill="none"
          stroke="#1d4ed8"
          strokeOpacity="0.26"
          strokeWidth="2.5"
          strokeDasharray="24 14 6 12 40 18"
        />
        <circle
          cx="180"
          cy="160"
          r="104"
          fill="none"
          stroke="#64748b"
          strokeOpacity="0.32"
          strokeWidth="1"
          strokeDasharray="2 7"
        />
      </g>

      {/* Main crisp white-blue geometric sphere */}
      <circle cx="180" cy="160" r="90" fill="url(#light-inner-core)" />
      <circle
        cx="180"
        cy="160"
        r="90"
        fill="none"
        stroke="#0f172a"
        strokeOpacity="0.22"
        strokeWidth="1.6"
      />

      {/* Precision wireframe latitude / longitude */}
      <g fill="none" stroke="#1d4ed8">
        <ellipse cx="180" cy="160" rx="86" ry="28" strokeOpacity="0.28" strokeWidth="1" transform="rotate(-22 180 160)" />
        <ellipse cx="180" cy="160" rx="86" ry="28" strokeOpacity="0.26" strokeWidth="1" transform="rotate(28 180 160)" />
        <ellipse cx="180" cy="160" rx="84" ry="52" strokeOpacity="0.18" strokeWidth="1" transform="rotate(-8 180 160)" />
        <ellipse cx="180" cy="160" rx="42" ry="86" strokeOpacity="0.26" strokeWidth="1" transform="rotate(14 180 160)" />
        <ellipse cx="180" cy="160" rx="66" ry="82" strokeOpacity="0.18" strokeWidth="0.9" transform="rotate(-35 180 160)" />
      </g>

      {/* Compass cardinal ticks */}
      <g stroke="#0f172a" strokeOpacity="0.35" strokeWidth="1.4">
        <line x1="180" y1="54" x2="180" y2="76" />
        <line x1="180" y1="244" x2="180" y2="266" />
        <line x1="74" y1="160" x2="96" y2="160" />
        <line x1="264" y1="160" x2="286" y2="160" />
      </g>

      {/* Subtle plotted nodes */}
      <g fill="#0f172a">
        <circle cx="136" cy="120" r="2.4" fillOpacity="0.7" />
        <circle cx="222" cy="134" r="2" fillOpacity="0.65" />
        <circle cx="156" cy="198" r="2.1" fillOpacity="0.65" />
        <circle cx="216" cy="188" r="1.9" fillOpacity="0.6" />
      </g>

      {/* Center compass emblem */}
      <circle cx="180" cy="160" r="22" fill="#ffffff" stroke="#1d4ed8" strokeWidth="1.6" />
      <text
        x="180"
        y="168"
        textAnchor="middle"
        fontSize="24"
        fontWeight="800"
        fill="#0f172a"
        fontFamily="ui-sans-serif, system-ui, sans-serif"
      >
        ∠
      </text>
    </svg>
  );
}

function LightPedestalRings() {
  return (
    <svg
      viewBox="0 0 560 76"
      className="pointer-events-none mx-auto h-auto w-full max-w-[520px] select-none"
      aria-hidden="true"
      focusable="false"
    >
      <ellipse cx="280" cy="40" rx="242" ry="26" fill="none" stroke="#cbd5e1" strokeWidth="1" />
      <ellipse cx="280" cy="39" rx="198" ry="20" fill="none" stroke="#93c5fd" strokeWidth="1.2" strokeDasharray="28 12 10 12" />
      <ellipse cx="280" cy="38" rx="154" ry="15" fill="none" stroke="#1d4ed8" strokeOpacity="0.32" strokeWidth="1.3" />
      <ellipse cx="280" cy="37" rx="108" ry="10" fill="none" stroke="#0f766e" strokeOpacity="0.35" strokeWidth="1.2" strokeDasharray="14 8" />
      <ellipse cx="280" cy="36" rx="64" ry="6" fill="rgba(29, 78, 216, 0.08)" stroke="#1d4ed8" strokeOpacity="0.45" strokeWidth="1.2" />
    </svg>
  );
}

export function HomeView({
  state,
  extras,
  toolkit,
  socialLinks,
  isCreator = false,
  onOpenSearch,
  onOpenCoach,
}: HomeViewProps) {
  const [videoModalOpen, setVideoModalOpen] = useState(() => {
    if (typeof window === 'undefined') return false;
    return new URLSearchParams(window.location.search).get('video') === '1';
  });

  const recommendedId = nextRecommendedSkill(state, LESSONS.length);
  const recommendedLesson = recommendedId !== null ? LESSONS[recommendedId] : null;
  const activeSocials = getActiveSocialItems(socialLinks);
  const streak = extras ? calculateStreakDays(extras.warmup.completedDates) : 0;
  const organizedCount = extras ? countOrganizedSkills(extras) : 0;

  const certs = useMemo(() => (extras ? getCertificates(state, extras) : []), [state, extras]);
  const earnedCertCount = certs.filter((c) => c.unlocked).length;
  const totalCertCount = certs.length || 15;

  const completedLessonsCount = useMemo(
    () => LESSONS.filter((l) => isLessonCompleted(state, l.id)).length,
    [state]
  );

  const openMistakesCount = state.mistakes?.length || 0;
  const lessonPct = Math.round((completedLessonsCount / LESSONS.length) * 100);
  const certPct = Math.round((earnedCertCount / totalCertCount) * 100);
  const practicePct = state.diagnostic
    ? Math.min(
        100,
        Math.round(
          (state.diagnostic.results.filter((r) => r.ok).length /
            Math.max(1, state.diagnostic.results.length)) *
            100
        )
      )
    : 0;

  const now = useMemo(() => new Date(), []);
  const calendar = useMemo(() => buildMonthCalendar(now), [now]);
  const activeDateKeys = useMemo(() => {
    const set = new Set<string>();
    for (const d of extras?.warmup.completedDates || []) {
      set.add(d);
    }
    if (toolkit?.dailyActivity) {
      for (const [k, count] of Object.entries(toolkit.dailyActivity)) {
        if (count > 0) set.add(k);
      }
    }
    return set;
  }, [extras?.warmup.completedDates, toolkit?.dailyActivity]);

  const didWarmupToday = Boolean(extras?.warmup.completedDates.includes(calendar.todayKey));
  const sprintsCount = extras?.sprints.length || 0;

  const trackBarData = useMemo(
    () =>
      TRACKS.map((track) => {
        const trackLessons = LESSONS.filter((l) => l.trackId === track.id);
        const done = trackLessons.filter((l) => isLessonCompleted(state, l.id)).length;
        const pct = trackLessons.length > 0 ? Math.round((done / trackLessons.length) * 100) : 0;
        return { id: track.id, name: track.name, done, total: trackLessons.length, pct };
      }),
    [state]
  );

  const studyQueue = [
    {
      tag: 'Step 1',
      title: state.diagnostic ? 'Retake Checkup' : 'Math Checkup',
      href: '#check',
      active: !state.diagnostic,
    },
    {
      tag: 'Next',
      title: recommendedLesson ? recommendedLesson.title : 'Browse Lessons',
      href: recommendedLesson ? `#lesson-${recommendedLesson.id}` : '#learn',
      active: Boolean(state.diagnostic),
    },
    {
      tag: 'Daily',
      title: didWarmupToday ? 'Warm-Up Complete' : 'Daily Warm-Up',
      href: '#warmup',
      active: false,
    },
    {
      tag: 'Focus',
      title: 'Calm Focus Timer',
      href: '#focus',
      active: false,
    },
  ];

  const milestones = [
    {
      label: 'Take the math checkup',
      done: Boolean(state.diagnostic),
      progress: state.diagnostic ? 100 : 0,
      href: '#check',
    },
    {
      label: 'Complete your 1st lesson',
      done: completedLessonsCount >= 1,
      progress: completedLessonsCount >= 1 ? 100 : 0,
      href: recommendedLesson ? `#lesson-${recommendedLesson.id}` : '#learn',
    },
    {
      label: "Finish today's warm-up",
      done: didWarmupToday,
      progress: didWarmupToday ? 100 : 0,
      href: '#warmup',
    },
    {
      label: 'Complete a practice sprint',
      done: sprintsCount >= 1,
      progress: sprintsCount >= 1 ? 100 : 0,
      href: '#sprint',
    },
    {
      label: 'Earn your 1st certificate',
      done: earnedCertCount >= 1,
      progress: earnedCertCount >= 1 ? 100 : Math.min(99, lessonPct),
      href: '#certificates',
    },
  ];

  const quickRows = [
    {
      title: recommendedLesson ? recommendedLesson.title : 'The quadratic formula',
      sub: 'Recommended next lesson',
      badge: 'Open',
      href: recommendedLesson ? `#lesson-${recommendedLesson.id}` : '#lesson-41',
    },
    {
      title: 'Formula Flashcards',
      sub: 'Active recall practice deck',
      badge: String(POPULAR_FORMULAS.length),
      href: '#memorize',
    },
    {
      title: 'Mistakes Review',
      sub: 'Retry missed questions gently',
      badge: String(openMistakesCount),
      href: '#mistakes',
    },
    {
      title: 'Certificates',
      sub: 'Download PNG diplomas',
      badge: `${earnedCertCount}/${totalCertCount}`,
      href: '#certificates',
    },
    {
      title: 'Times Tables',
      sub: '12×12 fluency trainer',
      badge: 'Drill',
      href: '#tables',
    },
  ];

  const donutRadius = 26;
  const donutCircumference = 2 * Math.PI * donutRadius;
  const donutOffset = donutCircumference - (lessonPct / 100) * donutCircumference;

  const sessionSteps = [
    {
      num: '01',
      title: 'Start with a short checkup',
      desc: '15 questions across all tracks — skip freely with no penalty.',
      href: '#check',
      cta: state.diagnostic ? 'Retake' : 'Start',
    },
    {
      num: '02',
      title: recommendedLesson ? `Continue: ${recommendedLesson.title}` : 'Learn one skill at a time',
      desc: `Full start-to-finish guides & fresh problems across ${LESSONS.length} skills.`,
      href: recommendedLesson ? `#lesson-${recommendedLesson.id}` : '#learn',
      cta: 'Open',
    },
    {
      num: '03',
      title: 'Use the formula library',
      desc: `${POPULAR_FORMULAS.length} formulas with calculators & active-recall flashcards.`,
      href: '#formulas',
      cta: 'View',
    },
    {
      num: '04',
      title: 'Verify unit mastery',
      desc: '20-question unit tests and printable Certificates of Completion.',
      href: '#units',
      cta: 'Units',
    },
  ];

  return (
    <div className="space-y-8">
      {/* SYMMETRICAL 3-COLUMN OVERVIEW (crisp white cards & black wording) */}
      <section
        aria-label="Math Compass overview"
        className="holo-stage-perspective relative overflow-hidden rounded-3xl pb-6 pt-2"
      >
        <div
          aria-hidden="true"
          className="holo-floor-grid pointer-events-none absolute bottom-0 left-1/2 h-40 w-[92%] max-w-[1160px] -translate-x-1/2 opacity-70"
        />

        <div className="relative z-10 grid grid-cols-1 items-stretch gap-5 xl:grid-cols-[minmax(310px,1.02fr)_minmax(390px,1.22fr)_minmax(300px,0.98fr)] xl:gap-4">
          {/* LEFT WING */}
          <div className="holo-tilt-left order-2 flex flex-col gap-4 xl:order-1">
            {/* Study Calendar */}
            <div className="holo-panel flex flex-1 flex-col justify-between rounded-2xl p-4">
              <div className="mb-3 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="grid h-7 w-7 place-items-center rounded-lg border border-blue-200 bg-blue-50 text-[#1d4ed8]">
                    <CalendarDays className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <h2 className="font-mono text-[11px] font-bold uppercase tracking-[0.1em] text-[#0f172a]">
                    Study Calendar
                  </h2>
                </div>
                <span className="font-mono text-[10px] font-semibold text-slate-600">
                  {calendar.monthLabel}
                </span>
              </div>

              <div className="grid flex-1 grid-cols-1 items-center gap-3 sm:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
                <div>
                  <div className="mb-1.5 grid grid-cols-7 gap-0.5 text-center font-mono text-[9px] font-semibold uppercase text-slate-500">
                    {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((wd, i) => (
                      <span key={`${wd}-${i}`}>{wd}</span>
                    ))}
                  </div>
                  <div className="grid grid-cols-7 gap-1 text-center font-mono text-[10px] tabular-nums">
                    {calendar.cells.map((cell) => {
                      if (cell.day === null) {
                        return <span key={cell.key} className="h-5" />;
                      }
                      const isToday = cell.key === calendar.todayKey;
                      const practiced = activeDateKeys.has(cell.key);
                      return (
                        <span
                          key={cell.key}
                          className={`grid h-5 place-items-center rounded-[4px] ${
                            isToday
                              ? 'bg-[#1d4ed8] font-bold text-white'
                              : practiced
                                ? 'border border-teal-300 bg-teal-50 font-semibold text-[#0f766e]'
                                : 'text-[#0f172a]'
                          }`}
                        >
                          {cell.day}
                        </span>
                      );
                    })}
                  </div>
                </div>

                <ul className="space-y-2 border-t border-slate-200 pt-2.5 sm:border-l sm:border-t-0 sm:pl-3 sm:pt-0">
                  {studyQueue.map((item) => (
                    <li key={item.title}>
                      <a
                        href={item.href}
                        className={`flex items-center gap-2 rounded-lg px-2 py-2 text-[11px] transition-colors ${
                          item.active
                            ? 'border border-blue-200 bg-blue-50 text-[#0f172a]'
                            : 'border border-slate-200 bg-slate-50 text-[#0f172a] hover:border-[#1d4ed8] hover:bg-blue-50/60'
                        }`}
                      >
                        <span className="font-mono w-9 shrink-0 text-[9px] font-bold uppercase text-[#1d4ed8]">
                          {item.tag}
                        </span>
                        <span className="truncate font-semibold">{item.title}</span>
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Course Progress */}
            <div className="holo-panel flex flex-1 flex-col justify-between rounded-2xl p-4">
              <div className="mb-3 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="grid h-7 w-7 place-items-center rounded-lg border border-blue-200 bg-blue-50 text-[#1d4ed8]">
                    <BarChart3 className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <h2 className="font-mono text-[11px] font-bold uppercase tracking-[0.1em] text-[#0f172a]">
                    Course Progress
                  </h2>
                </div>
                <a
                  href="#progress"
                  className="font-mono text-[10px] font-bold text-[#1d4ed8] hover:underline"
                >
                  Details →
                </a>
              </div>

              <div className="grid flex-1 grid-cols-[minmax(0,1.4fr)_auto] items-center gap-4">
                <div>
                  <svg
                    viewBox="0 0 212 72"
                    className="h-[74px] w-full"
                    role="img"
                    aria-label="Mastery bar chart across all 10 math courses"
                  >
                    <line x1="0" y1="68" x2="212" y2="68" stroke="#cbd5e1" strokeWidth="1" />
                    {trackBarData.map((bar, idx) => {
                      const x = 4 + idx * 20.6;
                      return (
                        <g key={bar.id}>
                          <title>{`${bar.name}: ${bar.done}/${bar.total} lessons (${bar.pct}%)`}</title>
                          {[0, 1, 2, 3, 4].map((slot) => {
                            const lit = slot < bar.done;
                            const y = 55 - slot * 12;
                            return (
                              <rect
                                key={slot}
                                x={x}
                                y={y}
                                width="13"
                                height="8"
                                rx="2"
                                fill={lit ? '#1d4ed8' : '#e2e8f0'}
                                stroke={lit ? '#1e40af' : '#cbd5e1'}
                                strokeWidth="0.6"
                              />
                            );
                          })}
                        </g>
                      );
                    })}
                  </svg>
                  <div className="mt-3 space-y-1.5 text-[11px]">
                    <div className="flex items-center justify-between text-slate-700">
                      <span>Lessons mastered</span>
                      <span className="font-mono font-bold text-[#0f172a] tabular-nums">
                        {completedLessonsCount}/{LESSONS.length}
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-slate-700">
                      <span>Daily streak</span>
                      <span className="font-mono font-bold text-[#0f172a] tabular-nums">
                        {streak} {streak === 1 ? 'day' : 'days'}
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-slate-700">
                      <span>Saved &amp; notes</span>
                      <span className="font-mono font-bold text-[#0f766e] tabular-nums">
                        {organizedCount}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex flex-col items-center">
                  <div className="relative h-24 w-24">
                    <svg viewBox="0 0 68 68" className="h-full w-full -rotate-90" aria-hidden="true">
                      <circle
                        cx="34"
                        cy="34"
                        r={donutRadius}
                        fill="none"
                        stroke="#e2e8f0"
                        strokeWidth="6.5"
                      />
                      {lessonPct > 0 && (
                        <circle
                          cx="34"
                          cy="34"
                          r={donutRadius}
                          fill="none"
                          stroke="#1d4ed8"
                          strokeWidth="6.5"
                          strokeLinecap="round"
                          strokeDasharray={donutCircumference}
                          strokeDashoffset={donutOffset}
                        />
                      )}
                    </svg>
                    <div className="absolute inset-0 flex items-center justify-center">
                      <span className="font-mono text-sm font-bold text-[#0f172a] tabular-nums">
                        {lessonPct}%
                      </span>
                    </div>
                  </div>
                  <span className="mt-1 font-mono text-[9px] font-bold uppercase tracking-[0.08em] text-slate-600">
                    Mastery
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* CENTER STAGE */}
          <div className="order-1 flex flex-col items-center justify-center text-center xl:order-2">
            <button
              type="button"
              onClick={() => (onOpenCoach ? onOpenCoach() : window.location.assign('#check'))}
              aria-label="Open your voice-enabled Math Coach"
              className="group relative mx-auto grid h-[230px] w-[275px] cursor-pointer place-items-center rounded-full sm:h-[278px] sm:w-[330px]"
            >
              <div className="h-full w-full transition-transform duration-300 group-hover:scale-[1.03]">
                <LightCompassSphere />
              </div>
            </button>

            <h1 className="holo-wordmark font-display -mt-4 text-3xl font-bold tracking-[0.1em] uppercase sm:text-4xl lg:text-[2.65rem]">
              MATH COMPASS
            </h1>
            <p className="mt-1.5 text-sm font-medium text-slate-700 sm:text-[15px]">
              Your Personal Math Coach &amp; Study Studio
            </p>

            {/* Voice Waveform Equalizer */}
            <button
              type="button"
              onClick={() => onOpenCoach?.()}
              aria-label="Tap to speak or type a question to your Math Coach"
              className="group relative mt-3 flex w-full max-w-[360px] cursor-pointer flex-col items-center rounded-xl py-1 transition-transform hover:scale-[1.02]"
            >
              <svg
                viewBox="0 0 340 68"
                className="h-14 w-full"
                aria-hidden="true"
                focusable="false"
              >
                <line x1="0" y1="34" x2="340" y2="34" stroke="#cbd5e1" strokeWidth="1" />
                {WAVE_BARS.map((bar) => (
                  <rect
                    key={bar.x}
                    x={bar.x - 2}
                    y={34 - bar.h / 2}
                    width="3.2"
                    height={bar.h}
                    rx="1.6"
                    fill="#1d4ed8"
                    className={bar.cls}
                  />
                ))}
              </svg>
              <span className="mt-0.5 inline-flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase tracking-[0.12em] text-[#0f172a] group-hover:text-[#1d4ed8]">
                <Mic className="h-3 w-3 text-[#1d4ed8]" aria-hidden="true" />
                <span>Tap waveform to ask your Math Coach</span>
              </span>
            </button>

            <div className="-mt-1 w-full">
              <LightPedestalRings />
            </div>

            <div className="mt-1 flex flex-wrap items-center justify-center gap-2.5">
              {!state.diagnostic ? (
                <a
                  href="#check"
                  className="holo-cta-primary inline-flex min-h-[42px] items-center justify-center rounded-xl px-5 py-2 text-xs font-bold transition-all whitespace-nowrap"
                >
                  Take math checkup
                </a>
              ) : (
                <a
                  href={recommendedLesson ? `#lesson-${recommendedLesson.id}` : '#progress'}
                  className="holo-cta-primary inline-flex min-h-[42px] items-center justify-center rounded-xl px-5 py-2 text-xs font-bold transition-all whitespace-nowrap"
                >
                  {recommendedLesson
                    ? `Continue: ${recommendedLesson.title}`
                    : 'View progress'}
                </a>
              )}
              <a
                href="#learn"
                className="holo-cta-glass inline-flex min-h-[42px] items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold transition-all whitespace-nowrap"
              >
                <span>Browse 50 lessons</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
              <button
                type="button"
                onClick={() => setVideoModalOpen(true)}
                className="holo-cta-glass inline-flex min-h-[42px] items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition-all whitespace-nowrap"
              >
                <PlayCircle className="h-4 w-4 text-[#1d4ed8]" aria-hidden="true" />
                <span>Video tour</span>
              </button>
            </div>
          </div>

          {/* RIGHT WING */}
          <div className="holo-tilt-right order-3 flex flex-col gap-4">
            {/* Study Checklist */}
            <div className="holo-panel flex flex-1 flex-col justify-between rounded-2xl p-4">
              <div className="mb-3 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="grid h-7 w-7 place-items-center rounded-lg border border-blue-200 bg-blue-50 text-[#1d4ed8]">
                    <CheckSquare className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <h2 className="font-mono text-[11px] font-bold uppercase tracking-[0.1em] text-[#0f172a]">
                    Study Checklist
                  </h2>
                </div>
                <span className="font-mono text-[10px] font-bold text-slate-700 tabular-nums">
                  {milestones.filter((m) => m.done).length}/{milestones.length}
                </span>
              </div>

              <ul className="space-y-2.5">
                {milestones.map((item) => (
                  <li key={item.label}>
                    <a
                      href={item.href}
                      className="group flex items-center gap-3 rounded-lg border border-transparent px-1.5 py-1 transition-colors hover:border-slate-200 hover:bg-slate-50"
                    >
                      <span
                        className={`grid h-5 w-5 shrink-0 place-items-center rounded-full border ${
                          item.done
                            ? 'border-[#1d4ed8] bg-[#1d4ed8] text-white'
                            : 'border-slate-300 bg-white text-transparent group-hover:border-[#1d4ed8]'
                        }`}
                      >
                        <Check className="h-3 w-3 stroke-[3]" aria-hidden="true" />
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-xs font-semibold text-[#0f172a]">
                          {item.label}
                        </p>
                        <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-200">
                          {item.progress > 0 && (
                            <svg viewBox="0 0 100 6" className="h-full w-full" preserveAspectRatio="none" aria-hidden="true">
                              <rect
                                x="0"
                                y="0"
                                width={item.progress}
                                height="6"
                                rx="3"
                                fill={item.done ? '#0f766e' : '#1d4ed8'}
                              />
                            </svg>
                          )}
                        </div>
                      </div>
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            {/* Quick Access */}
            <div className="holo-panel flex flex-1 flex-col justify-between rounded-2xl p-4">
              <div className="mb-3 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="grid h-7 w-7 place-items-center rounded-lg border border-blue-200 bg-blue-50 text-[#1d4ed8]">
                    <Inbox className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <h2 className="font-mono text-[11px] font-bold uppercase tracking-[0.1em] text-[#0f172a]">
                    Quick Access
                  </h2>
                </div>
                <a
                  href="#formulas"
                  className="font-mono text-[10px] font-bold text-[#1d4ed8] hover:underline"
                >
                  All →
                </a>
              </div>

              <ul className="space-y-1.5">
                {quickRows.map((row) => (
                  <li key={row.title}>
                    <a
                      href={row.href}
                      className="flex items-center justify-between gap-3 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-2 transition-colors hover:border-[#1d4ed8] hover:bg-blue-50/50"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-xs font-bold text-[#0f172a]">{row.title}</p>
                        <p className="truncate text-[10px] text-slate-600">{row.sub}</p>
                      </div>
                      <span className="font-mono shrink-0 text-[10px] font-bold text-[#1d4ed8] tabular-nums">
                        {row.badge}
                      </span>
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* 10 Math Courses + Math Toolkit */}
      <section className="grid grid-cols-1 gap-5 xl:grid-cols-[minmax(0,1fr)_330px]">
        <div className="holo-panel rounded-2xl p-5">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-3">
            <div>
              <h2 className="font-mono text-xs font-bold uppercase tracking-[0.1em] text-[#0f172a]">
                Math Courses · 10 Tracks
              </h2>
              <p className="mt-0.5 text-xs text-slate-600">
                Every course covers 5 deep start-to-finish lessons and matching formulas.
              </p>
            </div>
            <a
              href="#learn"
              className="font-mono text-[11px] font-bold text-[#1d4ed8] hover:underline whitespace-nowrap"
            >
              Open full map →
            </a>
          </div>

          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {TRACKS.map((track, idx) => {
              const Icon = TRACK_ICON_COMPONENTS[idx % TRACK_ICON_COMPONENTS.length];
              const accentCls = TRACK_ACCENTS[idx % TRACK_ACCENTS.length];
              const barInfo = trackBarData[idx];
              return (
                <div
                  key={track.id}
                  className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3 transition-colors hover:border-[#1d4ed8] hover:bg-white"
                >
                  <a
                    href={`#learn-${track.id}`}
                    className="group flex min-w-0 flex-1 items-center gap-3"
                  >
                    <span
                      className={`grid h-9 w-9 shrink-0 place-items-center rounded-lg border ${accentCls}`}
                    >
                      <Icon className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-xs font-bold text-[#0f172a] group-hover:text-[#1d4ed8] sm:text-[13px]">
                        <span className="font-mono mr-1.5 text-[10px] text-slate-500">
                          {String(idx + 1).padStart(2, '0')}
                        </span>{' '}
                        {track.name}
                      </p>
                      <p className="font-mono text-[10px] text-slate-600 tabular-nums">
                        {barInfo ? `${barInfo.done}/${barInfo.total}` : '0/5'} lessons
                      </p>
                    </div>
                  </a>
                  <a
                    href={`#formulas-${track.id}`}
                    className="shrink-0 rounded-lg border border-slate-300 bg-white px-2.5 py-1 font-mono text-[10px] font-bold text-[#0f172a] hover:border-[#1d4ed8] hover:text-[#1d4ed8] whitespace-nowrap"
                  >
                    Formulas
                  </a>
                </div>
              );
            })}
          </div>
        </div>

        {/* Math Toolkit + iPhone Home Screen Button */}
        <div className="holo-panel flex flex-col rounded-2xl p-5">
          <div className="mb-3 flex items-center justify-between border-b border-slate-200 pb-3">
            <h2 className="font-mono text-xs font-bold uppercase tracking-[0.1em] text-[#0f172a]">
              Math Toolkit
            </h2>
            <a
              href="#progress"
              className="font-mono text-[10px] font-bold text-[#1d4ed8] hover:underline"
            >
              Backup →
            </a>
          </div>

          <div className="grid grid-cols-1 gap-2">
            {[
              { href: '#warmup', label: 'Daily Warm-Up', icon: Flame },
              { href: '#sprint', label: 'Practice Sprint', icon: Zap },
              { href: '#certificates', label: `Certificates (${earnedCertCount}/${totalCertCount})`, icon: Award },
              { href: '#tables', label: 'Times Table Trainer', icon: Grid3x3 },
              { href: '#visuals', label: 'Visual Math Lab', icon: SlidersHorizontal },
              { href: '#converter', label: 'Unit Converter', icon: ArrowRightLeft },
              { href: '#worksheets', label: 'Printable Worksheets', icon: Printer },
              { href: '#focus', label: 'Calm Focus Timer', icon: Timer },
            ].map((tool) => {
              const Icon = tool.icon;
              return (
                <a
                  key={tool.href}
                  href={tool.href}
                  className="flex items-center justify-between gap-2.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-[#0f172a] transition-colors hover:border-[#1d4ed8] hover:bg-blue-50/50"
                >
                  <span className="flex items-center gap-2.5">
                    <Icon className="h-4 w-4 text-[#1d4ed8]" aria-hidden="true" />
                    <span>{tool.label}</span>
                  </span>
                  <ArrowRight className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
                </a>
              );
            })}

            {onOpenSearch && (
              <button
                type="button"
                onClick={onOpenSearch}
                className="holo-cta-glass flex items-center justify-between gap-2.5 rounded-xl px-3 py-2 text-xs font-bold transition-colors"
              >
                <span className="flex items-center gap-2.5">
                  <Search className="h-4 w-4 text-[#1d4ed8]" aria-hidden="true" />
                  <span>Quick Search (⌘K)</span>
                </span>
                <ArrowRight className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
              </button>
            )}

            <a
              href={WALKTHROUGH_VIDEO_SRC}
              download={WALKTHROUGH_VIDEO_FILENAME}
              className="flex items-center justify-between gap-2.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-[#0f172a] transition-colors hover:border-[#1d4ed8] hover:bg-blue-50/50"
            >
              <span className="flex items-center gap-2.5">
                <Download className="h-4 w-4 text-[#0f766e]" aria-hidden="true" />
                <span>Download Video Tour (MP4)</span>
              </span>
              <ArrowRight className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
            </a>
          </div>

          <div className="mt-auto flex flex-wrap items-center gap-2 pt-3">
            <ShareAppButton compact />
            <PWAInstallButton compact />
          </div>
        </div>
      </section>

      {/* 4-Step Study Rhythm + About the Creator */}
      <section className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <div className="holo-panel rounded-2xl p-5">
          <div className="mb-3 flex items-center justify-between border-b border-slate-200 pb-3">
            <h2 className="font-mono text-xs font-bold uppercase tracking-[0.1em] text-[#0f172a]">
              4-Step Study Rhythm
            </h2>
            <span className="font-mono text-[10px] font-semibold text-slate-600 tabular-nums">
              {state.diagnostic ? `Checkup ${practicePct}%` : `${certPct}% diplomas`}
            </span>
          </div>
          <ol className="space-y-2.5">
            {sessionSteps.map((step) => (
              <li
                key={step.num}
                className="flex items-start justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3"
              >
                <div className="flex min-w-0 items-start gap-3">
                  <span className="font-mono text-xs font-bold text-[#1d4ed8]">{step.num}</span>
                  <div className="min-w-0">
                    <p className="truncate text-xs font-bold text-[#0f172a] sm:text-[13px]">
                      {step.title}
                    </p>
                    <p className="mt-0.5 text-[11px] leading-snug text-slate-600">{step.desc}</p>
                  </div>
                </div>
                <a
                  href={step.href}
                  className="shrink-0 rounded-lg border border-slate-300 bg-white px-2.5 py-1 font-mono text-[10px] font-bold text-[#0f172a] hover:border-[#1d4ed8] hover:text-[#1d4ed8]"
                >
                  {step.cta}
                </a>
              </li>
            ))}
          </ol>
        </div>

        <article
          aria-labelledby="creator-heading"
          className="holo-panel flex flex-col justify-between rounded-2xl p-5"
        >
          <div>
            <div className="mb-3 flex items-center justify-between border-b border-slate-200 pb-3">
              <p className="font-mono text-xs font-bold uppercase tracking-[0.1em] text-[#0f172a]">
                About the Creator
              </p>
            </div>
            <div className="flex items-start gap-4">
              <div className="w-24 shrink-0 overflow-hidden rounded-xl border border-slate-200 bg-slate-100">
                <img
                  src="/assets/aistudio/IMG-20261202-WA0008_46abec6d.jpg"
                  alt="Patrick Scallon sitting on coastal rocks overlooking the ocean and lighthouse at sunset"
                  loading="lazy"
                  className="aspect-[4/5] w-full object-cover object-center"
                />
              </div>
              <div className="min-w-0">
                <h2 id="creator-heading" className="font-display text-xl font-bold text-[#0f172a]">
                  Patrick Scallon
                </h2>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-700">
                  I built Math Compass because growing up as a Gold star kid and moving a lot left
                  real gaps in my math. This is a calm place for learners to rebuild step by step.
                </p>
              </div>
            </div>
          </div>

          {(activeSocials.length > 0 || isCreator) && (
            <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-slate-200 pt-3">
              {activeSocials.map((item) => (
                <a
                  key={item.id}
                  href={item.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`Patrick Scallon on ${item.label}`}
                  className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-bold text-[#0f172a] transition-colors hover:border-[#1d4ed8] hover:text-[#1d4ed8]"
                >
                  <SocialIcon id={item.id} />
                  <span>{item.label}</span>
                  {item.handle && item.handle !== item.label && (
                    <span className="font-mono font-normal text-slate-600">{item.handle}</span>
                  )}
                  <ExternalLink className="h-3 w-3 text-slate-500" aria-hidden="true" />
                </a>
              ))}

              {isCreator && (
                <a
                  href="#creator"
                  className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-dashed border-[#1d4ed8] px-3 py-1.5 text-xs font-bold text-[#1d4ed8] hover:bg-blue-50"
                >
                  <Pencil className="h-3 w-3" aria-hidden="true" />
                  <span>{activeSocials.length > 0 ? 'Edit links' : 'Add socials'}</span>
                </a>
              )}
            </div>
          )}
        </article>
      </section>

      <WalkthroughVideoModal open={videoModalOpen} onClose={() => setVideoModalOpen(false)} />
    </div>
  );
}
