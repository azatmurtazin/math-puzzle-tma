import type { HapticsPort } from '../domain/ports';

interface TgHaptic {
  notificationOccurred?: (type: 'error' | 'success' | 'warning') => void;
  selectionChanged?: () => void;
}

function getHaptic(): TgHaptic | undefined {
  const tg = (window as unknown as {
    Telegram?: { WebApp?: { isVersionAtLeast?: (v: string) => boolean; HapticFeedback?: TgHaptic } };
  }).Telegram?.WebApp;
  if (!tg?.isVersionAtLeast?.('6.1')) return undefined;
  return tg.HapticFeedback;
}

export class TelegramHaptics implements HapticsPort {
  success(): void {
    getHaptic()?.notificationOccurred?.('success');
  }
  error(): void {
    getHaptic()?.notificationOccurred?.('error');
  }
  tap(): void {
    getHaptic()?.selectionChanged?.();
  }
}
