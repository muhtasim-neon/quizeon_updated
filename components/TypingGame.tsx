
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
      // Correct Match
      const comboBonus = Math.floor(combo / 5) * 5;
      setScore(s => s + 10 + comboBonus);
      setCombo(c => c + 1);
      setInput('');
      setFeedback('success');
      new Audio('https://assets.mixkit.co/sfx/preview/mixkit-correct-answer-tone-2870.mp3').play().catch(() => {});
      setTimeout(() => {
        setFeedback(null);
        setCurrentKana(pool[Math.floor(Math.random() * pool.length)]);
      }, 150);
    } else if (val.length >= currentKana[1].length + 1 && val !== currentKana[1]) {
      // Hard failure on over-length error
      triggerError();
    }
  };

  const triggerError = () => {
    setFeedback('error');
    setCombo(0);
    setLives(l => l - 1);
    setInput('');
    new Audio('https://assets.mixkit.co/sfx/preview/mixkit-wrong-answer-fail-notification-946.mp3').play().catch(() => {});
    if (lives <= 1) {
      setIsFinished(true);
      if (timerRef.current) clearInterval(timerRef.current);
    } else {
      setTimeout(() => setFeedback(null), 500);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') triggerError(); // Force check on enter
  };

  return (
    <div className="min-h-screen animate-slide-up flex flex-col p-6 md:p-12 relative overflow-hidden bg-[#0a0d14]">
      {/* Background Ambience */}
      <div className={`absolute inset-0 transition-colors duration-1000 ${feedback === 'success' ? 'bg-emerald-600/5' : feedback === 'error' ? 'bg-rose-600/5' : 'bg-transparent'}`} />

      <header className="flex flex-col md:flex-row justify-between items-center mb-10 md:mb-20 relative z-10 gap-6">
        <div className="flex items-center gap-6 w-full md:w-auto">
           <button onClick={onClose} className="w-14 h-14 glass-panel rounded-2xl flex items-center justify-center text-slate-500 hover:text-white transition-all shadow-xl active:scale-90"><i className="fas fa-arrow-left"></i></button>
           <div>
             <h2 className="text-3xl md:text-4xl font-black uppercase text-white tracking-tighter">KANA SPEED</h2>
             <p className="text-[10px] font-black text-emerald-500 uppercase tracking-[0.5em] mt-1">Arcade Overdrive Session</p>
           </div>
        </div>

        {mode && (
          <div className="flex justify-between md:justify-end gap-8 md:gap-12 w-full md:w-auto px-4">
            <div className="text-center md:text-right">
               <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest mb-1">XP Yield</p>
               <p className="text-4xl md:text-5xl font-black font-mono text-emerald-500 drop-shadow-lg">{score}</p>
            </div>
            <div className="text-center md:text-right">
               <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest mb-1">Clock</p>
               <p className={`text-4xl md:text-5xl font-black font-mono transition-colors ${timeLeft < 10 ? 'text-rose-500 animate-pulse' : 'text-white'}`}>{timeLeft}s</p>
            </div>
            <div className="text-center md:text-right">
               <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest mb-2">Vitality</p>
               <div className="flex gap-2 justify-center md:justify-end">
                  {[...Array(3)].map((_, i) => (
                    <i key={i} className={`fas fa-heart text-xl md:text-2xl transition-all duration-500 ${i < lives ? 'text-rose-500 drop-shadow-[0_0_10px_rgba(244,63,94,0.4)]' : 'text-slate-800'}`}></i>
                  ))}
               </div>
            </div>
          </div>
        )}
      </header>

      <div className="flex-1 max-w-6xl mx-auto w-full flex flex-col justify-center relative z-10">
        {!mode ? (
          <div className="space-y-12 text-center animate-slide-up">
            <header className="space-y-3">
               <h3 className="text-6xl md:text-8xl font-black text-white uppercase tracking-tighter">Select Module</h3>
               <p className="text-slate-500 text-lg md:text-xl font-medium italic opacity-70">Identify target scripts at maximum velocity.</p>
            </header>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 md:gap-8 max-w-4xl mx-auto">
              {[
                { id: 'hira-basic', label: 'Hiragana 01', desc: 'Basic Set', color: 'blue' },
                { id: 'hira-all', label: 'Hiragana Elite', desc: 'Full Mastery', color: 'emerald' },
                { id: 'kata-basic', label: 'Katakana 01', desc: 'Basic Set', color: 'rose' },
                { id: 'kata-all', label: 'Katakana Elite', desc: 'Full Mastery', color: 'purple' },
              ].map((m) => (
                <button 
                  key={m.id}
                  onClick={() => startLevel(m.id as GameMode)}
                  className={`p-10 md:p-14 rounded-[3.5rem] glass-panel border-4 border-transparent hover:border-${m.color}-500/50 hover:bg-${m.color}-600/10 transition-all text-left group shadow-2xl active:scale-95`}
                >
                   <p className="text-[11px] font-black uppercase tracking-[0.4em] text-slate-500 group-hover:text-white mb-2">{m.desc}</p>
                   <h4 className="text-4xl md:text-6xl font-black text-white">{m.label}</h4>
                </button>
              ))}
            </div>
          </div>
        ) : !isFinished ? (
          <div className="text-center space-y-12 md:space-y-24">
            <div className="relative inline-block">
               {combo >= 5 && <div className="absolute -top-20 md:-top-24 left-1/2 -translate-x-1/2 bg-amber-500 text-black text-xs md:text-sm font-black px-8 py-3 rounded-full animate-bounce shadow-2xl border-2 border-black/10">🔥 {combo} HIT COMBO!</div>}
               <h3 className="text-[12rem] sm:text-[18rem] md:text-[24rem] font-black jp-font text-white leading-none drop-shadow-[0_0_60px_rgba(255,255,255,0.15)] transition-all duration-500 select-none">
                 {currentKana?.[0]}
               </h3>
            </div>
            <div className="relative max-w-lg mx-auto px-4">
              <input
                ref={inputRef}
                type="text"
                value={input}
                onChange={handleInput}
                onKeyDown={handleKeyDown}
                autoFocus
                className={`w-full bg-white/[0.03] border-4 rounded-[4rem] px-12 py-10 md:py-14 text-6xl md:text-8xl text-center focus:outline-none transition-all font-mono uppercase tracking-widest ${feedback === 'error' ? 'border-rose-500 text-rose-500 animate-shake' : feedback === 'success' ? 'border-emerald-500 text-emerald-500' : 'border-white/10 focus:border-emerald-500 text-white'}`}
                placeholder="..."
              />
              <p className="mt-8 text-[11px] md:text-xs text-slate-600 font-black uppercase tracking-[0.5em] opacity-50">Keyboard Recognition Enabled</p>
            </div>
          </div>
        ) : (
          <div className="text-center space-y-12 py-10 md:py-20 animate-slide-up px-4">
            <div className="w-32 h-32 md:w-48 md:h-48 rounded-[3.5rem] md:rounded-[5rem] bg-emerald-600/10 border-4 border-emerald-500/20 flex items-center justify-center mx-auto shadow-2xl text-emerald-500">
              <i className="fas fa-trophy text-6xl md:text-8xl"></i>
            </div>
            <div className="space-y-4">
              <h3 className="text-6xl md:text-9xl font-black text-white uppercase tracking-tighter">Round Yield</h3>
              <p className="text-slate-400 text-2xl md:text-4xl font-black uppercase tracking-widest"><span className="text-emerald-500 font-mono">{score}</span> XP Harvested</p>
            </div>
            <div className="flex flex-col sm:flex-row gap-6 justify-center pt-8 max-w-2xl mx-auto">
              <button onClick={() => setMode(null)} className="flex-1 py-6 md:py-8 glass-panel text-white font-black rounded-3xl border border-white/5 hover:bg-white/10 transition-all uppercase tracking-widest text-base md:text-lg">EXIT ARENA</button>
              <button onClick={() => startLevel(mode)} className="flex-1 py-6 md:py-8 bg-emerald-600 text-white font-black rounded-3xl hover:scale-105 active:scale-95 transition-all shadow-2xl shadow-emerald-600/30 uppercase tracking-widest text-base md:text-lg">RE-JOIN QUEUE</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default TypingGame;
