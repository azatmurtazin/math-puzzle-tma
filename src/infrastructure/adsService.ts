import type { AdsPort } from '../domain/ports';

export class MockAdsService implements AdsPort {
  async showRewarded(): Promise<boolean> {
    await new Promise((r) => setTimeout(r, 1200));
    return true;
  }

  async showInterstitial(): Promise<void> {
    await new Promise((r) => setTimeout(r, 800));
  }
}
