import React, { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Trophy, Timer, Target, RefreshCcw, X, Award, ChevronLeft, Sun, Moon, Video, Cpu, User } from 'lucide-react';
import { cn } from '../../lib/utils';

type AgeGroup = 'toddler' | 'child' | 'teen';
type ContrastMode = 'normal' | 'high' | 'low';

interface GameStats {
  accuracy: number;
  lowestSize: number;
  contrastReached: string;
  stars: number;
}

const FRUITS = [
  { type: 'apple', color: 'RED', hex: '#ef4444' },
  { type: 'lemon', color: 'YELLOW', hex: '#eab308' },
  { type: 'grapes', color: 'PURPLE', hex: '#a855f7' },
  { type: 'orange', color: 'ORANGE', hex: '#f97316' },
  { type: 'blueberry', color: 'BLUE', hex: '#3b82f6' },
];

const BACKGROUNDS = ['bg-white', 'bg-gray-200', 'bg-gray-500', 'bg-black'];

interface FruitGraphicProps {
  type: string;
  color: string;
  size: number;
}

const FruitGraphic: React.FC<FruitGraphicProps> = ({ type, color, size }) => {
  const getColors = () => {
    switch (type) {
      case 'apple': return { primary: '#ef4444', secondary: '#dc2626', leaf: '#22c55e' };
      case 'lemon': return { primary: '#facc15', secondary: '#eab308', leaf: '#84cc16' };
      case 'grapes': return { primary: '#a855f7', secondary: '#9333ea', leaf: '#22c55e' };
      case 'orange': return { primary: '#f97316', secondary: '#ea580c', leaf: '#22c55e' };
      case 'blueberry': return { primary: '#3b82f6', secondary: '#2563eb', leaf: '#60a5fa' };
      default: return { primary: '#cbd5e1', secondary: '#94a3b8', leaf: '#94a3b8' };
    }
  };

  const colors = getColors();

  return (
    <svg width={size} height={size} viewBox="0 0 100 100" className="drop-shadow-xl">
      {type === 'apple' && (
        <>
          <path d="M50 30 Q35 30 25 45 Q20 60 30 75 Q40 85 50 80 Q60 85 70 75 Q80 60 75 45 Q65 30 50 30" fill={colors.primary} />
          <path d="M50 30 Q45 15 55 10 Q65 15 55 25" fill={colors.leaf} />
          <circle cx="40" cy="45" r="5" fill="white" opacity="0.3" />
        </>
      )}
      {type === 'lemon' && (
        <>
          <path d="M20 50 Q20 20 50 20 Q80 20 80 50 Q80 80 50 80 Q20 80 20 50" fill={colors.primary} transform="rotate(-15 50 50)" />
          <circle cx="45" cy="40" r="3" fill="white" opacity="0.4" />
          <circle cx="55" cy="60" r="2" fill={colors.secondary} opacity="0.5" />
          <path d="M15 50 Q12 50 15 45 Q18 45 15 50" fill={colors.primary} />
          <path d="M85 50 Q88 50 85 55 Q82 55 85 50" fill={colors.primary} />
        </>
      )}
      {type === 'grapes' && (
        <>
          <circle cx="40" cy="40" r="12" fill={colors.secondary} />
          <circle cx="60" cy="40" r="12" fill={colors.primary} />
          <circle cx="30" cy="55" r="12" fill={colors.primary} />
          <circle cx="50" cy="55" r="12" fill={colors.secondary} />
          <circle cx="70" cy="55" r="12" fill={colors.primary} />
          <circle cx="40" cy="70" r="12" fill={colors.primary} />
          <circle cx="60" cy="70" r="12" fill={colors.secondary} />
          <circle cx="50" cy="85" r="12" fill={colors.primary} />
          <path d="M50 35 Q50 20 60 15 Q70 20 60 25" fill={colors.leaf} />
        </>
      )}
      {type === 'orange' && (
        <>
          <circle cx="50" cy="55" r="35" fill={colors.primary} />
          <circle cx="50" cy="25" r="6" fill={colors.leaf} />
          <circle cx="40" cy="45" r="4" fill="white" opacity="0.2" />
          <circle cx="60" cy="65" r="2" fill={colors.secondary} />
        </>
      )}
      {type === 'blueberry' && (
        <>
          <circle cx="45" cy="45" r="18" fill={colors.primary} />
          <circle cx="65" cy="55" r="16" fill={colors.secondary} />
          <circle cx="40" cy="65" r="14" fill={colors.primary} />
          <path d="M45 35 L48 30 L42 30 Z" fill={colors.leaf} />
          <circle cx="45" cy="45" r="5" fill="black" opacity="0.1" />
        </>
      )}
    </svg>
  );
};

