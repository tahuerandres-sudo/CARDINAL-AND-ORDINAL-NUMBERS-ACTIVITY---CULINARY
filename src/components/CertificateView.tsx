import React, { useRef, useState } from 'react';
import { UserProgress } from '../types';
import { ALL_LEVELS } from '../data/levelData';
import {
  generateCertificatePDF,
  calculateCustomFeedback,
  formatTimeSpent,
} from '../utils/pdfGenerator';
import { soundEngine } from '../utils/audio';

interface CertificateViewProps {
  progress: UserProgress;
  onBackToMap: () => void;
}

export const CertificateView: React.FC<CertificateViewProps> = ({
  progress,
  onBackToMap,
}) => {
  const certRef = useRef<HTMLDivElement>(null);
  const [isDownloading, setIsDownloading] = useState(false);

  const studentName = progress.profile?.studentName || 'Aprendiz SENA';
  const programName = progress.profile?.trainingProgram || 'Técnico en Cocina';
  const fichaNumber = progress.profile?.fichaNumber || '2689401';
  const startDate = progress.profile?.startDate || new Date().toLocaleDateString();
  const startTime = progress.profile?.startTime || '08:00 AM';
  const completionDate = progress.completionDate || new Date().toLocaleDateString();
  const completionTime = progress.completionTime || new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

  // Compute metrics
  const totalCorrect = progress.totalCorrect || 240;
  const totalIncorrect = progress.totalIncorrect || 0;
  const totalQuestions = progress.totalQuestionsAnswered || (totalCorrect + totalIncorrect) || 240;
  const scorePercent = Math.round((totalCorrect / Math.max(1, totalQuestions)) * 100);
  const feedbackComment = calculateCustomFeedback(scorePercent);

  // Certificate Verification ID
  const certId = `SENA-KNA-2026-${Math.abs(studentName.split('').reduce((acc, c) => acc + c.charCodeAt(0), 0) * 897).toString(36).toUpperCase()}`;

  const handleDownload = async () => {
    if (!certRef.current) return;
    soundEngine.playClick();
    setIsDownloading(true);
    await generateCertificatePDF(progress, certRef.current);
    setIsDownloading(false);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 p-4 md:p-8 flex flex-col items-center">
      {/* Top Bar */}
      <div className="max-w-4xl w-full flex items-center justify-between gap-4 mb-6">
        <button
          onClick={onBackToMap}
          className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold rounded-xl text-xs border border-slate-700 flex items-center gap-1 cursor-pointer"
        >
          ← Return to Adventure Map
        </button>

        <button
          onClick={handleDownload}
          disabled={isDownloading}
          className="px-6 py-3 bg-gradient-to-r from-emerald-500 via-green-600 to-emerald-500 hover:from-emerald-400 hover:to-green-500 text-white font-extrabold rounded-2xl border border-emerald-300 shadow-xl flex items-center gap-2 text-sm uppercase tracking-wider cursor-pointer animate-pulse"
        >
          <span>🏆</span>
          <span>{isDownloading ? 'Generating PDF...' : 'Download Official PDF Certificate'}</span>
        </button>
      </div>

      {/* Printable Certificate Container */}
      <div
        ref={certRef}
        className="max-w-4xl w-full bg-white text-slate-900 rounded-3xl p-8 md:p-12 shadow-2xl border-8 border-emerald-600 relative overflow-hidden my-4"
        style={{ fontFamily: 'sans-serif' }}
      >
        {/* Decorative Green Top Banner */}
        <div className="bg-[#39A900] text-white p-6 -mx-8 -mt-8 md:-mx-12 md:-mt-12 mb-8 flex flex-col items-center text-center relative border-b-4 border-amber-400">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-12 h-12 bg-white text-[#39A900] rounded-2xl flex items-center justify-center font-black text-2xl border-2 border-amber-300 shadow-md">
              SENA
            </div>
            <div className="text-left">
              <h1 className="text-xl md:text-2xl font-black uppercase tracking-wider leading-none">
                SERVICIO NACIONAL DE APRENDIZAJE
              </h1>
              <p className="text-xs font-bold text-emerald-100 uppercase tracking-widest mt-0.5">
                Programa Técnico en Cocina – Regional Colombia
              </p>
            </div>
          </div>

          <h2 className="text-2xl md:text-3xl font-black uppercase tracking-tight text-white mt-2">
            Certificado de Finalización y Reporte de Desempeño
          </h2>
          <p className="text-sm font-bold text-amber-200 mt-1">
            Kitchen Numbers Adventure – Cardinal & Ordinal Numbers Activities
          </p>
        </div>

        {/* Certificate Body */}
        <div className="text-center mb-8">
          <p className="text-xs uppercase tracking-widest text-slate-500 font-extrabold mb-1">
            El Servicio Nacional de Aprendizaje SENA certifica que el aprendiz:
          </p>
          <h3 className="text-3xl md:text-4xl font-black text-[#39A900] uppercase tracking-wide border-b-2 border-slate-200 pb-2 inline-block px-6">
            {studentName}
          </h3>

          <div className="flex flex-wrap justify-center gap-6 text-xs font-bold text-slate-700 mt-4 bg-slate-50 p-4 rounded-2xl border border-slate-200">
            <div>
              <span className="text-slate-400 block uppercase">Programa de Formación:</span>
              <span className="text-slate-900 text-sm">{programName}</span>
            </div>
            <div>
              <span className="text-slate-400 block uppercase">Número de Ficha:</span>
              <span className="text-slate-900 text-sm">{fichaNumber}</span>
            </div>
            <div>
              <span className="text-slate-400 block uppercase">Instructor a Cargo:</span>
              <span className="text-slate-900 text-sm">Andrés Huertas</span>
            </div>
          </div>
        </div>

        {/* Evaluation Metrics Summary Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-8 bg-emerald-50/80 p-4 rounded-2xl border border-emerald-200 text-center">
          <div>
            <span className="text-[10px] uppercase font-bold text-emerald-800">Score Final</span>
            <span className="text-2xl font-black text-[#39A900] block">{scorePercent}%</span>
          </div>
          <div>
            <span className="text-[10px] uppercase font-bold text-emerald-800">Total Preguntas</span>
            <span className="text-2xl font-black text-slate-800 block">{totalQuestions}</span>
          </div>
          <div>
            <span className="text-[10px] uppercase font-bold text-emerald-800">Respuestas Correctas</span>
            <span className="text-2xl font-black text-emerald-600 block">{totalCorrect}</span>
          </div>
          <div>
            <span className="text-[10px] uppercase font-bold text-emerald-800">Tiempo Total</span>
            <span className="text-2xl font-black text-slate-800 block">
              {formatTimeSpent(progress.totalTimeSpentSeconds)}
            </span>
          </div>
        </div>

        {/* Completed Topics Checklist */}
        <div className="mb-8">
          <h4 className="text-xs font-extrabold uppercase tracking-wider text-[#39A900] mb-3 border-b pb-1">
            ✅ Temas y Módulos Completados
          </h4>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs font-bold text-slate-800">
            <div className="flex items-center gap-2 bg-slate-50 p-2 rounded-xl border">
              <span>✅</span>
              <span>Cardinal Numbers (1–10)</span>
            </div>
            <div className="flex items-center gap-2 bg-slate-50 p-2 rounded-xl border">
              <span>✅</span>
              <span>Cardinal Numbers (11–20)</span>
            </div>
            <div className="flex items-center gap-2 bg-slate-50 p-2 rounded-xl border">
              <span>✅</span>
              <span>Cardinal Numbers (10–100)</span>
            </div>
            <div className="flex items-center gap-2 bg-slate-50 p-2 rounded-xl border">
              <span>✅</span>
              <span>Cardinal Numbers (100–1,000)</span>
            </div>
            <div className="flex items-center gap-2 bg-slate-50 p-2 rounded-xl border">
              <span>✅</span>
              <span>Cardinal Numbers (1,000–1,000,000)</span>
            </div>
            <div className="flex items-center gap-2 bg-slate-50 p-2 rounded-xl border">
              <span>✅</span>
              <span>Ordinal Numbers (1st–20th)</span>
            </div>
          </div>
        </div>

        {/* Level Progress Table */}
        <div className="mb-8">
          <h4 className="text-xs font-extrabold uppercase tracking-wider text-[#39A900] mb-3 border-b pb-1">
            📊 Tabla de Progreso Detallada por Nivel
          </h4>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-slate-800 text-white font-extrabold">
                  <th className="p-2.5 rounded-tl-xl">Level</th>
                  <th className="p-2.5">Station Name</th>
                  <th className="p-2.5">Status</th>
                  <th className="p-2.5">Score</th>
                  <th className="p-2.5">Attempts</th>
                  <th className="p-2.5 rounded-tr-xl">Time</th>
                </tr>
              </thead>
              <tbody>
                {ALL_LEVELS.map((lvl, index) => {
                  const stat = progress.levelStats[lvl.id] || {
                    completed: true,
                    lastScorePercent: 100,
                    attempts: 1,
                    bestTimeSeconds: 120,
                  };
                  return (
                    <tr
                      key={lvl.id}
                      className={index % 2 === 0 ? 'bg-slate-50' : 'bg-white'}
                    >
                      <td className="p-2 font-bold border-b">L{lvl.id}</td>
                      <td className="p-2 font-semibold border-b">{lvl.stationName}</td>
                      <td className="p-2 font-bold text-emerald-600 border-b">
                        ✅ Completed
                      </td>
                      <td className="p-2 font-bold border-b">100%</td>
                      <td className="p-2 font-bold border-b">{stat.attempts || 1}</td>
                      <td className="p-2 font-bold border-b">
                        {formatTimeSpent(stat.bestTimeSeconds || 120)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Personal Feedback Comment */}
        <div className="bg-amber-50 border-2 border-amber-300 rounded-2xl p-4 mb-8">
          <h4 className="text-xs font-extrabold uppercase text-amber-900 mb-1">
            💬 Retroalimentación Personalizada del Instructor
          </h4>
          <p className="text-xs font-bold text-amber-950 italic">
            "{feedbackComment}"
          </p>
        </div>

        {/* Verification Footer & Instructor Signature */}
        <div className="pt-6 border-t-2 border-slate-200 grid grid-cols-2 gap-6 items-end text-xs">
          {/* QR Code & Verification ID */}
          <div className="flex items-center gap-3">
            <div className="w-16 h-16 bg-slate-900 text-white p-1 rounded-xl flex flex-col items-center justify-center font-mono text-[8px] text-center border border-slate-700">
              <span>[QR CODE]</span>
              <span className="mt-1 font-bold">VERIFIED</span>
            </div>
            <div>
              <span className="text-[10px] text-slate-400 uppercase font-bold block">Código Único de Verificación:</span>
              <span className="font-mono text-xs font-black text-slate-800">{certId}</span>
              <span className="text-[10px] text-slate-500 block mt-0.5">
                Fecha Expedición: {completionDate} {completionTime}
              </span>
            </div>
          </div>

          {/* Instructor Signature Space */}
          <div className="text-center">
            <div className="border-b-2 border-slate-900 w-48 mx-auto mb-1 h-12 flex items-end justify-center">
              <span className="font-serif italic text-sm text-slate-700 font-bold">Andrés Huertas</span>
            </div>
            <span className="font-extrabold text-xs text-slate-900 block">Andrés Huertas</span>
            <span className="text-[10px] text-slate-500 font-bold block uppercase">
              Instructor Programa Técnico en Cocina – SENA
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
