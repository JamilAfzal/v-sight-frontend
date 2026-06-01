import React, { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Video, Mic, MicOff, VideoOff, PhoneOff, Settings, 
  MessageSquare, Users, AlertCircle, RefreshCw, 
  Monitor, Headphones, HelpCircle, CheckCircle, 
  Clock, Save, FileText, ChevronRight, Play,
  BarChart, Star, Send, Layout, Maximize2
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { Appointment } from '../types/index';
import { cn } from '../lib/utils';

interface Props {
  appointment: Appointment;
  onClose: () => void;
}

export const VideoConsultation: React.FC<Props> = ({ appointment, onClose }) => {
  const { user, updateAppointment, sendNotification } = useAuth();
  const isDoctor = 'employeeId' in user!;
  
  const [status, setStatus] = useState(appointment.status);
  const [countdown, setCountdown] = useState<string | null>(null);
  const [meetingUrl, setMeetingUrl] = useState(appointment.meetLink || '');
  const [consentGiven, setConsentGiven] = useState<boolean | null>(null);
  const [showConsentModal, setShowConsentModal] = useState(false);
  const [notes, setNotes] = useState(appointment.notes || '');
  const [lastSaved, setLastSaved] = useState<string | null>(null);
  const [inactivityTimer, setInactivityTimer] = useState(0);
  const [showInactivityPopup, setShowInactivityPopup] = useState(false);
  const [disconnectTimer, setDisconnectTimer] = useState(0);
  const [isRecording, setIsRecording] = useState(false);
  
  const [showFeedback, setShowFeedback] = useState(false);
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');
  
  const inactivityRef = useRef<number>();
  const autoSaveRef = useRef<number>();

  const generateMeetLink = () => {
    const chars = 'abcdefghijklmnopqrstuvwxyz';
    const segment = () => Array.from({length: 3}, () => chars[Math.floor(Math.random() * chars.length)]).join('');
    return `https://meet.google.com/${segment()}-${segment()}-${segment()}`;
  };

  // 1. Acceptance Window Logic
  const canAccept = useCallback(() => {
    const now = new Date();
    const startTime = new Date(appointment.requestedTime);
    const diff = (startTime.getTime() - now.getTime()) / 60000;
    // Window: 15 mins before to 30 mins after
    return diff <= 15 && diff >= -30;
  }, [appointment.requestedTime]);

  // 2. Countdown Timer (Last 5 mins)
  useEffect(() => {
    const timer = setInterval(() => {
      const now = new Date();
      const startTime = new Date(appointment.requestedTime);
      const diffMs = startTime.getTime() - now.getTime();
      const diffMins = diffMs / 60000;

      if (diffMins > 0 && diffMins <= 5) {
        const secs = Math.floor((diffMs % 60000) / 1000);
        const mins = Math.floor(diffMins);
        setCountdown(`${mins}:${secs.toString().padStart(2, '0')}`);
      } else if (diffMins <= 0 && status === 'READY') {
        setCountdown("Ready to Start");
      } else {
        setCountdown(null);
      }
    }, 1000);
    return () => clearInterval(timer);
  }, [appointment.requestedTime, status]);

  // 3. Auto-save Notes (30s)
  useEffect(() => {
    if (!isDoctor || status !== 'IN_PROGRESS') return;
    autoSaveRef.current = window.setInterval(() => {
      updateAppointment(appointment.id, { notes });
      setLastSaved(new Date().toLocaleTimeString());
    }, 30000);
    return () => clearInterval(autoSaveRef.current);
  }, [notes, isDoctor, status, appointment.id]);

  // 4. Inactivity Detection
  useEffect(() => {
    if (status !== 'IN_PROGRESS') return;
    const interval = setInterval(() => {
      setInactivityTimer(prev => prev + 1);
    }, 60000); // Check every minute

    return () => clearInterval(interval);
  }, [status]);

  useEffect(() => {
    if (inactivityTimer === 0) setShowInactivityPopup(false);
    if (inactivityTimer === 1) setShowInactivityPopup(true); // Popup immediately for demo
    if (inactivityTimer === 10) {
      handleEndSession('INTERRUPTED');
    }
  }, [inactivityTimer]);

  const handleAccept = () => {
    if (!canAccept()) {
      alert("Doctor Acceptance window: 15 min before to 30 mins after scheduled time.");
      return;
    }
    const link = generateMeetLink();
    setMeetingUrl(link);
    updateAppointment(appointment.id, { status: 'ACCEPTED', meetLink: link });
    setStatus('ACCEPTED');
  };

  const handleStartNow = () => {
    const now = new Date();
    const startTime = new Date(appointment.requestedTime);
    const diff = (startTime.getTime() - now.getTime()) / 60000;
    
    if (diff > 5) {
      alert("Start Now available 5 minutes before scheduled time.");
      return;
    }
    
    setShowConsentModal(true);
  };

  const handleJoinSession = (mode: 'doctor' | 'patient') => {
    if (status !== 'IN_PROGRESS' && mode === 'patient') {
      alert("Session has not been started by the doctor yet.");
      return;
    }
    window.open(meetingUrl, '_blank');
  };

  const handleEndSession = (finalStatus: 'COMPLETED' | 'INTERRUPTED' = 'COMPLETED') => {
    updateAppointment(appointment.id, { 
      status: finalStatus, 
      notes,
      feedback: {
        rating: 0,
        comment: '',
        notesStatus: 'complete'
      }
    });
    setStatus(finalStatus);
    setShowFeedback(true);
  };

  const submitFeedback = () => {
    const sentiment = rating >= 4 ? 'positive' : rating >= 3 ? 'neutral' : 'negative';
    const tags = rating >= 4 ? ['Satisfied', 'Helped'] : ['Need Improvement'];
    
    updateAppointment(appointment.id, { 
      feedback: { 
        rating, 
        comment, 
        sentiment, 
        tags,
        engagementScore: isDoctor ? 5 : undefined
      } 
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950 flex flex-col items-center justify-center p-4">
      <div className="max-w-6xl w-full h-[90vh] bg-[#1E293B] rounded-[3rem] border border-white/10 overflow-hidden flex flex-col shadow-2xl">
        
        {/* Header */}
        <div className="p-8 border-b border-white/5 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-indigo-500/10 flex items-center justify-center border border-indigo-500/20">
              <Video className="w-6 h-6 text-indigo-400" />
            </div>
            <div>
              <h2 className="text-xl font-black text-white tracking-tight uppercase">Medical Consultation</h2>
              <p className="text-[10px] font-bold text-slate-500 uppercase tracking-[0.2em]">{appointment.patientName} &bull; {appointment.doctorName}</p>
            </div>
          </div>

          <div className="flex items-center gap-6">
            <div className="px-4 py-2 bg-white/5 rounded-2xl border border-white/10 flex items-center gap-3">
              <Clock className="w-4 h-4 text-slate-400" />
              <div className="font-mono text-white text-sm">
                {new Date(appointment.requestedTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </div>
            </div>

            {countdown && (
              <motion.div 
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className="px-4 py-2 bg-amber-500/10 rounded-2xl border border-amber-500/30 text-amber-500 font-black text-sm flex items-center gap-2"
              >
                <div className="w-2 h-2 rounded-full bg-amber-500 animate-pulse" />
                {countdown}
              </motion.div>
            )}

            <button onClick={onClose} className="p-3 hover:bg-white/5 rounded-xl transition-all">
              <PhoneOff className="w-6 h-6 text-red-500" />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-hidden flex gap-8 p-8">
          
          {/* Main Stage */}
          <div className="flex-1 flex flex-col gap-6">
            <div className="flex-1 bg-slate-900 rounded-[2.5rem] relative overflow-hidden group border border-white/5">
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent z-10" />
              
              {/* Status Messages */}
              <div className="absolute inset-0 flex flex-col items-center justify-center z-20 text-center px-10">
                <AnimatePresence mode="wait">
                  {status === 'PENDING_ACCEPT' && (
                    <motion.div 
                      key="pending"
                      initial={{ y: 20, opacity: 0 }}
                      animate={{ y: 0, opacity: 1 }}
                      exit={{ y: -20, opacity: 0 }}
                      className="space-y-6"
                    >
                      <div className="w-20 h-20 bg-indigo-500/20 rounded-full flex items-center justify-center border border-indigo-500/30 mx-auto animate-bounce">
                        <Video className="w-10 h-10 text-indigo-400" />
                      </div>
                      <h3 className="text-2xl font-black text-white">Wait for Doctor's Call</h3>
                      <p className="text-slate-500 text-sm max-w-sm mx-auto">The session link will appear here once the doctor confirms the appointment.</p>
                      {isDoctor && (
                        <button 
                          onClick={handleAccept}
                          className="px-8 py-4 bg-indigo-500 text-white rounded-2xl font-black uppercase tracking-widest hover:scale-105 transition-all shadow-xl shadow-indigo-500/20"
                        >
                          Accept Appointment
                        </button>
                      )}
                    </motion.div>
                  )}

                  {status === 'ACCEPTED' && (
                     <motion.div 
                      key="accepted"
                      initial={{ y: 20, opacity: 0 }}
                      animate={{ y: 0, opacity: 1 }}
                      className="space-y-6"
                    >
                      <div className="w-20 h-20 bg-emerald-500/20 rounded-full flex items-center justify-center border border-emerald-500/30 mx-auto">
                        <CheckCircle className="w-10 h-10 text-emerald-400" />
                      </div>
                      <h3 className="text-2xl font-black text-white">Appointment Confirmed</h3>
                      <p className="text-slate-500 text-sm max-w-sm mx-auto">Waiting for the session to start. You can join 5 minutes before the time.</p>
                      {isDoctor && (
                        <button 
                          onClick={handleStartNow}
                          className="px-8 py-4 bg-emerald-500 text-white rounded-2xl font-black uppercase tracking-widest hover:scale-105 transition-all shadow-xl shadow-emerald-500/20"
                        >
                          Start Now
                        </button>
                      )}
                    </motion.div>
                  )}

                  {status === 'READY' && (
                     <motion.div 
                      key="ready"
                      initial={{ y: 20, opacity: 0 }}
                      animate={{ y: 0, opacity: 1 }}
                      className="space-y-6"
                    >
                      <h3 className="text-2xl font-black text-white">Session Ready</h3>
                      <p className="text-slate-500 text-sm mx-auto">Doctor is preparing the medical room.</p>
                      {isDoctor ? (
                        <button 
                          onClick={handleStartNow}
                          className="px-8 py-4 bg-indigo-500 text-white rounded-2xl font-black uppercase tracking-widest"
                        >
                          Launch Room
                        </button>
                      ) : (
                        <div className="flex items-center gap-3 justify-center text-amber-500 font-bold uppercase tracking-widest animate-pulse">
                          <AlertCircle className="w-4 h-4" />
                          Waiting for doctor to open
                        </div>
                      )}
                    </motion.div>
                  )}

                  {status === 'IN_PROGRESS' && (
                     <motion.div 
                      key="active"
                      initial={{ scale: 1.1, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      className="space-y-6"
                    >
                      <div className="text-[10px] font-black text-indigo-400 uppercase tracking-[0.5em] mb-4">Live Session</div>
                      <h3 className="text-3xl font-black text-white">{isDoctor ? 'Patient Joined' : 'Consulting Dr. Ahmed'}</h3>
                      <div className="flex gap-4">
                        <button 
                          onClick={() => handleJoinSession(isDoctor ? 'doctor' : 'patient')}
                          className="px-8 py-4 bg-emerald-500 text-white rounded-2xl font-black uppercase tracking-widest flex items-center gap-3 hover:scale-105 transition-all"
                        >
                          <Video className="w-5 h-5" />
                          Enter Meeting Room
                        </button>
                        <button 
                          onClick={() => handleEndSession()}
                          className="px-8 py-4 bg-red-500/20 text-red-500 border border-red-500/20 rounded-2xl font-black uppercase tracking-widest"
                        >
                          End Session
                        </button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Toolbar */}
              <div className="absolute bottom-8 left-1/2 -translate-x-1/2 z-30 flex items-center gap-4 bg-black/40 backdrop-blur-xl p-3 rounded-3xl border border-white/10 opacity-0 group-hover:opacity-100 transition-all">
                <button className="w-12 h-12 rounded-2xl bg-white/5 flex items-center justify-center text-white hover:bg-white/10"><Mic className="w-5 h-5" /></button>
                <button className="w-12 h-12 rounded-2xl bg-white/5 flex items-center justify-center text-white hover:bg-white/10"><Video className="w-5 h-5" /></button>
                <button className="w-12 h-12 rounded-2xl bg-white/5 flex items-center justify-center text-white hover:bg-white/10"><Monitor className="w-5 h-5" /></button>
                <div className="w-px h-8 bg-white/10 mx-2" />
                <button className="w-12 h-12 rounded-2xl bg-red-500/80 flex items-center justify-center text-white hover:bg-red-500"><PhoneOff className="w-5 h-5" /></button>
              </div>
            </div>

            {/* Technical Fallback Area */}
            <div className="grid grid-cols-4 gap-4">
               {[
                 { id: 'refresh', label: 'Refresh', icon: RefreshCw },
                 { id: 'new-link', label: 'New Link', icon: Send },
                 { id: 'audio-only', label: 'Audio Only', icon: Headphones },
                 { id: 'support', label: 'Support', icon: HelpCircle }
               ].map(tool => (
                 <button 
                  key={tool.id} 
                  className="p-4 bg-white/5 rounded-2xl border border-white/5 hover:bg-white/10 transition-all flex flex-col items-center gap-2 group"
                 >
                   <tool.icon className="w-4 h-4 text-slate-500 group-hover:text-white" />
                   <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{tool.label}</span>
                 </button>
               ))}
            </div>
          </div>

          {/* Sidebar: Notes/Chat */}
          {isDoctor && (
            <div className="w-80 flex flex-col gap-6">
              <div className="flex-1 bg-white/[0.03] rounded-[2.5rem] border border-white/5 flex flex-col overflow-hidden">
                <div className="p-6 border-b border-white/5 flex items-center justify-between bg-white/[0.02]">
                  <div className="flex items-center gap-3">
                    <FileText className="w-5 h-5 text-indigo-400" />
                    <span className="text-sm font-black text-white uppercase tracking-widest">Session Notes</span>
                  </div>
                  {lastSaved && (
                    <div className="flex items-center gap-1.5 text-emerald-500 text-[8px] font-black uppercase">
                      <CheckCircle className="w-3 h-3" />
                      Saved {lastSaved}
                    </div>
                  )}
                </div>
                
                <div className="flex-1 p-6 space-y-6 overflow-y-auto">
                   <div className="flex flex-wrap gap-2">
                     {['Improvement', 'No Change', 'Follow-up', 'Prescription'].map(tag => (
                       <button 
                        key={tag}
                        onClick={() => setNotes(prev => prev + `\n[${tag}] `)}
                        className="px-3 py-1.5 bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 rounded-full text-[9px] font-black uppercase hover:bg-indigo-500 hover:text-white transition-all"
                       >
                         {tag}
                       </button>
                     ))}
                   </div>
                   <textarea 
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Type medical notes here... Auto-saves every 30s."
                    className="w-full h-full bg-transparent border-0 focus:ring-0 text-slate-300 text-sm font-medium resize-none placeholder:text-slate-600 outline-none p-0"
                   />
                </div>
              </div>

              <div className="bg-white/[0.03] p-6 rounded-[2rem] border border-white/5 space-y-4">
                 <div className="flex items-center justify-between">
                    <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Patient Activity</span>
                    <div className="text-[10px] font-black text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded uppercase tracking-widest">Active</div>
                 </div>
                 <div className="space-y-3">
                    <div className="flex items-center gap-3 text-[10px] font-bold text-slate-400">
                       <Layout className="w-3.5 h-3.5" />
                       Viewed Exercise #4
                    </div>
                    <div className="flex items-center gap-3 text-[10px] font-bold text-slate-400">
                       <Maximize2 className="w-3.5 h-3.5" />
                       Full Screen Mode
                    </div>
                 </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Consent Modal */}
      <AnimatePresence>
        {showConsentModal && (
          <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="max-w-md w-full bg-[#1E293B] p-10 rounded-[3rem] border border-white/10 text-center"
            >
              <div className="w-16 h-16 bg-indigo-500/10 rounded-full flex items-center justify-center mx-auto mb-6 border border-indigo-500/20">
                <AlertCircle className="w-8 h-8 text-indigo-400" />
              </div>
              <h3 className="text-xl font-black text-white mb-4 uppercase tracking-tight">Session Recording Consent</h3>
              <p className="text-slate-400 text-sm mb-8 font-medium">As part of our commitment to quality healthcare and research, this session may be recorded. Records are encrypted and kept for 1 year.</p>
              <div className="flex flex-col gap-3">
                <button 
                  onClick={() => {
                    setIsRecording(true);
                    setConsentGiven(true);
                    setShowConsentModal(false);
                    updateAppointment(appointment.id, { status: 'IN_PROGRESS', isRecording: true, patientConsent: true });
                    setStatus('IN_PROGRESS');
                    handleJoinSession('doctor');
                  }}
                  className="w-full py-4 bg-indigo-500 text-white rounded-2xl font-black uppercase tracking-widest shadow-xl shadow-indigo-500/20"
                >
                  I Consent (Start Session)
                </button>
                <button 
                  onClick={() => {
                    setIsRecording(false);
                    setConsentGiven(false);
                    setShowConsentModal(false);
                    updateAppointment(appointment.id, { status: 'IN_PROGRESS', isRecording: false, patientConsent: false });
                    setStatus('IN_PROGRESS');
                    handleJoinSession('doctor');
                  }}
                  className="w-full py-4 bg-white/5 text-slate-400 rounded-2xl font-black uppercase tracking-widest hover:text-white"
                >
                  I Do Not Consent
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Inactivity Popup */}
      <AnimatePresence>
        {showInactivityPopup && (
          <div className="fixed bottom-10 right-10 z-[60]">
             <motion.div 
                initial={{ x: 100, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                className="bg-amber-500 p-8 rounded-3xl shadow-2xl flex items-center gap-6"
             >
                <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center">
                  <Play className="w-6 h-6 text-white animate-pulse" />
                </div>
                <div>
                   <h4 className="text-white font-black uppercase tracking-tight">Are you still there?</h4>
                   <p className="text-white/80 text-xs font-bold">Session will end in 8 minutes if no activity detected.</p>
                </div>
                <button 
                  onClick={() => setInactivityTimer(0)}
                  className="px-6 py-3 bg-white text-amber-500 rounded-xl font-black uppercase text-xs"
                >
                  I'm Here
                </button>
             </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Feedback Modal */}
      <AnimatePresence>
        {showFeedback && (
          <div className="fixed inset-0 z-[70] flex items-center justify-center p-4 bg-black/90 backdrop-blur-md">
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="max-w-xl w-full bg-[#1E293B] p-10 rounded-[4rem] border border-white/10 text-center"
            >
              <div className="text-[10px] font-black text-indigo-400 uppercase tracking-[0.5em] mb-4">Post-Session Evaluation</div>
              <h3 className="text-3xl font-black text-white mb-2 tracking-tight">How was your session?</h3>
              <p className="text-slate-500 text-sm mb-10 italic">Your feedback helps us improve clinical outcomes.</p>
              
              <div className="flex justify-center gap-4 mb-10">
                 {[1,2,3,4,5].map(s => (
                   <button 
                    key={s} 
                    onClick={() => setRating(s)}
                    className={cn(
                      "w-16 h-16 rounded-3xl flex items-center justify-center transition-all border",
                      rating >= s ? "bg-amber-500 border-amber-400 text-white shadow-xl shadow-amber-500/20 scale-110" : "bg-white/5 border-white/5 text-slate-500 hover:border-white/20"
                    )}
                   >
                     <Star className={cn("w-8 h-8", rating >= s ? "fill-white" : "fill-transparent")} />
                   </button>
                 ))}
              </div>

              <textarea 
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Any specific comments? We use AI to analyze patient sentiment."
                className="w-full h-32 bg-white/5 rounded-3xl border border-white/10 p-6 text-white text-sm outline-none focus:border-indigo-500 mb-8"
              />

              <div className="flex gap-4">
                <button 
                  onClick={submitFeedback}
                  className="flex-1 py-5 bg-indigo-500 text-white rounded-3xl font-black uppercase tracking-[0.2em] shadow-2xl shadow-indigo-500/20 hover:scale-[1.02] transition-all"
                >
                  Submit & Close
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
