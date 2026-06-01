import React, { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ChevronLeft, Award, Info, RefreshCcw } from 'lucide-react';
import { cn } from '../../lib/utils';

type AgeGroup = 'child' | 'teen' | 'adult';

interface RoundData {
  targetIndex: number;
  contrast: number;
  baseColor: number; // 0-255 grayscale
}

export default function FindTheGhost({ onExit, initialAgeGroup = 'child' }: { onExit: () => void, initialAgeGroup?: string }) {
  const [step, setStep] = useState<'playing' | 'summary'>('playing');
  const [ageGroup] = useState(initialAgeGroup);
  const [trial, setTrial] = useState(1);
  const [contrast, setContrast] = useState(initialAgeGroup === 'toddler' ? 0.6 : initialAgeGroup === 'teen' ? 0.15 : 0.4); 
  const [round, setRound] = useState<RoundData | null>(null);
  const [results, setResults] = useState<boolean[]>([]);
  const reversals = useRef<number[]>([]);
  const lastResult = useRef<boolean | null>(null);

  const startTrial = useCallback(() => {
    const targetIndex = Math.floor(Math.random() * 4);
    const baseColor = 100 + Math.random() * 50; // Neutral gray
    setRound({ targetIndex, contrast, baseColor });
  }, [contrast]);

  useEffect(() => {
    if (step === 'playing') startTrial();
  }, [step, trial, startTrial]);

  const handleChoice = (index: number) => {
    const isCorrect = index === round?.targetIndex;
    const newResults = [...results, isCorrect];
    setResults(newResults);

    // QUEST-like Staircase logic
    if (isCorrect) {
      setContrast(prev => Math.max(0.01, prev - 0.02));
    } else {
      setContrast(prev => Math.min(1.0, prev + 0.04));
    }

    // Track reversals for threshold calculation
    if (lastResult.current !== null && lastResult.current !== isCorrect) {
      reversals.current.push(contrast);
    }
    lastResult.current = isCorrect;

    if (trial < 20) {
      setTrial(t => t + 1);
    } else {
      setStep('summary');
    }
  };

  const calculateThreshold = () => {
    if (reversals.current.length === 0) return Math.round(contrast * 100);
    const avg = reversals.current.slice(-6).reduce((a, b) => a + b, 0) / Math.min(6, reversals.current.length);
    return Math.round(avg * 100);
  };

  if (step === 'summary') {
    const threshold = calculateThreshold();
    return (
      <div className="fixed inset-0 z-50 bg-[#0F172A] flex items-center justify-center p-6 text-white">
        <div className="w-full max-w-md bg-white/5 backdrop-blur-xl border border-white/10 p-10 rounded-[3rem] shadow-2xl text-center">
          <Award className="w-20 h-20 text-indigo-400 mx-auto mb-6" />
          <h2 className="text-4xl font-black mb-2">Results</h2>
          <p className="text-slate-400 mb-8">Lowest reliable contrast level detected.</p>
          
          <div className="bg-white/5 border border-white/10 p-8 rounded-[2rem] mb-8">
            <div className="text-6xl font-black text-indigo-400 mb-2">{threshold}%</div>
            <div className="text-[10px] font-black uppercase tracking-widest text-slate-500">Contrast Threshold</div>
          </div>

          <div className="text-sm text-slate-400 mb-10 text-left bg-black/20 p-6 rounded-2xl border border-white/5">
            <p className="font-bold text-white mb-2 uppercase text-[10px] tracking-widest">Interpretation:</p>
            Normal contrast threshold is typically below 10%. Your score helps us monitor your visual recovery progress.
          </div>

          <button 
            onClick={() => onExit()}
            className="w-full bg-white text-slate-900 p-5 rounded-2xl font-black text-lg hover:scale-105 transition-all text-slate-900"
          >
            Save Result
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-50 bg-[#0F172A] flex flex-col items-center p-4 md:p-6 overflow-hidden select-none">
      <div className="mesh-gradient-bg opacity-30">
        <div className="mesh-gradient-1" />
        <div className="mesh-gradient-2" />
      </div>

      <header className="w-full max-w-4xl flex items-center justify-between text-white mb-6 md:mb-12 z-10">
        <button onClick={onExit} className="flex items-center gap-2 font-black uppercase tracking-widest text-[10px] opacity-50 hover:opacity-100 transition-opacity">
          <ChevronLeft className="w-4 h-4" /> Exit mission
        </button>
        <div className="text-center">
           <h2 className="text-2xl md:text-3xl font-black uppercase tracking-[0.2em] mb-1 italic">Find the Ghost</h2>
           <div className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Spectral Layer {trial} of 20</div>
        </div>
        <div className="w-20" />
      </header>

      <div className="flex-1 w-full max-w-[min(100%,450px)] flex flex-col items-center justify-center z-10 overflow-hidden">
        <div className="grid grid-cols-2 gap-4 md:gap-6 w-full aspect-square">
          {Array.from({ length: 4 }).map((_, i) => (
            <motion.button
              key={i}
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => handleChoice(i)}
              className="rounded-[2rem] md:rounded-[2.5rem] relative overflow-hidden transition-all border-4 border-white/5 active:border-white/20 shadow-2xl bg-slate-900"
              style={{ 
                backgroundColor: `rgb(${round?.baseColor}, ${round?.baseColor}, ${round?.baseColor})` 
              }}
            >
              <AnimatePresence>
                {i === round?.targetIndex && (
                  <motion.div 
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="absolute inset-0 flex items-center justify-center"
                    style={{
                      backgroundColor: `rgba(200, 220, 255, ${Math.max(0.05, round?.contrast || 0)})`
                    }}
                  >
                    <div 
                      className="w-1/2 h-1/2 rounded-full blur-2xl" 
                      style={{ backgroundColor: `rgba(255, 255, 255, ${Math.min(1, (round?.contrast || 0) * 3)})` }}
                    />
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.button>
          ))}
        </div>
      </div>

      <div className="mt-8 mb-4 max-w-xs text-[10px] font-bold text-slate-500 uppercase tracking-[0.3em] text-center z-10 leading-relaxed">
        Target detected at low contrast. Tap the quadrant where the "Ghost" entity appears. Grayscale mode active.
      </div>
    </div>
  );
}
