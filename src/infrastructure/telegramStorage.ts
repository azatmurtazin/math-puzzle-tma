import type { GameProgress } from '../domain/entities';
import type { StoragePort } from '../domain/ports';

const STORAGE_KEY = 'math_tma_progress_v1';

const DEFAULT_PROGRESS: GameProgress = {
  level: 1,
  score: 0,
  bestStreak: 0,
  difficulty: 'auto',
  lives: 3,
};

interface TelegramWebAppLike {
  isVersionAtLeast?: (version: string) => boolean;
  CloudStorage?: {
    getItem(key: string, cb: (err: unknown, value?: string) => void): void;
    setItem(key: string, value: string, cb?: (err: unknown) => void): void;
  };
}

function getTg(): TelegramWebAppLike | undefined {
  return (window as unknown as { Telegram?: { WebApp?: TelegramWebAppLike } }).Telegram?.WebApp;
}

function supportsCloudStorage(): boolean {
  const tg = getTg();
  if (!tg?.CloudStorage) return false;
  return typeof tg.isVersionAtLeast === 'function' && tg.isVersionAtLeast('6.9');
}

export class TelegramStorage implements StoragePort {
  async load(): Promise<GameProgress> {
    const local = this.readLocal();
    if (!supportsCloudStorage()) return local;

    const tg = getTg()!;
    return new Promise((resolve) => {
      try {
        tg.CloudStorage!.getItem(STORAGE_KEY, (err, value) => {
          if (err || !value) return resolve(local);
          try {
            resolve({ ...DEFAULT_PROGRESS, ...JSON.parse(value) });
          } catch {
            resolve(local);
          }
        });
      } catch {
        resolve(local);
      }
    });
  }

  async save(progress: GameProgress): Promise<void> {
    const serialized = JSON.stringify(progress);
    try {
      localStorage.setItem(STORAGE_KEY, serialized);
    } catch {
      // Игнорируем ограничения приватного режима
    }

    if (!supportsCloudStorage()) return;
    try {
      getTg()!.CloudStorage!.setItem(STORAGE_KEY, serialized, () => {});
    } catch {
      // Фолбэк уже сохранён в localStorage
    }
  }

  private readLocal(): GameProgress {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return DEFAULT_PROGRESS;
      return { ...DEFAULT_PROGRESS, ...JSON.parse(raw) };
    } catch {
      return DEFAULT_PROGRESS;
    }
  }
}
