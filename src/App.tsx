/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  CheckCircle2, 
  XCircle, 
  RotateCcw, 
  Trophy, 
  Settings, 
  Play, 
  ArrowRight,
  Star,
  Sparkles
} from 'lucide-react';

// --- Types ---

interface Question {
  factor1: number;
  factor2: number;
  answer: number;
}

interface Score {
  correct: number;
  incorrect: number;
  streak: number;
}

// --- Components ---

const Confetti = () => {
  return (
    <div className="fixed inset-0 pointer-events-none z-50 overflow-hidden">
      {[...Array(20)].map((_, i) => (
        <motion.div
          key={i}
          initial={{ 
            top: -20, 
            left: `${Math.random() * 100}%`,
            rotate: 0,
            scale: 0.5 + Math.random()
          }}
          animate={{ 
            top: '110%', 
            rotate: 360 * 2,
            left: `${(Math.random() * 100)}%`
          }}
          transition={{ 
            duration: 2 + Math.random() * 2, 
            repeat: Infinity,
            ease: "linear",
            delay: Math.random() * 2
          }}
          className="absolute w-4 h-4 rounded-sm"
          style={{ 
            backgroundColor: ['#FFD700', '#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4'][Math.floor(Math.random() * 5)] 
          }}
        />
      ))}
    </div>
  );
};

