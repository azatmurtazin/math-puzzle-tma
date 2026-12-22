import type { GameController } from '../application/gameController';
import type { Difficulty, GameState } from '../domain/entities';

export class GameUI {
  constructor(
    private readonly root: HTMLElement,
    private readonly controller: GameController,
  ) {}

  render(state: GameState): void {
    const { progress, questionIndex, questionsPerLevel, currentQuestion, status } = state;
    const hearts = '❤️'.repeat(progress.lives) + '🤍'.repeat(3 - progress.lives);

    this.root.innerHTML = `
      <main class="card">
        <header class="top">
          <span>Ур. ${progress.level}</span>
          <span>${hearts}</span>
          <span>${progress.score} очк.</span>
        </header>

        <div class="controls">
          <select id="difficulty-select" aria-label="Сложность">
            <option value="auto" ${progress.difficulty === 'auto' ? 'selected' : ''}>Авто</option>
            <option value="easy" ${progress.difficulty === 'easy' ? 'selected' : ''}>Лёгкий</option>
            <option value="medium" ${progress.difficulty === 'medium' ? 'selected' : ''}>Средний</option>
            <option value="hard" ${progress.difficulty === 'hard' ? 'selected' : ''}>Сложный</option>
          </select>
          <span class="progress">${Math.min(questionIndex + 1, questionsPerLevel)} / ${questionsPerLevel}</span>
        </div>

        ${this.renderBody(status, currentQuestion)}
      </main>
    `;

    this.bindEvents();
  }

  private renderBody(status: GameState['status'], q: GameState['currentQuestion']): string {
    if (status === 'ad_loading') {
      return `<section class="center"><p>Загрузка рекламы...</p></section>`;
    }
    if (status === 'level_complete') {
      return `
        <section class="center">
          <h2>Уровень пройден!</h2>
          <button id="next-level-btn" class="primary">Следующий уровень</button>
        </section>
      `;
    }
    if (status === 'game_over') {
      return `
        <section class="center">
          <h2>Жизни закончились</h2>
          <button id="watch-ad-btn" class="primary">Восстановить 3 жизни (реклама)</button>
        </section>
      `;
    }
    return `
      <section class="question">${q.expression}</section>
      <section class="options">
        ${q.options.map((opt) => `<button class="opt" data-value="${opt}">${opt}</button>`).join('')}
      </section>
    `;
  }

  private bindEvents(): void {
    this.root.querySelector('#difficulty-select')?.addEventListener('change', (e) => {
      const value = (e.target as HTMLSelectElement).value as Difficulty;
      void this.controller.setDifficulty(value);
    });
    this.root.querySelector('#next-level-btn')?.addEventListener('click', () => {
      void this.controller.nextLevel();
    });
    this.root.querySelector('#watch-ad-btn')?.addEventListener('click', () => {
      void this.controller.watchAdForLives();
    });
    this.root.querySelectorAll('.opt').forEach((btn) => {
      btn.addEventListener('click', () => {
        const value = Number((btn as HTMLButtonElement).dataset.value);
        void this.controller.answer(value);
      });
    });
  }
}
