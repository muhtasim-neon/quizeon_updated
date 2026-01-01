
import React, { useState, useEffect } from 'react';
import { generateCommuteDrill } from '../services/geminiService';

interface CommuteChallengeProps {
  onClose: () => void;
}

const CommuteChallenge: React.FC<CommuteChallengeProps> = ({ onClose }) => {
  const [stage, setStage] = useState<'intro' | 'loading' | 'quiz' | 'station'>('intro');
  const [drill, setDrill] = useState<any>(null);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [timeLeft, setTimeLeft] = useState(15);
  const [score, setScore] = useState(0);

  const startDrill = async () => {
    setStage('loading');
    const data = await generateCommuteDrill();
    if (data) {
      setDrill(data);
      setStage('quiz');
      setTimeLeft(15);
    }
  };

  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (stage === 'quiz' && timeLeft > 0) {
      timer = setInterval(() => setTimeLeft(t => t - 1), 1000);
    } else if (timeLeft === 0 && stage === 'quiz') {
      handleNext();
    }
    return () => clearInterval(timer);
  }, [stage, timeLeft]);

  const handleSelect = (opt: string) => {
    if (opt === drill.questions[currentIdx].answer) {
      setScore(s => s + 150);
      new Audio('https://assets.mixkit.co/sfx/preview/mixkit-correct-answer-tone-2870.mp3').play().catch(()=>{});
    }
    handleNext();
  };

  const handleNext = () => {
    if (currentIdx < drill.questions.length - 1) {
      setCurrentIdx(i => i + 1);
      setTimeLeft(15);
    } else {
      setStage('station');
    }
  };

  return (
    <div className="min-h-screen animate-slide-up flex flex-col p-8 md:p-12 relative overflow-hidden bg-[#0a0c10]">
      {/* Background Train Tracks */}
      <div className="absolute inset-x-0 top-1/2 -translate-y-1/2 opacity-[0.03] pointer-events-none flex flex-col gap-20">
         <div className="h-4 w-full bg-white/20" />
         <div className="h-4 w-full bg-white/20" />
      </div>

      <header className="flex justify-between items-center mb-16 relative z-10">
        <div className="flex items-center gap-6">
          <button onClick={onClose} className="w-14 h-14 glass-panel rounded-2xl flex items-center justify-center text-slate-500 hover:text-white transition-all shadow-xl">
            <i className="fas fa-times"></i>
          </button>
          <div>
            <h2 className="text-3xl font-black uppercase text-white tracking-tighter italic">Commute Sprint</h2>
            <p className="text-[10px] font-black text-indigo-500 uppercase tracking-[0.5em] mt-1">Rapid Transit Drills</p>
          </div>
        </div>
        {stage === 'quiz' && (
          <div className="text-right">
             <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">Station Arrival</p>
             <p className="text-5xl font-black font-mono text-indigo-500">{timeLeft}s</p>
          </div>
        )}
      </header>

      <div className="flex-1 flex flex-col items-center justify-center max-w-5xl mx-auto w-full relative z-10">
        {stage === 'intro' && (
          <div className="text-center space-y-12">
            <div className="w-48 h-48 rounded-[4rem] bg-indigo-600/10 border-4 border-indigo-500/20 flex items-center justify-center text-indigo-500 mx-auto shadow-2xl mb-8 group">
               <i className="fas fa-train-subway text-8xl group-hover:translate-x-4 transition-transform"></i>
            </div>
            <div className="space-y-4">
              <h3 className="text-7xl font-black text-white uppercase tracking-tighter leading-none">The 1-Minute Station</h3>
              <p className="text-slate-400 text-xl font-medium max-w-xl mx-auto">
                Perfect for your morning transit. 5 rapid-fire questions. No hesitation allowed.
              </p>
            </div>
            <button onClick={startDrill} className="px-24 py-8 bg-indigo-600 text-white font-black rounded-[2.5rem] hover:scale-105 transition-all shadow-2xl shadow-indigo-600/30 text-2xl uppercase tracking-widest">START SPRINT</button>
          </div>
        )}

        {stage === 'loading' && (
          <div className="text-center space-y-8">
             <div className="w-16 h-16 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin mx-auto"></div>
             <p className="text-slate-500 font-black uppercase tracking-widest animate-pulse">Syncing with Yamanote Line Data...</p>
          </div>
        )}

        {stage === 'quiz' && drill && (
          <div className="w-full space-y-20 animate-slide-up max-w-4xl">
             <div className="flex items-center gap-4 w-full">
                {[...Array(drill.questions.length)].map((_, i) => (
                  <div key={i} className={`h-4 flex-1 rounded-full transition-all duration-700 ${i < currentIdx ? 'bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.5)]' : i === currentIdx ? 'bg-indigo-500 animate-pulse' : 'bg-white/5'}`} />
                ))}
             </div>

            <div className="text-center space-y-12">
               <h3 className="text-[10rem] md:text-[14rem] font-black jp-font text-white leading-none drop-shadow-[0_0_40px_rgba(255,255,255,0.1)]">
                 {drill.questions[currentIdx].q}
               </h3>
               <p className="text-slate-500 font-black uppercase tracking-[0.4em] text-xs">Flash Identification</p>
            </div>

            <div className="grid grid-cols-2 gap-6">
               {drill.questions[currentIdx].options.map((opt: string, i: number) => (
                 <button
                   key={i}
                   onClick={() => handleSelect(opt)}
                   className="p-10 rounded-[3rem] glass-panel border-4 border-white/5 bg-white/[0.03] hover:border-indigo-500/40 hover:bg-white/[0.06] text-3xl font-black transition-all text-center text-slate-300 hover:text-white"
                 >
                   {opt}
                 </button>
               ))}
            </div>
          </div>
        )}

        {stage === 'station' && (
          <div className="text-center space-y-16 animate-slide-up">
             <div className="relative inline-block">
                <div className="absolute inset-0 bg-indigo-500/20 blur-[80px] rounded-full animate-pulse" />
                <h3 className="text-[12rem] md:text-[16rem] font-black text-indigo-500 leading-none relative z-10 drop-shadow-2xl">{score}</h3>
                <p className="text-slate-400 text-4xl font-black uppercase tracking-[0.4em] mt-4 relative z-10">Sprint XP Earned</p>
             </div>
             
             <div className="flex gap-6 justify-center pt-10">
                <button onClick={() => { setStage('intro'); setDrill(null); setCurrentIdx(0); }} className="px-16 py-7 glass-panel text-white font-black rounded-3xl border border-white/5 hover:bg-white/10 transition-all uppercase tracking-widest text-lg">NEW TRACK</button>
                <button onClick={onClose} className="px-20 py-7 bg-indigo-600 text-white font-black rounded-3xl hover:scale-105 transition-all shadow-2xl uppercase tracking-widest text-lg">ARCADE ARENA</button>
             </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default CommuteChallenge;
