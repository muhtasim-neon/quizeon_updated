
import React, { useState, useEffect } from 'react';
import { generateDailyChallenge } from '../services/geminiService';
import { AppView } from '../types';

interface DashboardProps {
  setView: (v: AppView) => void;
  mistakesCount: number;
}

const Dashboard: React.FC<DashboardProps> = ({ setView, mistakesCount }) => {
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
    { label: 'Vocabulary', val: '840+', icon: 'fa-language', color: 'text-blue-400' },
    { label: 'Kanjis', val: '100+', icon: 'fa-dragon', color: 'text-purple-400' },
    { label: 'Accuracy', val: '92%', icon: 'fa-bullseye', color: 'text-emerald-400' },
    { label: 'Mistakes', val: mistakesCount, icon: 'fa-bookmark', color: 'text-orange-400' },
  ];

  return (
    <div className="space-y-8 animate-slide-up">
      <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-4xl font-black text-white">DASHBOARD</h1>
          <p className="text-slate-400 font-medium mt-1">Mastering Japanese N5 with AI precision.</p>
        </div>
        <div className="glass-panel px-6 py-3 rounded-full flex items-center gap-3 border-blue-500/30 glow-active">
          <i className="fas fa-fire text-orange-500 animate-pulse"></i>
          <span className="font-mono text-xl font-bold">12 DAY STREAK</span>
        </div>
      </header>

      {/* AI Daily Challenge Card */}
      <section className="relative overflow-hidden glass-panel rounded-3xl p-8 border-white/5 hover:border-blue-500/40 transition-all duration-500 group">
        <div className="absolute -right-20 -top-20 w-80 h-80 bg-blue-600/10 rounded-full blur-[100px] group-hover:bg-blue-600/20 transition-colors" />
        
        <div className="flex items-center gap-4 mb-8">
          <div className="w-12 h-12 rounded-xl bg-blue-600 text-white flex items-center justify-center shadow-xl shadow-blue-600/20">
            <i className="fas fa-sparkles text-xl"></i>
          </div>
          <div>
            <h2 className="text-2xl font-bold">AI Daily Challenge</h2>
            <p className="text-xs text-slate-500 uppercase tracking-widest font-bold">Generated just for you</p>
          </div>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {[1, 2, 3].map(i => <div key={i} className="h-24 bg-white/5 rounded-2xl animate-pulse" />)}
          </div>
        ) : challenge ? (
          <div className="space-y-6">
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              {challenge.vocab?.map((v: any, idx: number) => (
                <div key={idx} className="glass-panel p-4 rounded-2xl border-white/5 hover:bg-white/10 transition-colors">
                  <div className="text-2xl font-bold jp-font">{v.ja}</div>
                  <div className="text-[10px] font-mono uppercase text-blue-400 mb-1">{v.romaji}</div>
                  <div className="text-sm text-slate-400">{v.en}</div>
                </div>
              ))}
            </div>
            <div className="p-6 bg-blue-600/10 border border-blue-500/20 rounded-2xl relative overflow-hidden">
               <div className="relative z-10">
                 <p className="text-xs uppercase font-bold text-blue-400 mb-2">Sentence practice</p>
                 <h3 className="text-2xl font-medium jp-font mb-2">{challenge.sentence?.ja}</h3>
                 <p className="text-sm text-slate-400 font-mono mb-2 italic">{challenge.sentence?.romaji}</p>
                 <p className="text-slate-300 font-semibold">{challenge.sentence?.en}</p>
               </div>
            </div>
          </div>
        ) : (
          <p className="text-slate-500 italic">Could not reach the sensei right now. Try again later!</p>
        )}
      </section>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((s, i) => (
          <div key={i} className="glass-panel p-6 rounded-2xl border-white/5 hover:bg-white/5 transition-all">
            <div className={`w-10 h-10 rounded-lg bg-white/5 flex items-center justify-center mb-4 ${s.color}`}>
              <i className={`fas ${s.icon}`}></i>
            </div>
            <div className="text-3xl font-black">{s.val}</div>
            <div className="text-xs text-slate-500 uppercase tracking-widest font-bold">{s.label}</div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <button 
          onClick={() => setView('practice')}
          className="p-8 glass-panel rounded-3xl bg-gradient-to-br from-blue-600 to-indigo-600 border-none group overflow-hidden relative"
        >
          <div className="absolute -right-10 -bottom-10 w-40 h-40 bg-white/10 rounded-full blur-3xl group-hover:scale-150 transition-transform duration-700" />
          <div className="relative z-10 text-left">
            <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center mb-4">
              <i className="fas fa-play text-white"></i>
            </div>
            <h3 className="text-2xl font-black text-white">CONTINUE SESSION</h3>
            <p className="text-blue-100/70 text-sm mt-1">Pick up where you left off in Lesson 2</p>
          </div>
        </button>
        <button 
          onClick={() => setView('documents')}
          className="p-8 glass-panel rounded-3xl border-white/10 hover:bg-white/5 transition-all group relative overflow-hidden"
        >
          <div className="absolute right-8 top-8 opacity-10 group-hover:scale-110 transition-transform">
             <i className="fas fa-file-invoice text-8xl"></i>
          </div>
          <div className="relative z-10 text-left">
            <div className="w-12 h-12 bg-white/5 rounded-xl flex items-center justify-center mb-4">
              <i className="fas fa-upload text-slate-400 group-hover:text-blue-400"></i>
            </div>
            <h3 className="text-2xl font-black text-white">RESOURCES</h3>
            <p className="text-slate-500 text-sm mt-1">Review uploaded documents and PDF notes</p>
          </div>
        </button>
      </div>
    </div>
  );
};

export default Dashboard;
