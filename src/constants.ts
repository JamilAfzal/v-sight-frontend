import { Layout, Gamepad2, LineChart, Settings, History, Target, Eye, User, Brain, Search, Bell, Menu, X, ArrowRight, Play, CheckCircle2, ChevronRight, Award, Navigation, Video, Cpu, Globe, FlaskConical, MessageCircle, Instagram, Mail } from 'lucide-react';

export const COLORS = {
  primary: '#6366F1', // Indigo 500
  secondary: '#8B5CF6', // Purple 500
  accent: '#FACC15', // Gold accent
  white: '#FFFFFF',
  text: '#F8FAFC',
  bg: '#0F172A',
};

export const SERVICES = [
  {
    id: 'ai-auto',
    title: 'AI Autopilot',
    description: 'Fully automated, self-paced 4K vision exercises using client-side AI tracking. No hardware required.',
    mode: 'Asynchronous',
    access: '24/7',
    icon: Cpu,
    color: 'bg-blue-500/10 text-blue-400',
    features: ['AI Tracking', 'Automated Reports', 'Custom Difficulty']
  },
  {
    id: 'hybrid',
    title: 'Managed Hybrid',
    description: 'Live-supervised sessions via WebRTC (Video + Screen Share) for real-time clinical guidance.',
    mode: 'Synchronous',
    access: 'Scheduled',
    icon: Video,
    color: 'bg-purple-500/10 text-purple-400',
    features: ['Live Clinician', 'Screen Sharing', 'Personalized Plan']
  }
];

export const WHY_CHOOSE_US = [
  {
    title: 'Clinical Precision',
    description: 'Developed by ophthalmologists and neuroscientists based on proven clinical protocols.',
    icon: FlaskConical
  },
  {
    title: 'Gamified UX',
    description: 'Transformation of boring therapy into engaging 4K digital experiences that patients enjoy.',
    icon: Gamepad2
  },
  {
    title: 'Global Accessibility',
    description: 'Democratizing vision therapy across the globe through affordable, browser-based tools.',
    icon: Globe
  }
];

export const CONTACT_CHANNELS = {
  whatsapp: {
    label: 'Contact Support',
    href: 'https://wa.me/vsight_support',
    icon: MessageCircle
  },
  email: {
    label: 'support@vsight.com',
    href: 'mailto:support@vsight.com',
    icon: Mail
  },
  instagram: {
    label: '@vsight_therapy',
    href: 'https://www.instagram.com/vsight_/',
    icon: Instagram
  }
};

export const GAMES = [
  {
    id: 'fruit-pop',
    name: 'Fruit Pop',
    description: 'Acuity, Color & Contrast challenge. Developed based on Snellen-adapted pediatric vision assessments.',
    icon: Target,
    image: 'https://images.unsplash.com/photo-1610832958506-aa56368176cf?q=80&w=400&fit=crop',
    color: 'bg-red-500/20 text-red-400',
  },
  {
    id: 'find-the-ghost',
    name: 'Find the Ghost',
    description: 'Contrast Sensitivity assessment using the 4AFC psychophysical method. CSV-1000 chart inspired.',
    icon: Eye,
    image: 'https://images.unsplash.com/photo-1509248961158-e54f6934749c?q=80&w=400&fit=crop',
    color: 'bg-slate-500/20 text-slate-400',
  },
  {
    id: 'shape-palace',
    name: 'Memory Palace',
    description: 'Spatial Memory combined with Pelli-Robson contrast challenges for cognitive-visual integration.',
    icon: Brain,
    image: 'https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?q=80&w=400&fit=crop',
    color: 'bg-indigo-500/20 text-indigo-400',
  },
  {
    id: 'vision-sudoku',
    name: 'Vision Sudoku',
    description: 'Functional contrast training using standard logic. Challenges visual attention under uncertainty.',
    icon: Gamepad2,
    image: 'https://images.unsplash.com/photo-1610484826967-09c5720778c7?q=80&w=400&fit=crop',
    color: 'bg-orange-500/20 text-orange-400',
  },
  {
    id: 'maze-navigator',
    name: 'Maze Navigator',
    description: 'Peripheral field and visual navigation training. Humphrey Visual Field test gamified adaptation.',
    icon: Navigation,
    image: 'https://images.unsplash.com/photo-1525206121340-410a0e5b704c?q=80&w=400&fit=crop',
    color: 'bg-emerald-500/20 text-emerald-400',
  },
];

export const MOCK_HISTORY = [
  { date: '2026-04-25', score: 85, duration: 15, precision: 92 },
  { date: '2026-04-26', score: 88, duration: 12, precision: 94 },
  { date: '2026-04-27', score: 82, duration: 20, precision: 90 },
  { date: '2026-04-28', score: 91, duration: 18, precision: 95 },
  { date: '2026-04-29', score: 94, duration: 15, precision: 97 },
];

export const SNELLEN_TO_LOGMAR = {
  '6/60': 1.0,
  '6/36': 0.8,
  '6/24': 0.6,
  '6/18': 0.5,
  '6/12': 0.3,
  '6/9': 0.2,
  '6/6': 0.0,
};

export const CLINICAL_LEVELS = {
  EASY: { count: 3, label: 'Early Recovery' },
  MEDIUM: { count: 5, label: 'Functional Adaptation' },
  HARD: { count: 10, label: 'Precision Mastery' },
};

export const MOCK_CLINICAL_DATA = [
  { day: 1, va: 1.0, difficulty: 1, rt: 850 },
  { day: 5, va: 0.9, difficulty: 2, rt: 780 },
  { day: 10, va: 0.82, difficulty: 3, rt: 720 },
  { day: 15, va: 0.75, difficulty: 5, rt: 650 },
  { day: 20, va: 0.68, difficulty: 8, rt: 590 },
  { day: 25, va: 0.6, difficulty: 12, rt: 520 },
  { day: 30, va: 0.55, difficulty: 15, rt: 480 },
];

export const TEAM = [
  { name: 'Ali Raza', role: 'Founder', image: '/regenerated_image_1777588749684.png' },
  // { name: 'Ariba Rizvi', role: 'Co-Founder', image: '/regenerated_image_1777588751877.png' },
  // { name: 'Sir Umair', role: 'Supervisor', image: '/regenerated_image_1777588753259.png' },
];
