import React, { useState, useRef } from 'react';
import { GenerationState, DayContent, FacebookPost } from './types';
import { extractBrandIdentity, generateViralPosts, generateDayMediaPrompt, generateHighQualityImage } from './services/geminiService';
import CalendarCell from './components/CalendarCell';
import SettingsPanel from './components/SettingsPanel';
import PostEditor from './components/PostEditor';

const App: React.FC = () => {
  const [state, setState] = useState<GenerationState>({
    view: 'dashboard',
    isActive: false,
    winners: { distribution: [], impressions: [], views: [], revenue: [] },
    truthLayer: null,
    scheduledContent: [],
    preferences: { 
      objective: 'Reach',
      imageStyle: 'Realistic',
      imageSize: '1K',
      theme: 'Personal',
      tone: 'Informal'
    },
    schedule: {
      activeDays: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
      deploymentTime: '09:00',
      batchIntervalDays: 7
    },
    facebookProfileLink: null
  });

  const [rawRows, setRawRows] = useState<string[][]>([]);
  const [headers, setHeaders] = useState<string[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [analysisStep, setAnalysisStep] = useState(0);
  const [showSettings, setShowSettings] = useState(false);
  const [selectedPostInfo, setSelectedPostInfo] = useState<{ dayNum: number, postIdx: number } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const steps = [
    "PARSING RAW CSV...",
    "EXTRACTING VECTORS...",
    "MAPPING DISTRIBUTION...",
    "SYNTHESIZING DNA...",
    "FINALIZING ENGINE..."
  ];

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const text = await file.text();
    const lines = text.split('\n').filter(l => l.trim());
    const csvHeaders = lines[0].split(',').map(h => h.trim().replace(/^"|"$/g, ''));
    const csvRows = lines.slice(1, 51).map(line => {
      return line.match(/(".*?"|[^",]+)(?=\s*,|\s*$)/g)?.map(c => c.trim().replace(/^"|"$/g, '')) || line.split(',');
    });

    setHeaders(csvHeaders);
    setRawRows(csvRows);
    // Stay on dashboard view but the data is now present
  };

  const runAnalysis = async () => {
    if (rawRows.length === 0) return;
    setIsProcessing(true);
    
    for (let i = 0; i < steps.length; i++) {
      setAnalysisStep(i);
      await new Promise(r => setTimeout(r, 300));
    }

    try {
      const file = fileInputRef.current?.files?.[0];
      if (!file) return;
      const fullText = await file.text();
      const lines = fullText.split('\n');
      const h = lines[0].toLowerCase().split(',').map(item => item.trim().replace(/^"|"$/g, ''));
      
      const parsedData = lines.slice(1)
        .filter(l => l.trim())
        .map((line, i) => {
          const cols = line.match(/(".*?"|[^",]+)(?=\s*,|\s*$)/g)?.map(c => c.trim().replace(/^"|"$/g, '')) || line.split(',');
          const getCol = (possible: string[]) => {
            for (const p of possible) {
              const idx = h.indexOf(p);
              if (idx !== -1) return cols[idx];
            }
            return null;
          };

          return {
            id: `w-${i}`,
            copy: getCol(['title', 'content', 'post', 'text']) || cols[0] || "",
            views: parseInt((getCol(['views', 'reach', 'video views']) || '0').replace(/,/g, '')),
            distributionScore: parseFloat(getCol(['distribution score', 'distribution']) || '1.0'),
            earnings: parseFloat((getCol(['earnings', 'money', 'monetization', 'estimated earnings']) || '0').replace(/[$,]/g, '')),
            impressions: parseInt((getCol(['impressions', 'imps']) || '0').replace(/,/g, ''))
          };
        });

      const topDist = [...parsedData].sort((a, b) => b.distributionScore - a.distributionScore).slice(0, 10);
      const topImps = [...parsedData].sort((a, b) => b.impressions - a.impressions).slice(0, 10);
      const topViews = [...parsedData].sort((a, b) => b.views - a.views).slice(0, 10);
      const topRevenue = [...parsedData].sort((a, b) => b.earnings - a.earnings).slice(0, 10);

      const uniqueWinners = Array.from(new Set([...topDist, ...topImps, ...topViews, ...topRevenue]));
      const truth = await extractBrandIdentity(uniqueWinners.map(w => w.copy));

      setState(prev => ({ 
        ...prev, 
        winners: { distribution: topDist, impressions: topImps, views: topViews, revenue: topRevenue },
        truthLayer: truth,
        isActive: true
      }));
      setIsProcessing(false);
    } catch (err) {
      console.error(err);
      setIsProcessing(false);
    }
  };

  const generateFullBatch = async () => {
    if (!state.truthLayer) return;
    setState(prev => ({ ...prev, view: 'planner', scheduledContent: [] }));
    
    const today = new Date();
    const newSchedule: DayContent[] = [];
    const rotationPool = [...state.winners.distribution, ...state.winners.revenue];

    for (let i = 1; i <= 7; i++) {
      const date = new Date(today);
      date.setDate(today.getDate() + (i-1));
      const dateStr = date.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });

      let posts: FacebookPost[] = [];
      const winner = rotationPool[(i-1) % rotationPool.length];
      
      posts.push({
        id: `d-${i}-w`,
        type: 'Standard',
        hook: "LEGEND RECOVERY",
        body: winner.copy,
        callToAction: "RE-ENGAGE",
        isWinner: true,
        scheduledTime: state.schedule.deploymentTime
      });

      const synthetic = await generateViralPosts(state.preferences.objective, state.truthLayer, [winner.copy], 1);
      synthetic.forEach((p: any, idx: number) => {
        posts.push({ ...p, id: `d-${i}-s-${idx}`, scheduledTime: state.schedule.deploymentTime });
      });

      const day: DayContent = { dayNumber: i, date: dateStr, posts, status: 'generating' };
      newSchedule.push(day);
      setState(prev => ({ ...prev, scheduledContent: [...newSchedule] }));

      try {
        const prompt = await generateDayMediaPrompt(posts[0].body, state.preferences.imageStyle);
        const url = await generateHighQualityImage(prompt, state.preferences.imageStyle);
        setState(prev => ({
          ...prev,
          scheduledContent: prev.scheduledContent.map(d => 
            d.dayNumber === i ? { ...d, imageUrl: url || undefined, status: 'completed' } : d
          )
        }));
      } catch (e) { console.warn(e); }
    }
  };

  return (
    <div className="h-screen bg-black text-white flex flex-col overflow-hidden">
      {/* INDUSTRIAL HEADER */}
      <header className="px-10 py-6 border-b border-[#222] flex items-center justify-between bg-[#050505] z-50">
        <div className="flex items-center gap-8">
          <div className="w-10 h-10 bg-white text-black flex items-center justify-center font-black">AI</div>
          <div>
            <h1 className="text-xl font-black uppercase italic tracking-tighter leading-none">Command Center</h1>
            <p className="text-[9px] text-slate-600 tracking-[0.5em] uppercase font-black mt-1">Industrial Content Logic v2.4</p>
          </div>
        </div>

        <nav className="flex items-center gap-10">
          <button onClick={() => setState(prev => ({ ...prev, view: 'dashboard' }))} className={`text-[10px] font-black uppercase tracking-widest ${state.view === 'dashboard' ? 'text-white border-b border-white' : 'text-slate-600'}`}>Dashboard</button>
          <button onClick={() => setState(prev => ({ ...prev, view: 'planner' }))} className={`text-[10px] font-black uppercase tracking-widest ${state.view === 'planner' ? 'text-white border-b border-white' : 'text-slate-600'}`}>Planner</button>
          <button onClick={() => setShowSettings(true)} className="p-2 border border-[#222] hover:bg-white/5 transition-all text-slate-500">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4v2" /></svg>
          </button>
          <button onClick={generateFullBatch} disabled={!state.truthLayer} className={`px-10 py-3 bg-white text-black sharp-button ${!state.truthLayer ? 'opacity-20 pointer-events-none' : ''}`}>Batch Week</button>
        </nav>
      </header>

      <main className="flex-1 overflow-hidden relative bg-[#020202]">
        {state.view === 'dashboard' && (
          <div className="absolute inset-0 p-12 overflow-y-auto custom-scrollbar">
            <div className="max-w-[1600px] mx-auto space-y-12">
              
              {/* TOP METRICS & UPLOAD */}
              <div className="grid grid-cols-12 gap-6">
                <div className="col-span-3 border border-[#222] p-10 bg-[#080808] flex flex-col justify-between">
                   <div className="space-y-2">
                      <p className="text-[9px] font-black text-slate-600 uppercase tracking-widest">Neural Intake</p>
                      <h3 className="text-2xl font-black uppercase italic">Data Ingress</h3>
                   </div>
                   <button 
                    onClick={() => fileInputRef.current?.click()}
                    className="mt-8 py-5 border border-white text-white text-[10px] font-black uppercase tracking-widest hover:bg-white hover:text-black transition-all"
                   >
                     {rawRows.length > 0 ? 'Replace Data' : 'Upload CSV'}
                   </button>
                   <input type="file" ref={fileInputRef} className="hidden" accept=".csv" onChange={handleFileUpload} />
                </div>

                <div className="col-span-9 grid grid-cols-4 gap-6">
                  <div className="border border-[#222] p-8 bg-[#080808]">
                    <p className="text-[9px] font-black text-slate-600 uppercase tracking-widest mb-1">Status</p>
                    <p className={`text-2xl font-black uppercase italic ${state.isActive ? 'text-indigo-500' : 'text-slate-800'}`}>
                      {state.isActive ? 'Active' : 'Standby'}
                    </p>
                  </div>
                  <div className="border border-[#222] p-8 bg-[#080808]">
                    <p className="text-[9px] font-black text-slate-600 uppercase tracking-widest mb-1">Impact Level</p>
                    <p className="text-2xl font-black italic">{state.winners.distribution.length > 0 ? `${state.winners.distribution[0].distributionScore}x` : '0.0x'}</p>
                  </div>
                  <div className="border border-[#222] p-8 bg-[#080808]">
                    <p className="text-[9px] font-black text-slate-600 uppercase tracking-widest mb-1">Max Revenue</p>
                    <p className="text-2xl font-black italic text-emerald-500">${state.winners.revenue[0]?.earnings.toFixed(2) || '0.00'}</p>
                  </div>
                  <div className="border border-[#222] p-8 bg-[#080808] flex items-end">
                    <button 
                      onClick={runAnalysis}
                      disabled={rawRows.length === 0 || isProcessing}
                      className={`w-full py-4 bg-indigo-600 text-white text-[10px] font-black uppercase tracking-widest transition-all ${rawRows.length === 0 || isProcessing ? 'opacity-10 grayscale' : 'hover:bg-indigo-500'}`}
                    >
                      {isProcessing ? 'Syncing...' : 'Extract DNA'}
                    </button>
                  </div>
                </div>
              </div>

              {/* RAW CSV DATA TABLE - DISPLAYED IMMEDIATELY */}
              <div className="border border-[#222] bg-[#050505] overflow-hidden">
                <div className="px-8 py-4 border-b border-[#222] flex justify-between items-center">
                  <p className="text-[10px] font-black text-slate-500 uppercase tracking-[0.4em] mono">Source: {fileInputRef.current?.files?.[0]?.name || 'No File Selected'}</p>
                  <p className="text-[9px] font-black text-slate-700 uppercase mono">{rawRows.length} Rows Cached</p>
                </div>
                <div className="max-h-[400px] overflow-auto custom-scrollbar">
                  {rawRows.length > 0 ? (
                    <table>
                      <thead>
                        <tr>{headers.map((h, i) => <th key={i}>{h}</th>)}</tr>
                      </thead>
                      <tbody className="mono text-slate-500">
                        {rawRows.map((row, i) => (
                          <tr key={i} className="hover:bg-white/5 transition-colors">
                            {row.map((cell, j) => <td key={j}>{cell}</td>)}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  ) : (
                    <div className="h-40 flex items-center justify-center italic text-slate-800 font-black uppercase tracking-widest">
                      Data Grid Offline - Waiting for Ingress
                    </div>
                  )}
                </div>
              </div>

              {/* ANALYSIS OVERLAY */}
              {isProcessing && (
                <div className="fixed inset-0 z-[100] bg-black/90 flex flex-col items-center justify-center space-y-8 border-4 border-indigo-600/20">
                   <div className="w-64 h-1 bg-white/5 relative overflow-hidden">
                      <div className="absolute inset-0 bg-indigo-500 animate-[slide_1s_infinite]"></div>
                   </div>
                   <h2 className="text-3xl font-black uppercase italic mono tracking-tighter">{steps[analysisStep]}</h2>
                </div>
              )}

              {/* BRAND LAYER (Only after activation) */}
              {state.truthLayer && (
                <div className="grid grid-cols-3 gap-6 animate-in fade-in duration-500">
                  <div className="border border-[#222] p-10 bg-[#080808] space-y-6">
                    <h4 className="text-[11px] font-black uppercase tracking-[0.4em] text-slate-600 border-b border-[#222] pb-4">Extracted DNA</h4>
                    <p className="text-sm italic text-slate-400 leading-relaxed leading-relaxed">"{state.truthLayer.brandIdentity}"</p>
                    <div className="grid grid-cols-2 gap-4">
                       <div className="p-4 border border-[#222]"><p className="text-[8px] font-black text-slate-700 uppercase mb-1">Tone</p><p className="text-xs font-bold uppercase">{state.truthLayer.tone}</p></div>
                       <div className="p-4 border border-[#222]"><p className="text-[8px] font-black text-slate-700 uppercase mb-1">Voice</p><p className="text-xs font-bold uppercase">{state.truthLayer.voice}</p></div>
                    </div>
                  </div>
                  <div className="col-span-2 border border-[#222] p-10 bg-[#080808] space-y-8">
                    <h4 className="text-[11px] font-black uppercase tracking-[0.4em] text-slate-600 border-b border-[#222] pb-4">Top Performance Legends</h4>
                    <div className="grid grid-cols-2 gap-4">
                      {state.winners.distribution.slice(0, 4).map(w => (
                        <div key={w.id} className="p-6 border border-[#222] hover:border-white transition-all group">
                           <p className="text-xs italic text-slate-500 line-clamp-2 group-hover:text-white mb-4">"{w.copy}"</p>
                           <div className="flex justify-between items-end border-t border-[#222] pt-4 group-hover:border-white/10">
                              <div><p className="text-xl font-black">{w.distributionScore}x</p><p className="text-[8px] font-black uppercase text-slate-700">Impact</p></div>
                              <div className="text-right"><p className="text-lg font-black text-emerald-500">${w.earnings}</p><p className="text-[8px] font-black uppercase text-slate-700">Revenue</p></div>
                           </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {state.view === 'planner' && (
          <div className="absolute inset-0 p-10 flex gap-6 overflow-x-auto custom-scrollbar">
             {[1,2,3,4,5,6,7].map(num => (
               <CalendarCell 
                 key={num} 
                 dayNumber={num} 
                 content={state.scheduledContent.find(c => c.dayNumber === num)}
                 isRevealing={false}
                 profileLink={null}
                 onPostClick={(idx) => setSelectedPostInfo({ dayNum: num, postIdx: idx })}
                 onDropPost={() => {}}
               />
             ))}
          </div>
        )}
      </main>

      {selectedPostInfo && (
        <PostEditor 
          post={state.scheduledContent.find(d => d.dayNumber === selectedPostInfo.dayNum)!.posts[selectedPostInfo.postIdx]}
          imageUrl={state.scheduledContent.find(d => d.dayNumber === selectedPostInfo.dayNum)?.imageUrl}
          profileLink={null}
          onUpdatePost={(p) => {
             const newC = [...state.scheduledContent];
             const day = newC.find(d => d.dayNumber === selectedPostInfo.dayNum);
             if (day) day.posts[selectedPostInfo.postIdx] = p;
             setState(prev => ({ ...prev, scheduledContent: newC }));
          }}
          onClose={() => setSelectedPostInfo(null)}
        />
      )}

      <SettingsPanel isOpen={showSettings} onClose={() => setShowSettings(false)} state={state} setState={setState} />
    </div>
  );
};

export default App;