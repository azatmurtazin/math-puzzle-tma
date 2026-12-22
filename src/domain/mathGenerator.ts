import type { Difficulty, Question } from './entities';

const randInt = (min: number, max: number): number =>
  Math.floor(Math.random() * (max - min + 1)) + min;

export function resolveDifficulty(selected: Difficulty, level: number): Exclude<Difficulty, 'auto'> {
  if (selected !== 'auto') return selected;
  if (level <= 2) return 'easy';
  if (level <= 5) return 'medium';
  return 'hard';
}

export function generateQuestion(selected: Difficulty, level: number): Question {
  const mode = resolveDifficulty(selected, level);
  let x = 0;
  let y = 0;
  let op = '+';
  let answer = 0;

  if (mode === 'easy') {
    op = Math.random() < 0.5 ? '+' : '-';
    x = randInt(2, 15 + level * 2);
    y = randInt(1, 12 + level);
    if (op === '-' && y > x) [x, y] = [y, x];
    answer = op === '+' ? x + y : x - y;
  } else if (mode === 'medium') {
    const ops = ['+', '-', '×'] as const;
    op = ops[randInt(0, 2)];
    if (op === '×') {
      x = randInt(2, 10 + Math.min(level, 5));
      y = randInt(2, 9);
      answer = x * y;
    } else {
      x = randInt(10, 40 + level * 4);
      y = randInt(5, 30 + level * 2);
      if (op === '-' && y > x) [x, y] = [y, x];
      answer = op === '+' ? x + y : x - y;
    }
  } else {
    const ops = ['+', '-', '×', '÷'] as const;
    op = ops[randInt(0, 3)];
    if (op === '÷') {
      y = randInt(2, 12);
      answer = randInt(2, 15);
      x = y * answer;
    } else if (op === '×') {
      x = randInt(4, 15);
      y = randInt(3, 12);
      answer = x * y;
    } else {
      x = randInt(20, 99 + level * 5);
      y = randInt(10, 80 + level * 3);
      if (op === '-' && y > x) [x, y] = [y, x];
      answer = op === '+' ? x + y : x - y;
    }
  }

  const options = new Set<number>([answer]);
  while (options.size < 4) {
    const spread = Math.max(4, Math.round(Math.abs(answer) * 0.25));
    const candidate = answer + randInt(-spread, spread);
    if (candidate !== answer && candidate >= 0) options.add(candidate);
  }

  return {
    expression: `${x} ${op} ${y} = ?`,
    answer,
    options: Array.from(options).sort(() => Math.random() - 0.5),
  };
}
