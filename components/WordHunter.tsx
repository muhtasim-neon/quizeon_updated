
import React, { useState, useEffect } from 'react';
import { HIRAGANA_BASIC, VOCAB_DATA } from '../constants';

// Added onXP to WordHunterProps to fix TypeScript error in App.tsx
interface WordHunterProps {
  onClose: () => void;
  onXP: (x: number) => void;
}

const WordHunter: React.FC<WordHunterProps> = ({ onClose, onXP }) => {
  const [grid, setGrid] = useState<string[][]>([]);
  const [targetWord, setTargetWord] = useState({ ja: 'わたし', en: 'I / Me' });
  const [selected, setSelected] = useState<{r: number, c: number}[]>([]);
  const [score, setScore] = useState(0);
  const [timer, setTimer] = useState(30);

  const generateGrid = () => {
    const size = 6;
    const vocabPool = Object.values(VOCAB_DATA.minna).flat();
    const newTarget = vocabPool[Math.floor(Math.random() * vocabPool.length)];
    const jaWord = newTarget.ja.length > 6 ? 'わたし' : newTarget.ja;
    setTargetWord({ ja: jaWord, en: newTarget.en });

    let newGrid = Array(size).fill(null).map(() => 
      Array(size).fill(null).map(() => HIRAGANA_BASIC[Math.floor(Math.random() * HIRAGANA_BASIC.length)][0])
    );

    // Simple horizontal hide
    const r = Math.floor(Math.random() * size);
    const cStart = Math.floor(Math.random() * (size - jaWord.length + 1));
    for (let i = 0; i < jaWord.length; i++) {
      newGrid[r][cStart + i] = jaWord[i];
    }
    setGrid(newGrid);
    setSelected([]);
  };

  useEffect(() => {
    generateGrid();
    const interval = setInterval(() => setTimer(t => t > 0 ? t - 1 : 0), 1000);
    return () => clearInterval(interval);
  }, []);

  const handleTileClick = (r: number, c: number) => {
    if (timer === 0) return;
    const isAlreadySelected = selected.some(s => s.r === r && s.c === c);
    if (isAlreadySelected) return;

    const newSelected = [...selected, { r, c }];
    const currentStr = newSelected.map(s => grid[s.r][s.c]).join('');

    if (targetWord.ja.startsWith(currentStr)) {
      setSelected(newSelected);
      if (currentStr === targetWord.ja) {
        setScore(s => s + 100);
        onXP(100); // Call onXP for total update
        new Audio('https://assets.mixkit.co/sfx/preview/mixkit-correct-answer-tone-2870.mp3').play().catch(()=>{});
        setTimeout(generateGrid, 500);
      }
    } else {
      setSelected([]);
    }
  };

  return (
    <div className="min-h-screen animate-slide-up flex flex-col p-8 md:p-12 relative overflow-hidden">
      <header className="flex justify-between items-center mb-12 relative z-10">
        <button onClick={onClose} className="w-14 h-14 glass-panel rounded-2xl flex items-center justify-center text-slate-500 hover:text-white transition-all"><i className="fas fa-times text-xl"></i></button>
        <div className="flex gap-10">
          <div className="text-right">
             <p className="text-[10px] font-black text-emerald-500 uppercase tracking-widest mb-1">XP Points</p>
             <p className="text-4xl font-black font-mono text-white">{score}</p>
          </div>
          <div className="text-right">
             <p className="text-[10px] font-black text-rose-500 uppercase tracking-widest mb-1">Time</p>
             <p className="text-4xl font-black font-mono text-white">{timer}s</p>
          </div>
        </div>
      </header>

      <div className="flex-1 flex flex-col items-center justify-center gap-12 relative z-10">
        <div className="text-center space-y-4">
           <h3 className="text-5xl font-black text-white">{targetWord.en}</h3>
           <p className="text-slate-500 uppercase font-black tracking-[0.4em] text-xs italic">IDENTIFY JAPANESE TARGET</p>
        </div>

        <div className="grid grid-cols-6 gap-3 p-4 glass-panel rounded-[2.5rem] bg-white/[0.02] border-white/5 shadow-2xl">
          {grid.map((row, rIdx) => row.map((char, cIdx) => {
            const isSelected = selected.some(s => s.r === rIdx && s.c === cIdx);
            return (
              <button 
                key={`${rIdx}-${cIdx}`}
                onClick={() => handleTileClick(rIdx, cIdx)}
                className={`w-14 h-14 md:w-20 md:h-20 rounded-2xl text-3xl jp-font font-black transition-all ${isSelected ? 'bg-emerald-600 text-white shadow-xl shadow-emerald-600/30 border-2 border-emerald-400' : 'bg-white/5 text-slate-500 hover:bg-white/10 hover:text-white border-2 border-transparent'}`}
              >
                {char}
              </button>
            );
          }))}
        </div>

        {timer === 0 && (
          <div className="text-center animate-slide-up">
            <h4 className="text-3xl font-black text-rose-500 mb-6 uppercase tracking-tighter">Time Out</h4>
            <button onClick={() => { setScore(0); setTimer(30); generateGrid(); }} className="px-12 py-5 bg-white text-slate-900 font-black rounded-2xl hover:scale-105 transition-all">TRY AGAIN</button>
          </div>
        )}
      </div>
    </div>
  );
};

export default WordHunter;
