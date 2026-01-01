
import React, { useState, useEffect } from 'react';
import { generateDailyChallenge } from '../services/geminiService';
import { AppView, MasteryLevel } from '../types';

interface DashboardProps {
  setView: (v: AppView) => void;
  mistakesCount: number;
  xp: number;
  level: MasteryLevel;
}

const Dashboard: React.FC<DashboardProps> = ({ setView, mistakesCount, xp, level }) => {
  const [challenge, setChallenge] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchChallenge = async () => {
      const data = await generateDailyChallenge();
      setChallenge(data);
      setLoading(false);
    };
    fetchChallenge();
  }, []);

  const stats = [
    { label: 'Intelligence Points', val: xp.toLocaleString(), icon: 'fa-star', color: 'text-amber-400', bg: 'bg-amber-400/10' },
    { label: 'Proficiency Level', val: level, icon: 'fa-dragon', color: 'text-purple-400', bg: 'bg-purple-400/10' },
    { label: 'Accuracy Rating', val: '92%', icon: 'fa-bullseye', color: 'text-emerald-400', bg: 'bg-emerald-400/10' },
    { label: 'Weak Points', val: mistakesCount, icon: 'fa-bookmark', color: 'text-rose-400', bg: 'bg-rose-400/10' },
  ];

  const levelNames: Record<MasteryLevel, string> = {
    '白': 'Initiate (Shiro)',
    '青': 'Adept (Ao)',
    '赤': 'Vanguard (Aka)',
    '金': 'Scholar (Kin)',
    '黒': 'Master (Kuro)'
  };

  const speak = (text: string) => {
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'ja-JP';
    window.speechSynthesis.speak(utterance);
  };

  return (
    <div className="space-y-12 animate-slide-up">
      <header className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-8 bg-white/[0.02] p-10 rounded-[3.5rem] border border-white/5 shadow-2xl relative overflow-hidden">
        <div className="absolute inset-0 washi-grid opacity-[0.03] pointer-events-none" />
        <div className="flex items-center gap-8 w-full md:w-auto relative z-10">
          <div className="relative group">
             <div className="absolute -inset-4 bg-gradient-to-tr from-blue-500 to-indigo-600 rounded-full blur-2xl opacity-20 group-hover:opacity-40 transition-opacity duration-700"></div>
             <div className="w-28 h-28 rounded-full bg-gradient-to-tr from-[#1a1f26] to-[#0f1419] border-4 border-white/10 shadow-2xl flex items-center justify-center text-6xl font-black text-white relative z-10">
                <span className="drop-shadow-[0_0_15px_rgba(255,255,255,0.3)]">{level}</span>
             </div>
             <div className="absolute -bottom-2 -right-2 w-10 h-10 bg-blue-600 rounded-2xl flex items-center justify-center text-white border-4 border-[#0b0e14] shadow-lg">
                <i className="fas fa-check text-xs"></i>
             </div>
          </div>
          <div className="space-y-1">
            <h1 className="text-5xl font-black text-white tracking-tighter leading-none">COMMAND DECK</h1>
            <div className="flex items-center gap-4 pt-2">
               <p className="text-slate-400 font-bold uppercase tracking-[0.3em] text-[10px]">{levelNames[level]}</p>
               <div className="w-1.5 h-1.5 rounded-full bg-blue-500 animate-pulse"></div>
               <p className="text-blue-500 font-black text-[10px] uppercase tracking-widest">{xp.toLocaleString()} XP TOTAL</p>
            </div>
          </div>
        </div>
        <div className="glass-panel w-full lg:w-auto px-12 py-6 rounded-[2.5rem] flex items-center justify-center gap-8 border-blue-500/20 shadow-blue-600/10 glow-active relative z-10">
          <div className="text-right">
             <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest mb-1 opacity-60">Session Persistence</p>
             <p className="font-mono text-3xl font-black tracking-tight text-white">12 DAY STREAK</p>
          </div>
          <div className="w-16 h-16 rounded-3xl bg-orange-600/10 flex items-center justify-center border border-orange-500/20 shadow-inner">
             <i className="fas fa-fire text-orange-500 text-3xl animate-bounce"></i>
          </div>
        </div>
      </header>

      <section className="relative overflow-hidden glass-panel rounded-[4rem] p-10 md:p-16 border-white/5 hover:border-blue-500/20 transition-all duration-1000 group shadow-[0_0_80px_rgba(0,0,0,0.5)]">
        <div className="absolute -right-40 -top-40 w-[30rem] h-[30rem] bg-blue-600/5 rounded-full blur-[150px] group-hover:bg-blue-600/15 transition-all duration-1000" />
        <div className="absolute inset-0 washi-grid opacity-[0.03] pointer-events-none" />
        
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-16 relative z-10 gap-8">
          <div className="flex items-center gap-8">
            <div className="w-20 h-20 rounded-3xl bg-blue-600 text-white flex items-center justify-center shadow-2xl shadow-blue-600/40 border border-blue-400/20 group-hover:rotate-6 transition-transform">
              <i className="fas fa-wand-magic-sparkles text-3xl"></i>
            </div>
            <div>
              <h2 className="text-4xl font-black tracking-tight text-white uppercase">Elite Daily Mission</h2>
              <p className="text-[11px] text-slate-500 uppercase tracking-[0.5em] font-black opacity-70 mt-1">10 Vocabulary • 5 Kanji Training Set</p>
            </div>
          </div>
          <button onClick={() => setView('learning')} className="w-full md:w-auto px-12 py-5 bg-white/[0.03] hover:bg-blue-600 hover:text-white border border-white/10 rounded-[2rem] text-[11px] font-black uppercase tracking-widest text-slate-400 transition-all active:scale-95 shadow-xl group/btn">
             OPEN HUB <i className="fas fa-chevron-right ml-3 group-hover/btn:translate-x-2 transition-transform"></i>
          </button>
        </div>

        {loading ? (
          <div className="grid grid-cols-2 md:grid-cols-5 gap-6 relative z-10">
            {[...Array(10)].map((_, i) => (
              <div key={i} className="h-32 bg-white/[0.02] rounded-[2rem] animate-pulse border border-white/5" />
            ))}
          </div>
        ) : challenge ? (
          <div className="space-y-16 relative z-10">
            <div>
              <h3 className="text-xs font-black text-blue-500 uppercase tracking-[0.4em] mb-8 flex items-center gap-4">
                <div className="h-px bg-blue-500/20 flex-1"></div>
                Vocabulary Core (10)
                <div className="h-px bg-blue-500/20 flex-1"></div>
              </h3>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-6">
                {challenge.vocab?.map((v: any, idx: number) => (
                  <button key={idx} onClick={() => speak(v.ja)} className="glass-panel p-6 rounded-[2rem] border-white/5 hover:bg-white/[0.04] transition-all shadow-xl group/card text-center flex flex-col items-center justify-center">
                    <div className="text-3xl font-black jp-font text-white mb-2 group-hover/card:text-blue-500 transition-colors">{v.ja}</div>
                    <div className="text-[9px] font-mono font-black uppercase text-blue-400/50 mb-2 tracking-widest">{v.romaji}</div>
                    <div className="text-xs font-bold text-slate-500 group-hover/card:text-white transition-colors">{v.en}</div>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <h3 className="text-xs font-black text-purple-500 uppercase tracking-[0.4em] mb-8 flex items-center gap-4">
                <div className="h-px bg-purple-500/20 flex-1"></div>
                Kanji Analysis (5)
                <div className="h-px bg-purple-500/20 flex-1"></div>
              </h3>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-6">
                {challenge.kanji?.map((k: any, idx: number) => (
                  <button key={idx} onClick={() => speak(k.ja || k.romaji)} className="glass-panel p-6 rounded-[2rem] border-white/5 hover:bg-white/[0.04] transition-all shadow-xl group/card text-center flex flex-col items-center justify-center border-b-4 border-b-purple-600/30">
                    <div className="text-5xl font-black jp-font text-white mb-3 group-hover/card:text-purple-500 transition-colors">{k.ja || k.kanji}</div>
                    <div className="text-[9px] font-mono font-black uppercase text-purple-400/50 mb-1 tracking-widest">{k.romaji}</div>
                    <div className="text-xs font-bold text-slate-400 group-hover/card:text-white transition-colors">{k.meaning}</div>
                  </button>
                ))}
              </div>
            </div>
            
            <div className="p-12 bg-gradient-to-br from-[#1a1f26] to-[#0f1419] border border-blue-500/20 rounded-[4rem] relative overflow-hidden shadow-2xl hover:border-blue-500/40 transition-all">
               <div className="absolute inset-0 washi-grid opacity-10 pointer-events-none" />
               <div className="relative z-10 flex flex-col lg:flex-row justify-between items-center gap-16">
                 <div className="text-center lg:text-left space-y-6">
                   <div className="inline-block px-6 py-2 rounded-full bg-blue-500/10 border border-blue-400/30 text-[10px] font-black text-blue-300 uppercase tracking-[0.5em] mb-4 shadow-inner">Integrated Context</div>
                   <h3 className="text-4xl md:text-6xl font-black jp-font text-white leading-tight drop-shadow-[0_0_30px_rgba(255,255,255,0.1)]">{challenge.sentence?.ja}</h3>
                   <div className="space-y-2">
                     <p className="text-base md:text-lg text-slate-500 font-mono italic opacity-70 tracking-tight">{challenge.sentence?.romaji}</p>
                     <p className="text-2xl md:text-3xl text-slate-100 font-black tracking-tight">"{challenge.sentence?.en}"</p>
                   </div>
                 </div>
                 <button onClick={() => setView('practice')} className="w-full lg:w-auto px-20 py-10 bg-blue-600 text-white font-black rounded-[3rem] shadow-[0_0_60px_rgba(58,134,255,0.4)] hover:scale-105 active:scale-95 transition-all uppercase tracking-[0.3em] text-sm border border-blue-400/30 relative overflow-hidden group/drill">
                   <div className="absolute inset-0 bg-white/10 -translate-x-full group-hover/drill:translate-x-0 transition-transform duration-700" />
                   <span className="relative z-10">DRILL MISSION <i className="fas fa-bolt ml-4"></i></span>
                 </button>
               </div>
            </div>
          </div>
        ) : (
          <div className="text-center py-20 opacity-30 italic font-medium tracking-widest uppercase text-slate-500">Uplink synchronization failure.</div>
        )}
      </section>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-8 pb-12">
        {stats.map((s, i) => (
          <div key={i} className="glass-panel p-10 rounded-[3.5rem] border-white/5 hover:bg-white/[0.04] transition-all shadow-2xl group relative overflow-hidden flex flex-col items-center lg:items-start text-center lg:text-left">
            <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full blur-3xl -mr-16 -mt-16 group-hover:bg-blue-600/10 transition-all duration-700" />
            <div className={`w-14 h-14 rounded-2xl ${s.bg} flex items-center justify-center mb-8 transition-transform group-hover:scale-110 shadow-inner border border-white/5 ${s.color}`}>
              <i className={`fas ${s.icon} text-2xl`}></i>
            </div>
            <div className="text-4xl md:text-5xl font-black tracking-tighter text-white font-mono leading-none">{s.val}</div>
            <div className="text-[11px] text-slate-500 uppercase tracking-[0.3em] font-black opacity-60 mt-3">{s.label}</div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Dashboard;
