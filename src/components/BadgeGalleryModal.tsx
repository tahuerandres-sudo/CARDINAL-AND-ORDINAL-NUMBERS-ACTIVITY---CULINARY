import React from 'react';
import { ALL_BADGES } from '../data/levelData';
import { soundEngine } from '../utils/audio';

interface BadgeGalleryModalProps {
  unlockedBadgeIds: string[];
  onClose: () => void;
}

export const BadgeGalleryModal: React.FC<BadgeGalleryModalProps> = ({
  unlockedBadgeIds,
  onClose,
}) => {
  return (
    <div className="fixed inset-0 z-50 bg-slate-950/90 backdrop-blur-md flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-slate-900 border-2 border-amber-500/50 rounded-3xl p-6 shadow-2xl relative max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3 mb-4">
          <div className="flex items-center gap-2">
            <span className="text-2xl">🏆</span>
            <h3 className="text-lg font-extrabold text-amber-300">
              Kitchen Trophies & Badges
            </h3>
          </div>
          <button
            onClick={() => {
              soundEngine.playClick();
              onClose();
            }}
            className="w-8 h-8 rounded-full bg-slate-800 text-slate-300 font-bold hover:bg-slate-700 flex items-center justify-center text-xs"
          >
            ✕
          </button>
        </div>

        <div className="space-y-3">
          {ALL_BADGES.map((badge) => {
            const isUnlocked = unlockedBadgeIds.includes(badge.id);
            return (
              <div
                key={badge.id}
                className={`p-3 rounded-2xl border flex items-center gap-3 transition-all ${
                  isUnlocked
                    ? 'bg-amber-950/40 border-amber-500/50 text-white'
                    : 'bg-slate-850/60 border-slate-800 text-slate-500 grayscale opacity-60'
                }`}
              >
                <div className="w-12 h-12 rounded-2xl bg-slate-800 border border-slate-700 flex items-center justify-center text-2xl flex-shrink-0">
                  {isUnlocked ? badge.icon : '🔒'}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <h4 className="font-extrabold text-xs text-amber-300 truncate">
                      {badge.title}
                    </h4>
                    <span className="text-[10px] font-bold text-slate-400">
                      {isUnlocked ? '✅ Unlocked' : `Requires L${badge.unlockedAtLevel}`}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-300 mt-0.5 leading-snug">
                    {badge.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>

        <button
          onClick={() => {
            soundEngine.playClick();
            onClose();
          }}
          className="w-full mt-5 py-3 bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold rounded-2xl border border-slate-700 text-xs"
        >
          Close Gallery
        </button>
      </div>
    </div>
  );
};
