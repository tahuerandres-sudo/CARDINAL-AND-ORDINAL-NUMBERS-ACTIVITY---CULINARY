import React from 'react';
import { ChefCompanion } from './ChefCompanion';
import { soundEngine } from '../utils/audio';

interface GameOverModalProps {
  levelTitle: string;
  errorsCount: number;
  correctCount: number;
  onRestart: () => void;
  onBackToMap: () => void;
}

export const GameOverModal: React.FC<GameOverModalProps> = ({
  levelTitle,
  errorsCount,
  correctCount,
  onRestart,
  onBackToMap,
}) => {
  return (
    <div className="fixed inset-0 z-50 bg-slate-950/90 backdrop-blur-md flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-slate-900 border-2 border-red-500/50 rounded-3xl p-6 shadow-2xl text-center relative overflow-hidden animate-in fade-in zoom-in duration-300">
        <div className="text-5xl mb-2 animate-bounce">💔</div>

        <h2 className="text-2xl font-black text-red-400 tracking-tight uppercase">
          Game Over
        </h2>
        <p className="text-xs text-slate-300 font-semibold mt-1">
          You lost all 5 hearts in {levelTitle}
        </p>

        <ChefCompanion
          mood="encouraging"
          message="Don't give up! Kitchen English requires practice. Let's start this station again!"
          subtext="¡No te rindas! Puedes reiniciar el nivel y responder las 20 preguntas correctamente."
          size="sm"
        />

        {/* Stats */}
        <div className="grid grid-cols-2 gap-3 bg-slate-800/80 p-3 rounded-2xl border border-slate-700 my-4 text-xs font-bold">
          <div className="text-emerald-400">
            <span>Correct Answers: </span>
            <span className="text-white text-sm block">{correctCount} / 20</span>
          </div>
          <div className="text-red-400">
            <span>Mistakes: </span>
            <span className="text-white text-sm block">{errorsCount}</span>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col gap-2 mt-4">
          <button
            onClick={() => {
              soundEngine.playClick();
              onRestart();
            }}
            className="w-full py-3.5 bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-500 hover:to-rose-500 text-white font-extrabold rounded-2xl border border-red-300 shadow-lg cursor-pointer uppercase tracking-wider text-sm active:scale-95 flex items-center justify-center gap-2"
          >
            <span>🔄</span>
            <span>Volver a Empezar Nivel</span>
          </button>

          <button
            onClick={() => {
              soundEngine.playClick();
              onBackToMap();
            }}
            className="w-full py-3 bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold rounded-2xl border border-slate-700 text-xs flex items-center justify-center gap-2 cursor-pointer active:scale-95"
          >
            <span>🏠</span>
            <span>Regresar al Menú Principal</span>
          </button>
        </div>
      </div>
    </div>
  );
};
