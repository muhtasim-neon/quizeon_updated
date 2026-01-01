
import React, { useState, useEffect, useRef } from 'react';
import { generateReadingPassage } from '../services/geminiService';

// Added onXP to SpeedReadChallengeProps to fix TypeScript error in App.tsx
interface SpeedReadChallengeProps {
  onClose: () => void;
  onXP: (x: number) => void;
}

const SpeedReadChallenge: React.FC<SpeedReadChallengeProps> = ({ onClose, onXP }) => {
  const [stage, setStage] = useState<'intro' | 'reading' | 'quiz' | 'results'>('intro');
  const [loading, setLoading] = useState(false);
  const [passage, setPassage] = useState<any>(null);
  const [readTime, setReadTime] = useState(0);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [userAnswers, setUserAnswers] = useState<Record<number, string>>({});
  const [wpm, setWpm] = useState(0);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  const startRead = async (difficulty: string) => {
    setLoading(true);
    const data = await generateReadingPassage(difficulty);
    if (data) {
      setPassage(data);
      setStage('reading');
      setReadTime(0);
      timerRef.current = setInterval(() => setReadTime(t => t + 1), 1000);
    }
    setLoading(false);
  };

  const finishReading = () => {
    if (timerRef.current) clearInterval(timerRef.current);
    setStage('quiz');
    const chars = passage.passage.length;
    const minutes = readTime / 60;
    setWpm(Math.round(chars / (minutes || 0.1)));
  };

  const handleSelect = (opt: string) => {
    setUserAnswers(prev => ({ ...prev, [currentIdx]: opt }));
    if (currentIdx < passage.questions.length - 1) {
      setCurrentIdx(i => i + 1);
    } else {
      setStage('results');
      // Committing XP based on speed and completion
      onXP(wpm + (passage.questions.length * 100));
    }
  };

  return (
    <div className="min-h-screen animate-slide-up flex flex-col p-8 md:p-12 relative overflow-hidden bg-[#0f111a]">
      <header className="flex justify-between items-center mb-16 relative z-10">
        <div className="flex items-center gap-6">
          <button onClick={onClose} className="w-14 h-14 glass-panel rounded-2xl flex items-center justify-center text-slate-500 hover:text-white transition-all shadow-xl">
            <i className="fas fa-arrow-left"></i>
          </button>
          <div>
            <h2 className="text-3xl font-black uppercase text-white tracking-tighter">Speed Reader</h2>
            <p className="text-[10px] font-black text-blue-500 uppercase tracking-[0.5em] mt-1">স্পীড রিড চ্যালেঞ্জ</p>
          </div>
        </div>
        {stage === 'reading' && (
          <div className="text-right">
             <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">Session Clock</p>
             <p className="text-5xl font-black font-mono text-blue-500">{readTime}s</p>
          </div>
        )}
      </header>

      <div className="flex-1 flex flex-col items-center justify-center max-w-5xl mx-auto w-full relative z-10">
        {stage === 'intro' && !loading && (
          <div className="text-center space-y-12">
            <div className="w-48 h-48 rounded-[4rem] bg-blue-500/10 border-4 border-blue-500/20 flex items-center justify-center text-blue-500 mx-auto shadow-2xl mb-8 group">
               <i className="fas fa-gauge-high text-8xl group-hover:rotate-12 transition-transform"></i>
            </div>
            <div className="space-y-4">
               <h3 className="text-7xl font-black text-white uppercase tracking-tighter">Accelerated Literacy</h3>
               <p className="text-slate-400 text-xl font-medium max-w-xl mx-auto leading-relaxed">
                 Master N5 comprehension at speed. Passage reading followed by a mandatory verification quiz.
               </p>
            </div>
            <div className="flex gap-6 justify-center">
               <button onClick={() => startRead('N5 Basic')} className="px-12 py-6 bg-white text-slate-900 font-black rounded-[2rem] hover:scale-105 transition-all text-lg uppercase tracking-widest">BEGIN BASIC</button>
               <button onClick={() => startRead('N5 Advanced')} className="px-12 py-6 bg-blue-600 text-white font-black rounded-[2rem] hover:scale-105 transition-all text-lg uppercase tracking-widest shadow-2xl shadow-blue-600/30">BEGIN ELITE</button>
            </div>
          </div>
        )}

        {loading && (
          <div className="text-center space-y-8">
             <div className="w-16 h-16 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto"></div>
             <p className="text-slate-500 font-black uppercase tracking-widest animate-pulse">Drafting Content...</p>
          </div>
        )}

        {stage === 'reading' && (
          <div className="w-full space-y-12 animate-slide-up">
            <div className="glass-panel p-16 md:p-24 rounded-[5rem] border-white/5 relative overflow-hidden shadow-2xl bg-white/[0.01]">
               <div className="absolute inset-0 washi-grid opacity-5 pointer-events-none" />
               <header className="mb-12 border-b border-white/5 pb-8">
                  <span className="text-blue-500 text-[10px] font-black uppercase tracking-[0.5em]">Passage Title</span>
                  <h4 className="text-4xl font-black text-white mt-2">{passage.title}</h4>
               </header>
               <p className="text-5xl md:text-6xl font-black jp-font text-white leading-[1.8] text-center mb-16 drop-shadow-lg">
                 {passage.passage}
               </p>
               <div className="flex justify-center">
                 <button onClick={finishReading} className="px-24 py-8 bg-blue-600 text-white font-black rounded-[3rem] hover:scale-105 transition-all shadow-2xl shadow-blue-600/40 text-2xl uppercase tracking-[0.2em]">FINISHED READING</button>
               </div>
            </div>
            <p className="text-center text-slate-600 font-bold uppercase tracking-widest text-xs">Press "Finished" as soon as you understand the text.</p>
          </div>
        )}

        {stage === 'quiz' && (
          <div className="w-full space-y-16 animate-slide-up max-w-4xl">
            <div className="text-center space-y-8">
               <div className="inline-block px-8 py-3 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-500 font-black uppercase tracking-[0.2em] text-sm">
                 Verification {currentIdx + 1} of {passage.questions.length}
               </div>
               <h3 className="text-4xl md:text-5xl font-black text-white leading-tight">
                 {passage.questions[currentIdx].q}
               </h3>
            </div>

            <div className="grid grid-cols-1 gap-5">
               {passage.questions[currentIdx].options.map((opt: string, i: number) => (
                 <button
                   key={i}
                   onClick={() => handleSelect(opt)}
                   className="p-8 rounded-3xl glass-panel border-2 border-white/5 bg-white/[0.02] hover:border-blue-500/40 hover:bg-white/[0.05] text-xl font-bold transition-all text-left text-slate-300 hover:text-white flex items-center gap-6"
                 >
                   <div className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center text-blue-500 font-black">{i+1}</div>
                   {opt}
                 </button>
               ))}
            </div>
          </div>
        )}

        {stage === 'results' && (
          <div className="text-center space-y-16 animate-slide-up">
            <div className="flex flex-col md:flex-row gap-12 justify-center items-center">
               <div className="glass-panel p-12 rounded-[4rem] border-white/5 text-center w-80 shadow-2xl relative overflow-hidden group">
                  <div className="absolute top-0 left-0 w-full h-2 bg-blue-500" />
                  <p className="text-[11px] font-black text-slate-500 uppercase tracking-widest mb-6">Velocity</p>
                  <div className="text-9xl font-black text-white leading-none mb-2">{wpm}</div>
                  <p className="text-blue-500 font-black uppercase tracking-widest">WPM</p>
               </div>
               
               <div className="glass-panel p-12 rounded-[4rem] border-white/5 text-center w-80 shadow-2xl relative overflow-hidden group">
                  <div className="absolute top-0 left-0 w-full h-2 bg-emerald-500" />
                  <p className="text-[11px] font-black text-slate-500 uppercase tracking-widest mb-6">Accuracy</p>
                  <div className="text-9xl font-black text-emerald-500 leading-none mb-2">
                    {Math.round((passage.questions.filter((q: any, i: number) => userAnswers[i] === q.answer).length / passage.questions.length) * 100)}%
                  </div>
                  <p className="text-slate-500 font-black uppercase tracking-widest">Comprehension</p>
               </div>
            </div>

            <div className="max-w-2xl mx-auto glass-panel p-10 rounded-[3rem] border-white/5 bg-white/[0.01]">
               <h5 className="text-xs font-black text-slate-500 uppercase tracking-widest mb-4">Passage Insight</h5>
               <p className="text-xl text-slate-300 font-medium leading-relaxed italic">"{passage.summary}"</p>
            </div>

            <div className="flex gap-6 justify-center">
               <button onClick={() => setStage('intro')} className="px-16 py-7 glass-panel text-white font-black rounded-3xl border border-white/5 hover:bg-white/10 transition-all uppercase tracking-widest text-lg">RE-SCAN PASSAGE</button>
               <button onClick={onClose} className="px-20 py-7 bg-blue-600 text-white font-black rounded-3xl hover:scale-105 transition-all shadow-2xl uppercase tracking-widest text-lg">ARCADE ARENA</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default SpeedReadChallenge;
