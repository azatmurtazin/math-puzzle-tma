export type Difficulty = 'easy' | 'medium' | 'hard' | 'auto';

export interface Question {
  expression: string;
  answer: number;
  options: number[];
}

export interface GameProgress {
  level: number;
  score: number;
  bestStreak: number;
  difficulty: Difficulty;
  lives: number;
}

export interface GameState {
  progress: GameProgress;
  questionIndex: number;
  questionsPerLevel: number;
  streak: number;
  currentQuestion: Question;
  status: 'playing' | 'level_complete' | 'game_over' | 'ad_loading';
}
