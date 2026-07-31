import React, { useState } from 'react';
import { LevelInfo } from '../types';
import { REVIEW_DATA } from '../data/reviewData';
import { ChefCompanion } from './ChefCompanion';
import { soundEngine } from '../utils/audio';

interface ReviewLevelViewProps {
  level: LevelInfo;
  onComplete: (timeSpentSeconds: number) => void;
  onBackToMap: () => void;
}

export const ReviewLevelView: React.FC<ReviewLevelViewProps> = ({
  level,
  onComplete,
  onBackToMap,
}) => {
  const items = REVIEW_DATA[level.id] || [];
  const [currentIndex, setCurrentIndex] = useState(0);
  const [startTime] = useState<number>(Date.now());

  const currentItem = items[currentIndex] || items[0];

  const handleNext = () => {
    soundEngine.playClick();
    if (currentIndex < items.length - 1) {
      setCurrentIndex((prev) => prev + 1);
    } else {
      const seconds = Math.floor((Date.now() - startTime) / 1000);
      onComplete(seconds);
    }
  };

  const handlePrev = () => {
    soundEngine.playClick();
    if (currentIndex > 0) {
      setCurrentIndex((prev) => prev - 1);
    }
  };

  const handleAudio = () => {
    if (currentItem) {
      soundEngine.speak(`${currentItem.word}. ${currentItem.exampleSentence}`);
    }
  };

  if (!currentItem) {
    return (
      <div className="p-8 text-center text-white">
        <p>No review items found for level {level.id}.</p>
        <button onClick={onBackToMap} className="mt-4 px-4 py-2 bg-emerald-600 rounded-xl">
          Back to Map
        </button>
      </div>
    );
  }

  const progressPercent = Math.round(((currentIndex + 1) / items.length) * 100);

  return (
    <div className="min-h-screen bg-slate-950 text-white flex flex-col justify-between p-4 md:p-6">
      {/* Top Header */}
      <div className="max-w-2xl mx-auto w-full">
        <div className="flex items-center justify-between gap-2 mb-3">
          <button
            onClick={onBackToMap}
            className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold rounded-xl text-xs flex items-center gap-1 border border-slate-700"
          >
            ← Map
          </button>

          <span className="text-xs font-bold text-emerald-400 bg-emerald-950/60 px-3 py-1 rounded-full border border-emerald-500/40 uppercase">
            📖 {level.title}
          </span>

          <span className="text-xs font-bold text-slate-300">
            {currentIndex + 1} / {items.length}
          </span>
        </div>

        {/* Progress Bar */}
        <div className="w-full bg-slate-800 h-2.5 rounded-full overflow-hidden border border-slate-700 mb-4">
          <div
            className="bg-gradient-to-r from-emerald-500 to-green-400 h-full transition-all duration-300"
            style={{ width: `${progressPercent}%` }}
          />
        </div>

        <ChefCompanion
          mood="happy"
          message={`Listen and repeat: "${currentItem.word}" (${currentItem.phonetic})`}
          subtext="Haz clic en el botón de audio para escuchar la pronunciación en inglés."
          size="sm"
        />
      </div>

      {/* Flashcard Component with 3D Card Effect */}
      <div className="max-w-lg mx-auto w-full my-4">
        <div className="bg-gradient-to-br from-slate-900 via-slate-850 to-emerald-950/40 border-2 border-emerald-500/40 rounded-3xl p-6 shadow-2xl relative overflow-hidden flex flex-col items-center text-center">
          {/* Top Category Icon */}
          <div className="absolute top-4 left-4 text-3xl opacity-80">
            {currentItem.categoryIcon}
          </div>

          {/* Image */}
          <div className="w-full h-44 md:h-52 rounded-2xl overflow-hidden mb-4 border border-slate-700/80 shadow-md relative">
            <img
              src={currentItem.imageUrl}
              alt={currentItem.word}
              className="w-full h-full object-cover transform hover:scale-105 transition-transform duration-500"
            />
            <button
              onClick={handleAudio}
              className="absolute bottom-3 right-3 bg-emerald-600 hover:bg-emerald-500 text-white p-3 rounded-2xl shadow-lg border border-emerald-300 flex items-center gap-2 font-bold text-xs"
            >
              <span className="text-lg">🔊</span> Listen Audio
            </button>
          </div>

          {/* Number & Word */}
          <div className="mb-2">
            <div className="text-4xl md:text-5xl font-black text-amber-400 tracking-tight">
              {currentItem.numberSymbol}
            </div>
            <h3 className="text-2xl md:text-3xl font-extrabold text-white mt-1 tracking-wide">
              {currentItem.word}
            </h3>
            <p className="text-xs text-emerald-400 font-mono mt-0.5">
              Phonetic: {currentItem.phonetic}
            </p>
          </div>

          {/* Culinary Example */}
          <div className="bg-slate-800/80 rounded-2xl p-4 w-full border border-slate-700/80 mt-2">
            <p className="font-bold text-sm text-slate-100">
              "{currentItem.exampleSentence}"
            </p>
            <p className="text-xs text-slate-400 italic mt-1">
              "{currentItem.spanishTranslation}"
            </p>
          </div>
        </div>
      </div>

      {/* Navigation Controls */}
      <div className="max-w-md mx-auto w-full flex items-center justify-between gap-4 mt-2">
        <button
          onClick={handlePrev}
          disabled={currentIndex === 0}
          className={`flex-1 py-3 rounded-2xl font-bold text-sm border ${
            currentIndex === 0
              ? 'bg-slate-800 text-slate-600 border-slate-700 cursor-not-allowed'
              : 'bg-slate-800 hover:bg-slate-700 text-white border-slate-600 cursor-pointer'
          }`}
        >
          ← Previous
        </button>

        <button
          onClick={handleNext}
          className="flex-1 py-3 bg-gradient-to-r from-emerald-500 to-green-600 hover:from-emerald-400 hover:to-green-500 text-white font-extrabold rounded-2xl border border-emerald-300 shadow-lg shadow-emerald-900/40 cursor-pointer flex items-center justify-center gap-2 text-sm"
        >
          <span>{currentIndex < items.length - 1 ? 'Next Item' : 'Finish Review'}</span>
          <span>→</span>
        </button>
      </div>
    </div>
  );
};
