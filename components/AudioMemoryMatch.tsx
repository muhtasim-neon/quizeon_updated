
import React, { useState, useEffect } from 'react';
import { VOCAB_DATA } from '../constants';

// Added onXP to AudioMemoryMatchProps to fix TypeScript error in App.tsx
interface AudioMemoryMatchProps {
  onClose: () => void;
  onXP: (x: number) => void;
}

const AudioMemoryMatch: React.FC<AudioMemoryMatchProps> = ({ onClose, onXP }) => {
  const [cards, setCards] = useState<any[]>([]);
  const [flipped, setFlipped] = useState<number[]>([]);
  const [matched, setMatched] = useState<number[]>([]);
  const [score, setScore] = useState(0);
  const [moves, setMoves] = useState(0);

  const initGame = () => {
    const pool = Object.values(VOCAB_DATA.minna).flat().sort(() => 0.5 - Math.random()).slice(0, 6);
    const audioCards = pool.map(item => ({ ...item, type: 'audio' }));
    const meaningCards = pool.map(item => ({ ...item, type: 'meaning' }));
    const shuffled = [...audioCards, ...meaningCards].sort(() => 0.5 - Math.random());
    setCards(shuffled);
    setFlipped([]);
    setMatched([]);
    setMoves(0);
  };

  useEffect(() => { initGame(); }, []);

  const speak = (text: string) => {
    const u = new SpeechSynthesisUtterance(text);
    u.lang = 'ja-JP';
    u.rate = 0.8;
    window.speechSynthesis.speak(u);
  };

  const handleCardClick = (idx: number) => {
    if (flipped.includes(idx) || matched.includes(idx) || flipped.length === 2) return;

    if (cards[idx].type === 'audio') speak(cards[idx].ja);

    const newFlipped = [...flipped, idx];
    setFlipped(newFlipped);

    if (newFlipped.length === 2) {
      setMoves(m => m + 1);
      const [first, second] = newFlipped;
      if (cards[first].ja === cards[second].ja) {
        setMatched(prev => [...prev, first, second]);
        setFlipped([]);
        setScore(s => s + 100);
        onXP(100); // commit points
        new Audio('https://assets.mixkit.co/sfx/preview/mixkit-correct-answer-tone-2870.mp3').play().catch(()=>{});
      } else {
        setTimeout(() => setFlipped([]), 1200);
      }
    }
  };

  return (
    <div className="min-h-screen animate-slide-up flex flex-col p-8 md:p-12 relative overflow-hidden bg-[#0b0e14]">
      <header className="flex justify-between items-center mb-16 relative z-10">
        <div className="flex items-center gap-6">
          <button onClick={onClose} className="w-14 h-14 glass-panel rounded-2xl flex items-center justify-center text-slate-500 hover:text-white transition-all shadow-xl">
            <i className="fas fa-arrow-left"></i>
          </button>
          <div>
            <h2 className="text-4xl font-black uppercase text-white tracking-tighter italic">Audio Memory</h2>
            <p className="text-[10px] font-black text-rose-500 uppercase tracking-[0.5em] mt-1">Sonic Matchmaking</p>
          </div>
        </div>
        <div className="flex gap-12">
          <div className="text-right">
             <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">XP</p>
             <p className="text-5xl font-black font-mono text-blue-500">{score}</p>
          </div>
          <div className="text-right">
             <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">Moves</p>
             <p className="text-5xl font-black font-mono text-white">{moves}</p>
          </div>
        </div>
      </header>

      <div className="flex-1 flex flex-col items-center justify-center max-w-5xl mx-auto w-full relative z-10">
        <div className="grid grid-cols-3 md:grid-cols-4 gap-6 w-full">
           {cards.map((card, i) => {
             const isFlipped = flipped.includes(i) || matched.includes(i);
             return (
               <button 
                 key={i} 
                 onClick={() => handleCardClick(i)}
                 className={`aspect-square rounded-[2rem] text-center flex flex-col items-center justify-center transition-all duration-500 preserve-3d relative ${isFlipped ? 'rotate-y-180' : ''}`}
               >
                 <div className="absolute inset-0 backface-hidden glass-panel border-white/5 rounded-[2rem] flex items-center justify-center text-slate-800 text-5xl">
                    <i className="fas fa-music opacity-10"></i>
                 </div>
                 <div className={`absolute inset-0 backface-hidden rotate-y-180 glass-panel border-blue-500/30 rounded-[2rem] flex flex-col items-center justify-center p-4 bg-blue-600/5 ${matched.includes(i) ? 'opacity-40 grayscale-[50%]' : ''}`}>
                    {card.type === 'audio' ? (
                       <i className="fas fa-volume-high text-4xl text-blue-500 animate-pulse"></i>
                    ) : (
                       <>
                         <p className="text-xl font-black text-white leading-tight mb-2">{card.en}</p>
                         <p className="text-xs font-bold text-blue-400">{card.bn}</p>
                       </>
                    )}
                 </div>
               </button>
             );
           })}
        </div>

        {matched.length === cards.length && cards.length > 0 && (
           <div className="text-center mt-16 animate-slide-up">
              <h3 className="text-5xl font-black text-white mb-8 uppercase tracking-tighter italic">Puzzle Solved!</h3>
              <button onClick={initGame} className="px-16 py-6 bg-blue-600 text-white font-black rounded-3xl hover:scale-105 transition-all text-lg shadow-2xl shadow-blue-600/30 uppercase tracking-widest">PLAY AGAIN</button>
           </div>
        )}
      </div>
    </div>
  );
};

export default AudioMemoryMatch;
