import type { Difficulty, GameProgress, GameState } from '../domain/entities';
import { generateQuestion } from '../domain/mathGenerator';
import type { AdsPort, HapticsPort, StoragePort } from '../domain/ports';

const QUESTIONS_PER_LEVEL = 10;
const MAX_LIVES = 3;

export class GameController {
  private state: GameState;
  private listeners = new Set<(state: GameState) => void>();

  constructor(
    private readonly storage: StoragePort,
    private readonly ads: AdsPort,
    private readonly haptics: HapticsPort,
  ) {
    const defaultProgress: GameProgress = {
      level: 1,
      score: 0,
      bestStreak: 0,
      difficulty: 'auto',
      lives: MAX_LIVES,
    };
    this.state = {
      progress: defaultProgress,
      questionIndex: 0,
      questionsPerLevel: QUESTIONS_PER_LEVEL,
      streak: 0,
      currentQuestion: generateQuestion(defaultProgress.difficulty, defaultProgress.level),
      status: 'playing',
    };
  }

  subscribe(listener: (state: GameState) => void): () => void {
    this.listeners.add(listener);
    listener(this.state);
    return () => this.listeners.delete(listener);
  }

  private emit(): void {
    for (const listener of this.listeners) {
      listener(this.state);
    }
  }

  async init(): Promise<void> {
    const loaded = await this.storage.load();
    this.state = {
      ...this.state,
      progress: loaded,
      currentQuestion: generateQuestion(loaded.difficulty, loaded.level),
      status: loaded.lives > 0 ? 'playing' : 'game_over',
    };
    this.emit();
  }

  async answer(value: number): Promise<boolean> {
    if (this.state.status !== 'playing') return false;

    const isCorrect = value === this.state.currentQuestion.answer;
    if (isCorrect) {
      this.haptics.success();
      const streak = this.state.streak + 1;
      const progress: GameProgress = {
        ...this.state.progress,
        score: this.state.progress.score + 10 + streak * 2,
        bestStreak: Math.max(this.state.progress.bestStreak, streak),
      };

      const nextIndex = this.state.questionIndex + 1;
      if (nextIndex >= QUESTIONS_PER_LEVEL) {
        this.state = {
          ...this.state,
          progress,
          streak,
          questionIndex: nextIndex,
          status: 'level_complete',
        };
      } else {
        this.state = {
          ...this.state,
          progress,
          streak,
          questionIndex: nextIndex,
          currentQuestion: generateQuestion(progress.difficulty, progress.level),
        };
      }
      await this.storage.save(progress);
    } else {
      this.haptics.error();
      const lives = Math.max(0, this.state.progress.lives - 1);
      const progress: GameProgress = { ...this.state.progress, lives };
      this.state = {
        ...this.state,
        progress,
        streak: 0,
        status: lives === 0 ? 'game_over' : 'playing',
      };
      await this.storage.save(progress);
    }

    this.emit();
    return isCorrect;
  }

  async nextLevel(): Promise<void> {
    this.haptics.tap();
    if (this.state.progress.level % 2 === 0) {
      this.state = { ...this.state, status: 'ad_loading' };
      this.emit();
      await this.ads.showInterstitial();
    }

    const progress: GameProgress = {
      ...this.state.progress,
      level: this.state.progress.level + 1,
    };
    this.state = {
      ...this.state,
      progress,
      questionIndex: 0,
      currentQuestion: generateQuestion(progress.difficulty, progress.level),
      status: 'playing',
    };
    await this.storage.save(progress);
    this.emit();
  }

  async watchAdForLives(): Promise<void> {
    this.haptics.tap();
    this.state = { ...this.state, status: 'ad_loading' };
    this.emit();

    const rewarded = await this.ads.showRewarded();
    if (rewarded) {
      const progress: GameProgress = { ...this.state.progress, lives: MAX_LIVES };
      this.state = {
        ...this.state,
        progress,
        currentQuestion: generateQuestion(progress.difficulty, progress.level),
        status: 'playing',
      };
      await this.storage.save(progress);
    } else {
      this.state = {
        ...this.state,
        status: this.state.progress.lives > 0 ? 'playing' : 'game_over',
      };
    }
    this.emit();
  }

  async setDifficulty(difficulty: Difficulty): Promise<void> {
    this.haptics.tap();
    const progress: GameProgress = { ...this.state.progress, difficulty };
    this.state = {
      ...this.state,
      progress,
      currentQuestion: generateQuestion(difficulty, progress.level),
    };
    await this.storage.save(progress);
    this.emit();
  }
}
