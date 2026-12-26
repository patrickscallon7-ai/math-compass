import { Component, type ErrorInfo, type ReactNode } from 'react';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false, message: '' };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, message: error.message || 'Something went wrong.' };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Application boundary caught error:', error, info);
  }

  render() {
    if (!this.state.hasError) {
      return this.props.children;
    }

    return (
      <div className="mx-auto flex min-h-dvh max-w-xl items-center px-6 py-12">
        <div className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 shadow-[var(--shadow-card)] sm:p-8">
          <p className="text-xs font-semibold text-[var(--warn)]">Sync or session error</p>
          <h1 className="font-display mt-1 text-2xl font-bold text-[var(--text-primary)]">
            Something interrupted this page
          </h1>
          <p className="mt-2 text-sm text-[var(--text-muted)]">
            Your local study progress is still safe on this device. Reload the page to continue.
          </p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="mt-5 inline-flex min-h-[42px] items-center justify-center rounded-lg bg-[var(--accent)] px-4 py-2 text-sm font-bold text-[var(--text-on-accent)] hover:bg-[var(--accent-hover)]"
          >
            Reload Math Compass
          </button>
        </div>
      </div>
    );
  }
}
