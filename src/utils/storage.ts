import { UserProgress, StudentProfile, LevelStats, Badge } from '../types';
import { ALL_BADGES } from '../data/levelData';

const STORAGE_KEY = 'sena_kitchen_numbers_adventure_v1';

export const INITIAL_LEVEL_STATS: Record<number, LevelStats> = Array.from({ length: 12 }, (_, i) => i + 1).reduce(
  (acc, levelId) => {
    acc[levelId] = {
      levelId,
      completed: false,
      stars: 0,
      attempts: 0,
      bestTimeSeconds: 0,
      totalErrors: 0,
      totalCorrect: 0,
      lastScorePercent: 0,
    };
    return acc;
  },
  {} as Record<number, LevelStats>
);

export const DEFAULT_USER_PROGRESS: UserProgress = {
  profile: null,
  currentLevel: 1,
  unlockedModule: 'cardinal',
  coins: 50,
  gems: 10,
  xp: 100,
  streak: 1,
  maxStreak: 1,
  levelStats: INITIAL_LEVEL_STATS,
  unlockedBadges: [],
  totalQuestionsAnswered: 0,
  totalCorrect: 0,
  totalIncorrect: 0,
  totalTimeSpentSeconds: 0,
  lastAccess: new Date().toISOString(),
};

export function loadProgress(): UserProgress {
  if (typeof window === 'undefined') return DEFAULT_USER_PROGRESS;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_USER_PROGRESS;
    const parsed = JSON.parse(raw) as UserProgress;
    return {
      ...DEFAULT_USER_PROGRESS,
      ...parsed,
      levelStats: {
        ...INITIAL_LEVEL_STATS,
        ...(parsed.levelStats || {}),
      },
      lastAccess: new Date().toISOString(),
    };
  } catch {
    return DEFAULT_USER_PROGRESS;
  }
}

export function saveProgress(progress: UserProgress): void {
  if (typeof window === 'undefined') return;
  try {
    const updated = {
      ...progress,
      lastAccess: new Date().toISOString(),
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  } catch (err) {
    console.error('Error saving progress:', err);
  }
}

export function saveStudentProfile(profile: StudentProfile): UserProgress {
  const current = loadProgress();
  const updated: UserProgress = {
    ...current,
    profile: {
      ...profile,
      startDate: profile.startDate || new Date().toLocaleDateString(),
      startTime: profile.startTime || new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    },
  };
  saveProgress(updated);
  return updated;
}

export function recordLevelCompletion(
  levelId: number,
  heartsRemaining: number,
  timeSpentSeconds: number,
  errorsCount: number,
  correctCount: number,
  gainedXp: number,
  gainedCoins: number,
  gainedGems: number
): { updatedProgress: UserProgress; newlyUnlockedBadge?: Badge } {
  const current = loadProgress();
  const prevLevelStat = current.levelStats[levelId] || INITIAL_LEVEL_STATS[levelId];

  // Calculate stars (3 stars = 5 hearts, 2 stars = 3-4 hearts, 1 star = 1-2 hearts)
  const stars = heartsRemaining >= 5 ? 3 : heartsRemaining >= 3 ? 2 : 1;

  const newAttempts = (prevLevelStat.attempts || 0) + 1;
  const bestTime =
    prevLevelStat.bestTimeSeconds > 0
      ? Math.min(prevLevelStat.bestTimeSeconds, timeSpentSeconds)
      : timeSpentSeconds;

  const scorePercent = 100; // Passed 20/20 or review level completed

  const updatedLevelStat: LevelStats = {
    levelId,
    completed: true,
    stars: Math.max(prevLevelStat.stars, stars),
    attempts: newAttempts,
    bestTimeSeconds: bestTime,
    totalErrors: (prevLevelStat.totalErrors || 0) + errorsCount,
    totalCorrect: (prevLevelStat.totalCorrect || 0) + correctCount,
    lastScorePercent: scorePercent,
  };

  const nextLevel = Math.min(12, Math.max(current.currentLevel, levelId + 1));
  const isOrdinalUnlocked = nextLevel >= 11 || levelId >= 10;
  const isFullyCompleted = levelId === 12;

  // Streak logic
  const newStreak = current.streak + 1;
  const newMaxStreak = Math.max(current.maxStreak, newStreak);

  // Check badges to unlock
  let newlyUnlockedBadge: Badge | undefined = undefined;
  const newBadgesList = [...current.unlockedBadges];

  ALL_BADGES.forEach((badge) => {
    if (badge.unlockedAtLevel <= levelId && !newBadgesList.includes(badge.id)) {
      newBadgesList.push(badge.id);
      newlyUnlockedBadge = badge;
    }
  });

  const updatedProgress: UserProgress = {
    ...current,
    currentLevel: nextLevel,
    unlockedModule: isOrdinalUnlocked ? 'ordinal' : current.unlockedModule,
    xp: current.xp + gainedXp,
    coins: current.coins + gainedCoins,
    gems: current.gems + gainedGems,
    streak: newStreak,
    maxStreak: newMaxStreak,
    totalQuestionsAnswered: current.totalQuestionsAnswered + correctCount + errorsCount,
    totalCorrect: current.totalCorrect + correctCount,
    totalIncorrect: current.totalIncorrect + errorsCount,
    totalTimeSpentSeconds: current.totalTimeSpentSeconds + timeSpentSeconds,
    levelStats: {
      ...current.levelStats,
      [levelId]: updatedLevelStat,
    },
    unlockedBadges: newBadgesList,
    completionDate: isFullyCompleted ? current.completionDate || new Date().toLocaleDateString() : current.completionDate,
    completionTime: isFullyCompleted ? current.completionTime || new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : current.completionTime,
  };

  saveProgress(updatedProgress);
  return { updatedProgress, newlyUnlockedBadge };
}

export function recordFailedAttempt(
  levelId: number,
  timeSpentSeconds: number,
  errorsCount: number,
  correctCount: number
): UserProgress {
  const current = loadProgress();
  const prevLevelStat = current.levelStats[levelId] || INITIAL_LEVEL_STATS[levelId];

  const updatedLevelStat: LevelStats = {
    ...prevLevelStat,
    attempts: (prevLevelStat.attempts || 0) + 1,
    totalErrors: (prevLevelStat.totalErrors || 0) + errorsCount,
    totalCorrect: (prevLevelStat.totalCorrect || 0) + correctCount,
  };

  const updatedProgress: UserProgress = {
    ...current,
    streak: 1, // Reset streak on game over
    totalQuestionsAnswered: current.totalQuestionsAnswered + correctCount + errorsCount,
    totalCorrect: current.totalCorrect + correctCount,
    totalIncorrect: current.totalIncorrect + errorsCount,
    totalTimeSpentSeconds: current.totalTimeSpentSeconds + timeSpentSeconds,
    levelStats: {
      ...current.levelStats,
      [levelId]: updatedLevelStat,
    },
  };

  saveProgress(updatedProgress);
  return updatedProgress;
}
