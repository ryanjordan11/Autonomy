
import React, { useState } from 'react';
import { GenerationState, ContentTheme, PostTone, ImageStyle, ImageSize } from '../types';

interface SettingsPanelProps {
  isOpen: boolean;
  onClose: () => void;
  state: GenerationState;
  setState: React.Dispatch<React.SetStateAction<GenerationState>>;
}

const THEMES: ContentTheme[] = ['Motivational', 'Educational', 'Humorous', 'Personal'];
const TONES: PostTone[] = ['Formal', 'Informal', 'Enthusiastic'];
const STYLES: ImageStyle[] = ['Artistic', 'Realistic', 'Vintage'];
const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

const SettingsPanel: React.FC<SettingsPanelProps> = ({ isOpen, onClose, state, setState }) => {
  const [activeTab, setActiveTab] = useState<'preferences' | 'schedule'>('preferences');

  const updatePreference = (key: keyof typeof state.preferences, value: any) => {
    setState(prev => ({ ...prev, preferences: { ...prev.preferences, [key]: value } }));
  };

  const updateSchedule = (key: keyof typeof state.schedule, value: any) => {
    setState(prev => ({ ...prev, schedule: { ...prev.schedule, [key]: value } }));
  };

  const toggleDay = (day: string) => {
    const currentDays = state.schedule.activeDays;
    const nextDays = currentDays.includes(day) 
      ? currentDays.filter(d => d !== day) 
      : [...currentDays, day];
    updateSchedule('activeDays', nextDays);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[110] flex justify-end">
      <div className="absolute inset-0 bg-black/90 backdrop-blur-xl" onClick={onClose}></div>
      
      <div className="relative w-full max-w-xl bg-black h-full shadow-2xl border-l border-white/10 flex flex-col animate-in slide-in-from-right duration-500">
        <div className="p-10 border-b border-white/5 bg-[#0a0a0a]">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-3xl font-black text-white italic tracking-tighter uppercase leading-none">Neural Config</h2>
              <p className="text-[10px] font-black text-indigo-500 uppercase tracking-[0.5em] mt-2">Autonomous Control Unit</p>
            </div>
            <button onClick={onClose} className="p-3 hover:bg-white/5 rounded text-slate-500 hover:text-white transition-all">
              <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M6 18L18 6M6 6l12 12" /></svg>
            </button>
          </div>
        </div>

        <div className="flex border-b border-white/5 bg-black/40">
           <button 
            onClick={() => setActiveTab('preferences')}
            className={`flex-1 py-5 text-[11px] font-black uppercase tracking-[0.3em] transition-all ${activeTab === 'preferences' ? 'text-indigo-500 border-b-2 border-indigo-500' : 'text-slate-700 hover:text-slate-400'}`}
           >Identity</button>
           <button 
            onClick={() => setActiveTab('schedule')}
            className={`flex-1 py-5 text-[11px] font-black uppercase tracking-[0.3em] transition-all ${activeTab === 'schedule' ? 'text-indigo-500 border-b-2 border-indigo-500' : 'text-slate-700 hover:text-slate-400'}`}
           >Scheduling</button>
        </div>

        <div className="flex-1 overflow-y-auto p-12 space-y-16 custom-scrollbar">
          {activeTab === 'preferences' && (
            <section className="space-y-10">
              <h3 className="text-[11px] font-black text-slate-600 uppercase tracking-[0.4em]">Synthesis Parameters</h3>
              <div className="space-y-8">
                <div>
                  <label className="text-xs font-bold text-slate-400 block mb-4 uppercase tracking-widest">Narrative Theme</label>
                  <div className="grid grid-cols-2 gap-3">
                    {THEMES.map(t => (
                      <button
                        key={t}
                        onClick={() => updatePreference('theme', t)}
                        className={`px-5 py-4 text-[11px] rounded font-black border transition-all uppercase tracking-widest ${state.preferences.theme === t ? 'bg-indigo-600 border-indigo-600 text-white shadow-2xl shadow-indigo-600/30' : 'bg-white/5 border-white/5 text-slate-700 hover:border-white/10'}`}
                      >
                        {t}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-6">
                  <div className="space-y-3">
                    <label className="text-xs font-bold text-slate-400 block uppercase tracking-widest">Cycle Tone</label>
                    <select 
                      value={state.preferences.tone}
                      onChange={(e) => updatePreference('tone', e.target.value)}
                      className="w-full bg-white/5 border border-white/10 rounded px-4 py-4 text-sm text-white focus:ring-1 focus:ring-indigo-600 outline-none"
                    >
                      {TONES.map(t => <option key={t} value={t}>{t}</option>)}
                    </select>
                  </div>
                  <div className="space-y-3">
                    <label className="text-xs font-bold text-slate-400 block uppercase tracking-widest">Visual Style</label>
                    <select 
                      value={state.preferences.imageStyle}
                      onChange={(e) => updatePreference('imageStyle', e.target.value)}
                      className="w-full bg-white/5 border border-white/10 rounded px-4 py-4 text-sm text-white focus:ring-1 focus:ring-indigo-600 outline-none"
                    >
                      {STYLES.map(s => <option key={s} value={s}>{s}</option>)}
                    </select>
                  </div>
                </div>
              </div>
            </section>
          )}

          {activeTab === 'schedule' && (
            <section className="space-y-10">
              <div className="flex items-center justify-between p-6 bg-indigo-600/5 border border-indigo-600/20 rounded-xl">
                <div>
                  <h3 className="text-sm font-black text-white uppercase tracking-widest italic">Autonomous Activation</h3>
                  <p className="text-[10px] text-slate-500 font-bold uppercase mt-1">System handles batches automatically</p>
                </div>
                <button 
                  onClick={() => setState(prev => ({ ...prev, isActive: !prev.isActive }))}
                  className={`w-14 h-8 rounded-full transition-all relative ${state.isActive ? 'bg-indigo-600' : 'bg-slate-800'}`}
                >
                  <div className={`absolute top-1 w-6 h-6 rounded-full bg-white transition-all shadow-xl ${state.isActive ? 'left-7' : 'left-1'}`}></div>
                </button>
              </div>

              <div className="space-y-6">
                <h3 className="text-[11px] font-black text-slate-600 uppercase tracking-[0.4em]">Deployment Days</h3>
                <div className="grid grid-cols-7 gap-2">
                  {DAYS.map(day => (
                    <button
                      key={day}
                      onClick={() => toggleDay(day)}
                      className={`h-12 flex items-center justify-center text-[10px] font-black rounded border transition-all ${state.schedule.activeDays.includes(day) ? 'bg-indigo-600 border-indigo-600 text-white' : 'bg-white/5 border-white/5 text-slate-700 hover:border-white/10'}`}
                    >
                      {day}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-8">
                <div className="space-y-3">
                  <label className="text-xs font-bold text-slate-400 block uppercase tracking-widest">Batch Interval</label>
                  <div className="flex items-center gap-4">
                    <input 
                      type="range"
                      min={1}
                      max={30}
                      value={state.schedule.batchIntervalDays}
                      onChange={(e) => updateSchedule('batchIntervalDays', parseInt(e.target.value))}
                      className="flex-1 accent-indigo-600"
                    />
                    <span className="text-sm font-black text-white whitespace-nowrap">{state.schedule.batchIntervalDays} Days</span>
                  </div>
                </div>
                <div className="space-y-3">
                  <label className="text-xs font-bold text-slate-400 block uppercase tracking-widest">Daily Release Time</label>
                  <input 
                    type="time"
                    value={state.schedule.deploymentTime}
                    onChange={(e) => updateSchedule('deploymentTime', e.target.value)}
                    className="w-full bg-white/5 border border-white/10 rounded px-4 py-3 text-sm text-white outline-none"
                  />
                </div>
              </div>
            </section>
          )}
        </div>

        <div className="p-10 border-t border-white/5 bg-black/80">
          <button 
            onClick={onClose}
            className="w-full py-5 bg-white text-black rounded font-black text-xs hover:bg-indigo-50 transition-all uppercase italic tracking-[0.4em] shadow-2xl"
          >
            Synchronize parameters
          </button>
        </div>
      </div>
    </div>
  );
};

export default SettingsPanel;
