
import React, { useState, useEffect } from 'react';
import { generatePatternChallenge } from '../services/geminiService';

interface PatternRecognitionProps {
  onClose: () => void;
}

const PatternRecognition: React.FC<PatternRecognitionProps> = ({ onClose }) => {
  const [challenge, setChallenge] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState<boolean | null>(null);
  const [score, setScore] = useState(0);

  const fetchNext = async () => {
    setLoading(true);
    setFeedback(null);
    const data = await generatePatternChallenge();
    setChallenge(data);
    setLoading(false);
  };

  useEffect(() => { fetchNext(); }, []);

  const handleSelect = (item: string) => {
    if (feedback !== null) return;
    const isCorrect = item === challenge.answer;
    setFeedback(isCorrect);
    if (isCorrect) {
      setScore(s => s + 300);
      new Audio('https://assets.mixkit.co/sfx/preview/mixkit-correct-answer-tone-2870.mp3').play().catch(()=>{});
    } else {
      new Audio('https://assets.mixkit.co/sfx/preview/mixkit-wrong-answer-fail-notification-946.mp3').play().catch(()=>{});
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
            <h2 className="text-3xl font-black uppercase text-white tracking-tighter italic">Pattern Scout</h2>
            <p className="text-[10px] font-black text-emerald-500 uppercase tracking-[0.5em] mt-1">Logic & Morphology</p>
          </div>
        </div>
        <div className="text-right">
           <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">XP Points</p>
           <p className="text-5xl font-black font-mono text-emerald-500">{score}</p>
        </div>
      </header>

      <div className="flex-1 flex flex-col items-center justify-center max-w-5xl mx-auto w-full relative z-10">
        {loading ? (
          <div className="text-center space-y-12">
            <div className="w-24 h-24 border-[10px] border-emerald-500/10 border-t-emerald-500 rounded-full animate-spin mx-auto shadow-2xl"></div>
            <p className="text-slate-500 font-black uppercase tracking-widest animate-pulse">Calculating Morphology Patterns...</p>
          </div>
        ) : (
          <div className="w-full space-y-16 animate-slide-up">
            <div className="text-center space-y-6">
               <h3 className="text-6xl font-black text-white uppercase tracking-tighter">Odd One Out</h3>
               <p className="text-slate-400 text-xl font-medium max-w-2xl mx-auto italic">"{challenge.description}"</p>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
               {challenge.items.map((item: string, i: number) => (
                 <button
                   key={i}
                   onClick={() => handleSelect(item)}
                   className={`
                    p-12 rounded-[3.5rem] glass-panel border-4 text-3xl font-black transition-all text-center
                    ${feedback !== null 
                      ? item === challenge.answer 
                        ? 'border-emerald-500 bg-emerald-500/10 text-emerald-500 shadow-2xl' 
                        : 'border-white/5 opacity-20 grayscale'
                      : 'border-white/5 bg-white/[0.03] hover:border-emerald-500/30 text-slate-300 hover:text-white hover:scale-105'}
                   `}
                 >
                   {item}
                 </button>
               ))}
            </div>

            {feedback !== null && (
               <div className="p-10 rounded-[3rem] glass-panel border-emerald-500/20 bg-emerald-500/[0.02] text-center animate-slide-up space-y-4">
                  <p className="text-2xl font-black uppercase tracking-widest text-emerald-500">{feedback ? 'PATTERN IDENTIFIED' : 'PATTERN MISSED'}</p>
                  <p className="text-slate-400 text-lg font-medium italic">"{challenge.explanation}"</p>
                  <div className="pt-6">
                    <button onClick={fetchNext} className="px-16 py-6 bg-white text-slate-900 font-black rounded-2xl hover:scale-105 transition-all shadow-xl uppercase tracking-widest">NEXT SCAN</button>
                  </div>
               </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default PatternRecognition;
