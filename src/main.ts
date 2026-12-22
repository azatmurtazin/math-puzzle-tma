import { GameController } from './application/gameController';
import { MockAdsService } from './infrastructure/adsService';
import { TelegramHaptics } from './infrastructure/telegramHaptics';
import { TelegramStorage } from './infrastructure/telegramStorage';
import './presentation/styles.css';
import { GameUI } from './presentation/ui';

const tg = (window as unknown as { Telegram?: { WebApp?: { ready?: () => void; expand?: () => void } } })
  .Telegram?.WebApp;
tg?.ready?.();
tg?.expand?.();

const root = document.getElementById('app')!;
const controller = new GameController(
  new TelegramStorage(),
  new MockAdsService(),
  new TelegramHaptics(),
);
const ui = new GameUI(root, controller);

controller.subscribe((state) => ui.render(state));
void controller.init();
