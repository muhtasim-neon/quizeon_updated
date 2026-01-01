
import React, { useState, useEffect, useMemo } from 'react';

// Added onXP to ParticleNinjaProps to fix TypeScript error in App.tsx
interface ParticleNinjaProps {
  onClose: () => void;
  onXP: (x: number) => void;
}

const ParticleNinja: React.FC<ParticleNinjaProps> = ({ onClose, onXP }) => {
  const [currentIdx, setCurrentIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [lives, setLives] = useState(3);
  const [feedback, setFeedback] = useState<{ isCorrect: boolean, msg: string } | null>(null);

  const particlePool = useMemo(() => [
    { s: "わたし [ ] きます。", p: "は", en: "I will come.", exp: "は (Wa) indicates the topic of the sentence." },
    { s: "りんご [ ] たべます。", p: "を", en: "Eat an apple.", exp: "を (O) indicates the direct object of the action." },
    { s: "がっこう [ ] いきます。", p: "へ", en: "Go to school.", exp: "へ (E) indicates the direction of movement." },
    { s: "にちようび [ ] やすみです。", p: "に", en: "Sunday is a holiday.", exp: "に (Ni) marks a specific point in time." },
    { s: "ペン [ ] あります。", p: "が", en: "There is a pen.", exp: "が (Ga) identifies the subject, often used with 'arimasu'." },
    { s: "にほん [ ] すんでいます。", p: "に", en: "I live in Japan.", exp: "に (Ni) indicates the location of existence or state." },
    { s: "あした [ ] あさって。", p: "と", en: "Tomorrow and the day after.", exp: "と (To) connects nouns, meaning 'and'." },
    { s: "わたし [ ] いきます。", p: "も", en: "I will also go.", exp: "も (Mo) means 'also' or 'too'." },
  ].sort(() => 0.5 - Math.random()), []);

  const current = particlePool[currentIdx];
  
  const options = useMemo(() => {
    const list = ["は", "を", "に", "へ", "が", "も", "と", "で"].filter(p => p !== current.p).sort(() => 0.5 - Math.random()).slice(0, 3);
    return [...list, current.p].sort(() => 0.5 - Math.random());
  }, [current]);

  const handleSelect = (opt: string) => {
    if (feedback) return;
    const isCorrect = opt === current.p;
    if (isCorrect) {
      setScore(s => s + 100);
      onXP(100); // commit points
      setFeedback({ isCorrect: true, msg: "SHINOBI PRECISION! (+100 XP)" });
      new Audio('https://assets.mixkit.co/sfx/preview/mixkit-correct-answer-tone-2870.mp3').play().catch(()=>{});
    } else {
      setLives(l => l - 1);
      setFeedback({ isCorrect: false, msg: `MISSED! Rule: ${current.exp}` });
      new Audio('https://assets.mixkit.co/sfx/preview/mixkit-wrong-answer-fail-notification-946.mp3').play().catch(()=>{});
    }

    setTimeout(() => {
      if (lives > (isCorrect ? 0 : 1)) {
        setFeedback(null);
        setCurrentIdx(prev => (prev + 1) % particlePool.length);
      }
    }, 2500);
  };

  return (
    <div className="min-h-screen animate-slide-up flex flex-col p-8 md:p-12 relative overflow-hidden bg-[#0b0e14]">
      <header className="flex justify-between items-center mb-16 relative z-10">
        <div className="flex items-center gap-6">
           <button onClick={onClose} className="w-14 h-14 glass-panel rounded-2xl flex items-center justify-center text-slate-500 hover:text-white transition-all shadow-xl">
             <i className="fas fa-arrow-left"></i>
           </button>
           <div>
             <h2 className="text-4xl font-black uppercase text-white tracking-tighter italic">Particle Ninja</h2>
             <p className="text-[10px] font-black text-indigo-500 uppercase tracking-[0.5em] mt-1">Arcade Stealth Training</p>
           </div>
        </div>
        <div className="flex gap-12">
          <div className="text-right">
             <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">XP</p>
             <p className="text-5xl font-black font-mono text-indigo-500">{score}</p>
          </div>
          <div className="text-right">
             <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2">Hearts</p>
             <div className="flex gap-2">
                {[...Array(3)].map((_, i) => (
                  <i key={i} className={`fas fa-heart text-2xl transition-all duration-500 ${i < lives ? 'text-rose-500 drop-shadow-[0_0_8px_rgba(244,63,94,0.4)]' : 'text-slate-800'}`}></i>
                ))}
             </div>
          </div>
        </div>
      </header>

      <div className="flex-1 flex flex-col items-center justify-center max-w-4xl mx-auto w-full relative z-10">
        {lives <= 0 ? (
          <div className="text-center py-16 animate-slide-up">
            <div className="w-32 h-32 bg-rose-600 rounded-[3rem] flex items-center justify-center mx-auto mb-10 text-white shadow-2xl">
               <i className="fas fa-user-ninja text-5xl opacity-20"></i>
            </div>
            <h3 className="text-7xl font-black mb-4 uppercase tracking-tighter text-white">Caught in Shadows</h3>
            <p className="text-slate-400 text-xl font-medium max-w-lg mx-auto mb-12 italic">Return to the dojo and study your markers.</p>
            <button onClick={onClose} className="px-16 py-6 bg-white text-slate-900 font-black rounded-3xl hover:scale-105 transition-all text-lg shadow-xl shadow-white/10 uppercase tracking-widest">RETREAT</button>
          </div>
        ) : (
          <div className="w-full space-y-16">
            <div className="text-center space-y-8">
               <div className="relative inline-block">
                  <div className="absolute inset-0 bg-indigo-500/10 blur-[60px] rounded-full animate-pulse" />
                  <h3 className="text-[5rem] md:text-[7rem] font-black jp-font text-white leading-none relative z-10 drop-shadow-2xl">
                    {current.s.split('[ ]')[0]}
                    <span className="text-indigo-500 border-b-8 border-indigo-500/30 px-6"> ? </span>
                    {current.s.split('[ ]')[1]}
                  </h3>
               </div>
               <p className="text-2xl text-slate-400 font-medium italic opacity-60">"{current.en}"</p>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
              {options.map((opt, i) => (
                <button
                  key={i}
                  disabled={!!feedback}
                  onClick={() => handleSelect(opt)}
                  className={`
                    group p-10 rounded-[3rem] text-5xl font-black transition-all border-4 relative overflow-hidden
                    ${feedback 
                      ? opt === current.p 
                        ? 'border-emerald-500 bg-emerald-500/10 text-emerald-500 shadow-[0_0_20px_rgba(16,185,129,0.2)]' 
                        : 'border-white/5 opacity-20'
                      : 'border-white/5 bg-white/[0.03] hover:border-indigo-500/40 hover:bg-white/[0.06] text-slate-500 hover:text-white'}
                  `}
                >
                   <i className="fas fa-dharmachakra absolute -right-4 -bottom-4 text-8xl opacity-[0.02] group-hover:animate-spin-slow"></i>
                   {opt}
                </button>
              ))}
            </div>

            {feedback && (
              <div className={`p-10 rounded-[3rem] text-center animate-slide-up border-2 ${feedback.isCorrect ? 'bg-emerald-600/10 border-emerald-500/30' : 'bg-rose-600/10 border-rose-500/30'}`}>
                 <p className={`text-2xl font-black uppercase tracking-widest ${feedback.isCorrect ? 'text-emerald-500' : 'text-rose-500'}`}>
                   {feedback.msg}
                 </p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default ParticleNinja;
