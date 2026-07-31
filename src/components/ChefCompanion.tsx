import React from 'react';
import { soundEngine } from '../utils/audio';

interface ChefCompanionProps {
  mood?: 'happy' | 'excited' | 'thinking' | 'encouraging' | 'celebrating';
  message: string;
  subtext?: string;
  size?: 'sm' | 'md' | 'lg';
  showSpeakButton?: boolean;
}

export const ChefCompanion: React.FC<ChefCompanionProps> = ({
  mood = 'happy',
  message,
  subtext,
  size = 'md',
  showSpeakButton = true,
}) => {
  const handleSpeak = () => {
    soundEngine.speak(message);
  };

  const getEmoji = () => {
    switch (mood) {
      case 'excited':
      case 'celebrating':
        return '👨‍🍳🎉';
      case 'thinking':
        return '👨‍🍳🤔';
      case 'encouraging':
        return '👨‍🍳💪';
      default:
        return '👨‍🍳✨';
    }
  };

  const getBgColor = () => {
    switch (mood) {
      case 'excited':
      case 'celebrating':
        return 'from-amber-500/20 to-orange-500/20 border-amber-500/40';
      case 'encouraging':
        return 'from-emerald-500/20 to-teal-500/20 border-emerald-500/40';
      case 'thinking':
        return 'from-blue-500/20 to-indigo-500/20 border-blue-500/40';
      default:
        return 'from-orange-500/10 to-amber-500/10 border-orange-500/30';
    }
  };

  const sizeClasses = {
    sm: 'p-3 text-sm min-h-[70px]',
    md: 'p-4 text-base min-h-[90px]',
    lg: 'p-5 text-lg min-h-[110px]',
  }[size];

  return (
    <div className="flex items-start gap-3 my-2 w-full max-w-2xl mx-auto">
      {/* Animated Chef Icon */}
      <div
        onClick={handleSpeak}
        className="relative cursor-pointer group flex-shrink-0 transition-transform active:scale-95"
        title="Tap Chef Andrés to hear audio!"
      >
        <div className="w-14 h-14 md:w-16 md:h-16 rounded-2xl bg-gradient-to-br from-emerald-600 to-green-700 border-2 border-emerald-400/80 shadow-lg flex items-center justify-center text-3xl md:text-4xl shadow-emerald-900/30 group-hover:rotate-6 transition-transform">
          {getEmoji()}
        </div>
        <span className="absolute -bottom-1 -right-1 bg-amber-400 text-amber-950 text-[10px] font-black px-1.5 py-0.5 rounded-full border border-amber-200 shadow">
          AUDIO
        </span>
      </div>

      {/* Speech Bubble */}
      <div
        className={`flex-1 rounded-2xl bg-gradient-to-r ${getBgColor()} border-2 backdrop-blur-md shadow-md ${sizeClasses} relative flex flex-col justify-center`}
      >
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            <span className="font-extrabold text-emerald-800 dark:text-emerald-300 text-xs tracking-wider uppercase">
              Chef Andrés (SENA)
            </span>
          </div>
          {showSpeakButton && (
            <button
              onClick={handleSpeak}
              className="text-xs text-emerald-700 hover:text-emerald-900 dark:text-emerald-300 font-bold bg-white/60 dark:bg-slate-800/60 px-2 py-0.5 rounded-lg border border-emerald-300/50 hover:bg-emerald-100 transition-colors flex items-center gap-1"
            >
              <span>🔊</span> Listen
            </button>
          )}
        </div>

        <p className="font-bold text-slate-800 dark:text-slate-100 mt-0.5 leading-snug">
          {message}
        </p>

        {subtext && (
          <p className="text-xs text-slate-600 dark:text-slate-300 mt-1 italic">
            {subtext}
          </p>
        )}
      </div>
    </div>
  );
};
