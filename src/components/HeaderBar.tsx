import React, { useState } from 'react';
import { UserProgress, LevelStats } from '../types';
import { soundEngine } from '../utils/audio';

interface HeaderBarProps {
  progress: UserProgress;
  activeHearts?: number;
  maxHearts?: number;
  onOpenBadges?: () => void;
  onOpenProfile?: () => void;
  onGoHome?: () => void;
}

export const HeaderBar: React.FC<HeaderBarProps> = ({
  progress,
  activeHearts,
  maxHearts = 5,
  onOpenBadges,
  onOpenProfile,
  onGoHome,
}) => {
  const [isAudioMuted, setIsAudioMuted] = useState(soundEngine.isAudioMuted);
  const [isMusicMuted, setIsMusicMuted] = useState(soundEngine.isMusicMuted);

  const toggleSound = () => {
    soundEngine.isAudioMuted = !soundEngine.isAudioMuted;
    setIsAudioMuted(soundEngine.isAudioMuted);
    if (!soundEngine.isAudioMuted) {
      soundEngine.playClick();
    }
  };

  const toggleMusic = () => {
    const isMuted = soundEngine.toggleMusic();
    setIsMusicMuted(!isMuted);
  };

  const totalStars = Object.values(progress.levelStats).reduce(
    (acc: number, curr: LevelStats) => acc + (curr.stars || 0),
    0
  );

  return (
    <header className="sticky top-0 z-40 bg-slate-900/90 backdrop-blur-md border-b border-emerald-500/30 text-white px-3 py-2.5 shadow-xl">
      <div className="max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-2">
        {/* App Title & Home */}
        <div className="flex items-center gap-2 cursor-pointer" onClick={onGoHome}>
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-500 to-green-700 flex items-center justify-center text-xl shadow-md border border-emerald-300">
            🍳
          </div>
          <div>
            <h1 className="font-extrabold text-sm md:text-base leading-none text-emerald-400">
              Kitchen Numbers
            </h1>
            <p className="text-[10px] text-slate-300 font-semibold tracking-wider uppercase">
              SENA Technical Program
            </p>
          </div>
        </div>

        {/* Gamification Stats Bar */}
        <div className="flex items-center gap-2 md:gap-3 bg-slate-800/80 px-3 py-1.5 rounded-full border border-slate-700/80 text-xs md:text-sm font-bold shadow-inner">
          {/* Hearts (if inside practice level) */}
          {activeHearts !== undefined && (
            <div className="flex items-center gap-1 bg-red-950/60 text-red-400 px-2.5 py-1 rounded-full border border-red-800/50">
              <span className="animate-pulse text-base">❤️</span>
              <span>
                {activeHearts}/{maxHearts}
              </span>
            </div>
          )}

          {/* Stars */}
          <div className="flex items-center gap-1 text-amber-300" title="Total Stars Earned">
            <span>⭐</span>
            <span>{totalStars}</span>
          </div>

          {/* XP */}
          <div className="flex items-center gap-1 text-sky-400" title="Experience Points">
            <span>⚡</span>
            <span>{progress.xp} XP</span>
          </div>

          {/* Coins */}
          <div className="flex items-center gap-1 text-yellow-400" title="Kitchen Coins">
            <span>🪙</span>
            <span>{progress.coins}</span>
          </div>

          {/* Gems */}
          <div className="flex items-center gap-1 text-teal-300" title="Chef Gems">
            <span>💎</span>
            <span>{progress.gems}</span>
          </div>

          {/* Streak */}
          <div className="flex items-center gap-1 text-orange-400" title="Daily Streak">
            <span>🔥</span>
            <span>{progress.streak}</span>
          </div>
        </div>

        {/* Profile & Controls */}
        <div className="flex items-center gap-1.5">
          {/* Audio Controls */}
          <button
            onClick={toggleSound}
            className={`p-2 rounded-xl text-xs font-bold transition-all border ${
              isAudioMuted
                ? 'bg-slate-800 text-slate-400 border-slate-700'
                : 'bg-emerald-900/60 text-emerald-300 border-emerald-500/50 hover:bg-emerald-800/80'
            }`}
            title={isAudioMuted ? 'Sound FX Off' : 'Sound FX On'}
          >
            {isAudioMuted ? '🔇' : '🔊'}
          </button>

          <button
            onClick={toggleMusic}
            className={`p-2 rounded-xl text-xs font-bold transition-all border ${
              isMusicMuted
                ? 'bg-slate-800 text-slate-400 border-slate-700'
                : 'bg-purple-900/60 text-purple-300 border-purple-500/50 hover:bg-purple-800/80'
            }`}
            title={isMusicMuted ? 'Background Music Off' : 'Background Music On'}
          >
            {isMusicMuted ? '🎵 Off' : '🎵 On'}
          </button>

          {/* Badges Modal Trigger */}
          {onOpenBadges && (
            <button
              onClick={onOpenBadges}
              className="px-2.5 py-1.5 rounded-xl bg-amber-500/20 text-amber-300 border border-amber-500/40 hover:bg-amber-500/30 font-bold text-xs flex items-center gap-1"
            >
              🏆 Badges ({progress.unlockedBadges.length})
            </button>
          )}

          {/* Student Profile Button */}
          {progress.profile && (
            <button
              onClick={onOpenProfile}
              className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs border border-emerald-400 shadow flex items-center gap-1.5"
            >
              <span className="w-2 h-2 rounded-full bg-green-300 animate-ping" />
              <span className="max-w-[100px] truncate">{progress.profile.studentName}</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
};
