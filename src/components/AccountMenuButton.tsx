import { useEffect, useRef, useState } from 'react';
import { Cloud, GraduationCap, LogIn, LogOut, ShieldCheck, User as UserIcon } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import type { CloudSyncStatus } from '../hooks/useCloudSync';
import { getGradeLevelOption, isCreatorAccount } from '../math/gradeLevels';

interface AccountMenuButtonProps {
  compact?: boolean;
  syncStatus?: CloudSyncStatus;
  gradeLevel?: string;
  onOpenGradeModal?: () => void;
}

export function AccountMenuButton({
  compact = false,
  syncStatus,
  gradeLevel,
  onOpenGradeModal,
}: AccountMenuButtonProps) {
  const { user, authReady, signingIn, authError, signInWithGoogle, signOutUser } = useAuth();
  const [open, setOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  if (!authReady) {
    return null;
  }

  if (!user) {
    return (
      <div className="relative">
        <button
          type="button"
          onClick={() => void signInWithGoogle()}
          disabled={signingIn}
          className={`inline-flex items-center justify-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] font-bold text-[var(--text-primary)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)] disabled:opacity-60 whitespace-nowrap shrink-0 ${
            compact ? 'min-h-[36px] px-2.5 py-1 text-xs' : 'min-h-[42px] px-3.5 py-2 text-sm'
          }`}
        >
          <LogIn className={compact ? 'h-3.5 w-3.5' : 'h-4 w-4'} aria-hidden="true" />
          <span>{signingIn ? 'Signing in...' : 'Sign in'}</span>
        </button>
        {authError && (
          <div
            role="status"
            className="absolute right-0 top-full z-50 mt-2 w-64 rounded-lg border border-[var(--warn)]/40 bg-[var(--bg-surface)] p-3 text-xs font-medium text-[var(--warn)] shadow-lg"
          >
            {authError}
          </div>
        )}
      </div>
    );
  }

  const firstName = (user.displayName || user.email || 'Account').split(' ')[0];
  const gradeOption = getGradeLevelOption(gradeLevel);
  const isCreator = isCreatorAccount(user);

  return (
    <div ref={menuRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-haspopup="menu"
        className={`inline-flex items-center gap-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] font-bold text-[var(--text-primary)] transition-colors hover:border-[var(--accent)] whitespace-nowrap shrink-0 ${
          compact ? 'min-h-[36px] px-2 py-1 text-xs' : 'min-h-[42px] px-3 py-1.5 text-sm'
        }`}
      >
        {user.photoURL ? (
          <img
            src={user.photoURL}
            alt=""
            referrerPolicy="no-referrer"
            className="h-5 w-5 rounded-full object-cover"
          />
        ) : (
          <UserIcon className="h-4 w-4 text-[var(--accent)]" aria-hidden="true" />
        )}
        <span className="max-w-[96px] truncate">{firstName}</span>
      </button>

      {open && (
        <div
          role="menu"
          className="absolute right-0 top-full z-50 mt-2 w-64 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 shadow-lg"
        >
          <div className="border-b border-[var(--border-hairline)] pb-3">
            <p className="truncate text-sm font-bold text-[var(--text-primary)]">
              {user.displayName || 'Math Compass learner'}
            </p>
            {user.email && (
              <p className="truncate text-xs text-[var(--text-muted)]">{user.email}</p>
            )}
            {gradeOption && (
              <p className="mt-1 text-xs font-semibold text-[var(--text-primary)]">
                {gradeOption.label}
              </p>
            )}
            <p className="mt-1.5 inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--secondary)]">
              <Cloud className="h-3.5 w-3.5" aria-hidden="true" />
              <span>
                {syncStatus === 'syncing'
                  ? 'Syncing progress...'
                  : syncStatus === 'error'
                    ? 'Saved locally'
                    : 'Synced to your account'}
              </span>
            </p>
          </div>

          <div className="mt-3 flex flex-col gap-1.5">
            {onOpenGradeModal && (
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  setOpen(false);
                  onOpenGradeModal();
                }}
                className="inline-flex items-center gap-2 rounded-lg px-2.5 py-2 text-left text-xs font-bold text-[var(--text-primary)] hover:bg-[var(--bg-inset)]"
              >
                <GraduationCap className="h-3.5 w-3.5 text-[var(--accent)]" aria-hidden="true" />
                <span>{gradeOption ? 'Change grade & age' : 'Pick your grade'}</span>
              </button>
            )}
            <a
              href="#progress"
              onClick={() => setOpen(false)}
              role="menuitem"
              className="rounded-lg px-2.5 py-2 text-xs font-bold text-[var(--text-primary)] hover:bg-[var(--bg-inset)]"
            >
              Progress & account
            </a>
            {isCreator && (
              <a
                href="#creator"
                onClick={() => setOpen(false)}
                role="menuitem"
                className="inline-flex items-center gap-2 rounded-lg px-2.5 py-2 text-xs font-bold text-[var(--secondary)] hover:bg-[var(--bg-inset)]"
              >
                <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Creator insights (only you)</span>
              </a>
            )}
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                setOpen(false);
                void signOutUser();
              }}
              className="inline-flex items-center gap-2 rounded-lg px-2.5 py-2 text-left text-xs font-bold text-[var(--warn)] hover:bg-[var(--bg-inset)]"
            >
              <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Sign out</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
