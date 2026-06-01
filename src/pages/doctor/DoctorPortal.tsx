import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useAuth } from '../../context/AuthContext';
import { 
  Users, Calendar, Activity, Eye, History, 
  Video, MessageSquare, ChevronRight, User, Search,
  Clock, CheckCircle, XCircle, AlertCircle, Bell, Settings,
  Filter, Play, Save, Phone, Info, FileText
} from 'lucide-react';
import { cn } from '../../lib/utils';
import { Patient, Staff, Appointment, AppointmentStatus } from '../../types/index';
import { AvailabilityManager } from '../../components/AvailabilityManager';
import { VideoConsultation } from '../../components/VideoConsultation';

export const DoctorPortal: React.FC<{ activeTab: string }> = ({ activeTab }) => {
  const { patients, appointments, user, updateAppointment, updatePatient, addAppointment, notifications, updateNotifications, updateStaff } = useAuth();
  const doctor = user as Staff;
  
  if (!doctor) return <div className="p-20 text-center font-bold text-slate-500">Loading credentials...</div>;

  const [selectedPatient, setSelectedPatient] = useState<Patient | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [tierFilter, setTierFilter] = useState('All');
  const [clinicalNotes, setClinicalNotes] = useState('');
  const [isChatting, setIsChatting] = useState<{ open: boolean; patientId?: string; name?: string }>({ open: false });
  const [message, setMessage] = useState('');
  const [activeConsultation, setActiveConsultation] = useState<Appointment | null>(null);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);
  const [showNotificationDetails, setShowNotificationDetails] = useState<any | null>(null);

  const showToast = (message: string, type: 'success' | 'error' = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  const doctorAppointments = appointments.filter(a => a.doctorId === doctor.id);
  
  const getPatientMetadata = (patientId: string) => {
    const p = patients.find(pat => pat.id === patientId);
    if (!p) return { mrNumber: 'N/A', sessionsCount: 0, plan: 'Trial' };
    
    const hist = appointments.filter(a => a.patientId === patientId && a.status === 'COMPLETED');
    return {
      mrNumber: p.mrNumber,
      sessionsCount: hist.length,
      plan: p.plan,
      lastSeen: p.lastSeen
    };
  };

  const filteredPatients = patients.filter(p => {
    const matchesSearch = p.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                         p.mrNumber.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesTier = tierFilter === 'All' || p.plan.toUpperCase() === tierFilter.toUpperCase();
    return matchesSearch && matchesTier;
  });

  const handleStartConsultation = (patientId: string, patientName: string) => {
    const newApp: Appointment = {
      id: `app_${Math.random().toString(36).substr(2, 9)}`,
      patientId,
      patientName,
      doctorId: doctor.id,
      doctorName: doctor.name,
      requestedTime: new Date().toISOString(),
      status: 'PENDING_ACCEPT',
      notes: '',
      fee: doctor.feePerSession || 5000,
      rescheduleCount: 0
    };
    addAppointment(newApp);
    setActiveConsultation(newApp);
    showToast(`Consultation requested for ${patientName}`);
  };

  const handleStatusChange = (appId: string, status: AppointmentStatus) => {
    updateAppointment(appId, { status });
  };

  const handleJoinCall = (appId: string) => {
    const app = appointments.find(a => a.id === appId);
    if (app) setActiveConsultation(app);
  };

  const handleSaveNotes = () => {
    if (!selectedPatient) return;
    
    // Check for active appointment (IN_PROGRESS or today)
    const activeApp = doctorAppointments.find(a => 
      a.patientId === selectedPatient.id && 
      (a.status === 'IN_PROGRESS' || (a.status === 'ACCEPTED' && new Date(a.requestedTime).toDateString() === new Date().toDateString()))
    );

    if (activeApp) {
      updateAppointment(activeApp.id, { notes: clinicalNotes });
      showToast('Notes saved successfully!');
    } else {
      showToast('No active appointment found. Please start a consultation first.', 'error');
    }
  };

  const markAllRead = () => {
    const updated = notifications.map(n => ({ ...n, read: true }));
    updateNotifications(updated);
    showToast('All notifications marked as read');
  };

  const markRead = (id: number) => {
    const updated = notifications.map(n => n.id === id ? { ...n, read: true } : n);
    updateNotifications(updated);
  };

  const renderDashboard = () => {
    const todayStr = new Date().toDateString();
    const todayAppointments = doctorAppointments.filter(a => new Date(a.requestedTime).toDateString() === todayStr);
    
    const stats = [
      { label: "Today's Sessions", val: todayAppointments.length, icon: Users, color: "text-blue-500", sub: "Scheduled for today" },
      { label: "Pending Approvals", val: doctorAppointments.filter(a => a.status === 'PENDING_ACCEPT').length, icon: Clock, color: "text-amber-500", sub: "Awaiting your action" },
      { label: "Total Caseload", val: doctorAppointments.length, icon: History, color: "text-indigo-500", sub: "All-time sessions" },
      { label: "Active Monitored", val: patients.filter(p => p.sessions.length > 0).length, icon: Activity, color: "text-emerald-500", sub: "Patients with data" },
    ];

    return (
      <div className="space-y-10">
        <div className="flex items-center justify-between">
           <div>
              <h2 className="text-4xl font-black text-white tracking-tighter uppercase italic">Today's Agenda</h2>
              <p className="text-slate-500 font-bold text-xs uppercase tracking-[0.3em] mt-1">Clinical Schedule & Performance Metrics</p>
           </div>
           <div className="bg-indigo-500/10 border border-indigo-500/20 px-6 py-3 rounded-2xl flex items-center gap-3">
              <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse shadow-[0_0_10px_#10b981]" />
              <span className="text-[10px] font-black text-white uppercase tracking-widest">System Online</span>
           </div>
        </div>

        {/* Today's Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          {stats.map(stat => (
            <div key={stat.label} className="bg-[#1E293B] p-8 rounded-[2.5rem] border border-white/5 shadow-2xl relative group overflow-hidden">
               <div className="absolute top-0 right-0 w-24 h-24 bg-white/5 blur-3xl rounded-full opacity-0 group-hover:opacity-100 transition-opacity" />
               <div className={cn("w-12 h-12 bg-white/5 rounded-2xl flex items-center justify-center mb-6 border border-white/10 group-hover:scale-110 transition-transform", stat.color)}>
                  <stat.icon className="w-6 h-6" />
               </div>
               <div className="text-4xl font-black text-white mb-1">{stat.val}</div>
               <div className="text-[10px] font-black uppercase text-slate-500 tracking-widest mb-1">{stat.label}</div>
               <div className="text-[9px] font-bold text-slate-600 uppercase italic">{stat.sub}</div>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
          {/* Today's Schedule Cards */}
          <div className="lg:col-span-2 space-y-10">
             <div className="space-y-6">
                <div className="flex items-center justify-between mb-2">
                   <h3 className="text-xl font-black text-white tracking-tight flex items-center gap-2">
                      <Calendar className="w-5 h-5 text-indigo-400" />
                      Today's Schedule
                   </h3>
                </div>
                
                {todayAppointments.length > 0 ? (
                   <div className="grid grid-cols-1 gap-4">
                      {todayAppointments.sort((a,b) => new Date(a.requestedTime).getTime() - new Date(b.requestedTime).getTime()).map(app => {
                         const meta = getPatientMetadata(app.patientId);
                         return (
                            <div key={app.id} className="bg-[#1E293B] p-6 rounded-[2rem] border border-white/5 hover:border-indigo-500/30 transition-all group relative">
                               <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                                  <div className="flex items-center gap-6">
                                     <div className="w-16 h-16 rounded-2xl bg-white/5 flex items-center justify-center text-white font-black text-xl border border-white/10 group-hover:rotate-6 transition-transform">
                                        {new Date(app.requestedTime).getHours()}:{new Date(app.requestedTime).getMinutes().toString().padStart(2, '0')}
                                     </div>
                                     <div>
                                        <div className="flex items-center gap-3">
                                           <h4 className="text-xl font-black text-white">{app.patientName}</h4>
                                           <div className="text-[9px] font-bold text-indigo-400 bg-indigo-500/10 px-2 py-0.5 rounded border border-indigo-500/20 uppercase tracking-widest">MR# {meta.mrNumber}</div>
                                        </div>
                                        <div className="text-xs text-slate-500 font-bold uppercase tracking-widest mt-1">
                                           Session #{meta.sessionsCount + 1} • {meta.plan} Tier
                                        </div>
                                     </div>
                                  </div>

                                  <div className="flex items-center gap-3">
                                     <div className={cn(
                                       "px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest border mr-4",
                                       app.status === 'ACCEPTED' ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20 shadow-[0_0_10px_rgba(16,185,129,0.1)]" : 
                                       app.status === 'PENDING_ACCEPT' ? "bg-amber-500/10 text-amber-400 border-amber-500/20" : 
                                       app.status === 'IN_PROGRESS' ? "bg-indigo-500/10 text-indigo-400 border-indigo-500/20 animate-pulse" :
                                       "bg-white/5 text-slate-500 border-white/10"
                                     )}>
                                       {app.status}
                                     </div>
                                     <button 
                                       onClick={() => {
                                         const p = patients.find(pat => pat.id === app.patientId);
                                         if (p) setSelectedPatient(p);
                                       }}
                                       className="p-3 rounded-xl bg-white/5 text-slate-400 hover:text-white hover:bg-white/10 border border-white/10 transition-all"
                                     >
                                        <User className="w-5 h-5" />
                                     </button>
                                     {app.status === 'ACCEPTED' && (
                                       <button 
                                         onClick={() => handleJoinCall(app.id)}
                                         className="p-3 rounded-xl bg-indigo-500 text-white hover:bg-indigo-400 shadow-lg shadow-indigo-500/20 transition-all border border-indigo-400/50"
                                       >
                                          <Video className="w-5 h-5" />
                                       </button>
                                     )}
                                     {app.status === 'PENDING_ACCEPT' && (
                                       <button 
                                         onClick={() => handleStatusChange(app.id, 'ACCEPTED')}
                                         className="p-3 rounded-xl bg-emerald-500 text-white hover:bg-emerald-400 shadow-lg shadow-emerald-500/20 transition-all border border-emerald-400/50"
                                       >
                                          <CheckCircle className="w-5 h-5" />
                                       </button>
                                     )}
                                  </div>
                               </div>
                            </div>
                         );
                      })}
                   </div>
                ) : (
                   <div className="bg-white/5 border-2 border-dashed border-white/5 rounded-[3rem] p-10 text-center">
                      <Clock className="w-12 h-12 text-slate-700 mx-auto mb-4" />
                      <h4 className="text-lg font-black text-white mb-2 tracking-tight">Clear Agenda</h4>
                      <p className="text-slate-500 max-w-xs mx-auto font-medium italic text-xs">No clinical sessions scheduled for today yet.</p>
                   </div>
                )}
             </div>

             {/* Upcoming Section */}
             <div className="space-y-6 pt-10 border-t border-white/5">
                <h3 className="text-xl font-black text-white tracking-tight flex items-center gap-2">
                   <Clock className="w-5 h-5 text-purple-400" />
                   Upcoming Appointments
                </h3>
                <div className="grid grid-cols-1 gap-4">
                  {doctorAppointments
                    .filter(a => new Date(a.requestedTime).getTime() > new Date().getTime() && new Date(a.requestedTime).toDateString() !== todayStr)
                    .sort((a,b) => new Date(a.requestedTime).getTime() - new Date(b.requestedTime).getTime())
                    .slice(0, 5)
                    .map(app => (
                      <div key={app.id} className="bg-white/[0.02] p-6 rounded-2xl border border-white/5 flex items-center justify-between group hover:bg-white/[0.04] transition-all">
                        <div className="flex items-center gap-6">
                           <div className="text-center min-w-[60px]">
                              <div className="text-[10px] font-black text-purple-400 uppercase tracking-widest">{new Date(app.requestedTime).toLocaleDateString('en-US', { month: 'short' })}</div>
                              <div className="text-2xl font-black text-white">{new Date(app.requestedTime).getDate()}</div>
                           </div>
                           <div className="w-px h-10 bg-white/10" />
                           <div>
                              <div className="text-lg font-black text-white">{app.patientName}</div>
                              <div className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Time: {new Date(app.requestedTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</div>
                           </div>
                        </div>
                        <div className="flex items-center gap-3">
                           <div className={cn(
                             "px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest border",
                             app.status === 'ACCEPTED' || app.status === 'COMPLETED' ? "text-emerald-400 border-emerald-500/20 bg-emerald-500/5" : "text-amber-400 border-amber-500/20 bg-amber-500/5"
                           )}>{app.status}</div>
                           <button 
                              onClick={() => {
                                const p = patients.find(pat => pat.id === app.patientId);
                                if (p) setSelectedPatient(p);
                              }}
                              className="p-3 rounded-xl bg-white/5 text-slate-500 hover:text-white border border-white/10"
                           >
                              <Info className="w-4 h-4" />
                           </button>
                        </div>
                      </div>
                  ))}
                  {doctorAppointments.filter(a => new Date(a.requestedTime).getTime() > new Date().getTime() && new Date(a.requestedTime).toDateString() !== todayStr).length === 0 && (
                    <div className="p-8 text-center bg-white/5 rounded-2xl border border-dashed border-white/5 text-slate-500 font-bold text-xs">No upcoming sessions beyond today.</div>
                  )}
                </div>
             </div>
          </div>

          {/* Quick Tools */}
          <div className="space-y-8">
             <div className="bg-[#1E293B] p-8 rounded-[3rem] border border-white/5 shadow-2xl relative overflow-hidden group">
                <div className="relative z-10">
                   <h3 className="text-lg font-black text-white mb-6 tracking-tight flex items-center gap-2">
                      <Search className="w-5 h-5 text-indigo-400" />
                      Quick Search
                   </h3>
                   <input 
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="w-full bg-black/20 border border-white/10 rounded-2xl p-4 text-xs font-bold text-white outline-none focus:ring-1 focus:ring-indigo-500 transition-all placeholder-slate-600 mb-6"
                      placeholder="Patient Name or MR#..."
                   />
                   <div className="space-y-4">
                      {filteredPatients.slice(0, 3).map(p => (
                        <div key={p.id} onClick={() => setSelectedPatient(p)} className="flex items-center justify-between p-4 bg-white/5 rounded-2xl hover:bg-white/10 cursor-pointer border border-white/5 transition-all">
                           <div className="flex items-center gap-3">
                              <div className="w-10 h-10 rounded-xl bg-indigo-500/10 flex items-center justify-center text-indigo-400 font-black text-xs">
                                 {p.name.charAt(0)}
                              </div>
                              <div>
                                 <div className="text-xs font-black text-white">{p.name}</div>
                                 <div className="text-[9px] font-bold text-slate-500 uppercase tracking-widest">{p.mrNumber}</div>
                              </div>
                           </div>
                           <ChevronRight className="w-4 h-4 text-slate-600" />
                        </div>
                      ))}
                   </div>
                </div>
             </div>

             <div className="bg-gradient-to-br from-indigo-600 to-purple-700 p-10 rounded-[3rem] text-white shadow-2xl shadow-indigo-500/20">
                <h3 className="text-xl font-black mb-2 tracking-tight">Clinical AI Copilot</h3>
                <p className="text-indigo-100/70 text-xs font-medium leading-relaxed mb-8 italic">Analyzing today's load: Expect 15% higher accuracy trend based on recent patient logs.</p>
                <div className="p-4 bg-white/10 rounded-2xl border border-white/10 flex items-center justify-between">
                   <div className="text-[10px] font-black uppercase tracking-widest">Efficacy Forecast</div>
                   <div className="text-lg font-black text-white">A+</div>
                </div>
             </div>
          </div>
        </div>
      </div>
    );
  };

  const renderPatientModal = () => {
    if (!selectedPatient) return null;

    const patientLog = appointments.filter(a => a.patientId === selectedPatient.id);
    const hasActiveSession = doctorAppointments.some(a => 
      a.patientId === selectedPatient.id && 
      (a.status === 'IN_PROGRESS' || (a.status === 'ACCEPTED' && new Date(a.requestedTime).toDateString() === new Date().toDateString()))
    );

    return (
      <AnimatePresence>
        {selectedPatient && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[60] bg-slate-900/80 backdrop-blur-sm flex items-center justify-center p-6"
          >
             <motion.div 
               initial={{ scale: 0.9, y: 20 }}
               animate={{ scale: 1, y: 0 }}
               className="w-full max-w-4xl bg-[#1E293B] rounded-[3rem] shadow-2xl overflow-hidden max-h-[90vh] flex flex-col border border-white/10"
             >
                <div className="p-8 border-b border-white/5 flex items-center justify-between bg-indigo-500/10">
                   <div className="flex items-center gap-6">
                      <div className="w-16 h-16 rounded-[1.5rem] bg-indigo-600 flex items-center justify-center text-white font-black text-2xl shadow-lg shadow-indigo-500/20">
                         {selectedPatient.name.charAt(0)}
                      </div>
                      <div>
                         <h2 className="text-3xl font-black text-white tracking-tight">{selectedPatient.name}</h2>
                         <div className="flex items-center gap-3">
                           <div className="text-[10px] font-black text-indigo-400 uppercase tracking-widest bg-indigo-500/10 px-2 py-0.5 rounded">MR# {selectedPatient.mrNumber}</div>
                           <div className={cn("w-2 h-2 rounded-full", selectedPatient.isOnline ? "bg-emerald-500" : "bg-slate-700")} />
                           <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">{selectedPatient.isOnline ? 'Online' : 'Offline'}</span>
                         </div>
                      </div>
                   </div>
                   <div className="flex items-center gap-3">
                      <button 
                        onClick={() => handleStartConsultation(selectedPatient.id, selectedPatient.name)}
                        className="flex items-center gap-2 bg-indigo-600 text-white px-6 py-3 rounded-xl font-black text-xs uppercase tracking-widest hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-500/20"
                      >
                         <Play className="w-4 h-4 fill-current" /> Start Consultation
                      </button>
                      <button onClick={() => { setSelectedPatient(null); setClinicalNotes(''); }} className="p-4 bg-white/5 rounded-2xl text-slate-500 hover:text-white transition-all">
                         <XCircle className="w-6 h-6" />
                      </button>
                   </div>
                </div>
                
                <div className="flex-1 overflow-y-auto p-10 bg-[#1E293B]">
                   <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                      <div className="bg-white/5 p-6 rounded-3xl border border-white/5">
                         <div className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2 flex items-center gap-2"><User className="w-3 h-3" /> Age</div>
                         <div className="text-xl font-black text-white">{selectedPatient.age} Years</div>
                      </div>
                      <div className="bg-white/5 p-6 rounded-3xl border border-white/5">
                         <div className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2 flex items-center gap-2"><Phone className="w-3 h-3" /> Contact</div>
                         <div className="text-xl font-black text-white">{selectedPatient.phone}</div>
                      </div>
                      <div className="bg-white/5 p-6 rounded-3xl border border-white/5">
                         <div className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2 flex items-center gap-2"><Calendar className="w-3 h-3" /> Registered</div>
                         <div className="text-xl font-black text-white">{new Date(selectedPatient.joinDate).toLocaleDateString()}</div>
                      </div>
                   </div>

                   <div className="mt-12 grid grid-cols-1 lg:grid-cols-2 gap-10">
                      <div>
                        <h4 className="text-xs font-black text-slate-500 uppercase tracking-[0.2em] mb-6 flex items-center gap-2">
                          <History className="w-4 h-4" /> Therapy Sessions Log
                        </h4>
                        <div className="space-y-4 max-h-[400px] overflow-y-auto pr-2">
                           {patientLog.length > 0 ? patientLog.sort((a,b) => new Date(b.requestedTime).getTime() - new Date(a.requestedTime).getTime()).map(app => (
                             <div key={app.id} className="p-5 bg-white/5 border border-white/5 rounded-2xl hover:border-indigo-500/20 transition-all">
                                <div className="flex justify-between items-start mb-3">
                                   <div className="text-xs font-black text-white">{new Date(app.requestedTime).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</div>
                                   <div className={cn(
                                     "text-[10px] font-black uppercase tracking-widest px-2 py-0.5 rounded",
                                     app.status === 'ACCEPTED' || app.status === 'COMPLETED' ? "text-emerald-400 bg-emerald-500/10" : "text-indigo-400 bg-indigo-500/10"
                                   )}>{app.status}</div>
                                </div>
                                <div className="text-xs font-medium text-slate-400 line-clamp-2 italic mb-2">
                                  {app.notes || 'No notes for this session.'}
                                </div>
                                <div className="text-[10px] font-bold text-slate-600 uppercase tracking-widest">Provider: {app.doctorName}</div>
                             </div>
                           )) : (
                             <div className="text-center py-10 bg-white/5 rounded-2xl border border-dashed border-white/10">
                                <Info className="w-8 h-8 text-slate-700 mx-auto mb-2" />
                                <p className="text-xs font-bold text-slate-600 uppercase tracking-widest">No previous sessions found</p>
                             </div>
                           )}
                        </div>
                      </div>

                      <div className="space-y-6">
                         <h4 className="text-xs font-black text-slate-500 uppercase tracking-[0.2em] flex items-center gap-2">
                            <FileText className="w-4 h-4" /> Clinical Session Notes
                         </h4>
                         <div className={cn(
                           "p-8 rounded-[2.5rem] border transition-all h-[350px] flex flex-col",
                           hasActiveSession ? "bg-indigo-500/5 border-indigo-500/20 shadow-xl shadow-indigo-500/5" : "bg-white/5 border-white/10 opacity-60"
                         )}>
                            {!hasActiveSession && (
                              <div className="mb-4 flex items-center gap-3 text-red-400 bg-red-400/10 p-4 rounded-2xl border border-red-400/20">
                                 <AlertCircle className="w-5 h-5 shrink-0" />
                                 <p className="text-[10px] font-black uppercase tracking-widest leading-tight">No active appointment found. Please start a consultation first.</p>
                              </div>
                            )}
                            <textarea 
                              disabled={!hasActiveSession}
                              value={clinicalNotes}
                              onChange={(e) => setClinicalNotes(e.target.value)}
                              className="flex-1 w-full bg-black/20 border border-white/10 rounded-3xl p-6 text-sm font-medium text-slate-300 outline-none focus:ring-1 focus:ring-indigo-500 placeholder-slate-600 resize-none" 
                              placeholder={hasActiveSession ? "Type clinical observations and diagnostic insights here..." : "Session notes are locked. Start a consultation to enable..."}
                            />
                            <button 
                              disabled={!hasActiveSession}
                              onClick={handleSaveNotes}
                              className={cn(
                                "mt-6 px-10 py-4 rounded-2xl font-black text-xs uppercase tracking-widest transition-all flex items-center justify-center gap-3",
                                hasActiveSession ? "bg-white text-slate-900 hover:scale-105 shadow-xl" : "bg-white/10 text-slate-600 cursor-not-allowed"
                              )}
                            >
                              <Save className="w-4 h-4" /> Save Findings
                            </button>
                         </div>
                      </div>
                   </div>
                </div>
             </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    );
  };

  const renderAppointments = () => {
    const filteredApps = doctorAppointments.filter(a => 
      a.patientName.toLowerCase().includes(searchTerm.toLowerCase()) || 
      getPatientMetadata(a.patientId).mrNumber.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
      <div className="space-y-10">
         <div className="flex items-center justify-between">
            <div>
               <h3 className="text-4xl font-black text-white tracking-tighter uppercase italic">Master Case Log</h3>
               <p className="text-slate-500 font-bold text-xs uppercase tracking-[0.3em] mt-1">Unified Appointment Ledger</p>
            </div>
            <div className="flex items-center gap-4">
               <div className="relative">
                  <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                  <input 
                     value={searchTerm}
                     onChange={(e) => setSearchTerm(e.target.value)}
                     className="bg-[#1E293B] border border-white/10 rounded-2xl py-3 pl-12 pr-6 text-xs font-bold text-white placeholder-slate-600 outline-none focus:ring-1 focus:ring-indigo-500 w-64 transition-all shadow-xl" 
                     placeholder="Filter by Name or MR#..." 
                  />
               </div>
            </div>
         </div>
         
         <div className="grid grid-cols-1 gap-6">
            {filteredApps.length > 0 ? filteredApps.sort((a,b) => new Date(b.requestedTime).getTime() - new Date(a.requestedTime).getTime()).map(app => {
              const meta = getPatientMetadata(app.patientId);
              return (
                <div key={app.id} className="bg-[#1E293B] p-8 rounded-[3rem] border border-white/5 shadow-2xl flex flex-col md:flex-row md:items-center justify-between group gap-8 transition-all hover:border-indigo-500/20">
                   <div className="flex items-center gap-8">
                      <div className="w-16 h-16 rounded-3xl bg-indigo-500/10 flex items-center justify-center text-indigo-400 border border-indigo-500/20 group-hover:rotate-6 transition-transform">
                         <Calendar className="w-8 h-8" />
                      </div>
                      <div>
                         <div className="flex items-center gap-3">
                            <h4 className="text-2xl font-black text-white">{app.patientName}</h4>
                            <div className="text-[10px] font-black text-slate-500 bg-white/5 px-2 py-0.5 rounded border border-white/5 uppercase tracking-widest">MR# {meta.mrNumber}</div>
                         </div>
                         <div className="flex items-center gap-4 mt-2">
                            <div className="flex items-center gap-1.5 text-xs font-bold text-slate-500 uppercase tracking-widest">
                               <Clock className="w-3 h-3 text-indigo-400" />
                               {new Date(app.requestedTime).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' })}
                            </div>
                            <div className="flex items-center gap-1.5 text-xs font-bold text-slate-600 uppercase tracking-widest">
                               <History className="w-3 h-3" />
                               {meta.sessionsCount} Previous Sessions
                            </div>
                         </div>
                      </div>
                   </div>
                   
                   <div className="flex items-center gap-4">
                      <div className={cn(
                        "px-6 py-2 rounded-full text-[10px] font-black uppercase tracking-widest border mr-4",
                        app.status === 'ACCEPTED' ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20" : 
                        app.status === 'PENDING_ACCEPT' ? "bg-amber-500/10 text-amber-400 border-amber-500/20" : 
                        app.status === 'COMPLETED' ? "bg-white/5 text-slate-500 border-white/10" :
                        "bg-red-500/10 text-red-500 border-red-500/20"
                      )}>
                        {app.status}
                      </div>

                      <div className="flex gap-2">
                        {app.status === 'PENDING_ACCEPT' && (
                          <>
                             <button 
                               onClick={() => handleStatusChange(app.id, 'ACCEPTED')}
                               className="p-4 bg-indigo-600 text-white rounded-2xl hover:bg-indigo-700 transition-all shadow-lg active:scale-95"
                             >
                               <CheckCircle className="w-5 h-5" />
                             </button>
                             <button 
                               onClick={() => handleStatusChange(app.id, 'CANCELLED')}
                               className="p-4 bg-white/5 text-slate-400 rounded-2xl hover:bg-red-500 hover:text-white transition-all border border-white/10 active:scale-95"
                             >
                               <XCircle className="w-5 h-5" />
                             </button>
                          </>
                        )}
                        {(app.status === 'ACCEPTED' || app.status === 'IN_PROGRESS') && (
                          <button 
                            onClick={() => handleJoinCall(app.id)}
                            className="p-4 bg-indigo-500 text-white rounded-2xl hover:bg-indigo-400 transition-all shadow-xl active:scale-95"
                          >
                             <Video className="w-5 h-5" />
                          </button>
                        )}
                        <button 
                          onClick={() => {
                            const p = patients.find(pat => pat.id === app.patientId);
                            if (p) setSelectedPatient(p);
                          }}
                          className="p-4 bg-white/5 text-slate-500 rounded-2xl hover:bg-white/10 transition-all border border-white/10 active:scale-95"
                        >
                           <User className="w-5 h-5" />
                        </button>
                      </div>
                   </div>
                </div>
              );
            }) : (
              <div className="text-center py-32 bg-[#1E293B] rounded-[4rem] border border-dashed border-white/5 shadow-inner">
                  <div className="w-24 h-24 bg-white/5 rounded-full flex items-center justify-center mx-auto mb-6">
                     <Calendar className="w-12 h-12 text-slate-700" />
                  </div>
                  <h3 className="text-2xl font-black text-white mb-2 tracking-tight">No Cases Logged</h3>
                  <p className="text-slate-500 font-medium italic">No appointments match your current search criteria.</p>
              </div>
            )}
         </div>
      </div>
    );
  };

  const renderAvailability = () => (
    <div className="bg-[#1E293B] p-10 rounded-[4rem] shadow-2xl border border-white/5">
      <AvailabilityManager />
    </div>
  );

  const renderSettings = () => {
    const [profile, setProfile] = useState({
      name: doctor.name,
      email: doctor.email,
      specialization: doctor.specialization || '',
      fee: doctor.feePerSession,
      maxPatients: doctor.maxPatientsPerDay
    });

    const isDirty = profile.name !== doctor.name || profile.fee !== doctor.feePerSession || profile.specialization !== doctor.specialization;

    const handleSave = () => {
      updateStaff({
        ...doctor,
        name: profile.name,
        specialization: profile.specialization,
        feePerSession: profile.fee,
        maxPatientsPerDay: profile.maxPatients
      });
      showToast('Profile updated successfully');
    };

    return (
      <div className="max-w-4xl mx-auto space-y-10 pb-20">
         <div className="bg-[#1E293B] p-12 rounded-[4rem] border border-white/10 shadow-2xl relative overflow-hidden">
            <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/5 rounded-full -translate-y-1/2 translate-x-1/2 blur-3xl opacity-50" />
            
            <div className="relative z-10 flex flex-col md:flex-row gap-12">
               <div className="space-y-6">
                  <div className="w-40 h-40 rounded-[3rem] bg-black/20 border-4 border-white/10 flex items-center justify-center text-white relative shadow-2xl">
                     <User className="w-16 h-16" />
                     <div className="absolute -bottom-2 -right-2 bg-indigo-600 p-3 rounded-2xl text-white shadow-lg border-4 border-[#1E293B]">
                        <Settings className="w-5 h-5" />
                     </div>
                  </div>
                  <div className="text-center">
                     <h3 className="text-2xl font-black text-white tracking-tight">{doctor.name}</h3>
                     <p className="text-[10px] font-black text-indigo-400 uppercase tracking-widest">{doctor.employeeId}</p>
                  </div>
               </div>

               <div className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="space-y-2">
                     <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-4">Full Name</label>
                     <input 
                       value={profile.name}
                       onChange={e => setProfile({...profile, name: e.target.value})}
                       className="w-full bg-black/20 border border-white/10 rounded-2xl p-5 text-sm font-black text-white outline-none focus:ring-1 focus:ring-indigo-500 transition-all" 
                     />
                  </div>
                  <div className="space-y-2">
                     <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-4">Email Address</label>
                     <input 
                       disabled
                       value={profile.email}
                       className="w-full bg-black/10 border border-white/5 rounded-2xl p-5 text-sm font-black text-slate-500 cursor-not-allowed opacity-60" 
                     />
                  </div>
                  <div className="space-y-2">
                     <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-4">Specialization</label>
                     <input 
                       value={profile.specialization}
                       onChange={e => setProfile({...profile, specialization: e.target.value})}
                       className="w-full bg-black/20 border border-white/10 rounded-2xl p-5 text-sm font-black text-white outline-none focus:ring-1 focus:ring-indigo-500 transition-all" 
                       placeholder="e.g. Vision Specialist"
                     />
                  </div>
                  <div className="space-y-2">
                     <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-4">Session Fee (PKR)</label>
                     <input 
                       type="number"
                       value={profile.fee}
                       onChange={e => setProfile({...profile, fee: parseInt(e.target.value)})}
                       className="w-full bg-black/20 border border-white/10 rounded-2xl p-5 text-sm font-black text-white outline-none focus:ring-1 focus:ring-indigo-500 transition-all" 
                     />
                  </div>
               </div>
            </div>

            <div className="mt-12 pt-10 border-t border-white/5 flex justify-end">
               <button 
                 onClick={handleSave}
                 disabled={!isDirty}
                 className={cn(
                   "px-10 py-4 rounded-2xl font-black text-xs uppercase tracking-widest flex items-center gap-3 transition-all",
                   isDirty ? "bg-white text-slate-900 hover:scale-105 shadow-xl shadow-white/10 active:scale-95" : "bg-white/10 text-slate-600 cursor-not-allowed"
                 )}
               >
                  <Save className="w-4 h-4" /> Update Credentials
               </button>
            </div>
         </div>
      </div>
    );
  };

  const renderNotifications = () => (
    <div className="max-w-4xl mx-auto space-y-10 pb-20">
       <div className="flex items-center justify-between">
          <h3 className="text-3xl font-black text-white tracking-tight">Notification Center</h3>
          <button 
            onClick={markAllRead}
            className="px-6 py-3 bg-white/5 hover:bg-white/10 rounded-2xl text-[10px] font-black uppercase text-white tracking-widest transition-all"
          >
             Mark all as read
          </button>
       </div>
       <div className="space-y-4">
          {notifications.map(n => (
            <div 
              key={n.id} 
              onClick={() => {
                markRead(n.id);
                setShowNotificationDetails(n);
              }}
              className={cn(
                "p-8 bg-[#1E293B] rounded-[2.5rem] border transition-all cursor-pointer group flex items-center justify-between",
                !n.read ? "border-indigo-500 shadow-lg shadow-indigo-500/10" : "border-white/5 hover:bg-white/5"
              )}
            >
               <div className="flex items-center gap-6">
                  <div className={cn(
                    "w-12 h-12 rounded-2xl flex items-center justify-center",
                    n.type === 'session' ? "bg-indigo-500/10 text-indigo-400" : 
                    n.type === 'payment' ? "bg-emerald-500/10 text-emerald-400" : "bg-slate-500/10 text-slate-400"
                  )}>
                     {n.type === 'session' ? <Video className="w-5 h-5" /> : 
                      n.type === 'payment' ? <div className="w-5 h-5 flex items-center justify-center font-bold font-mono">$</div> : <Bell className="w-5 h-5" />}
                  </div>
                  <div>
                     <div className="font-black text-white group-hover:text-indigo-400 transition-colors">{n.title}</div>
                     <div className="text-xs font-medium text-slate-500 mt-1">{n.message}</div>
                  </div>
               </div>
               <div className="flex flex-col items-end gap-2">
                  <div className="text-[10px] font-black uppercase text-slate-600 tracking-widest">{n.timeAgo}</div>
                  {!n.read && <div className="w-2 h-2 bg-indigo-500 rounded-full" />}
               </div>
            </div>
          ))}
       </div>
    </div>
  );

  return (
    <div className="space-y-10 relative">
       {activeTab === 'dashboard' && renderDashboard()}
       {activeTab === 'appointments' && renderAppointments()}
       {activeTab === 'availability' && renderAvailability()}
       {activeTab === 'settings' && renderSettings()}
       {activeTab === 'notifications' && renderNotifications()}

       {renderPatientModal()}

       {activeConsultation && (
         <VideoConsultation 
           appointment={activeConsultation} 
           onClose={() => setActiveConsultation(null)} 
         />
       )}

       {/* Toast System */}
       <AnimatePresence>
          {toast && (
            <motion.div 
              initial={{ opacity: 0, y: 100 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className={cn(
                "fixed bottom-10 left-1/2 -translate-x-1/2 z-[100] px-8 py-4 rounded-2xl shadow-2xl flex items-center gap-3 text-sm font-black uppercase tracking-widest border border-white/10",
                toast.type === 'success' ? "bg-emerald-500 text-white" : "bg-red-500 text-white"
              )}
            >
               {toast.type === 'success' ? <CheckCircle className="w-5 h-5" /> : <AlertCircle className="w-5 h-5" />}
               {toast.message}
            </motion.div>
          )}
       </AnimatePresence>

       {/* Notification Detail Modal */}
       <AnimatePresence>
         {showNotificationDetails && (
           <motion.div 
             initial={{ opacity: 0 }} 
             animate={{ opacity: 1 }} 
             exit={{ opacity: 0 }} 
             className="fixed inset-0 z-[110] bg-black/60 backdrop-blur-md flex items-center justify-center p-6"
           >
              <motion.div 
                initial={{ scale: 0.9 }} 
                animate={{ scale: 1 }} 
                className="w-full max-w-lg bg-[#1E293B] border border-white/10 rounded-[3rem] p-10 text-center shadow-2xl"
              >
                  <div className="w-20 h-20 bg-indigo-500/10 rounded-3xl flex items-center justify-center text-indigo-400 mx-auto mb-6">
                     <Info className="w-10 h-10" />
                  </div>
                  <h3 className="text-2xl font-black text-white mb-2">{showNotificationDetails.title}</h3>
                  <p className="text-slate-400 font-medium mb-8 leading-relaxed italic">{showNotificationDetails.message}</p>
                  <button 
                    onClick={() => setShowNotificationDetails(null)}
                    className="w-full bg-indigo-500 text-white py-4 rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-indigo-400 transition-all"
                  >
                     Got it, thanks
                  </button>
              </motion.div>
           </motion.div>
         )}
       </AnimatePresence>

       {/* Chat Modal */}
       <AnimatePresence>
         {isChatting.open && (
           <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="fixed bottom-10 right-10 z-[70] w-[400px] h-[550px] bg-[#1E293B] rounded-[2.5rem] border border-white/10 shadow-2xl flex flex-col overflow-hidden"
           >
              <div className="p-6 bg-indigo-600 text-white flex justify-between items-center shadow-lg">
                 <div className="flex items-center gap-3">
                    <div className="p-2 bg-white/10 rounded-xl">
                       <MessageSquare className="w-4 h-4" />
                    </div>
                    <div>
                       <div className="text-[10px] font-black uppercase tracking-widest opacity-60">Consultation Chat</div>
                       <div className="text-sm font-black whitespace-nowrap overflow-hidden text-ellipsis max-w-[200px]">{isChatting.name}</div>
                    </div>
                 </div>
                 <button onClick={() => setIsChatting({ open: false })} className="p-2 hover:bg-white/10 rounded-xl transition-all">
                    <XCircle className="w-5 h-5" />
                 </button>
              </div>
              <div className="flex-1 p-6 overflow-y-auto space-y-6 bg-black/20">
                 <div className="flex flex-col items-start gap-1">
                    <div className="bg-white/5 p-4 rounded-2xl rounded-tl-none border border-white/5 shadow-sm max-w-[85%]">
                       <p className="text-xs text-slate-300 font-medium leading-relaxed">Hello doctor, I followed the latest exercises. Shall I proceed with level 4?</p>
                    </div>
                    <span className="text-[8px] font-bold text-slate-600 ml-2">10:45 AM</span>
                 </div>
              </div>
              <div className="p-6 bg-[#1E293B] border-t border-white/5 flex gap-3">
                 <input 
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && message.trim() && (setMessage(''), showToast('Message sent!'))}
                  className="flex-1 bg-black/20 border border-white/10 rounded-2xl px-6 py-3 text-xs font-bold text-white placeholder-slate-600 outline-none focus:ring-1 focus:ring-indigo-500 transition-all" 
                  placeholder="Type a message..." 
                 />
                 <button 
                  onClick={() => {
                    if(!message.trim()) return;
                    setMessage('');
                    showToast('Message sent!');
                  }}
                  className="bg-indigo-600 text-white p-4 rounded-2xl hover:bg-indigo-700 transition-all shadow-lg active:scale-90"
                 >
                    <Play className="w-4 h-4 fill-current rotate-[-90deg]" />
                 </button>
              </div>
           </motion.div>
         )}
       </AnimatePresence>
    </div>
  );
};
