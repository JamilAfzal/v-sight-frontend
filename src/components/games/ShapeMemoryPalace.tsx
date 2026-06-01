import React, { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ChevronLeft, Award, Brain, Clock, ChevronRight } from 'lucide-react';
import { cn } from '../../lib/utils';

type GamePhase = 'study' | 'blank' | 'recall' | 'feedback' | 'summary';

interface GridItem {
  id: number;
  shape: string;
  hasShape: boolean;
}

const SHAPES = ['circle', 'square', 'triangle', 'star'];

export default function ShapeMemoryPalace({ onExit }: { onExit: () => void }) {
  const [round, setRound] = useState(1);
  const [phase, setPhase] = useState<GamePhase>('study');
  const [gridSize, setGridSize] = useState(4);
  const [grid, setGrid] = useState<GridItem[]>([]);
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [score, setScore] = useState(0);
  const [contrast, setContrast] = useState(0.5);
  const [accuracyHistory, setAccuracyHistory] = useState<number[]>([]);

  const setupGrid = useCallback(() => {
    const size = round <= 3 ? 4 : round <= 6 ? 5 : 6;
    setGridSize(size);
    const totalCells = size * size;
    const numShapes = size + Math.floor(round / 2);
    
    let shapeIndices = new Set<number>();
    while(shapeIndices.size < numShapes) {
      shapeIndices.add(Math.floor(Math.random() * totalCells));
    }

    const newGrid = Array.from({ length: totalCells }).map((_, i) => ({
      id: i,
      shape: SHAPES[Math.floor(Math.random() * SHAPES.length)],
      hasShape: shapeIndices.has(i)
    }));

    setGrid(newGrid);
    setSelectedIds([]);
    setPhase('study');
    setContrast(prev => Math.max(0.1, 0.5 - (round - 1) * 0.05));
  }, [round]);

  useEffect(() => {
    if (phase === 'study') {
      const timer = setTimeout(() => setPhase('blank'), 3000);
      return () => clearTimeout(timer);
    } else if (phase === 'blank') {
      const timer = setTimeout(() => setPhase('recall'), 1000);
      return () => clearTimeout(timer);
    }
  }, [phase]);

  useEffect(() => {
    setupGrid();
  }, [round, setupGrid]);

  const handleCellClick = (id: number) => {
    if (phase !== 'recall') return;
    setSelectedIds(prev => prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]);
  };

  const handleFinishRecall = () => {
    let currentRoundScore = 0;
    const targetIds = grid.filter(g => g.hasShape).map(g => g.id);
    
    targetIds.forEach(id => {
      if (selectedIds.includes(id)) {
        currentRoundScore += 100;
      } else {
        // Check adjacency (simplified for 4x4, 5x5, 6x6)
        const row = Math.floor(id / gridSize);
        const col = id % gridSize;
        const existsNearby = selectedIds.some(sid => {
          const srow = Math.floor(sid / gridSize);
          const scol = sid % gridSize;
          return Math.abs(row - srow) <= 1 && Math.abs(col - scol) <= 1;
        });
        if (existsNearby) currentRoundScore += 50;
      }
    });

    const accuracy = Math.round((currentRoundScore / (targetIds.length * 100)) * 100);
    setAccuracyHistory(prev => [...prev, accuracy]);
    setScore(s => s + currentRoundScore);
    setPhase('feedback');
  };

  const nextRound = () => {
    if (round < 10) {
      setRound(r => r + 1);
    } else {
      setPhase('summary');
    }
  };

  if (phase === 'summary') {
    return (
      <div className="fixed inset-0 z-50 bg-[#0F172A] flex items-center justify-center p-6 text-white font-sans">
        <div className="w-full max-w-xl bg-white/5 backdrop-blur-xl border border-white/10 p-10 rounded-[3rem] shadow-2xl text-center">
          <Brain className="w-20 h-20 text-indigo-400 mx-auto mb-6" />
          <h2 className="text-4xl font-black mb-2 tracking-tight">Memory Palace Complete</h2>
          <p className="text-slate-400 font-medium italic mb-10 text-lg">"Your spatial working memory is exceptional."</p>

          <div className="grid grid-cols-2 gap-6 mb-10">
            <div className="bg-white/5 border border-white/10 p-8 rounded-[2rem]">
              <div className="text-4xl font-black text-white mb-1">{score}</div>
              <div className="text-[10px] font-black uppercase tracking-widest text-slate-500">Total Score</div>
            </div>
            <div className="bg-white/5 border border-white/10 p-8 rounded-[2rem]">
              <div className="text-4xl font-black text-indigo-400 mb-1">{Math.round(contrast * 100)}%</div>
              <div className="text-[10px] font-black uppercase tracking-widest text-slate-500">Min Contrast</div>
            </div>
          </div>

          <div className="mb-10 text-left">
            <h4 className="text-[10px] font-black uppercase tracking-widest text-slate-500 mb-4">Accuracy Trend</h4>
            <div className="flex items-end gap-1 h-32">
              {accuracyHistory.map((acc, i) => (
                <div key={i} className="flex-1 bg-indigo-500 rounded-t-lg transition-all" style={{ height: `${acc}%` }} />
              ))}
            </div>
          </div>

          <button 
            onClick={onExit}
            className="w-full bg-white text-slate-900 p-5 rounded-2xl font-black text-lg hover:scale-105 transition-all text-slate-900"
          >
            Back to Dashboard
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
           <h2 className="text-2xl md:text-3xl font-black tracking-tight text-white uppercase italic">Memory Palace</h2>
           <div className="text-indigo-400 font-bold text-[10px] uppercase tracking-[0.2em]">{phase === 'study' ? 'Memorize Grid' : phase === 'recall' ? 'Reconstruct' : 'Review'}</div>
        </div>
        <div className="flex gap-4 md:gap-8 bg-white/5 p-2 px-4 rounded-2xl border border-white/10">
           <div className="text-center">
              <div className="text-[10px] font-black uppercase tracking-widest text-slate-500">Score</div>
              <div className="text-lg md:text-xl font-black text-white leading-none">{score}</div>
           </div>
           <div className="text-center border-l border-white/10 pl-4 md:pl-8">
              <div className="text-[10px] font-black uppercase tracking-widest text-slate-500">Round</div>
              <div className="text-lg md:text-xl font-black text-white leading-none">{round}/10</div>
           </div>
        </div>
      </header>

      <div className="flex-1 w-full max-w-[min(100%,600px)] flex flex-col items-center justify-center z-10 overflow-hidden">
        <div 
          className="grid gap-2 w-full aspect-square bg-slate-900/50 backdrop-blur-xl border border-white/5 p-3 rounded-[2rem] md:rounded-[2.5rem] shadow-2xl relative"
          style={{ gridTemplateColumns: `repeat(${gridSize}, 1fr)` }}
        >
          {grid.map(cell => (
            <motion.button
              key={cell.id}
              whileHover={phase === 'recall' ? { scale: 1.02 } : {}}
              whileTap={phase === 'recall' ? { scale: 0.98 } : {}}
              onClick={() => handleCellClick(cell.id)}
              className={cn(
                "rounded-xl md:rounded-2xl transition-all flex items-center justify-center overflow-hidden border-2",
                phase === 'study' && cell.hasShape ? "bg-white/10 border-white/10" : "bg-white/5 border-transparent",
                phase === 'recall' && selectedIds.includes(cell.id) ? "border-indigo-500 bg-indigo-500/20 shadow-[0_0_15px_rgba(99,102,241,0.3)]" : 
                phase === 'recall' ? "hover:border-white/20" : "",
                phase === 'feedback' && cell.hasShape && selectedIds.includes(cell.id) ? "bg-emerald-500/30 border-emerald-500 shadow-[0_0_15px_rgba(16,185,129,0.3)]" : 
                phase === 'feedback' && cell.hasShape && !selectedIds.includes(cell.id) ? "bg-amber-500/30 border-amber-500 animate-pulse" :
                phase === 'feedback' && !cell.hasShape && selectedIds.includes(cell.id) ? "bg-red-500/30 border-red-500" : ""
              )}
            >
              {(phase === 'study' || phase === 'feedback') && cell.hasShape && (
                <ShapeIcon type={cell.shape} color={phase === 'study' ? `rgba(129, 140, 248, ${Math.max(0.15, contrast)})` : 'white'} />
              )}
            </motion.button>
          ))}
        </div>

        <div className="w-full h-24 flex items-center justify-center">
          <AnimatePresence mode="wait">
            {phase === 'recall' && (
              <motion.button 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                onClick={handleFinishRecall}
                className="w-full bg-indigo-600 text-white p-4 rounded-2xl font-black text-lg shadow-xl shadow-indigo-500/20 hover:bg-indigo-500 transition-all flex items-center justify-center gap-2"
              >
                Confirm Reconstruction <ChevronRight className="w-6 h-6" />
              </motion.button>
            )}

            {phase === 'feedback' && (
              <motion.button 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                onClick={nextRound}
                className="w-full bg-white text-slate-900 p-4 rounded-2xl font-black text-lg shadow-xl hover:bg-slate-100 transition-all flex items-center justify-center gap-2"
              >
                Next Training Round <ChevronRight className="w-6 h-6" />
              </motion.button>
            )}
          </AnimatePresence>
        </div>
      </div>

      <div className="mb-4 max-w-sm text-center text-slate-500 font-bold text-[10px] uppercase tracking-[0.2em] z-10 px-4 leading-relaxed">
        {phase === 'study' ? 'Memorize shape positions. Low contrast stimulates neural pathways.' : phase === 'recall' ? 'Reconstruct the full pattern by tapping cells.' : 'REVIEW: Green = Correct, Amber = Missed, Red = Incorrect.'}
      </div>
    </div>
  );
}

function ShapeIcon({ type, color }: { type: string, color: string }) {
  const props = { stroke: color, fill: 'none', strokeWidth: 3, className: "w-8 h-8" };
  switch(type) {
    case 'circle': return <svg viewBox="0 0 24 24" {...props}><circle cx="12" cy="12" r="10"/></svg>;
    case 'square': return <svg viewBox="0 0 24 24" {...props}><rect x="3" y="3" width="18" height="18" rx="2"/></svg>;
    case 'triangle': return <svg viewBox="0 0 24 24" {...props}><path d="M12 2L2 21h20L12 2z"/></svg>;
    case 'star': return <svg viewBox="0 0 24 24" {...props}><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>;
    default: return null;
  }
}
