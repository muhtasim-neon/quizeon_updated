
import React, { useState, useEffect, useMemo } from 'react';

// Added onXP to ConjugationDojoProps to fix TypeScript error in App.tsx
interface ConjugationDojoProps {
  onClose: () => void;
  onXP: (x: number) => void;
}

const ConjugationDojo: React.FC<ConjugationDojoProps> = ({ onClose, onXP }) => {
  const [currentIdx, setCurrentIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [lives, setLives] = useState(3);
  const [feedback, setFeedback] = useState<{ isCorrect: boolean, msg: string } | null>(null);

  const conjugationPool = useMemo(() => [
    { base: "たべる", target: "Te-Form", ans: "たべて", en: "to eat" },
    { base: "いく", target: "Past Form", ans: "いった", en: "to go" },
    { base: "みる", target: "Negative", ans: "みない", en: "to see" },
    { base: "する", target: "Te-Form", ans: "して", en: "to do" },
    { base: "おおきい", target: "Past (Adj)", ans: "おおきかった", en: "big" },
    { base: "さむい", target: "Negative (Adj)", ans: "さむくない", en: "cold" },
    { base: "きく", target: "Potential", ans: "きける", en: "to listen" },
    { base: "くる", target: "Past Form", ans: "きた", en: "to come" },
  ].sort(() => 0.5 - Math.random()), []);

  const current = conjugationPool[currentIdx];
  
  const options = useMemo(() => {
    const distractors = [
      current.ans + "い",
      current.ans.slice(0, -1) + "く",
      current.ans.slice(0, -1) + "た",
      current.ans + "ない"
    ].filter(s => s !== current.ans).slice(0, 3);
    return [...distractors, current.ans].sort(() => 0.5 - Math.random());
  }, [current]);

  const handleSelect = (opt: string) => {
    if (feedback) return;
    const isCorrect = opt === current.ans;
    if (isCorrect) {
      setScore(s => s + 150);
      onXP(150); // commit points
      setFeedback({ isCorrect: true, msg: "PERFECT FORM! (+150 XP)" });
      new Audio('https://assets.mixkit.co/sfx/preview/kit-correct-answer-tone-2870.mp3').play().catch(()=>{});
    } else {
      setLives(l => l - 1);
      setFeedback({ isCorrect: false, msg: `FORM ERROR! Answer: ${current.ans}` });
      new Audio('https://assets.mixkit.co/sfx/preview/kit-wrong-answer-fail-notification-946.mp3').play().catch(()=>{});
    }

    setTimeout(() => {
      if (lives > (isCorrect ? 0 : 1)) {
        setFeedback(null);
        setCurrentIdx(prev => (prev + 1) % conjugationPool.length);
      }
    }, 2000);
  };

  return (
    <div className="min-h-screen animate-slide-up flex flex-col p-8 md:p-12 relative overflow-hidden bg-[#0b0e14]">
      <header className="flex justify-between items-center mb-16 relative z-10">
        <div className="flex items-center gap-6">
           <button onClick={onClose} className="w-14 h-14 glass-panel rounded-2xl flex items-center justify-center text-slate-500 hover:text-white transition-all shadow-xl">
             <i className="fas fa-arrow-left"></i>
           </button>
           <div>
             <h2 className="text-4xl font-black uppercase text-white tracking-tighter">Conjugation Dojo</h2>
             <p className="text-[10px] font-black text-amber-500 uppercase tracking-[0.5em] mt-1">Warrior Script Training</p>
           </div>
        </div>
        <div className="flex gap-12">
          <div className="text-right">
             <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">XP</p>
             <p className="text-5xl font-black font-mono text-amber-500">{score}</p>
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
               <i className="fas fa-skull text-5xl"></i>
            </div>
            <h3 className="text-7xl font-black mb-4 uppercase tracking-tighter text-white">Honor Lost</h3>
            <p className="text-slate-400 text-xl font-medium mb-12 italic">Your forms are imprecise. Re-study the N5 conjugation rules.</p>
            <button onClick={onClose} className="px-16 py-6 bg-white text-slate-900 font-black rounded-3xl hover:scale-105 transition-all text-lg shadow-xl uppercase tracking-widest">RETURN</button>
          </div>
        ) : (
          <div className="w-full space-y-16">
            <div className="text-center space-y-8">
               <div className="inline-block px-10 py-3 rounded-full bg-amber-500/10 border-2 border-amber-500/30 text-amber-500 font-black uppercase tracking-widest animate-pulse shadow-2xl shadow-amber-500/10">
                  Target: {current.target}
               </div>
               <h3 className="text-[8rem] md:text-[10rem] font-black jp-font text-white leading-none drop-shadow-[0_0_60px_rgba(255,255,255,0.1)]">
                 {current.base}
               </h3>
               <p className="text-2xl text-slate-500 font-medium italic">Meaning: {current.en}</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {options.map((opt, i) => (
                <button
                  key={i}
                  disabled={!!feedback}
                  onClick={() => handleSelect(opt)}
                  className={`
                    p-12 rounded-[4rem] text-4xl font-black transition-all border-4 relative overflow-hidden group
                    ${feedback 
                      ? opt === current.ans 
                        ? 'border-emerald-500 bg-emerald-500/10 text-emerald-500 shadow-[0_0_20px_rgba(16,185,129,0.2)]' 
                        : 'border-white/5 opacity-20'
                      : 'border-white/5 bg-white/[0.03] hover:border-amber-500/40 hover:bg-white/[0.06] text-slate-500 hover:text-white'}
                  `}
                >
                   {opt}
                </button>
              ))}
            </div>

            {feedback && (
              <div className={`p-10 rounded-[3.5rem] text-center animate-slide-up border-2 ${feedback.isCorrect ? 'bg-emerald-600/10 border-emerald-500/30' : 'bg-rose-600/10 border-rose-500/30'}`}>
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

export default ConjugationDojo;
