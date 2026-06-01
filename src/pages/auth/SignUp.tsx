/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { motion } from 'motion/react';
import { ChevronLeft } from 'lucide-react';

interface SignUpProps {
  onNext: (data: { name: string; email: string }) => void;
  onBack: () => void;
}

const SignUp: React.FC<SignUpProps> = ({ onNext, onBack }) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleProceed = () => {
    if (name.length < 2) return setError('Please enter your full name');
    if (!email.includes('@')) return setError('Invalid email address');
    if (password.length < 8) return setError('Password must be at least 8 characters');
    onNext({ name, email });
  };

  return (
    <div className="pt-32 min-h-screen flex items-center justify-center px-6 central-bg-color">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass-card w-full max-w-md p-10 relative"
      >
        <button
          onClick={onBack}
          className="absolute top-8 left-8 p-2 hover:bg-white/5 rounded-xl text-slate-400 transition-colors"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>

        <div className="text-center mb-10">
          <h2 className="auth-title">Create Account</h2>
          <p className="auth-subtitle">Start your personalized therapy journey today</p>
        </div>

        {error && (
          <div className="mb-6 p-4 bg-red-500/10 border border-red-500/20 text-red-500 text-sm rounded-2xl font-bold">
            {error}
          </div>
        )}

        <div className="space-y-6">
          <div>
            <label className="block text-xs font-black text-slate-400 uppercase tracking-widest mb-3">
              Full Name
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="auth-input"
              placeholder="John Doe"
            />
          </div>
          <div>
            <label className="block text-xs font-black text-slate-400 uppercase tracking-widest mb-3">
              Email Address
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="auth-input"
              placeholder="name@example.com"
            />
          </div>
          <div>
            <label className="block text-xs font-black text-slate-400 uppercase tracking-widest mb-3">
              Password
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="auth-input"
              placeholder="••••••••"
            />
          </div>
          <button
            onClick={handleProceed}
            className="classic-btn w-full text-white p-4 rounded-2xl font-black text-lg shadow-xl active:scale-95"
          >
            Continue
          </button>
        </div>

        <p className="mt-8 text-center text-sm text-slate-400">
          Already have an account?{' '}
          <button className="font-bold hover:underline">Sign In</button>
        </p>
      </motion.div>
    </div>
  );
};

export default SignUp;
