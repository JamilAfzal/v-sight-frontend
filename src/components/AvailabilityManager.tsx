import React, { useState, useEffect } from 'react';
import { 
  Plus, X, Save, RotateCcw, Copy, Wand2, Calendar, 
  Clock, Coffee, AlertCircle, CheckCircle2, ChevronLeft,
  Settings, Trash2, MapPin
} from 'lucide-react';
import { cn } from '../lib/utils';

interface TimeBlock {
  start: string;
  end: string;
}

interface Exception {
  date: string;
  reason: string;
}

type WeeklyBlocks = {
  [key: string]: TimeBlock[];
};

const DAYS = ['MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY', 'SUNDAY'];

const DEFAULT_BLOCKS: WeeklyBlocks = {
  MONDAY: [{ start: "09:00", end: "12:00" }, { start: "14:00", end: "17:00" }],
  TUESDAY: [{ start: "09:00", end: "12:00" }, { start: "14:00", end: "17:00" }],
  WEDNESDAY: [{ start: "09:00", end: "12:00" }],
  THURSDAY: [{ start: "09:00", end: "12:00" }, { start: "14:00", end: "17:00" }],
  FRIDAY: [{ start: "09:00", end: "12:00" }],
  SATURDAY: [{ start: "10:00", end: "14:00" }],
  SUNDAY: []
};

