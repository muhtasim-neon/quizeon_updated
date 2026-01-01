
import React, { useState, useEffect } from 'react';
import { generateScramble } from '../services/geminiService';

// Added onXP to SentenceScrambleProps to fix TypeScript error in App.tsx
interface SentenceScrambleProps {
  onClose: () => void;
  onXP: (x: number) => void;
}

const SentenceScramble: React.FC<SentenceScrambleProps> = ({ onClose, onXP }) => {
  const [game, setGame] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [userOrder, setUserOrder] = useState<string[]>([]);
  const [feedback, setFeedback] = useState<boolean | null>(null);
  const [score, setScore] = useState(0);

  const fetchNewGame = async () => {
    setLoading(true);
    setFeedback(null);
    setUserOrder([]);
    const data = await generateScramble(Math.floor(Math.random() * 10 + 1).toString());
    setGame(data);
    setLoading(false);
  };

  useEffect(() => { fetchNewGame(); }, []);

  const toggleWord = (word: string) => {
    if (feedback !== null) return;
    if (userOrder.includes(word)) {
      setUserOrder(prev => prev.filter(w => w !== word));
    } else {
      setUserOrder(prev => [...prev, word]);
    }
  };

  const checkResult = () => {
    const isCorrect = userOrder.join('') === game.original;
    setFeedback(isCorrect);
    if (isCorrect) {
      setScore(s => s + 50);
      onXP(50); // Call onXP for global total update
      new Audio('https://assets.mixkit.co/sfx/preview/mixkit-correct-answer-tone-2870.mp3').play().catch(()=>{});
    } else {
      new Audio('https://assets.mixkit.co/sfx/preview/mixkit-wrong-answer-fail-notification-946.mp3').play().catch(()=>{});
    }
  };

  return (
    <div className="min-h-screen animate-slide-up flex flex-col p-8 md:p-12 relative overflow-hidden">
      <header className="flex justify-between items-center mb-16 relative z-10">
        <div className="flex items-center gap-6">
           <button onClick={onClose} className="w-14 h-14 glass-panel rounded-2xl flex items-center justify-center text-slate-500 hover:text-white transition-all"><i className="fas fa-times text-xl"></i></button>
           <h2 className="text-3xl font-black uppercase text-white tracking-tighter">Sentence Builder</h2>
        </div>
        <div className="text-right">
           <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">Session XP</p>
           <p className="text-4xl font-black font-mono text-blue-500">{score}</p>
        </div>
      </header>

      {loading ? (
        <div className="flex-1 flex flex-col items-center justify-center relative z-10">
           <div className="w-16 h-16 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mb-6"></div>
           <p className="text-slate-500 font-black uppercase tracking-[0.3em]">AI Sensei is drafting...</p>
        </div>
      ) : (
        <div className="flex-1 max-w-4xl mx-auto w-full flex flex-col justify-center space-y-20 relative z-10">
           <div className="text-center">
              <p className="text-xs font-black text-slate-600 uppercase tracking-[0.5em] mb-4 italic">Target Meaning</p>
              <h3 className="text-5xl font-black text-white leading-tight">"{game.meaning}"</h3>
           </div>

           <div className="glass-panel min-h-[160px] rounded-[3rem] p-12 border-white/5 bg-white/[0.01] flex flex-wrap gap-4 items-center justify-center relative shadow-2xl">
              <div className="absolute inset-0 washi-grid opacity-10 rounded-[3rem]" />
              {userOrder.length === 0 && <p className="text-slate-700 font-black uppercase tracking-widest absolute">Assemble Sentence Components</p>}
              {userOrder.map((w, i) => (
                <button key={i} onClick={() => toggleWord(w)} className="px-8 py-5 bg-blue-600 text-white rounded-2xl text-4xl jp-font font-black shadow-xl hover:scale-105 transition-all z-10">{w}</button>
              ))}
           </div>

           <div className="flex flex-wrap gap-4 justify-center">
              {game.scrambled.filter((w: string) => !userOrder.includes(w)).map((w: string, i: number) => (
                <button key={i} onClick={() => toggleWord(w)} className="px-8 py-5 glass-panel border border-white/10 text-slate-400 rounded-2xl text-4xl jp-font font-black hover:text-white hover:bg-white/5 transition-all">{w}</button>
              ))}
           </div>

           {feedback === null ? (
              <button disabled={userOrder.length < game.scrambled.length} onClick={checkResult} className="mx-auto px-16 py-6 bg-blue-600 disabled:opacity-20 text-white font-black rounded-3xl text-lg shadow-2xl shadow-blue-600/30 hover:scale-105 transition-all uppercase tracking-widest">VERIFY ASSEMBLY</button>
           ) : (
              <div className="text-center space-y-8 animate-slide-up">
                 <div className={`text-4xl font-black uppercase tracking-widest ${feedback ? 'text-emerald-500' : 'text-rose-500'}`}>
                    {feedback ? 'PERFECT RECONSTRUCTION!' : `ASSEMBLY FAILED: ${game.original}`}
                 </div>
                 <button onClick={fetchNewGame} className="px-12 py-5 bg-white text-slate-900 font-black rounded-2xl hover:scale-105 transition-all uppercase tracking-widest">NEXT MISSION</button>
              </div>
           )}
        </div>
      )}
    </div>
  );
};

export default SentenceScramble;
