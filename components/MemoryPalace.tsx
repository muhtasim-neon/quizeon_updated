
import React, { useState, useEffect } from 'react';
import { VOCAB_DATA } from '../constants';

interface MemoryPalaceProps {
  onClose: () => void;
}

const ROOMS = [
  { id: 'kitchen', label: 'Kitchen (Daidokoro)', icon: 'fa-utensils', color: 'rose' },
  { id: 'bedroom', label: 'Bedroom (Shinshitsu)', icon: 'fa-bed', color: 'blue' },
  { id: 'study', label: 'Study Room (Shosai)', icon: 'fa-book-open', color: 'indigo' },
  { id: 'garden', label: 'Garden (Niwa)', icon: 'fa-leaf', color: 'emerald' }
];

const MemoryPalace: React.FC<MemoryPalaceProps> = ({ onClose }) => {
  const [stage, setStage] = useState<'selecting' | 'placing' | 'recall'>('selecting');
  const [activeRoom, setActiveRoom] = useState<any>(null);
  const [placedItems, setPlacedItems] = useState<Record<string, any>>({});
  const [recallIdx, setRecallIdx] = useState(0);
  const [userGuess, setUserGuess] = useState('');
  const [score, setScore] = useState(0);

  const startPlacing = (room: any) => {
    setActiveRoom(room);
    const pool = Object.values(VOCAB_DATA.minna).flat().sort(() => 0.5 - Math.random()).slice(0, 5);
    const items: Record<string, any> = {};
    pool.forEach((v, i) => items[`spot-${i}`] = v);
    setPlacedItems(items);
    setStage('placing');
  };

  const startRecall = () => {
    setStage('recall');
    setRecallIdx(0);
  };

  const handleGuess = () => {
    const correct = Object.values(placedItems)[recallIdx];
    if (userGuess.trim() === correct.ja || userGuess.trim() === correct.romaji) {
      setScore(s => s + 200);
      new Audio('https://assets.mixkit.co/sfx/preview/mixkit-correct-answer-tone-2870.mp3').play().catch(()=>{});
    } else {
      new Audio('https://assets.mixkit.co/sfx/preview/mixkit-wrong-answer-fail-notification-946.mp3').play().catch(()=>{});
    }
    
    if (recallIdx < 4) {
      setRecallIdx(i => i + 1);
      setUserGuess('');
    } else {
      alert(`Recall Complete! Score: ${score + (userGuess === correct.ja ? 200 : 0)}`);
      onClose();
    }
  };

  return (
    <div className="min-h-screen animate-slide-up flex flex-col p-8 md:p-12 bg-[#0b0e14]">
      <header className="flex justify-between items-center mb-12">
        <div className="flex items-center gap-6">
          <button onClick={onClose} className="w-14 h-14 glass-panel rounded-2xl flex items-center justify-center text-slate-500 hover:text-white transition-all shadow-xl">
            <i className="fas fa-times"></i>
          </button>
          <div>
            <h2 className="text-3xl font-black uppercase text-white tracking-tighter italic">Memory Palace</h2>
            <p className="text-[10px] font-black text-rose-500 uppercase tracking-[0.5em] mt-1">Spatial Association</p>
          </div>
        </div>
      </header>

      <div className="flex-1 flex flex-col items-center justify-center max-w-5xl mx-auto w-full">
        {stage === 'selecting' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 w-full">
            {ROOMS.map(r => (
              <button 
                key={r.id} 
                onClick={() => startPlacing(r)}
                className={`p-12 rounded-[3.5rem] glass-panel border-4 border-transparent hover:border-${r.color}-500/50 hover:bg-${r.color}-600/10 transition-all text-left flex items-center gap-8 group`}
              >
                <div className={`w-24 h-24 rounded-3xl bg-${r.color}-600/20 flex items-center justify-center text-${r.color}-500 text-4xl shadow-xl group-hover:scale-110 transition-all`}>
                  <i className={`fas ${r.icon}`}></i>
                </div>
                <div>
                  <h4 className="text-4xl font-black text-white">{r.label}</h4>
                  <p className="text-slate-500 uppercase font-black text-xs tracking-widest mt-2">Enter Virtual Space</p>
                </div>
              </button>
            ))}
          </div>
        )}

        {stage === 'placing' && (
          <div className="text-center space-y-12 animate-slide-up w-full">
             <h3 className="text-5xl font-black text-white">Associate these in the {activeRoom.label}</h3>
             <div className="flex flex-wrap justify-center gap-6">
               {Object.values(placedItems).map((item, i) => (
                 <div key={i} className="glass-panel p-8 rounded-3xl border-white/5 animate-slide-up" style={{animationDelay: `${i*0.1}s`}}>
                    <p className="text-4xl font-black jp-font mb-2">{item.ja}</p>
                    <p className="text-blue-500 font-bold uppercase tracking-widest text-xs">{item.romaji}</p>
                    <p className="text-slate-500 mt-2">{item.en}</p>
                 </div>
               ))}
             </div>
             <button onClick={startRecall} className="px-20 py-7 bg-rose-600 text-white font-black rounded-3xl hover:scale-105 transition-all shadow-2xl shadow-rose-600/30 uppercase tracking-widest text-lg">I HAVE COMMITTED THEM</button>
          </div>
        )}

        {stage === 'recall' && (
          <div className="text-center space-y-12 animate-slide-up w-full max-w-xl">
             <div className="w-40 h-40 rounded-[3rem] bg-rose-600/10 border-4 border-rose-500/20 flex items-center justify-center text-rose-500 mx-auto shadow-2xl mb-12">
               <i className={`fas ${activeRoom.icon} text-6xl`}></i>
            </div>
             <h3 className="text-4xl font-black text-white uppercase tracking-tighter">Spot #{recallIdx + 1} Recall</h3>
             <p className="text-slate-400 text-xl font-medium italic mb-10">"What did you place at this corner of the {activeRoom.id}?"</p>
             <input 
               type="text" 
               value={userGuess}
               onChange={(e) => setUserGuess(e.target.value)}
               placeholder="Japanese or Romaji..."
               className="w-full bg-[#141a23] border-4 border-white/5 rounded-3xl px-8 py-6 text-2xl text-center text-white focus:outline-none focus:border-rose-500 transition-all font-bold"
               autoFocus
               onKeyDown={(e) => e.key === 'Enter' && handleGuess()}
             />
             <div className="pt-8">
               <button onClick={handleGuess} className="px-16 py-5 bg-white text-slate-900 font-black rounded-2xl hover:scale-105 transition-all uppercase tracking-widest">VERIFY RECALL</button>
             </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default MemoryPalace;
