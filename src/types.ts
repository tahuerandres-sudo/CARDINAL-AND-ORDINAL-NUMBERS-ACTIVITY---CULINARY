export type ProgramModule = 'cardinal' | 'ordinal';

export type QuestionType =
  | 'multiple-choice'
  | 'listening'
  | 'sentence-builder'
  | 'unscramble'
  | 'word-builder'
  | 'matching'
  | 'image-select'
  | 'drag-drop';

export interface StudentProfile {
  studentName: string;
  trainingProgram: string;
  fichaNumber: string;
  startDate: string;
  startTime: string;
}

export interface ReviewItem {
  id: string;
  numberSymbol: string;
  word: string;
  phonetic: string;
  exampleSentence: string;
  spanishTranslation: string;
  categoryIcon: string;
  imageUrl: string;
}

export interface MatchingPair {
  id: string;
  left: string;
  right: string;
}

export interface Question {
  id: string;
  type: QuestionType;
  prompt: string;
  spanishPrompt?: string;
  audioText?: string;
  targetWord?: string;
  options?: string[];
  correctAnswer: string | string[];
  matchingPairs?: MatchingPair[];
  imageOptions?: { id: string; label: string; imageUrl: string; icon: string }[];
  hint?: string;
  category?: 'recipe' | 'price' | 'ingredient' | 'inventory' | 'utensil' | 'step';
}

export interface LevelInfo {
  id: number; // 1 to 12
  module: ProgramModule;
  isReview: boolean;
  title: string;
  subtitle: string;
  stationName: string;
  stationIcon: string;
  color: string;
  questionCount?: number;
}

export interface LevelStats {
  levelId: number;
  completed: boolean;
  stars: number; // 0-3
  attempts: number;
  bestTimeSeconds: number;
  totalErrors: number;
  totalCorrect: number;
  lastScorePercent: number;
}

export interface Badge {
  id: string;
  title: string;
  description: string;
  icon: string;
  unlockedAtLevel: number;
}

export interface UserProgress {
  profile: StudentProfile | null;
  currentLevel: number; // 1-12
  unlockedModule: ProgramModule; // 'cardinal' or 'ordinal'
  coins: number;
  gems: number;
  xp: number;
  streak: number;
  maxStreak: number;
  levelStats: Record<number, LevelStats>;
  unlockedBadges: string[];
  totalQuestionsAnswered: number;
  totalCorrect: number;
  totalIncorrect: number;
  totalTimeSpentSeconds: number;
  completionDate?: string;
  completionTime?: string;
  lastAccess: string;
}

export interface ChestReward {
  xp: number;
  coins: number;
  gems: number;
  badge?: Badge;
}
