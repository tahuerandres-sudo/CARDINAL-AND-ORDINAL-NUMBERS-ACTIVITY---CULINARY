import React, { useState, useEffect } from 'react';
import confetti from 'canvas-confetti';
import { Badge } from '../types';
import { ChefCompanion } from './ChefCompanion';
import { soundEngine } from '../utils/audio';

interface LevelCompleteModalProps {
  levelTitle: string;
  starsEarned: number;
  xpEarned: number;
  coinsEarned: number;
  gemsEarned: number;
  newBadge?: Badge;
  onContinue: () => void;
}

export const LevelCompleteModal: React.FC<LevelCompleteModalProps> = ({
  levelTitle,
  starsEarned,
  xpEarned,
  coinsEarned,
  gemsEarned,
  newBadge,
  onContinue,
}) => {
  const [chestOpened, setChestOpened] = useState(false);

  useEffect(() => {
    // Trigger victory audio & fireworks
    soundEngine.playLevelComplete();
    try {
      confetti({
        particleCount: 80,
        spread: 70,
        origin: { y: 0.6 },
      });
    } catch {}
  }, []);

  const handleOpenChest = () => {
    soundEngine.playChestOpen();
    setChestOpened(true);
    try {
      confetti({
        particleCount: 120,
        spread: 100,
        origin: { y: 0.5 },
      });
    } catch {}
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/90 backdrop-blur-md flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-slate-900 border-2 border-emerald-500/60 rounded-3xl p-6 shadow-2xl text-center relative overflow-hidden animate-in fade-in zoom-in duration-300">
        <div className="text-4xl mb-1">🎉</div>

        <h2 className="text-2xl font-black text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-amber-300 tracking-tight uppercase">
          Level Complete!
        </h2>
        <p className="text-xs text-slate-300 font-semibold mt-0.5">
          {levelTitle}
        </p>

        {/* Stars */}
        <div className="flex justify-center gap-2 my-3 text-3xl">
          {Array.from({ length: 3 }).map((_, i) => (
            <span
              key={i}
              className={`transform transition-all ${
                i < starsEarned ? 'scale-110 opacity-100' : 'opacity-30 grayscale'
              }`}
            >
              ⭐
            </span>
          ))}
        </div>

        <ChefCompanion
          mood="celebrating"
          message="👨‍🍳 You are becoming a Kitchen English Master! Here is your reward chest!"
          subtext="¡Excelente trabajo! Abre tu cofre de recompensas de cocina."
          size="sm"
        />

        {/* Chest Interactive */}
        <div className="my-4">
          {!chestOpened ? (
            <div
              onClick={handleOpenChest}
              className="bg-gradient-to-b from-amber-500/20 to-orange-500/20 border-2 border-amber-400/50 rounded-2xl p-4 cursor-pointer hover:scale-105 active:scale-95 transition-transform flex flex-col items-center group shadow-xl"
            >
              <span className="text-6xl animate-bounce group-hover:rotate-12 transition-transform">
                🎁
              </span>
              <span className="mt-2 text-xs font-black text-amber-300 uppercase tracking-widest bg-amber-950/80 px-3 py-1 rounded-full border border-amber-400/40">
                Tap to Open Reward Chest!
              </span>
            </div>
          ) : (
            <div className="bg-slate-800/90 border-2 border-amber-400 rounded-2xl p-4 animate-in zoom-in duration-300 space-y-3">
              <span className="text-5xl block animate-pulse">🌟</span>
              <h4 className="font-extrabold text-sm text-amber-300 uppercase">
                Chest Rewards Unlocked!
              </h4>

              <div className="flex justify-center gap-3 text-xs font-bold">
                <div className="bg-sky-950 text-sky-300 px-3 py-1.5 rounded-xl border border-sky-500/40">
                  ⚡ +{xpEarned} XP
                </div>
                <div className="bg-yellow-950 text-yellow-300 px-3 py-1.5 rounded-xl border border-yellow-500/40">
                  🪙 +{coinsEarned} Coins
                </div>
                <div className="bg-teal-950 text-teal-300 px-3 py-1.5 rounded-xl border border-teal-500/40">
                  💎 +{gemsEarned} Gems
                </div>
              </div>

              {/* Newly Unlocked Badge */}
              {newBadge && (
                <div className="mt-2 p-2 bg-gradient-to-r from-amber-500/20 to-yellow-500/20 rounded-xl border border-amber-400/50 flex items-center gap-2 text-left">
                  <span className="text-3xl">{newBadge.icon}</span>
                  <div>
                    <h5 className="font-extrabold text-xs text-amber-300">
                      New Badge: {newBadge.title}
                    </h5>
                    <p className="text-[10px] text-slate-300">{newBadge.description}</p>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Action Button */}
        <button
          onClick={() => {
            soundEngine.playClick();
            onContinue();
          }}
          disabled={!chestOpened}
          className={`w-full py-3.5 rounded-2xl font-extrabold text-base shadow-xl uppercase tracking-wider transition-all border-2 ${
            chestOpened
              ? 'bg-gradient-to-r from-emerald-500 via-green-600 to-emerald-500 hover:from-emerald-400 hover:to-green-500 text-white border-emerald-300 cursor-pointer animate-pulse'
              : 'bg-slate-800 text-slate-500 border-slate-700 cursor-not-allowed opacity-60'
          }`}
        >
          Continue Adventure →
        </button>
      </div>
    </div>
  );
};
