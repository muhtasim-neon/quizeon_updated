
import React, { useState, useEffect, useRef } from 'react';
import { 
  HIRAGANA_BASIC, HIRAGANA_DAKUTEN, HIRAGANA_YOUON, 
  KATAKANA_BASIC, KATAKANA_DAKUTEN, KATAKANA_YOUON 
} from '../constants';

interface TypingGameProps {
  onClose: () => void;
}

type GameMode = 'hira-basic' | 'hira-all' | 'kata-basic' | 'kata-all' | null;

const TypingGame: React.FC<TypingGameProps> = ({ onClose }) => {
  const [mode, setMode] = useState<GameMode>(null);
  const [pool, setPool] = useState<[string, string][]>([]);
  const [currentKana, setCurrentKana] = useState<[string, string] | null>(null);
  const [input, setInput] = useState('');
  const [score, setScore] = useState(0);
  const [lives, setLives] = useState(3);
  const [combo, setCombo] = useState(0);
  const [timeLeft, setTimeLeft] = useState(60);
  const [isFinished, setIsFinished] = useState(false);
  const [feedback, setFeedback] = useState<'success' | 'error' | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  const startLevel = (selectedMode: GameMode) => {
    let newPool: [string, string][] = [];
    if (selectedMode === 'hira-basic') newPool = HIRAGANA_BASIC;
    else if (selectedMode === 'hira-all') newPool = [...HIRAGANA_BASIC, ...HIRAGANA_DAKUTEN, ...HIRAGANA_YOUON];
    else if (selectedMode === 'kata-basic') newPool = KATAKANA_BASIC;
    else if (selectedMode === 'kata-all') newPool = [...KATAKANA_BASIC, ...KATAKANA_DAKUTEN, ...KATAKANA_YOUON];

    setMode(selectedMode);
    setPool(newPool);
    setScore(0);
    setLives(3);
    setCombo(0);
    setTimeLeft(60);
    setIsFinished(false);
    setCurrentKana(newPool[Math.floor(Math.random() * newPool.length)]);
    
    if (timerRef.current) clearInterval(timerRef.current);
    timerRef.current = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          setIsFinished(true);
          if (timerRef.current) clearInterval(timerRef.current);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  useEffect(() => {
    if (mode && !isFinished) {
      setTimeout(() => inputRef.current?.focus(), 100);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [mode, isFinished, currentKana]);

  const handleInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (isFinished || !currentKana) return;
    const val = e.target.value.toLowerCase().trim();
    setInput(val);
    
    if (val === currentKana[1]) {
      const comboBonus = Math.floor(combo / 5) * 10;
      setScore(s => s + 10 + comboBonus);
      setCombo(c => c + 1);
      setInput('');
      setFeedback('success');
      new Audio('https://assets.mixkit.co/sfx/preview/mixkit-correct-answer-tone-2870.mp3').play().catch(() => {});
      setTimeout(() => {
        setFeedback(null);
        setCurrentKana(pool[Math.floor(Math.random() * pool.length)]);
      }, 120);
    } else if (val.length >= currentKana[1].length && val !== currentKana[1]) {
      setFeedback('error');
      setCombo(0);
      setLives(l => l - 1);
      setInput('');
      new Audio('https://assets.mixkit.co/sfx/preview/mixkit-wrong-answer-fail-notification-946.mp3').play().catch(() => {});
      if (lives <= 1) {
        setIsFinished(true);
        if (timerRef.current) clearInterval(timerRef.current);
      } else {
        setTimeout(() => setFeedback(null), 400);
      }
    }
  };

  return (
    <div className="min-h-screen animate-slide-up flex flex-col p-8 md:p-12 relative overflow-hidden">
      <header className="flex justify-between items-center mb-16 relative z-10">
        <div className="flex items-center gap-6">
           <button onClick={onClose} className="w-14 h-14 glass-panel rounded-2xl flex items-center justify-center text-slate-500 hover:text-white transition-all shadow-xl"><i className="fas fa-arrow-left"></i></button>
           <div>
             <h2 className="text-4xl font-black uppercase text-white tracking-tighter">KANA SPEED</h2>
             <p className="text-[10px] font-black text-emerald-500 uppercase tracking-[0.5em] mt-1">Arcade Session</p>
           </div>
        </div>

        {mode && (
          <div className="flex gap-12">
            <div className="text-right">
               <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">Score</p>
               <p className="text-5xl font-black font-mono text-emerald-500">{score}</p>
            </div>
            <div className="text-right">
               <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">Time</p>
               <p className="text-5xl font-black font-mono text-white">{timeLeft}s</p>
            </div>
            <div className="text-right">
               <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2">Hearts</p>
               <div className="flex gap-2">
                  {[...Array(3)].map((_, i) => (
                    <i key={i} className={`fas fa-heart text-2xl transition-all duration-500 ${i < lives ? 'text-rose-500 drop-shadow-[0_0_10px_rgba(244,63,94,0.4)]' : 'text-slate-800'}`}></i>
                  ))}
               </div>
            </div>
          </div>
        )}
      </header>

      <div className="flex-1 max-w-5xl mx-auto w-full flex flex-col justify-center relative z-10">
        {!mode ? (
          <div className="space-y-12 text-center animate-slide-up">
            <header className="space-y-2">
               <h3 className="text-7xl font-black text-white uppercase tracking-tighter">Select Module</h3>
               <p className="text-slate-500 text-xl font-medium">Identify target scripts at maximum velocity.</p>
            </header>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {[
                { id: 'hira-basic', label: 'Hiragana Basic', color: 'blue' },
                { id: 'hira-all', label: 'Hiragana Master', color: 'emerald' },
                { id: 'kata-basic', label: 'Katakana Basic', color: 'rose' },
                { id: 'kata-all', label: 'Katakana Master', color: 'purple' },
              ].map((m) => (
                <button 
                  key={m.id}
                  onClick={() => startLevel(m.id as GameMode)}
                  className={`p-14 rounded-[3.5rem] glass-panel border-4 border-transparent hover:border-${m.color}-500/50 hover:bg-${m.color}-600/10 transition-all text-left group shadow-2xl`}
                >
                   <p className="text-[11px] font-black uppercase tracking-[0.4em] text-slate-500 group-hover:text-white mb-2">Arcade Level</p>
                   <h4 className="text-5xl font-black text-white">{m.label}</h4>
                </button>
              ))}
            </div>
          </div>
        ) : !isFinished ? (
          <div className="text-center space-y-16">
            <div className="relative inline-block">
               {combo >= 5 && <div className="absolute -top-16 left-1/2 -translate-x-1/2 bg-amber-500 text-black text-sm font-black px-10 py-3 rounded-full animate-bounce shadow-2xl">🔥 {combo} COMBO!</div>}
               <h3 className="text-[18rem] md:text-[24rem] font-black jp-font text-white leading-none drop-shadow-[0_0_60px_rgba(255,255,255,0.1)]">
                 {currentKana?.[0]}
               </h3>
            </div>
            <div className="relative max-w-md mx-auto">
              <input
                ref={inputRef}
                type="text"
                value={input}
                onChange={handleInput}
                autoFocus
                className={`w-full bg-white/[0.03] border-4 rounded-[4rem] px-16 py-12 text-7xl text-center focus:outline-none transition-all font-mono uppercase ${feedback === 'error' ? 'border-rose-500 text-rose-500 animate-shake' : feedback === 'success' ? 'border-emerald-500 text-emerald-500' : 'border-white/10 focus:border-emerald-500 text-white'}`}
                placeholder="..."
              />
              <p className="mt-8 text-[11px] text-slate-600 font-black uppercase tracking-[0.5em]">Identify Romaji Equivalent</p>
            </div>
          </div>
        ) : (
          <div className="text-center space-y-12 py-20 animate-slide-up">
            <div className="w-40 h-40 rounded-[3.5rem] bg-emerald-600 flex items-center justify-center mx-auto shadow-2xl shadow-emerald-600/30">
              <i className="fas fa-trophy text-7xl text-white"></i>
            </div>
            <div className="space-y-2">
              <h3 className="text-8xl font-black text-white uppercase tracking-tighter">Round Over</h3>
              <p className="text-slate-400 text-3xl font-medium">Round Yield: <span className="text-emerald-500 font-black">{score} XP</span></p>
            </div>
            <div className="flex gap-6 justify-center pt-8">
              <button onClick={() => setMode(null)} className="px-20 py-7 glass-panel text-white font-black rounded-[2rem] border border-white/5 hover:bg-white/10 transition-all uppercase tracking-widest text-lg">MODULES</button>
              <button onClick={() => startLevel(mode)} className="px-20 py-7 bg-emerald-600 text-white font-black rounded-[2rem] hover:scale-105 transition-all shadow-2xl uppercase tracking-widest text-lg">REPLAY</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default TypingGame;
