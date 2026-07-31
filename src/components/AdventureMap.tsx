import React, { useState } from 'react';
import { UserProgress, ProgramModule } from '../types';
import { ALL_LEVELS } from '../data/levelData';
import { ChefCompanion } from './ChefCompanion';
import { soundEngine } from '../utils/audio';

interface AdventureMapProps {
  progress: UserProgress;
  onSelectLevel: (levelId: number) => void;
  onOpenCertificate: () => void;
}

export const AdventureMap: React.FC<AdventureMapProps> = ({
  progress,
  onSelectLevel,
  onOpenCertificate,
}) => {
  const [activeTab, setActiveTab] = useState<ProgramModule>('cardinal');

  const isOrdinalUnlocked = progress.unlockedModule === 'ordinal' || progress.currentLevel >= 11;
  const isCertificateUnlocked = progress.currentLevel >= 12 && progress.levelStats[12]?.completed;

  const currentModuleLevels = ALL_LEVELS.filter((lvl) => lvl.module === activeTab);

  const handleLevelClick = (levelId: number) => {
    const isUnlocked = levelId === 1 || progress.currentLevel >= levelId || progress.levelStats[levelId]?.completed;
    if (isUnlocked) {
      soundEngine.playClick();
      onSelectLevel(levelId);
    } else {
      soundEngine.playWrong();
      alert(`🔒 Level ${levelId} is locked! Complete Level ${levelId - 1} first.`);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-white pb-16">
      {/* Decorative Kitchen Top Banner */}
      <div className="bg-gradient-to-r from-emerald-900 via-green-950 to-slate-900 border-b border-emerald-500/30 p-4 md:p-6 text-center relative overflow-hidden">
        <div className="max-w-4xl mx-auto z-10 relative">
          <div className="inline-block bg-emerald-500/20 text-emerald-300 px-3 py-1 rounded-full border border-emerald-400/40 text-xs font-bold uppercase tracking-widest mb-2">
            🍳 SENA Kitchen Adventure Road
          </div>
          <h2 className="text-2xl md:text-3xl font-extrabold text-white tracking-tight">
            Kitchen Numbers Learning Trail
          </h2>
          <p className="text-xs md:text-sm text-slate-300 font-medium mt-1">
            Tap a kitchen station node to begin your English practice!
          </p>

          <ChefCompanion
            mood={isCertificateUnlocked ? 'celebrating' : 'encouraging'}
            message={
              isCertificateUnlocked
                ? '👨‍🍳 You are a Kitchen English Master! Download your SENA official certificate now!'
                : `👨‍🍳 Great progress, ${progress.profile?.studentName || 'Chef'}! Keep going to unlock the next culinary station!`
            }
            subtext="🔒 Complete each level before unlocking the next one."
            size="sm"
          />
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 mt-6">
        {/* Module Switcher Tabs */}
        <div className="flex flex-wrap items-center justify-center gap-3 mb-6 bg-slate-900/90 p-2 rounded-2xl border border-slate-800 shadow-xl">
          <button
            onClick={() => {
              soundEngine.playClick();
              setActiveTab('cardinal');
            }}
            className={`px-5 py-2.5 rounded-xl font-extrabold text-sm md:text-base transition-all flex items-center gap-2 border ${
              activeTab === 'cardinal'
                ? 'bg-gradient-to-r from-amber-500 to-orange-600 text-white border-amber-300 shadow-lg shadow-amber-900/40'
                : 'bg-slate-800 text-slate-300 border-slate-700 hover:bg-slate-700'
            }`}
          >
            <span>📖</span>
            <span>Cardinal Numbers (1–10)</span>
          </button>

          <button
            onClick={() => {
              if (isOrdinalUnlocked) {
                soundEngine.playClick();
                setActiveTab('ordinal');
              } else {
                soundEngine.playWrong();
                alert('🔒 Ordinal Numbers module is locked! Complete Level 10 of Cardinal Numbers to unlock.');
              }
            }}
            className={`px-5 py-2.5 rounded-xl font-extrabold text-sm md:text-base transition-all flex items-center gap-2 border ${
              !isOrdinalUnlocked
                ? 'bg-slate-800/60 text-slate-500 border-slate-800 cursor-not-allowed opacity-60'
                : activeTab === 'ordinal'
                ? 'bg-gradient-to-r from-teal-500 to-emerald-600 text-white border-teal-300 shadow-lg shadow-teal-900/40'
                : 'bg-slate-800 text-slate-300 border-slate-700 hover:bg-slate-700'
            }`}
          >
            <span>{isOrdinalUnlocked ? '🥇' : '🔒'}</span>
            <span>Ordinal Numbers (1st–20th)</span>
          </button>

          {/* Certificate Download Button */}
          <button
            onClick={() => {
              if (isCertificateUnlocked) {
                soundEngine.playClick();
                onOpenCertificate();
              } else {
                soundEngine.playWrong();
                alert('🔒 Official SENA Certificate is locked until all 12 levels are completed!');
              }
            }}
            className={`px-5 py-2.5 rounded-xl font-extrabold text-sm md:text-base transition-all flex items-center gap-2 border ${
              isCertificateUnlocked
                ? 'bg-gradient-to-r from-yellow-500 to-amber-600 text-white border-yellow-300 shadow-lg shadow-yellow-900/50 animate-pulse cursor-pointer'
                : 'bg-slate-800/60 text-slate-500 border-slate-800 cursor-not-allowed opacity-60'
            }`}
          >
            <span>🏆</span>
            <span>Download Certificate</span>
          </button>
        </div>

        {/* Rules Banner */}
        <div className="bg-amber-950/40 border-2 border-amber-500/40 rounded-2xl p-3 mb-8 text-center flex items-center justify-center gap-2 text-xs md:text-sm font-bold text-amber-300 shadow-lg">
          <span className="text-lg">🔒</span>
          <span>Complete each level before unlocking the next one. Practice levels require 20/20 correct answers!</span>
        </div>

        {/* Adventure Trail Nodes (Duolingo Path Style) */}
        <div className="relative py-4 flex flex-col items-center gap-8">
          {/* Connecting Curved Trail Line */}
          <div className="absolute top-10 bottom-10 w-2 bg-gradient-to-b from-emerald-500 via-amber-500 to-teal-500 rounded-full opacity-40 -z-0" />

          {currentModuleLevels.map((lvl, idx) => {
            const levelStat = progress.levelStats[lvl.id] || {
              completed: false,
              stars: 0,
              attempts: 0,
            };

            const isCompleted = levelStat.completed;
            const isUnlocked =
              lvl.id === 1 || progress.currentLevel >= lvl.id || isCompleted;
            const isCurrentActive =
              progress.currentLevel === lvl.id && !isCompleted;

            // Offset zig-zag alignment for playful game map look
            const offsetClasses =
              idx % 2 === 0
                ? 'translate-x-0 md:-translate-x-12'
                : 'translate-x-0 md:translate-x-12';

            return (
              <div
                key={lvl.id}
                className={`relative z-10 flex flex-col items-center transition-transform hover:scale-105 ${offsetClasses}`}
              >
                {/* Station Node Button */}
                <button
                  onClick={() => handleLevelClick(lvl.id)}
                  className={`relative w-24 h-24 md:w-28 md:h-28 rounded-3xl p-3 border-4 shadow-2xl flex flex-col items-center justify-center transition-all cursor-pointer ${
                    isCompleted
                      ? 'bg-gradient-to-br from-emerald-600 to-green-700 border-emerald-300 shadow-emerald-900/60 text-white'
                      : isCurrentActive
                      ? 'bg-gradient-to-br from-amber-500 to-orange-600 border-amber-200 shadow-amber-900/80 animate-bounce text-white ring-4 ring-amber-400/50'
                      : isUnlocked
                      ? 'bg-gradient-to-br from-slate-800 to-slate-900 border-slate-600 text-slate-200'
                      : 'bg-slate-900/90 border-slate-800 text-slate-600 cursor-not-allowed opacity-75'
                  }`}
                >
                  {/* Station Icon */}
                  <span className="text-3xl md:text-4xl mb-1">
                    {isUnlocked ? lvl.stationIcon : '🔒'}
                  </span>

                  {/* Level Number */}
                  <span className="font-extrabold text-xs tracking-wider">
                    L{lvl.id}
                  </span>

                  {/* Star Rating Badge */}
                  {isCompleted && (
                    <div className="absolute -top-2 bg-amber-400 text-amber-950 text-[10px] font-black px-2 py-0.5 rounded-full border border-amber-200 shadow flex items-center gap-0.5">
                      {'⭐'.repeat(Math.max(1, levelStat.stars))}
                    </div>
                  )}

                  {/* Practice / Review Pill */}
                  <span
                    className={`absolute -bottom-2.5 text-[10px] font-extrabold px-2 py-0.5 rounded-full uppercase tracking-wider border ${
                      lvl.isReview
                        ? 'bg-sky-600 text-white border-sky-300'
                        : 'bg-amber-600 text-white border-amber-300'
                    }`}
                  >
                    {lvl.isReview ? 'Review' : '20 Qs'}
                  </span>
                </button>

                {/* Level Title Label */}
                <div className="mt-3 text-center max-w-[180px]">
                  <h4 className="font-extrabold text-sm text-slate-100 leading-snug">
                    {lvl.stationName}
                  </h4>
                  <p className="text-[11px] text-slate-400 font-medium leading-tight mt-0.5">
                    {lvl.subtitle}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
