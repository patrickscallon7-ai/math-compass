import { WifiOff } from 'lucide-react';
import { useOnlineStatus } from '../hooks/useOnlineStatus';

export function OfflineBanner() {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div
      role="status"
      className="fixed bottom-18 left-4 right-4 z-40 mx-auto flex max-w-md items-center gap-2.5 rounded-xl border border-[var(--warn)]/50 bg-[var(--bg-surface)]/95 px-4 py-2.5 text-xs font-semibold text-[var(--warn)] shadow-lg backdrop-blur-md md:bottom-4 md:left-auto md:right-4 print:hidden"
    >
      <WifiOff className="h-4 w-4 shrink-0" aria-hidden="true" />
      <span>Offline mode — lessons and local progress continue working.</span>
    </div>
  );
}
