
export type Role = 'patient' | 'doctor' | 'optometrist' | 'therapist' | 'admin' | 'finance' | 'ceo';
export type Plan = 'trial' | 'autopilot' | 'hybrid';
export type AppointmentStatus = 
  | 'BOOKED' 
  | 'PENDING_ACCEPT' 
  | 'ACCEPTED' 
  | 'READY' 
  | 'IN_PROGRESS' 
  | 'COMPLETED' 
  | 'CANCELLED' 
  | 'EXPIRED' 
  | 'RESCHEDULE_PENDING' 
  | 'WAITING' 
  | 'INTERRUPTED'
  | 'MISSED';

export interface VARecord {
  date: string; // ISO date
  value: string;
  scale: 'snellen' | 'logmar';
}

export interface GameSession {
  id: string;
  gameId: string;
  name: string;
  date: string;
  score: number;
  accuracy: number;
  duration: number; // in seconds
}

export interface Appointment {
  id: string;
  patientId: string;
  patientName: string;
  doctorId: string;
  doctorName: string;
  requestedTime: string; // ISO datetime
  confirmedTime?: string; // ISO datetime
  status: AppointmentStatus;
  meetLink?: string;
  notes: string;
  fee: number;
  rescheduleCount: number;
  patientConsent?: boolean;
  recordingUrl?: string;
  isRecording?: boolean;
  feedback?: {
    rating: number;
    comment: string;
    sentiment?: 'positive' | 'neutral' | 'negative';
    tags?: string[];
    engagementScore?: number;
    notesStatus?: 'incomplete' | 'complete';
  };
  followUpSuggested?: string; // ISO date
}

export interface Patient {
  id: string;
  mrNumber: string;
  name: string;
  email: string;
  password?: string; // For simulation
  plan: Plan;
  planExpiry: string;
  age: number;
  phone: string;
  joinDate: string;
  sessions: GameSession[];
  appointments: Appointment[];
  vaHistory: VARecord[];
  isOnline: boolean;
  lastSeen: string;
  isActive?: boolean; // New field for status
  wallet: number;
}

export interface Staff {
  id: string;
  employeeId: string;
  name: string;
  email: string;
  role: Role;
  specialization?: string;
  rating?: number;
  experience?: number;
  slotDuration: number; // minutes
  bufferBetweenSlots: number; // minutes
  feePerSession: number;
  feeByTier?: {
    trial: number;
    autopilot: number;
    hybrid: number;
  };
  availability: {
    day: string; // e.g., 'Monday'
    startTime: string; // e.g., '10:00'
    endTime: string; // e.g., '14:00'
  }[];
  schedule?: { [date: string]: string[] }; // specific overrides
  maxPatientsPerDay: number;
  isOnline: boolean;
  lastSeen: string;
  isFirstLogin: boolean;
  password?: string; // For simulation
  status: 'active' | 'suspended' | 'on-leave';
}

export interface FinanceRecord {
  id: string;
  type: 'revenue' | 'expense';
  category: string;
  amount: number;
  date: string;
  patientId?: string;
  doctorId?: string;
  description: string;
}

export interface SystemConfig {
  publicSignups: boolean;
  maintenanceMode: boolean;
  payoutProcessing: 'manual' | 'auto';
  expansionMode: 'limited' | 'full';
}

export interface PricingConfig {
  autopilotMonthly: number;
  hybridMonthly: number;
  trialOneTime: number;
  platformCommission: number; // percentage
  monthlyRevenueTarget: number;
  system: SystemConfig;
}