export default function App() {
  // --- State ---
  const [selectedTables, setSelectedTables] = useState<number[]>([]);
  const [gameState, setGameState] = useState<'config' | 'playing' | 'summary'>('config');
  const [currentQuestion, setCurrentQuestion] = useState<Question | null>(null);
  const [userAnswer, setUserAnswer] = useState('');
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error' | null; message: string }>({ type: null, message: '' });
  const [score, setScore] = useState<Score>({ correct: 0, incorrect: 0, streak: 0 });
  const [showConfetti, setShowConfetti] = useState(false);
  
  const inputRef = useRef<HTMLInputElement>(null);

  // --- Logic ---

  const generateQuestion = useCallback(() => {
    if (selectedTables.length === 0) return;
    
    const factor1 = selectedTables[Math.floor(Math.random() * selectedTables.length)];
    const factor2 = Math.floor(Math.random() * 10) + 1; // 1 to 10
    
    setCurrentQuestion({
      factor1,
      factor2,
      answer: factor1 * factor2
    });
    setUserAnswer('');
    setFeedback({ type: null, message: '' });
    
    // Auto-focus input after a short delay to allow animation
    setTimeout(() => {
      inputRef.current?.focus();
    }, 100);
  }, [selectedTables]);

  const startGame = () => {
    if (selectedTables.length === 0) return;
    setScore({ correct: 0, incorrect: 0, streak: 0 });
    setGameState('playing');
    generateQuestion();
  };

  const toggleTable = (num: number) => {
    setSelectedTables(prev => 
      prev.includes(num) ? prev.filter(n => n !== num) : [...prev, num]
    );
  };

  const handleSubmit = (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!currentQuestion || !userAnswer) return;

    const numericAnswer = parseInt(userAnswer);
    
    if (numericAnswer === currentQuestion.answer) {
      setFeedback({ type: 'success', message: '¡Correcto! 🎉' });
      setScore(prev => ({ 
        ...prev, 
        correct: prev.correct + 1,
        streak: prev.streak + 1
      }));
      
      if (score.streak + 1 >= 5) {
        setShowConfetti(true);
        setTimeout(() => setShowConfetti(false), 3000);
      }

      // Move to next question after a delay
      setTimeout(() => {
        generateQuestion();
      }, 1000);
    } else {
      setFeedback({ type: 'error', message: 'Incorrecto, intenta de nuevo' });
      setScore(prev => ({ 
        ...prev, 
        incorrect: prev.incorrect + 1,
        streak: 0
      }));
      setUserAnswer('');
      inputRef.current?.focus();
    }
  };

  const resetGame = () => {
    setGameState('config');
    setSelectedTables([]);
    setScore({ correct: 0, incorrect: 0, streak: 0 });
  };

  // --- Render Helpers ---

  const renderConfig = () => (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="max-w-2xl mx-auto p-6 bg-white rounded-3xl shadow-xl border-4 border-indigo-100"
    >
      <div className="text-center mb-8">
        <h2 className="text-3xl font-bold text-indigo-600 mb-2 flex items-center justify-center gap-2">
          <Settings className="w-8 h-8" />
          Configura tu práctica
        </h2>
        <p className="text-gray-500 italic">Elige las tablas que quieres dominar hoy</p>
      </div>

      <div className="grid grid-cols-5 gap-3 mb-8">
        {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((num) => (
          <button
            key={num}
            onClick={() => toggleTable(num)}
            className={`
              aspect-square rounded-2xl text-2xl font-bold transition-all transform active:scale-95
              ${selectedTables.includes(num) 
                ? 'bg-indigo-500 text-white shadow-lg shadow-indigo-200 scale-105' 
                : 'bg-indigo-50 text-indigo-400 hover:bg-indigo-100'}
            `}
          >
            {num}
          </button>
        ))}
      </div>

      <div className="flex flex-col items-center gap-4">
        <button
          onClick={startGame}
          disabled={selectedTables.length === 0}
          className={`
            group flex items-center gap-3 px-10 py-4 rounded-full text-xl font-bold transition-all
            ${selectedTables.length > 0 
              ? 'bg-emerald-500 text-white hover:bg-emerald-600 shadow-xl hover:shadow-emerald-200 cursor-pointer' 
              : 'bg-gray-200 text-gray-400 cursor-not-allowed'}
          `}
        >
          <Play className="w-6 h-6 fill-current" />
          ¡Empezar a jugar!
          <ArrowRight className="w-6 h-6 group-hover:translate-x-1 transition-transform" />
        </button>
        {selectedTables.length === 0 && (
          <p className="text-sm text-orange-500 font-medium animate-pulse">
            Selecciona al menos una tabla para comenzar
          </p>
        )}
      </div>
    </motion.div>
  );

  const renderPlaying = () => (
    <motion.div 
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      className="max-w-xl mx-auto"
    >
      {/* Score Header */}
      <div className="flex justify-between items-center mb-6 px-4">
        <div className="flex gap-4">
          <div className="bg-emerald-100 text-emerald-700 px-4 py-2 rounded-2xl font-bold flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5" />
            {score.correct}
          </div>
          <div className="bg-rose-100 text-rose-700 px-4 py-2 rounded-2xl font-bold flex items-center gap-2">
            <XCircle className="w-5 h-5" />
            {score.incorrect}
          </div>
        </div>
        <div className="flex items-center gap-2 bg-amber-100 text-amber-700 px-4 py-2 rounded-2xl font-bold">
          <Star className="w-5 h-5 fill-current" />
          Racha: {score.streak}
        </div>
      </div>

      {/* Question Card */}
      <div className="bg-white rounded-3xl shadow-2xl border-b-8 border-indigo-200 p-8 text-center relative overflow-hidden">
        {feedback.type === 'success' && (
          <motion.div 
            initial={{ opacity: 0, scale: 0.5 }}
            animate={{ opacity: 1, scale: 1 }}
            className="absolute inset-0 bg-emerald-500/10 flex items-center justify-center pointer-events-none"
          >
            <Sparkles className="w-32 h-32 text-emerald-400 opacity-20" />
          </motion.div>
        )}

        <div className="mb-8">
          <span className="text-sm font-bold text-indigo-300 uppercase tracking-widest">Pregunta</span>
          <div className="text-7xl md:text-8xl font-black text-indigo-900 mt-2 flex items-center justify-center gap-4">
            <span>{currentQuestion?.factor1}</span>
            <span className="text-indigo-300 text-5xl">×</span>
            <span>{currentQuestion?.factor2}</span>
            <span className="text-indigo-300 text-5xl">=</span>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col items-center gap-6">
          <input
            ref={inputRef}
            type="number"
            value={userAnswer}
            onChange={(e) => setUserAnswer(e.target.value)}
            placeholder="?"
            className={`
              w-40 text-center text-5xl font-bold py-4 rounded-2xl border-4 transition-all outline-none
              ${feedback.type === 'error' ? 'border-rose-400 bg-rose-50 animate-shake' : 'border-indigo-100 focus:border-indigo-400 bg-gray-50'}
            `}
            autoFocus
          />
          
          <button
            type="submit"
            className="w-full py-4 bg-indigo-600 text-white text-2xl font-bold rounded-2xl shadow-lg hover:bg-indigo-700 active:transform active:scale-95 transition-all"
          >
            Comprobar
          </button>
        </form>

        <AnimatePresence mode="wait">
          {feedback.message && (
            <motion.p
              key={feedback.message}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className={`mt-6 text-xl font-bold ${feedback.type === 'success' ? 'text-emerald-500' : 'text-rose-500'}`}
            >
              {feedback.message}
            </motion.p>
          )}
        </AnimatePresence>
      </div>

      <button
        onClick={() => setGameState('summary')}
        className="mt-8 mx-auto flex items-center gap-2 text-gray-400 hover:text-indigo-500 font-medium transition-colors"
      >
        <RotateCcw className="w-5 h-5" />
        Terminar sesión
      </button>
    </motion.div>
  );

  const renderSummary = () => (
    <motion.div 
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      className="max-w-md mx-auto bg-white rounded-3xl shadow-2xl p-8 text-center border-t-8 border-amber-400"
    >
      <Trophy className="w-20 h-20 text-amber-400 mx-auto mb-4" />
      <h2 className="text-3xl font-black text-indigo-900 mb-2">¡Buen trabajo!</h2>
      <p className="text-gray-500 mb-8">Has completado tu sesión de práctica</p>

      <div className="grid grid-cols-2 gap-4 mb-8">
        <div className="bg-emerald-50 p-4 rounded-2xl">
          <div className="text-3xl font-black text-emerald-600">{score.correct}</div>
          <div className="text-xs font-bold text-emerald-400 uppercase">Correctas</div>
        </div>
        <div className="bg-rose-50 p-4 rounded-2xl">
          <div className="text-3xl font-black text-rose-600">{score.incorrect}</div>
          <div className="text-xs font-bold text-rose-400 uppercase">Incorrectas</div>
        </div>
      </div>

      <div className="bg-indigo-50 p-6 rounded-2xl mb-8">
        <div className="text-sm font-bold text-indigo-400 uppercase mb-1">Precisión</div>
        <div className="text-4xl font-black text-indigo-600">
          {score.correct + score.incorrect > 0 
            ? Math.round((score.correct / (score.correct + score.incorrect)) * 100) 
            : 0}%
        </div>
      </div>

      <button
        onClick={resetGame}
        className="w-full py-4 bg-indigo-600 text-white text-xl font-bold rounded-2xl shadow-lg hover:bg-indigo-700 transition-all flex items-center justify-center gap-2"
      >
        <RotateCcw className="w-6 h-6" />
        Volver a empezar
      </button>
    </motion.div>
  );

  return (
    <div className="min-h-screen bg-[#F8FAFC] font-sans text-slate-900 selection:bg-indigo-100 selection:text-indigo-600 p-4 md:p-8">
      {showConfetti && <Confetti />}
      
      {/* Decorative Background Elements */}
      <div className="fixed top-0 left-0 w-full h-full overflow-hidden pointer-events-none -z-10">
        <div className="absolute top-[-10%] left-[-5%] w-64 h-64 bg-indigo-100 rounded-full blur-3xl opacity-50" />
        <div className="absolute bottom-[-10%] right-[-5%] w-96 h-96 bg-emerald-100 rounded-full blur-3xl opacity-50" />
      </div>

      <header className="max-w-4xl mx-auto text-center mb-12">
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          className="flex flex-col items-center mb-6"
        >
          <div className="w-32 h-32 bg-white rounded-full shadow-lg p-2 mb-4 border-4 border-emerald-500 flex items-center justify-center overflow-hidden">
            <img 
              src="https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcR_p6v7z3Y8v6z7z3Y8v6z7z3Y8v6z7z3Y8v6z7z3Y8v6z7z3Y8v6z7z3Y" 
              alt="Logo CEIP Gloria Fuertes" 
              className="w-full h-full object-contain"
              referrerPolicy="no-referrer"
              onError={(e) => {
                // Fallback to a school icon if the image fails to load
                e.currentTarget.src = "https://picsum.photos/seed/school/200/200";
              }}
            />
          </div>
          <h2 className="text-xl font-bold text-emerald-700 uppercase tracking-tighter">
            CEIP GLORIA FUERTES - CÓRDOBA
          </h2>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="inline-block bg-indigo-600 text-white px-4 py-1 rounded-full text-xs font-bold uppercase tracking-widest mb-4"
        >
          Educación Divertida
        </motion.div>
        <h1 className="text-5xl md:text-6xl font-black text-indigo-900 tracking-tight mb-2">
          Multipli<span className="text-indigo-500">Master</span>
        </h1>
        <p className="text-slate-500 text-lg">¡Aprende las tablas de multiplicar jugando!</p>
      </header>

      <main className="max-w-4xl mx-auto">
        <AnimatePresence mode="wait">
          {gameState === 'config' && renderConfig()}
          {gameState === 'playing' && renderPlaying()}
          {gameState === 'summary' && renderSummary()}
        </AnimatePresence>
      </main>

      <footer className="max-w-4xl mx-auto text-center mt-16 text-slate-400 text-sm font-medium pb-8">
        <p className="mb-1">CEIP GLORIA FUERTES - CÓRDOBA</p>
        <p>© {new Date().getFullYear()} MultipliMaster • Hecho para aprender</p>
      </footer>

      {/* Global Styles for Shake Animation */}
      <style>{`
        @keyframes shake {
          0%, 100% { transform: translateX(0); }
          25% { transform: translateX(-5px); }
          75% { transform: translateX(5px); }
        }
        .animate-shake {
          animation: shake 0.2s ease-in-out 0s 2;
        }
      `}</style>
    </div>
  );
}
