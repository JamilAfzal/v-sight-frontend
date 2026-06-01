import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Layout, Gamepad2, Settings, History, Target, Eye, 
  User, Brain, Bell, Menu, X, LogOut, ChevronLeft, CreditCard,
  FileText, Users, DollarSign, PieChart as PieChartIcon, Activity,
  Shield, ArrowLeft
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { Role, Staff, Patient } from '../../types/index';
import { cn } from '../../lib/utils';

interface NavItem {
  id: string;
  label: string;
  icon: any;
}

const getNavItems = (role: Role | 'public'): NavItem[] => {
  switch (role) {
    case 'patient':
      return [
        { id: 'dashboard', label: 'Dashboard', icon: Activity },
        { id: 'therapy', label: 'Therapy Games', icon: Gamepad2 },
        { id: 'appointments', label: 'Appointments', icon: History },
        { id: 'va-history', label: 'VA History', icon: Eye },
        { id: 'settings', label: 'Settings', icon: Settings },
      ];
    case 'doctor':
    case 'optometrist':
    case 'therapist':
      return [
        { id: 'dashboard', label: 'Patients Panel', icon: Users },
        { id: 'appointments', label: 'Manage Schedule', icon: History },
        { id: 'availability', label: 'Work Hours', icon: Settings },
      ];
    case 'admin':
      return [
        { id: 'dashboard', label: 'Operations', icon: Layout },
        { id: 'staff', label: 'Staff Hub', icon: Users },
        { id: 'patient-mgmt', label: 'Patients', icon: FileText },
        { id: 'appointment-oversight', label: 'Appointments', icon: Target },
      ];
    case 'finance':
      return [
        { id: 'dashboard', label: 'Financial Brain', icon: DollarSign },
        { id: 'payouts', label: 'Doctor Payouts', icon: CreditCard },
        { id: 'pricing', label: 'Pricing Hub', icon: Settings },
      ];
    case 'ceo':
      return [
        { id: 'dashboard', label: 'Global KPI', icon: PieChartIcon },
        { id: 'operations', label: 'Operations Hub', icon: Shield },
        { id: 'portal-previews', label: 'Portal Views', icon: Layout },
        { id: 'edit-controls', label: 'CEO Controls', icon: Settings },
      ];
    default:
      return [];
  }
};

const getRoleBadgeColor = (role: Role | 'public') => {
  switch (role) {
    case 'patient': return 'bg-blue-500/10 text-blue-400 border-blue-500/20';
    case 'doctor':
    case 'optometrist':
    case 'therapist': return 'bg-purple-500/10 text-purple-400 border-purple-500/20';
    case 'admin': return 'bg-orange-500/10 text-orange-400 border-orange-500/20';
    case 'finance': return 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20';
    case 'ceo': return 'bg-amber-500/10 text-amber-400 border-amber-500/20';
    default: return 'bg-slate-500/10 text-slate-400 border-slate-500/20';
  }
};

