import React, { useState, useEffect } from 'react';
import {
  UserProgress,
  StudentProfile,
  Badge,
} from './types';
import { ALL_LEVELS, ALL_BADGES } from './data/levelData';
import {
  loadProgress,
  saveStudentProfile,
  recordLevelCompletion,
  recordFailedAttempt,
} from './utils/storage';
import { HeaderBar } from './components/HeaderBar';
import { WelcomeScreen } from './components/WelcomeScreen';
import { AdventureMap } from './components/AdventureMap';
import { ReviewLevelView } from './components/ReviewLevelView';
import { PracticeLevelView } from './components/PracticeLevelView';
import { GameOverModal } from './components/GameOverModal';
import { LevelCompleteModal } from './components/LevelCompleteModal';
import { CertificateView } from './components/CertificateView';
import { BadgeGalleryModal } from './components/BadgeGalleryModal';
import { soundEngine } from './utils/audio';

type ActiveView = 'welcome' | 'map' | 'review' | 'practice' | 'certificate';

export default function App() {
  const [progress, setProgress] = useState<UserProgress>(loadProgress());
  const [activeView, setActiveView] = useState<ActiveView>(
    progress.profile ? 'map' : 'welcome'
  );
  const [selectedLevelId, setSelectedLevelId] = useState<number | null>(null);

  // Active Level Practice Hearts
  const [activePracticeHearts, setActivePracticeHearts] = useState<number | undefined>(undefined);

  // Modals state
  const [showGameOver, setShowGameOver] = useState(false);
  const [gameOverStats, setGameOverStats] = useState({ errors: 0, correct: 0 });

  const [showLevelComplete, setShowLevelComplete] = useState(false);
  const [levelCompleteReward, setLevelCompleteReward] = useState<{
    stars: number;
    xp: number;
    coins: number;
    gems: number;
    newBadge?: Badge;
  }>({ stars: 3, xp: 100, coins: 30, gems: 10 });

  const [showBadgeGallery, setShowBadgeGallery] = useState(false);
  const [showProfileModal, setShowProfileModal] = useState(false);

  // Sync state from storage
  useEffect(() => {
    const loaded = loadProgress();
    setProgress(loaded);
    if (!loaded.profile) {
      setActiveView('welcome');
    }
  }, []);

  // Handle student profile submission
  const handleStartProfile = (profile: StudentProfile) => {
    const updated = saveStudentProfile(profile);
    setProgress(updated);
    setActiveView('map');
  };

  // Launch a level
  const handleSelectLevel = (levelId: number) => {
    setSelectedLevelId(levelId);
    const lvl = ALL_LEVELS.find((l) => l.id === levelId);
    if (!lvl) return;

    if (lvl.isReview) {
      setActivePracticeHearts(undefined);
      setActiveView('review');
    } else {
      setActivePracticeHearts(5);
      setActiveView('practice');
    }
  };

  // Review level completion
  const handleReviewComplete = (timeSpentSeconds: number) => {
    if (!selectedLevelId) return;
    const gainedXp = 80;
    const gainedCoins = 25;
    const gainedGems = 5;

    const { updatedProgress, newlyUnlockedBadge } = recordLevelCompletion(
      selectedLevelId,
      5, // 5 hearts
      timeSpentSeconds,
      0, // 0 errors
      10, // review items
      gainedXp,
      gainedCoins,
      gainedGems
    );

    setProgress(updatedProgress);
    setLevelCompleteReward({
      stars: 3,
      xp: gainedXp,
      coins: gainedCoins,
      gems: gainedGems,
      newBadge: newlyUnlockedBadge,
    });
    setShowLevelComplete(true);
  };

  // Practice level completion (Success 20/20)
  const handlePracticeSuccess = (
    heartsRemaining: number,
    timeSpentSeconds: number,
    errors: number,
    correct: number
  ) => {
    if (!selectedLevelId) return;

    const gainedXp = 150 + heartsRemaining * 10;
    const gainedCoins = 50;
    const gainedGems = 10;
    const stars = heartsRemaining >= 5 ? 3 : heartsRemaining >= 3 ? 2 : 1;

    const { updatedProgress, newlyUnlockedBadge } = recordLevelCompletion(
      selectedLevelId,
      heartsRemaining,
      timeSpentSeconds,
      errors,
      correct,
      gainedXp,
      gainedCoins,
      gainedGems
    );

    setProgress(updatedProgress);
    setActivePracticeHearts(undefined);
    setLevelCompleteReward({
      stars,
      xp: gainedXp,
      coins: gainedCoins,
      gems: gainedGems,
      newBadge: newlyUnlockedBadge,
    });
    setShowLevelComplete(true);
  };

  // Practice level failure (Lost 5 hearts)
  const handlePracticeGameOver = (
    timeSpentSeconds: number,
    errors: number,
    correct: number
  ) => {
    if (!selectedLevelId) return;

    const updated = recordFailedAttempt(
      selectedLevelId,
      timeSpentSeconds,
      errors,
      correct
    );

    setProgress(updated);
    setActivePracticeHearts(undefined);
    setGameOverStats({ errors, correct });
    setShowGameOver(true);
  };

  // Restart practice level after game over
  const handleRestartLevel = () => {
    setShowGameOver(false);
    if (selectedLevelId) {
      setActivePracticeHearts(5);
      setActiveView('practice');
    }
  };

  // Current level details
  const currentLevelObj = selectedLevelId
    ? ALL_LEVELS.find((l) => l.id === selectedLevelId)
    : null;

  return (
    <div className="min-h-screen bg-slate-950 font-sans text-white select-none">
      {/* Header Bar (Visible when registered and not in welcome view) */}
      {activeView !== 'welcome' && (
        <HeaderBar
          progress={progress}
          activeHearts={activeView === 'practice' ? activePracticeHearts : undefined}
          onOpenBadges={() => setShowBadgeGallery(true)}
          onOpenProfile={() => setShowProfileModal(true)}
          onGoHome={() => {
            soundEngine.playClick();
            setActivePracticeHearts(undefined);
            setActiveView('map');
          }}
        />
      )}

      {/* Main Views Routing */}
      <main>
        {activeView === 'welcome' && (
          <WelcomeScreen
            initialProfile={progress.profile}
            onStart={handleStartProfile}
          />
        )}

        {activeView === 'map' && (
          <AdventureMap
            progress={progress}
            onSelectLevel={handleSelectLevel}
            onOpenCertificate={() => {
              soundEngine.playClick();
              setActiveView('certificate');
            }}
          />
        )}

        {activeView === 'review' && currentLevelObj && (
          <ReviewLevelView
            level={currentLevelObj}
            onComplete={handleReviewComplete}
            onBackToMap={() => {
              soundEngine.playClick();
              setActiveView('map');
            }}
          />
        )}

        {activeView === 'practice' && currentLevelObj && (
          <PracticeLevelView
            level={currentLevelObj}
            onSuccess={handlePracticeSuccess}
            onGameOver={handlePracticeGameOver}
            onBackToMap={() => {
              soundEngine.playClick();
              setActivePracticeHearts(undefined);
              setActiveView('map');
            }}
          />
        )}

        {activeView === 'certificate' && (
          <CertificateView
            progress={progress}
            onBackToMap={() => {
              soundEngine.playClick();
              setActiveView('map');
            }}
          />
        )}
      </main>

      {/* MODALS */}

      {/* Game Over Modal */}
      {showGameOver && currentLevelObj && (
        <GameOverModal
          levelTitle={currentLevelObj.title}
          errorsCount={gameOverStats.errors}
          correctCount={gameOverStats.correct}
          onRestart={handleRestartLevel}
          onBackToMap={() => {
            setShowGameOver(false);
            setActiveView('map');
          }}
        />
      )}

      {/* Level Complete Modal */}
      {showLevelComplete && currentLevelObj && (
        <LevelCompleteModal
          levelTitle={currentLevelObj.title}
          starsEarned={levelCompleteReward.stars}
          xpEarned={levelCompleteReward.xp}
          coinsEarned={levelCompleteReward.coins}
          gemsEarned={levelCompleteReward.gems}
          newBadge={levelCompleteReward.newBadge}
          onContinue={() => {
            setShowLevelComplete(false);
            setActiveView('map');
          }}
        />
      )}

      {/* Badge Gallery Modal */}
      {showBadgeGallery && (
        <BadgeGalleryModal
          unlockedBadgeIds={progress.unlockedBadges}
          onClose={() => setShowBadgeGallery(false)}
        />
      )}

      {/* Profile Editor Modal */}
      {showProfileModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/90 backdrop-blur-md flex items-center justify-center p-4">
          <div className="max-w-md w-full bg-slate-900 border-2 border-emerald-500/50 rounded-3xl p-6 text-center shadow-2xl relative">
            <h3 className="text-xl font-extrabold text-emerald-400 mb-2">
              Apprentice Student Profile
            </h3>
            <div className="bg-slate-800 p-4 rounded-2xl border border-slate-700 text-left text-xs space-y-2 mb-4 font-bold">
              <div>
                <span className="text-slate-400 block">Name:</span>
                <span className="text-white text-sm">{progress.profile?.studentName}</span>
              </div>
              <div>
                <span className="text-slate-400 block">Training Program:</span>
                <span className="text-white text-sm">{progress.profile?.trainingProgram}</span>
              </div>
              <div>
                <span className="text-slate-400 block">Ficha Number:</span>
                <span className="text-white text-sm">{progress.profile?.fichaNumber}</span>
              </div>
            </div>

            <div className="flex gap-2">
              <button
                onClick={() => {
                  setShowProfileModal(false);
                  setActiveView('welcome');
                }}
                className="flex-1 py-2.5 bg-amber-600 hover:bg-amber-500 text-white font-bold rounded-xl text-xs"
              >
                ✏️ Edit Info
              </button>
              <button
                onClick={() => setShowProfileModal(false)}
                className="flex-1 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold rounded-xl text-xs"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