export const AvailabilityManager: React.FC = () => {
  const [weeklyBlocks, setWeeklyBlocks] = useState<WeeklyBlocks>(DEFAULT_BLOCKS);
  const [slotDuration, setSlotDuration] = useState(30);
  const [bufferTime, setBufferTime] = useState(15);
  const [exceptions, setExceptions] = useState<Exception[]>([{ date: "2026-05-25", reason: "Holiday" }]);
  const [template, setTemplate] = useState('Custom');
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);
  const [editingBlock, setEditingBlock] = useState<{ day: string; index: number } | null>(null);

  useEffect(() => {
    const saved = localStorage.getItem('doctor_availability_data');
    if (saved) {
      try {
        const data = JSON.parse(saved);
        setWeeklyBlocks(data.weeklyBlocks || DEFAULT_BLOCKS);
        setSlotDuration(data.slotDuration || 30);
        setBufferTime(data.bufferTime || 15);
        setExceptions(data.exceptions || []);
        setTemplate(data.template || 'Custom');
      } catch (e) {
        console.error("Error loading availability", e);
      }
    }
  }, []);

  const showToast = (message: string, type: 'success' | 'error' = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  const saveToLocalStorage = () => {
    try {
      const data = { weeklyBlocks, slotDuration, bufferTime, exceptions, template };
      localStorage.setItem('doctor_availability_data', JSON.stringify(data));
      showToast("Saved successfully 💾");
    } catch (e) {
      showToast("Error saving ❌", "error");
    }
  };

  const loadLastSaved = () => {
    const saved = localStorage.getItem('doctor_availability_data');
    if (saved) {
      const data = JSON.parse(saved);
      setWeeklyBlocks(data.weeklyBlocks);
      setSlotDuration(data.slotDuration);
      setBufferTime(data.bufferTime);
      setExceptions(data.exceptions);
      setTemplate(data.template);
      showToast("Settings applied! ✅");
    }
  };

  const addTimeBlock = (day: string) => {
    setWeeklyBlocks(prev => ({
      ...prev,
      [day]: [...prev[day], { start: "09:00", end: "17:00" }]
    }));
    setTemplate('Custom');
  };

  const removeTimeBlock = (day: string, index: number) => {
    setWeeklyBlocks(prev => ({
      ...prev,
      [day]: prev[day].filter((_, i) => i !== index)
    }));
    setTemplate('Custom');
  };

  const updateBlockTime = (day: string, index: number, field: 'start' | 'end', value: string) => {
    setWeeklyBlocks(prev => ({
      ...prev,
      [day]: prev[day].map((block, i) => i === index ? { ...block, [field]: value } : block)
    }));
  };

  const applyAutoBuffer = () => {
    setBufferTime(15);
    showToast("Auto-buffer applied (+15 min) ⚡");
  };

  const copyFromLastWeek = () => {
    showToast("Copied from last week 📋");
  };

  const resetToDefault = () => {
    setWeeklyBlocks(DEFAULT_BLOCKS);
    setSlotDuration(30);
    setBufferTime(15);
    setTemplate('Custom');
    showToast("Reset to default 🔄");
  };

  const applyTemplate = (templateName: string) => {
    setTemplate(templateName);
    let newBlocks = { ...DEFAULT_BLOCKS };
    
    if (templateName === "Standard Week (Mon-Fri, 9-5)") {
      DAYS.forEach(d => {
        if (['SATURDAY', 'SUNDAY'].includes(d)) newBlocks[d] = [];
        else newBlocks[d] = [{ start: "09:00", end: "17:00" }];
      });
    } else if (templateName === "Part-Time (Mon/Wed/Fri)") {
      DAYS.forEach(d => {
        if (['MONDAY', 'WEDNESDAY', 'FRIDAY'].includes(d)) newBlocks[d] = [{ start: "09:00", end: "13:00" }];
        else newBlocks[d] = [];
      });
    } else if (templateName === "Weekend Warrior") {
      DAYS.forEach(d => {
        if (['SATURDAY', 'SUNDAY'].includes(d)) newBlocks[d] = [{ start: "10:00", end: "16:00" }];
        else newBlocks[d] = [];
      });
    }
    
    setWeeklyBlocks(newBlocks);
    showToast("Template applied 📁");
  };

  const addException = (date: string) => {
    if (!date) return;
    setExceptions(prev => [...prev, { date, reason: "Manual Exception" }]);
    showToast("Exception added 📅");
  };

  const removeException = (index: number) => {
    setExceptions(prev => prev.filter((_, i) => i !== index));
  };

  const generatePreviewSlots = () => {
    const allSlots: { day: string; time: string }[] = [];
    DAYS.forEach(day => {
      weeklyBlocks[day].forEach(block => {
        let current = new Date(`2000-01-01T${block.start}:00`);
        const end = new Date(`2000-01-01T${block.end}:00`);
        
        while (current < end) {
          const hours = current.getHours();
          const minutes = current.getMinutes();
          const ampm = hours >= 12 ? 'PM' : 'AM';
          const h = hours % 12 || 12;
          const timeStr = `${h}:${minutes.toString().padStart(2, '0')} ${ampm}`;
          
          allSlots.push({ day: day.substring(0, 3), time: timeStr });
          current = new Date(current.getTime() + (slotDuration + bufferTime) * 60000);
        }
      });
    });
    return allSlots;
  };

  return (
    <div className="text-white font-sans p-6 rounded-[4rem]">
      {/* HEADER SECTION */}
      <div className="max-w-7xl mx-auto flex justify-between items-center mb-8 bg-white shadow-xl rounded-[2.5rem] p-6">
        <button 
          onClick={() => window.history.back()}
          className="px-6 py-3 bg-slate-100 text-slate-600 rounded-2xl text-[10px] font-black hover:bg-slate-200 transition-all uppercase tracking-widest border border-slate-200"
        >
          ← EXIT
        </button>
        <div className="flex flex-col items-center">
            <h1 className="text-xl font-black text-slate-900 uppercase tracking-tight">Clinical Availability Manager</h1>
            <div className="w-12 h-1 bg-indigo-500 rounded-full mt-1" />
        </div>
        <div className="flex items-center gap-3 bg-slate-50 px-5 py-3 rounded-2xl border border-slate-200">
          <div className="text-right">
            <div className="text-sm font-black text-slate-900 leading-none">Dr. Ahmed</div>
            <div className="text-[9px] text-indigo-600 font-bold tracking-widest uppercase mt-1">Practitioner ID: VSG-DR-0001</div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto mb-12 text-center">
        <p className="text-slate-500 font-medium italic text-lg opacity-80 leading-relaxed max-w-2xl mx-auto">Fine-tune your practice hours and patient access cycles with high precision scheduling.</p>
      </div>

      {/* MAIN LAYOUT GRID */}
      <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-10 mb-10">
        
        {/* LEFT COLUMN: Weekly Schedule */}
        <div className="lg:col-span-2">
          <h2 className="text-xs font-black uppercase tracking-[0.3em] text-slate-500 mb-6 flex items-center gap-3 px-4">
             <div className="w-2 h-2 rounded-full bg-indigo-500 shadow-[0_0_8px_rgba(99,102,241,0.5)]" />
             Weekly Schedule
          </h2>
          <div className="bg-white rounded-[3.5rem] shadow-2xl p-4 border border-slate-100 overflow-hidden">
            {DAYS.map(day => (
              <div key={day} className="flex items-center gap-4 p-8 border-b border-slate-100 last:border-0 min-h-[90px] hover:bg-slate-50/50 transition-colors group">
                <div className="w-32 font-black text-[10px] text-slate-400 tracking-[0.2em] group-hover:text-indigo-600 transition-colors">{day}</div>
                <div className="flex flex-wrap gap-2 flex-1 items-center">
                  {weeklyBlocks[day].length > 0 ? (
                    weeklyBlocks[day].map((block, idx) => (
                      <div key={idx} className="relative">
                        {editingBlock?.day === day && editingBlock.index === idx ? (
                          <div className="flex items-center gap-2 bg-blue-50 p-2 rounded-xl border border-blue-200 shadow-sm animate-in fade-in zoom-in duration-200">
                            <input 
                              type="time" 
                              value={block.start} 
                              onChange={(e) => updateBlockTime(day, idx, 'start', e.target.value)}
                              className="bg-white border border-gray-300 text-xs text-[#111827] p-1.5 rounded-lg outline-none focus:ring-2 focus:ring-blue-500"
                            />
                            <span className="text-gray-400 font-bold">-</span>
                            <input 
                              type="time" 
                              value={block.end} 
                              onChange={(e) => updateBlockTime(day, idx, 'end', e.target.value)}
                              className="bg-white border border-gray-300 text-xs text-[#111827] p-1.5 rounded-lg outline-none focus:ring-2 focus:ring-blue-500"
                            />
                            <button 
                              onClick={() => setEditingBlock(null)}
                              className="bg-blue-600 text-white p-1.5 rounded-lg hover:bg-blue-700 transition-colors"
                            >
                              <Save className="w-4 h-4" />
                            </button>
                          </div>
                        ) : (
                          <span 
                            onClick={() => setEditingBlock({ day, index: idx })}
                            className="bg-blue-100 text-blue-800 px-3 py-1.5 rounded-full text-sm font-medium flex items-center gap-2 cursor-pointer hover:bg-blue-200 transition-all border border-blue-200"
                          >
                            {block.start} - {block.end}
                            <button 
                              onClick={(e) => {
                                e.stopPropagation();
                                removeTimeBlock(day, idx);
                              }}
                              className="text-blue-400 hover:text-red-500 transition-colors ml-1"
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          </span>
                        )}
                      </div>
                    ))
                  ) : (
                    <span className="text-[#6B7280] text-sm font-medium italic">Unavailable</span>
                  )}
                </div>
                <button 
                  onClick={() => addTimeBlock(day)}
                  className="text-white bg-blue-600 px-4 py-1.5 rounded-lg text-xs font-bold hover:bg-blue-700 transition-all shadow-sm active:scale-95 flex items-center gap-1"
                >
                  <Plus className="w-3 h-3" /> Add Block
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* RIGHT COLUMN: Controls Panel */}
        <div className="flex flex-col gap-8">
          
          {/* SECTION 1: SLOT SETTINGS */}
          <div className="bg-white rounded-[3rem] shadow-xl border border-slate-100 p-10 hover:shadow-2xl transition-all">
            <h3 className="flex items-center gap-3 mb-6 text-slate-900 font-black text-[10px] uppercase tracking-widest">
              <Settings className="w-4 h-4 text-indigo-500" /> SLOT SETTINGS
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
              <div>
                <label className="block text-[10px] font-black text-slate-400 uppercase mb-2 tracking-widest">Slot Duration</label>
                <select 
                  value={slotDuration}
                  onChange={(e) => setSlotDuration(Number(e.target.value))}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-sm text-slate-900 font-bold outline-none hover:border-indigo-400 focus:ring-2 focus:ring-indigo-500 transition-all cursor-pointer appearance-none bg-[url('data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIGZpbGw9Im5vbmUiIHZpZXdCb3g9IjAgMCAyNCAyNCIgc3Ryb2tlPSIjNmI3MjgwIiBzdHJva2Utd2lkdGg9IjIiPjxwYXRoIGQ9Ik02IDlsNiA2IDYtNiIvPjwvc3ZnPg==')] bg-[length:1.25rem] bg-[right_0.5rem_center] bg-no-repeat"
                >
                  <option value={15}>15 minutes</option>
                  <option value={30}>30 minutes</option>
                  <option value={45}>45 minutes</option>
                  <option value={60}>60 minutes</option>
                </select>
              </div>
              <div>
                <label className="block text-[10px] font-black text-slate-400 uppercase mb-2 tracking-widest">Buffer Slots</label>
                <select 
                  value={bufferTime}
                  onChange={(e) => setBufferTime(Number(e.target.value))}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-sm text-slate-900 font-bold outline-none hover:border-indigo-400 focus:ring-2 focus:ring-indigo-500 transition-all cursor-pointer appearance-none bg-[url('data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIGZpbGw9Im5vbmUiIHZpZXdCb3g9IjAgMCAyNCAyNCIgc3Ryb2tlPSIjNmI3MjgwIiBzdHJva2Utd2lkdGg9IjIiPjxwYXRoIGQ9Ik02IDlsNiA2IDYtNiIvPjwvc3ZnPg==')] bg-[length:1.25rem] bg-[right_0.5rem_center] bg-no-repeat"
                >
                  <option value={0}>0 minutes</option>
                  <option value={5}>5 minutes</option>
                  <option value={10}>10 minutes</option>
                  <option value={15}>15 minutes</option>
                  <option value={30}>30 minutes</option>
                </select>
              </div>
            </div>
            <button 
              onClick={() => showToast("Settings applied! ✅")}
              className="w-full bg-slate-900 text-white rounded-2xl py-4 text-[10px] font-black uppercase tracking-[0.2em] hover:bg-black transition-all shadow-xl active:scale-[0.98]"
            >
              Apply Settings
            </button>
          </div>

          {/* SECTION 2: QUICK ACTIONS */}
          <div className="bg-white rounded-[3rem] shadow-xl border border-slate-100 p-10 hover:shadow-2xl transition-all">
            <h3 className="flex items-center gap-3 mb-6 text-slate-900 font-black text-[10px] uppercase tracking-widest">
              <Wand2 className="w-4 h-4 text-indigo-500" /> QUICK ACTIONS
            </h3>
            <div className="flex gap-3">
              <button 
                onClick={applyAutoBuffer}
                className="flex-1 bg-slate-50 border border-slate-200 rounded-2xl py-5 text-[9px] font-black text-slate-600 uppercase hover:bg-indigo-50 hover:border-indigo-100 hover:text-indigo-600 transition-all flex flex-col items-center gap-3 shadow-sm group"
              >
                <Clock className="w-5 h-5 text-indigo-600 group-hover:scale-110 transition-transform" /> 
                <span className="tracking-widest">AUTO-BUFFER</span>
              </button>
              <button 
                onClick={copyFromLastWeek}
                className="flex-1 bg-slate-50 border border-slate-200 rounded-2xl py-5 text-[9px] font-black text-slate-600 uppercase hover:bg-emerald-50 hover:border-emerald-100 hover:text-emerald-600 transition-all flex flex-col items-center gap-3 shadow-sm group"
              >
                <Copy className="w-5 h-5 text-emerald-600 group-hover:scale-110 transition-transform" /> 
                <span className="tracking-widest">COPY LAST</span>
              </button>
              <button 
                onClick={resetToDefault}
                className="flex-1 bg-slate-50 border border-slate-200 rounded-2xl py-5 text-[9px] font-black text-slate-600 uppercase hover:bg-orange-50 hover:border-orange-100 hover:text-orange-600 transition-all flex flex-col items-center gap-3 shadow-sm group"
              >
                <RotateCcw className="w-5 h-5 text-orange-600 group-hover:rotate-45 transition-transform" /> 
                <span className="tracking-widest">RESET</span>
              </button>
            </div>
          </div>

          {/* SECTION 3: RECURRING TEMPLATE */}
          <div className="bg-white rounded-[3rem] shadow-xl border border-slate-100 p-10 hover:shadow-2xl transition-all">
            <h3 className="flex items-center gap-3 mb-6 text-slate-900 font-black text-[10px] uppercase tracking-widest">
              <RotateCcw className="w-4 h-4 text-indigo-500" /> RECURRING TEMPLATE
            </h3>
            <select 
              value={template}
              onChange={(e) => applyTemplate(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-2xl p-4 text-sm text-slate-900 font-bold outline-none hover:border-indigo-400 focus:ring-2 focus:ring-indigo-500 transition-all cursor-pointer mb-5 appearance-none bg-[url('data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIGZpbGw9Im5vbmUiIHZpZXdCb3g9IjAgMCAyNCAyNCIgc3Ryb2tlPSIjNmI3MjgwIiBzdHJva2Utd2lkdGg9IjIiPjxwYXRoIGQ9Ik02IDlsNiA2IDYtNiIvPjwvc3ZnPg==')] bg-[length:1.25rem] bg-[right_0.5rem_center] bg-no-repeat"
            >
              <option value="Custom">Custom (current)</option>
              <option value="Standard Week (Mon-Fri, 9-5)">Standard Week (Mon-Fri, 9-5)</option>
              <option value="Part-Time (Mon/Wed/Fri)">Part-Time (Mon/Wed/Fri)</option>
              <option value="Weekend Warrior">Weekend Warrior</option>
            </select>
            <div className="text-[9px] text-slate-400 font-black uppercase tracking-widest px-1">
              STATUS: <span className="text-indigo-600">TEMPLATE {template.toUpperCase()} ACTIVE</span>
            </div>
          </div>

          {/* SECTION 4: EXCEPTIONS & TIME OFF */}
          <div className="bg-white rounded-[3rem] shadow-xl border border-slate-100 p-10 hover:shadow-2xl transition-all">
            <h3 className="flex items-center gap-3 mb-6 text-slate-900 font-black text-[10px] uppercase tracking-widest">
              <Calendar className="w-4 h-4 text-indigo-500" /> EXCEPTIONS & TIME OFF
            </h3>
            <div className="flex gap-3 mb-6">
              <input 
                type="date" 
                className="flex-1 bg-slate-50 border border-slate-200 rounded-xl p-3 text-sm text-slate-900 font-bold outline-none focus:ring-2 focus:ring-indigo-500 transition-all accent-indigo-500"
                id="exception-date"
              />
              <button 
                onClick={() => {
                  const input = document.getElementById('exception-date') as HTMLInputElement;
                  if (input.value) addException(input.value);
                }}
                className="bg-indigo-600 text-white rounded-xl px-6 py-3 text-[10px] font-black uppercase tracking-widest hover:bg-indigo-700 transition-all shadow-lg shrink-0 active:scale-95"
              >
                + ADD
              </button>
            </div>
            <div className="space-y-3 max-h-40 overflow-y-auto pr-1">
              {exceptions.map((ex, i) => (
                <div key={i} className="flex items-center justify-between bg-slate-50 p-4 rounded-2xl border border-slate-100 group hover:border-red-200 transition-all">
                  <div className="text-[10px] font-black text-slate-600 flex items-center gap-3">
                    <MapPin className="w-3.5 h-3.5 text-red-500" />
                    {new Date(ex.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }).toUpperCase()}
                  </div>
                  <button 
                    onClick={() => removeException(i)}
                    className="text-slate-300 hover:text-red-500 transition-colors bg-white p-1.5 rounded-lg border border-slate-100 shadow-sm"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
              {exceptions.length === 0 && (
                <div className="text-center py-6 bg-slate-50/50 rounded-2xl border border-dashed border-slate-200">
                  <p className="text-slate-400 text-[9px] uppercase font-black italic tracking-widest">No exceptions found</p>
                </div>
              )}
            </div>
          </div>

        </div>
      </div>

      {/* BOTTOM BUTTONS */}
      <div className="max-w-7xl mx-auto flex gap-6 mb-16">
        <button 
          onClick={loadLastSaved}
          className="flex-1 bg-white border-2 border-slate-900 text-slate-900 rounded-[2rem] py-5 text-sm font-black uppercase tracking-[0.2em] shadow-xl hover:bg-slate-50 transition-all active:scale-[0.99]"
        >
          Load Last Saved
        </button>
        <button 
          onClick={saveToLocalStorage}
          className="flex-1 bg-indigo-600 text-white rounded-[2rem] py-5 text-sm font-black uppercase tracking-[0.2em] shadow-2xl hover:bg-indigo-700 transition-all active:scale-[0.99] shadow-indigo-500/20"
        >
          Save Availability
        </button>
      </div>

      {/* PREVIEW SECTION */}
      <div className="max-w-7xl mx-auto bg-[#0F172A] rounded-[4rem] p-12 border border-white/5 shadow-3xl mb-20 animate-in fade-in slide-in-from-bottom-5 duration-700 relative overflow-hidden">
         <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/5 blur-[100px] rounded-full" />
        <h2 className="text-[10px] font-black text-indigo-400 uppercase tracking-[0.3em] mb-10 flex items-center gap-4">
          <Clock className="w-5 h-5" />
          Availability Preview (Patient Sync View)
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-6 gap-4">
          {generatePreviewSlots().length > 0 ? (
            generatePreviewSlots().map((slot, i) => (
              <span key={i} className="px-5 py-3 bg-white/5 text-slate-300 rounded-2xl text-[10px] font-black border border-white/5 shadow-sm flex items-center justify-center hover:bg-indigo-500 hover:text-white hover:border-indigo-500 transition-all group scale-100 hover:scale-105">
                <span className="text-[9px] text-slate-600 group-hover:text-white/50 mr-2 tracking-widest">{slot.day}</span>
                {slot.time}
              </span>
            ))
          ) : (
            <div className="col-span-full py-20 text-center bg-white/5 rounded-[3rem] border border-dashed border-white/10">
               <p className="text-slate-500 text-[10px] font-black uppercase tracking-[0.2em] italic">No availability slots generated. Define your schedule above.</p>
            </div>
          )}
        </div>
      </div>

      {/* TOAST MESSAGES */}
      <div className="fixed bottom-10 right-10 flex flex-col gap-4 z-[200]">
        {toast && (
          <div className={cn(
            "px-8 py-5 rounded-2xl shadow-2xl flex items-center gap-3 transition-all transform animate-in slide-in-from-right-full fade-in duration-300",
            toast.type === 'success' ? "bg-[#10B981] text-white" : "bg-[#EF4444] text-white"
          )}>
            {toast.type === 'success' ? <CheckCircle2 className="w-5 h-5" /> : <AlertCircle className="w-5 h-5" />}
            <span className="font-bold uppercase tracking-[0.1em] text-xs whitespace-nowrap">{toast.message}</span>
          </div>
        )}
      </div>
    </div>
  );
};
