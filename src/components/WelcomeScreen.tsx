import React, { useState } from 'react';
import { StudentProfile } from '../types';
import { ChefCompanion } from './ChefCompanion';
import { soundEngine } from '../utils/audio';

interface WelcomeScreenProps {
  initialProfile: StudentProfile | null;
  onStart: (profile: StudentProfile) => void;
}

export const WelcomeScreen: React.FC<WelcomeScreenProps> = ({
  initialProfile,
  onStart,
}) => {
  const [studentName, setStudentName] = useState(initialProfile?.studentName || '');
  const [trainingProgram, setTrainingProgram] = useState(
    initialProfile?.trainingProgram || 'Técnico en Cocina'
  );
  const [fichaNumber, setFichaNumber] = useState(initialProfile?.fichaNumber || '');

  const isFormValid =
    studentName.trim().length >= 2 &&
    trainingProgram.trim().length >= 2 &&
    fichaNumber.trim().length >= 3;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isFormValid) return;

    soundEngine.playCorrect();

    const profile: StudentProfile = {
      studentName: studentName.trim(),
      trainingProgram: trainingProgram.trim(),
      fichaNumber: fichaNumber.trim(),
      startDate: initialProfile?.startDate || new Date().toLocaleDateString('es-CO'),
      startTime: initialProfile?.startTime || new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    onStart(profile);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-emerald-950 to-slate-900 text-white flex flex-col justify-center items-center p-4 relative overflow-hidden">
      {/* Background Decorative Kitchen Particles */}
      <div className="absolute inset-0 pointer-events-none opacity-10 bg-[radial-gradient(#39A900_1px,transparent_1px)] [background-size:24px_24px]" />
      <div className="absolute top-10 left-10 text-6xl animate-bounce duration-1000 opacity-20">🍅</div>
      <div className="absolute bottom-12 left-16 text-6xl animate-pulse duration-700 opacity-20">🍳</div>
      <div className="absolute top-16 right-12 text-6xl animate-bounce duration-1000 opacity-20">🥕</div>
      <div className="absolute bottom-16 right-20 text-6xl animate-pulse duration-700 opacity-20">🥐</div>

      <div className="max-w-xl w-full bg-slate-900/90 border-2 border-emerald-500/40 rounded-3xl p-6 md:p-8 shadow-2xl backdrop-blur-xl relative z-10 my-6">
        {/* SENA Logo & Header Badge */}
        <div className="flex flex-col items-center text-center mb-4">
          <div className="inline-flex items-center gap-2 bg-emerald-500/20 text-emerald-300 px-4 py-1.5 rounded-full border border-emerald-400/40 font-bold text-xs uppercase tracking-widest mb-3">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-ping" />
            Servicio Nacional de Aprendizaje – SENA
          </div>

          <h1 className="text-3xl md:text-4xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 via-green-300 to-amber-300 tracking-tight leading-tight mb-2">
            🍳 Kitchen Numbers Adventure
          </h1>
          <h2 className="text-sm md:text-base font-bold text-amber-300/90 tracking-wide">
            Cardinal & Ordinal Numbers Activities
          </h2>
          <p className="text-xs text-slate-300 font-medium mt-1">
            Technical Program in Cooking – SENA
          </p>
          <div className="mt-2 text-xs bg-slate-800/80 text-emerald-300 px-3 py-1 rounded-lg border border-slate-700">
            👨‍🍳 Instructor: <span className="font-bold text-white">Andrés Huertas</span>
          </div>
        </div>

        {/* Chef Greeting */}
        <ChefCompanion
          mood="happy"
          message="Welcome to your Kitchen English Adventure! Enter your apprentice data to begin."
          subtext="¡Bienvenido al juego interactivo de inglés técnico para cocina del SENA!"
          size="sm"
        />

        {/* Apprentice Registration Form */}
        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-emerald-300 mb-1.5">
              Student Name (Nombre del Aprendiz) *
            </label>
            <input
              type="text"
              required
              placeholder="e.g. Maria Camila Rodríguez"
              value={studentName}
              onChange={(e) => setStudentName(e.target.value)}
              className="w-full px-4 py-3 rounded-2xl bg-slate-800 border-2 border-slate-700 text-white placeholder-slate-400 font-semibold focus:outline-none focus:border-emerald-400 focus:ring-2 focus:ring-emerald-400/30 transition-all text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-emerald-300 mb-1.5">
              Training Program (Programa de Formación) *
            </label>
            <input
              type="text"
              required
              placeholder="e.g. Técnico en Cocina"
              value={trainingProgram}
              onChange={(e) => setTrainingProgram(e.target.value)}
              className="w-full px-4 py-3 rounded-2xl bg-slate-800 border-2 border-slate-700 text-white placeholder-slate-400 font-semibold focus:outline-none focus:border-emerald-400 focus:ring-2 focus:ring-emerald-400/30 transition-all text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-emerald-300 mb-1.5">
              Training Record Number (Número de Ficha) *
            </label>
            <input
              type="text"
              required
              placeholder="e.g. 2689401"
              value={fichaNumber}
              onChange={(e) => setFichaNumber(e.target.value)}
              className="w-full px-4 py-3 rounded-2xl bg-slate-800 border-2 border-slate-700 text-white placeholder-slate-400 font-semibold focus:outline-none focus:border-emerald-400 focus:ring-2 focus:ring-emerald-400/30 transition-all text-sm"
            />
          </div>

          {/* Validation Hint */}
          {!isFormValid && (
            <p className="text-xs text-amber-400/90 italic font-medium text-center">
              * Please complete all required fields to unlock the adventure map.
            </p>
          )}

          {/* Start Button */}
          <button
            type="submit"
            disabled={!isFormValid}
            className={`w-full py-4 rounded-2xl font-extrabold text-lg shadow-xl tracking-wide uppercase transition-all duration-300 flex items-center justify-center gap-2 border-2 ${
              isFormValid
                ? 'bg-gradient-to-r from-emerald-500 via-green-600 to-emerald-500 hover:from-emerald-400 hover:to-green-500 text-white border-emerald-300 shadow-emerald-900/50 cursor-pointer active:scale-98 animate-pulse'
                : 'bg-slate-800 text-slate-500 border-slate-700 cursor-not-allowed opacity-60'
            }`}
          >
            <span>🚀</span>
            <span>Start Learning</span>
          </button>
        </form>

        <p className="text-[11px] text-center text-slate-400 mt-5 font-medium">
          🔒 Complete each level before unlocking the next one. Automatic progress saving enabled.
        </p>
      </div>
    </div>
  );
};
