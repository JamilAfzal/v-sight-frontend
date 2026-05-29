import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useAuth } from '../context/AuthContext';
import { Lock, Mail, User, Phone, Calendar, ArrowRight, HelpCircle, CreditCard, CheckCircle } from 'lucide-react';
import { cn } from '../lib/utils';
import { Patient, Plan } from '../types';

export const AuthPortal: React.FC<{ onBack: () => void }> = ({ onBack }) => {
  const { login, isFirstLogin, completeFirstLogin, addPatient, patients } = useAuth();
  const [view, setView] = useState<'login' | 'signup' | 'payment' | 'success'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  
  const [signUpData, setSignUpData] = useState({ 
    name: '', 
    email: '', 
    password: '',
    phone: '', 
    age: '', 
    plan: 'trial' as Plan 
  });
  const [createdMR, setCreatedMR] = useState('');

  const generateMRNumber = () => {
    const year = new Date().getFullYear();
    const count = patients.length + 1;
    const padded = String(count).padStart(5, '0');
    return `VSG-${year}-${padded}`;
  };
  
  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    const success = await login(email, password);
    if (!success) setError('Invalid credentials');
  };

  const handleSignUp = (e: React.FormEvent) => {
    e.preventDefault();
    if (signUpData.password.length < 8) {
      setError('Password must be at least 8 characters');
      return;
    }
    setError('');
    setView('payment');
  };

  const handlePayment = (e: React.FormEvent) => {
    e.preventDefault();
    
    const mr = generateMRNumber();
    setCreatedMR(mr);

    const newPatient: Patient = {
      id: Math.random().toString(36).substr(2, 9),
      mrNumber: mr,
      name: signUpData.name,
      email: signUpData.email,
      password: signUpData.password,
      plan: signUpData.plan,
      planExpiry: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
      age: parseInt(signUpData.age) || 0,
      phone: signUpData.phone,
      joinDate: new Date().toISOString(),
      sessions: [],
      appointments: [],
      vaHistory: [],
      isOnline: true,
      lastSeen: new Date().toISOString(),
      isActive: true,
      wallet: 0
    };

    addPatient(newPatient);
    setView('success');
    
    // Auto login after 2 seconds
    setTimeout(() => {
      login(newPatient.email, signUpData.password);
    }, 2000);
  };

  if (isFirstLogin) {
    return (
      <div className="min-h-screen bg-[#0F172A] flex items-center justify-center p-6 text-white text-center">
        <motion.div 
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="max-w-md w-full bg-[#1E293B] p-10 rounded-[3rem] border border-white/5 shadow-2xl"
        >
          <div className="w-16 h-16 bg-amber-500/10 text-amber-500 rounded-2xl flex items-center justify-center mx-auto mb-6">
            <Lock className="w-8 h-8" />
          </div>
          <h2 className="text-3xl font-black mb-2 tracking-tight">Set New Password</h2>
          <p className="text-slate-400 mb-8 font-medium">This is your first login. For security, please update your temporary password.</p>
          <form onSubmit={(e) => {
            e.preventDefault();
            const pass = (e.currentTarget.elements.namedItem('new_password') as HTMLInputElement).value;
            completeFirstLogin(pass);
          }} className="space-y-6">
            <input 
              name="new_password"
              type="password" 
              required
              placeholder="New Password"
              className="w-full p-4 bg-white/5 border border-white/10 rounded-2xl focus:ring-2 focus:ring-indigo-500 outline-none transition-all placeholder-slate-600 font-bold"
            />
            <button className="w-full bg-white text-slate-900 p-4 rounded-2xl font-black text-sm uppercase tracking-widest hover:scale-105 active:scale-95 transition-all">
              Update & Portal Access
            </button>
          </form>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0F172A] flex items-center justify-center p-6">
      <AnimatePresence mode="wait">
        {view === 'login' ? (
          <motion.div 
            key="login"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="w-full max-w-md bg-[#1E293B] p-10 rounded-[3rem] border border-white/5 shadow-2xl relative"
          >
            <button 
              onClick={onBack}
              className="absolute top-8 left-8 p-2 hover:bg-white/5 rounded-xl text-slate-400 transition-colors"
            >
              <ArrowRight className="w-5 h-5 rotate-180" />
            </button>
            <div className="text-center mb-10">
              <div className="w-14 h-14 bg-indigo-500/10 text-indigo-400 rounded-2xl flex items-center justify-center mx-auto mb-6 font-black text-2xl border border-indigo-500/20">V</div>
              <h2 className="text-4xl font-black text-white mb-2 tracking-tight">Portal Entry</h2>
              <p className="text-slate-400 font-medium italic">Single sign-on for all V Sight roles</p>
            </div>

            {error && (
              <div className="mb-6 p-4 bg-red-500/10 border border-red-500/20 text-red-500 text-sm rounded-2xl font-bold">
                {error}
              </div>
            )}

            <form onSubmit={handleLogin} className="space-y-6">
              <div className="relative">
                <Mail className="absolute left-4 top-4 w-5 h-5 text-slate-500" />
                <input 
                  type="email" 
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Email Address"
                  className="w-full p-4 pl-12 bg-white/5 border border-white/10 rounded-2xl focus:ring-2 focus:ring-indigo-500 outline-none transition-all text-white placeholder-slate-600 font-bold"
                />
              </div>
              <div className="relative">
                <Lock className="absolute left-4 top-4 w-5 h-5 text-slate-500" />
                <input 
                  type="password" 
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Password"
                  className="w-full p-4 pl-12 bg-white/5 border border-white/10 rounded-2xl focus:ring-2 focus:ring-indigo-500 outline-none transition-all text-white placeholder-slate-600 font-bold"
                />
              </div>
              <button className="w-full primary-btn  text-white p-4 rounded-2xl font-black text-lg transition-all shadow-xl  active:scale-95">
                Login
              </button>
            </form>

            <div className="mt-8 text-center space-y-4">
              <p className="text-sm text-slate-500 font-bold uppercase tracking-widest">or</p>
              <button 
                onClick={() => setView('signup')}
                className="text-indigo-400 font-black hover:underline tracking-tight"
              >
                Create Patient Account
              </button>
            </div>
          </motion.div>
        ) : view === 'signup' ? (
          <motion.div 
            key="signup"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="w-full max-w-md bg-[#1E293B] p-10 rounded-[3rem] border border-white/5 shadow-2xl relative"
          >
            <button 
              onClick={() => setView('login')}
              className="absolute top-8 left-8 p-2 hover:bg-white/5 rounded-xl text-slate-400 transition-colors"
            >
              <ArrowRight className="w-5 h-5 rotate-180" />
            </button>
            <h2 className="text-3xl font-black text-white mb-2 tracking-tight transition-all text-center">Patient Registration</h2>
            <p className="text-slate-400 mb-8 font-medium">Join the digital vision therapy revolution.</p>
            <form onSubmit={handleSignUp} className="space-y-6">
               <div className="relative">
                <User className="absolute left-4 top-4 w-5 h-5 text-slate-500" />
                <input 
                  placeholder="Full Name"
                  value={signUpData.name}
                  onChange={(e) => setSignUpData({...signUpData, name: e.target.value})}
                  className="w-full p-4 pl-12 bg-white/5 border border-white/10 rounded-2xl outline-none text-white font-bold"
                  required
                />
              </div>
              <div className="relative">
                <Mail className="absolute left-4 top-4 w-5 h-5 text-slate-500" />
                <input 
                  type="email"
                  placeholder="Email"
                  value={signUpData.email}
                  onChange={(e) => setSignUpData({...signUpData, email: e.target.value})}
                  className="w-full p-4 pl-12 bg-white/5 border border-white/10 rounded-2xl outline-none text-white font-bold"
                  required
                />
              </div>
              <div className="relative">
                <Phone className="absolute left-4 top-4 w-5 h-5 text-slate-500" />
                <input 
                  placeholder="Phone"
                  value={signUpData.phone}
                  onChange={(e) => setSignUpData({...signUpData, phone: e.target.value})}
                  className="w-full p-4 pl-12 bg-white/5 border border-white/10 rounded-2xl outline-none text-white font-bold"
                  required
                />
              </div>
              <div className="relative">
                <Calendar className="absolute left-4 top-4 w-5 h-5 text-slate-500" />
                <input 
                  type="number"
                  placeholder="Age"
                  value={signUpData.age}
                  onChange={(e) => setSignUpData({...signUpData, age: e.target.value})}
                  className="w-full p-4 pl-12 bg-white/5 border border-white/10 rounded-2xl outline-none text-white font-bold"
                  required
                />
              </div>
              
              <div className="relative">
                <Lock className="absolute left-4 top-4 w-5 h-5 text-slate-500" />
                <input 
                  type="password"
                  placeholder="Password (min 8 chars)"
                  value={signUpData.password}
                  onChange={(e) => setSignUpData({...signUpData, password: e.target.value})}
                  className="w-full p-4 pl-12 bg-white/5 border border-white/10 rounded-2xl outline-none text-white font-bold"
                  required
                />
              </div>
              <div className="relative text-xs text-slate-500 px-2">
                Passwords are required for all accounts to ensure data security.
              </div>
              <div className="grid grid-cols-3 gap-3">
                {(['trial', 'autopilot', 'hybrid'] as Plan[]).map(p => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => setSignUpData({...signUpData, plan: p})}
                    className={cn(
                      "p-3 rounded-xl border text-[10px] font-black uppercase tracking-widest transition-all",
                      signUpData.plan === p ? "bg-indigo-500 border-indigo-400 text-white" : "bg-white/5 border-white/10 text-slate-500 hover:bg-white/10"
                    )}
                  >
                    {p}
                  </button>
                ))}
              </div>

              <button className="w-full bg-white text-slate-900 p-4 rounded-2xl font-black text-sm uppercase tracking-widest hover:scale-105 active:scale-95 transition-all">
                Proceed to Payment
              </button>
              <button 
                type="button"
                onClick={() => setView('login')}
                className="w-full text-slate-500 font-bold text-xs"
              >
                Back to Login
              </button>
            </form>
          </motion.div>
        ) : view === 'payment' ? (
          <motion.div 
            key="payment"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="w-full max-w-md bg-[#1E293B] p-10 rounded-[3rem] border border-white/5 shadow-2xl"
          >
            <div className="flex items-center gap-4 mb-6">
              <button 
                onClick={() => setView('signup')}
                className="p-2 hover:bg-white/5 rounded-xl text-slate-400 transition-colors"
                title="Back to Registration"
              >
                <ArrowRight className="w-5 h-5 rotate-180" />
              </button>
              <div className="p-3 bg-emerald-500/10 text-emerald-400 rounded-2xl">
                 <CreditCard className="w-6 h-6" />
              </div>
              <h2 className="text-2xl font-black text-white tracking-tight">Checkout</h2>
            </div>
            
            <div className="mb-8 p-4 bg-white/5 rounded-2xl border border-white/10">
               <div className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">Selected Plan</div>
               <div className="flex justify-between items-center">
                  <div className="text-lg font-black text-white uppercase">{signUpData.plan}</div>
                  <div className="text-indigo-400 font-black">
                    {signUpData.plan === 'trial' ? 'PKR 100' : signUpData.plan === 'autopilot' ? 'PKR 15,000' : 'PKR 30,000'}
                  </div>
               </div>
            </div>

            <form onSubmit={handlePayment} className="space-y-4">
               <div>
                  <input placeholder="Card Number" className="w-full p-4 bg-white/5 border border-white/10 rounded-2xl outline-none text-white font-bold" required />
               </div>
               <div className="grid grid-cols-2 gap-4">
                  <input placeholder="MM/YY" className="w-full p-4 bg-white/5 border border-white/10 rounded-2xl outline-none text-white font-bold" required />
                  <input placeholder="CVC" className="w-full p-4 bg-white/5 border border-white/10 rounded-2xl outline-none text-white font-bold" required />
               </div>
               <button className="w-full bg-emerald-500 text-white p-5 rounded-2xl font-black text-lg hover:scale-105 active:scale-95 transition-all shadow-xl shadow-emerald-500/20 mt-4">
                 Pay Now
               </button>
               <button 
                type="button"
                onClick={() => setView('signup')}
                className="w-full text-slate-500 font-bold text-xs mt-2"
              >
                Cancel
              </button>
            </form>
          </motion.div>
        ) : (
          <motion.div 
            key="success"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="w-full max-w-md bg-[#1E293B] p-10 rounded-[3rem] border border-white/5 shadow-2xl text-center"
          >
             <CheckCircle className="w-20 h-20 text-emerald-400 mx-auto mb-6" />
             <h2 className="text-3xl font-black text-white mb-2 tracking-tight">Payment Successful</h2>
             <p className="text-slate-400 font-medium mb-8">Welcome to V Sight. Your account has been provisioned.</p>
             <div className="p-6 bg-white/5 rounded-2xl border border-white/10 text-left mb-8">
                <div className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">Your MR Number</div>
                <div className="text-2xl font-black text-indigo-400 font-mono">{createdMR}</div>
             </div>
             <div className="text-slate-500 text-xs font-bold animate-pulse mb-6">Redirecting to Dashboard...</div>
             {error && (
               <div className="mb-4 p-3 bg-red-500/10 border border-red-500/20 text-red-500 text-[10px] rounded-xl font-bold uppercase">
                 {error}
               </div>
             )}
             <div className="space-y-4">
                <button 
                  onClick={async () => {
                    const success = await login(signUpData.email, signUpData.password);
                    if (!success) setError('One-tap login failed. Please go back to login screen.');
                  }}
                  className="w-full bg-indigo-500 text-white p-4 rounded-2xl font-black text-sm uppercase tracking-widest hover:scale-105 transition-all shadow-xl shadow-indigo-500/20"
                >
                    Enter Dashboard Now
                </button>
                <div className="text-[10px] text-slate-600 font-bold uppercase tracking-widest">
                  If redirect fails, click the button above
                </div>
             </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
