import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useAuth } from '../../context/AuthContext';
import { 
  Activity, Globe, Zap, 
  Shield, DollarSign, Users, Award, 
  TrendingUp, ArrowRight, Settings, ExternalLink,
  Search, ChevronRight, ArrowUpRight, Clock, Target, 
  X, AlertCircle
} from 'lucide-react';
import { 
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
  PieChart, Pie, Cell, 
  BarChart, Bar
} from 'recharts';
import { cn } from '../../lib/utils';
import { FinancePortal } from '../finance/FinancePortal';
import { AdminPortal } from '../admin/AdminPortal';
import { DoctorPortal } from '../doctor/DoctorPortal';
import { PatientPortal } from '../patient/PatientPortal';
import { SystemConfig } from '../../types/index';

export const CEOPortal: React.FC<{ activeTab: string; onNavigate: (tab: string) => void }> = ({ activeTab, onNavigate }) => {
  const { pricingConfig, staff, patients, appointments, updatePricing, updateAppointment } = useAuth();
  const [subPage, setSubPage] = useState<string | null>(null);
  const [selectedStaffMember, setSelectedStaffMember] = useState<any | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [roleFilter, setRoleFilter] = useState('All');

  // PROBLEM 1 Fix: Ensure we reset subPage when swapping top-level tabs to avoid "stuck" views
  React.useEffect(() => {
    setSubPage(null);
  }, [activeTab]);

  const handleToggle = (field: keyof SystemConfig) => {
    const newSystem = { ...pricingConfig.system };
    if (field === 'payoutProcessing') {
      newSystem[field] = newSystem[field] === 'manual' ? 'auto' : 'manual';
    } else if (field === 'expansionMode') {
      newSystem[field] = newSystem[field] === 'limited' ? 'full' : 'limited';
    } else {
      (newSystem[field] as boolean) = !(newSystem[field] as boolean);
    }
    updatePricing({ ...pricingConfig, system: newSystem });
  };

  const renderKPIBox = (box: any) => (
    <div 
      key={box.label} 
      onClick={() => setSubPage(box.subId)}
      className="bg-[#1E293B] p-8 rounded-[2.5rem] border border-white/5 shadow-2xl hover:scale-105 transition-all cursor-pointer group relative overflow-hidden"
    >
       <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 blur-3xl rounded-full opacity-0 group-hover:opacity-100 transition-opacity" />
       <div className={cn("w-12 h-12 bg-white/5 rounded-2xl flex items-center justify-center mb-6 border border-white/10 group-hover:border-current transition-all", box.color)}>
          <box.icon className="w-6 h-6" />
       </div>
       <div className="text-4xl font-black text-white mb-1 tracking-tighter">{box.val}</div>
       <div className="text-[10px] font-bold uppercase text-slate-500 tracking-[0.2em] mb-1">{box.label}</div>
       <div className="text-[9px] font-black uppercase text-indigo-400 tracking-widest bg-indigo-500/10 px-2 py-0.5 rounded-full w-fit">
          {box.sub}
       </div>
    </div>
  );

  const renderDashboard = () => {
    const totalRevenue = patients.reduce((acc, p) => acc + (p.plan === 'hybrid' ? pricingConfig.hybridMonthly : pricingConfig.autopilotMonthly), 0);
    const revenueProgress = Math.min(100, Math.floor((totalRevenue / pricingConfig.monthlyRevenueTarget) * 100));

    const kpiBoxes = [
      { label: 'Patient Metrics', val: patients.length, icon: Users, color: 'text-blue-400', sub: 'Users Enrolled', subId: 'patient-analytics' },
      { label: 'Clinical Health', val: '98%', icon: Activity, color: 'text-purple-400', sub: 'Success Rate', subId: 'clinical-health' },
      { label: 'Ops Overview', val: staff.length, icon: Zap, color: 'text-orange-400', sub: 'Active Workforce', subId: 'operations-dashboard' },
      { label: 'Revenue Target', val: `${revenueProgress}%`, icon: DollarSign, color: 'text-emerald-400', sub: 'Q2 Performance', subId: 'revenue-analytics' },
      { label: 'Market Reach', val: 'PK', icon: Globe, color: 'text-indigo-400', sub: 'Current Region', subId: 'market-analytics' },
      { label: 'Staff Quality', val: 'A+', icon: Award, color: 'text-amber-400', sub: 'NPS Score', subId: 'staff-quality' },
    ];

    return (
      <div className="space-y-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {kpiBoxes.map(renderKPIBox)}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
           <div className="bg-indigo-600/10 border border-indigo-500/20 p-10 rounded-[3.5rem] flex flex-col justify-between">
              <div className="mb-10">
                 <h3 className="text-3xl font-black text-white mb-4 tracking-tight">Executive Summary</h3>
                 <p className="text-slate-400 font-medium leading-relaxed">System-wide performance indicators are within the target corridor for Q2 2026. Clinical efficacy maintains a strong lead at 98%, while market penetration in the PKR 1.5M target range is accelerating.</p>
              </div>
              <div className="flex items-center gap-6">
                 <div className="bg-white/5 p-6 rounded-3xl border border-white/5 flex-1">
                    <div className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">MoM Growth</div>
                    <div className="text-2xl font-black text-emerald-400">+12.4%</div>
                 </div>
                 <div className="bg-white/5 p-6 rounded-3xl border border-white/5 flex-1">
                    <div className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">Churn Rate</div>
                    <div className="text-2xl font-black text-red-400">1.2%</div>
                 </div>
              </div>
           </div>

           <div className="bg-[#1E293B] p-10 rounded-[3.5rem] border border-white/5">
              <h3 className="text-xl font-black text-white mb-8 tracking-tight">Revenue Breakdown</h3>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={[
                        { name: 'Trial', value: 33 },
                        { name: 'Autopilot', value: 45000 },
                        { name: 'Hybrid', value: 85000 }
                      ]}
                      innerRadius={60}
                      outerRadius={80}
                      paddingAngle={5}
                      dataKey="value"
                    >
                      <Cell fill="#818cf8" />
                      <Cell fill="#a855f7" />
                      <Cell fill="#22c55e" />
                    </Pie>
                    <Tooltip 
                      contentStyle={{ backgroundColor: '#1e293b', border: 'none', borderRadius: '12px', fontSize: '10px' }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
           </div>
        </div>
      </div>
    );
  };

  const renderClinicalHealth = () => {
    const trendData = [
      { month: 'Jan', rate: 92 },
      { month: 'Feb', rate: 94 },
      { month: 'Mar', rate: 95 },
      { month: 'Apr', rate: 96 },
      { month: 'May', rate: 97 },
      { month: 'Jun', rate: 98 },
    ];

    const therapies = [
      { name: 'Fruit Pop', sessions: 245, success: '94%' },
      { name: 'Shape Memory', sessions: 189, success: '91%' },
      { name: 'Vision Sudoku', sessions: 156, success: '88%' },
      { name: 'Maze Navigator', sessions: 134, success: '85%' },
    ];

    return (
      <div className="space-y-10">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-4xl font-black text-white tracking-tight">Clinical Health Dashboard</h2>
            <p className="text-slate-400 font-medium italic">Efficacy and performance metrics across all therapies</p>
          </div>
          <button onClick={() => setSubPage(null)} className="text-xs font-black text-slate-500 hover:text-white uppercase tracking-widest bg-white/5 px-4 py-2 rounded-xl transition-all">← Back to Overview</button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
           {[
             { label: 'Overall Success Rate', val: '98%', icon: Activity, color: 'text-emerald-400', trend: '+2%' },
             { label: 'Patient Recovery Rate', val: '87%', icon: TrendingUp, color: 'text-blue-400', trend: '+5%' },
             { label: 'Therapy Completion', val: '76%', icon: Target, color: 'text-purple-400', trend: '-1%' },
           ].map(stat => (
             <div key={stat.label} className="bg-[#1E293B] p-8 rounded-[2.5rem] border border-white/5 relative overflow-hidden group">
                <div className="absolute top-4 right-4 text-[10px] font-black text-emerald-400 flex items-center gap-1">{stat.trend} <ArrowUpRight className="w-3 h-3" /></div>
                <div className={cn("w-10 h-10 bg-white/5 rounded-xl flex items-center justify-center mb-6", stat.color)}>
                   <stat.icon className="w-5 h-5" />
                </div>
                <div className="text-4xl font-black text-white">{stat.val}</div>
                <div className="text-xs font-bold text-slate-500 uppercase tracking-widest mt-1">{stat.label}</div>
             </div>
           ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
           <div className="bg-[#1E293B] p-10 rounded-[3rem] border border-white/5">
              <h3 className="text-xl font-black text-white mb-8 tracking-tight">Success Rate Trend (Last 6 Months)</h3>
              <div className="h-64">
                 <ResponsiveContainer width="100%" height="100%">
                   <AreaChart data={trendData}>
                     <defs>
                        <linearGradient id="colorRate" x1="0" y1="0" x2="0" y2="1">
                           <stop offset="5%" stopColor="#10b981" stopOpacity={0.3}/>
                           <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                        </linearGradient>
                     </defs>
                     <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(255,255,255,0.05)" />
                     <XAxis dataKey="month" stroke="#475569" fontSize={11} />
                     <YAxis domain={[80, 100]} stroke="#475569" fontSize={11} />
                     <Tooltip contentStyle={{ backgroundColor: '#1e293b', border: 'none', borderRadius: '12px' }} />
                     <Area type="monotone" dataKey="rate" stroke="#10b981" strokeWidth={4} fillOpacity={1} fill="url(#colorRate)" />
                   </AreaChart>
                 </ResponsiveContainer>
              </div>
           </div>

           <div className="bg-[#1E293B] p-10 rounded-[3rem] border border-white/5">
              <h3 className="text-xl font-black text-white mb-8 tracking-tight">Therapy Performance</h3>
              <div className="overflow-x-auto">
                 <table className="w-full text-left">
                   <thead>
                     <tr className="text-[10px] font-black uppercase text-slate-500 tracking-widest border-b border-white/5">
                       <th className="pb-4">Therapy Name</th>
                       <th className="pb-4">Sessions</th>
                       <th className="pb-4">Success</th>
                     </tr>
                   </thead>
                   <tbody className="text-sm font-medium text-slate-300">
                      {therapies.map(t => (
                        <tr key={t.name} className="border-b border-white/5 last:border-0">
                          <td className="py-4 text-white font-bold">{t.name}</td>
                          <td className="py-4">{t.sessions}</td>
                          <td className="py-4">
                            <span className="px-2 py-1 bg-emerald-500/10 text-emerald-400 rounded-lg text-xs font-black">{t.success}</span>
                          </td>
                        </tr>
                      ))}
                   </tbody>
                 </table>
              </div>
           </div>
        </div>

        <div className="bg-white/5 p-10 rounded-[3rem] border border-white/5">
           <h3 className="text-xl font-black text-white mb-6">Game Usage Stats</h3>
           <div className="grid grid-cols-1 md:grid-cols-2 gap-10 items-center">
              <div className="flex items-center gap-8">
                 <div className="w-20 h-20 bg-indigo-500/20 rounded-[2rem] flex items-center justify-center border border-indigo-500/20">
                    <Zap className="w-10 h-10 text-indigo-400" />
                 </div>
                 <div>
                    <div className="text-xs font-black text-slate-500 uppercase tracking-widest mb-1">Most Played</div>
                    <div className="text-2xl font-black text-white">Fruit Pop</div>
                    <div className="text-xs font-bold text-indigo-400 italic">245 sessions this month</div>
                 </div>
              </div>
              <div className="flex items-center gap-8">
                 <div className="w-20 h-20 bg-purple-500/20 rounded-[2rem] flex items-center justify-center border border-purple-500/20">
                    <Clock className="w-10 h-10 text-purple-400" />
                 </div>
                 <div>
                    <div className="text-xs font-black text-slate-500 uppercase tracking-widest mb-1">Avg Session Duration</div>
                    <div className="text-2xl font-black text-white">12 Minutes</div>
                    <div className="text-xs font-bold text-purple-400 italic">Within optimal therapy window</div>
                 </div>
              </div>
           </div>
        </div>
      </div>
    );
  };

  const renderStaffQuality = () => {
    const filteredStaff = staff.filter(s => {
      const matchesSearch = s.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                            s.employeeId.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesRole = roleFilter === 'All' || s.role.toLowerCase() === roleFilter.toLowerCase();
      return matchesSearch && matchesRole;
    });

    const mockStats = {
      'VSG-CEO-0001': { perf: '98%', nps: 'A+', status: 'Active' },
      'VSG-ADM-0001': { perf: '95%', nps: 'A', status: 'Active' },
      'VSG-FIN-0001': { perf: '92%', nps: 'A-', status: 'Active' },
      'VSG-DR-0001': { perf: '97%', nps: 'A+', status: 'Active' },
      'VSG-OPT-0001': { perf: '91%', nps: 'B+', status: 'Active' },
    };

    return (
      <div className="space-y-10">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-4xl font-black text-white tracking-tight">Staff Quality Index</h2>
            <p className="text-slate-400 font-medium italic">Performance benchmarking and NPS tracking</p>
          </div>
          <button onClick={() => setSubPage(null)} className="text-xs font-black text-slate-500 hover:text-white uppercase tracking-widest bg-white/5 px-4 py-2 rounded-xl transition-all">← Back to Overview</button>
        </div>

        <div className="flex flex-col md:flex-row gap-6 items-center">
           <div className="relative flex-1 w-full">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
              <input 
                type="text" 
                placeholder="Search by name, ID, or role..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-12 pr-4 py-4 bg-[#1E293B] border border-white/5 rounded-2xl focus:ring-2 focus:ring-indigo-500 outline-none text-white font-medium"
              />
           </div>
           <div className="flex gap-2 bg-white/5 p-1 rounded-2xl border border-white/5">
              {[ 'All', 'Doctor', 'Admin', 'Finance', 'Optometrist' ].map(role => (
                <button 
                  key={role}
                  onClick={() => setRoleFilter(role)}
                  className={cn(
                    "px-6 py-3 rounded-xl text-xs font-black uppercase tracking-widest transition-all",
                    roleFilter === role ? "bg-white text-slate-900 shadow-xl" : "text-slate-500 hover:text-white"
                  )}
                >
                  {role}
                </button>
              ))}
           </div>
        </div>

        <div className="bg-[#1E293B] rounded-[3rem] border border-white/5 overflow-hidden shadow-2xl">
           <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="text-[10px] font-black uppercase text-slate-500 tracking-widest border-b border-white/5 bg-white/[0.02]">
                    <th className="px-8 py-6">Employee ID</th>
                    <th className="px-8 py-6">Name</th>
                    <th className="px-8 py-6">Role</th>
                    <th className="px-8 py-6">Status</th>
                    <th className="px-8 py-6 text-center">Perf. Score</th>
                    <th className="px-8 py-6 text-center">NPS Score</th>
                  </tr>
                </thead>
                <tbody className="text-sm font-medium text-slate-300">
                   {filteredStaff.map(s => {
                     const stats = mockStats[s.employeeId as keyof typeof mockStats] || { perf: 'N/A', nps: 'N/A', status: 'Active' };
                     return (
                      <tr 
                        key={s.id} 
                        className="border-b border-white/5 hover:bg-white/[0.02] cursor-pointer transition-colors"
                        onClick={() => setSelectedStaffMember(s)}
                      >
                        <td className="px-8 py-6 font-mono text-xs">{s.employeeId}</td>
                        <td className="px-8 py-6">
                           <div className="flex items-center gap-3">
                              <div className="w-8 h-8 rounded-full bg-white/5 flex items-center justify-center text-indigo-400 font-black text-[10px]">
                                 {s.name.charAt(0)}
                              </div>
                              {s.name}
                           </div>
                        </td>
                        <td className="px-8 py-6 capitalize">{s.role}</td>
                        <td className="px-8 py-6">
                           <span className="flex items-center gap-2">
                              <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]" />
                              {stats.status}
                           </span>
                        </td>
                        <td className="px-8 py-6 text-center text-white font-black">{stats.perf}</td>
                        <td className="px-8 py-6 text-center">
                           <span className={cn(
                             "px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest",
                             stats.nps.startsWith('A') ? "bg-emerald-500/10 text-emerald-400" : "bg-amber-500/10 text-amber-400"
                           )}>
                              {stats.nps}
                           </span>
                        </td>
                      </tr>
                     );
                   })}
                </tbody>
              </table>
           </div>
        </div>

        {/* Staff Detail Modal */}
        {selectedStaffMember && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-slate-900/80 backdrop-blur-sm">
             <motion.div 
               initial={{ opacity: 0, scale: 0.95 }}
               animate={{ opacity: 1, scale: 1 }}
               className="bg-[#1E293B] w-full max-w-4xl max-h-[80vh] overflow-y-auto rounded-[3rem] border border-white/10 shadow-2xl p-10 relative"
             >
                <button onClick={() => setSelectedStaffMember(null)} className="absolute top-8 right-8 p-2 text-slate-500 hover:text-white"><X className="w-6 h-6" /></button>
                
                <div className="flex items-center gap-8 mb-12">
                   <div className="w-24 h-24 rounded-[2rem] bg-indigo-500/20 flex items-center justify-center text-4xl text-indigo-400 font-black">
                      {selectedStaffMember.name.charAt(0)}
                   </div>
                   <div>
                      <h3 className="text-3xl font-black text-white tracking-tight">{selectedStaffMember.name}</h3>
                      <div className="flex items-center gap-4 mt-2">
                         <span className="text-xs font-black text-slate-500 uppercase tracking-widest">{selectedStaffMember.employeeId}</span>
                         <span className="w-1 h-1 bg-slate-700 rounded-full" />
                         <span className="text-xs font-black text-indigo-400 uppercase tracking-widest">{selectedStaffMember.role}</span>
                      </div>
                   </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                   <div className="bg-white/5 p-8 rounded-[2rem] border border-white/5">
                      <h4 className="text-sm font-black text-slate-500 uppercase tracking-widest mb-6">Patient Feedback Summary</h4>
                      <p className="text-slate-300 font-medium leading-relaxed italic">\"Extremely professional and knowledgeable. The sessions are engaging and tailored to the patient's specific needs. Highly recommended for vision therapy.\"</p>
                      <div className="mt-6 flex items-center gap-4">
                         <div className="flex gap-1">
                            {[1,2,3,4,5].map(i => <Award key={i} className="w-4 h-4 text-amber-400 fill-current" />)}
                         </div>
                         <span className="text-xs font-bold text-slate-500">Based on 48 reviews</span>
                      </div>
                   </div>
                   <div className="bg-white/5 p-8 rounded-[2rem] border border-white/5">
                      <h4 className="text-sm font-black text-slate-500 uppercase tracking-widest mb-6">Key Metrics</h4>
                      <div className="space-y-6">
                         <div>
                            <div className="flex justify-between text-[10px] font-black uppercase tracking-widest text-slate-500 mb-2">Session Completion Rate <span>94%</span></div>
                            <div className="w-full bg-white/5 h-1.5 rounded-full overflow-hidden">
                               <div className="h-full bg-emerald-500" style={{ width: '94%' }} />
                            </div>
                         </div>
                         <div>
                            <div className="flex justify-between text-[10px] font-black uppercase tracking-widest text-slate-500 mb-2">Patient Retention <span>88%</span></div>
                            <div className="w-full bg-white/5 h-1.5 rounded-full overflow-hidden">
                               <div className="h-full bg-indigo-500" style={{ width: '88%' }} />
                            </div>
                         </div>
                      </div>
                   </div>
                </div>

                <div className="mt-8 bg-indigo-500/5 p-8 rounded-[2rem] border border-indigo-500/10">
                   <h4 className="text-sm font-black text-white uppercase tracking-widest mb-4">Areas for Improvement</h4>
                   <ul className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {['Optimize session transition times', 'Enhanced documentation accuracy', 'Participate in AI-V2 beta training'].map(item => (
                        <li key={item} className="flex items-center gap-3 text-xs font-bold text-slate-400">
                           <div className="w-1.5 h-1.5 bg-indigo-500 rounded-full" />
                           {item}
                        </li>
                      ))}
                   </ul>
                </div>
             </motion.div>
          </div>
        )}
      </div>
    );
  };

  const renderPatientAnalytics = () => {
    const activePatients = patients.filter(p => p.isActive !== false).length;
    const tierData = [
      { name: 'Trial', value: patients.filter(p => p.plan === 'trial').length },
      { name: 'Autopilot', value: patients.filter(p => p.plan === 'autopilot').length },
      { name: 'Hybrid', value: patients.filter(p => p.plan === 'hybrid').length },
    ];
    
    const totalTierVal = tierData.reduce((a, b) => a + b.value, 0) || 1;

    return (
      <div className="space-y-10">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-4xl font-black text-white tracking-tight">Patient Analytics</h2>
            <p className="text-slate-400 font-medium italic">Demographics and acquisition trends</p>
          </div>
          <button onClick={() => setSubPage(null)} className="text-xs font-black text-slate-500 hover:text-white uppercase tracking-widest bg-white/5 px-4 py-2 rounded-xl transition-all">← Back to Overview</button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
           {[
             { label: 'Total Enrolled', val: patients.length, sub: 'All Time' },
             { label: 'Active Patients', val: activePatients, sub: 'Engagement High' },
             { label: 'Inactive / Pending', val: patients.length - activePatients, sub: 'Needs outreach' },
           ].map(stat => (
             <div key={stat.label} className="bg-[#1E293B] p-8 rounded-[2.5rem] border border-white/5">
                <div className="text-4xl font-black text-white mb-2">{stat.val}</div>
                <div className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">{stat.label}</div>
                <div className="text-[10px] font-bold text-indigo-400 italic">{stat.sub}</div>
             </div>
           ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
           <div className="bg-[#1E293B] p-10 rounded-[3rem] border border-white/5">
              <h3 className="text-xl font-black text-white mb-8 tracking-tight">Tier Distribution</h3>
              <div className="h-64 flex items-center">
                 <div className="flex-1">
                    <ResponsiveContainer width="100%" height="100%">
                       <PieChart>
                         <Pie data={tierData} dataKey="value" innerRadius={60} outerRadius={80} paddingAngle={5}>
                            <Cell fill="#6366f1" />
                            <Cell fill="#a855f7" />
                            <Cell fill="#22c55e" />
                         </Pie>
                         <Tooltip contentStyle={{ backgroundColor: '#1e293b', border: 'none', borderRadius: '12px' }} />
                       </PieChart>
                    </ResponsiveContainer>
                 </div>
                 <div className="space-y-4">
                    {tierData.map((t, i) => (
                      <div key={t.name} className="flex items-center gap-3">
                         <div className={cn("w-3 h-3 rounded-full", i === 0 ? "bg-indigo-500" : i === 1 ? "bg-purple-500" : "bg-emerald-500")} />
                         <span className="text-xs font-bold text-slate-300 capitalize">{t.name}</span>
                         <span className="text-xs font-black text-slate-500">{Math.round((t.value / totalTierVal) * 100)}%</span>
                      </div>
                    ))}
                 </div>
              </div>
           </div>
           
           <div className="bg-[#1E293B] p-10 rounded-[3rem] border border-white/5">
              <h3 className="text-xl font-black text-white mb-8 tracking-tight">Growth Chart (Daily Acquisition)</h3>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                   <BarChart data={[{ d: '1', v: 2 }, { d: '2', v: 5 }, { d: '3', v: 1 }, { d: '4', v: 4 }, { d: '5', v: 8 }, { d: '6', v: 3 }, { d: '7', v: 6 }]}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(255,255,255,0.05)" />
                      <XAxis dataKey="d" stroke="#475569" fontSize={11} />
                      <YAxis stroke="#475569" fontSize={11} />
                      <Tooltip contentStyle={{ backgroundColor: '#1e293b', border: 'none', borderRadius: '12px' }} />
                      <Bar dataKey="v" fill="#818cf8" radius={[4, 4, 0, 0]} />
                   </BarChart>
                </ResponsiveContainer>
              </div>
           </div>
        </div>
      </div>
    );
  };

  const renderRevenueAnalytics = () => {
    const totalRevenue = patients.reduce((acc, p) => acc + (p.plan === 'hybrid' ? pricingConfig.hybridMonthly : pricingConfig.autopilotMonthly), 0);
    const revenueProgress = Math.min(100, Math.floor((totalRevenue / pricingConfig.monthlyRevenueTarget) * 100));

    const revenueByTier = {
      trial: 0,
      autopilot: patients.filter(p => p.plan === 'autopilot').length * pricingConfig.autopilotMonthly,
      hybrid: patients.filter(p => p.plan === 'hybrid').length * pricingConfig.hybridMonthly
    };

    return (
      <div className="space-y-10">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-4xl font-black text-white tracking-tight">Revenue Analytics</h2>
            <p className="text-slate-400 font-medium italic">Financial performance against Q2 targets</p>
          </div>
          <button onClick={() => setSubPage(null)} className="text-xs font-black text-slate-500 hover:text-white uppercase tracking-widest bg-white/5 px-4 py-2 rounded-xl transition-all">← Back to Overview</button>
        </div>

        <div className="bg-[#1E293B] p-10 rounded-[3rem] border border-white/5 shadow-2xl relative overflow-hidden">
           <div className="absolute top-0 right-0 w-[40%] h-full bg-gradient-to-l from-indigo-500/10 to-transparent" />
           <div className="relative z-10">
              <div className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-4">Q2 Revenue Target Progress</div>
              <div className="flex items-end gap-6 mb-8">
                 <div className="text-6xl font-black text-white">PKR {totalRevenue.toLocaleString()}</div>
                 <div className="text-xl font-bold text-slate-500 mb-2">/ PKR {pricingConfig.monthlyRevenueTarget.toLocaleString()}</div>
                 <div className="ml-auto text-3xl font-black text-emerald-400">{revenueProgress}%</div>
              </div>
              <div className="w-full bg-white/5 h-4 rounded-full overflow-hidden p-1 border border-white/10">
                 <div className="h-full bg-gradient-to-r from-indigo-600 to-emerald-500 rounded-full shadow-[0_0_15px_rgba(16,185,129,0.3)] transition-all duration-1000" style={{ width: `${revenueProgress}%` }} />
              </div>
           </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
           {[
             { label: 'Trial Revenue', val: `PKR ${revenueByTier.trial.toLocaleString()}`, color: 'text-indigo-400' },
             { label: 'Autopilot MRR', val: `PKR ${revenueByTier.autopilot.toLocaleString()}`, color: 'text-purple-400' },
             { label: 'Hybrid MRR', val: `PKR ${revenueByTier.hybrid.toLocaleString()}`, color: 'text-emerald-400' },
           ].map(stat => (
             <div key={stat.label} className="bg-white/5 p-8 rounded-[2.5rem] border border-white/5">
                <div className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2">{stat.label}</div>
                <div className={cn("text-2xl font-black", stat.color)}>{stat.val}</div>
             </div>
           ))}
        </div>

        <div className="bg-[#1E293B] p-10 rounded-[3rem] border border-white/5">
           <h3 className="text-xl font-black text-white mb-8 tracking-tight">Projected EOY Revenue</h3>
           <div className="flex items-center gap-10">
              <div className="flex-1 space-y-4">
                 <p className="text-slate-400 font-medium leading-relaxed">Based on current acquisition rates and retention curves, we are projected to reach 104% of the annual target by December. Market expansion in Northern regions is expected to yield an additional 15% surge.</p>
                 <div className="text-3xl font-black text-white">PKR {(totalRevenue * 12).toLocaleString()} <span className="text-sm font-bold text-emerald-400">Projected</span></div>
              </div>
              <div className="w-px h-24 bg-white/10" />
              <div className="text-center">
                 <div className="text-4xl font-black text-indigo-400 tracking-tighter">104%</div>
                 <div className="text-[10px] font-black text-slate-500 uppercase tracking-widest mt-1">Confidence Score</div>
              </div>
           </div>
        </div>
      </div>
    );
  };

  const renderOperationsHub = () => {
    const todayStr = new Date().toDateString();
    const todayApps = appointments.filter(a => new Date(a.requestedTime).toDateString() === todayStr);

    return (
      <div className="space-y-12">
        <div className="max-w-2xl">
          <h2 className="text-4xl font-black text-white tracking-tight mb-2">Operations Hub</h2>
          <p className="text-slate-400 font-medium italic">Resource allocation and real-time clinical monitoring</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
           {[
             { label: 'Appointments Today', val: todayApps.length, icon: Clock, color: 'text-indigo-400' },
             { label: 'Pending Requests', val: appointments.filter(a => a.status === 'PENDING_ACCEPT').length, icon: Target, color: 'text-amber-400' },
             { label: 'Doctor Availability', val: '84%', icon: Users, color: 'text-emerald-400' },
             { label: 'Dept. Status', val: 'Active', icon: Activity, color: 'text-blue-400' },
           ].map(stat => (
             <div key={stat.label} className="bg-[#1E293B] p-8 rounded-[2.5rem] border border-white/5 relative group">
                <div className={cn("w-10 h-10 bg-white/5 rounded-xl flex items-center justify-center mb-4 transition-transform group-hover:scale-110", stat.color)}>
                   <stat.icon className="w-5 h-5" />
                </div>
                <div className="text-3xl font-black text-white mb-1">{stat.val}</div>
                <div className="text-[10px] font-black text-slate-500 uppercase tracking-widest">{stat.label}</div>
             </div>
           ))}
        </div>

        <div className="bg-[#1E293B] p-10 rounded-[3rem] border border-white/5 overflow-hidden">
           <div className="flex items-center justify-between mb-8">
              <h3 className="text-xl font-black text-white tracking-tight">Clinical Operations Master Ledger</h3>
              <div className="flex gap-4">
                 <div className="flex items-center gap-2 px-4 py-2 bg-amber-500/10 rounded-xl border border-amber-500/20">
                    <div className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse" />
                    <span className="text-[10px] font-black text-amber-500 uppercase tracking-widest">{appointments.filter(a => a.status === 'pending').length} Actions Required</span>
                 </div>
              </div>
           </div>

           <div className="space-y-10">
              {/* Today's Queue */}
              <div className="space-y-4">
                 <h4 className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] mb-4 flex items-center gap-2">
                    <div className="w-4 h-px bg-slate-700" />
                    Active For Today ({todayApps.length})
                 </h4>
                 {todayApps.length > 0 ? todayApps.sort((a,b) => new Date(a.requestedTime).getTime() - new Date(b.requestedTime).getTime()).map((app, i) => {
                   const patient = patients.find(p => p.id === app.patientId);
                   const doctor = staff.find(s => s.id === app.doctorId);
                   return (
                     <div key={app.id} className="flex items-center justify-between p-6 bg-white/[0.02] border border-white/5 rounded-2xl hover:bg-white/[0.05] transition-all">
                        <div className="flex items-center gap-4">
                           <div className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center text-xs font-black text-slate-400">{i+1}</div>
                           <div>
                              <div className="text-sm font-bold text-white">{app.patientName}</div>
                              <div className="text-[10px] font-black text-slate-500 uppercase tracking-widest">
                                MR# {patient?.mrNumber || 'N/A'} • Dr. {doctor?.name || 'Assigned'}
                              </div>
                           </div>
                        </div>
                        <div className="flex items-center gap-8">
                           <div className="text-right">
                              <div className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">Status</div>
                              <div className={cn(
                                "px-3 py-1 rounded-full text-[10px] font-black uppercase",
                                app.status === 'confirmed' ? "bg-emerald-500/10 text-emerald-400" :
                                app.status === 'pending' ? "bg-amber-500/10 text-amber-400" :
                                "bg-white/5 text-slate-500"
                              )}>{app.status}</div>
                           </div>
                           <div className="text-right">
                              <div className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">Scheduled</div>
                              <div className="text-xs font-bold text-white">
                                {new Date(app.requestedTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                              </div>
                           </div>
                        </div>
                     </div>
                   );
                 }) : (
                   <div className="text-center py-10 bg-white/5 rounded-2xl border border-dashed border-white/10 text-slate-600 italic text-sm">No appointments scheduled for today</div>
                 )}
              </div>

              {/* Pending Approvals (Global) */}
              {appointments.filter(a => a.status === 'PENDING_ACCEPT' && new Date(a.requestedTime).toDateString() !== todayStr).length > 0 && (
                <div className="space-y-4">
                   <h4 className="text-[10px] font-black text-amber-500 uppercase tracking-[0.2em] mb-4 flex items-center gap-2">
                      <div className="w-4 h-px bg-amber-500/30" />
                      Pending Approval (Beyond Today)
                   </h4>
                   {appointments
                      .filter(a => a.status === 'PENDING_ACCEPT' && new Date(a.requestedTime).toDateString() !== todayStr)
                      .sort((a,b) => new Date(a.requestedTime).getTime() - new Date(b.requestedTime).getTime())
                      .map(app => (
                        <div key={app.id} className="flex items-center justify-between p-6 bg-amber-500/5 border border-amber-500/10 rounded-2xl">
                           <div className="flex items-center gap-4">
                              <AlertCircle className="w-5 h-5 text-amber-500" />
                              <div>
                                 <div className="text-sm font-bold text-white">{app.patientName}</div>
                                 <div className="text-[10px] font-black text-slate-500 uppercase tracking-widest">
                                    Date: {new Date(app.requestedTime).toLocaleDateString()} • Practitioner: {app.doctorName}
                                 </div>
                              </div>
                           </div>
                           <div className="flex gap-2">
                              <button 
                                onClick={() => updateAppointment(app.id, { status: 'ACCEPTED' })}
                                className="px-4 py-2 bg-emerald-500 text-white rounded-xl text-[10px] font-black uppercase tracking-widest hover:scale-105 transition-all shadow-lg shadow-emerald-500/20"
                              >
                                 Approve
                              </button>
                           </div>
                        </div>
                   ))}
                </div>
              )}

              {/* Future Pipeline */}
              <div className="space-y-4">
                 <h4 className="text-[10px] font-black text-indigo-400 uppercase tracking-[0.2em] mb-4 flex items-center gap-2">
                    <div className="w-4 h-px bg-indigo-500/30" />
                    Upcoming Clinical Load
                 </h4>
                 <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {appointments
                      .filter(a => a.status === 'confirmed' && new Date(a.requestedTime).getTime() > new Date().getTime() && new Date(a.requestedTime).toDateString() !== todayStr)
                      .sort((a,b) => new Date(a.requestedTime).getTime() - new Date(b.requestedTime).getTime())
                      .slice(0, 4)
                      .map(app => (
                        <div key={app.id} className="p-5 bg-white/[0.02] border border-white/5 rounded-2xl flex items-center justify-between">
                           <div>
                              <div className="text-xs font-bold text-white">{app.patientName}</div>
                              <div className="text-[10px] font-black text-slate-500 uppercase tracking-widest">{new Date(app.requestedTime).toLocaleDateString()} @ {new Date(app.requestedTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</div>
                           </div>
                           <div className="text-[9px] font-black text-indigo-400 bg-indigo-500/10 px-2 py-1 rounded">PROJECTION</div>
                        </div>
                    ))}
                    {appointments.filter(a => a.status === 'ACCEPTED' && new Date(a.requestedTime).getTime() > new Date().getTime() && new Date(a.requestedTime).toDateString() !== todayStr).length === 0 && (
                      <div className="col-span-2 text-center py-6 bg-white/5 rounded-2xl border border-white/5 text-slate-600 text-xs italic">No future sessions in immediate pipeline</div>
                    )}
                 </div>
              </div>
           </div>
        </div>
      </div>
    );
  };

  const renderPortalViews = () => (
    <div className="space-y-12">
        <div className="max-w-2xl">
          <h2 className="text-4xl font-black text-white tracking-tight mb-2">Portal Intelligence</h2>
          <p className="text-slate-400 font-medium italic">Cross-portal visibility and sub-system oversight</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
           {[
             { id: 'admin', label: 'Admin Portal', desc: 'Full staff + patient management', icon: Shield, color: 'text-orange-400' },
             { id: 'finance', label: 'Finance Portal', desc: 'Revenue, payouts, and pricing', icon: DollarSign, color: 'text-emerald-400' },
             { id: 'doctor', label: 'Doctor Portal', desc: 'Appointments and clinical logs', icon: Users, color: 'text-purple-400' },
             { id: 'patient', label: 'Patient Portal', desc: 'Patient-end training interface', icon: Activity, color: 'text-blue-400' },
           ].map(portal => (
             <div key={portal.id} className="bg-[#1E293B] p-8 rounded-[2.5rem] border border-white/5 group hover:border-indigo-500/30 transition-all flex flex-col items-center text-center">
                <div className={cn("w-16 h-16 bg-white/5 rounded-3xl flex items-center justify-center mb-8 border border-white/10 group-hover:scale-110 transition-transform", portal.color)}>
                   <portal.icon className="w-8 h-8" />
                </div>
                <h4 className="text-xl font-black text-white mb-2">{portal.label}</h4>
                <p className="text-xs text-slate-500 font-medium leading-relaxed mb-10">{portal.desc}</p>
                <button 
                  onClick={() => setSubPage(`view-${portal.id}`)}
                  className="w-full bg-white text-slate-900 py-4 rounded-2xl font-black text-xs uppercase tracking-widest hover:scale-105 transition-all shadow-xl shadow-white/5"
                >
                  Open Portal
                </button>
             </div>
           ))}
        </div>

        {/* Portal Preview Content */}
        {subPage?.startsWith('view-') && (
          <div className="mt-12 bg-[#0F172A] rounded-[3.5rem] border border-white/10 overflow-hidden shadow-2xl relative">
             <div className="bg-[#1E293B] p-6 border-b border-white/10 flex items-center justify-between">
                <div className="flex items-center gap-3">
                   <div className="w-8 h-8 rounded-lg bg-indigo-500/20 flex items-center justify-center text-indigo-400">
                      <ExternalLink className="w-4 h-4" />
                   </div>
                   <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">Snapshot: {subPage.replace('view-', '').toUpperCase()} PORTAL ACTIVE VIEW</span>
                </div>
                <button onClick={() => setSubPage(null)} className="text-red-400 text-xs font-black uppercase tracking-widest hover:text-red-300">Close Preview</button>
             </div>
             <div className="p-8 scale-[0.98] origin-top opacity-90 transition-all hover:opacity-100 max-h-[800px] overflow-y-auto">
                {subPage === 'view-admin' && <AdminPortal activeTab="dashboard" />}
                {subPage === 'view-finance' && <FinancePortal activeTab="dashboard" />}
                {subPage === 'view-doctor' && <DoctorPortal activeTab="dashboard" />}
                {subPage === 'view-patient' && <PatientPortal activeTab="dashboard" />}
             </div>
          </div>
        )}
    </div>
  );

  const renderEditControls = () => (
    <div className="space-y-12">
       <div className="max-w-2xl">
          <h2 className="text-4xl font-black text-white tracking-tight mb-2">CEO Master Controls</h2>
          <p className="text-slate-400 font-medium text-center mb-10 leading-relaxed italic">You have override authority over all platform sub-systems. Use these controls to maintain system integrity during peak loads or clinical maintenance.</p>
       </div>
       
       <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {[
            { id: 'publicSignups', label: 'Public Signups', desc: 'Control whether new patients can join the waiting list.', icon: Users, status: pricingConfig.system.publicSignups ? 'Enabled' : 'Disabled' },
            { id: 'maintenanceMode', label: 'Maintenance Mode', desc: 'Pause all non-emergency therapy sessions for core updates.', icon: Settings, status: pricingConfig.system.maintenanceMode ? 'Enabled' : 'Disabled' },
            { id: 'payoutProcessing', label: 'Payout Processing', desc: 'Grant final approval for all pending staff revenue batches.', icon: DollarSign, status: pricingConfig.system.payoutProcessing === 'auto' ? 'Auto' : 'Manual' },
            { id: 'expansionMode', label: 'Expansion Mode', desc: 'Enable regional onboarding for doctors outside current zone.', icon: Globe, status: pricingConfig.system.expansionMode === 'full' ? 'Full' : 'Limited' },
          ].map(ctrl => (
            <div key={ctrl.label} className="bg-[#1E293B] p-10 rounded-[3rem] border border-white/5 shadow-2xl flex items-center justify-between group">
               <div className="max-w-[70%]">
                  <h4 className="text-xl font-black text-white mb-2">{ctrl.label}</h4>
                  <p className="text-xs text-slate-500 font-medium leading-relaxed">{ctrl.desc}</p>
               </div>
               <div className="text-right">
                  <div className="text-[10px] font-black text-indigo-400 uppercase tracking-widest mb-2">{ctrl.status}</div>
                  <div 
                    onClick={() => handleToggle(ctrl.id as any)}
                    className="w-12 h-6 bg-indigo-500/20 rounded-full relative cursor-pointer"
                  >
                     <div className={cn("w-4 h-4 rounded-full absolute top-1 transition-all", (ctrl.status === 'Disabled' || ctrl.status === 'Manual' || ctrl.status === 'Limited') ? 'left-1 bg-slate-600' : 'right-1 bg-indigo-500')} />
                  </div>
               </div>
            </div>
          ))}
       </div>
    </div>
  );

  return (
    <div className="space-y-10">
      {/* 
        PROBLEM 1: Default active tab must be DASHBOARD.
        PROBLEM 2: Clinical Health card navigation.
        PROBLEM 3: Staff Quality card navigation.
      */}
      {activeTab === 'dashboard' && !subPage && renderDashboard()}
      {activeTab === 'dashboard' && subPage === 'clinical-health' && renderClinicalHealth()}
      {activeTab === 'dashboard' && subPage === 'staff-quality' && renderStaffQuality()}
      {activeTab === 'dashboard' && subPage === 'patient-analytics' && renderPatientAnalytics()}
      {activeTab === 'dashboard' && subPage === 'revenue-analytics' && renderRevenueAnalytics()}
      {activeTab === 'dashboard' && subPage === 'market-analytics' && (
        <div className="space-y-10">
           <div className="flex items-center justify-between">
              <div>
                <h2 className="text-4xl font-black text-white tracking-tight">Market Reach</h2>
                <p className="text-slate-400 font-medium italic">Geographical expansion and regional performance</p>
              </div>
              <button onClick={() => setSubPage(null)} className="text-xs font-black text-slate-500 hover:text-white uppercase tracking-widest bg-white/5 px-4 py-2 rounded-xl transition-all">← Back to Overview</button>
           </div>
           <div className="bg-[#1E293B] p-20 rounded-[4rem] border border-white/5 flex flex-col items-center justify-center text-center">
              <Globe className="w-24 h-24 text-indigo-400 mb-8 animate-pulse" />
              <h3 className="text-3xl font-black text-white mb-4">Regional Node: PAKISTAN ACTIVE</h3>
              <p className="text-slate-400 font-medium max-w-lg">Primary infrastructure node established in Lahore. Secondary clinical testing underway in Northern regions. Market penetration at 4.5% of total addressable domestic market.</p>
           </div>
        </div>
      )}
      {activeTab === 'dashboard' && subPage === 'operations-dashboard' && renderOperationsHub()}
      
      {activeTab === 'operations' && renderOperationsHub()}
      {activeTab === 'edit-controls' && renderEditControls()}
      {activeTab === 'portal-previews' && renderPortalViews()}
    </div>
  );
};
