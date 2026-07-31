import React, { useState, useEffect } from 'react';
import { LevelInfo, Question, QuestionType } from '../types';
import { PRACTICE_QUESTIONS } from '../data/questionData';
import { ChefCompanion } from './ChefCompanion';
import { soundEngine } from '../utils/audio';

interface PracticeLevelViewProps {
  level: LevelInfo;
  onSuccess: (heartsRemaining: number, timeSpentSeconds: number, errors: number, correct: number) => void;
  onGameOver: (timeSpentSeconds: number, errors: number, correct: number) => void;
  onBackToMap: () => void;
}

export const PracticeLevelView: React.FC<PracticeLevelViewProps> = ({
  level,
  onSuccess,
  onGameOver,
  onBackToMap,
}) => {
  const [questions, setQuestions] = useState<Question[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [hearts, setHearts] = useState(5);
  const [errorsCount, setErrorsCount] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [startTime] = useState<number>(Date.now());

  // Interactive Question State
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [builderWords, setBuilderWords] = useState<string[]>([]);
  const [availableWords, setAvailableWords] = useState<string[]>([]);
  const [letterPool, setLetterPool] = useState<string[]>([]);
  const [builtLetters, setBuiltLetters] = useState<string[]>([]);

  // Matching activity state
  const [matchedPairs, setMatchedPairs] = useState<string[]>([]);
  const [selectedLeft, setSelectedLeft] = useState<string | null>(null);
  const [shuffledLeftPairs, setShuffledLeftPairs] = useState<{ id: string; left: string }[]>([]);
  const [shuffledRightPairs, setShuffledRightPairs] = useState<{ id: string; right: string }[]>([]);

  // Drag Drop order state
  const [dragSequence, setDragSequence] = useState<string[]>([]);

  // Answer Feedback state
  const [feedbackState, setFeedbackState] = useState<'idle' | 'correct' | 'wrong'>('idle');
  const [chefFeedback, setChefFeedback] = useState<string>('Select your answer and tap Check!');

  // Shuffle questions on mount
  useEffect(() => {
    const rawQs = PRACTICE_QUESTIONS[level.id] || [];
    // Shuffle array
    const shuffled = [...rawQs].sort(() => Math.random() - 0.5);
    setQuestions(shuffled);
  }, [level.id]);

  const currentQ = questions[currentIndex];

  // Initialize per question state
  useEffect(() => {
    if (!currentQ) return;
    setFeedbackState('idle');
    setSelectedOption(null);
    setChefFeedback(`Question ${currentIndex + 1} of ${questions.length}: ${currentQ.prompt}`);

    if (currentQ.type === 'sentence-builder') {
      setBuilderWords([]);
      const opts = [...(currentQ.options || [])].sort(() => Math.random() - 0.5);
      setAvailableWords(opts);
    } else if (currentQ.type === 'word-builder' || currentQ.type === 'unscramble') {
      setBuiltLetters([]);
      const target = currentQ.targetWord || currentQ.correctAnswer as string;
      const letters = (currentQ.options || target.split('')).sort(() => Math.random() - 0.5);
      setLetterPool(letters);
    } else if (currentQ.type === 'matching') {
      setMatchedPairs([]);
      setSelectedLeft(null);
      if (currentQ.matchingPairs) {
        const lefts = currentQ.matchingPairs.map((p) => ({ id: p.id, left: p.left }));
        const rights = currentQ.matchingPairs.map((p) => ({ id: p.id, right: p.right }));
        // Shuffle lefts and rights independently
        setShuffledLeftPairs([...lefts].sort(() => Math.random() - 0.5));
        setShuffledRightPairs([...rights].sort(() => Math.random() - 0.5));
      }
    } else if (currentQ.type === 'drag-drop') {
      const opts = [...(currentQ.options || [])].sort(() => Math.random() - 0.5);
      setDragSequence(opts);
    }
  }, [currentIndex, currentQ, questions.length]);

  if (!currentQ) {
    return (
      <div className="min-h-screen bg-slate-950 text-white flex items-center justify-center p-6">
        <div className="text-center">
          <p className="text-lg font-bold">Preparing questions for Level {level.id}...</p>
        </div>
      </div>
    );
  }

  const handleAudioTrigger = () => {
    if (currentQ.audioText) {
      soundEngine.speak(currentQ.audioText);
    }
  };

  const handleCheckAnswer = () => {
    if (feedbackState !== 'idle') return;

    let isCorrect = false;

    if (currentQ.type === 'multiple-choice' || currentQ.type === 'listening' || currentQ.type === 'image-select') {
      isCorrect = selectedOption === currentQ.correctAnswer;
    } else if (currentQ.type === 'sentence-builder') {
      const constructed = builderWords.join(' ');
      const target = typeof currentQ.correctAnswer === 'string' ? currentQ.correctAnswer : currentQ.targetWord || '';
      isCorrect = constructed.trim().toLowerCase() === target.trim().toLowerCase();
    } else if (currentQ.type === 'word-builder' || currentQ.type === 'unscramble') {
      const constructed = builtLetters.join('');
      const target = currentQ.correctAnswer as string;
      isCorrect = constructed.toUpperCase() === target.toUpperCase();
    } else if (currentQ.type === 'matching') {
      isCorrect = matchedPairs.length === (currentQ.matchingPairs?.length || 4);
    } else if (currentQ.type === 'drag-drop') {
      const constructed = dragSequence.join(',');
      isCorrect = constructed === currentQ.correctAnswer;
    }

    const correctAnswerText = getFormattedCorrectAnswer();

    if (isCorrect) {
      soundEngine.playCorrect();
      setFeedbackState('correct');
      setCorrectCount((prev) => prev + 1);
      setChefFeedback(`👨‍🍳 ¡Excelente trabajo! Respuesta correcta: "${correctAnswerText}"`);
    } else {
      soundEngine.playWrong();
      soundEngine.playHeartLost();
      setFeedbackState('wrong');
      setHearts((prev) => Math.max(0, prev - 1));
      setErrorsCount((prev) => prev + 1);
      setChefFeedback(`👨‍🍳 ¡Ups! Respuesta correcta: "${correctAnswerText}"`);
    }
  };

  const handleRestartThisLevel = () => {
    soundEngine.playClick();
    setHearts(5);
    setErrorsCount(0);
    setCorrectCount(0);
    setCurrentIndex(0);
    setFeedbackState('idle');
    const rawQs = PRACTICE_QUESTIONS[level.id] || [];
    const shuffled = [...rawQs].sort(() => Math.random() - 0.5);
    setQuestions(shuffled);
  };

  const handleNextQuestion = () => {
    soundEngine.playClick();
    if (hearts <= 0) {
      const timeSpent = Math.floor((Date.now() - startTime) / 1000);
      onGameOver(timeSpent, errorsCount, correctCount);
      return;
    }

    if (currentIndex < questions.length - 1) {
      setCurrentIndex((prev) => prev + 1);
    } else {
      // Passed level!
      const timeSpent = Math.floor((Date.now() - startTime) / 1000);
      onSuccess(hearts, timeSpent, errorsCount, correctCount);
    }
  };

  const getFormattedCorrectAnswer = (): string => {
    if (!currentQ) return '';
    if (currentQ.type === 'sentence-builder') {
      return typeof currentQ.correctAnswer === 'string'
        ? currentQ.correctAnswer
        : currentQ.targetWord || '';
    }
    if (currentQ.type === 'drag-drop') {
      return (currentQ.correctAnswer as string).split(',').join(' → ');
    }
    if (Array.isArray(currentQ.correctAnswer)) {
      return currentQ.correctAnswer.join(', ');
    }
    return String(currentQ.correctAnswer || currentQ.targetWord || '');
  };

  // Matching pair handler
  const handleMatchSelect = (pairId: string, side: 'left' | 'right') => {
    if (side === 'left') {
      setSelectedLeft(pairId);
    } else if (side === 'right' && selectedLeft) {
      if (selectedLeft === pairId) {
        soundEngine.playCorrect();
        setMatchedPairs((prev) => [...prev, pairId]);
        setSelectedLeft(null);
      } else {
        soundEngine.playWrong();
        setSelectedLeft(null);
      }
    }
  };

  const progressPercent = Math.round(((currentIndex + 1) / questions.length) * 100);

  return (
    <div className="min-h-screen bg-slate-950 text-white flex flex-col justify-between p-3 md:p-6">
      {/* Top Bar */}
      <div className="max-w-3xl mx-auto w-full">
        <div className="flex items-center justify-between gap-2 mb-2">
          <button
            onClick={onBackToMap}
            className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold rounded-xl text-xs border border-slate-700"
          >
            ← Map
          </button>

          {/* Hearts indicator */}
          <div className="flex items-center gap-1.5 bg-red-950/80 border border-red-800/80 px-3 py-1 rounded-full">
            <span className="text-base animate-pulse">❤️</span>
            <span className="font-extrabold text-sm text-red-400">
              {hearts} / 5
            </span>
          </div>

          <span className="text-xs font-bold text-slate-300">
            Q {currentIndex + 1} / {questions.length}
          </span>
        </div>

        {/* Progress Bar */}
        <div className="w-full bg-slate-800 h-3 rounded-full overflow-hidden border border-slate-700 mb-3">
          <div
            className="bg-gradient-to-r from-amber-500 to-emerald-400 h-full transition-all duration-300"
            style={{ width: `${progressPercent}%` }}
          />
        </div>

        <ChefCompanion
          mood={feedbackState === 'correct' ? 'excited' : feedbackState === 'wrong' ? 'encouraging' : 'thinking'}
          message={chefFeedback}
          size="sm"
        />
      </div>

      {/* Main Question Card Area */}
      <div className="max-w-2xl mx-auto w-full my-3">
        <div className="bg-gradient-to-br from-slate-900 via-slate-850 to-slate-900 border-2 border-emerald-500/40 rounded-3xl p-5 md:p-6 shadow-2xl relative">
          {/* Question Title / Spanish Prompt */}
          <div className="mb-4">
            <span className="text-[10px] font-extrabold uppercase tracking-widest text-emerald-400 bg-emerald-950/80 px-2.5 py-0.5 rounded-full border border-emerald-500/30">
              {currentQ.type.toUpperCase()}
            </span>
            <h3 className="text-lg md:text-xl font-extrabold text-white mt-2">
              {currentQ.prompt}
            </h3>
            {currentQ.spanishPrompt && (
              <p className="text-xs text-amber-300 font-medium italic mt-1">
                "{currentQ.spanishPrompt}"
              </p>
            )}
          </div>

          {/* Listening / Audio trigger button */}
          {(currentQ.type === 'listening' || currentQ.audioText) && (
            <div className="my-4 text-center">
              <button
                onClick={handleAudioTrigger}
                className="px-6 py-3.5 rounded-2xl bg-gradient-to-r from-emerald-600 to-green-600 hover:from-emerald-500 hover:to-green-500 text-white font-extrabold text-base shadow-xl border border-emerald-300 active:scale-95 transition-all inline-flex items-center gap-2 cursor-pointer"
              >
                <span className="text-2xl animate-bounce">🔊</span>
                <span>Escuchar al Chef / Listen to Audio</span>
              </button>
            </div>
          )}

          {/* RENDER ACTIVITIES */}

          {/* 1 & 2. Multiple Choice & Listening */}
          {(currentQ.type === 'multiple-choice' || currentQ.type === 'listening') && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 my-4">
              {currentQ.options?.map((opt) => {
                const isCorrectOpt = opt === currentQ.correctAnswer;
                const isSelectedOpt = selectedOption === opt;

                let btnClass = 'bg-slate-800 hover:bg-slate-700/80 text-white border-slate-700';

                if (feedbackState !== 'idle') {
                  if (isCorrectOpt) {
                    btnClass = 'bg-emerald-950/90 text-emerald-300 border-emerald-400 shadow-lg ring-2 ring-emerald-400/60 font-black';
                  } else if (isSelectedOpt && !isCorrectOpt) {
                    btnClass = 'bg-red-950/90 text-red-300 border-red-500 shadow-lg ring-2 ring-red-500/60 font-black';
                  } else {
                    btnClass = 'bg-slate-900/60 text-slate-500 border-slate-800 opacity-40';
                  }
                } else if (isSelectedOpt) {
                  btnClass = 'bg-amber-500/20 text-amber-300 border-amber-400 shadow-lg ring-2 ring-amber-400/40';
                }

                return (
                  <button
                    key={opt}
                    disabled={feedbackState !== 'idle'}
                    onClick={() => {
                      soundEngine.playClick();
                      setSelectedOption(opt);
                    }}
                    className={`p-4 rounded-2xl font-extrabold text-base border-2 text-left transition-all cursor-pointer ${btnClass}`}
                  >
                    {opt} {feedbackState !== 'idle' && isCorrectOpt && ' ✅'} {feedbackState !== 'idle' && isSelectedOpt && !isCorrectOpt && ' ❌'}
                  </button>
                );
              })}
            </div>
          )}

          {/* 3. Build Sentence */}
          {currentQ.type === 'sentence-builder' && (
            <div className="my-4 space-y-4">
              {/* Target Sentence Area */}
              <div className="min-h-[60px] bg-slate-950 p-3 rounded-2xl border-2 border-dashed border-emerald-500/50 flex flex-wrap gap-2 items-center">
                {builderWords.length === 0 ? (
                  <span className="text-xs text-slate-500 font-medium italic">
                    Tap word tiles below to form the English sentence...
                  </span>
                ) : (
                  builderWords.map((word, wIdx) => (
                    <button
                      key={wIdx}
                      disabled={feedbackState !== 'idle'}
                      onClick={() => {
                        soundEngine.playClick();
                        setBuilderWords((prev) => prev.filter((_, i) => i !== wIdx));
                        setAvailableWords((prev) => [...prev, word]);
                      }}
                      className="px-3 py-1.5 bg-emerald-600 text-white font-bold text-sm rounded-xl border border-emerald-300 shadow cursor-pointer disabled:opacity-75"
                    >
                      {word}
                    </button>
                  ))
                )}
              </div>

              {/* Word Tile Choices */}
              <div className="flex flex-wrap gap-2 justify-center">
                {availableWords.map((word, aIdx) => (
                  <button
                    key={aIdx}
                    disabled={feedbackState !== 'idle'}
                    onClick={() => {
                      soundEngine.playClick();
                      setBuilderWords((prev) => [...prev, word]);
                      setAvailableWords((prev) => prev.filter((_, i) => i !== aIdx));
                    }}
                    className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white font-bold text-sm rounded-xl border border-slate-600 shadow cursor-pointer active:scale-95 disabled:opacity-50"
                  >
                    {word}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* 4 & 5. Word Builder / Unscramble */}
          {(currentQ.type === 'word-builder' || currentQ.type === 'unscramble') && (
            <div className="my-4 space-y-4">
              {/* Assembled Letters Display */}
              <div className="min-h-[60px] bg-slate-950 p-3 rounded-2xl border-2 border-emerald-500/50 flex gap-2 justify-center items-center">
                {builtLetters.map((letter, lIdx) => (
                  <button
                    key={lIdx}
                    disabled={feedbackState !== 'idle'}
                    onClick={() => {
                      soundEngine.playClick();
                      setBuiltLetters((prev) => prev.filter((_, i) => i !== lIdx));
                      setLetterPool((prev) => [...prev, letter]);
                    }}
                    className="w-10 h-12 bg-amber-500 text-amber-950 font-black text-xl rounded-xl border-2 border-amber-300 shadow flex items-center justify-center cursor-pointer disabled:opacity-75"
                  >
                    {letter}
                  </button>
                ))}
              </div>

              {/* Letter Pool */}
              <div className="flex flex-wrap gap-2 justify-center">
                {letterPool.map((letter, pIdx) => (
                  <button
                    key={pIdx}
                    disabled={feedbackState !== 'idle'}
                    onClick={() => {
                      soundEngine.playClick();
                      setBuiltLetters((prev) => [...prev, letter]);
                      setLetterPool((prev) => prev.filter((_, i) => i !== pIdx));
                    }}
                    className="w-10 h-12 bg-slate-800 hover:bg-slate-700 text-white font-extrabold text-xl rounded-xl border border-slate-600 shadow flex items-center justify-center cursor-pointer active:scale-95 disabled:opacity-50"
                  >
                    {letter}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* 6. Matching Pairs */}
          {currentQ.type === 'matching' && (
            <div className="grid grid-cols-2 gap-4 my-4">
              {/* Left Column */}
              <div className="space-y-2">
                {shuffledLeftPairs.map((item) => {
                  const isDone = matchedPairs.includes(item.id);
                  const isSelected = selectedLeft === item.id;
                  return (
                    <button
                      key={`left-${item.id}`}
                      disabled={isDone || feedbackState !== 'idle'}
                      onClick={() => handleMatchSelect(item.id, 'left')}
                      className={`w-full p-3 rounded-xl font-extrabold text-sm border-2 text-center transition-all ${
                        isDone
                          ? 'bg-emerald-900/40 text-emerald-400 border-emerald-500/50 opacity-60'
                          : isSelected
                          ? 'bg-amber-500/30 text-amber-300 border-amber-400 ring-2 ring-amber-400/40'
                          : 'bg-slate-800 hover:bg-slate-700 text-white border-slate-700'
                      }`}
                    >
                      {item.left} {isDone ? '✅' : ''}
                    </button>
                  );
                })}
              </div>

              {/* Right Column */}
              <div className="space-y-2">
                {shuffledRightPairs.map((item) => {
                  const isDone = matchedPairs.includes(item.id);
                  return (
                    <button
                      key={`right-${item.id}`}
                      disabled={isDone || feedbackState !== 'idle'}
                      onClick={() => handleMatchSelect(item.id, 'right')}
                      className={`w-full p-3 rounded-xl font-extrabold text-sm border-2 text-center transition-all ${
                        isDone
                          ? 'bg-emerald-900/40 text-emerald-400 border-emerald-500/50 opacity-60'
                          : 'bg-slate-800 hover:bg-slate-700 text-white border-slate-700'
                      }`}
                    >
                      {item.right} {isDone ? '✅' : ''}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* 7. Image Selection */}
          {currentQ.type === 'image-select' && currentQ.imageOptions && (
            <div className="grid grid-cols-2 gap-3 my-4">
              {currentQ.imageOptions.map((opt) => {
                const isCorrectOpt = opt.id === currentQ.correctAnswer;
                const isSelectedOpt = selectedOption === opt.id;

                let cardClass = 'bg-slate-800/80 hover:bg-slate-700 border-slate-700';

                if (feedbackState !== 'idle') {
                  if (isCorrectOpt) {
                    cardClass = 'bg-emerald-950/90 border-emerald-400 ring-2 ring-emerald-400/60';
                  } else if (isSelectedOpt && !isCorrectOpt) {
                    cardClass = 'bg-red-950/90 border-red-500 ring-2 ring-red-500/60';
                  } else {
                    cardClass = 'bg-slate-900/60 border-slate-800 opacity-40';
                  }
                } else if (isSelectedOpt) {
                  cardClass = 'bg-amber-500/20 border-amber-400 ring-2 ring-amber-400/50';
                }

                return (
                  <button
                    key={opt.id}
                    disabled={feedbackState !== 'idle'}
                    onClick={() => {
                      soundEngine.playClick();
                      setSelectedOption(opt.id);
                    }}
                    className={`rounded-2xl p-2 border-2 transition-all cursor-pointer flex flex-col items-center ${cardClass}`}
                  >
                    <img
                      src={opt.imageUrl}
                      alt={opt.label}
                      className="w-full h-28 object-cover rounded-xl mb-2"
                    />
                    <span className="font-extrabold text-xs text-slate-100 text-center">
                      {opt.label} {feedbackState !== 'idle' && isCorrectOpt && ' ✅'} {feedbackState !== 'idle' && isSelectedOpt && !isCorrectOpt && ' ❌'}
                    </span>
                  </button>
                );
              })}
            </div>
          )}

          {/* 8. Drag and Drop Ordering */}
          {currentQ.type === 'drag-drop' && (
            <div className="my-4 space-y-3">
              <p className="text-xs text-slate-400 font-bold">
                Tap items to swap positions until they are in correct sequence:
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {dragSequence.map((item, idx) => (
                  <button
                    key={idx}
                    disabled={feedbackState !== 'idle'}
                    onClick={() => {
                      soundEngine.playClick();
                      // Shift to next index
                      const next = [...dragSequence];
                      const targetIdx = (idx + 1) % next.length;
                      const temp = next[idx];
                      next[idx] = next[targetIdx];
                      next[targetIdx] = temp;
                      setDragSequence(next);
                    }}
                    className="p-3 bg-slate-800 hover:bg-slate-700 rounded-xl font-extrabold text-sm text-white border border-slate-600 text-left flex items-center justify-between disabled:opacity-60"
                  >
                    <span>
                      {idx + 1}. {item}
                    </span>
                    <span className="text-xs text-amber-400">🔄 Swap</span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Bottom Submit / Feedback Action */}
      <div className="max-w-md mx-auto w-full mt-2">
        {feedbackState === 'idle' ? (
          <button
            onClick={handleCheckAnswer}
            className="w-full py-4 rounded-2xl font-extrabold text-lg shadow-xl tracking-wide uppercase transition-all duration-300 border-2 bg-gradient-to-r from-emerald-500 via-green-600 to-emerald-500 hover:from-emerald-400 hover:to-green-500 text-white border-emerald-300 cursor-pointer active:scale-98"
          >
            Comprobar Respuesta / Check Answer
          </button>
        ) : (
          <div
            className={`p-4 rounded-3xl border-2 shadow-2xl space-y-3 animate-in fade-in zoom-in duration-200 ${
              feedbackState === 'correct'
                ? 'bg-emerald-950/95 border-emerald-400 text-emerald-100'
                : 'bg-red-950/95 border-red-500 text-red-100'
            }`}
          >
            <div className="flex items-start gap-3">
              <span className="text-3xl">
                {feedbackState === 'correct' ? '🎉' : '❌'}
              </span>
              <div className="flex-1">
                <h4 className="font-black text-sm uppercase tracking-wide">
                  {feedbackState === 'correct' ? '¡Respuesta Correcta!' : '¡Respuesta Incorrecta!'}
                </h4>
                <p className="text-xs font-bold mt-0.5 opacity-90">
                  Respuesta correcta:{' '}
                  <span className="underline decoration-amber-400 underline-offset-2 text-white font-extrabold">
                    {getFormattedCorrectAnswer()}
                  </span>
                </p>

                {currentQ.audioText && (
                  <div className="mt-2.5 bg-slate-900/90 p-2.5 rounded-2xl border border-amber-400/50 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 shadow-inner">
                    <div>
                      <span className="text-[10px] font-extrabold uppercase tracking-wider text-amber-300 flex items-center gap-1">
                        <span>🎧</span>
                        <span>Frase del Audio / Spoken Phrase:</span>
                      </span>
                      <p className="text-xs sm:text-sm font-extrabold text-white italic mt-0.5">
                        "{currentQ.audioText}"
                      </p>
                    </div>
                    <button
                      onClick={handleAudioTrigger}
                      className="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold text-[11px] rounded-xl border border-emerald-300 flex items-center gap-1 cursor-pointer shadow active:scale-95 transition-all self-end sm:self-auto shrink-0"
                    >
                      <span>🔊</span>
                      <span>Escuchar</span>
                    </button>
                  </div>
                )}
              </div>
            </div>

            <button
              onClick={handleNextQuestion}
              className={`w-full py-3.5 rounded-2xl font-black text-base shadow-lg uppercase tracking-wider transition-all cursor-pointer flex items-center justify-center gap-2 border-2 ${
                feedbackState === 'correct'
                  ? 'bg-emerald-500 hover:bg-emerald-400 text-slate-950 border-emerald-300 active:scale-98'
                  : 'bg-amber-500 hover:bg-amber-400 text-slate-950 border-amber-300 active:scale-98'
              }`}
            >
              <span>
                {hearts <= 0
                  ? 'Ver Pantalla de Finalización'
                  : currentIndex < questions.length - 1
                  ? 'Siguiente Pregunta'
                  : 'Finalizar Nivel'}
              </span>
              <span className="text-xl">→</span>
            </button>

            {/* Options to Restart or Return to Main Menu */}
            <div className="flex items-center gap-2 pt-1 border-t border-slate-700/60">
              <button
                onClick={handleRestartThisLevel}
                className="flex-1 py-2.5 bg-slate-800 hover:bg-slate-700 text-amber-300 font-extrabold text-xs rounded-xl border border-amber-500/40 flex items-center justify-center gap-1.5 transition-all active:scale-95"
              >
                <span>🔄</span>
                <span>Volver a Empezar</span>
              </button>

              <button
                onClick={() => {
                  soundEngine.playClick();
                  onBackToMap();
                }}
                className="flex-1 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 font-extrabold text-xs rounded-xl border border-slate-600 flex items-center justify-center gap-1.5 transition-all active:scale-95"
              >
                <span>🏠</span>
                <span>Menú Principal</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
