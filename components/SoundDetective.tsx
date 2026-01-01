
import React, { useState, useEffect } from 'react';
import { VOCAB_DATA } from '../constants';

// Added onXP to SoundDetectiveProps to fix TypeScript error in App.tsx
interface SoundDetectiveProps {
  onClose: () => void;
  onXP: (x: number) => void;
}

const SoundDetective: React.FC<SoundDetectiveProps> = ({ onClose, onXP }) => {
  const [target, setTarget] = useState<any>(null);
  const [options, setOptions] = useState<any[]>([]);
  const [score, setScore] = useState(0);
  const [feedback, setFeedback] = useState<boolean | null>(null);
  const [lives, setLives] = useState(3);

  const pool = Object.values(VOCAB_DATA.minna).flat();

  const speak = (text: string) => {
    const u = new SpeechSynthesisUtterance(text);
    u.lang = 'ja-JP';
    u.rate = 0.75;
    window.speechSynthesis.speak(u);
  };

  const nextQuestion = () => {
    const newTarget = pool[Math.floor(Math.random() * pool.length)];
    const distractors = [...pool].filter(i => i.ja !== newTarget.ja).sort(() => 0.5 - Math.random()).slice(0, 3);
    setTarget(newTarget);
    setOptions([...distractors, newTarget].sort(() => 0.5 - Math.random()));
    setFeedback(null);
    setTimeout(() => speak(newTarget.ja), 600);
  };

  useEffect(() => { nextQuestion(); }, []);

  const handleChoice = (opt: any) => {
    if (feedback !== null) return;
    const isCorrect = opt.ja === target.ja;
    setFeedback(isCorrect);
    if (isCorrect) {
      setScore(s => s + 50);
      onXP(50); // commit points
      new Audio('https://assets.mixkit.co/sfx/preview/mixkit-correct-answer-tone-2870.mp3').play().catch(()=>{});
    } else {
      setLives(l => l - 1);
      new Audio('https://assets.mixkit.co/sfx/preview/mixkit-wrong-answer-fail-notification-946.mp3').play().catch(()=>{});
    }
    setTimeout(() => {
      if (lives > (isCorrect ? 0 : 1)) nextQuestion();
    }, 1500);
  };

  return (
    <div className="min-h-screen animate-slide-up flex flex-col p-8 md:p-12 relative overflow-hidden">
      <header className="flex justify-between items-center mb-16 relative z-10">
        <button onClick={onClose} className="w-14 h-14 glass-panel rounded-2xl flex items-center justify-center text-slate-500 hover:text-white transition-all"><i className="fas fa-times text-xl"></i></button>
        <div className="flex gap-10">
          <div className="text-right">
             <p className="text-[10px] font-black text-rose-500 uppercase tracking-widest mb-1">XP Points</p>
             <p className="text-4xl font-black font-mono text-white">{score}</p>
          </div>
          <div className="text-right">
             <p className="text-[10px] font-black text-rose-500 uppercase tracking-widest mb-1">Hearts</p>
             <div className="flex gap-2 mt-1">
                {[...Array(3)].map((_, i) => <i key={i} className={`fas fa-heart text-2xl ${i < lives ? 'text-rose-500' : 'text-slate-800'}`}></i>)}
             </div>
          </div>
        </div>
      </header>

      <div className="flex-1 flex flex-col items-center justify-center gap-16 relative z-10">
        <button onClick={() => speak(target?.ja)} className="w-48 h-48 rounded-[4rem] bg-rose-600/10 border-4 border-rose-500/20 flex items-center justify-center text-rose-500 hover:scale-105 transition-all shadow-2xl group"><i className="fas fa-volume-high text-6xl group-hover:animate-pulse"></i></button>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 w-full max-w-2xl">
          {options.map((opt, i) => (
            <button 
              key={i} onClick={() => handleChoice(opt)}
              className={`p-10 rounded-[2.5rem] text-3xl font-black transition-all border-4 ${feedback !== null ? (opt.ja === target.ja ? 'border-emerald-500 bg-emerald-500/10 text-emerald-500' : 'border-rose-500 bg-rose-500/10 text-rose-500 opacity-20') : 'border-white/5 bg-white/[0.02] hover:border-rose-500/40 hover:bg-white/5 text-slate-400 hover:text-white'}`}
            >
              {opt.en}
            </button>
          ))}
        </div>
        {lives <= 0 && (
          <div className="text-center animate-slide-up">
            <h4 className="text-5xl font-black text-rose-500 mb-6 uppercase tracking-tighter">Session End</h4>
            <button onClick={() => { setScore(0); setLives(3); nextQuestion(); }} className="px-12 py-5 bg-white text-slate-900 font-black rounded-2xl hover:scale-105 transition-all uppercase tracking-widest">RETRY</button>
          </div>
        )}
      </div>
    </div>
  );
};

export default SoundDetective;