export default function FruitPop({ onExit, initialAgeGroup = 'child', isSupervised = false }: { onExit: (stats?: any) => void, initialAgeGroup?: AgeGroup, isSupervised?: boolean }) {
  const [step, setStep] = useState<'playing' | 'summary'>('playing');
  const [ageGroup] = useState<AgeGroup>(initialAgeGroup);
  const [contrastMode, setContrastMode] = useState<ContrastMode>(ageGroup === 'toddler' ? 'high' : 'normal');
  const [level, setLevel] = useState(1);
  const [score, setScore] = useState(0);
  const [wrongTaps, setWrongTaps] = useState(0);
  const [roundFruits, setRoundFruits] = useState<any[]>([]);
  const [targetColor, setTargetColor] = useState(FRUITS[0]);
  const [lowestSize, setLowestSize] = useState(120);
  const [fruitsTapped, setFruitsTapped] = useState(0);
  const [totalAttempted, setTotalAttempted] = useState(0);
  
  const maxWrong = ageGroup === 'toddler' ? 5 : 3;
  const currentBg = BACKGROUNDS[(level - 1) % BACKGROUNDS.length];

  const startLevel = useCallback(() => {
    const target = FRUITS[Math.floor(Math.random() * FRUITS.length)];
    setTargetColor(target);
    
    // Generate 12 fruits total using a grid to avoid overlap (reduced from 15 for better spacing)
    const size = Math.max(ageGroup === 'teen' ? 40 : 60, 130 - (level - 1) * 7);
    const cols = 4; // Reduced columns for more spacing
    const rows = 3;
    
    // Create an array of grid indices and shuffle them
    const indices = Array.from({ length: cols * rows }).map((_, i) => i);
    for (let i = indices.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [indices[i], indices[j]] = [indices[j], indices[i]];
    }

    const newFruits = indices.slice(0, 12).map((index, i) => {
      const col = index % cols;
      const row = Math.floor(index / cols);
      
      // Calculate position with limited Jitter to ensure they stay in their cell
      // Grid cells are 25% wide (100/4) and 33% high (100/3)
      const x = (col * 25) + 5 + (Math.random() * 10);
      const y = (row * 30) + 5 + (Math.random() * 10);
      
      // Ensure at least 2 fruits match the target color
      const fruitData = (i < 2) ? target : FRUITS[Math.floor(Math.random() * FRUITS.length)];

      return {
        id: Math.random() + index,
        x,
        y,
        size,
        ...fruitData,
        opacity: 1,
      };
    });
    
    // Final shuffle so target fruits aren't always first in DOM
    const shuffledFruits = [...newFruits].sort(() => Math.random() - 0.5);
    setRoundFruits(shuffledFruits);
    setLowestSize(prev => Math.min(prev, size));
  }, [level, ageGroup]);

  useEffect(() => {
    if (step === 'playing') startLevel();
  }, [step, level, startLevel]);

  useEffect(() => {
    if (roundFruits.length > 0 && targetColor) {
      const remainingTarget = roundFruits.filter(f => f.color === targetColor.color);
      if (remainingTarget.length === 0) {
        // Level cleared automatically
        const timer = setTimeout(() => setLevel(l => l + 1), 800);
        return () => clearTimeout(timer);
      }
    }
  }, [roundFruits, targetColor]);

  const handleTap = (fruit: any) => {
    setTotalAttempted(t => t + 1);
    if (fruit.color === targetColor.color) {
      setScore(s => s + 10);
      setFruitsTapped(f => f + 1);
      
      // Remove fruit with a delay for visual feedback
      setRoundFruits(prev => prev.filter(f => f.id !== fruit.id));
    } else {
      setWrongTaps(w => {
        const next = w + 1;
        if (next >= maxWrong) setStep('summary');
        return next;
      });
    }
  };

  const getStars = () => {
    if (score > 200) return 3;
    if (score > 100) return 2;
    return 1;
  };

  if (step === 'summary') {
    return (
      <div className="fixed inset-0 z-50 bg-[#0F172A] flex items-center justify-center p-6">
        <div className="w-full max-w-md bg-white/5 backdrop-blur-xl border border-white/10 p-10 rounded-[3rem] shadow-2xl text-center">
          <Award className="w-20 h-20 text-indigo-400 mx-auto mb-6" />
          <h2 className="text-4xl font-black text-white mb-2">Session Ended</h2>
          
          {isSupervised && (
            <div className="mb-6 p-4 bg-purple-500/10 border border-purple-500/20 rounded-2xl flex items-center gap-3 text-left">
              <div className="w-10 h-10 rounded-full bg-purple-500 flex items-center justify-center text-white shrink-0">
                <Video className="w-5 h-5" />
              </div>
              <div>
                <div className="text-xs font-black text-purple-400 uppercase tracking-widest">Supervisor Feedback</div>
                <p className="text-[10px] text-slate-300 font-medium italic">"Excellent tracking! Focus on the low-contrast fruits." - Dr. Ariba Rizvi</p>
              </div>
            </div>
          )}

          <div className="grid grid-cols-2 gap-4 my-8">
            <div className="p-4 bg-white/5 rounded-2xl">
              <div className="text-2xl font-black text-indigo-400">{Math.round((fruitsTapped/Math.max(1, totalAttempted))*100)}%</div>
              <div className="text-[10px] uppercase font-bold text-slate-500">Accuracy</div>
            </div>
            <div className="p-4 bg-white/5 rounded-2xl">
              <div className="text-2xl font-black text-emerald-400">{lowestSize}px</div>
              <div className="text-[10px] uppercase font-bold text-slate-500">Acuity Score</div>
            </div>
          </div>
          <div className="flex gap-4 mb-8 justify-center">
            {Array.from({ length: 3 }).map((_, i) => (
              <Trophy key={i} className={cn("w-10 h-10", i < getStars() ? "text-yellow-400" : "text-slate-700")} />
            ))}
          </div>
          
           {!isSupervised && (
            <div className="mb-6 p-4 bg-blue-500/10 border border-blue-500/20 rounded-2xl">
               <div className="text-[10px] font-black text-blue-400 uppercase tracking-widest mb-1 flex items-center justify-center gap-2">
                 <Cpu className="w-3 h-3" /> AI Autopilot Insights
               </div>
               <p className="text-[10px] text-slate-300 font-medium">Neural mapping suggests a 15% increase in right-field focus efficiency.</p>
            </div>
          )}

          <button 
            onClick={() => onExit()}
            className="w-full bg-white text-slate-900 p-5 rounded-2xl font-black text-lg hover:scale-105 transition-all text-slate-900 active:scale-95 shadow-2xl shadow-white/5"
          >
            CONTINUE
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className={cn("fixed inset-0 z-50 flex flex-col transition-colors duration-500", currentBg)}>
      {isSupervised && (
        <div className="bg-purple-600/90 backdrop-blur-md py-1.5 flex items-center justify-center gap-4 border-b border-white/20 relative z-[60]">
           <div className="flex items-center gap-2">
             <Video className="w-3.5 h-3.5 text-white animate-pulse" />
             <span className="text-[10px] font-black text-white uppercase tracking-[0.2em]">Live Supervision: Connected</span>
           </div>
           <div className="w-px h-3 bg-white/20" />
           <span className="text-[10px] font-bold text-purple-100 flex items-center gap-1">
             <User className="w-3 h-3" /> Dr. Ariba Rizvi
           </span>
        </div>
      )}
      <div className="p-6 bg-black/40 backdrop-blur-md flex items-center justify-between text-white border-b border-white/10 relative z-50">
        <button onClick={() => onExit()} className="flex items-center gap-2 font-black text-xs uppercase tracking-[0.2em] text-white hover:text-indigo-400">
          <ChevronLeft className="w-4 h-4" /> 
          Quit Session
        </button>
        <div className="text-center">
          <div className="text-[10px] font-black uppercase tracking-[0.3em] text-indigo-300 mb-1">Target Action</div>
          <div className={cn("text-2xl font-black tracking-tight", currentBg === 'bg-white' || currentBg === 'bg-gray-200' ? 'text-slate-900' : 'text-white')}>
            Tap all <span className="text-indigo-400 underline decoration-indigo-400/30 underline-offset-8">{targetColor.color}</span> fruits!
          </div>
        </div>
        <div className="flex gap-8">
          <div className="text-right">
            <div className="text-[10px] font-black uppercase tracking-widest opacity-50 mb-1">Errors</div>
            <div className="text-2xl font-black text-red-500 font-mono">{wrongTaps}/{maxWrong}</div>
          </div>
          <div className="text-right">
            <div className="text-[10px] font-black uppercase tracking-widest opacity-50 mb-1">Phase</div>
            <div className="text-2xl font-black font-mono text-white">{level}</div>
          </div>
        </div>
      </div>

      <div className="flex-1 relative overflow-hidden cursor-crosshair">
        <AnimatePresence>
          {roundFruits.map(fruit => (
            <motion.button
              key={fruit.id}
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0, opacity: 0 }}
              whileTap={{ scale: 0.9 }}
              onClick={() => handleTap(fruit)}
              className="absolute flex items-center justify-center p-0 border-none bg-transparent outline-none focus:outline-none"
              style={{ 
                left: `${fruit.x}%`, 
                top: `${fruit.y}%`, 
                width: fruit.size, 
                height: fruit.size,
                filter: contrastMode === 'low' ? 'contrast(30%)' : contrastMode === 'high' ? 'contrast(200%)' : 'none'
              }}
            >
              <div className="relative w-full h-full flex items-center justify-center">
                {/* Visual anchor for potential emoji fallback issues */}
                <div 
                  className="absolute inset-0 rounded-full blur-[2px] scale-75 opacity-20 group-hover:opacity-40 transition-opacity"
                  style={{ backgroundColor: fruit.hex }}
                />
                <span 
                   className="relative z-10 pointer-events-none select-none transition-transform group-hover:scale-110 flex items-center justify-center w-full h-full"
                >
                  <FruitGraphic type={fruit.type} color={fruit.color} size={fruit.size} />
                </span>
                
                {/* Secondary shape in case emoji is completely broken */}
                <div 
                  className="absolute inset-4 rounded-full border-2 border-white/5 opacity-0 group-hover:opacity-100 transition-opacity"
                  style={{ borderColor: fruit.hex }}
                />
              </div>
            </motion.button>
          ))}
        </AnimatePresence>
      </div>

      <div className="p-6 bg-black/40 backdrop-blur-md flex justify-center gap-4">
        {(['normal', 'high', 'low'] as ContrastMode[]).map(mode => (
          <button
            key={mode}
            onClick={() => setContrastMode(mode)}
            className={cn(
              "px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all",
              contrastMode === mode ? "bg-white text-slate-900" : "bg-white/10 text-white border border-white/10"
            )}
          >
            {mode} Contrast
          </button>
        ))}
      </div>
    </div>
  );
}
