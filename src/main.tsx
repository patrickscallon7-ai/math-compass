import { createRoot } from 'react-dom/client';
import { registerSW } from 'virtual:pwa-register';
import App from './App.tsx';
import { ErrorBoundary } from './components/ErrorBoundary.tsx';
import { AuthProvider } from './context/AuthContext.tsx';
import './index.css';

// Fast, reliable PWA auto-updates on iPhone/Android standalone home screen apps.
// Checks for a new version whenever the app opens, returns to the foreground,
// reconnects, or stays open, and refreshes cleanly once a new worker activates.
if (typeof window !== 'undefined' && 'serviceWorker' in navigator) {
  const hadController = Boolean(navigator.serviceWorker.controller);
  let refreshing = false;

  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (!hadController || refreshing) return;
    refreshing = true;
    window.location.reload();
  });

  const UPDATE_INTERVAL_MS = 15 * 60 * 1000;
  let lastCheckAt = 0;

  const checkForUpdate = (registration?: ServiceWorkerRegistration | null) => {
    if (!navigator.onLine) return;
    const now = Date.now();
    if (now - lastCheckAt < 10_000) return;
    lastCheckAt = now;

    if (registration) {
      void registration.update().catch(() => {});
      return;
    }
    void navigator.serviceWorker
      .getRegistration()
      .then((reg) => reg?.update())
      .catch(() => {});
  };

  registerSW({
    immediate: true,
    onRegisteredSW(_swUrl, registration) {
      if (!registration) return;
      checkForUpdate(registration);

      window.setInterval(() => checkForUpdate(registration), UPDATE_INTERVAL_MS);
      window.addEventListener('focus', () => checkForUpdate(registration));
      window.addEventListener('online', () => checkForUpdate(registration));
      window.addEventListener('pageshow', (e) => {
        if (e.persisted) checkForUpdate(registration);
      });
      document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'visible') {
          checkForUpdate(registration);
        }
      });
    },
  });
}

createRoot(document.getElementById('root')!).render(
  <ErrorBoundary>
    <AuthProvider>
      <App />
    </AuthProvider>
  </ErrorBoundary>
);
