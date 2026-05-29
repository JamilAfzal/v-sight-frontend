/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Layout, Gamepad2, LineChart, Settings, History, Target, Eye, 
  User, Brain, Search, Bell, Menu, X, ArrowRight, Play, 
  CheckCircle2, ChevronRight, Award, LogOut, ChevronLeft, HelpCircle
} from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { GAMES, MOCK_HISTORY, TEAM, COLORS, SERVICES, WHY_CHOOSE_US, CONTACT_CHANNELS, SNELLEN_TO_LOGMAR, CLINICAL_LEVELS, MOCK_CLINICAL_DATA } from './constants';
import { cn } from './lib/utils';
import { useAuth } from './context/AuthContext';
import { PortalLayout } from './components/PortalLayout';
import { AuthPortal } from './portals/AuthPortal';
import { PatientPortal } from './portals/PatientPortal';
import { DoctorPortal } from './portals/DoctorPortal';
import { AdminPortal } from './portals/AdminPortal';
import { FinancePortal } from './portals/FinancePortal';
import { CEOPortal } from './portals/CEOPortal';
import { Role } from './types';

// --- Types ---
type Screen = 'landing' | 'signup' | 'setup' | 'dashboard' | 'games' | 'game-play' | 'fruit-pop' | 'find-the-ghost' | 'shape-palace' | 'vision-sudoku' | 'maze-navigator' | 'analytics' | 'settings' | 'clinical-dashboard';
type AgeGroup = 'toddler' | 'child' | 'teen';
type VAScale = 'snellen' | 'logmar';

interface UserProfile {
  name: string;
  email: string;
  age: number;
  vaScale: VAScale;
  initialVa: string;
  currentVa: string;
  currentLevel: number;
  lastLevelUpdate: string; // ISO Date
  isLocked: boolean;
  accuracyTrend: number[];
  assignedTier: 'autopilot' | 'hybrid' | 'professional';
}

// --- Sub-Components ---

const scrollToSection = (id: string) => {
  const element = document.getElementById(id);
  if (element) {
    element.scrollIntoView({ behavior: 'smooth' });
  }
};

