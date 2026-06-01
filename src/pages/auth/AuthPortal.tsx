import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useAuth } from '../../context/AuthContext';
import { Lock, Mail, User, Phone, Calendar, ArrowRight, HelpCircle, CreditCard, CheckCircle, Sparkles, Shield, Zap, Eye, EyeOff } from 'lucide-react';
import { cn } from '../../lib/utils';
import { Patient, Plan } from '../../types/index';

const PLAN_DETAILS = {
  trial: { price: 'PKR 100', duration: '7 days', features: ['Basic exercises', 'Daily progress tracking', 'Email support'] },
  autopilot: { price: 'PKR 15,000', duration: '30 days', features: ['All exercises', 'AI-powered adjustments', 'Priority support', 'Monthly reports'] },
  hybrid: { price: 'PKR 30,000', duration: '30 days', features: ['Everything in Autopilot', 'Live therapy sessions', 'Dedicated specialist', 'Advanced analytics'] }
};

export const AuthPortal: React.FC<{ onBack: () => void }> = ({ onBack }) => {
  const { login, isFirstLogin, completeFirstLogin, addPatient, patients } = useAuth();
  const [view, setView] = useState<'login' | 'signup' | 'payment' | 'success'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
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
    setError('');
    const success = await login(email, password);
    if (!success) setError('Invalid email or password. Please try again.');
  };

  const handleSignUp = (e: React.FormEvent) => {
    e.preventDefault();
    if (signUpData.password.length < 8) {
      setError('Password must be at least 8 characters');
      return;
    }
    if (parseInt(signUpData.age) < 3 || parseInt(signUpData.age) > 120) {
      setError('Please enter a valid age (3-120)');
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
    
    setTimeout(() => {
      login(newPatient.email, signUpData.password);
    }, 2000);
  };

  // First Login Password Reset Screen
  if (isFirstLogin) {
    return (
      <div className="min-h-screen central-bg-color flex items-center justify-center p-6">
        <motion.div 
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ type: "spring", stiffness: 100 }}
          className="auth-card max-w-md w-full"
        >
          <motion.div 
            className="auth-icon-large amber-gradient mx-auto"
            animate={{ rotate: [0, -5, 5, 0] }}
            transition={{ duration: 0.5 }}
          >
            <Lock className="w-10 h-10 text-white" />
          </motion.div>
          <h2 className="auth-title text-center">Set New Password</h2>
          <p className="auth-subtitle text-center">
            This is your first login. For security, please update your temporary password.
          </p>
          <form onSubmit={(e) => {
            e.preventDefault();
            const pass = (e.currentTarget.elements.namedItem('new_password') as HTMLInputElement).value;
            if (pass.length < 8) {
              setError('Password must be at least 8 characters');
              return;
            }
            completeFirstLogin(pass);
          }} className="space-y-6">
            <div className="input-wrapper">
              <Lock className="input-icon" />
              <input 
                name="new_password"
                type="password" 
                required
                placeholder="New Password"
                className="auth-input"
              />
            </div>
            {error && (
              <motion.div 
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="error-message"
              >
                {error}
              </motion.div>
            )}
            <motion.button 
              type="submit"
              className="classic-btn w-full auth-btn"
              whileHover={{ scale: 1.02, y: -2 }}
              whileTap={{ scale: 0.98 }}
            >
              Update & Continue
            </motion.button>
          </form>
        </motion.div>
      </div>
    );
  }

  // Login View
  const LoginView = () => (
    <motion.div 
      key="login"
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -30 }}
      transition={{ type: "spring", stiffness: 100 }}
      className="auth-card relative"
    >
      <motion.button 
        onClick={onBack}
        className="auth-back-btn"
        whileHover={{ x: -3 }}
        whileTap={{ scale: 0.9 }}
      >
        <ArrowRight className="w-5 h-5 rotate-180" />
      </motion.button>

      <div className="text-center mb-8">
        <motion.div 
          className="auth-logo mx-auto"
          whileHover={{ scale: 1.05, rotate: 5 }}
        >
          <span className="text-white font-black text-3xl">V</span>
        </motion.div>
        <h2 className="auth-title">Welcome Back</h2>
        <p className="auth-subtitle">Sign in to continue your therapy journey</p>
      </div>

      <AnimatePresence>
        {error && (
          <motion.div 
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="error-message text-center"
          >
            {error}
          </motion.div>
        )}
      </AnimatePresence>

      <form onSubmit={handleLogin} className="space-y-5">
        <div className="input-wrapper">
          <Mail className="input-icon" />
          <input 
            type="email" 
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Email Address"
            className="auth-input"
            required
          />
        </div>
        
        <div className="input-wrapper">
          <Lock className="input-icon" />
          <input 
            type={showPassword ? "text" : "password"}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Password"
            className="auth-input"
            required
          />
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            className="password-toggle"
          >
            {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
          </button>
        </div>

        <motion.button 
          type="submit"
          className="w-full justify-center text-center btn-primary"
         
        >
          Sign In
        </motion.button>
      </form>

      <div className="mt-6 mb-4">
        <span className="auth-divider-text">New Patient?</span>
      </div>
      
      <motion.button 
        onClick={() => setView('signup')}
        className="auth-link text-center w-full"
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
      >
        Create New Account
      </motion.button>

      <div className="auth-bg-glow" />
      <div className="auth-bg-glow auth-bg-glow-top" />
    </motion.div>
  );

  // Sign Up View
  const SignUpView = () => (
    <motion.div 
      key="signup"
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -30 }}
      transition={{ type: "spring", stiffness: 100 }}
      className="auth-card signup-card"
      style={{ maxWidth: '720px', width: '100%' }}
    >
      <motion.button 
        onClick={() => setView('login')}
        className="auth-back-btn"
        whileHover={{ x: -3 }}
        whileTap={{ scale: 0.9 }}
      >
        <ArrowRight className="w-5 h-5 rotate-180" />
      </motion.button>

      <div className="text-center mb-6">
        <div className="auth-icon-medium auth-logo mx-auto">
          <User className="w-7 h-7 text-white" />
        </div>
        <h2 className="auth-title">Patient Registration</h2>
        <p className="auth-subtitle">Join the digital vision therapy revolution</p>
      </div>

      <AnimatePresence>
        {error && (
         <motion.div 
  key="signup"
  initial={{ opacity: 0, y: 30 }}
  animate={{ opacity: 1, y: 0 }}
  exit={{ opacity: 0, y: -30 }}
  
  layout={false}
  className="auth-card signup-card"
></motion.div>
        )}
      </AnimatePresence>

      <form onSubmit={handleSignUp} className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div className="input-wrapper">
            <User className="input-icon" />
            <input 
              placeholder="Full Name"
              value={signUpData.name}
              onChange={(e) => setSignUpData({...signUpData, name: e.target.value})}
              className="auth-input"
              required
            />
          </div>

          <div className="input-wrapper">
            <Mail className="input-icon" />
            <input 
              type="email"
              placeholder="Email Address"
              value={signUpData.email}
              onChange={(e) => setSignUpData({...signUpData, email: e.target.value})}
              className="auth-input"
              required
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="input-wrapper">
            <Phone className="input-icon" />
            <input 
              placeholder="Phone Number"
              value={signUpData.phone}
              onChange={(e) => setSignUpData({...signUpData, phone: e.target.value})}
              className="auth-input"
              required
            />
          </div>

          <div className="input-wrapper">
            <Calendar className="input-icon" />
            <input 
              type="number"
              placeholder="Age"
              value={signUpData.age}
              onChange={(e) => setSignUpData({...signUpData, age: e.target.value})}
              className="auth-input"
              required
            />
          </div>
        </div>

        <div className="input-wrapper">
          <Lock className="input-icon" />
          <input 
            type={showPassword ? "text" : "password"}
            placeholder="Password (min 8 chars)"
            value={signUpData.password}
            onChange={(e) => setSignUpData({...signUpData, password: e.target.value})}
            className="auth-input"
            required
          />
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            className="password-toggle"
          >
            {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
          </button>
        </div>

        <div>
          <label className="plan-label">Select Plan</label>
          <div className="plan-grid">
            {(['trial', 'autopilot', 'hybrid'] as Plan[]).map(p => (
              <motion.button
                key={p}
                type="button"
                onClick={() => setSignUpData({...signUpData, plan: p})}
                className={cn(
                  "plan-option",
                  signUpData.plan === p && "plan-option-active"
                )}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                {p}
              </motion.button>
            ))}
          </div>
        </div>

        <motion.button 
          type="submit"
          className="classic-btn w-full text-center justify-center btn-primary"
        >
          Proceed to Payment
        </motion.button>
        
        <div className="text-center">
          <button 
            type="button"
            onClick={() => setView('login')}
            className="auth-back-link"
          >
            ← Back to Login
          </button>
        </div>
      </form>
    </motion.div>
  );

  // Payment View
  const PaymentView = () => {
    const selectedPlan = PLAN_DETAILS[signUpData.plan];
    
    return (
      <motion.div 
        key="payment"
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -30 }}
        transition={{ type: "spring", stiffness: 100 }}
        className="auth-card"
      >
        <div className="flex items-center gap-3 mb-6">
          <motion.button 
            onClick={() => setView('signup')}
            className="auth-back-btn"
            whileHover={{ x: -3 }}
            whileTap={{ scale: 0.9 }}
          >
            <ArrowRight className="w-5 h-5 rotate-180" />
          </motion.button>
          <div className="payment-icon">
            <CreditCard className="w-5 h-5 text-white" />
          </div>
          <h2 className="text-2xl font-black text-white tracking-tight">Complete Payment</h2>
        </div>
        
        <div className="plan-summary">
          <div className="flex justify-between items-center mb-3">
            <div>
              <div className="plan-summary-label">Selected Plan</div>
              <div className="plan-summary-value uppercase mt-1">{signUpData.plan}</div>
            </div>
            <div className="text-right">
              <div className="plan-summary-label">Price</div>
              <div className="plan-summary-price">{selectedPlan.price}</div>
            </div>
          </div>
          <div className="plan-summary-duration">
            <Calendar className="w-3 h-3" />
            <span>{selectedPlan.duration} access</span>
          </div>
        </div>

        <form onSubmit={handlePayment} className="space-y-4">
          <div>
            <label className="payment-label">Card Number</label>
            <input 
              placeholder="1234 5678 9012 3456" 
              className="payment-input"
              required 
            />
          </div>
          
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="payment-label">Expiry Date</label>
              <input placeholder="MM/YY" className="payment-input" required />
            </div>
            <div>
              <label className="payment-label">CVC</label>
              <input placeholder="123" className="payment-input" required />
            </div>
          </div>

          <motion.button 
            type="submit"
            className="classic-btn w-full payment-submit-btn"
            whileHover={{ scale: 1.02, y: -2 }}
            whileTap={{ scale: 0.98 }}
          >
            Pay {selectedPlan.price}
          </motion.button>
          
          <div className="secure-badge">
            <Shield className="w-3 h-3" />
            <span>Secure payment powered by V Sight</span>
          </div>
          
          <button 
            type="button"
            onClick={() => setView('signup')}
            className="payment-cancel-btn"
          >
            Cancel & Go Back
          </button>
        </form>
      </motion.div>
    );
  };

  // Success View
  const SuccessView = () => (
    <motion.div 
      key="success"
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ type: "spring", stiffness: 100 }}
      className="auth-card text-center"
    >
      <motion.div
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ type: "spring", stiffness: 200, delay: 0.2 }}
        className="success-icon mx-auto"
      >
        <CheckCircle className="w-20 h-20 text-emerald-400" />
      </motion.div>
      
      <motion.h2 
        className="auth-title"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
      >
        Welcome to V Sight!
      </motion.h2>
      
      <motion.p 
        className="auth-subtitle"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.4 }}
      >
        Your account has been successfully provisioned.
      </motion.p>
      
      <motion.div 
        className="mr-card"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
      >
        <div className="mr-card-label">Your MR Number</div>
        <div className="mr-card-value">{createdMR}</div>
        <div className="mr-card-hint">Please save this number for future reference</div>
      </motion.div>
      
      <motion.div 
        className="redirect-message"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.6 }}
      >
        Redirecting to Dashboard...
      </motion.div>
      
      {error && (
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="error-message text-center"
        >
          {error}
        </motion.div>
      )}
      
      <div className="space-y-3">
        <motion.button 
          onClick={async () => {
            const success = await login(signUpData.email, signUpData.password);
            if (!success) setError('Auto-login failed. Please use the login screen.');
          }}
          className="classic-btn w-full auth-btn"
          whileHover={{ scale: 1.02, y: -2 }}
          whileTap={{ scale: 0.98 }}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.7 }}
        >
          Enter Dashboard Now
        </motion.button>
      </div>
    </motion.div>
  );

  return (
    <div className="auth-container">
      <div className="auth-bg-animation">
        <div className="auth-bg-blob bg-blob-1" />
        <div className="auth-bg-blob bg-blob-2" />
        <div className="auth-bg-blob bg-blob-3" />
      </div>
      
      <AnimatePresence mode="wait">
        {view === 'login' && <LoginView />}
        {view === 'signup' && <SignUpView />}
        {view === 'payment' && <PaymentView />}
        {view === 'success' && <SuccessView />}
      </AnimatePresence>
    </div>
  );
};