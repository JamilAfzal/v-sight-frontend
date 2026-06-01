import React, { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ChevronLeft, Award, HelpCircle, Eye, RefreshCcw, CheckCircle2 } from 'lucide-react';
import { cn } from '../../lib/utils';

type Difficulty = 'easy' | 'medium' | 'hard';

interface SudokuCell {
  value: number;
  original: boolean;
  revealed: boolean;
  userInput: number | null;
  contrast: number;
}

const PUZZLES = {
  easy: {
    grid: [
      5,3,0,0,7,0,0,0,0, 6,0,0,1,9,5,0,0,0, 0,9,8,0,0,0,0,6,0,
      8,0,0,0,6,0,0,0,3, 4,0,0,8,0,3,0,0,1, 7,0,0,0,2,0,0,0,6,
      0,6,0,0,0,0,2,8,0, 0,0,0,4,1,9,0,0,5, 0,0,0,0,8,0,0,7,9
    ],
    solution: [
      5,3,4,6,7,8,9,1,2, 6,7,2,1,9,5,3,4,8, 1,9,8,3,4,2,5,6,7,
      8,5,9,7,6,1,4,2,3, 4,2,6,8,5,3,7,9,1, 7,1,3,9,2,4,8,5,6,
      9,6,1,5,3,7,2,8,4, 2,8,7,4,1,9,6,3,5, 3,4,5,2,8,6,1,7,9
    ]
  },
  medium: {
    grid: [
      0,0,0,2,6,0,7,0,1, 6,8,0,0,7,0,0,9,0, 1,9,0,0,0,4,5,0,0,
      8,2,0,1,0,0,0,4,0, 0,0,4,6,0,2,9,0,0, 0,5,0,0,0,3,0,2,8,
      0,0,9,3,0,0,0,7,4, 0,4,0,0,5,0,0,3,6, 7,0,3,0,1,8,0,0,0
    ],
    solution: [
      4,3,5,2,6,9,7,8,1, 6,8,2,5,7,1,4,9,3, 1,9,7,8,3,4,5,6,2,
      8,2,6,1,9,5,3,4,7, 3,7,4,6,8,2,9,1,5, 9,5,1,7,4,3,6,2,8,
      5,1,9,3,2,6,8,7,4, 2,4,8,9,5,7,1,3,6, 7,6,3,4,1,8,2,5,9
    ]
  },
  hard: {
    grid: [
      1,0,0,4,8,9,0,0,6, 7,3,0,0,0,0,0,4,0, 0,0,0,0,0,1,2,9,5,
      0,0,7,1,2,0,6,0,0, 5,0,0,7,0,3,0,0,8, 0,0,6,0,9,5,7,0,0,
      9,1,4,6,0,0,0,0,0, 0,2,0,0,0,0,0,3,7, 8,0,0,5,1,2,0,0,4
    ],
    solution: [
      1,5,2,4,8,9,3,7,6, 7,3,9,2,5,6,8,4,1, 4,6,8,3,7,1,2,9,5,
      3,8,7,1,2,4,6,5,9, 5,9,1,7,6,3,4,2,8, 2,4,6,8,9,5,7,1,3,
      9,1,4,6,3,7,5,8,2, 6,2,5,4,1,8,9,3,7, 8,7,3,5,1,2,9,6,4
    ]
  }
};

