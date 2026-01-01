
import React, { useState, useEffect } from 'react';
import { generateLeagueChallenge } from '../services/geminiService';

// Added onXP to QuizLeagueProps to fix TypeScript error in App.tsx
interface QuizLeagueProps {
  onClose: () => void;
  onXP: (x: number) => void;
}

const QuizLeague: React.FC<QuizLeagueProps> = ({ onClose, onXP }) => {
  const [stage, setStage] = useState<'intro' | 'loading' | 'quiz' | 'results'>('intro');
  const [challenge, setChallenge] = useState<any>(null);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [score, setScore] = useState(0);
  const [timer, setTimer] = useState(0);
  const [leagueTimer, setLeagueTimer] = useState<NodeJS.Timeout | null>(null);

  const weeklyTheme = "Summer Festival (Natsu Matsuri)";

  const startTournament = async () => {
    setStage('loading');
    const data = await generateLeagueChallenge(weeklyTheme);
    if (data) {
      setChallenge(data);
      setStage('quiz');
      setTimer(0);
      const interval = setInterval(() => setTimer(t => t + 1), 1000);
      setLeagueTimer(interval);
    }
  };

  const handleSelect = (opt: string) => {
    setAnswers(prev => ({ ...prev, [currentIdx]: opt }));
    if (currentIdx < challenge.questions.length - 1) {
      setCurrentIdx(i => i + 1);
    } else {
      finishTournament();
    }
  };

  const finishTournament = () => {
    if (leagueTimer) clearInterval(leagueTimer);
    let correct = 0;
    challenge.questions.forEach((q: any, i: number) => {
      if (answers[i] === q.answer || optToValue(answers[i]) === q.answer) correct++;
    });
    const finalScore = correct * 1000 - (timer * 5); // Time penalty
    const committedXP = Math.max(finalScore, 0);
    setScore(committedXP);
    onXP(committedXP); // Commit points to global total
    setStage('results');
  };

  const optToValue = (opt: string) => opt;

  return (
    <div className="min-h-screen animate-slide-up flex flex-col p-8 md:p-12 relative overflow-hidden bg-[#0b0e14]">
      <header className="flex justify-between items-center mb-12 relative z-10">
        <div className="flex items-center gap-6">
          <button onClick={onClose} className="w-14 h-14 glass-panel rounded-2xl flex items-center justify-center text-slate-500 hover:text-white transition-all shadow-xl">
            <i className="fas fa-times"></i>
          </button>
          <div>
            <h2 className="text-3xl font-black uppercase text-white tracking-tighter italic">Quiz League</h2>
            <p className="text-[10px] font-black text-amber-500 uppercase tracking-[0.5em] mt-1">জাপানি কুইজ লীগ</p>
          </div>
        </div>
        {stage === 'quiz' && (
          <div className="text-right">
             <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">Time Elapsed</p>
             <p className="text-5xl font-black font-mono text-amber-500">{timer}s</p>
          </div>
        )}
      </header>

      <div className="flex-1 flex flex-col items-center justify-center max-w-5xl mx-auto w-full relative z-10">
        {stage === 'intro' && (
          <div className="text-center space-y-12">
            <div className="w-48 h-48 rounded-[4rem] bg-amber-500/10 border-4 border-amber-500/20 flex items-center justify-center text-amber-500 mx-auto shadow-2xl mb-8 relative">
               <i className="fas fa-trophy text-8xl"></i>
               <div className="absolute -top-4 -right-4 bg-rose-600 text-white text-xs font-black px-4 py-2 rounded-full shadow-lg">LIVE EVENT</div>
            </div>
            <div className="space-y-4">
              <h3 className="text-6xl font-black text-white uppercase tracking-tighter">Weekly Open</h3>
              <p className="text-slate-400 text-xl font-medium max-w-2xl mx-auto">
                Theme: <span className="text-amber-500 font-black">{weeklyTheme}</span>. 
                Complete 5 challenges as fast as possible to climb the global rankings.
              </p>
            </div>
            <button onClick={startTournament} className="px-24 py-8 bg-amber-500 text-black font-black rounded-[2.5rem] hover:scale-105 transition-all shadow-2xl shadow-amber-500/30 text-2xl uppercase tracking-widest">ENTER ARENA</button>
            
            <div className="grid grid-cols-3 gap-6 mt-20 max-w-3xl mx-auto opacity-50">
               <div className="glass-panel p-6 rounded-3xl text-center border-white/5">
                  <p className="text-xs font-bold text-slate-500 uppercase mb-2">Rank #1</p>
                  <p className="text-xl font-black">Yuki.S</p>
                  <p className="text-amber-500 font-mono">4,820 XP</p>
               </div>
               <div className="glass-panel p-6 rounded-3xl text-center border-white/5 border-amber-500/30">
                  <p className="text-xs font-bold text-slate-500 uppercase mb-2">Rank #2</p>
                  <p className="text-xl font-black">Kenji_99</p>
                  <p className="text-amber-500 font-mono">4,750 XP</p>
               </div>
               <div className="glass-panel p-6 rounded-3xl text-center border-white/5">
                  <p className="text-xs font-bold text-slate-500 uppercase mb-2">Rank #3</p>
                  <p className="text-xl font-black">Sakura.M</p>
                  <p className="text-amber-500 font-mono">4,600 XP</p>
               </div>
            </div>
          </div>
        )}

        {stage === 'loading' && (
          <div className="text-center space-y-12">
            <div className="w-24 h-24 border-[10px] border-amber-500/10 border-t-amber-500 rounded-full animate-spin mx-auto shadow-2xl"></div>
            <p className="text-slate-500 font-black uppercase tracking-widest animate-pulse">Syncing with League Servers...</p>
          </div>
        )}

        {stage === 'quiz' && challenge && (
          <div className="w-full space-y-16 animate-slide-up">
            <div className="text-center space-y-8">
               <div className="inline-block px-8 py-3 rounded-full bg-amber-500/10 border border-amber-500/20 text-amber-500 font-black uppercase tracking-[0.2em] text-sm">
                 Round {currentIdx + 1} of {challenge.questions.length}
               </div>
               <h3 className="text-5xl md:text-7xl font-black jp-font text-white leading-tight drop-shadow-2xl">
                 {challenge.questions[currentIdx].q}
               </h3>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-4xl mx-auto">
               {challenge.questions[currentIdx].options.map((opt: string, i: number) => (
                 <button
                   key={i}
                   onClick={() => handleSelect(opt)}
                   className="p-10 rounded-[3rem] glass-panel border-4 border-white/5 bg-white/[0.03] hover:border-amber-500/40 hover:bg-white/[0.06] hover:scale-[1.02] text-2xl font-black transition-all text-center text-slate-300 hover:text-white"
                 >
                   {opt}
                 </button>
               ))}
            </div>
          </div>
        )}

        {stage === 'results' && (
          <div className="text-center space-y-12 animate-slide-up">
             <div className="relative inline-block">
                <div className="absolute inset-0 bg-amber-500/20 blur-[80px] rounded-full animate-pulse" />
                <h3 className="text-[10rem] md:text-[14rem] font-black text-amber-500 leading-none relative z-10 drop-shadow-2xl">{score}</h3>
                <p className="text-slate-400 text-3xl font-black uppercase tracking-[0.4em] mt-4 relative z-10">League Points Earned</p>
             </div>
             
             <div className="max-w-xl mx-auto glass-panel p-8 rounded-[3rem] border-amber-500/20 bg-amber-500/[0.02]">
                <p className="text-slate-300 text-xl font-medium leading-relaxed italic">
                  "Your performance in the <strong>{weeklyTheme}</strong> tournament was calculated with a velocity multiplier. Keep this momentum to secure your rank."
                </p>
             </div>

             <div className="flex gap-6 justify-center pt-10">
                <button onClick={() => setStage('intro')} className="px-16 py-7 glass-panel text-white font-black rounded-3xl border border-white/5 hover:bg-white/10 transition-all uppercase tracking-widest text-lg">RE-JOIN QUEUE</button>
                <button onClick={onClose} className="px-20 py-7 bg-amber-500 text-black font-black rounded-3xl hover:scale-105 transition-all shadow-2xl uppercase tracking-widest text-lg">ARCADE ARENA</button>
             </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default QuizLeague;
