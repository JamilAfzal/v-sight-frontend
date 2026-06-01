/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ChevronLeft, HelpCircle } from 'lucide-react';
import { cn } from '../../lib/utils';

type VAScale = 'snellen' | 'logmar';

interface SetupConfig {
  age: number;
  vaScale: VAScale;
  va: string;
}

interface SetupProps {
  onComplete: (config: SetupConfig) => void;
  onBack: () => void;
}

const Setup: React.FC<SetupProps> = ({ onComplete, onBack }) => {
  const [age, setAge] = useState(25);
  const [vaScale, setVaScale] = useState<VAScale>('snellen');
  const [va, setVa] = useState('6/60');
  const [showInfo, setShowInfo] = useState(false);

  const vaOptions =
    vaScale === 'snellen'
      ? ['6/60', '6/36', '6/24', '6/18', '6/12', '6/9', '6/6']
      : ['1.0', '0.8', '0.6', '0.5', '0.3', '0.2', '0.0'];

  return (
    <div className="pt-32 min-h-screen flex items-center justify-center px-6 central-bg-color">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="glass-card w-full max-w-xl p-10 relative"
      >
        <button
          onClick={onBack}
          className="absolute top-8 left-8 p-2 hover:bg-white/5 rounded-xl text-slate-400 transition-colors"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>

        <div className="mb-10 text-center relative">
          <h2 className="text-3xl font-black text-white mb-2 tracking-tight">
            Clinical Initialization
          </h2>
          <p className="text-slate-400 font-medium italic">V Sight precision calibration</p>
          <button
            onClick={() => setShowInfo(!showInfo)}
            className="absolute top-0 right-0 p-2 text-indigo-400 hover:bg-white/5 rounded-full transition-colors"
          >
            <HelpCircle className="w-5 h-5" />
          </button>

          <AnimatePresence>
            {showInfo && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="absolute top-12 right-0 left-0 z-10 bg-slate-800 border border-white/10 p-4 rounded-2xl text-left text-xs text-slate-300 leading-relaxed shadow-2xl"
              >
                <div className="font-bold text-white mb-2">VA Scales Guide</div>
                <p className="mb-2">
                  <strong>Snellen:</strong> Traditional scale (e.g. 6/6 is 20/20).
                </p>
                <p>
                  <strong>LogMAR:</strong> Logarithm of the Minimum Angle of Resolution.
                </p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <div className="space-y-10">
          <div className="flex gap-4 p-1 bg-white/5 rounded-2xl border border-white/10">
            {(['snellen', 'logmar'] as VAScale[]).map((scale) => (
              <button
                key={scale}
                onClick={() => setVaScale(scale)}
                className={cn(
                  'flex-1 py-3 rounded-xl font-bold text-xs uppercase tracking-widest transition-all',
                  vaScale === scale
                    ? 'bg-white text-slate-900 shadow-xl'
                    : 'text-slate-400 hover:text-white'
                )}
              >
                {scale}
              </button>
            ))}
          </div>

          <div>
            <div className="flex justify-between items-center mb-6">
              <label className="text-sm font-black uppercase tracking-widest text-slate-400">
                Patient Age
              </label>
              <span className="bg-indigo-500/20 text-indigo-400 px-4 py-1 rounded-full font-black text-sm border border-indigo-500/20">
                {age} Years
              </span>
            </div>
            <input
              type="range"
              min="3"
              max="90"
              value={age}
              onChange={(e) => setAge(parseInt(e.target.value))}
              className="w-full h-2 bg-white/10 rounded-full appearance-none cursor-pointer accent-indigo-500"
            />
            <div className="flex justify-between mt-3 text-[10px] font-bold text-slate-600 uppercase tracking-widest">
              <span>Model A (Pediatric)</span>
              <span>Model C (Professional)</span>
            </div>
          </div>

          <div>
            <label className="block text-sm font-black uppercase tracking-widest text-slate-400 mb-6">
              Baseline Visual Acuity
            </label>
            <div className="grid grid-cols-4 gap-4">
              {vaOptions.map((val) => (
                <button
                  key={val}
                  onClick={() => setVa(val)}
                  className={cn(
                    'p-4 rounded-2xl font-black transition-all border-2 text-sm',
                    va === val
                      ? 'bg-white text-slate-900 border-white shadow-lg'
                      : 'bg-white/5 text-slate-400 border-white/10 hover:border-white/30'
                  )}
                >
                  {val}
                </button>
              ))}
            </div>
          </div>

          <button
            onClick={() => onComplete({ age, vaScale, va })}
            className="w-full bg-gradient-to-r from-indigo-600 to-purple-600 text-white p-5 rounded-2xl font-black text-lg hover:from-indigo-500 hover:to-purple-500 transition-all shadow-xl shadow-indigo-500/20 active:scale-95"
          >
            INITIALIZE PLATFORM
          </button>
        </div>
      </motion.div>
    </div>
  );
};

export default Setup;
