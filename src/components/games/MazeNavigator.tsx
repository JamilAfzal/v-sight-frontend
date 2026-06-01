import React, { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ChevronLeft, Award, Navigation, Map as MapIcon, ChevronUp, ChevronDown, ChevronRight, ChevronLeft as ChevronLeftIcon, Zap } from 'lucide-react';
import { cn } from '../../lib/utils';

type VisionMode = 'A' | 'B' | 'C'; // A: Peripheral (Center masked), B: Central (Outer blurred), C: Normal

interface Cell {
  x: number;
  y: number;
  walls: [boolean, boolean, boolean, boolean]; // Top, Right, Bottom, Left
  visited: boolean;
  isPath?: boolean;
}

export default function MazeNavigator({ onExit }: { onExit: () => void }) {
  const [step, setStep] = useState<'start' | 'playing' | 'summary'>('start');
  const [mode, setMode] = useState<VisionMode>('C');
  const [level, setLevel] = useState(1);
  const [size, setSize] = useState(15);
  const [maze, setMaze] = useState<Cell[][]>([]);
  const [player, setPlayer] = useState({ x: 0, y: 0 });
  const [startTime, setStartTime] = useState(0);
  const [wrongTurns, setWrongTurns] = useState(0);
  const [crumbs, setCrumbs] = useState<Cell[]>([]);
  
  // Maze Generation (Recursive Backtracking)
  const generateMaze = useCallback((s: number) => {
    // Safety check for size
    const effectiveSize = s || 10;
    const grid: Cell[][] = Array.from({ length: effectiveSize }).map((_, y) => 
      Array.from({ length: effectiveSize }).map((_, x) => ({
        x, y, walls: [true, true, true, true], visited: false
      }))
    );

    const stack: Cell[] = [];
    let current = grid[0][0];
    current.visited = true;

    while (true) {
      const neighbors = [];
      const { x, y } = current;
      
      if (y > 0 && !grid[y-1][x].visited) neighbors.push({ cell: grid[y-1][x], dir: 0 }); // Top
      if (x < s - 1 && !grid[y][x+1].visited) neighbors.push({ cell: grid[y][x+1], dir: 1 }); // Right
      if (y < s - 1 && !grid[y+1][x].visited) neighbors.push({ cell: grid[y+1][x], dir: 2 }); // Bottom
      if (x > 0 && !grid[y][x-1].visited) neighbors.push({ cell: grid[y][x-1], dir: 3 }); // Left

      if (neighbors.length > 0) {
        const { cell: next, dir } = neighbors[Math.floor(Math.random() * neighbors.length)];
        current.walls[dir] = false;
        next.walls[(dir + 2) % 4] = false;
        next.visited = true;
        stack.push(current);
        current = next;
      } else if (stack.length > 0) {
        current = stack.pop()!;
      } else {
        break;
      }
    }
    setMaze(grid);
    setPlayer({ x: 0, y: 0 });
    setCrumbs([{ x: 0, y: 0 } as Cell]);
  }, []);

  const startGame = (levelNum: number) => {
    setLevel(levelNum);
    const newMode: VisionMode = levelNum === 1 ? 'C' : levelNum === 2 ? 'A' : levelNum === 3 ? 'B' : ['A', 'B', 'C'][Math.floor(Math.random() * 3)] as VisionMode;
    setMode(newMode);
    
    // Adaptive size based on level
    const newSize = levelNum === 1 ? 8 : levelNum === 2 ? 10 : levelNum === 3 ? 12 : 15;
    setSize(newSize);
    generateMaze(newSize);
    
    setStartTime(Date.now());
    setStep('playing');
    setWrongTurns(0);
  };

  const move = useCallback((dx: number, dy: number) => {
    if (step !== 'playing' || maze.length === 0) return;
    const nx = player.x + dx;
    const ny = player.y + dy;

    if (nx >= 0 && nx < size && ny >= 0 && ny < size) {
      if (!maze[player.y] || !maze[player.y][player.x]) return;
      const currentCell = maze[player.y][player.x];
      // Check walls
      let canMove = false;
      if (dx === 1 && !currentCell.walls[1]) canMove = true;
      if (dx === -1 && !currentCell.walls[3]) canMove = true;
      if (dy === 1 && !currentCell.walls[2]) canMove = true;
      if (dy === -1 && !currentCell.walls[0]) canMove = true;

      if (canMove) {
        setPlayer({ x: nx, y: ny });
        setCrumbs(prev => [...prev, { x: nx, y: ny } as Cell]);
        if (nx === size - 1 && ny === size - 1) {
          setStep('summary');
        }
      } else {
        setWrongTurns(w => w + 1);
      }
    }
  }, [player, step, maze, size]);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowUp') move(0, -1);
      if (e.key === 'ArrowDown') move(0, 1);
      if (e.key === 'ArrowLeft') move(-1, 0);
      if (e.key === 'ArrowRight') move(1, 0);
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [move]);

  if (step === 'start') {
    return (
      <div className="fixed inset-0 z-50 bg-[#0F172A] flex items-center justify-center p-6 text-white">
        <div className="w-full max-w-md bg-white/5 backdrop-blur-xl border border-white/10 p-10 rounded-[3rem] shadow-2xl text-center">
          <Navigation className="w-20 h-20 text-indigo-400 mx-auto mb-6 animate-pulse" />
          <h2 className="text-3xl font-black text-white mb-2 tracking-tight">Maze Navigator</h2>
          <p className="text-slate-400 font-medium italic mb-8">Improve peripheral vision field through navigation.</p>
          <div className="space-y-4">
            {[1, 2, 3, 4].map(l => (
              <button 
                key={l}
                onClick={() => startGame(l)}
                className="w-full p-6 bg-white/5 border border-white/10 rounded-2xl text-xl font-bold hover:bg-slate-700 transition-all text-white flex items-center justify-between px-8"
              >
                <span>Level {l}</span>
                <span className="text-xs uppercase tracking-widest opacity-40">{l === 1 ? 'Normal' : l === 2 ? 'Peripheral' : l === 3 ? 'Central' : 'Random Mode'}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (step === 'summary') {
    return (
      <div className="fixed inset-0 z-50 bg-[#0F172A] flex items-center justify-center p-6 text-white font-sans">
        <div className="w-full max-w-xl bg-white/5 backdrop-blur-xl border border-white/10 p-10 rounded-[3rem] shadow-2xl text-center text-white">
          <Award className="w-20 h-20 text-indigo-400 mx-auto mb-6" />
          <h2 className="text-4xl font-black mb-2 tracking-tight">Mission Accomplished!</h2>
          <div className="grid grid-cols-2 gap-4 mt-8 mb-10">
            <div className="bg-white/5 p-6 rounded-2xl">
              <div className="text-3xl font-black text-white">{Math.round((Date.now() - startTime)/1000)}s</div>
              <div className="text-[10px] uppercase font-bold text-slate-500">Completion Time</div>
            </div>
            <div className="bg-white/5 p-6 rounded-2xl">
              <div className="text-3xl font-black text-red-400">{wrongTurns}</div>
              <div className="text-[10px] uppercase font-bold text-slate-500">Wall Collisions</div>
            </div>
          </div>
          <button 
            onClick={onExit}
            className="w-full bg-white text-slate-900 p-5 rounded-2xl font-black text-lg hover:scale-105 transition-all text-slate-900"
          >
            Continue Assessment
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

      <header className="w-full max-w-4xl flex items-center justify-between text-white mb-4 md:mb-6 z-10">
        <button 
          onClick={onExit} 
          className="flex items-center gap-2 text-slate-500 hover:text-white font-black uppercase tracking-widest text-[10px] transition-colors"
        >
          <ChevronLeft className="w-4 h-4" /> 
          Exit Mission
        </button>
        <div className="text-center">
           <h2 className="text-2xl md:text-3xl font-black tracking-tight text-white italic">MAZE NAVIGATOR</h2>
           <div className="text-indigo-400 font-bold text-[10px] uppercase tracking-[0.3em] mt-1">
             V-MOD: {mode === 'A' ? 'Peripheral' : mode === 'B' ? 'Central' : 'Baseline'} • Level {level}
           </div>
        </div>
        <div className="bg-white/5 px-4 md:px-6 py-2 rounded-2xl text-xs md:text-sm font-black font-mono text-emerald-400 border border-white/10 shadow-lg">
           {Math.floor((Date.now() - startTime)/1000)}s
        </div>
      </header>

      <div className="flex-1 w-full max-w-[min(100%,600px)] flex flex-col items-center justify-center z-10 overflow-hidden">
        <div className="relative w-full aspect-square bg-slate-900/50 p-2 rounded-[2rem] md:rounded-[2.5rem] shadow-2xl border border-white/5 overflow-hidden flex items-center justify-center">
          {/* Maze Grid Container */}
          <div 
            className="grid w-full h-full gap-0 bg-slate-950/80 rounded-[1.5rem] md:rounded-[2rem] overflow-hidden"
            style={{ 
              gridTemplateColumns: `repeat(${size}, 1fr)`, 
              gridTemplateRows: `repeat(${size}, 1fr)`,
              aspectRatio: '1/1'
            }}
          >
            {maze.length > 0 ? maze.map((row, y) => row.map((cell, x) => (
              <div 
                key={`${x}-${y}`} 
                className="relative border-slate-700/50"
                style={{
                  borderTopWidth: cell.walls[0] ? 1 : 0,
                  borderRightWidth: cell.walls[1] ? 1 : 0,
                  borderBottomWidth: cell.walls[2] ? 1 : 0,
                  borderLeftWidth: cell.walls[3] ? 1 : 0,
                }}
              >
                {x === size - 1 && y === size - 1 && (
                  <div className="absolute inset-1 md:inset-2 bg-emerald-500/20 rounded-full animate-pulse flex items-center justify-center">
                    <div className="w-1.5 h-1.5 md:w-2 md:h-2 bg-emerald-500 rounded-full shadow-[0_0_10px_#10b981]" />
                  </div>
                )}
              </div>
            ))) : (
              <div className="col-span-full row-span-full flex items-center justify-center">
                <div className="text-indigo-400 font-black animate-pulse uppercase tracking-widest text-xs">Generating Neural Grid...</div>
              </div>
            )}
          </div>

          {/* Player Token */}
          {maze.length > 0 && (
            <motion.div 
              animate={{ 
                left: `${(player.x / size) * 100}%`, 
                top: `${(player.y / size) * 100}%` 
              }}
              transition={{ type: 'spring', stiffness: 350, damping: 25 }}
              className="absolute pointer-events-none z-[15] flex items-center justify-center"
              style={{ 
                width: `${100 / size}%`, 
                height: `${100 / size}%` 
              }}
            >
               <div className="bg-indigo-500 w-3/4 h-3/4 rounded-full flex items-center justify-center shadow-[0_0_20px_rgba(99,102,241,0.6)] border border-white/20">
                 <div className="w-1/4 h-1/4 bg-white rounded-full animate-ping" />
               </div>
            </motion.div>
          )}

          {/* Vision Masking Overlays */}
          <AnimatePresence>
            {mode === 'A' && (
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="absolute inset-0 pointer-events-none z-30 flex items-center justify-center"
              >
                {/* Outer Peripheral Visibility - High Contrast Mask */}
                <div 
                  className="absolute inset-0 bg-slate-950"
                  style={{ 
                    maskImage: 'radial-gradient(circle 80px at center, transparent 0%, black 100%)',
                    WebkitMaskImage: 'radial-gradient(circle 80px at center, transparent 0%, black 100%)' 
                  }} 
                />
                <div className="text-white/10 font-black uppercase tracking-[1em] text-[8px] md:text-[10px] select-none pointer-events-none">Peripheral Stim</div>
              </motion.div>
            )}

            {mode === 'B' && (
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="absolute inset-0 pointer-events-none z-30"
              >
                 {/* Central Visibility - Tunnel Vision Mask */}
                 <div 
                  className="absolute inset-0 backdrop-blur-[6px] md:backdrop-blur-[8px] bg-slate-950/20"
                  style={{ 
                    maskImage: 'radial-gradient(circle 60px at center, black 0%, transparent 100%)',
                    WebkitMaskImage: 'radial-gradient(circle 60px at center, black 0%, transparent 100%)' 
                  }} 
                />
                <div className="absolute top-10 left-10 text-white/10 font-black uppercase tracking-widest text-[8px] md:text-[10px]">Central Focus</div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      <div className="w-full max-w-sm grid grid-cols-3 gap-2 md:gap-3 mt-4 md:mt-10 z-10">
         <div />
         <ControlButton icon={<ChevronUp />} onClick={() => move(0, -1)} />
         <div />
         <ControlButton icon={<ChevronLeftIcon />} onClick={() => move(-1, 0)} />
         <div className="bg-indigo-500/10 rounded-2xl flex items-center justify-center border border-indigo-500/20">
            <Zap className="w-5 h-5 md:w-6 md:h-6 text-indigo-400" />
         </div>
         <ControlButton icon={<ChevronRight />} onClick={() => move(1, 0)} />
         <div />
         <ControlButton icon={<ChevronDown />} onClick={() => move(0, 1)} />
         <div />
      </div>

      <div className="mt-4 md:mt-8 px-6 py-2 md:py-3 bg-white/5 rounded-2xl border border-white/5 text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] text-center max-w-sm">
        {mode === 'A' ? 'PERIPHERAL MODE: Use side vision receptors.' : 
         mode === 'B' ? 'CENTRAL MODE: Sharpen focus on center lane.' : 
         'BASELINE: Establish neural coordination.'}
      </div>
    </div>
  );
}

function ControlButton({ icon, onClick, active }: { icon: any, onClick: () => void, active?: boolean }) {
  return (
    <button 
      onClick={onClick}
      className={cn(
        "w-14 h-14 rounded-2xl flex items-center justify-center border-2 transition-all active:scale-90",
        active ? "bg-indigo-500 border-indigo-500 text-white shadow-lg shadow-indigo-500/20" : "bg-white/5 border-white/10 text-white hover:bg-white/10"
      )}
    >
      {icon}
    </button>
  );
}
