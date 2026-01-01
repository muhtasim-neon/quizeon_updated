
import React, { useState, useEffect } from 'react';

// Added onXP to KanjiPuzzleProps to fix TypeScript error in App.tsx
interface KanjiPuzzleProps {
  onClose: () => void;
  onXP: (x: number) => void;
}

const PUZZLES = [
  { kanji: '休', components: ['人', '木'], meaning: 'Rest', bn: 'বিশ্রাম' },
  { kanji: '林', components: ['木', '木'], meaning: 'Grove', bn: 'বন' },
  { kanji: '森', components: ['木', '木', '木'], meaning: 'Forest', bn: 'জঙ্গল' },
  { kanji: '明', components: ['日', '月'], meaning: 'Bright', bn: 'উজ্জ্বল' },
  { kanji: '男', components: ['田', '力'], meaning: 'Man', bn: 'মানুষ' },
  { kanji: '好', components: ['女', '子'], meaning: 'Like', bn: 'পছন্দ' }
];

const KanjiPuzzle: React.FC<KanjiPuzzleProps> = ({ onClose, onXP }) => {
  const [currentIdx, setCurrentIdx] = useState(0);
  const [selected, setSelected] = useState<string[]>([]);
  const [score, setScore] = useState(0);
  const [feedback, setFeedback] = useState<boolean | null>(null);

  const current = PUZZLES[currentIdx];

  const pool = Array.from(new Set(PUZZLES.flatMap(p => p.components))).sort(() => 0.5 - Math.random());

  const toggleComponent = (c: string) => {
    if (feedback !== null) return;
    if (selected.includes(c)) {
      setSelected(prev => prev.filter(item => item !== c));
    } else {
      setSelected(prev => [...prev, c]);
    }
  };

  const check = () => {
    const isCorrect = selected.length === current.components.length && 
                      selected.every(c => current.components.includes(c));
    setFeedback(isCorrect);
    if (isCorrect) {
      setScore(s => s + 500);
      onXP(500); // commit points
      new Audio('https://assets.mixkit.co/sfx/preview/mixkit-correct-answer-tone-2870.mp3').play().catch(()=>{});
    } else {
      new Audio('https://assets.mixkit.co/sfx/preview/mixkit-wrong-answer-fail-notification-946.mp3').play().catch(()=>{});
    }
  };

  const next = () => {
    setCurrentIdx(i => (i + 1) % PUZZLES.length);
    setSelected([]);
    setFeedback(null);
  };

  return (
    <div className="min-h-screen animate-slide-up flex flex-col p-8 md:p-12 relative overflow-hidden bg-[#0b0e14]">
      <header className="flex justify-between items-center mb-20 relative z-10">
        <div className="flex items-center gap-6">
          <button onClick={onClose} className="w-14 h-14 glass-panel rounded-2xl flex items-center justify-center text-slate-500 hover:text-white transition-all shadow-xl">
            <i className="fas fa-times"></i>
          </button>
          <div>
            <h2 className="text-3xl font-black uppercase text-white tracking-tighter italic">Kanji Puzzle</h2>
            <p className="text-[10px] font-black text-blue-500 uppercase tracking-[0.5em] mt-1">Radical Assembly</p>
          </div>
        </div>
        <div className="text-right">
           <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">Assembler Score</p>
           <p className="text-5xl font-black font-mono text-blue-500">{score}</p>
        </div>
      </header>

      <div className="flex-1 flex flex-col items-center justify-center max-w-4xl mx-auto w-full relative z-10 gap-16">
         <div className="text-center space-y-4">
            <p className="text-slate-500 uppercase font-black tracking-[0.5em] text-xs italic">Construct Kanji meaning:</p>
            <h3 className="text-7xl font-black text-white uppercase tracking-tighter">"{current.meaning}"</h3>
            <p className="text-3xl font-bold text-blue-500">{current.bn}</p>
         </div>

         <div className="w-full h-64 glass-panel rounded-[4rem] border-4 border-dashed border-white/10 bg-white/[0.01] flex items-center justify-center gap-12 relative">
            <div className="absolute inset-0 washi-grid opacity-5 pointer-events-none" />
            {selected.length === 0 && <p className="text-slate-700 font-black uppercase tracking-[0.3em]">Drop Radicals Here</p>}
            {selected.map((c, i) => (
               <button key={i} onClick={() => toggleComponent(c)} className="w-32 h-32 rounded-[2rem] bg-blue-600 text-white text-7xl font-black jp-font shadow-2xl hover:scale-105 transition-all z-10 border-2 border-blue-400">
                 {c}
               </button>
            ))}
            {feedback === true && (
               <div className="absolute -top-12 bg-emerald-600 text-white px-10 py-3 rounded-full font-black text-xl shadow-2xl animate-bounce">
                  SEIKAI! {current.kanji}
               </div>
            )}
         </div>

         <div className="grid grid-cols-4 md:grid-cols-6 gap-6">
            {pool.map((c, i) => {
              const isUsed = selected.includes(c);
              return (
                <button 
                  key={i} 
                  disabled={isUsed || feedback !== null}
                  onClick={() => toggleComponent(c)}
                  className={`w-20 h-20 md:w-24 md:h-24 rounded-3xl text-4xl font-black jp-font transition-all ${isUsed ? 'opacity-0 scale-0 pointer-events-none' : 'glass-panel border-white/5 text-slate-500 hover:text-white hover:bg-white/10 hover:border-blue-500/40'}`}
                >
                  {c}
                </button>
              );
            })}
         </div>

         <div className="pt-10 flex gap-6 w-full max-w-md">
            {feedback === null ? (
               <button disabled={selected.length === 0} onClick={check} className="flex-1 py-6 bg-blue-600 text-white font-black rounded-3xl shadow-2xl shadow-blue-600/30 hover:scale-105 transition-all uppercase tracking-widest text-lg">ASSEMBLE</button>
            ) : (
               <button onClick={next} className="flex-1 py-6 bg-white text-slate-900 font-black rounded-3xl shadow-xl hover:scale-105 transition-all uppercase tracking-widest text-lg">NEXT PUZZLE</button>
            )}
            <button onClick={() => setSelected([])} className="px-10 py-6 glass-panel rounded-3xl text-slate-500 hover:text-white transition-all uppercase font-black text-xs tracking-widest">CLEAR</button>
         </div>
      </div>
    </div>
  );
};

export default KanjiPuzzle;