export const PortalLayout: React.FC<{ children: React.ReactNode, activeTab: string, onTabChange: (id: string) => void }> = ({ children, activeTab, onTabChange }) => {
  const { user, role, logout, notifications, updateNotifications } = useAuth();
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [isAvatarMenuOpen, setIsAvatarMenuOpen] = useState(false);
  const [isNotifOpen, setIsNotifOpen] = useState(false);
  const navItems = getNavItems(role);

  const markAllRead = () => {
    updateNotifications(notifications.map(n => ({ ...n, read: true })));
  };

  if (role === 'public') return <>{children}</>;

  return (
    <div className="flex min-h-screen bg-[#0F172A] text-slate-200">
      {/* Sidebar */}
      <motion.aside 
        initial={false}
        animate={{ width: isSidebarOpen ? 280 : 80 }}
        className="fixed left-0 top-0 bottom-0 z-50 bg-[#1E293B] border-r border-white/5 flex flex-col pt-6 overflow-hidden"
      >
        <div className={cn("px-6 mb-10 flex items-center", isSidebarOpen ? "justify-between" : "justify-center")}>
          {isSidebarOpen && (
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-tr from-indigo-500 to-purple-500 rounded-xl flex items-center justify-center text-white font-bold text-xl shadow-lg">V</div>
              <span className="text-2xl font-bold tracking-tight text-white">V <span className="text-indigo-400">Sight</span></span>
            </div>
          )}
          <button onClick={() => setIsSidebarOpen(!isSidebarOpen)} className={cn("p-2 hover:bg-white/5 rounded-xl text-slate-400 transition-all", !isSidebarOpen && "bg-white/5 text-indigo-400 shadow-lg")}>
            {isSidebarOpen ? <ChevronLeft /> : <Menu />}
          </button>
        </div>

        <nav className="flex-1 px-4 space-y-2">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => onTabChange(item.id)}
              className={cn(
                "w-full flex items-center gap-4 p-4 rounded-2xl transition-all font-bold text-sm tracking-tight",
                activeTab === item.id 
                  ? "bg-gradient-to-tr from-indigo-500 to-purple-500 text-white shadow-lg shadow-indigo-500/20" 
                  : "text-slate-400 hover:text-white hover:bg-white/5"
              )}
            >
              <item.icon className="w-6 h-6 shrink-0" />
              {isSidebarOpen && <span>{item.label}</span>}
            </button>
          ))}
        </nav>

        <div className="p-4 mt-auto border-t border-white/5">
          <button 
            onClick={() => {
              if (confirm("Are you sure you want to log out?")) {
                logout();
              }
            }}
            className="w-full flex items-center gap-4 p-4 rounded-2xl text-red-400 hover:bg-red-500/10 transition-all font-bold text-sm tracking-tight"
          >
            <LogOut className="w-6 h-6 shrink-0" />
            {isSidebarOpen && <span>Logout Account</span>}
          </button>
        </div>
      </motion.aside>

      {/* Main Content */}
      <main className={cn("flex-1 transition-all duration-300", isSidebarOpen ? "ml-[280px]" : "ml-[80px]")}>
        {/* Header */}
        <header className="sticky top-0 z-40 bg-[#0F172A]/80 backdrop-blur-md border-b border-white/5 px-8 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            {activeTab !== 'dashboard' && (
              <button 
                onClick={() => onTabChange('dashboard')}
                className="group flex items-center gap-2 p-2 pr-4 bg-white/5 hover:bg-indigo-500/10 rounded-xl text-indigo-400 transition-all border border-white/5 hover:border-indigo-500/30"
              >
                <div className="w-8 h-8 rounded-lg bg-indigo-500/10 flex items-center justify-center group-hover:scale-110 transition-transform">
                  <ArrowLeft className="w-4 h-4" />
                </div>
                <span className="text-[10px] font-black uppercase tracking-widest">Back</span>
              </button>
            )}
            <span className={cn("px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-[0.2em] border", getRoleBadgeColor(role))}>
              {role} Portal
            </span>
            <div className="w-px h-6 bg-white/10" />
            <h2 className="text-sm font-bold text-slate-400 uppercase tracking-widest">{navItems.find(i => i.id === activeTab)?.label}</h2>
          </div>
          
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-3">
              <div className="relative">
                <button 
                  onClick={() => setIsNotifOpen(!isNotifOpen)}
                  className={cn("p-2 text-slate-400 hover:text-white transition-colors relative rounded-xl hover:bg-white/5", isNotifOpen && "text-white bg-white/5")}
                >
                  <Bell className="w-5 h-5" />
                  {notifications.filter(n => !n.read).length > 0 && (
                    <div className="absolute top-2 right-2 w-2 h-2 bg-indigo-500 rounded-full border-2 border-[#0F172A]" />
                  )}
                </button>

                <AnimatePresence>
                  {isNotifOpen && (
                    <motion.div 
                      initial={{ opacity: 0, y: 10, scale: 0.95 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 10, scale: 0.95 }}
                      className="absolute right-0 mt-4 w-80 bg-[#1E293B] border border-white/10 rounded-3xl shadow-2xl overflow-hidden z-50"
                    >
                      <div className="p-5 border-b border-white/5 flex items-center justify-between">
                         <span className="text-xs font-black uppercase tracking-widest text-white">Notifications</span>
                         <button 
                           onClick={markAllRead}
                           className="text-[10px] font-bold text-indigo-400 hover:text-indigo-300 transition-colors uppercase tracking-widest"
                         >
                            Mark all read
                         </button>
                      </div>
                      <div className="max-h-96 overflow-y-auto">
                         {notifications.length > 0 ? notifications.map(n => (
                           <div 
                             key={n.id} 
                             onClick={() => {
                               updateNotifications(notifications.map(notif => notif.id === n.id ? { ...notif, read: true } : notif));
                               onTabChange('notifications');
                               setIsNotifOpen(false);
                             }}
                             className={cn(
                               "p-5 hover:bg-white/5 border-b border-white/5 cursor-pointer last:border-0 transition-colors",
                               !n.read && "bg-indigo-500/5 border-l-2 border-l-indigo-500"
                             )}
                           >
                              <div className="flex justify-between items-start mb-1">
                                 <h4 className={cn("text-xs font-bold", n.read ? "text-slate-400" : "text-white")}>{n.title}</h4>
                                 <span className="text-[10px] font-bold text-slate-500">{n.timeAgo || n.time}</span>
                              </div>
                              <p className={cn("text-[11px] font-medium leading-relaxed", n.read ? "text-slate-500" : "text-slate-300")}>{n.message || n.body}</p>
                           </div>
                         )) : (
                            <div className="p-10 text-center text-slate-500 italic text-xs">No new notifications</div>
                         )}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              <div className="flex flex-col items-end mr-2">
                <span className="text-sm font-black text-white">{user?.name || 'User'}</span>
                <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">
                  {user ? (
                    'employeeId' in user ? (user as Staff).employeeId : (user as Patient).mrNumber
                  ) : 'Initializing...'}
                </span>
              </div>
              
              <div className="relative">
                <button 
                  onClick={() => setIsAvatarMenuOpen(!isAvatarMenuOpen)}
                  className={cn("w-10 h-10 rounded-xl bg-gradient-to-tr transition-all border flex items-center justify-center", 
                    isAvatarMenuOpen ? "from-indigo-500 to-purple-500 text-white border-white/20 scale-110" : "from-indigo-500/20 to-purple-500/20 text-indigo-400 border-white/10 hover:border-white/30"
                  )}
                >
                  <User className="w-6 h-6" />
                </button>

                <AnimatePresence>
                  {isAvatarMenuOpen && (
                    <motion.div 
                      initial={{ opacity: 0, y: 10, scale: 0.95 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 10, scale: 0.95 }}
                      className="absolute right-0 mt-4 w-56 bg-[#1E293B] border border-white/10 rounded-2xl shadow-2xl overflow-hidden z-50 p-2"
                    >
                      <button 
                        onClick={() => { onTabChange('settings'); setIsAvatarMenuOpen(false); }}
                        className="w-full flex items-center gap-3 p-3 rounded-xl hover:bg-white/5 text-slate-300 hover:text-white transition-all text-xs font-bold font-black uppercase tracking-widest"
                      >
                        <Settings className="w-4 h-4" /> Personal Settings
                      </button>
                      <div className="h-px bg-white/5 my-2" />
                      <button 
                        onClick={() => {
                          if (confirm("Are you sure you want to log out?")) {
                            logout();
                          }
                        }}
                        className="w-full flex items-center gap-3 p-3 rounded-xl hover:bg-red-500/10 text-red-400 transition-all text-xs font-bold uppercase tracking-widest"
                      >
                        <LogOut className="w-4 h-4" /> Sign Out
                      </button>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </div>
        </header>

        {/* Viewport */}
        <div className="p-10 max-w-7xl mx-auto">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
            >
              {children}
            </motion.div>
          </AnimatePresence>
        </div>
      </main>
    </div>
  );
};
