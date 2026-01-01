
import React, { useState, useEffect, useMemo } from 'react';
import { SYNONYM_DATA } from '../constants';

interface SynonymGameProps {
  onClose: () => void;
  onXP: (x: number) => void;
}

const SynonymGame: React.FC<SynonymGameProps> = ({ onClose, onXP }) => {
  const [currentIdx, setCurrentIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [lives, setLives] = useState(3);
  const [feedback, setFeedback] = useState<{ isCorrect: boolean, msg: string } | null>(null);

  const gamePool = useMemo(() => [...SYNONYM_DATA].sort(() => 0.5 - Math.random()), []);
  const current = gamePool[currentIdx];

  const options = useMemo(() => {
    const others = SYNONYM_DATA.filter(s => s.word !== current.word).map(s => s.synonym);
    const distractors = others.sort(() => 0.5 - Math.random()).slice(0, 3);
    return [...distractors, current.synonym].sort(() => 0.5 - Math.random());
  }, [current]);

  const handleSelect = (opt: string) => {
    if (feedback) return;
    const isCorrect = opt === current.synonym;
    if (isCorrect) {
      setScore(s => s + 200);
      onXP(200);
      setFeedback({ isCorrect: true, msg: "LEXICAL MATCH! (+200 XP)" });
      new Audio('https://assets.mixkit.co/sfx/preview/mixkit-correct-answer-tone-2870.mp3').play().catch(()=>{});
    } else {
      setLives(l => l - 1);
      setFeedback({ isCorrect: false, msg: `MISALIGNED. Target: ${current.synonym}` });
      new Audio('https://assets.mixkit.co/sfx/preview/mixkit-wrong-answer-fail-notification-946.mp3').play().catch(()=>{});
    }

    setTimeout(() => {
      if (lives > (isCorrect ? 0 : 1)) {
        setFeedback(null);
        setCurrentIdx(prev => (prev + 1) % gamePool.length);
      }
    }, 2000);
  };

  return (
    <div className="min-h-screen animate-slide-up flex flex-col p-8 md:p-12 relative overflow-hidden bg-[#0b0e14]">
      <header className="flex justify-between items-center mb-16 relative z-10">
        <div className="flex items-center gap-6">
          <button onClick={onClose} className="w-14 h-14 glass-panel rounded-2xl flex items-center justify-center text-slate-500 hover:text-white transition-all shadow-xl">
            <i className="fas fa-times"></i>
          </button>
          <div>
            <h2 className="text-3xl font-black uppercase text-white tracking-tighter italic">Synonym Pulse</h2>
            <p className="text-[10px] font-black text-blue-500 uppercase tracking-[0.5em] mt-1">Lexical Affinity Drill</p>
          </div>
        </div>
        <div className="flex gap-12">
          <div className="text-right">
             <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">Affinity XP</p>
             <p className="text-5xl font-black font-mono text-blue-500">{score}</p>
          </div>
          <div className="text-right">
             <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2">Integrity</p>
             <div className="flex gap-2">
                {[...Array(3)].map((_, i) => (
                  <i key={i} className={`fas fa-heart text-2xl transition-all duration-700 ${i < lives ? 'text-blue-500 drop-shadow-[0_0_8px_rgba(58,134,255,0.4)]' : 'text-slate-800'}`}></i>
                ))}
             </div>
          </div>
        </div>
      </header>

      <div className="flex-1 flex flex-col items-center justify-center max-w-4xl mx-auto w-full relative z-10">
        {lives <= 0 ? (
          <div className="text-center py-16 animate-slide-up">
            <h3 className="text-7xl font-black mb-4 uppercase tracking-tighter text-white">Logic Drift</h3>
            <button onClick={onClose} className="px-16 py-6 bg-white text-slate-900 font-black rounded-3xl hover:scale-105 transition-all text-lg shadow-xl uppercase tracking-widest">RETURN</button>
          </div>
        ) : (
          <div className="w-full space-y-16">
            <div className="text-center space-y-6">
               <p className="text-slate-500 uppercase font-black tracking-[0.5em] text-xs italic">IDENTIFY SYNONYM FOR:</p>
               <h3 className="text-[9rem] font-black jp-font text-white drop-shadow-[0_0_40px_rgba(58,134,255,0.15)] leading-none">{current.word}</h3>
               <p className="text-2xl text-blue-400 font-bold opacity-60 italic">{current.en} ({current.bn})</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {options.map((opt, i) => (
                <button
                  key={i}
                  disabled={!!feedback}
                  onClick={() => handleSelect(opt)}
                  className={`
                    p-12 rounded-[4rem] text-4xl font-black transition-all border-4 relative overflow-hidden group active:scale-95
                    ${feedback 
                      ? opt === current.synonym 
                        ? 'border-emerald-500 bg-emerald-500/10 text-emerald-500 shadow-2xl' 
                        : 'border-white/5 opacity-20 blur-[1px]'
                      : 'border-white/5 bg-white/[0.03] hover:border-blue-500/40 hover:bg-white/[0.06] text-slate-400 hover:text-white'}
                  `}
                >
                   {opt}
                </button>
              ))}
            </div>

            {feedback && (
              <div className={`p-10 rounded-[3.5rem] text-center animate-bounce border-2 ${feedback.isCorrect ? 'bg-emerald-600/10 border-emerald-500/30' : 'bg-rose-600/10 border-rose-500/30'}`}>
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

export default SynonymGame;
