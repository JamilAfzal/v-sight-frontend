import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useAuth } from '../../context/AuthContext';
import { 
  Users, UserPlus, Target, Layout, Activity,
  Shield, Key, Trash2, Edit, X, Search,
  Calendar, Clock, CheckCircle, AlertCircle, FileText
} from 'lucide-react';
import { cn } from '../../lib/utils';
import { Staff, Patient, Appointment } from '../../types/index';

export const AdminPortal: React.FC<{ activeTab: string; setActiveTab: (tab: string) => void }> = ({ activeTab, setActiveTab }) => {
  const { staff, patients, appointments, updateAppointment, addStaff, removeStaff, updateStaff, updatePatient, removePatient, logout } = useAuth();
  const [isAddingStaff, setIsAddingStaff] = useState(false);
  const [editingStaff, setEditingStaff] = useState<Staff | null>(null);
  const [editingPatient, setEditingPatient] = useState<Patient | null>(null);
  const [viewingPatient, setViewingPatient] = useState<Patient | null>(null);
  const [editingAppointment, setEditingAppointment] = useState<Appointment | null>(null);
  const [viewingAppointment, setViewingAppointment] = useState<Appointment | null>(null);
  const [resettingPasswordStaff, setResettingPasswordStaff] = useState<Staff | null>(null);
  const [tempPassword, setTempPassword] = useState('');

  const generateTempPassword = () => {
    const pass = Math.random().toString(36).slice(2, 10) + '!' + Math.floor(Math.random() * 100);
    setTempPassword(pass);
  };

  const handleResetPassword = () => {
    if (!resettingPasswordStaff) return;
    updateStaff({
      ...resettingPasswordStaff,
      password: tempPassword, // In real app, we would hash this
      isFirstLogin: true
    });
    setResettingPasswordStaff(null);
    setTempPassword('');
  };
  
  const [searchTerm, setSearchTerm] = useState('');
  const [staffSearchTerm, setStaffSearchTerm] = useState('');
  const [newStaffData, setNewStaffData] = useState({
    name: '',
    email: '',
    role: 'doctor' as Staff['role'],
    specialization: '',
    fee: '3000'
  });

  const handleAddStaff = (e: React.FormEvent) => {
    e.preventDefault();
    const tempPassword = Math.random().toString(36).slice(2, 10) + '!' + (Math.floor(Math.random() * 9));
    
    const rolePrefixes: Record<string, string> = {
      doctor: 'DR',
      optometrist: 'OPT',
      therapist: 'THR',
      admin: 'ADM',
      finance: 'FIN'
    };

    const prefix = rolePrefixes[newStaffData.role] || 'STF';
    const num = Math.floor(1000 + Math.random() * 9000).toString();
    const empId = `VSG-${prefix}-${num}`;
    
    const newMember: Staff = {
      id: Math.random().toString(36).substr(2, 9),
      employeeId: empId,
      name: newStaffData.name,
      email: newStaffData.email,
      role: newStaffData.role,
      specialization: newStaffData.specialization,
      feePerSession: parseInt(newStaffData.fee),
      availability: [
        { day: 'Monday', startTime: '10:00', endTime: '18:00' },
        { day: 'Tuesday', startTime: '10:00', endTime: '18:00' },
        { day: 'Wednesday', startTime: '10:00', endTime: '18:00' },
        { day: 'Thursday', startTime: '10:00', endTime: '18:00' },
        { day: 'Friday', startTime: '10:00', endTime: '18:00' }
      ],
      maxPatientsPerDay: 10,
      isOnline: false,
      lastSeen: new Date().toISOString(),
      isFirstLogin: true,
      password: tempPassword,
      status: 'active'
    };

    addStaff(newMember);
    setIsAddingStaff(false);
    setNewStaffData({ name: '', email: '', role: 'doctor', specialization: '', fee: '3000' });
    alert(`Success: Staff ${newMember.name} provisioned.\nEmployee ID: ${empId}\nTemporary Password: ${tempPassword}`);
  };

  const renderDashboard = () => (
    <div className="space-y-10">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <button 
          onClick={() => setActiveTab('patient-mgmt')}
          className="bg-[#1E293B] p-8 rounded-[2.5rem] border border-white/5 shadow-2xl group hover:border-indigo-500/30 hover:bg-white/[0.03] transition-all text-left cursor-pointer active:scale-[0.98]"
        >
          <div className="flex justify-between items-start mb-6">
            <Users className="w-10 h-10 text-indigo-400 group-hover:scale-110 transition-transform" />
          </div>
          <div className="text-4xl font-black text-white">{patients.length}</div>
          <div className="text-[10px] font-black uppercase text-slate-500 tracking-widest mt-1">Total Registered Patients</div>
        </button>
        <button 
          onClick={() => setActiveTab('staff')}
          className="bg-[#1E293B] p-8 rounded-[2.5rem] border border-white/5 shadow-2xl group hover:border-purple-500/30 hover:bg-white/[0.03] transition-all text-left cursor-pointer active:scale-[0.98]"
        >
          <div className="flex justify-between items-start mb-6">
            <Shield className="w-10 h-10 text-purple-400 group-hover:scale-110 transition-transform" />
          </div>
          <div className="text-4xl font-black text-white">{staff.filter(s => !s.isFirstLogin).length}</div>
          <div className="text-[10px] font-black uppercase text-slate-500 tracking-widest mt-1">Active Clinical Staff</div>
        </button>
        <button 
          onClick={() => setActiveTab('appointment-oversight')}
          className="bg-[#1E293B] p-8 rounded-[2.5rem] border border-white/5 shadow-2xl group hover:border-emerald-500/30 hover:bg-white/[0.03] transition-all text-left cursor-pointer active:scale-[0.98]"
        >
          <div className="flex justify-between items-start mb-6">
            <Target className="w-10 h-10 text-emerald-400 group-hover:scale-110 transition-transform" />
          </div>
          <div className="text-4xl font-black text-white">{appointments.length}</div>
          <div className="text-[10px] font-black uppercase text-slate-500 tracking-widest mt-1">Managed Sessions</div>
        </button>
      </div>

      <div className="bg-indigo-500/5 p-10 rounded-[3rem] border border-indigo-500/20">
         <h4 className="text-lg font-black text-white mb-2">System Insight Hub</h4>
         <p className="text-sm text-slate-400 font-medium max-w-2xl mb-8">You are currently overseeing a distributed clinical network. Monitor throughput, manage credentialing, and handle patient support requests from this interface.</p>
         <div className="flex gap-6">
            <div className="flex items-center gap-2 text-indigo-400 text-xs font-black uppercase tracking-widest">
               <Activity className="w-4 h-4" /> System Health: Healthy
            </div>
            <div className="flex items-center gap-2 text-emerald-400 text-xs font-black uppercase tracking-widest">
               <Activity className="w-4 h-4" /> Queue Latency: 40ms
            </div>
         </div>
      </div>
    </div>
  );

  const renderStaff = () => (
    <div className="bg-[#1E293B] rounded-[3rem] border border-white/5 shadow-2xl overflow-hidden">
      <div className="p-8 border-b border-white/5 flex items-center justify-between">
         <h3 className="text-xl font-black text-white">Clinical Staff Registry</h3>
         <div className="flex gap-4">
            <div className="relative">
               <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
               <input 
                 value={staffSearchTerm}
                 onChange={(e) => setStaffSearchTerm(e.target.value)}
                 className="bg-white/5 border border-white/10 rounded-full py-3 pl-12 pr-6 text-xs font-bold text-white placeholder-slate-600 outline-none focus:ring-1 focus:ring-indigo-500 w-64" 
                 placeholder="Search Staff Identity" 
               />
            </div>
            <button 
              onClick={() => setIsAddingStaff(true)}
              className="flex items-center gap-2 bg-indigo-500 text-white px-6 py-3 rounded-2xl font-black text-xs uppercase tracking-widest hover:scale-105 transition-all shadow-xl shadow-indigo-500/20"
            >
              <UserPlus className="w-4 h-4" /> Add New Staff
            </button>
         </div>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="text-left border-b border-white/5">
              <th className="p-6 text-[10px] uppercase font-black text-slate-500 tracking-widest">Employee ID</th>
              <th className="p-6 text-[10px] uppercase font-black text-slate-500 tracking-widest">Name</th>
              <th className="p-6 text-[10px] uppercase font-black text-slate-500 tracking-widest">Role</th>
              <th className="p-6 text-[10px] uppercase font-black text-slate-500 tracking-widest">Auth Status</th>
              <th className="p-6 text-[10px] uppercase font-black text-slate-500 tracking-widest">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {staff.filter(s => s.name.toLowerCase().includes(staffSearchTerm.toLowerCase()) || s.employeeId.toLowerCase().includes(staffSearchTerm.toLowerCase())).map(s => (
              <tr key={s.id} className="hover:bg-white/[0.02]">
                <td className="p-6 font-mono text-indigo-400 font-bold text-xs">{s.employeeId}</td>
                <td className="p-6 font-black text-white">{s.name}</td>
                <td className="p-6 capitalize text-slate-400 text-sm font-bold tracking-tight">
                   <div className="text-white font-bold">{s.role}</div>
                   <div className="text-[10px] text-slate-500">{s.specialization}</div>
                </td>
                <td className="p-6">
                   <div className={cn(
                     "inline-flex items-center gap-2 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest border",
                     s.isFirstLogin ? "bg-amber-500/10 text-amber-500" : "bg-emerald-500/10 text-emerald-400"
                   )}>
                      {s.isFirstLogin ? 'Pending Reset' : 'Active'}
                   </div>
                </td>
                <td className="p-6">
                   <div className="flex gap-2">
                     <button 
                       onClick={() => {
                         setResettingPasswordStaff(s);
                         generateTempPassword();
                       }}
                       className="p-2 hover:bg-white/5 rounded-xl text-slate-400" 
                       title="Reset Password"
                     >
                        <Key className="w-4 h-4" />
                     </button>
                     <button 
                       onClick={() => setEditingStaff(s)}
                       className="p-2 hover:bg-white/5 rounded-xl text-slate-400" 
                       title="Edit Details"
                     >
                        <Edit className="w-4 h-4" />
                     </button>
                     <button 
                       onClick={() => {
                        if (confirm(`Are you sure you want to remove ${s.name}?`)) {
                          removeStaff(s.id);
                        }
                       }}
                       className="p-2 hover:bg-red-500/10 rounded-xl text-red-400" 
                       title="Delete Staff"
                     >
                        <Trash2 className="w-4 h-4" />
                     </button>
                   </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );

  const renderPatientMgmt = () => (
    <div className="bg-[#1E293B] rounded-[3rem] border border-white/5 shadow-2xl overflow-hidden">
      <div className="p-8 border-b border-white/5 flex items-center justify-between">
         <h3 className="text-xl font-black text-white">Master Patient Registry</h3>
         <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
            <input 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="bg-white/5 border border-white/10 rounded-full py-3 pl-12 pr-6 text-xs font-bold text-white placeholder-slate-600 outline-none focus:ring-1 focus:ring-indigo-500 w-64" 
              placeholder="Search MR# or Identity" 
            />
         </div>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="text-left border-b border-white/5">
              <th className="p-6 text-[10px] uppercase font-black text-slate-500 tracking-widest">MR Number</th>
              <th className="p-6 text-[10px] uppercase font-black text-slate-500 tracking-widest">Patient Name</th>
              <th className="p-6 text-[10px] uppercase font-black text-slate-500 tracking-widest">Plan Tier</th>
              <th className="p-6 text-[10px] uppercase font-black text-slate-500 tracking-widest">Joined</th>
              <th className="p-6 text-[10px] uppercase font-black text-slate-500 tracking-widest">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {patients.filter(p => p.name.toLowerCase().includes(searchTerm.toLowerCase()) || p.mrNumber.toLowerCase().includes(searchTerm.toLowerCase())).map(p => (
              <tr key={p.id} className="hover:bg-white/[0.02]">
                <td className="p-6 font-mono text-indigo-400 font-bold text-xs">{p.mrNumber}</td>
                <td className="p-6">
                   <div className="font-black text-white">{p.name}</div>
                   <div className="text-[10px] text-slate-500 font-bold uppercase">{p.email}</div>
                </td>
                <td className="p-6">
                   <span className={cn(
                     "px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest border",
                     p.plan === 'hybrid' ? "bg-purple-500/10 text-purple-400" : "bg-blue-500/10 text-blue-400"
                   )}>
                      {p.plan}
                   </span>
                </td>
                <td className="p-6 text-slate-400 font-bold text-xs">{new Date(p.joinDate).toLocaleDateString()}</td>
                <td className="p-6">
                   <div className="flex gap-2">
                     <button 
                       onClick={() => setViewingPatient(p)}
                       className="p-2 hover:bg-white/5 rounded-xl text-indigo-400" 
                       title="View Case File"
                     >
                        <FileText className="w-5 h-5" />
                     </button>
                     <button 
                       onClick={() => setEditingPatient(p)}
                       className="p-2 hover:bg-white/5 rounded-xl text-slate-400" 
                       title="Edit Patient"
                     >
                        <Edit className="w-4 h-4" />
                     </button>
                     <button 
                       onClick={() => {
                         if (confirm(`Are you sure you want to delete patient ${p.name}? All associated appointments will also be removed.`)) {
                           removePatient(p.id);
                         }
                       }}
                       className="p-2 hover:bg-red-500/10 rounded-xl text-red-400" 
                       title="Delete Patient"
                     >
                        <Trash2 className="w-4 h-4" />
                     </button>
                   </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );

  const renderAppointmentOversight = () => (
    <div className="space-y-10">
       <div className="bg-[#1E293B] rounded-[3rem] border border-white/5 shadow-2xl overflow-hidden">
          <div className="p-8 border-b border-white/5">
             <h3 className="text-xl font-black text-white">Global Appointment Ledger</h3>
          </div>
          <div className="overflow-x-auto">
             <table className="w-full">
                <thead>
                   <tr className="text-left border-b border-white/5">
                      <th className="p-6 text-[10px] uppercase font-black text-slate-500 tracking-widest">Schedule</th>
                      <th className="p-6 text-[10px] uppercase font-black text-slate-500 tracking-widest">Patient</th>
                      <th className="p-6 text-[10px] uppercase font-black text-slate-500 tracking-widest">Practitioner</th>
                      <th className="p-6 text-[10px] uppercase font-black text-slate-500 tracking-widest">Status</th>
                      <th className="p-6 text-[10px] uppercase font-black text-slate-500 tracking-widest">Action</th>
                   </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                   {appointments
                      .sort((a,b) => new Date(b.requestedTime).getTime() - new Date(a.requestedTime).getTime())
                      .map(app => (
                       <tr key={app.id} className={cn("hover:bg-white/[0.02]", app.status === 'PENDING_ACCEPT' && "bg-amber-500/[0.03]")}>
                         <td className="p-6">
                            <div className="flex items-center gap-3">
                               <Calendar className={cn("w-4 h-4", app.status === 'PENDING_ACCEPT' ? "text-amber-500" : "text-slate-500")} />
                               <div className="text-sm font-bold text-white">{new Date(app.requestedTime).toLocaleDateString()}</div>
                            </div>
                            <div className="flex items-center gap-3 mt-1 text-slate-500">
                               <Clock className="w-4 h-4" />
                               <div className="text-xs font-black">{new Date(app.requestedTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</div>
                            </div>
                         </td>
                         <td className="p-6">
                            <div className="font-black text-white">{app.patientName}</div>
                            {app.status === 'PENDING_ACCEPT' && <div className="text-[8px] font-black text-amber-500 uppercase tracking-widest mt-1">Awaiting Approval</div>}
                         </td>
                         <td className="p-6 font-black text-indigo-400">{app.doctorName}</td>
                         <td className="p-6">
                            <div className={cn(
                              "inline-flex items-center gap-2 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest border",
                              app.status === 'ACCEPTED' ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20" : 
                              app.status === 'PENDING_ACCEPT' ? "bg-amber-500/10 text-amber-400 border-amber-500/20 shadow-[0_0_10px_rgba(245,158,11,0.1)]" : 
                              app.status === 'READY' ? "bg-indigo-500/10 text-indigo-400 border-indigo-500/20 shadow-[0_0_10px_rgba(99,102,241,0.1)]" :
                              app.status === 'IN_PROGRESS' ? "bg-purple-500/10 text-purple-400 border-purple-500/20 shadow-[0_0_10px_rgba(168,85,247,0.1)] animate-pulse" :
                              app.status === 'RESCHEDULE_PENDING' ? "bg-pink-500/10 text-pink-400 border-pink-500/20 shadow-[0_0_10px_rgba(236,72,153,0.1)] font-black" :
                              app.status === 'COMPLETED' ? "bg-blue-500/10 text-blue-400 border-blue-500/20 shadow-inner" :
                              "bg-red-500/10 text-red-500 border-red-500/20"
                            )}>
                               {app.status}
                            </div>
                         </td>
                         <td className="p-6">
                            <div className="flex gap-2">
                              {app.status === 'PENDING_ACCEPT' && (
                                <button 
                                  onClick={() => updateAppointment(app.id, { status: 'ACCEPTED' })}
                                  className="p-2 bg-emerald-500 text-white rounded-xl hover:bg-emerald-400 transition-all border border-emerald-400/50"
                                  title="Approve Session"
                                >
                                   <CheckCircle className="w-5 h-5" />
                                </button>
                              )}
                              {app.status === 'RESCHEDULE_PENDING' && (
                                <button 
                                  onClick={() => {
                                     const newDate = prompt("Approve Reschedule: Enter New Requested ISO Time", app.requestedTime);
                                     if (newDate) updateAppointment(app.id, { status: 'PENDING_ACCEPT', requestedTime: newDate });
                                  }}
                                  className="p-2 bg-pink-500 text-white rounded-xl hover:bg-pink-400 transition-all border border-pink-400/50"
                                  title="Approve Reschedule"
                                >
                                   <Calendar className="w-5 h-5" />
                                </button>
                              )}
                              <button 
                                onClick={() => setViewingAppointment(app)}
                                className="p-2 hover:bg-white/5 rounded-xl text-slate-400" 
                                title="View Details"
                              >
                                 <Search className="w-5 h-5" />
                              </button>
                              <button 
                                onClick={() => setEditingAppointment(app)}
                                className="p-2 hover:bg-white/5 rounded-xl text-indigo-400" 
                                title="Edit Status"
                              >
                                 <Edit className="w-5 h-5" />
                              </button>
                              <button 
                                onClick={() => {
                                  if (confirm("Cancel this appointment?")) {
                                    updateAppointment(app.id, { status: 'CANCELLED' });
                                  }
                                }}
                                className="p-2 hover:bg-red-500/10 rounded-xl text-red-400" 
                                title="Cancel"
                              >
                                 <Trash2 className="w-5 h-5" />
                              </button>
                            </div>
                         </td>
                      </tr>
                    ))}
                 </tbody>
             </table>
          </div>
       </div>
    </div>
  );

  return (
    <div className="space-y-10">
      {activeTab === 'dashboard' && renderDashboard()}
      {activeTab === 'staff' && renderStaff()}
      {activeTab === 'patient-mgmt' && renderPatientMgmt()}
      {activeTab === 'appointment-oversight' && renderAppointmentOversight()}

      {/* Add Staff Modal */}
      <AnimatePresence>
         {isAddingStaff && (
           <motion.div 
             initial={{ opacity: 0 }}
             animate={{ opacity: 1 }}
             exit={{ opacity: 0 }}
             className="fixed inset-0 z-[60] bg-black/80 backdrop-blur-sm flex items-center justify-center p-6"
           >
              <motion.div 
                initial={{ scale: 0.9, y: 20 }}
                animate={{ scale: 1, y: 0 }}
                className="w-full max-w-xl bg-[#1E293B] rounded-[3rem] border border-white/10 shadow-2xl overflow-hidden"
              >
                 <div className="p-8 border-b border-white/5 flex items-center justify-between">
                    <h3 className="text-2xl font-black text-white tracking-tight">Onboard New Staff Member</h3>
                    <button onClick={() => setIsAddingStaff(false)} className="p-2 text-slate-500 hover:text-white transition-all">
                       <X className="w-6 h-6" />
                    </button>
                 </div>
                 
                 <form onSubmit={handleAddStaff} className="p-10 space-y-6">
                    <div className="grid grid-cols-2 gap-6">
                       <div>
                          <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-3">Staff Name</label>
                          <input 
                            value={newStaffData.name}
                            onChange={(e) => setNewStaffData({...newStaffData, name: e.target.value})}
                            placeholder="Dr. Sarah Connor" 
                            className="w-full p-4 bg-white/5 border border-white/10 rounded-2xl outline-none text-white font-bold" 
                            required 
                          />
                       </div>
                       <div>
                          <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-3">Email Identity</label>
                          <input 
                            type="email" 
                            value={newStaffData.email}
                            onChange={(e) => setNewStaffData({...newStaffData, email: e.target.value})}
                            placeholder="sarah@vsight.com" 
                            className="w-full p-4 bg-white/5 border border-white/10 rounded-2xl outline-none text-white font-bold" 
                            required 
                          />
                       </div>
                       <div>
                          <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-3">Role Designation</label>
                          <select 
                            value={newStaffData.role}
                            onChange={(e) => setNewStaffData({...newStaffData, role: e.target.value as Staff['role']})}
                            className="w-full p-4 bg-white/5 border border-white/10 rounded-2xl outline-none text-white font-bold appearance-none bg-[#1E293B]"
                          >
                             <option value="doctor" className="bg-[#1E293B] text-white">Optometrist (Doctor)</option>
                             <option value="therapist" className="bg-[#1E293B] text-white">Visual Therapist</option>
                             <option value="finance" className="bg-[#1E293B] text-white">Finance Manager</option>
                             <option value="admin" className="bg-[#1E293B] text-white">Operations Admin</option>
                          </select>
                       </div>
                       <div>
                          <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-3">Consultation Fee (PKR)</label>
                          <input 
                            type="number" 
                            value={newStaffData.fee}
                            onChange={(e) => setNewStaffData({...newStaffData, fee: e.target.value})}
                            placeholder="3000" 
                            className="w-full p-4 bg-white/5 border border-white/10 rounded-2xl outline-none text-white font-bold" 
                          />
                       </div>
                       <div className="col-span-2">
                          <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-3">Specialization</label>
                          <input 
                            value={newStaffData.specialization}
                            onChange={(e) => setNewStaffData({...newStaffData, specialization: e.target.value})}
                            placeholder="E.g. Pediatric Vision, Neuro-Ophthalmology" 
                            className="w-full p-4 bg-white/5 border border-white/10 rounded-2xl outline-none text-white font-bold" 
                          />
                       </div>
                    </div>
                    
                    <div className="p-6 bg-amber-500/5 border border-amber-500/20 rounded-2xl">
                       <p className="text-[10px] font-black text-amber-500 uppercase tracking-widest flex items-center gap-2 mb-2">
                          <AlertCircle className="w-4 h-4" /> Security Note
                       </p>
                       <p className="text-xs text-amber-500/60 font-medium tracking-tight">Onboarding will generate a temporary login token sent to the email above. Staff must reset password on first entry.</p>
                    </div>

                    <button className="w-full bg-indigo-500 text-white p-5 rounded-2xl font-black text-sm uppercase tracking-widest hover:scale-[1.02] active:scale-95 transition-all shadow-xl shadow-indigo-500/20">
                       PROVISION ACCESS
                    </button>
                 </form>
              </motion.div>
           </motion.div>
         )}
      </AnimatePresence>

      {/* Edit Staff Modal */}
      <AnimatePresence>
         {editingStaff && (
           <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-[60] bg-black/80 backdrop-blur-sm flex items-center justify-center p-6">
              <motion.div initial={{ scale: 0.9, y: 20 }} animate={{ scale: 1, y: 0 }} className="w-full max-w-xl bg-[#1E293B] rounded-[3rem] border border-white/10 p-10">
                 <div className="flex justify-between items-center mb-10">
                    <h3 className="text-2xl font-black text-white">Edit Staff Member</h3>
                    <button onClick={() => setEditingStaff(null)}><X className="w-6 h-6 text-slate-500" /></button>
                 </div>
                 <div className="space-y-6">
                    <div>
                       <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-3">Full Name</label>
                       <input value={editingStaff.name} onChange={e => setEditingStaff({...editingStaff, name: e.target.value})} className="w-full p-4 bg-white/5 border border-white/10 rounded-2xl text-white font-bold" />
                    </div>
                    <div>
                       <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-3">Email Address</label>
                       <input value={editingStaff.email} onChange={e => setEditingStaff({...editingStaff, email: e.target.value})} className="w-full p-4 bg-white/5 border border-white/10 rounded-2xl text-white font-bold" />
                    </div>
                    <div className="grid grid-cols-2 gap-6">
                       <div>
                          <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-3">Role</label>
                          <select value={editingStaff.role} onChange={e => setEditingStaff({...editingStaff, role: e.target.value as any})} className="w-full p-4 bg-white/5 border border-white/10 rounded-2xl text-white font-bold appearance-none bg-[#1E293B]">
                             <option value="doctor" className="bg-[#1E293B] text-white">Doctor</option>
                             <option value="admin" className="bg-[#1E293B] text-white">Admin</option>
                             <option value="finance" className="bg-[#1E293B] text-white">Finance</option>
                             <option value="therapist" className="bg-[#1E293B] text-white">Therapist</option>
                          </select>
                       </div>
                       <div>
                          <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-3">Consultation Fee</label>
                          <input type="number" value={editingStaff.feePerSession} onChange={e => setEditingStaff({...editingStaff, feePerSession: parseInt(e.target.value)})} className="w-full p-4 bg-white/5 border border-white/10 rounded-2xl text-white font-bold" />
                       </div>
                    </div>
                    <div>
                       <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-3">Account Status</label>
                       <select 
                         value={editingStaff.status} 
                         onChange={e => setEditingStaff({...editingStaff, status: e.target.value as any})} 
                         className="w-full p-4 bg-white/5 border border-white/10 rounded-2xl text-white font-bold appearance-none bg-[#1E293B]"
                       >
                          <option value="active" className="bg-[#1E293B] text-white">Active</option>
                          <option value="suspended" className="bg-[#1E293B] text-white">Suspended</option>
                          <option value="on-leave" className="bg-[#1E293B] text-white">On Leave</option>
                       </select>
                    </div>
                 </div>
                 <button 
                   onClick={() => { updateStaff(editingStaff); setEditingStaff(null); }}
                   className="w-full mt-10 bg-indigo-500 text-white p-5 rounded-2xl font-black text-xs uppercase tracking-widest hover:scale-105 transition-all"
                 >
                   Save Changes
                 </button>
              </motion.div>
           </motion.div>
         )}
      </AnimatePresence>

      {/* Edit Patient Modal */}
      <AnimatePresence>
         {editingPatient && (
           <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-[60] bg-black/80 backdrop-blur-sm flex items-center justify-center p-6">
              <motion.div initial={{ scale: 0.9, y: 20 }} animate={{ scale: 1, y: 0 }} className="w-full max-w-xl bg-[#1E293B] rounded-[3rem] border border-white/10 p-10">
                 <div className="flex justify-between items-center mb-10">
                    <h3 className="text-2xl font-black text-white">Edit Patient Profile</h3>
                    <button onClick={() => setEditingPatient(null)}><X className="w-6 h-6 text-slate-500" /></button>
                 </div>
                 <div className="space-y-6">
                    <div>
                       <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-3">Patient Name</label>
                       <input value={editingPatient.name} onChange={e => setEditingPatient({...editingPatient, name: e.target.value})} className="w-full p-4 bg-white/5 border border-white/10 rounded-2xl text-white font-bold" />
                    </div>
                    <div>
                       <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-3">Phone Number</label>
                       <input value={editingPatient.phone} onChange={e => setEditingPatient({...editingPatient, phone: e.target.value})} className="w-full p-4 bg-white/5 border border-white/10 rounded-2xl text-white font-bold" />
                    </div>
                    <div className="grid grid-cols-2 gap-6">
                       <div>
                          <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-3">Plan Tier</label>
                          <select 
                            value={editingPatient.plan} 
                            onChange={e => setEditingPatient({...editingPatient, plan: e.target.value as any})} 
                            className="w-full p-4 bg-[#1E293B] border border-white/10 rounded-2xl text-white font-bold appearance-none cursor-pointer focus:ring-2 focus:ring-indigo-500"
                          >
                             <option value="trial" className="bg-[#1E293B] text-white">Trial</option>
                             <option value="autopilot" className="bg-[#1E293B] text-white">Autopilot</option>
                             <option value="hybrid" className="bg-[#1E293B] text-white">Hybrid</option>
                          </select>
                       </div>
                       <div>
                          <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-3">Expiry Date</label>
                          <input type="date" value={editingPatient.planExpiry.split('T')[0]} onChange={e => setEditingPatient({...editingPatient, planExpiry: new Date(e.target.value).toISOString()})} className="w-full p-4 bg-white/5 border border-white/10 rounded-2xl text-white font-bold" />
                       </div>
                    </div>
                 </div>
                 <button 
                   onClick={() => { updatePatient(editingPatient); setEditingPatient(null); }}
                   className="w-full mt-10 bg-indigo-500 text-white p-5 rounded-2xl font-black text-xs uppercase tracking-widest hover:scale-105 transition-all"
                 >
                   Update Records
                 </button>
              </motion.div>
           </motion.div>
         )}
      </AnimatePresence>

      {/* View Patient Modal (Case File) */}
      <AnimatePresence>
         {viewingPatient && (
           <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-[60] bg-black/80 backdrop-blur-sm flex items-center justify-center p-6">
              <motion.div initial={{ scale: 0.9, y: 20 }} animate={{ scale: 1, y: 0 }} className="w-full max-w-4xl bg-[#1E293B] rounded-[3.5rem] border border-white/10 p-12 max-h-[90vh] overflow-y-auto">
                 <div className="flex justify-between items-start mb-12">
                    <div>
                       <h2 className="text-4xl font-black text-white tracking-tight mb-2">{viewingPatient.name}</h2>
                       <div className="flex gap-4 items-center">
                          <span className="text-[10px] font-black text-indigo-400 uppercase tracking-widest">{viewingPatient.mrNumber}</span>
                          <span className="w-1 h-1 bg-slate-700 rounded-full" />
                          <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest capitalize">{viewingPatient.plan} Plan</span>
                       </div>
                    </div>
                    <button onClick={() => setViewingPatient(null)} className="p-3 bg-white/5 hover:bg-white/10 rounded-2xl transition-all"><X className="w-6 h-6 text-slate-500" /></button>
                 </div>

                 <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-12">
                    <div className="bg-white/5 p-8 rounded-3xl border border-white/5">
                       <div className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2">VA Status</div>
                       <div className="text-2xl font-black text-white">{viewingPatient.vaHistory[0]?.value || 'N/A'}</div>
                    </div>
                    <div className="bg-white/5 p-8 rounded-3xl border border-white/5">
                       <div className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2">Total Sessions</div>
                       <div className="text-2xl font-black text-indigo-400">{viewingPatient.sessions.length}</div>
                    </div>
                    <div className="bg-white/5 p-8 rounded-3xl border border-white/5">
                       <div className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2">Join Date</div>
                       <div className="text-2xl font-black text-emerald-400">{new Date(viewingPatient.joinDate).toLocaleDateString()}</div>
                    </div>
                 </div>

                 <div className="space-y-10">
                    <div>
                       <h4 className="text-sm font-black text-white uppercase tracking-widest mb-6">Recent Appointments</h4>
                       <div className="space-y-3">
                          {appointments.filter(a => a.patientId === viewingPatient.id).length > 0 ? (
                             appointments.filter(a => a.patientId === viewingPatient.id).map(app => (
                               <div key={app.id} className="p-5 bg-white/5 rounded-2xl border border-white/5 flex items-center justify-between">
                                  <div className="flex items-center gap-4">
                                     <Calendar className="w-5 h-5 text-indigo-400" />
                                     <div>
                                        <div className="text-sm font-bold text-white">{new Date(app.requestedTime).toLocaleDateString()}</div>
                                        <div className="text-[10px] font-black text-slate-500 uppercase tracking-widest">With {app.doctorName}</div>
                                     </div>
                                  </div>
                                  <div className={cn("px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest border", app.status === 'ACCEPTED' || app.status === 'COMPLETED' ? "bg-emerald-500/10 text-emerald-400" : "bg-amber-500/10 text-amber-500")}>{app.status}</div>
                               </div>
                             ))
                          ) : (
                             <p className="text-xs text-slate-500 italic">No appointments found for this patient.</p>
                          )}
                       </div>
                    </div>

                    <div>
                       <h4 className="text-sm font-black text-white uppercase tracking-widest mb-6">Visual Acuity History</h4>
                       <div className="overflow-x-auto bg-white/5 rounded-3xl border border-white/5">
                          <table className="w-full">
                             <thead>
                                <tr className="text-left border-b border-white/5">
                                   <th className="p-5 text-[10px] font-black text-slate-500 uppercase tracking-widest">Date</th>
                                   <th className="p-5 text-[10px] font-black text-slate-500 uppercase tracking-widest">Value</th>
                                   <th className="p-5 text-[10px] font-black text-slate-500 uppercase tracking-widest">Scale</th>
                                </tr>
                             </thead>
                             <tbody className="text-sm font-medium text-slate-400">
                                {viewingPatient.vaHistory.map((va, i) => (
                                   <tr key={i} className="border-b border-white/5 last:border-0">
                                      <td className="p-5">{new Date(va.date).toLocaleDateString()}</td>
                                      <td className="p-5 font-bold text-white">{va.value}</td>
                                      <td className="p-5 uppercase">{va.scale}</td>
                                   </tr>
                                ))}
                             </tbody>
                          </table>
                       </div>
                    </div>
                 </div>
              </motion.div>
           </motion.div>
         )}
      </AnimatePresence>

      {/* Edit Appointment Modal */}
      <AnimatePresence>
         {editingAppointment && (
           <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-[60] bg-black/80 backdrop-blur-sm flex items-center justify-center p-6">
              <motion.div initial={{ scale: 0.9, y: 20 }} animate={{ scale: 1, y: 0 }} className="w-full max-w-xl bg-[#1E293B] rounded-[3rem] border border-white/10 p-10">
                 <div className="flex justify-between items-center mb-10">
                    <h3 className="text-2xl font-black text-white">Modify Appointment</h3>
                    <button onClick={() => setEditingAppointment(null)}><X className="w-6 h-6 text-slate-500" /></button>
                 </div>
                 <div className="space-y-8">
                    <div>
                        <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-3">Re-assign Doctor</label>
                        <select 
                          value={editingAppointment.doctorId} 
                          onChange={e => {
                            const dr = staff.find(s => s.id === e.target.value);
                            if (dr) setEditingAppointment({...editingAppointment, doctorId: dr.id, doctorName: dr.name});
                          }}
                          className="w-full p-4 bg-white/5 border border-white/10 rounded-2xl text-white font-bold appearance-none bg-[#1E293B]"
                        >
                           {staff.filter(s => s.role === 'doctor' || s.role === 'optometrist' || s.role === 'therapist').map(dr => (
                             <option key={dr.id} value={dr.id} className="bg-[#1E293B] text-white">{dr.name} ({dr.role})</option>
                           ))}
                        </select>
                    </div>
                    <div>
                        <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-3">Update Status</label>
                        <div className="grid grid-cols-2 gap-4">
                           {['PENDING_ACCEPT', 'ACCEPTED', 'COMPLETED', 'CANCELLED'].map(status => (
                             <button 
                               key={status}
                               onClick={() => setEditingAppointment({...editingAppointment, status: status as any})}
                               className={cn(
                                 "p-4 rounded-xl text-xs font-black uppercase tracking-widest border transition-all",
                                 editingAppointment.status === status ? "bg-indigo-500 border-indigo-500 text-white" : "bg-white/5 border-white/10 text-slate-400 hover:border-white/30"
                               )}
                             >
                               {status}
                             </button>
                           ))}
                        </div>
                    </div>
                    <div>
                       <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-3">Notes & Observations</label>
                       <textarea value={editingAppointment.notes} onChange={e => setEditingAppointment({...editingAppointment, notes: e.target.value})} className="w-full p-4 bg-white/5 border border-white/10 rounded-2xl text-white font-medium text-sm h-32" />
                    </div>
                 </div>
                 <button 
                   onClick={() => { updateAppointment(editingAppointment.id, editingAppointment); setEditingAppointment(null); }}
                   className="w-full mt-10 bg-indigo-500 text-white p-5 rounded-2xl font-black text-xs uppercase tracking-widest hover:scale-105 transition-all"
                 >
                   Apply Changes
                 </button>
              </motion.div>
           </motion.div>
         )}
      </AnimatePresence>

      {/* View Appointment Modal */}
      <AnimatePresence>
         {viewingAppointment && (
           <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-[60] bg-black/80 backdrop-blur-sm flex items-center justify-center p-6">
              <motion.div initial={{ scale: 0.9, y: 20 }} animate={{ scale: 1, y: 0 }} className="w-full max-w-xl bg-[#1E293B] rounded-[3.5rem] border border-white/10 p-12">
                 <div className="flex justify-between items-center mb-10">
                    <h3 className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em]">Appointment Intelligence</h3>
                    <button onClick={() => setViewingAppointment(null)}><X className="w-6 h-6 text-slate-500" /></button>
                 </div>
                 
                 <div className="space-y-12">
                    <div className="flex items-center gap-6">
                       <div className="w-20 h-20 bg-indigo-500/20 rounded-3xl flex items-center justify-center text-indigo-400">
                          <Clock className="w-10 h-10" />
                       </div>
                       <div>
                          <div className="text-3xl font-black text-white">{new Date(viewingAppointment.requestedTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</div>
                          <div className="text-sm font-bold text-slate-400">{new Date(viewingAppointment.requestedTime).toLocaleDateString(undefined, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</div>
                       </div>
                    </div>

                    <div className="grid grid-cols-2 gap-10">
                       <div className="space-y-2">
                          <div className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Patient</div>
                          <div className="text-xl font-bold text-white tracking-tight">{viewingAppointment.patientName}</div>
                       </div>
                       <div className="space-y-2">
                          <div className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Practitioner</div>
                          <div className="text-xl font-bold text-indigo-400 tracking-tight">{viewingAppointment.doctorName}</div>
                       </div>
                    </div>

                    <div className="p-8 bg-white/5 border border-white/5 rounded-3xl">
                       <div className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-4">Internal Notes</div>
                       <p className="text-xs font-medium text-slate-400 leading-relaxed italic">"{viewingAppointment.notes || 'No specific notes mentioned.'}"</p>
                    </div>

                    {viewingAppointment.meetLink && (
                       <a href={viewingAppointment.meetLink} target="_blank" rel="noreferrer" className="flex items-center justify-center gap-3 w-full p-5 bg-emerald-500 text-white rounded-2xl font-black text-xs uppercase tracking-widest shadow-xl shadow-emerald-500/20">
                          <Target className="w-5 h-5" /> Launch Virtual Session
                       </a>
                    )}

                    <AnimatePresence>
                      {resettingPasswordStaff && (
                        <motion.div 
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          exit={{ opacity: 0 }}
                          className="fixed inset-0 z-[100] bg-slate-900/80 backdrop-blur-sm flex items-center justify-center p-6"
                        >
                           <motion.div 
                             initial={{ scale: 0.9, y: 20 }}
                             animate={{ scale: 1, y: 0 }}
                             className="w-full max-w-md bg-[#1E293B] rounded-[3rem] p-10 border border-white/10 shadow-2xl text-center"
                           >
                              <div className="w-20 h-20 bg-amber-500/10 rounded-3xl flex items-center justify-center text-amber-500 mx-auto mb-6">
                                 <Key className="w-10 h-10" />
                              </div>
                              <h2 className="text-2xl font-black text-white mb-2">Security Override</h2>
                              <p className="text-slate-500 font-medium text-sm mb-8">You are about to reset the access credentials for <span className="text-white font-bold">{resettingPasswordStaff.name}</span>. This will force a password change on their next login.</p>
                              
                              <div className="bg-black/20 p-6 rounded-2xl border border-white/5 mb-8 group relative overflow-hidden">
                                 <div className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2">Temporary Access Key</div>
                                 <div className="text-2xl font-mono font-black text-indigo-400 tracking-wider">
                                    {tempPassword}
                                 </div>
                                 <button 
                                   onClick={() => {
                                     navigator.clipboard.writeText(tempPassword);
                                   }}
                                   className="absolute top-2 right-2 p-2 text-slate-600 hover:text-white transition-colors"
                                   title="Copy to clipboard"
                                 >
                                    <X className="w-4 h-4" />
                                 </button>
                                 <div className="mt-4 text-[9px] font-black text-amber-400 uppercase tracking-widest bg-amber-500/10 px-2 py-1 rounded inline-block">
                                    Status: First Login Required
                                 </div>
                              </div>

                              <div className="flex flex-col gap-3">
                                 <button 
                                   onClick={handleResetPassword}
                                   className="w-full bg-white text-slate-900 py-4 rounded-2xl font-black text-xs uppercase tracking-widest hover:scale-[1.02] transition-all shadow-xl shadow-white/5"
                                 >
                                    Confirm Reset & Update
                                 </button>
                                 <button 
                                   onClick={() => setResettingPasswordStaff(null)}
                                   className="w-full bg-white/5 text-slate-500 py-4 rounded-2xl font-black text-xs uppercase tracking-widest hover:text-white transition-all"
                                 >
                                    Cancel Mission
                                 </button>
                              </div>
                           </motion.div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                 </div>
              </motion.div>
           </motion.div>
         )}
      </AnimatePresence>
    </div>
  );
};
