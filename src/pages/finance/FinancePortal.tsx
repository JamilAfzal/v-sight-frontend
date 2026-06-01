import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { 
  DollarSign, PieChart as PieChartIcon, TrendingUp, 
  CreditCard, ArrowUpRight, ArrowDownRight, Settings,
  Users, Activity, Wallet, FileText, ChevronRight, Save, Target
} from 'lucide-react';
import { 
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, 
  ResponsiveContainer, PieChart, Pie, Cell 
} from 'recharts';
import { cn } from '../../lib/utils';

const COLORS = ['#818cf8', '#a855f7', '#10b981', '#f59e0b'];

export const FinancePortal: React.FC<{ activeTab: string }> = ({ activeTab }) => {
  const { patients, pricingConfig, updatePricing, appointments, staff } = useAuth();
  const [localPricing, setLocalPricing] = useState(pricingConfig);
  const [processedBatches, setProcessedBatches] = useState<string[]>([]);

  // Calculate Real Financials
  const totalSubRevenue = patients.reduce((acc, p) => {
    if (p.plan === 'autopilot') return acc + pricingConfig.autopilotMonthly;
    if (p.plan === 'hybrid') return acc + pricingConfig.hybridMonthly;
    return acc + pricingConfig.trialOneTime;
  }, 0);

  const totalApptRevenue = appointments
    .filter(a => a.status === 'ACCEPTED' || a.status === 'COMPLETED')
    .reduce((acc, a) => acc + a.fee, 0);

  const grossRevenue = totalSubRevenue + totalApptRevenue;
  const platformEarnings = (totalApptRevenue * (pricingConfig.platformCommission / 100)) + totalSubRevenue;
  const doctorPayouts = totalApptRevenue * (1 - (pricingConfig.platformCommission / 100));

  const stats = [
    { label: 'Gross Revenue', val: `PKR ${grossRevenue.toLocaleString()}`, icon: DollarSign, color: 'text-indigo-400', trend: '+12%' },
    { label: 'Platform Profit', val: `PKR ${platformEarnings.toLocaleString()}`, icon: TrendingUp, color: 'text-purple-400', trend: '+15%' },
    { label: 'Staff Payouts', val: `PKR ${doctorPayouts.toLocaleString()}`, icon: Wallet, color: 'text-emerald-400', trend: '+8%' },
    { label: 'Monthly Target', val: `PKR ${pricingConfig.monthlyRevenueTarget.toLocaleString()}`, icon: Target, color: 'text-amber-400', trend: `${((grossRevenue/pricingConfig.monthlyRevenueTarget)*100).toFixed(1)}%` },
  ];

  const getStaffEarnings = (staffId: string) => {
    const docApps = appointments.filter(a => a.doctorId === staffId && (a.status === 'ACCEPTED' || a.status === 'COMPLETED'));
    const totalFee = docApps.reduce((acc, a) => acc + a.fee, 0);
    const platformFee = totalFee * (pricingConfig.platformCommission / 100);
    return {
      count: docApps.length,
      gross: totalFee,
      platformFee,
      net: totalFee - platformFee
    };
  };

  const handleProcessPayouts = () => {
    if (processedBatches.length > 0) {
      alert('All pending payouts in this batch are already processed.');
      return;
    }
    setProcessedBatches(staff.map(s => s.id));
    alert('All pending payouts have been processed through the banking gateway.');
  };

  const handlePriceUpdate = () => {
    updatePricing(localPricing);
    alert('Global Pricing Updated Successfully');
  };

  const renderDashboard = () => (
    <div className="space-y-10">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        {stats.map(s => (
          <div key={s.label} className="bg-[#1E293B] p-6 rounded-3xl border border-white/5 shadow-xl">
             <div className="flex justify-between items-center mb-4">
                <div className={cn("p-3 rounded-2xl bg-white/5 border border-white/10", s.color)}>
                  <s.icon className="w-6 h-6" />
                </div>
                <span className={cn("text-[10px] font-black flex items-center gap-1", s.trend.startsWith('+') ? 'text-emerald-400' : 'text-red-400')}>
                  {s.trend.startsWith('+') ? <TrendingUp className="w-3 h-3" /> : <ArrowDownRight className="w-3 h-3" />} {s.trend}
                </span>
             </div>
             <div className="text-3xl font-black text-white mb-1">{s.val}</div>
             <div className="text-[10px] font-black uppercase text-slate-500 tracking-widest">{s.label} (MTD)</div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
        <div className="lg:col-span-2 bg-[#1E293B] p-8 rounded-[3rem] border border-white/5 shadow-2xl h-[450px]">
           <div className="flex items-center justify-between mb-8">
              <h3 className="text-xl font-black text-white">Consolidated Revenue Stream</h3>
              <select className="bg-white/5 border border-white/10 rounded-xl px-4 py-2 text-xs font-bold text-slate-400">
                 <option>Last 30 Days</option>
                 <option>Monthly View</option>
              </select>
           </div>
           <div className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={[{day: 1, val: 120}, {day: 5, val: 340}, {day: 10, val: 280}, {day: 15, val: 560}, {day: 20, val: 490}, {day: 25, val: 780}, {day: 30, val: 650}]}>
                  <defs>
                    <linearGradient id="colorFinance" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#10b981" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(255,255,255,0.05)" />
                  <XAxis dataKey="day" stroke="#475569" fontSize={11} />
                  <YAxis stroke="#475569" fontSize={11} />
                  <Tooltip contentStyle={{ backgroundColor: '#1E293B', border: 'none', borderRadius: '16px' }} />
                  <Area type="monotone" dataKey="val" stroke="#10b981" strokeWidth={3} fillOpacity={1} fill="url(#colorFinance)" />
                </AreaChart>
              </ResponsiveContainer>
           </div>
        </div>

        <div className="bg-[#1E293B] p-8 rounded-[3rem] border border-white/5 shadow-2xl flex flex-col">
           <h3 className="text-lg font-black text-white mb-8">Subscription Mix</h3>
           <div className="flex-1 min-h-[200px]">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={[
                      {name: 'Trial', value: patients.filter(p => p.plan === 'trial').length || 10}, 
                      {name: 'Autopilot', value: patients.filter(p => p.plan === 'autopilot').length || 30}, 
                      {name: 'Hybrid', value: patients.filter(p => p.plan === 'hybrid').length || 15}
                    ]}
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {COLORS.map((color, index) => (
                      <Cell key={index} fill={color} stroke="none" />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
           </div>
           <div className="space-y-4 mt-8">
              {['Trial', 'Autopilot', 'Hybrid'].map((l, i) => (
                <div key={i} className="flex items-center justify-between text-xs font-bold">
                   <div className="flex items-center gap-3 text-slate-400">
                      <div className="w-2 h-2 rounded-full" style={{ backgroundColor: COLORS[i] }} />
                      {l}
                   </div>
                   <div className="text-white">PKR {(Math.random() * 100000).toFixed(0).toLocaleString()}</div>
                </div>
              ))}
           </div>
        </div>
      </div>
    </div>
  );

  const renderPayouts = () => (
    <div className="space-y-10">
       <div className="bg-[#1E293B] rounded-[3rem] border border-white/5 shadow-2xl overflow-hidden">
          <div className="p-8 border-b border-white/5 flex items-center justify-between">
             <h3 className="text-xl font-black text-white">Staff Payout Ledger</h3>
             <button 
              onClick={handleProcessPayouts}
              className="bg-emerald-500 text-white px-6 py-3 rounded-xl font-black text-[10px] uppercase tracking-widest shadow-xl shadow-emerald-500/20"
             >
               Process All Pending
             </button>
          </div>
          <div className="overflow-x-auto">
             <table className="w-full">
                <thead>
                   <tr className="text-left bg-white/[0.02] border-b border-white/5">
                      <th className="p-6 text-[10px] font-black uppercase text-slate-500 tracking-widest">Employee</th>
                      <th className="p-6 text-[10px] font-black uppercase text-slate-500 tracking-widest">Sessions</th>
                      <th className="p-6 text-[10px] font-black uppercase text-slate-500 tracking-widest">Accrued (PKR)</th>
                      <th className="p-6 text-[10px] font-black uppercase text-slate-500 tracking-widest">Platform Fee</th>
                      <th className="p-6 text-[10px] font-black uppercase text-slate-500 tracking-widest">Net Payout</th>
                      <th className="p-6 text-[10px] font-black uppercase text-slate-500 tracking-widest">Status</th>
                   </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                   {staff.filter(s => s.role === 'doctor' || s.role === 'optometrist' || s.role === 'therapist').map(s => {
                     const earnings = getStaffEarnings(s.id);
                     const isProcessed = processedBatches.includes(s.id);
                     return (
                      <tr key={s.id} className="hover:bg-white/[0.01]">
                         <td className="p-6">
                            <div className="font-black text-white">{s.name}</div>
                            <div className="text-[10px] text-slate-500 font-bold uppercase">{s.employeeId}</div>
                         </td>
                         <td className="p-6 text-slate-300 font-bold">{earnings.count}</td>
                         <td className="p-6 text-slate-300 font-bold">{earnings.gross.toLocaleString()}</td>
                         <td className="p-6 text-red-500 font-bold">-{pricingConfig.platformCommission}%</td>
                         <td className="p-6 text-emerald-400 font-black">{earnings.net.toLocaleString()}</td>
                         <td className="p-6">
                            <span className={cn(
                              "px-4 py-1 rounded-full text-[10px] font-black uppercase tracking-widest border",
                              isProcessed ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20" : "bg-amber-500/10 text-amber-400 border-amber-500/20"
                            )}>
                              {isProcessed ? 'Paid' : 'Awaiting Batch'}
                            </span>
                         </td>
                      </tr>
                     );
                   })}
                </tbody>
             </table>
          </div>
       </div>
    </div>
  );

  const renderPricing = () => (
    <div className="max-w-4xl space-y-10">
       <div className="bg-[#1E293B] p-10 rounded-[3rem] border border-white/5 shadow-2xl relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/5 blur-[100px] rounded-full" />
          <h3 className="text-3xl font-black text-white mb-8 relative z-10">Global Rate Distribution</h3>
          
          <div className="grid grid-cols-2 gap-10 relative z-10">
             <div className="space-y-6">
                <h4 className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-4">Core Subscription Rates</h4>
                <div>
                   <label className="block text-[10px] font-black text-indigo-400 uppercase tracking-widest mb-2">Autopilot Monthly (PKR)</label>
                   <input 
                     type="number" 
                     value={localPricing.autopilotMonthly}
                     onChange={(e) => setLocalPricing({...localPricing, autopilotMonthly: parseInt(e.target.value)})}
                     className="w-full p-4 bg-white/5 border border-white/10 rounded-2xl outline-none text-white font-black text-xl" 
                   />
                </div>
                <div>
                   <label className="block text-[10px] font-black text-purple-400 uppercase tracking-widest mb-2">Hybrid Monthly (PKR)</label>
                   <input 
                     type="number" 
                     value={localPricing.hybridMonthly}
                     onChange={(e) => setLocalPricing({...localPricing, hybridMonthly: parseInt(e.target.value)})}
                     className="w-full p-4 bg-white/5 border border-white/10 rounded-2xl outline-none text-white font-black text-xl" 
                   />
                </div>
             </div>
             <div className="space-y-6">
                <h4 className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-4">Platform Commissions</h4>
                <div>
                   <label className="block text-[10px] font-black text-emerald-400 uppercase tracking-widest mb-2">Global Take Rate (%)</label>
                   <input 
                     type="number" 
                     value={localPricing.platformCommission}
                     onChange={(e) => setLocalPricing({...localPricing, platformCommission: parseInt(e.target.value)})}
                     className="w-full p-4 bg-white/5 border border-white/10 rounded-2xl outline-none text-white font-black text-xl" 
                   />
                </div>
                <div className="p-6 bg-white/5 rounded-[2rem] border border-white/10 mt-10">
                   <p className="text-[10px] font-bold text-slate-500 italic leading-relaxed">Adjusting these rates will affect all active subscriptions on the next billing cycle. Existing trials remain at PKR 100 base.</p>
                </div>
             </div>
          </div>
          
          <div className="pt-10 border-t border-white/5 mt-10 flex justify-end">
             <button 
               onClick={handlePriceUpdate}
               className="flex items-center gap-3 bg-white text-slate-900 px-10 py-5 rounded-2xl font-black text-sm uppercase tracking-widest hover:scale-105 transition-all shadow-2xl"
             >
                <Save className="w-5 h-5" /> Commit Global Rates
             </button>
          </div>
       </div>
    </div>
  );

  return (
    <div className="space-y-10">
       {activeTab === 'dashboard' && renderDashboard()}
       {activeTab === 'payouts' && renderPayouts()}
       {activeTab === 'pricing' && renderPricing()}
    </div>
  );
};
