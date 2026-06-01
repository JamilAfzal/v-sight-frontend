import React, { createContext, useContext, useState, useEffect } from 'react';
import { Patient, Staff, Role, Appointment, FinanceRecord, PricingConfig } from '../types/index';
import { SEED_STAFF, SEED_PATIENTS, SEED_PRICING, INITIAL_APPOINTMENTS } from '../seed';

interface AuthContextType {
  user: Patient | Staff | null;
  role: Role | 'public';
  login: (email: string, password?: string) => Promise<boolean>;
  logout: () => void;
  isFirstLogin: boolean;
  completeFirstLogin: (newPassword: string) => void;
  // Shared Data
  patients: Patient[];
  staff: Staff[];
  appointments: Appointment[];
  financeRecords: FinanceRecord[];
  pricingConfig: PricingConfig;
  notifications: any[];
  // Mutations
  addPatient: (p: Patient) => void;
  updatePatient: (p: Patient) => void;
  addStaff: (s: Staff) => void; 
  updateStaff: (s: Staff) => void;
  removeStaff: (id: string) => void;
  removePatient: (id: string) => void;
  addAppointment: (a: Appointment) => void;
  updateAppointment: (id: string, updates: Partial<Appointment>) => void;
  addFinanceRecord: (r: FinanceRecord) => void;
  updatePricing: (c: PricingConfig) => void;
  updateNotifications: (n: any[]) => void;
  sendNotification: (n: any) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<Patient | Staff | null>(null);
  const [role, setRole] = useState<Role | 'public'>('public');
  
  const [patients, setPatients] = useState<Patient[]>([]);
  const [staff, setStaff] = useState<Staff[]>([]);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [financeRecords, setFinanceRecords] = useState<FinanceRecord[]>([]);
  const [pricingConfig, setPricingConfig] = useState<PricingConfig>(SEED_PRICING);
  const [notifications, setNotifications] = useState<any[]>([]);

  // Initialize data from localStorage or Seed
  useEffect(() => {
    const savedPatients = localStorage.getItem('vs_patients');
    const savedStaff = localStorage.getItem('vs_staff');
    const savedApps = localStorage.getItem('vs_appointments');
    const savedFinance = localStorage.getItem('vs_finance');
    const savedPricing = localStorage.getItem('vs_pricing');
    const savedUser = localStorage.getItem('vs_current_user');
    const savedNotifs = localStorage.getItem('vs_notifications');

    if (savedPatients) setPatients(JSON.parse(savedPatients));
    else {
      setPatients(SEED_PATIENTS);
      localStorage.setItem('vs_patients', JSON.stringify(SEED_PATIENTS));
    }

    if (savedStaff) setStaff(JSON.parse(savedStaff));
    else {
      setStaff(SEED_STAFF);
      localStorage.setItem('vs_staff', JSON.stringify(SEED_STAFF));
    }

    if (savedApps) setAppointments(JSON.parse(savedApps));
    else {
      setAppointments(INITIAL_APPOINTMENTS);
      localStorage.setItem('vs_appointments', JSON.stringify(INITIAL_APPOINTMENTS));
    }
    if (savedFinance) setFinanceRecords(JSON.parse(savedFinance));
    if (savedPricing) setPricingConfig(JSON.parse(savedPricing));
    
    if (savedNotifs) setNotifications(JSON.parse(savedNotifs));
    else {
      const initialNotifs = [
        { id: 1, title: "Session Reminder", message: "Your therapy session with Ali Hassan is scheduled for 4 PM.", timeAgo: "10m ago", read: false, appointmentId: "app_001", type: "session" },
        { id: 2, title: "System Update", message: "New games have been added to the therapy lab.", timeAgo: "1h ago", read: false, type: "system" },
        { id: 3, title: "Payment Received", message: "Sara Khan completed payment for Autopilot plan.", timeAgo: "2h ago", read: true, type: "payment" }
      ];
      setNotifications(initialNotifs);
      localStorage.setItem('vs_notifications', JSON.stringify(initialNotifs));
    }

    if (savedUser) {
      const u = JSON.parse(savedUser);
      // Re-fetch from the relevant list to ensure it's not stale
      if ('employeeId' in u) {
        const currentStaff = (JSON.parse(savedStaff || '[]') as Staff[]).find(s => s.id === u.id);
        if (currentStaff) {
          setUser(currentStaff);
          setRole(currentStaff.role);
        }
      } else {
        const currentPatient = (JSON.parse(savedPatients || '[]') as Patient[]).find(p => p.id === u.id);
        if (currentPatient) {
          setUser(currentPatient);
          setRole('patient');
        }
      }
    }
  }, []);

  // Persistence triggers
  useEffect(() => {
    if (patients.length > 0) localStorage.setItem('vs_patients', JSON.stringify(patients));
  }, [patients]);
  useEffect(() => {
    if (staff.length > 0) localStorage.setItem('vs_staff', JSON.stringify(staff));
  }, [staff]);
  useEffect(() => {
    localStorage.setItem('vs_appointments', JSON.stringify(appointments));
  }, [appointments]);
  useEffect(() => {
    localStorage.setItem('vs_finance', JSON.stringify(financeRecords));
  }, [financeRecords]);
  useEffect(() => {
    localStorage.setItem('vs_pricing', JSON.stringify(pricingConfig));
  }, [pricingConfig]);

