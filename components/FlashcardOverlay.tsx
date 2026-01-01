
import React, { useState, useEffect } from 'react';

interface FlashcardOverlayProps {
  items: any[];
  onClose: () => void;
  onSave: (item: any) => void;
}

const FlashcardOverlay: React.FC<FlashcardOverlayProps> = ({ items, onClose, onSave }) => {
  const [idx, setIdx] = useState(0);
  const [flipped, setFlipped] = useState(false);

  const item = items[idx];
  const isKanji = !!item.kanji;
  const displayText = isKanji ? item.kanji : item.ja;

  const getFontSize = (text: string) => {
    if (text.length <= 2) return 'text-[12rem] md:text-[18rem]';
    if (text.length <= 5) return 'text-[8rem] md:text-[12rem]';
    return 'text-[6rem] md:text-[9rem]';
  };

  const speak = (text: string) => {
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'ja-JP';
    window.speechSynthesis.speak(utterance);
  };

  const next = () => {
    setFlipped(false);
    setIdx(prev => (prev + 1) % items.length);
  };

  const prev = () => {
    setFlipped(false);
    setIdx(prev => (prev - 1 + items.length) % items.length);
  };

  useEffect(() => {
    const handleKeys = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') next();
      if (e.key === 'ArrowLeft') prev();
      if (e.key === ' ') { e.preventDefault(); setFlipped(!flipped); }
      if (e.key === 'Enter') speak(displayText);
      if (e.key === 'Shift') onSave(item);
    };
    window.addEventListener('keydown', handleKeys);
    return () => window.removeEventListener('keydown', handleKeys);
  }, [idx, flipped, item, displayText]);

  return (
    <div className="min-h-screen animate-slide-up flex flex-col p-8 md:p-12 relative overflow-hidden">
      <header className="flex justify-between items-center mb-16 relative z-10">
        <div className="flex items-center gap-6">
           <button onClick={onClose} className="w-14 h-14 glass-panel rounded-2xl flex items-center justify-center text-slate-500 hover:text-white transition-all shadow-xl"><i className="fas fa-arrow-left"></i></button>
           <div>
             <h2 className="text-4xl font-black uppercase text-white tracking-tighter">SRS Flashcards</h2>
             <p className="text-[10px] font-black text-orange-500 uppercase tracking-[0.5em] mt-1">Review Session</p>
           </div>
        </div>
        <div className="bg-white/5 px-12 py-5 rounded-[2rem] text-white font-mono text-3xl font-black tracking-widest border border-white/5 shadow-2xl">
           {idx + 1} <span className="mx-4 opacity-20">/</span> {items.length}
        </div>
      </header>

      <div className="flex-1 flex flex-col items-center justify-center relative z-10">
        <div 
          onClick={() => setFlipped(!flipped)}
          className={`w-full max-w-5xl h-[550px] relative cursor-pointer preserve-3d duration-[800ms] transition-all ${flipped ? 'rotate-y-180' : ''}`}
          style={{ perspective: '2500px' }}
        >
          <div className="absolute inset-0 backface-hidden glass-panel rounded-[5rem] p-12 flex flex-col items-center justify-center border-white/5 hover:border-orange-500/20 transition-all bg-white/[0.01] shadow-2xl">
            <h3 className={`${getFontSize(displayText)} font-black jp-font text-white text-center px-10 drop-shadow-[0_0_50px_rgba(255,255,255,0.1)] leading-none`}>
              {displayText}
            </h3>
            <div className="absolute bottom-12 text-slate-600 uppercase tracking-[0.5em] font-black text-xs flex items-center gap-4">
              <i className="fas fa-sync-alt animate-spin-slow"></i> REVEAL ANSWER
            </div>
          </div>

          <div className="absolute inset-0 backface-hidden glass-panel rounded-[5rem] p-12 flex flex-col items-center justify-center border-orange-500/40 rotate-y-180 bg-[#161b22] overflow-hidden shadow-2xl shadow-orange-500/10">
            <div className="absolute inset-0 bg-orange-600/5 pointer-events-none" />
            <h4 className="text-7xl md:text-8xl font-black text-orange-500 mb-6 tracking-tighter drop-shadow-lg text-center px-6">
              {isKanji ? item.romaji : item.en}
            </h4>
            {!isKanji && <p className="text-3xl md:text-4xl text-slate-400 mb-10 font-mono font-bold tracking-widest uppercase">{item.romaji}</p>}
            <p className="text-5xl md:text-6xl font-black text-slate-100 mb-16 text-center">{item.bn}</p>
            <div className="flex gap-10 relative z-10">
               <button onClick={(e) => { e.stopPropagation(); onSave(item); }} className="w-20 h-20 rounded-[2rem] bg-white/5 flex items-center justify-center text-amber-500 border border-white/10 hover:bg-amber-500 hover:text-black transition-all shadow-2xl" title="Save Mistake (Shift)">
                 <i className="fas fa-bookmark text-2xl"></i>
               </button>
               <button onClick={(e) => { e.stopPropagation(); speak(displayText); }} className="w-20 h-20 rounded-[2rem] bg-white/5 flex items-center justify-center text-blue-500 border border-white/10 hover:bg-blue-500 hover:text-white transition-all shadow-2xl" title="Speak (Enter)">
                 <i className="fas fa-volume-up text-2xl"></i>
               </button>
            </div>
          </div>
        </div>

        <div className="flex gap-16 mt-20">
          <button onClick={prev} className="w-24 h-24 rounded-[2.5rem] glass-panel text-slate-600 border border-white/5 hover:text-white transition-all text-3xl flex items-center justify-center group shadow-2xl hover:scale-110 transition-all"><i className="fas fa-chevron-left group-hover:-translate-x-2 transition-transform"></i></button>
          <button onClick={next} className="w-24 h-24 rounded-[2.5rem] bg-orange-600 text-white hover:scale-110 transition-all text-3xl flex items-center justify-center shadow-2xl shadow-orange-600/40 group border border-orange-400/20"><i className="fas fa-chevron-right group-hover:translate-x-2 transition-transform"></i></button>
        </div>
      </div>
    </div>
  );
};

export default FlashcardOverlay;
