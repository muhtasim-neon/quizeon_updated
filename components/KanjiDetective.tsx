
import React, { useState, useEffect } from 'react';
import { KANJI_DATA } from '../constants';
import { generateKanjiParagraph } from '../services/geminiService';

// Added onXP to KanjiDetectiveProps to fix TypeScript error in App.tsx
interface KanjiDetectiveProps {
  onClose: () => void;
  onXP: (x: number) => void;
}

const KanjiDetective: React.FC<KanjiDetectiveProps> = ({ onClose, onXP }) => {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [target, setTarget] = useState(KANJI_DATA[0]);
  const [score, setScore] = useState(0);
  const [found, setFound] = useState(false);
  const [timeLeft, setTimeLeft] = useState(45);

  const fetchNewMission = async () => {
    setLoading(true);
    setFound(false);
    const newTarget = KANJI_DATA[Math.floor(Math.random() * KANJI_DATA.length)];
    setTarget(newTarget);
    const result = await generateKanjiParagraph(newTarget.kanji);
    setData(result);
    setLoading(false);
  };

  useEffect(() => {
    fetchNewMission();
    const timer = setInterval(() => setTimeLeft(t => t > 0 ? t - 1 : 0), 1000);
    return () => clearInterval(timer);
  }, []);

  const handleCharClick = (char: string) => {
    if (char === target.kanji && !found) {
      setFound(true);
      setScore(s => s + 300);
      onXP(300); // Commit points
      new Audio('https://assets.mixkit.co/sfx/preview/mixkit-correct-answer-tone-2870.mp3').play().catch(()=>{});
    }
  };

  return (
    <div className="min-h-screen animate-slide-up flex flex-col p-8 md:p-12 relative overflow-hidden bg-[#0b0e14]">
      <header className="flex justify-between items-center mb-16 relative z-10">
        <div className="flex items-center gap-6">
          <button onClick={onClose} className="w-14 h-14 glass-panel rounded-2xl flex items-center justify-center text-slate-500 hover:text-white transition-all shadow-xl">
            <i className="fas fa-times"></i>
          </button>
          <div>
            <h2 className="text-3xl font-black uppercase text-white tracking-tighter italic">Kanji Detective</h2>
            <p className="text-[10px] font-black text-emerald-500 uppercase tracking-[0.5em] mt-1">Pattern Identification</p>
          </div>
        </div>
        <div className="flex gap-12">
          <div className="text-right">
             <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">XP</p>
             <p className="text-5xl font-black font-mono text-emerald-500">{score}</p>
          </div>
          <div className="text-right">
             <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">Clock</p>
             <p className="text-5xl font-black font-mono text-white">{timeLeft}s</p>
          </div>
        </div>
      </header>

      <div className="flex-1 flex flex-col items-center justify-center max-w-5xl mx-auto w-full relative z-10 gap-16">
        <div className="text-center space-y-6">
           <p className="text-slate-500 uppercase font-black tracking-[0.5em] text-sm italic">Spot the Hidden Kanji:</p>
           <h3 className="text-[9rem] font-black jp-font text-white drop-shadow-[0_0_40px_rgba(255,255,255,0.1)] leading-none">{target.kanji}</h3>
           <div className="inline-block px-8 py-3 rounded-full bg-emerald-600/10 border border-emerald-500/20 text-emerald-500 font-black uppercase tracking-widest text-lg">
             Meaning: {target.bn}
           </div>
        </div>

        <div className="w-full glass-panel rounded-[4rem] p-12 md:p-20 relative overflow-hidden shadow-2xl border-white/5 bg-white/[0.01]">
           <div className="absolute inset-0 washi-grid opacity-5 pointer-events-none" />
           {loading ? (
             <div className="flex flex-col items-center gap-6 py-20">
               <div className="w-16 h-16 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin"></div>
               <p className="text-slate-500 font-black uppercase tracking-widest">Analyzing Newsfeeds...</p>
             </div>
           ) : (
             <div className="space-y-12 animate-slide-up">
                <div className="flex flex-wrap justify-center gap-x-2 gap-y-4">
                  {data.paragraph.split('').map((char: string, i: number) => (
                    <button 
                      key={i} 
                      onClick={() => handleCharClick(char)}
                      className={`text-4xl md:text-6xl jp-font font-black transition-all p-2 rounded-xl ${found && char === target.kanji ? 'bg-emerald-600 text-white scale-125 shadow-2xl' : 'text-slate-400 hover:text-white hover:bg-white/5'}`}
                    >
                      {char}
                    </button>
                  ))}
                </div>
                
                {found && (
                  <div className="pt-12 border-t border-white/10 space-y-6 text-center animate-slide-up">
                    <div className="space-y-2">
                       <p className="text-slate-500 font-mono italic text-sm">{data.romaji}</p>
                       <p className="text-xl font-bold text-white leading-relaxed">"{data.translation}"</p>
                    </div>
                    <button onClick={fetchNewMission} className="px-16 py-6 bg-white text-slate-900 font-black rounded-3xl hover:scale-105 transition-all shadow-xl uppercase tracking-widest text-lg">NEXT MISSION</button>
                  </div>
                )}
             </div>
           )}
        </div>

        {timeLeft === 0 && (
          <div className="fixed inset-0 bg-black/90 z-[200] flex flex-center items-center justify-center p-8">
             <div className="text-center space-y-10 animate-slide-up">
                <h3 className="text-8xl font-black text-rose-500 uppercase tracking-tighter">Time's Up</h3>
                <p className="text-slate-400 text-2xl font-medium max-w-xl">The trail went cold. Your pattern recognition yield was <span className="text-emerald-500 font-black">{score} XP</span>.</p>
                <button onClick={() => window.location.reload()} className="px-16 py-6 bg-emerald-600 text-white font-black rounded-3xl text-xl shadow-2xl uppercase tracking-widest">RESTART DETECTIVE</button>
             </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default KanjiDetective;
