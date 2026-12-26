import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, Bell, BellOff, Pause, Play, RotateCcw } from 'lucide-react';
import { formatTimerSeconds, type MathCompassToolkit } from '../math/toolkit';

interface FocusTimerViewProps {
  toolkit: MathCompassToolkit;
  onCompleteSession: (minutes: number) => void;
}

const PRESETS = [5, 10, 15, 25];

function playSoftChime() {
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(523.25, ctx.currentTime); // gentle C5
    gain.gain.setValueAtTime(0.001, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.08, ctx.currentTime + 0.08);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 1.2);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 1.25);
  } catch {
    // Audio playback unavailable — ignore silently
  }
}

export function FocusTimerView({ toolkit, onCompleteSession }: FocusTimerViewProps) {
  const [minutes, setMinutes] = useState(10);
  const [secondsLeft, setSecondsLeft] = useState(10 * 60);
  const [running, setRunning] = useState(false);
  const [muted, setMuted] = useState(false);
  const [doneBanner, setDoneBanner] = useState(false);
  const completedRef = useRef(false);

  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(id);
          setRunning(false);
          if (!completedRef.current) {
            completedRef.current = true;
            setDoneBanner(true);
            onCompleteSession(minutes);
            if (!muted) playSoftChime();
          }
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [running, minutes, muted, onCompleteSession]);

  const selectPreset = (mins: number) => {
    setRunning(false);
    setMinutes(mins);
    setSecondsLeft(mins * 60);
    setDoneBanner(false);
    completedRef.current = false;
  };

  const handleToggle = () => {
    if (secondsLeft === 0) {
      setSecondsLeft(minutes * 60);
      setDoneBanner(false);
      completedRef.current = false;
      setRunning(true);
      return;
    }
    setDoneBanner(false);
    setRunning((prev) => !prev);
  };

  const handleReset = () => {
    setRunning(false);
    setSecondsLeft(minutes * 60);
    setDoneBanner(false);
    completedRef.current = false;
  };

  const totalSec = minutes * 60;
  const pct = totalSec > 0 ? Math.min(100, Math.round(((totalSec - secondsLeft) / totalSec) * 100)) : 0;
  const totalLoggedMinutes = toolkit.focusSessions.reduce((sum, s) => sum + s.minutes, 0);

  return (
    <div className="space-y-6">
      <header className="border-b border-[var(--border-subtle)] pb-4">
        <a
          href="#home"
          className="inline-flex items-center gap-1.5 text-xs font-bold text-[var(--secondary)] hover:text-[var(--accent)]"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          Back to Start
        </a>
        <h1 className="font-display mt-2 text-3xl font-bold tracking-[-0.02em] text-[var(--text-primary)] sm:text-4xl">
          Calm Focus Timer
        </h1>
        <p className="mt-1.5 max-w-[60ch] text-sm text-[var(--text-muted)] sm:text-base">
          Set a peaceful study block with no flashing pressure. Completed sessions are added to your
          weekly activity summary on this device.
        </p>
      </header>

      <div className="mx-auto grid max-w-[820px] grid-cols-1 gap-6 md:grid-cols-[minmax(0,1fr)_260px]">
        <section className="flex flex-col items-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-8 text-center shadow-[var(--shadow-card)]">
          <div className="flex flex-wrap justify-center gap-2">
            {PRESETS.map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => selectPreset(p)}
                className={`inline-flex min-h-[38px] items-center rounded-lg border px-3.5 font-mono text-xs font-bold tabular-nums transition-colors ${
                  minutes === p
                    ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--text-on-accent)]'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-inset)] text-[var(--text-primary)] hover:border-[var(--accent)]'
                }`}
              >
                {p} min
              </button>
            ))}
          </div>

          <p
            role="timer"
            aria-live="off"
            className="font-mono mt-8 text-6xl font-bold tracking-tight text-[var(--text-primary)] tabular-nums sm:text-7xl"
          >
            {formatTimerSeconds(secondsLeft)}
          </p>

          <progress
            value={pct}
            max={100}
            aria-label="Focus session progress"
            className="mt-6 h-2 w-full max-w-[320px] overflow-hidden rounded-full accent-[var(--accent)] [&::-webkit-progress-bar]:rounded-full [&::-webkit-progress-bar]:bg-[var(--bg-inset)] [&::-webkit-progress-value]:rounded-full [&::-webkit-progress-value]:bg-[var(--accent)] [&::-moz-progress-bar]:bg-[var(--accent)]"
          />

          {doneBanner && (
            <p
              role="status"
              className="mt-5 rounded-lg border border-[var(--secondary)]/40 bg-[var(--secondary)]/10 px-4 py-2.5 text-sm font-semibold text-[var(--secondary)]"
            >
              Session complete! Logged {minutes} calm study minutes.
            </p>
          )}

          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={handleToggle}
              className="inline-flex min-h-[46px] items-center gap-2 rounded-lg bg-[var(--accent)] px-6 py-2.5 text-sm font-bold text-[var(--text-on-accent)] hover:bg-[var(--accent-hover)]"
            >
              {running ? (
                <Pause className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Play className="h-4 w-4" aria-hidden="true" />
              )}
              <span>{running ? 'Pause' : secondsLeft === 0 ? 'Start again' : 'Start timer'}</span>
            </button>
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex min-h-[46px] items-center gap-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-inset)] px-4 py-2.5 text-sm font-bold text-[var(--text-primary)] hover:border-[var(--accent)]"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              Reset
            </button>
            <button
              type="button"
              onClick={() => setMuted((prev) => !prev)}
              aria-label={muted ? 'Unmute chime' : 'Mute chime'}
              className="inline-flex min-h-[46px] items-center gap-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-2.5 text-sm font-bold text-[var(--secondary)] hover:border-[var(--secondary)]"
            >
              {muted ? (
                <BellOff className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Bell className="h-4 w-4" aria-hidden="true" />
              )}
              <span>{muted ? 'Chime off' : 'Chime on'}</span>
            </button>
          </div>
        </section>

        <aside className="space-y-4">
          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 shadow-[var(--shadow-card)]">
            <p className="font-mono text-xs font-semibold text-[var(--secondary)]">Focus totals</p>
            <dl className="mt-3 space-y-2 text-sm">
              <div className="flex justify-between">
                <dt className="text-[var(--text-muted)]">Sessions completed</dt>
                <dd className="font-mono font-bold text-[var(--text-primary)] tabular-nums">
                  {toolkit.focusSessions.length}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-[var(--text-muted)]">Total minutes</dt>
                <dd className="font-mono font-bold text-[var(--text-primary)] tabular-nums">
                  {totalLoggedMinutes}
                </dd>
              </div>
            </dl>
          </div>

          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 shadow-[var(--shadow-card)]">
            <h2 className="font-display text-lg font-bold text-[var(--text-primary)]">
              Pair it with
            </h2>
            <ul className="mt-3 space-y-2 text-sm font-semibold">
              <li>
                <a href="#warmup" className="text-[var(--accent)] hover:underline">
                  5-question Daily Warm-Up →
                </a>
              </li>
              <li>
                <a href="#memorize" className="text-[var(--accent)] hover:underline">
                  Formula Flashcards →
                </a>
              </li>
              <li>
                <a href="#tables" className="text-[var(--accent)] hover:underline">
                  Times Table Trainer →
                </a>
              </li>
            </ul>
          </div>
        </aside>
      </div>
    </div>
  );
}
