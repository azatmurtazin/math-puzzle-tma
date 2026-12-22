import type { GameProgress } from './entities';

export interface StoragePort {
  load(): Promise<GameProgress>;
  save(progress: GameProgress): Promise<void>;
}

export interface AdsPort {
  showRewarded(): Promise<boolean>;
  showInterstitial(): Promise<void>;
}

export interface HapticsPort {
  success(): void;
  error(): void;
  tap(): void;
}
