import {
  BarChart3,
  BookOpen,
  Compass,
  Layers,
  Mic,
  Search,
  Sigma,
} from 'lucide-react';
import type { CloudSyncStatus } from '../hooks/useCloudSync';
import type { AppRoute } from '../math/types';
import { AccountMenuButton } from './AccountMenuButton';
import { OfflineBanner } from './OfflineBanner';
import { PWAInstallButton } from './PWAInstallButton';
import { ShareAppButton } from './ShareAppButton';

interface AppShellProps {
  route: AppRoute;
  announcement: string;
  syncStatus?: CloudSyncStatus;
  gradeLevel?: string;
  onOpenGradeModal?: () => void;
  onOpenSearch?: () => void;
  onOpenCoach?: () => void;
  children: React.ReactNode;
}

export function AppShell({
  route,
  announcement,
  syncStatus,
  gradeLevel,
  onOpenGradeModal,
  onOpenSearch,
  onOpenCoach,
  children,
}: AppShellProps) {
  const activeNav =
    route.screen === 'progress'
      ? 'progress'
      : route.screen === 'formulas'
        ? 'formulas'
        : route.screen === 'units' || (route.screen === 'study' && route.mode === 'unit')
          ? 'units'
          : route.screen === 'learn' ||
              route.screen === 'lesson' ||
              (route.screen === 'study' && route.mode !== 'unit')
            ? 'learn'
            : 'home';

  const topLinks = [
    { id: 'home', href: '#home', label: 'Home' },
    { id: 'learn', href: '#learn', label: 'Lessons' },
    { id: 'formulas', href: '#formulas', label: 'Formulas' },
    { id: 'units', href: '#units', label: 'Units' },
    { id: 'progress', href: '#progress', label: 'Progress' },
  ];

  const mobileTabClass = (active: boolean) =>
    `flex min-h-[44px] flex-col items-center justify-center gap-0.5 text-[11px] font-semibold whitespace-nowrap ${
      active
        ? 'text-[var(--accent)]'
        : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
    }`;

  return (
    <div className="flex min-h-dvh flex-col bg-white text-[#0f172a]">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-50 focus:rounded-lg focus:bg-white focus:px-4 focus:py-2.5 focus:text-sm focus:font-bold focus:text-[#0f172a] focus:ring-2 focus:ring-[var(--accent)]"
      >
        Skip to main content
      </a>

      {/* Clean White Desktop Top Bar */}
      <header className="holo-header-glass sticky top-0 z-30 hidden h-[60px] w-full md:block print:hidden">
        <div className="mx-auto flex h-full w-full max-w-[1440px] items-center justify-between gap-4 px-5 lg:px-8">
          <a
            href="#home"
            aria-label="Math Compass home"
            className="flex shrink-0 items-center gap-2.5 whitespace-nowrap"
          >
            <span
              aria-hidden="true"
              className="grid h-8 w-8 shrink-0 place-items-center rounded-full border border-slate-300 bg-slate-50 font-sans text-base font-extrabold text-[#1d4ed8]"
            >
              ∠
            </span>
            <span className="font-display text-[15px] font-bold tracking-[0.06em] text-[#0f172a]">
              MATH COMPASS
            </span>
          </a>

          <nav aria-label="Main" className="flex items-center gap-1 lg:gap-2">
            {topLinks.map((link) => {
              const isActive = activeNav === link.id;
              return (
                <a
                  key={link.id}
                  href={link.href}
                  aria-current={isActive ? 'page' : undefined}
                  className={`relative inline-flex h-9 items-center rounded-lg px-3.5 text-[13px] font-semibold transition-colors whitespace-nowrap ${
                    isActive
                      ? 'bg-blue-50 text-[#1d4ed8]'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-[#0f172a]'
                  }`}
                >
                  <span>{link.label}</span>
                  {isActive && (
                    <span
                      aria-hidden="true"
                      className="absolute bottom-0.5 left-3 right-3 h-[2px] rounded-full bg-[#1d4ed8]"
                    />
                  )}
                </a>
              );
            })}
          </nav>

          <div className="flex shrink-0 items-center gap-2">
            {onOpenCoach && (
              <button
                type="button"
                onClick={onOpenCoach}
                aria-label="Ask your Math Coach by typing or speaking"
                className="holo-cta-glass inline-flex h-9 items-center gap-1.5 rounded-lg px-3 text-xs font-bold whitespace-nowrap transition-colors"
              >
                <Mic className="h-3.5 w-3.5 text-[#1d4ed8]" aria-hidden="true" />
                <span>Ask Coach</span>
              </button>
            )}
            {onOpenSearch && (
              <button
                type="button"
                onClick={onOpenSearch}
                aria-label="Quick search (Ctrl+K)"
                className="inline-flex h-9 items-center gap-2 rounded-lg border border-slate-300 bg-slate-50 px-3 text-xs font-semibold text-slate-700 transition-colors hover:border-[#1d4ed8] hover:text-[#0f172a] whitespace-nowrap"
              >
                <Search className="h-3.5 w-3.5 text-[#1d4ed8]" aria-hidden="true" />
                <span className="hidden lg:inline">Search</span>
                <kbd className="rounded border border-slate-300 bg-white px-1.5 py-0.5 font-mono text-[10px] text-slate-700">
                  ⌘K
                </kbd>
              </button>
            )}
            <AccountMenuButton
              syncStatus={syncStatus}
              gradeLevel={gradeLevel}
              onOpenGradeModal={onOpenGradeModal}
            />
          </div>
        </div>
      </header>

      {/* Mobile compact top bar */}
      <header className="holo-header-glass sticky top-0 z-30 pt-safe md:hidden print:hidden">
        <div className="flex h-12 items-center justify-between gap-2 px-4">
          <a
            href="#home"
            aria-label="Math Compass home"
            className="font-display inline-flex shrink-0 items-center gap-2 text-sm font-bold tracking-[0.04em] text-[#0f172a] whitespace-nowrap"
          >
            <span
              aria-hidden="true"
              className="grid h-7 w-7 place-items-center rounded-full border border-slate-300 bg-slate-50 font-sans text-sm font-extrabold text-[#1d4ed8]"
            >
              ∠
            </span>
            <span>MATH COMPASS</span>
          </a>

          <div className="flex shrink-0 items-center gap-1.5">
            {onOpenSearch && (
              <button
                type="button"
                onClick={onOpenSearch}
                aria-label="Quick search"
                className="grid h-8 w-8 place-items-center rounded-lg border border-slate-300 bg-slate-50 text-[#0f172a]"
              >
                <Search className="h-4 w-4" aria-hidden="true" />
              </button>
            )}
            <AccountMenuButton
              compact
              syncStatus={syncStatus}
              gradeLevel={gradeLevel}
              onOpenGradeModal={onOpenGradeModal}
            />
          </div>
        </div>
      </header>

      <main
        id="main"
        tabIndex={-1}
        className={`mx-auto w-full flex-1 px-4 pb-24 pt-5 focus:outline-none sm:px-6 md:pb-14 ${
          route.screen === 'home' ? 'max-w-[1440px] md:pt-4 lg:px-8' : 'max-w-[1320px] md:pt-6'
        }`}
      >
        {children}
        <p className="sr-only" role="status" aria-live="polite">
          {announcement}
        </p>
      </main>

      {route.screen !== 'home' && (
        <footer className="mx-auto mt-auto hidden w-full max-w-[1320px] border-t border-slate-200 px-6 pb-8 pt-4 text-xs text-slate-600 md:flex md:items-center md:justify-between md:gap-4 print:hidden">
          <p>Progress stays local on this device, or sign in with Google to sync across devices.</p>
          <div className="flex items-center gap-2.5">
            <ShareAppButton compact />
            <PWAInstallButton compact />
          </div>
        </footer>
      )}

      {/* Mobile fixed bottom navigation bar (56px + iPhone safe area) */}
      <nav
        aria-label="Mobile navigation"
        className="fixed bottom-0 left-0 right-0 z-40 border-t border-slate-200 bg-white/98 pb-safe shadow-[0_-2px_10px_rgba(15,23,42,0.04)] md:hidden print:hidden"
      >
        <div className="grid h-14 grid-cols-5 items-center">
          <a
            href="#home"
            aria-current={activeNav === 'home' ? 'page' : undefined}
            className={mobileTabClass(activeNav === 'home')}
          >
            <Compass className="h-5 w-5" aria-hidden="true" />
            <span>Start</span>
          </a>
          <a
            href="#learn"
            aria-current={activeNav === 'learn' ? 'page' : undefined}
            className={mobileTabClass(activeNav === 'learn')}
          >
            <BookOpen className="h-5 w-5" aria-hidden="true" />
            <span>Lessons</span>
          </a>
          <a
            href="#formulas"
            aria-current={activeNav === 'formulas' ? 'page' : undefined}
            className={mobileTabClass(activeNav === 'formulas')}
          >
            <Sigma className="h-5 w-5" aria-hidden="true" />
            <span>Formulas</span>
          </a>
          <a
            href="#units"
            aria-current={activeNav === 'units' ? 'page' : undefined}
            className={mobileTabClass(activeNav === 'units')}
          >
            <Layers className="h-5 w-5" aria-hidden="true" />
            <span>Units</span>
          </a>
          <a
            href="#progress"
            aria-current={activeNav === 'progress' ? 'page' : undefined}
            className={mobileTabClass(activeNav === 'progress')}
          >
            <BarChart3 className="h-5 w-5" aria-hidden="true" />
            <span>Progress</span>
          </a>
        </div>
      </nav>

      <OfflineBanner />
    </div>
  );
}