  const login = async (email: string, password?: string): Promise<boolean> => {
    const searchEmail = email.trim().toLowerCase();
    const searchPassword = password?.trim() || "";
    
    console.log(`[Auth] Attempting login for: ${searchEmail}`);

    // Check staff first
    const foundStaff = staff.find(s => s.email.toLowerCase() === searchEmail);
    if (foundStaff) {
      if (foundStaff.password === searchPassword) {
        setUser(foundStaff);
        setRole(foundStaff.role);
        localStorage.setItem('vs_current_user', JSON.stringify(foundStaff));
        return true;
      }
      return false;
    }

    // Check patients
    const foundPatient = patients.find(p => p.email.toLowerCase() === searchEmail);
    if (foundPatient) {
      const expectedPassword = (foundPatient.password || 'Test@1234').trim();
      if (expectedPassword === searchPassword) {
        setUser(foundPatient);
        setRole('patient');
        localStorage.setItem('vs_current_user', JSON.stringify(foundPatient));
        return true;
      }
    }

    return false;
  };

  const logout = () => {
    setUser(null);
    setRole('public');
    localStorage.removeItem('vs_current_user');
  };

  const completeFirstLogin = (newPassword: string) => {
    if (user && 'employeeId' in user) {
      const updatedUser = { ...user, isFirstLogin: false, password: newPassword };
      updateStaff(updatedUser);
      setUser(updatedUser);
      localStorage.setItem('vs_current_user', JSON.stringify(updatedUser));
    }
  };

  const addPatient = (p: Patient) => setPatients(prev => [...prev, p]);
  const updatePatient = (p: Patient) => setPatients(prev => prev.map(item => item.id === p.id ? p : item));
  const addStaff = (s: Staff) => setStaff(prev => [...prev, s]);
  const updateStaff = (s: Staff) => setStaff(prev => prev.map(item => item.id === s.id ? s : item));
  const removeStaff = (id: string) => {
    if (user?.id === id) {
      alert("Cannot delete your own account.");
      return;
    }
    setStaff(prev => prev.filter(s => s.id !== id));
  };

  const removePatient = (id: string) => {
    setPatients(prev => prev.filter(p => p.id !== id));
    // Also cleanup appointments
    setAppointments(prev => prev.filter(a => a.patientId !== id));
  };

  const addAppointment = (a: Appointment) => {
    setAppointments(prev => [...prev, a]);
    sendNotification({
      id: Date.now().toString(),
      title: "Appointment Booked",
      message: `New appointment requested by ${a.patientName} for ${new Date(a.requestedTime).toLocaleString()}`,
      timeAgo: "Just now",
      read: false,
      type: "session",
      appointmentId: a.id
    });
  };

  const updateAppointment = (id: string, updates: Partial<Appointment>) => {
    setAppointments(prev => {
      const updated = prev.map(item => {
        if (item.id === id) {
          const newStatus = updates.status || item.status;
          if (newStatus !== item.status) {
            sendNotification({
              id: Date.now().toString(),
              title: "Appointment Update",
              message: `Your appointment status changed to: ${newStatus}`,
              timeAgo: "Just now",
              read: false,
              type: "session",
              appointmentId: id
            });
          }
          return { ...item, ...updates };
        }
        return item;
      });
      return updated;
    });
  };

  const sendNotification = (notif: any) => {
    setNotifications(prev => {
      const newNotifs = [notif, ...prev].slice(0, 50);
      localStorage.setItem('vs_notifications', JSON.stringify(newNotifs));
      
      // Simulate Email/Browser notification
      console.log(`[Notification Delivery] Channel: Email | Event: ${notif.title} | Content: ${notif.message}`);
      if (Notification.permission === 'granted') {
        new Notification(notif.title, { body: notif.message });
      }
      
      return newNotifs;
    });
  };

  // 5-second Polling / State Machine System
  useEffect(() => {
    const ticker = setInterval(() => {
      const now = new Date();
      setAppointments(prev => {
        let changed = false;
        const next = prev.map(app => {
          const startTime = new Date(app.requestedTime);
          const diffMs = startTime.getTime() - now.getTime();
          const diffMins = diffMs / 60000;

          // 1. PENDING_ACCEPT -> EXPIRED (If doctor misses acceptance window: 30 mins after start)
          if (app.status === 'PENDING_ACCEPT' && diffMins < -30) {
            changed = true;
            return { ...app, status: 'EXPIRED' };
          }

          // 2. ACCEPTED -> READY (T-5 minutes reached)
          if (app.status === 'ACCEPTED' && diffMins <= 5 && diffMins > -10) {
            changed = true;
            return { ...app, status: 'READY' };
          }

          // 3. READY -> MISSED (If patient doesn't join within 10 mins of start)
          if (app.status === 'READY' && diffMins < -10) {
            changed = true;
            // Fee logic would go here
            return { ...app, status: 'MISSED' };
          }

          return app;
        });

        if (changed) {
          return next;
        }
        return prev;
      });
    }, 5000);

    return () => clearInterval(ticker);
  }, []);

  const addFinanceRecord = (r: FinanceRecord) => setFinanceRecords(prev => [...prev, r]);
  const updatePricing = (c: PricingConfig) => setPricingConfig(c);
  const updateNotifications = (n: any[]) => {
    setNotifications(n);
    localStorage.setItem('vs_notifications', JSON.stringify(n));
  };

  const isFirstLogin = !!(user && 'isFirstLogin' in user && user.isFirstLogin);

  return (
    <AuthContext.Provider value={{
      user, role, login, logout, isFirstLogin, completeFirstLogin,
      patients, staff, appointments, financeRecords, pricingConfig, notifications,
      addPatient, updatePatient, removePatient, addStaff, updateStaff, removeStaff, addAppointment, updateAppointment, addFinanceRecord, updatePricing, updateNotifications,
      sendNotification
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) throw new Error('useAuth must be used within an AuthProvider');
  return context;
};