export default function VisionSudoku({ onExit }: { onExit: () => void }) {
  const [step, setStep] = useState<'difficulty' | 'playing' | 'summary'>('difficulty');
  const [difficulty, setDifficulty] = useState<Difficulty>('easy');
  const [grid, setGrid] = useState<SudokuCell[]>([]);
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [revealsUsed, setRevealsUsed] = useState(0);
  const [startTime, setStartTime] = useState(0);

  const setupGame = useCallback((diff: Difficulty) => {
    const puzzle = PUZZLES[diff as keyof typeof PUZZLES] || PUZZLES.easy;
    const contrast = diff === 'easy' ? 0.25 : diff === 'medium' ? 0.15 : 0.08;
    
    const newGrid = puzzle.grid.map((val, i) => ({
      value: puzzle.solution[i],
      original: val !== 0,
      revealed: false,
      userInput: val !== 0 ? val : null,
      contrast: val !== 0 ? 1.0 : contrast
    }));

    setGrid(newGrid);
    setDifficulty(diff);
    setStartTime(Date.now());
    setStep('playing');
  }, []);

  const handleCellClick = (idx: number) => {
    if (grid[idx].original) return;
    setSelectedIdx(idx);
  };

  const handleInput = (num: number) => {
    if (selectedIdx === null) return;
    const cell = grid[selectedIdx];
    
    if (num === cell.value) {
      const newGrid = [...grid];
      newGrid[selectedIdx].userInput = num;
      newGrid[selectedIdx].contrast = 1.0;
      setGrid(newGrid);
      setScore(s => s + (cell.revealed ? 5 : 20));
      setSelectedIdx(null);

      // Check win
      if (newGrid.every(c => c.userInput === c.value)) {
        setStep('summary');
      }
    } else {
      // Provide visual feedback for error
      setScore(s => Math.max(0, s - 5));
      const newGrid = [...grid];
      // Temporary "error" flash could be added here if we had state for it
      setGrid(newGrid);
    }
  };

  const handleReveal = () => {
    if (selectedIdx === null || grid[selectedIdx].revealed) return;
    const newGrid = [...grid];
    newGrid[selectedIdx].revealed = true;
    newGrid[selectedIdx].contrast = 1.0;
    setGrid(newGrid);
    setRevealsUsed(r => r + 1);
    setScore(s => Math.max(0, s - 10));
  };

  if (step === 'difficulty') {
    return (
      <div className="fixed inset-0 z-50 bg-[#0F172A] flex items-center justify-center p-6">
        <div className="w-full max-w-md bg-white/5 backdrop-blur-xl border border-white/10 p-10 rounded-[3rem] shadow-2xl text-center">
          <HelpCircle className="w-20 h-20 text-indigo-400 mx-auto mb-6" />
          <h2 className="text-3xl font-black text-white mb-8 tracking-tight">Select Difficulty</h2>
          <div className="space-y-4">
            {(['easy', 'medium', 'hard'] as Difficulty[]).map(diff => (
              <button
                key={diff}
                onClick={() => setupGame(diff)}
                className="w-full p-6 bg-white/5 border border-white/10 rounded-2xl text-xl font-bold hover:bg-slate-700 transition-all capitalize text-white"
              >
                {diff} Mode
              </button>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (step === 'summary') {
    const timeTaken = Math.round((Date.now() - startTime) / 1000);
    return (
      <div className="fixed inset-0 z-50 bg-[#0F172A] flex items-center justify-center p-6 text-white">
        <div className="w-full max-w-md bg-white/5 backdrop-blur-xl border border-white/10 p-10 rounded-[3rem] shadow-2xl text-center">
          <Award className="w-20 h-20 text-indigo-400 mx-auto mb-6" />
          <h2 className="text-4xl font-black mb-2">Sudoku Master!</h2>
          <p className="text-slate-400 mb-8 italic">Your logic is as sharp as your vision.</p>
          
          <div className="grid grid-cols-2 gap-4 mb-8">
            <div className="bg-white/5 border border-white/10 p-6 rounded-2xl">
              <div className="text-3xl font-black text-indigo-400 mb-1">{score}</div>
              <div className="text-[10px] font-black uppercase tracking-widest text-slate-500">Final Score</div>
            </div>
            <div className="bg-white/5 border border-white/10 p-6 rounded-2xl">
              <div className="text-3xl font-black text-emerald-400 mb-1">{timeTaken}s</div>
              <div className="text-[10px] font-black uppercase tracking-widest text-slate-500">Total Time</div>
            </div>
            <div className="bg-white/5 border border-white/10 p-6 rounded-2xl col-span-2">
              <div className="text-2xl font-black text-amber-400 mb-1">{revealsUsed} Hints Used</div>
              <div className="text-[10px] font-black uppercase tracking-widest text-slate-500">Visual Assistance</div>
            </div>
          </div>

          <button 
            onClick={onExit}
            className="w-full bg-white text-slate-900 p-5 rounded-2xl font-black text-lg hover:scale-105 transition-all text-slate-900"
          >
            Continue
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

      <header className="w-full max-w-4xl flex items-center justify-between text-white mb-4 md:mb-8 z-10">
        <button onClick={onExit} className="flex items-center gap-2 text-slate-400 hover:text-white transition-colors font-black uppercase tracking-widest text-[10px]">
          <ChevronLeft className="w-4 h-4" /> Exit
        </button>
        <div className="text-center">
           <h2 className="text-2xl md:text-3xl font-black tracking-tight text-white uppercase italic">Vision Sudoku</h2>
           <div className="text-indigo-400 font-bold text-[10px] uppercase tracking-[0.2em]">{difficulty} Mode • {score} PTS</div>
        </div>
        <div className="w-16" />
      </header>

      <div className="flex-1 w-full max-w-[min(100%,450px)] flex flex-col items-center justify-center z-10 overflow-hidden">
        <div className="grid grid-cols-9 gap-[1px] bg-slate-800 p-1.5 rounded-2xl shadow-2xl border border-white/10 mb-6 w-full aspect-square overflow-hidden bg-slate-800/80 backdrop-blur-md">
          {grid.map((cell, i) => {
            const isRowGroup = Math.floor(i / 9) % 3 === 0 && Math.floor(i / 9) !== 0;
            const isColGroup = i % 9 % 3 === 0 && i % 9 !== 0;
            
            return (
              <button
                key={i}
                onClick={() => handleCellClick(i)}
                className={cn(
                  "flex items-center justify-center text-sm md:text-lg font-black transition-all relative h-full w-full",
                  selectedIdx === i ? "bg-indigo-500/40 ring-2 ring-indigo-400 z-10" : "bg-slate-950/60 hover:bg-slate-800/80",
                  cell.original ? "text-white bg-white/5" : "cursor-pointer font-bold",
                  isRowGroup && "mt-[2px]",
                  isColGroup && "ml-[2px]"
                )}
                style={{ 
                  color: cell.original || cell.revealed || cell.userInput ? "white" : `rgba(255,255,255,${Math.max(0.1, cell.contrast)})` 
                }}
              >
                {(cell.userInput || cell.revealed) ? cell.userInput || cell.value : (difficulty === 'easy' ? '?' : cell.value)}
              </button>
            );
          })}
        </div>

        <div className="grid grid-cols-5 gap-2 w-full">
          {[1,2,3,4,5,6,7,8,9].map(num => (
            <button
              key={num}
              onClick={() => handleInput(num)}
              className="py-3 md:py-4 bg-white/5 border border-white/10 rounded-xl md:rounded-2xl font-black text-lg md:text-xl hover:bg-indigo-600/30 active:scale-95 transition-all text-white"
            >
              {num}
            </button>
          ))}
          <button 
            onClick={handleReveal}
            className="bg-indigo-600/80 text-white rounded-xl md:rounded-2xl flex items-center justify-center py-3 md:py-4 shadow-lg shadow-indigo-500/20 active:scale-95 hover:bg-indigo-500 transition-all text-white border border-indigo-400/30"
          >
            <Eye className="w-5 h-5 md:w-6 md:h-6" />
          </button>
        </div>
      </div>

      <div className="mt-8 max-w-sm text-center text-slate-500 font-bold text-[10px] uppercase tracking-[0.2em] z-10 px-4 leading-relaxed">
        Use Sudoku logic to find faded numbers. Tap a number to fill. Reveal costs -10 points.
      </div>
    </div>
  );
}