const Navbar = () => {
  const { role, logout, user } = useAuth();
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const handleNav = (id: string) => {
    setIsMenuOpen(false);
    scrollToSection(id);
  };

  const navItems = [
    { label: 'Home', id: 'home' },
    { label: 'Services', id: 'services' },
    { label: 'About Us', id: 'about' },
    { label: 'Contact', id: 'contact' },
  ];

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-[#0F172A]/80 backdrop-blur-xl border-b border-white/10 px-6 py-4">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        <div className="flex items-center gap-3 cursor-pointer group" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>
          <div className="w-10 h-10 bg-gradient-to-tr from-indigo-500 to-purple-500 rounded-xl flex items-center justify-center text-white font-bold text-xl shadow-lg shadow-indigo-500/20 group-hover:scale-110 transition-transform duration-300">V</div>
          <span className="text-2xl font-bold tracking-tight text-white">V <span className="text-indigo-400">Sight</span></span>
        </div>
        
        {/* Desktop Nav */}
        <div className="hidden md:flex items-center gap-8">
          {navItems.map((item) => (
            <button 
              key={item.label} 
              onClick={() => handleNav(item.id)}
              className="text-xs font-bold text-slate-400 hover:text-white transition-all duration-300 uppercase tracking-widest hover:scale-105 active:scale-95"
            >
              {item.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-4">
          {role !== 'public' ? (
            <div className="flex items-center gap-3">
              <button 
                onClick={logout}
                className="text-xs font-bold text-red-400 hover:text-red-300 transition-all uppercase tracking-widest"
              >
                Logout
              </button>
            </div>
          ) : (
            <button 
              onClick={() => window.dispatchEvent(new CustomEvent('nav-auth'))}
              className="bg-white text-slate-900 px-6 py-2 rounded-full font-bold text-sm hover:scale-105 transition-all shadow-xl shadow-white/10 active:scale-95"
            >
              Sign In
            </button>
          )}
          
          <button 
            className="md:hidden p-2 text-white"
            onClick={() => setIsMenuOpen(!isMenuOpen)}
          >
            {isMenuOpen ? <X /> : <Menu />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {isMenuOpen && (
          <motion.div 
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden mt-4 pb-4 border-t border-white/5"
          >
            <div className="flex flex-col gap-4 py-4">
              {navItems.map((item) => (
                <button 
                  key={item.label} 
                  onClick={() => handleNav(item.id)}
                  className="text-left py-2 font-bold text-slate-400 hover:text-white transition-colors"
                >
                  {item.label}
                </button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
};

// --- Content Components ---

const LandingPage = ({ onStart }: { onStart: () => void }) => (
  <div className="pt-24 min-h-screen">
    {/* Hero Section */}
    <section id="home" className="max-w-7xl mx-auto px-6 grid md:grid-cols-2 gap-12 items-center min-h-[85vh]">
      <motion.div 
        initial={{ opacity: 0, x: -50 }}
        whileInView={{ opacity: 1, x: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.8 }}
      >
        <div className="inline-block px-4 py-1.5 mb-6 text-xs font-black tracking-widest text-indigo-400 uppercase bg-indigo-500/10 backdrop-blur-md border border-indigo-500/20 rounded-full">
          AI-Powered Vision Therapy
        </div>
        <h1 className="text-6xl md:text-7xl font-black text-white leading-tight mb-6 tracking-tighter">
          Personalized Vision Therapy <br />
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-purple-400">That Works.</span>
        </h1>
        <p className="text-lg text-slate-400 leading-relaxed mb-10 max-w-lg font-medium">
          Engaging exercises tailored to your needs for better vision and eye coordination. Start your journey towards clearer vision today.
        </p>
        <div className="flex flex-wrap gap-4">
          <button 
            onClick={onStart}
            className="group relative inline-flex items-center gap-3 bg-gradient-to-r from-indigo-600 to-purple-600 text-white px-8 py-4 rounded-2xl font-black text-lg hover:from-indigo-500 hover:to-purple-500 transition-all shadow-2xl shadow-indigo-500/20 transform hover:-translate-y-1 active:translate-y-0"
          >
            START YOUR THERAPY
            <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
          </button>
          <button 
            onClick={() => scrollToSection('services')}
            className="px-8 py-4 rounded-2xl font-black text-lg border border-white/10 text-white hover:bg-white/5 transition-all"
          >
            EXPLORE SERVICES
          </button>
        </div>
      </motion.div>

      <motion.div 
        initial={{ opacity: 0, scale: 0.8 }}
        whileInView={{ opacity: 1, scale: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 1, delay: 0.2 }}
        className="relative"
      >
        <div className="grid grid-cols-2 gap-6 p-4">
          <div className="space-y-6 pt-12">
            <div className="bg-white/5 backdrop-blur-xl border border-white/10 p-8 rounded-[2.5rem] shadow-2xl hover:scale-105 transition-transform group">
              <div className="w-14 h-14 bg-emerald-500/10 text-emerald-400 rounded-2xl flex items-center justify-center mb-6 border border-emerald-500/20 group-hover:rotate-12 transition-transform">
                <CheckCircle2 className="w-8 h-8" />
              </div>
              <div className="text-4xl font-black text-white mb-1">91%</div>
              <div className="text-xs font-bold text-slate-400 uppercase tracking-widest">Effective Rate</div>
            </div>
            <div className="bg-white/5 backdrop-blur-xl border border-white/10 p-8 rounded-[2.5rem] shadow-2xl hover:scale-105 transition-transform group">
              <div className="w-14 h-14 bg-amber-500/10 text-amber-400 rounded-2xl flex items-center justify-center mb-6 border border-amber-500/20 group-hover:rotate-12 transition-transform">
                <Award className="w-8 h-8" />
              </div>
              <div className="text-4xl font-black text-white mb-1">10k+</div>
              <div className="text-xs font-bold text-slate-400 uppercase tracking-widest">Patients Helped</div>
            </div>
          </div>
          <div className="space-y-6">
            <div className="bg-white/5 backdrop-blur-xl border border-white/10 p-8 rounded-[2.5rem] shadow-2xl hover:scale-105 transition-transform group">
              <div className="w-14 h-14 bg-blue-500/10 text-blue-400 rounded-2xl flex items-center justify-center mb-6 border border-blue-500/20 group-hover:rotate-12 transition-transform">
                <Target className="w-8 h-8" />
              </div>
              <div className="text-4xl font-black text-white mb-1">95%</div>
              <div className="text-xs font-bold text-slate-400 uppercase tracking-widest">Satisfaction</div>
            </div>
            <div className="bg-white/5 backdrop-blur-xl border border-white/10 p-8 rounded-[2.5rem] shadow-2xl hover:scale-105 transition-transform group">
              <div className="w-14 h-14 bg-purple-500/10 text-purple-400 rounded-2xl flex items-center justify-center mb-6 border border-purple-500/20 group-hover:rotate-12 transition-transform">
                <Brain className="w-8 h-8" />
              </div>
              <div className="text-lg font-normal text-white leading-tight uppercase tracking-tight">Scientifically Backed</div>
            </div>
          </div>
        </div>
      </motion.div>
    </section>

    {/* Services Section */}
    <section id="services" className="py-32 bg-slate-900/50 relative">
      <div className="max-w-7xl mx-auto px-6 relative z-10">
        <div className="text-center mb-20">
          <h2 className="text-xs font-black tracking-[0.3em] text-indigo-400 uppercase mb-4">Therapeutic Programs</h2>
          <h3 className="text-5xl font-black text-white tracking-tighter">Scalable Service Tiers</h3>
        </div>

        <div className="grid md:grid-cols-2 gap-10">
          {SERVICES.map((service) => (
            <motion.div 
              key={service.id}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="bg-white/5 backdrop-blur-xl border border-white/10 p-12 rounded-[3.5rem] shadow-2xl hover:bg-white/[0.08] transition-all group"
            >
              <div className={cn("w-20 h-20 rounded-[2rem] flex items-center justify-center mb-10 transition-transform group-hover:scale-110", service.color)}>
                <service.icon className="w-10 h-10" />
              </div>
              <div className="flex items-center gap-4 mb-4">
                <span className="text-[10px] font-black uppercase tracking-widest text-indigo-400 bg-indigo-500/10 px-3 py-1 rounded-full">{service.mode}</span>
                <span className="text-[10px] font-black uppercase tracking-widest text-emerald-400 bg-emerald-500/10 px-3 py-1 rounded-full">{service.access}</span>
              </div>
              <h4 className="text-3xl font-black text-white mb-6 tracking-tight">{service.title}</h4>
              <p className="text-slate-400 text-lg leading-relaxed mb-10 font-medium">{service.description}</p>
              
              <ul className="space-y-4 mb-10">
                {service.features.map(f => (
                  <li key={f} className="flex items-center gap-3 text-slate-300 font-bold text-sm">
                    <div className="w-1.5 h-1.5 bg-indigo-500 rounded-full" />
                    {f}
                  </li>
                ))}
              </ul>

              <button 
                onClick={onStart}
                className="w-full bg-white text-slate-900 p-5 rounded-2xl font-black text-lg hover:scale-[1.02] active:scale-[0.98] transition-all shadow-xl shadow-white/5"
              >
                BOOK INITIAL CONSULTATION
              </button>
            </motion.div>
          ))}
        </div>
      </div>
    </section>

    {/* About Us Section */}
    <section id="about" className="py-32">
      <div className="max-w-7xl mx-auto px-6">
        <div className="grid md:grid-cols-2 gap-20 items-center">
          <motion.div
            initial={{ opacity: 0, x: -50 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
          >
            <h2 className="text-xs font-black tracking-[0.3em] text-indigo-400 uppercase mb-4">The Future of Vision</h2>
            <h3 className="text-5xl font-black text-white tracking-tighter mb-8 leading-tight">
              V Sight: Pakistan’s first <span className="text-indigo-400 italic">Digital Therapeutics (DTx)</span> platform.
            </h3>
            <p className="text-slate-400 text-lg leading-relaxed mb-10 font-medium">
              Transitioning patients from invasive surgery to non-surgical 4K digital therapy via AI-driven gamification. We are pioneering a new era of eye care in Pakistan and beyond, democratizing access to neuro-visual rehabilitation.
            </p>
            
            <div className="space-y-8">
              {WHY_CHOOSE_US.map((item) => (
                <div key={item.title} className="flex gap-6">
                  <div className="flex-shrink-0 w-14 h-14 bg-indigo-500/10 text-indigo-400 rounded-2xl flex items-center justify-center border border-indigo-500/20">
                    <item.icon className="w-7 h-7" />
                  </div>
                  <div>
                    <h4 className="text-xl font-bold text-white mb-2">{item.title}</h4>
                    <p className="text-slate-400 leading-relaxed font-medium">{item.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            className="relative"
          >
            <div className="aspect-square bg-gradient-to-tr from-indigo-500/20 to-purple-500/20 rounded-[4rem] border border-white/10 backdrop-blur-3xl p-12 relative overflow-hidden group">
               <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1550745165-9bc0b252723f?q=80&w=800&fit=crop')] bg-cover bg-center mix-blend-overlay opacity-30 group-hover:scale-110 transition-transform duration-700" />
               <div className="relative z-10 h-full flex flex-col justify-end">
                  <div className="bg-black/60 backdrop-blur-md p-8 rounded-3xl border border-white/10">
                     <p className="text-white text-xl font-black italic mb-4 leading-snug">"VSight has completely changed how I perceive digital therapy. It's not just a game; it's a window to a better vision."</p>
                     <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-full bg-indigo-500" />
                        <div>
                           <div className="text-white font-bold">James Wilson</div>
                           <div className="text-indigo-400 text-xs font-black uppercase">Post-Op Recovery Patient</div>
                        </div>
                     </div>
                  </div>
               </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>

    {/* Contact Footer Section */}
    <footer id="contact" className="bg-slate-900 pt-24 pb-12">
      <div className="max-w-7xl mx-auto px-6">
        <div className="grid md:grid-cols-4 gap-12 mb-20">
          <div className="md:col-span-2">
            <div className="flex items-center gap-3 mb-8">
              <div className="w-10 h-10 bg-indigo-500 rounded-xl flex items-center justify-center text-white font-bold text-xl">V</div>
              <span className="text-2xl font-bold tracking-tight text-white">V <span className="text-indigo-400">Sight</span></span>
            </div>
            <h4 className="text-2xl font-black text-white mb-6">Experience the transformation of <br />vision therapy today.</h4>
            <p className="text-slate-400 leading-relaxed font-medium max-w-sm mb-10">
              Join thousands of patients worldwide who are improving their visual health through our innovative DTx platform.
            </p>
          </div>

          <div>
            <h5 className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-500 mb-8">Social Connect</h5>
            <div className="space-y-6">
              {Object.values(CONTACT_CHANNELS).map((channel) => (
                <a 
                  key={channel.label}
                  href={channel.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-4 text-white hover:text-indigo-400 transition-all group"
                >
                  <div className="w-10 h-10 bg-white/5 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform">
                    <channel.icon className="w-5 h-5" />
                  </div>
                  <span className="font-bold text-sm tracking-tight">{channel.label}</span>
                </a>
              ))}
            </div>
          </div>

          <div>
            <h5 className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-500 mb-8">Company</h5>
            <ul className="space-y-4">
              {['Home', 'Services', 'About us', 'Clinical Trials', 'Privacy Policy'].map(link => (
                <li key={link}>
                  <button className="text-slate-400 hover:text-white transition-colors font-bold text-sm tracking-tight">{link}</button>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="pt-12 border-t border-white/5 flex flex-col md:flex-row justify-between items-center gap-6">
           <div className="text-slate-500 text-xs font-bold font-mono">© 2026 VSIGHT DIGITAL THERAPEUTICS. ALL RIGHTS RESERVED.</div>
           <div className="flex gap-8">
              <button className="text-slate-500 hover:text-white text-xs font-bold tracking-widest uppercase transition-colors">Terms of Service</button>
              <button className="text-slate-500 hover:text-white text-xs font-bold tracking-widest uppercase transition-colors">Cookie Policy</button>
           </div>
        </div>
      </div>
    </footer>

    {/* Team Section */}
    <section className="bg-white py-24 px-6 border-t border-gray-100 relative z-10 w-full">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-16">
          <h2 className="text-4xl font-black text-slate-900 mb-4 tracking-tight">Meet Our Team</h2>
          <p className="text-slate-500 max-w-xl mx-auto font-medium">World-class experts leading the charge in digital vision therapy.</p>
        </div>
        <div className="grid grid-cols-1  gap-12">
          {TEAM.map((member) => (
            <div key={member.name} className="flex flex-col items-center text-center group">
              <div className="w-48 h-48 rounded-[3rem] overflow-hidden mb-6 shadow-2xl shadow-indigo-900/10   transition-all duration-500 border-4 border-transparent group-hover:border-indigo-500/20">
                <img src={member.image} alt={member.name} className="w-full h-full object-cover transform group-hover:scale-110 transition-transform duration-700" />
              </div>
              <h3 className="text-2xl font-black text-slate-900 mb-1 tracking-tight">{member.name}</h3>
              <p className="text-indigo-600 font-black uppercase tracking-widest text-[10px]">{member.role}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  </div>
);

const SignUp = ({ onNext, onBack }: { onNext: (data: any) => void, onBack: () => void }) => {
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
    <div className="pt-32 min-h-screen flex items-center justify-center px-6">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md bg-white/5 backdrop-blur-xl border border-white/10 p-10 rounded-[3rem] shadow-2xl relative"
      >
        <button 
          onClick={onBack}
          className="absolute top-8 left-8 p-2 hover:bg-white/5 rounded-xl text-slate-400 transition-colors"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>
        <div className="text-center mb-10">
          <h2 className="text-4xl font-black text-white mb-2 tracking-tight">Create Account</h2>
          <p className="text-slate-400 font-medium">Start your personalized therapy journey today</p>
        </div>
        
        {error && (
          <div className="mb-6 p-4 bg-red-500/10 border border-red-500/20 text-red-500 text-sm rounded-2xl font-bold">
            {error}
          </div>
        )}

        <div className="space-y-6">
          <div>
            <label className="block text-xs font-black text-slate-400 uppercase tracking-widest mb-3">Full Name</label>
            <input 
              type="text" 
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full p-4 bg-white/5 border border-white/10 rounded-2xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all text-white placeholder-slate-600"
              placeholder="John Doe"
            />
          </div>
          <div>
            <label className="block text-xs font-black text-slate-400 uppercase tracking-widest mb-3">Email Address</label>
            <input 
              type="email" 
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full p-4 bg-white/5 border border-white/10 rounded-2xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all text-white placeholder-slate-600"
              placeholder="name@example.com"
            />
          </div>
          <div>
            <label className="block text-xs font-black text-slate-400 uppercase tracking-widest mb-3">Password</label>
            <input 
              type="password" 
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full p-4 bg-white/5 border border-white/10 rounded-2xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all text-white placeholder-slate-600"
              placeholder="••••••••"
            />
          </div>
          <button 
            onClick={handleProceed}
            className="w-full bg-gradient-to-r from-indigo-600 to-purple-600 text-white p-4 rounded-2xl font-black text-lg hover:from-indigo-500 hover:to-purple-500 transition-all shadow-xl shadow-indigo-500/20 active:scale-95"
          >
            Continue
          </button>
        </div>
        
        <p className="mt-8 text-center text-sm text-slate-400">
          Already have an account? <button className="text-indigo-400 font-bold hover:underline">Sign In</button>
        </p>
      </motion.div>
    </div>
  );
};

const Setup = ({ onComplete, onBack }: { onComplete: (config: any) => void, onBack: () => void }) => {
  const [age, setAge] = useState(25);
  const [vaScale, setVaScale] = useState<VAScale>('snellen');
  const [va, setVa] = useState('6/60');
  const [showInfo, setShowInfo] = useState(false);

  const vaOptions = vaScale === 'snellen' 
    ? ['6/60', '6/36', '6/24', '6/18', '6/12', '6/9', '6/6']
    : ['1.0', '0.8', '0.6', '0.5', '0.3', '0.2', '0.0'];

  return (
    <div className="pt-32 min-h-screen flex items-center justify-center px-6">
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-white/5 backdrop-blur-xl border border-white/10 p-10 rounded-[3rem] shadow-2xl w-full max-w-xl relative"
      >
        <button 
          onClick={onBack}
          className="absolute top-8 left-8 p-2 hover:bg-white/5 rounded-xl text-slate-400 transition-colors"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>
        <div className="mb-10 text-center relative">
          <h2 className="text-3xl font-black text-white mb-2 tracking-tight">Clinical Initialization</h2>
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
                <p className="mb-2"><strong>Snellen:</strong> Traditional scale (e.g. 6/6 is 20/20). Numbers represent the distance at which a person with normal vision can read the same line.</p>
                <p><strong>LogMAR:</strong> Logarithm of the Minimum Angle of Resolution. 0.0 is perfect vision, higher values mean poorer vision. Used for clinical research.</p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <div className="space-y-10">
          <div className="flex gap-4 p-1 bg-white/5 rounded-2xl border border-white/10">
            {(['snellen', 'logmar'] as VAScale[]).map(scale => (
              <button
                key={scale}
                onClick={() => setVaScale(scale)}
                className={cn(
                  "flex-1 py-3 rounded-xl font-bold text-xs uppercase tracking-widest transition-all",
                  vaScale === scale ? "bg-white text-slate-900 shadow-xl" : "text-slate-400 hover:text-white"
                )}
              >
                {scale}
              </button>
            ))}
          </div>

          <div>
            <div className="flex justify-between items-center mb-6">
              <label className="text-sm font-black uppercase tracking-widest text-slate-400">Patient Age</label>
              <span className="bg-indigo-500/20 text-indigo-400 px-4 py-1 rounded-full font-black text-sm border border-indigo-500/20">{age} Years</span>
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
            <label className="block text-sm font-black uppercase tracking-widest text-slate-400 mb-6">Baseline Visual Acuity</label>
            <div className="grid grid-cols-4 gap-4">
              {vaOptions.map((val) => (
                <button
                  key={val}
                  onClick={() => setVa(val)}
                  className={cn(
                    "p-4 rounded-2xl font-black transition-all border-2 text-sm",
                    va === val 
                      ? "bg-white text-slate-900 border-white shadow-lg" 
                      : "bg-white/5 text-slate-400 border-white/10 hover:border-white/30"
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

const ClinicalDashboard = ({ user }: { user: UserProfile }) => {
  const [view, setView] = useState<'patient' | 'doctor'>('patient');
  const [pin, setPin] = useState('');
  const [isUnlocked, setIsUnlocked] = useState(false);

  const handlePinSubmit = () => {
    if (pin === '1234') {
      setIsUnlocked(true);
    } else {
      alert('Invalid PIN. Use 1234 for demo.');
    }
  };

  return (
    <div className="pt-28 pb-12 min-h-screen px-6">
      <div className="max-w-7xl mx-auto">
        <header className="flex flex-col md:flex-row md:items-center justify-between mb-12 gap-6">
          <div>
            <h1 className="text-4xl font-black text-white mb-2 tracking-tight">Clinical Monitoring</h1>
            <p className="text-slate-400 font-medium italic">Case File: {user.email}</p>
          </div>
          
          <div className="flex p-1 bg-white/5 rounded-2xl border border-white/10">
            {(['patient', 'doctor'] as const).map(v => (
              <button
                key={v}
                onClick={() => {
                  setView(v);
                  if (v === 'patient') setIsUnlocked(false);
                }}
                className={cn(
                  "px-8 py-3 rounded-xl font-black text-sm uppercase tracking-widest transition-all",
                  view === v ? "bg-white text-slate-900 shadow-xl" : "text-slate-400 hover:text-white"
                )}
              >
                {v === 'patient' ? 'Family View' : 'Clinical View'}
              </button>
            ))}
          </div>
        </header>

        {view === 'doctor' && !isUnlocked ? (
          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="max-w-md mx-auto bg-white/5 backdrop-blur-xl border border-white/10 p-10 rounded-[3rem] shadow-2xl text-center"
          >
            <div className="w-16 h-16 bg-indigo-500/10 text-indigo-400 rounded-2xl flex items-center justify-center mb-6 border border-indigo-500/20 mx-auto">
              <Settings className="w-8 h-8" />
            </div>
            <h3 className="text-2xl font-black text-white mb-2 underline decoration-indigo-500 underline-offset-8">Provider Authentication</h3>
            <p className="text-slate-400 mb-8 font-medium">Enter your clinical PIN to access patient records.</p>
            <input 
              type="password" 
              maxLength={4}
              value={pin}
              onChange={(e) => setPin(e.target.value)}
              className="w-full text-center text-4xl tracking-[1em] p-4 bg-white/5 border border-white/10 rounded-2xl focus:ring-2 focus:ring-indigo-500 outline-none transition-all text-white mb-6"
              placeholder="••••"
            />
            <button 
              onClick={handlePinSubmit}
              className="w-full bg-white text-slate-900 p-4 rounded-xl font-black text-sm hover:scale-105 transition-all"
            >
              Unlock Dashboard
            </button>
          </motion.div>
        ) : view === 'patient' ? (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="grid grid-cols-1 md:grid-cols-3 gap-8"
          >
            {/* Health Journey Progress */}
            <div className="md:col-span-2 bg-white/5 backdrop-blur-xl border border-white/10 p-10 rounded-[3rem] shadow-2xl">
              <div className="flex items-center justify-between mb-10">
                <h3 className="text-2xl font-black text-white tracking-tight">Your Health Journey</h3>
                <div className="px-4 py-2 bg-emerald-500/10 text-emerald-400 rounded-full text-xs font-black uppercase tracking-widest border border-emerald-500/20">
                  On Track
                </div>
              </div>

              <div className="relative mb-12">
                <div className="flex justify-between mb-4">
                  <span className="text-xs font-bold text-slate-500 uppercase tracking-widest">Baseline: {user.initialVa}</span>
                  <span className="text-xs font-bold text-slate-500 uppercase tracking-widest">Target: 6/6</span>
                </div>
                <div className="w-full h-4 bg-white/5 rounded-full overflow-hidden p-1 border border-white/10">
                   <div className="h-full bg-gradient-to-r from-indigo-500 to-emerald-500 rounded-full shadow-[0_0_15px_rgba(16,185,129,0.3)]" style={{ width: '65%' }} />
                </div>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                {[
                  { label: 'Improvement', val: '32%', color: 'text-indigo-400' },
                  { label: 'Daily Streak', val: '12 Days', color: 'text-amber-400' },
                  { label: 'Level', val: `Lv.${user.currentLevel}`, color: 'text-purple-400' },
                  { label: 'VA Score', val: user.currentVa, color: 'text-emerald-400' },
                ].map(stat => (
                   <div key={stat.label} className="bg-white/5 p-6 rounded-3xl border border-white/5">
                      <div className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2">{stat.label}</div>
                      <div className={cn("text-2xl font-black", stat.color)}>{stat.val}</div>
                   </div>
                ))}
              </div>

              <p className="mt-10 text-slate-400 font-medium leading-relaxed italic">
                "Keep going! Your vision is becoming clearer every day. You've completed 65% of your recommended primary recovery phase."
              </p>
            </div>

            {/* Daily Engagement */}
            <div className="bg-white/5 backdrop-blur-xl border border-white/10 p-10 rounded-[3rem] shadow-2xl flex flex-col justify-between">
               <div>
                  <h3 className="text-xl font-black text-white mb-8 tracking-tight">Today's Focus</h3>
                  <div className="space-y-6">
                    <div className="flex items-center gap-4">
                       <div className="w-12 h-12 bg-indigo-500/10 text-indigo-400 rounded-2xl flex items-center justify-center border border-indigo-500/20">
                          <Eye className="w-6 h-6" />
                       </div>
                       <div>
                          <div className="text-sm font-bold text-white">Focus Training</div>
                          <div className="text-xs text-slate-500 font-medium">10 mins remaining</div>
                       </div>
                    </div>
                    <div className="flex items-center gap-4 opacity-50">
                       <div className="w-12 h-12 bg-white/5 text-slate-400 rounded-2xl flex items-center justify-center border border-white/10">
                          <Brain className="w-6 h-6" />
                       </div>
                       <div>
                          <div className="text-sm font-bold text-slate-400">Cognitive Link</div>
                          <div className="text-xs text-slate-500 font-medium">Unlocked at Lv.3</div>
                       </div>
                    </div>
                  </div>
               </div>

               <button className="w-full bg-indigo-500 text-white p-5 rounded-2xl font-black uppercase tracking-widest text-xs hover:bg-indigo-400 transition-all shadow-xl shadow-indigo-500/20">
                  Reschedule Session
               </button>
            </div>
          </motion.div>
        ) : (
          <motion.div 
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="space-y-10"
          >
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
               {/* Doctor Chart: VA vs Difficulty */}
               <div className="lg:col-span-2 bg-white/5 backdrop-blur-xl border border-white/10 p-10 rounded-[3rem] shadow-2xl">
                  <div className="flex items-center justify-between mb-8">
                    <div>
                      <h3 className="text-xl font-black text-white tracking-tight">VA Recovery Correlation</h3>
                      <p className="text-xs text-slate-500 font-bold uppercase tracking-widest mt-1">Difficulty Cleared vs LogMAR VA</p>
                    </div>
                    <div className="flex flex-col items-end">
                      <div className="text-xs font-black text-emerald-400 uppercase tracking-widest">Acuity Gain</div>
                      <div className="text-2xl font-black text-white">0.45 LogMAR</div>
                    </div>
                  </div>
                  <div className="h-[300px]">
                     <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={MOCK_CLINICAL_DATA}>
                          <defs>
                            <linearGradient id="colorVA" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="5%" stopColor="#10b981" stopOpacity={0.2}/>
                              <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                            </linearGradient>
                          </defs>
                          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(255,255,255,0.05)" />
                          <XAxis dataKey="day" stroke="#475569" fontSize={11} tickFormatter={(val) => `Day ${val}`} />
                          <YAxis domain={[0, 1]} reversed stroke="#475569" fontSize={11} />
                          <Tooltip 
                            contentStyle={{ backgroundColor: 'rgba(15, 23, 42, 0.95)', borderColor: 'rgba(255,255,255,0.1)', borderRadius: '24px', padding: '20px' }} 
                            itemStyle={{ color: '#fff', fontWeight: 'bold' }}
                          />
                          <Area type="monotone" dataKey="va" name="LogMAR Acuity" stroke="#10b981" strokeWidth={4} fillOpacity={1} fill="url(#colorVA)" />
                        </AreaChart>
                     </ResponsiveContainer>
                  </div>
               </div>

               {/* Metrics Panel */}
               <div className="space-y-6">
                  <div className="bg-white/5 border border-white/10 p-8 rounded-[2.5rem]">
                    <div className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-4">Functional Contrast</div>
                    <div className="flex items-end justify-between">
                      <div className="text-4xl font-black text-white">88%</div>
                      <div className="flex gap-1">
                        {[1,2,3,4,5].map(i => <div key={i} className={cn("w-1.5 h-6 rounded-full", i < 4 ? "bg-indigo-500" : "bg-white/10")} />)}
                      </div>
                    </div>
                  </div>
                  <div className="bg-white/5 border border-white/10 p-8 rounded-[2.5rem]">
                    <div className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-4">Response Time (Neural)</div>
                    <div className="flex items-end justify-between">
                      <div className="text-4xl font-black text-white">480ms</div>
                      <div className="text-xs font-bold text-emerald-400">↓ 15% Improved</div>
                    </div>
                  </div>
                  <div className="bg-white/5 border border-white/10 p-8 rounded-[2.5rem]">
                    <div className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-4">Session Adherence</div>
                    <div className="flex items-end justify-between">
                      <div className="text-4xl font-black text-white">96%</div>
                      <div className="text-xs font-bold text-slate-500">Perfect Streak</div>
                    </div>
                  </div>
               </div>
            </div>

            <div className="bg-indigo-600/10 border border-indigo-500/20 p-10 rounded-[3rem] flex flex-col md:flex-row items-center justify-between gap-8">
               <div className="max-w-xl">
                  <h4 className="text-xl font-black text-white mb-2">Automated Clinical Intelligence</h4>
                  <p className="text-slate-400 font-medium">Neural mapping suggests a strong correlation between difficulty Level 5 (Functional Adaptation) and the decrease in suppression frequency. Recommendation: Push for Precision Mastery (Hard Tier) in the next 14 sessions.</p>
               </div>
               <button className="whitespace-nowrap bg-white text-slate-900 px-8 py-4 rounded-2xl font-black text-sm shadow-2xl hover:scale-105 transition-all">
                  EXPORT PDF CASE FILE
               </button>
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
};

const Dashboard = ({ user, onNavigate }: { user: UserProfile, onNavigate: (s: Screen) => void }) => {
  return (
    <div className="pt-28 pb-12 min-h-screen px-6">
      <div className="max-w-7xl mx-auto">
        <header className="flex flex-col md:flex-row md:items-center justify-between mb-10 gap-6">
          <div>
            <h1 className="text-4xl font-black text-white mb-2 tracking-tight">Hi, {user.name} 👋</h1>
            <p className="text-slate-400 font-medium italic">Ready for your daily vision session?</p>
          </div>
          <div className="flex gap-4">
             <div className="hidden md:flex flex-col items-end justify-center mr-4">
                <div className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Active Tier</div>
                <div className="flex items-center gap-2">
                   <div className={cn("w-2 h-2 rounded-full", user.assignedTier === 'autopilot' ? 'bg-indigo-400' : 'bg-purple-400')} />
                   <span className="text-white font-bold text-sm capitalize">{user.assignedTier}</span>
                </div>
             </div>
             <button 
              onClick={() => onNavigate('games')}
              className="bg-gradient-to-tr from-indigo-500 to-purple-500 text-white px-8 py-4 rounded-2xl font-black shadow-xl shadow-indigo-500/20 hover:scale-[1.02] transition-all flex items-center gap-2"
            >
              <Play className="w-5 h-5 fill-current" />
              CONTINUE THERAPY
            </button>
          </div>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-12">
          {/* Main Analytics Card */}
          <div className="md:col-span-2 bg-white/5 backdrop-blur-xl border border-white/10 p-8 rounded-[2.5rem] shadow-2xl">
            <div className="flex items-center justify-between mb-8">
              <h3 className="text-xl font-black text-white flex items-center gap-2">
                <LineChart className="w-6 h-6 text-indigo-400" />
                Recent Progress
              </h3>
              <button 
                onClick={() => onNavigate('analytics')}
                className="text-indigo-400 text-sm font-bold flex items-center gap-1 hover:underline"
              >
                View Deep Analytics <ChevronRight className="w-4 h-4" />
              </button>
            </div>
            <div className="h-[250px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={MOCK_HISTORY}>
                  <defs>
                    <linearGradient id="colorScore" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#818cf8" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="#818cf8" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(255,255,255,0.05)" />
                  <XAxis dataKey="date" stroke="#94a3b8" fontSize={11} tickLine={false} axisLine={false} />
                  <YAxis stroke="#94a3b8" fontSize={11} tickLine={false} axisLine={false} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: 'rgba(15, 23, 42, 0.9)', borderColor: 'rgba(255,255,255,0.1)', borderRadius: '16px' }} 
                  />
                  <Area type="monotone" dataKey="score" stroke="#818cf8" strokeWidth={3} fillOpacity={1} fill="url(#colorScore)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Quick Actions / Stats */}
          <div className="space-y-8">
            <div className="bg-gradient-to-br from-indigo-600 to-purple-700 p-8 rounded-[2.5rem] text-white shadow-2xl">
              <div className="flex justify-between items-start mb-6">
                <div>
                  <div className="text-indigo-100 text-[10px] font-black uppercase tracking-widest mb-1">Today's Goal</div>
                  <div className="text-3xl font-black">15 / 30 min</div>
                </div>
                <div className="w-12 h-12 bg-white/10 rounded-2xl flex items-center justify-center border border-white/20">
                  <History className="w-6 h-6" />
                </div>
              </div>
              <div className="w-full bg-white/10 h-2 rounded-full overflow-hidden">
                <div className="w-1/2 h-full bg-white rounded-full shadow-[0_0_10px_rgba(255,255,255,0.5)]" />
              </div>
            </div>

            <div className="bg-white/5 backdrop-blur-xl border border-white/10 p-8 rounded-[2.5rem] shadow-2xl">
              <h3 className="text-lg font-black text-white mb-6 uppercase tracking-widest text-xs">Daily Quests</h3>
              <div className="space-y-4">
                {[
                  { label: 'Complete Contrast Pro', done: true },
                  { label: 'Tracking Session (10 min)', done: false },
                  { label: 'Log VA Assessment', done: false },
                ].map((q, i) => (
                  <div key={i} className="flex items-center gap-4 group cursor-pointer">
                    <div className={cn(
                      "w-6 h-6 rounded-lg flex items-center justify-center border-2 transition-all",
                      q.done ? "bg-emerald-500 border-emerald-500 text-white" : "border-white/10 group-hover:border-indigo-500"
                    )}>
                      {q.done && <CheckCircle2 className="w-4 h-4" />}
                    </div>
                    <span className={cn("text-sm font-medium", q.done ? "text-slate-500 line-through" : "text-slate-300")}>
                      {q.label}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

          {/* Featured Games */}
          <section className="mb-12">
            <div className="flex items-center justify-between mb-8">
              <h3 className="text-2xl font-black text-white tracking-tight">Today's Regimen</h3>
              <div className="px-4 py-1.5 bg-white/5 border border-white/10 rounded-full text-[10px] font-black uppercase text-indigo-400 tracking-widest">
                Tier: {user.assignedTier} Tracking Active
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {GAMES.slice(0, 3).map((game) => (
                <div 
                  key={game.id}
                  onClick={() => onNavigate(game.id as any)}
                  className="group relative bg-white/5 backdrop-blur-xl border border-white/10 rounded-[2.5rem] overflow-hidden cursor-pointer hover:bg-white/[0.08] transition-all"
                >
                   <div className="aspect-video relative overflow-hidden">
                      <img src={game.image} alt={game.name} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" />
                      <div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-slate-900/40 to-transparent" />
                   </div>
                   <div className="p-8 relative">
                      <div className={cn("w-12 h-12 rounded-2xl flex items-center justify-center mb-4 transition-transform group-hover:scale-110", game.color)}>
                         <game.icon className="w-6 h-6" />
                      </div>
                      <h4 className="text-xl font-black text-white mb-2">{game.name}</h4>
                      <p className="text-slate-400 text-sm font-medium leading-relaxed mb-6 line-clamp-2">{game.description}</p>
                      <div className="flex items-center gap-2 text-indigo-400 font-bold text-xs uppercase tracking-widest">
                         Start Session <ChevronRight className="w-4 h-4" />
                      </div>
                   </div>
                </div>
              ))}
            </div>
          </section>

          {/* Tier Logic Info */}
          <section className="bg-white/5 border border-white/10 p-10 rounded-[3rem]">
            <div className="grid md:grid-cols-3 gap-10">
              {SERVICES.map(service => (
                <div key={service.id} className={cn("space-y-4", user.assignedTier === service.id.replace('ai-', '') ? "opacity-100" : "opacity-40 grayscale")}>
                   <div className={cn("w-12 h-12 rounded-2xl flex items-center justify-center", service.color)}>
                      <service.icon className="w-6 h-6" />
                   </div>
                   <h4 className="text-lg font-black text-white">{service.title}</h4>
                   <p className="text-slate-400 text-xs font-medium leading-relaxed">{service.description}</p>
                   {user.assignedTier === service.id.replace('ai-', '') && (
                     <div className="inline-block px-3 py-1 bg-white/10 rounded-full text-[10px] font-black text-indigo-400 uppercase tracking-widest">Your Current Tier</div>
                   )}
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>
    );
  };

const GamesSelection = ({ onPlay }: { onPlay: (g: any) => void }) => (
  <div className="pt-28 pb-12 min-h-screen px-6">
    <div className="max-w-7xl mx-auto">
      <div className="mb-12">
        <h1 className="text-4xl font-black text-white mb-4 tracking-tight">Therapy Lab</h1>
        <p className="text-slate-400 text-lg font-medium">Select an exercise to begin your training session.</p>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {GAMES.map((game) => (
          <motion.div 
            key={game.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            whileHover={{ scale: 1.02 }}
            className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-[3rem] overflow-hidden shadow-2xl group cursor-pointer"
            onClick={() => onPlay(game)}
          >
            <div className="relative h-56 overflow-hidden">
               <img src={game.image} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700 opacity-60" />
               <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent" />
               <div className="absolute bottom-6 left-6 flex items-center gap-3">
                  <div className={cn("p-3 rounded-2xl bg-white/10 backdrop-blur-md border border-white/10", game.color.split(' ')[1])}>
                    <game.icon className="w-6 h-6" />
                  </div>
                  <h3 className="text-2xl font-black text-white tracking-tight">{game.name}</h3>
               </div>
            </div>
            <div className="p-8">
              <p className="text-slate-400 mb-6 leading-relaxed font-medium">{game.description}</p>
              <div className="flex items-center justify-between">
                <div className="flex -space-x-2">
                  {[1,2,3].map(i => <div key={i} className="w-8 h-8 rounded-full border border-white/10 bg-indigo-500/20 flex items-center justify-center text-[10px] font-black text-indigo-400">Lv.{i}</div>)}
                </div>
                <button className="flex items-center gap-2 bg-white text-slate-900 px-6 py-3 rounded-2xl font-black text-sm hover:scale-105 transition-all">
                  Launch <Play className="w-4 h-4 fill-current ml-1" />
                </button>
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  </div>
);

// --- Simple Game Engine Implementation ---
const GamePlay = ({ game, onEnd }: { game: any, onEnd: (score: number) => void }) => {
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(30);
  const [isGameOver, setIsGameOver] = useState(false);

  useEffect(() => {
    if (timeLeft > 0 && !isGameOver) {
      const timer = setTimeout(() => setTimeLeft(timeLeft - 1), 1000);
      return () => clearTimeout(timer);
    } else if (timeLeft === 0) {
      setIsGameOver(true);
    }
  }, [timeLeft, isGameOver]);

  // Game Logic for "Bubble Pop" style or "Contrast"
  const [target, setTarget] = useState({ x: 50, y: 50, size: 60, opacity: 1 });

  const regenerateTarget = () => {
    setTarget({
      x: Math.random() * 80 + 10,
      y: Math.random() * 80 + 10,
      size: Math.max(30, 80 - (score * 2)),
      opacity: Math.max(0.1, 1 - (score * 0.05))
    });
  };

  const handleTargetClick = () => {
    if (isGameOver) return;
    setScore(s => s + 1);
    regenerateTarget();
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#0F172A] flex flex-col pt-12 items-center">
      <div className="mesh-gradient-bg">
        <div className="mesh-gradient-1" />
        <div className="mesh-gradient-2" />
      </div>

      <div className="w-full max-w-4xl px-6 flex items-center justify-between text-white mb-8 z-10">
        <button onClick={() => onEnd(0)} className="flex items-center gap-2 text-slate-400 hover:text-white transition-colors font-bold uppercase tracking-widest text-xs">
          <ChevronLeft className="w-4 h-4" /> Quit Session
        </button>
        <div className="text-center">
           <h2 className="text-2xl font-black tracking-tight">{game.name}</h2>
           <div className="text-indigo-400 font-bold text-[10px] uppercase tracking-[0.2em]">Therapy in progress...</div>
        </div>
        <div className="flex gap-8">
          <div className="text-center">
            <div className="text-[10px] font-black uppercase tracking-widest text-slate-500 mb-1">Score</div>
            <div className="text-3xl font-black font-mono">{score}</div>
          </div>
          <div className="text-center">
            <div className="text-[10px] font-black uppercase tracking-widest text-slate-500 mb-1">Time</div>
            <div className="text-3xl font-black text-white font-mono">{timeLeft}s</div>
          </div>
        </div>
      </div>

      <div className="relative w-full max-w-4xl aspect-video bg-white/5 backdrop-blur-xl border border-white/10 rounded-[3rem] shadow-2xl overflow-hidden cursor-crosshair z-10">
        {!isGameOver ? (
          <motion.div
            key={`${target.x}-${target.y}`}
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            className="absolute rounded-full flex items-center justify-center p-2"
            style={{ 
              left: `${target.x}%`, 
              top: `${target.y}%`, 
              width: target.size, 
              height: target.size,
              backgroundColor: `rgba(129, 140, 248, ${target.opacity})`,
              boxShadow: `0 0 20px rgba(129, 140, 248, ${target.opacity * 0.5})`
            }}
            onMouseDown={handleTargetClick}
          >
            <div className="w-full h-full rounded-full border-4 border-white/20 animate-ping" />
          </motion.div>
        ) : (
          <motion.div 
            initial={{ opacity: 0 }} 
            animate={{ opacity: 1 }} 
            className="absolute inset-0 flex flex-col items-center justify-center bg-[#0F172A]/90 backdrop-blur-md"
          >
            <div className="w-24 h-24 bg-indigo-500/20 text-indigo-400 rounded-3xl flex items-center justify-center mb-8 border border-indigo-500/20">
               <Award className="w-12 h-12" />
            </div>
            <h2 className="text-4xl font-black text-white mb-2 tracking-tight">Session Complete!</h2>
            <p className="text-xl text-slate-400 mb-10 font-medium">Your accuracy was impressive.</p>
            <div className="grid grid-cols-2 gap-6 mb-10">
               <div className="bg-white/5 border border-white/10 p-8 rounded-[2rem] text-center min-w-[160px]">
                  <div className="text-indigo-400 text-4xl font-black mb-1">{score}</div>
                  <div className="text-slate-500 text-[10px] font-black uppercase tracking-widest">Points</div>
               </div>
               <div className="bg-white/5 border border-white/10 p-8 rounded-[2rem] text-center min-w-[160px]">
                  <div className="text-emerald-400 text-4xl font-black mb-1">+12%</div>
                  <div className="text-slate-500 text-[10px] font-black uppercase tracking-widest">Progress</div>
               </div>
            </div>
            <button 
              onClick={() => onEnd(score)}
              className="bg-white text-slate-900 px-12 py-4 rounded-2xl font-black text-lg shadow-xl shadow-white/10 hover:scale-105 transition-all"
            >
              Back to Dashboard
            </button>
          </motion.div>
        )}
      </div>

      <div className="mt-8 text-slate-500 font-bold text-xs uppercase tracking-[0.2em] max-w-md text-center z-10">
        Maintain focus on the center. Use peripheral vision to detect the targets.
      </div>
    </div>
  )
}

// --- Main App ---

export default function App() {
  const { role, user } = useAuth();
  const [showAuth, setShowAuth] = useState(false);
  const [activeTab, setActiveTab] = useState('dashboard');

  useEffect(() => {
    const handleNavAuth = () => setShowAuth(true);
    window.addEventListener('nav-auth', handleNavAuth);
    return () => window.removeEventListener('nav-auth', handleNavAuth);
  }, []);

  if (role === 'public') {
    if (showAuth) return <AuthPortal onBack={() => setShowAuth(false)} />;
    return (
      <div className="font-sans antialiased text-white selection:bg-indigo-500/30 selection:text-white">
        <div className="mesh-gradient-bg">
          <div className="mesh-gradient-1" />
          <div className="mesh-gradient-2" />
        </div>
        <Navbar />
        <main>
          <LandingPage onStart={() => setShowAuth(true)} />
        </main>
      </div>
    );
  }

  const renderPortal = () => {
    switch (role) {
      case 'patient': return <PatientPortal activeTab={activeTab} />;
      case 'doctor':
      case 'optometrist':
      case 'therapist': return <DoctorPortal activeTab={activeTab} />;
      case 'admin': return <AdminPortal activeTab={activeTab} setActiveTab={setActiveTab} />;
      case 'finance': return <FinancePortal activeTab={activeTab} />;
      case 'ceo': return <CEOPortal activeTab={activeTab} onNavigate={setActiveTab} />;
      default: return null;
    }
  };

  return (
    <PortalLayout activeTab={activeTab} onTabChange={setActiveTab}>
      {renderPortal()}
    </PortalLayout>
  );
}

