import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useAuth } from '../../context/AuthContext';
import { 
  Gamepad2, Calendar, Eye, Activity, Award, 
  ChevronRight, Play, History, Target, LineChart as LineChartIcon,
  X, Clock, MapPin, User, Settings as SettingsIcon, Save, Search, AlertCircle
} from 'lucide-react';
import { 
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, 
  ResponsiveContainer 
} from 'recharts';
import { GAMES } from '../../constants/index';
import { cn } from '../../lib/utils';
import FruitPop from '../../components/games/FruitPop';
import { GameSession, Patient, Appointment, AppointmentStatus } from '../../types/index';
import { VideoConsultation } from '../../components/VideoConsultation';

import VisionSudoku from '../../components/games/VisionSudoku';
import FindTheGhost from '../../components/games/FindTheGhost';
import ShapeMemoryPalace from '../../components/games/ShapeMemoryPalace';
import MazeNavigator from '../../components/games/MazeNavigator';

export const PatientPortal: React.FC<{ activeTab: string }> = ({ activeTab }) => {
  const { user, staff, appointments, addAppointment, updatePatient, updateAppointment } = useAuth();
  const patient = user as Patient;
  const [playingGame, setPlayingGame] = useState<string | null>(null);
  const [isBooking, setIsBooking] = useState(false);
  const [bookingStep, setBookingStep] = useState(1);
  const [selectedDoctorId, setSelectedDoctorId] = useState<string | null>(null);
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [selectedTime, setSelectedTime] = useState<string | null>(null);
  const [activeConsultation, setActiveConsultation] = useState<Appointment | null>(null);

  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState('All');

  if (!patient) return <div className="p-20 text-center font-bold text-slate-500">Loading profile...</div>;

  const patientAppointments = appointments.filter(a => a.patientId === patient.id);

  if (playingGame) {
     const ageGroup = patient.age <= 12 ? 'child' : 'teen';
     const isSupervised = patient.plan === 'hybrid';

     const handleGameExit = (stats?: any) => {
       if (stats) {
         const newSession: GameSession = {
           id: Math.random().toString(36).substr(2, 9),
           gameId: playingGame,
           name: GAMES.find(g => g.id === playingGame)?.name || 'Therapy Session',
           date: new Date().toISOString(),
           score: stats.score || 0,
           accuracy: stats.accuracy || 100,
           duration: stats.duration || 300
         };
         updatePatient({ ...patient, sessions: [newSession, ...patient.sessions] });
       }
       setPlayingGame(null);
     };

     if (playingGame === 'fruit-pop') {
       return <FruitPop onExit={handleGameExit} isSupervised={isSupervised} initialAgeGroup={ageGroup as any} />;
     }
     if (playingGame === 'maze-navigator') {
       return <MazeNavigator onExit={handleGameExit} />;
     }
     if (playingGame === 'find-the-ghost') {
       return <FindTheGhost onExit={handleGameExit} initialAgeGroup={ageGroup} />;
     }
     if (playingGame === 'shape-palace' || playingGame === 'shape-memory') {
       return <ShapeMemoryPalace onExit={handleGameExit} />;
     }
     if (playingGame === 'vision-sudoku') {
       return <VisionSudoku onExit={handleGameExit} />;
     }
     
     // Fallback Simulation
     const game = GAMES.find(g => g.id === playingGame);
     return (
       <div className="fixed inset-0 z-50 bg-[#0F172A] flex flex-col items-center justify-center p-6">
         <div className="max-w-4xl w-full h-[80vh] bg-[#1E293B] rounded-[3rem] border border-white/10 flex flex-col items-center justify-center relative overflow-hidden">
            <div className={`w-24 h-24 rounded-3xl ${game?.color.split(' ')[1]} flex items-center justify-center mb-8`}>
               {game && <game.icon className="w-12 h-12 text-white" />}
            </div>
            <h2 className="text-4xl font-black text-white mb-4">{game?.name}</h2>
            <p className="text-slate-400 font-bold mb-12 uppercase tracking-widest italic">Simulation in progress...</p>
            
            <div className="flex gap-4">
               <button 
                onClick={() => {
                  const newSession = {
                    id: Math.random().toString(36).substr(2, 9),
                    gameId: playingGame,
                    name: game?.name || 'Unknown',
                    date: new Date().toISOString(),
                    score: Math.floor(Math.random() * 2000) + 1000,
                    accuracy: 80 + Math.floor(Math.random() * 20),
                    duration: 300
                  };
                  updatePatient({ ...patient, sessions: [newSession, ...patient.sessions] });
                  setPlayingGame(null);
                }}
                className="px-10 py-5 bg-indigo-500 text-white rounded-2xl font-black text-lg shadow-xl shadow-indigo-500/20 hover:scale-105 active:scale-95 transition-all"
               >
                 Complete Session
               </button>
               <button onClick={() => setPlayingGame(null)} className="px-10 py-5 bg-white/5 text-slate-500 rounded-2xl font-black text-lg">
                 Quit Game
               </button>
            </div>
         </div>
       </div>
     );
  }

  const selectedDoctor = staff.find(s => s.id === selectedDoctorId);

  const getAvailableDates = (doctorId: string) => {
    const doc = staff.find(s => s.id === doctorId);
    if (!doc) return [];
    
    const dates = [];
    const now = new Date();
    
    for (let i = 0; i < 14; i++) {
      const d = new Date(now);
      d.setDate(now.getDate() + i);
      
      // Cutoff check: if current time > 5PM today, disable today
      if (i === 0 && now.getHours() >= 17) continue;

      const dayName = d.toLocaleDateString('en-US', { weekday: 'long' });
      const availability = doc.availability.find(a => a.day === dayName);
      
      // Logic for specific schedule overrides or general availability
      if (availability || (doc.schedule && doc.schedule[d.toISOString().split('T')[0]])) {
        dates.push(d.toISOString().split('T')[0]);
      }
    }
    return dates;
  };

  const getSlotsForDate = (doctorId: string, dateStr: string) => {
    const doc = staff.find(s => s.id === doctorId);
    if (!doc) return [];

    const slots: { time: string; booked: boolean }[] = [];
    const targetDate = new Date(dateStr);
    const dayName = targetDate.toLocaleDateString('en-US', { weekday: 'long' });
    const availability = doc.availability.find(a => a.day === dayName);

    if (!availability) return [];

    const [startH, startM] = availability.startTime.split(':').map(Number);
    const [endH, endM] = availability.endTime.split(':').map(Number);

    let current = new Date(targetDate);
    current.setHours(startH, startM, 0, 0);
    const end = new Date(targetDate);
    end.setHours(endH, endM, 0, 0);

    while (current < end) {
      const slotISO = current.toISOString();
      const isBooked = appointments.some(app => 
        app.doctorId === doctorId && 
        app.status !== 'CANCELLED' && 
        new Date(app.requestedTime).getTime() === current.getTime()
      );

      // Only include slots in the future
      if (current > new Date()) {
        slots.push({ time: slotISO, booked: isBooked });
      }

      current.setMinutes(current.getMinutes() + doc.slotDuration + doc.bufferBetweenSlots);
    }
    return slots;
  };

  const handleConfirmBooking = () => {
    if (!selectedDoctor || !selectedTime) return;
    
    const fee = selectedDoctor.feeByTier?.[patient.plan as keyof typeof selectedDoctor.feeByTier] ?? selectedDoctor.feePerSession;
    
    const newApp: Appointment = {
      id: "app_" + Math.random().toString(36).substr(2, 9),
      patientId: patient.id,
      patientName: patient.name,
      doctorId: selectedDoctor.id,
      doctorName: selectedDoctor.name,
      requestedTime: selectedTime,
      status: 'PENDING_ACCEPT',
      notes: 'Vision therapy consultation',
      fee: fee,
      rescheduleCount: 0
    };

    addAppointment(newApp);
    setBookingStep(5);
  };

  const resetBooking = () => {
    setIsBooking(false);
    setTimeout(() => {
      setBookingStep(1);
      setSelectedDoctorId(null);
      setSelectedDate(null);
      setSelectedTime(null);
    }, 300);
  };

  const renderDashboard = () => (
    <div className="space-y-10">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {/* Progress Chart */}
        <div className="md:col-span-2 bg-[#1E293B] p-8 rounded-[2.5rem] border border-white/5 shadow-2xl">
          <div className="flex items-center justify-between mb-8">
            <h3 className="text-xl font-black text-white flex items-center gap-2">
              <LineChartIcon className="w-6 h-6 text-indigo-400" />
              Vision Improvement Trend
            </h3>
            <span className="text-[10px] font-black uppercase text-slate-500 tracking-widest">Acuity vs Time</span>
          </div>
          <div className="h-[250px]">
            {patient.sessions.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={patient.sessions.map((s, i) => ({ day: i + 1, score: s.score }))}>
                  <defs>
                    <linearGradient id="colorScore" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#818cf8" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="#818cf8" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(255,255,255,0.05)" />
                  <XAxis dataKey="day" stroke="#475569" fontSize={11} />
                  <YAxis stroke="#475569" fontSize={11} />
                  <Tooltip contentStyle={{ backgroundColor: '#1E293B', border: 'none', borderRadius: '16px' }} />
                  <Area type="monotone" dataKey="score" stroke="#818cf8" strokeWidth={3} fillOpacity={1} fill="url(#colorScore)" />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-slate-500 gap-4">
                 <Activity className="w-12 h-12 opacity-20" />
                 <p className="font-bold text-xs">No therapy data yet. Start your first session!</p>
              </div>
            )}
          </div>
        </div>

        {/* Quick Stats */}
        <div className="space-y-6">
          <div className={cn(
            "p-8 rounded-[2.5rem] text-white shadow-2xl relative overflow-hidden",
            patient.plan === 'hybrid' ? "bg-gradient-to-br from-purple-600 to-indigo-700" : "bg-gradient-to-br from-indigo-600 to-blue-700"
          )}>
            <div className="relative z-10">
              <div className="text-[10px] font-black uppercase tracking-widest mb-1 opacity-80">Current Plan</div>
              <div className="text-3xl font-black mb-4 uppercase tracking-tight">{patient.plan}</div>
              <div className="w-full bg-white/10 h-1.5 rounded-full overflow-hidden">
                <div className="w-[80%] h-full bg-white rounded-full" />
              </div>
              <div className="mt-2 text-[10px] font-bold text-white/60">Expires in 12 days</div>
            </div>
          </div>
          
          <div className="bg-[#1E293B] p-8 rounded-[2.5rem] border border-white/5 shadow-2xl">
            <h4 className="text-xs font-black uppercase tracking-widest text-slate-500 mb-4">Baseline Acuity</h4>
            <div className="text-4xl font-black text-white">{patient.vaHistory[0]?.value || 'N/A'}</div>
            {patient.vaHistory.length > 1 && (
              <p className="text-[10px] text-emerald-400 font-bold mt-2 flex items-center gap-1">
                <Activity className="w-3 h-3" /> Improved from baseline
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Therapy Catalog Preview */}
      <section>
        <div className="flex items-center justify-between mb-8">
          <h3 className="text-2xl font-black text-white tracking-tight">Today's Therapy Games</h3>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {GAMES.slice(0, 3).map((game) => (
            <div 
              key={game.id}
              onClick={() => setPlayingGame(game.id)}
              className="group bg-[#1E293B] rounded-[2.5rem] overflow-hidden border border-white/5 hover:border-indigo-500/50 transition-all cursor-pointer"
            >
              <div className="h-40 relative">
                <img src={game.image} alt={game.name} className="w-full h-full object-cover opacity-60 transition-transform group-hover:scale-110" />
                <div className="absolute inset-0 bg-gradient-to-t from-[#1E293B] to-transparent" />
                <div className={cn("absolute bottom-4 left-6 p-3 rounded-2xl", game.color.split(' ')[1])}>
                  <game.icon className="w-6 h-6 text-white" />
                </div>
              </div>
              <div className="p-8">
                <h4 className="text-lg font-black text-white mb-2 leading-tight">{game.name}</h4>
                <div className="flex items-center gap-2 text-indigo-400 text-[10px] font-black uppercase tracking-widest">
                  Launch Therapy <ChevronRight className="w-4 h-4" />
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );

  const renderAppointments = () => (
    <div className="space-y-8">
       <div className="flex items-center justify-between">
          <h3 className="text-3xl font-black text-white tracking-tight">Your Schedule</h3>
          <button 
            onClick={() => setIsBooking(true)}
            className="bg-indigo-500 text-white px-6 py-3 rounded-2xl font-black text-xs uppercase tracking-widest hover:scale-105 transition-all shadow-xl shadow-indigo-500/20"
          >
            Book New Session
          </button>
       </div>
       
       <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {patientAppointments.length > 0 ? patientAppointments.sort((a,b) => new Date(b.requestedTime).getTime() - new Date(a.requestedTime).getTime()).map(app => (
            <div key={app.id} className="bg-[#1E293B] p-8 rounded-[3rem] border border-white/5 shadow-2xl relative overflow-hidden group">
               <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/5 blur-3xl rounded-full" />
               <div className="flex items-center justify-between mb-8 relative z-10">
                  <div className="flex items-center gap-4">
                     <div className="w-14 h-14 rounded-2xl bg-indigo-500/10 flex items-center justify-center text-indigo-400 border border-indigo-500/20 shadow-inner">
                        <History className="w-7 h-7" />
                     </div>
                     <div>
                        <div className="text-lg font-black text-white">{app.doctorName}</div>
                        <div className="text-xs text-slate-500 font-bold uppercase tracking-widest">Consultation</div>
                     </div>
                  </div>
                  <div className={cn(
                    "px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest border",
                    app.status === 'ACCEPTED' || app.status === 'COMPLETED' ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20" : 
                    app.status === 'PENDING_ACCEPT' || app.status === 'BOOKED' ? "bg-amber-500/10 text-amber-400 border-amber-500/20" :
                    "bg-red-500/10 text-red-400 border-red-500/20"
                  )}>
                    {app.status}
                  </div>
               </div>
               
               <div className="space-y-4 mb-8 relative z-10">
                  <div className="flex items-center gap-3 text-slate-300">
                     <Calendar className="w-5 h-5 text-indigo-400" />
                     <span className="font-bold">{new Date(app.requestedTime).toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' })}</span>
                  </div>
                  <div className="flex items-center gap-3 text-slate-300">
                     <Clock className="w-5 h-5 text-indigo-400" />
                     <span className="font-bold">{new Date(app.requestedTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                  </div>
                  {app.status === 'READY' && (
                    <div className="flex items-center gap-3 text-amber-400 p-3 bg-amber-500/5 rounded-xl border border-amber-500/10 shadow-lg shadow-amber-500/5">
                       <AlertCircle className="w-5 h-5 animate-pulse" />
                       <span className="font-black text-[9px] uppercase tracking-widest">Waiting for Doctor to Start</span>
                    </div>
                  )}
                  {app.status === 'IN_PROGRESS' && (
                    <div className="flex items-center gap-3 text-emerald-400 p-3 bg-emerald-500/5 rounded-xl border border-emerald-500/10 shadow-lg shadow-emerald-500/5">
                       <Video className="w-5 h-5 animate-pulse" />
                       <span className="font-black text-[9px] uppercase tracking-widest">Session in Progress</span>
                    </div>
                  )}
               </div>
               
               <button 
                onClick={() => setActiveConsultation(app)}
                className={cn(
                  "w-full p-6 rounded-3xl font-black text-xs uppercase tracking-[0.2em] transition-all shadow-xl",
                  app.status === 'IN_PROGRESS' ? "bg-emerald-500 text-white shadow-emerald-500/20 hover:scale-105" : 
                  app.status === 'READY' ? "bg-amber-500 text-white shadow-amber-500/20 hover:scale-105" :
                  "bg-white text-slate-900 shadow-white/5 hover:bg-slate-100 hover:scale-[1.02]"
                )}
               >
                 {app.status === 'IN_PROGRESS' ? 'Join Live Room' : 
                  app.status === 'READY' ? 'Enter Waiting Room' : 
                  app.status === 'ACCEPTED' ? 'Session Dashboard' : 'View Details'}
               </button>

               {(app.status === 'BOOKED' || app.status === 'PENDING_ACCEPT' || app.status === 'ACCEPTED') && (
                 <button 
                  onClick={() => {
                    if (app.rescheduleCount >= 1) {
                      if (patient.wallet < app.fee) {
                        alert("Insufficient wallet balance for reschedule fee (100% fee applied for 2nd reschedule).");
                        return;
                      }
                      if (!confirm(`This is your 2nd reschedule. A fee of PKR ${app.fee} will be deducted. Proceed?`)) return;
                      updatePatient({ ...patient, wallet: patient.wallet - app.fee });
                    }
                    updateAppointment(app.id, { 
                      status: 'RESCHEDULE_PENDING', 
                      rescheduleCount: app.rescheduleCount + 1 
                    });
                    alert("Reschedule request sent to admin for approval.");
                  }}
                  className="mt-4 w-full p-4 bg-white/5 border border-white/10 rounded-2xl text-[10px] font-black uppercase text-slate-500 tracking-widest hover:text-white"
                 >
                   Request Reschedule {app.rescheduleCount > 0 && `(Fee Applied)`}
                 </button>
               )}
            </div>
          )) : (
            <div className="col-span-full py-20 text-center bg-[#1E293B] rounded-[3rem] border border-dashed border-white/10">
               <Calendar className="w-16 h-16 text-slate-700 mx-auto mb-6" />
               <h4 className="text-xl font-black text-white mb-2">No Upcoming Appointments</h4>
               <p className="text-slate-500 max-w-xs mx-auto">Book a session with our specialists to personalize your therapy journey.</p>
            </div>
          )}
       </div>
    </div>
  );

  const renderTherapy = () => {
    const filteredGames = GAMES.filter(game => {
      const matchesSearch = game.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                           game.description.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesCategory = activeCategory === 'All' || 
                             (activeCategory === 'Acuity' && game.id === 'fruit-pop') ||
                             (activeCategory === 'Focus' && (game.id === 'vision-sudoku' || game.id === 'shape-palace')) ||
                             (activeCategory === 'Peripheral' && game.id === 'maze-navigator');
      return matchesSearch && matchesCategory;
    });

    return (
      <div className="space-y-10">
         <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-8">
            <div>
              <h3 className="text-3xl font-black text-white tracking-tight">Therapy Catalog</h3>
              <p className="text-slate-500 font-bold text-xs uppercase tracking-widest mt-1">Neuro-Visual Training Protocols</p>
            </div>
            
            <div className="flex flex-col md:flex-row gap-4">
               <div className="relative group">
                  <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500 group-focus-within:text-indigo-400 transition-colors" />
                  <input 
                    type="text" 
                    placeholder="Search mission..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-12 pr-4 py-3 bg-white/5 border border-white/10 rounded-2xl text-white text-xs font-bold uppercase tracking-widest outline-none focus:border-indigo-500/50 transition-all w-full md:w-64"
                  />
               </div>
               <div className="flex gap-2 bg-white/5 p-1.5 rounded-2xl border border-white/10 overflow-x-auto no-scrollbar">
                  {['All', 'Acuity', 'Focus', 'Peripheral'].map(f => (
                    <button 
                      key={f} 
                      onClick={() => setActiveCategory(f)}
                      className={cn(
                        "px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all whitespace-nowrap",
                        activeCategory === f ? "bg-indigo-500 text-white shadow-lg" : "text-slate-500 hover:text-white"
                      )}
                    >
                      {f}
                    </button>
                  ))}
               </div>
            </div>
         </div>

         <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            <AnimatePresence mode="popLayout">
              {filteredGames.length > 0 ? filteredGames.map((game) => (
                <motion.div 
                  layout
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  key={game.id}
                  onClick={() => setPlayingGame(game.id)}
                  className="group bg-[#1E293B] rounded-[3rem] overflow-hidden border border-white/5 hover:border-indigo-500/50 transition-all cursor-pointer shadow-2xl relative"
                >
                  <div className="h-48 relative">
                    <img src={game.image} alt={game.name} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700 opacity-60" />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#1E293B] to-transparent opacity-80" />
                    <div className={cn("absolute bottom-6 left-8 p-4 rounded-[1.5rem]", game.color.split(' ')[1])}>
                      <game.icon className="w-7 h-7 text-white" />
                    </div>
                  </div>
                  <div className="p-8">
                    <div className="flex items-center justify-between mb-3">
                      <h4 className="text-2xl font-black text-white tracking-tight">{game.name}</h4>
                      <div className="w-2 h-2 rounded-full bg-emerald-500 shadow-[0_0_8px_#10b981]" />
                    </div>
                    <p className="text-sm text-slate-400 font-medium leading-relaxed mb-8 line-clamp-3">{game.description}</p>
                    <div className="flex items-center justify-between">
                       <div className="flex items-center gap-2 text-indigo-400 text-xs font-black uppercase tracking-widest group-hover:gap-3 transition-all">
                         Start Session <ChevronRight className="w-4 h-4" />
                       </div>
                       <div className="flex gap-1">
                          {[1,2,3].map(i => <div key={i} className="w-1.5 h-1.5 rounded-full bg-indigo-500/20 group-hover:bg-indigo-500/40 transition-colors" />)}
                       </div>
                    </div>
                  </div>
                </motion.div>
              )) : (
                <motion.div 
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="col-span-full py-20 text-center bg-[#1E293B] rounded-[3rem] border border-dashed border-white/10"
                >
                  <Search className="w-12 h-12 text-slate-700 mx-auto mb-4" />
                  <p className="text-slate-500 font-bold uppercase tracking-widest text-xs">No matching protocols found</p>
                </motion.div>
              )}
            </AnimatePresence>
         </div>
      </div>
    );
  };

  const renderVAHistory = () => (
    <div className="space-y-10">
       <div className="flex items-center justify-between mb-8">
          <h3 className="text-3xl font-black text-white tracking-tight">VA Tracking History</h3>
          <button className="bg-white/5 border border-white/10 text-white px-6 py-3 rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-white/10 transition-all">
            Upload Prescription
          </button>
       </div>
       
       <div className="bg-[#1E293B] rounded-[3rem] border border-white/5 shadow-2xl overflow-hidden">
          <table className="w-full">
             <thead>
                <tr className="text-left bg-white/[0.02] border-b border-white/5">
                   <th className="p-8 text-[10px] font-black uppercase text-slate-500 tracking-widest">Date Reported</th>
                   <th className="p-8 text-[10px] font-black uppercase text-slate-500 tracking-widest">Visual Acuity</th>
                   <th className="p-8 text-[10px] font-black uppercase text-slate-500 tracking-widest">Scale Used</th>
                   <th className="p-8 text-[10px] font-black uppercase text-slate-500 tracking-widest">Source</th>
                </tr>
             </thead>
             <tbody className="divide-y divide-white/5">
                {patient.vaHistory.length > 0 ? patient.vaHistory.map((va, idx) => (
                   <tr key={idx} className="hover:bg-white/[0.01] transition-colors">
                      <td className="p-8 text-white font-bold">{new Date(va.date).toLocaleDateString()}</td>
                      <td className="p-8 text-indigo-400 font-black text-xl">{va.value}</td>
                      <td className="p-8 text-slate-400 font-bold uppercase text-xs">{va.scale}</td>
                      <td className="p-8 text-slate-500 text-xs font-medium italic">{idx === 0 ? 'Self-Reported at Signup' : 'Clinical Verification'}</td>
                   </tr>
                )) : (
                   <tr>
                      <td colSpan={4} className="p-20 text-center text-slate-600 font-bold">No history available.</td>
                   </tr>
                )}
             </tbody>
          </table>
       </div>
    </div>
  );

  const renderSettings = () => (
    <div className="max-w-3xl space-y-10">
       <h3 className="text-3xl font-black text-white tracking-tight">Profile Settings</h3>
       
       <div className="bg-[#1E293B] p-10 rounded-[3rem] border border-white/5 shadow-2xl space-y-10">
          <div className="grid grid-cols-2 gap-8">
             <div>
                <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-3">Full Name</label>
                <input value={patient.name} className="w-full p-4 bg-white/5 border border-white/10 rounded-2xl outline-none text-white font-bold" readOnly />
             </div>
             <div>
                <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-3">Email Address</label>
                <input value={patient.email} className="w-full p-4 bg-white/5 border border-white/10 rounded-2xl outline-none text-white font-bold" readOnly />
             </div>
             <div>
                <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-3">Phone Line</label>
                <input defaultValue={patient.phone} className="w-full p-4 bg-white/5 border border-white/10 rounded-2xl outline-none text-white font-bold" />
             </div>
             <div>
                <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-3">Therapy Age Group</label>
                <div className="w-full p-4 bg-indigo-500/10 border border-indigo-500/20 rounded-2xl text-indigo-400 font-black uppercase text-xs tracking-widest">
                   {patient.age <= 12 ? 'Paediatric (Child)' : 'Adult'}
                </div>
             </div>
          </div>
          <button className="flex items-center gap-3 bg-white text-slate-900 px-8 py-4 rounded-2xl font-black text-sm uppercase tracking-widest hover:scale-105 transition-all">
             <Save className="w-5 h-5" /> Save Changes
          </button>
       </div>

       <div className="bg-red-500/5 p-10 rounded-[3rem] border border-red-500/10">
          <h4 className="text-lg font-black text-red-400 mb-2">Danger Zone</h4>
          <p className="text-xs text-red-500/60 font-bold mb-6">Once you deactivate your account, all vision history and clinical records will be permanently archived.</p>
          <button className="text-red-500 font-black text-xs uppercase tracking-widest hover:underline">Deactivate V Sight ID</button>
       </div>
    </div>
  );

  return (
    <>
      <AnimatePresence mode="wait">
        <motion.div
           key={activeTab}
           initial={{ opacity: 0, y: 10 }}
           animate={{ opacity: 1, y: 0 }}
           exit={{ opacity: 0, y: -10 }}
           transition={{ duration: 0.3 }}
        >
          {activeTab === 'dashboard' && renderDashboard()}
          {activeTab === 'therapy' && renderTherapy()}
          {activeTab === 'appointments' && renderAppointments()}
          {activeTab === 'va-history' && renderVAHistory()}
          {activeTab === 'settings' && renderSettings()}
        </motion.div>
      </AnimatePresence>

      {activeConsultation && (
        <VideoConsultation 
          appointment={activeConsultation} 
          onClose={() => setActiveConsultation(null)} 
        />
      )}

      {/* Booking Modal */}
      <AnimatePresence>
        {isBooking && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[60] bg-black/80 backdrop-blur-sm flex items-center justify-center p-6"
          >
             <motion.div 
               initial={{ scale: 0.9, y: 20 }}
               animate={{ scale: 1, y: 0 }}
               className="w-full max-w-2xl bg-[#1E293B] rounded-[3rem] border border-white/10 shadow-2xl overflow-hidden"
             >
                <div className="p-8 border-b border-white/5 flex items-center justify-between bg-[#1E293B]/80 backdrop-blur-md sticky top-0 z-10">
                   <div>
                     <h3 className="text-2xl font-black text-white tracking-tight">Vision Session Booking</h3>
                     <p className="text-[10px] font-black text-indigo-400 uppercase tracking-widest mt-1">Step {bookingStep} of 4</p>
                   </div>
                   <button onClick={resetBooking} className="p-2 text-slate-500 hover:text-white transition-colors">
                      <X className="w-6 h-6" />
                   </button>
                </div>
                
                <div className="p-8 max-h-[70vh] overflow-y-auto custom-scrollbar">
                   {bookingStep === 1 && (
                     <div className="space-y-6">
                        <h4 className="text-sm font-black text-white uppercase tracking-widest mb-6 flex items-center gap-2">
                           <div className="w-6 h-px bg-indigo-500" />
                           STEP 1: SELECT DOCTOR
                        </h4>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                           {staff.filter(s => s.role === 'doctor' || s.role === 'optometrist' || s.role === 'therapist').map(doc => (
                             <div 
                               key={doc.id}
                               onClick={() => setSelectedDoctorId(doc.id)}
                               className={cn(
                                 "p-6 rounded-3xl border transition-all cursor-pointer group relative overflow-hidden",
                                 selectedDoctorId === doc.id ? "bg-indigo-500 border-indigo-400 ring-2 ring-indigo-400 ring-offset-4 ring-offset-[#1E293B]" : "bg-white/5 border-white/10 hover:border-indigo-500/50"
                               )}
                             >
                                <div className="flex flex-col gap-4">
                                   <div className="flex items-center gap-4">
                                      <div className={cn(
                                        "w-12 h-12 rounded-2xl flex items-center justify-center font-black text-xl",
                                        selectedDoctorId === doc.id ? "bg-white/20 text-white" : "bg-indigo-500/10 text-indigo-400"
                                      )}>
                                         {doc.name.charAt(0)}
                                      </div>
                                      <div>
                                         <div className={cn("font-black text-lg", selectedDoctorId === doc.id ? "text-white" : "text-white")}>{doc.name}</div>
                                         <div className={cn("text-[10px] font-bold uppercase tracking-widest", selectedDoctorId === doc.id ? "text-white/70" : "text-slate-500")}>
                                           {doc.specialization}
                                         </div>
                                      </div>
                                   </div>
                                   <div className="flex items-center justify-between pt-4 border-t border-white/5">
                                      <div className="flex items-center gap-1">
                                         <Award className={cn("w-4 h-4", selectedDoctorId === doc.id ? "text-white" : "text-amber-500")} />
                                         <span className={cn("font-black text-xs", selectedDoctorId === doc.id ? "text-white" : "text-white")}>{doc.rating || 4.8}</span>
                                         <span className={cn("text-[10px] font-bold", selectedDoctorId === doc.id ? "text-white/50" : "text-slate-500")}>({doc.experience || 5}y+)</span>
                                      </div>
                                      <div className={cn("text-xs font-black", selectedDoctorId === doc.id ? "text-white" : "text-indigo-400")}>
                                         PKR {doc.feePerSession.toLocaleString()}
                                      </div>
                                   </div>
                                </div>
                             </div>
                           ))}
                        </div>
                        <button 
                          disabled={!selectedDoctorId}
                          onClick={() => setBookingStep(2)}
                          className="w-full mt-6 bg-white text-slate-900 p-5 rounded-3xl font-black text-sm uppercase tracking-widest hover:scale-[1.02] active:scale-95 disabled:opacity-50 disabled:grayscale transition-all shadow-xl shadow-white/5"
                        >
                          Next: Select Date
                        </button>
                     </div>
                   )}

                   {bookingStep === 2 && (
                     <div className="space-y-6">
                        <h4 className="text-sm font-black text-white uppercase tracking-widest mb-6 flex items-center gap-2">
                           <div className="w-6 h-px bg-indigo-500" />
                           STEP 2: SELECT DATE
                        </h4>
                        <div className="flex gap-3 overflow-x-auto pb-4 no-scrollbar">
                           {getAvailableDates(selectedDoctorId!).map(date => (
                             <button
                               key={date}
                               onClick={() => setSelectedDate(date)}
                               className={cn(
                                 "flex-shrink-0 w-24 p-4 rounded-2xl border transition-all text-center",
                                 selectedDate === date ? "bg-indigo-500 border-indigo-400 text-white shadow-lg shadow-indigo-500/20" : "bg-white/5 border-white/10 text-slate-500 hover:text-white"
                               )}
                             >
                                <div className="text-[10px] font-black uppercase opacity-60 mb-1">{new Date(date).toLocaleDateString(undefined, { weekday: 'short' })}</div>
                                <div className="text-lg font-black">{new Date(date).getDate()}</div>
                                <div className="text-[10px] font-black uppercase opacity-60 mt-1">{new Date(date).toLocaleDateString(undefined, { month: 'short' })}</div>
                             </button>
                           ))}
                        </div>
                        <div className="flex gap-4">
                           <button onClick={() => setBookingStep(1)} className="flex-1 bg-white/5 p-5 rounded-3xl font-black text-xs uppercase tracking-widest text-slate-500 border border-white/10 hover:text-white transition-all">Back</button>
                           <button 
                             disabled={!selectedDate}
                             onClick={() => setBookingStep(3)}
                             className="flex-[2] bg-white text-slate-900 p-5 rounded-3xl font-black text-xs uppercase tracking-widest hover:scale-[1.02] active:scale-95 disabled:opacity-50 transition-all shadow-xl shadow-white/5"
                           >
                             Next: Select Time
                           </button>
                        </div>
                     </div>
                   )}

                   {bookingStep === 3 && (
                     <div className="space-y-8">
                        <h4 className="text-sm font-black text-white uppercase tracking-widest mb-6 flex items-center gap-2">
                           <div className="w-6 h-px bg-indigo-500" />
                           STEP 3: SELECT TIME SLOT
                        </h4>
                        
                        <div className="max-h-80 overflow-y-auto pr-4 custom-scrollbar space-y-8">
                           {['Morning', 'Afternoon', 'Evening'].map(period => {
                             const slots = getSlotsForDate(selectedDoctorId!, selectedDate!).filter(s => {
                               const hour = new Date(s.time).getHours();
                               if (period === 'Morning') return hour >= 9 && hour < 12;
                               if (period === 'Afternoon') return hour >= 14 && hour < 17;
                               if (period === 'Evening') return hour >= 18 && hour < 21;
                               return false;
                             });

                             if (slots.length === 0) return null;

                             return (
                               <div key={period}>
                                  <div className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-4 flex items-center gap-3">
                                     {period} Session
                                     <div className="flex-1 h-px bg-white/5" />
                                  </div>
                                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                                     {slots.map(s => {
                                       const timeStr = new Date(s.time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
                                       return (
                                         <button
                                           key={s.time}
                                           disabled={s.booked}
                                           onClick={() => setSelectedTime(s.time)}
                                           className={cn(
                                             "p-4 rounded-2xl border text-center transition-all relative overflow-hidden",
                                             selectedTime === s.time ? "bg-indigo-500 border-indigo-400 text-white shadow-lg" : 
                                             s.booked ? "bg-white/5 border-white/10 text-slate-700 cursor-not-allowed grayscale" : "bg-emerald-500/10 border-emerald-500/20 text-emerald-400 hover:bg-emerald-500/20"
                                           )}
                                         >
                                            <div className={cn("text-xs font-black", s.booked && "line-through")}>{timeStr}</div>
                                            {s.booked && <div className="text-[8px] font-black uppercase tracking-tighter mt-1">Booked</div>}
                                         </button>
                                       );
                                     })}
                                  </div>
                               </div>
                             );
                           })}

                           {getSlotsForDate(selectedDoctorId!, selectedDate!).length === 0 && (
                             <div className="text-center py-10 bg-white/5 rounded-3xl border border-dashed border-white/10 text-slate-500 font-bold italic">
                                No slots available for this date.
                             </div>
                           )}
                        </div>

                        <div className="flex gap-4">
                           <button onClick={() => setBookingStep(2)} className="flex-1 bg-white/5 p-5 rounded-3xl font-black text-xs uppercase tracking-widest text-slate-500 border border-white/10 hover:text-white transition-all">Back</button>
                           <button 
                             disabled={!selectedTime}
                             onClick={() => setBookingStep(4)}
                             className="flex-[2] bg-white text-slate-900 p-5 rounded-3xl font-black text-xs uppercase tracking-widest hover:scale-[1.02] active:scale-95 disabled:opacity-50 transition-all shadow-xl shadow-white/5"
                           >
                             Continue to Summary
                           </button>
                        </div>
                     </div>
                   )}

                   {bookingStep === 4 && selectedDoctor && (
                     <div className="space-y-8">
                        <h4 className="text-sm font-black text-white uppercase tracking-widest mb-6 flex items-center gap-2">
                           <div className="w-6 h-px bg-indigo-500" />
                           STEP 4: BOOKING SUMMARY
                        </h4>
                        
                        <div className="bg-indigo-500/5 border border-indigo-500/10 rounded-[3rem] p-10 space-y-8 shadow-inner">
                           <div className="flex items-center gap-6">
                              <div className="w-20 h-20 rounded-[2rem] bg-indigo-500 flex items-center justify-center text-white font-black text-3xl">
                                 {selectedDoctor.name.charAt(0)}
                              </div>
                              <div>
                                 <div className="text-2xl font-black text-white">{selectedDoctor.name}</div>
                                 <div className="text-xs text-indigo-400 font-bold uppercase tracking-widest">{selectedDoctor.specialization}</div>
                              </div>
                           </div>
                           
                           <div className="grid grid-cols-2 gap-8 pt-8 border-t border-white/5">
                              <div>
                                 <div className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2">Schedule</div>
                                 <div className="text-white font-bold">{new Date(selectedTime!).toLocaleDateString(undefined, { month: 'long', day: 'numeric', year: 'numeric' })}</div>
                                 <div className="text-indigo-400 font-black text-lg">{new Date(selectedTime!).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</div>
                              </div>
                              <div>
                                 <div className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2">Duration & Fee</div>
                                 <div className="text-white font-bold">{selectedDoctor.slotDuration} Minutes Session</div>
                                 <div className="text-emerald-400 font-black text-lg">PKR {(selectedDoctor.feeByTier?.[patient.plan as keyof typeof selectedDoctor.feeByTier] ?? selectedDoctor.feePerSession).toLocaleString()}</div>
                                 <div className="text-[10px] text-slate-500 font-bold uppercase">Plan: {patient.plan}</div>
                              </div>
                           </div>
                        </div>

                        <div className="flex gap-4">
                           <button onClick={() => setBookingStep(3)} className="flex-1 bg-white/5 p-5 rounded-3xl font-black text-xs uppercase tracking-widest text-slate-500 border border-white/10 hover:text-white transition-all">Back</button>
                           <button 
                             onClick={handleConfirmBooking}
                             className="flex-[2] bg-indigo-500 text-white p-5 rounded-3xl font-black text-xs uppercase tracking-widest hover:scale-[1.02] active:scale-95 transition-all shadow-xl shadow-indigo-500/20"
                           >
                             Confirm Booking
                           </button>
                        </div>
                     </div>
                   )}

                   {bookingStep === 5 && (
                     <div className="py-20 text-center space-y-8">
                        <div className="w-24 h-24 bg-emerald-500 rounded-[2rem] flex items-center justify-center mx-auto shadow-[0_0_50px_rgba(16,185,129,0.3)]">
                           <History className="w-12 h-12 text-white" />
                        </div>
                        <div className="space-y-4">
                           <h3 className="text-3xl font-black text-white tracking-tight">Appointment request sent!</h3>
                           <p className="text-slate-400 font-medium max-w-sm mx-auto">Your session with {selectedDoctor?.name} has been initiated. You will receive a confirmation once reviewed.</p>
                        </div>
                        <button 
                          onClick={resetBooking}
                          className="px-12 py-5 bg-white text-slate-900 rounded-[1.5rem] font-black text-sm uppercase tracking-widest hover:scale-105 active:scale-95 transition-all shadow-2xl"
                        >
                          Go to Dashboard
                        </button>
                     </div>
                   )}
                </div>
             </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};
