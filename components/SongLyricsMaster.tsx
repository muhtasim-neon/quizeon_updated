
import React, { useState, useEffect } from 'react';
import { generateSongChallenge } from '../services/geminiService';

interface SongLyricsMasterProps {
  onClose: () => void;
}

const SongLyricsMaster: React.FC<SongLyricsMasterProps> = ({ onClose }) => {
  const [song, setSong] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [feedback, setFeedback] = useState<boolean | null>(null);

  const fetchSong = async () => {
    setLoading(true);
    const data = await generateSongChallenge();
    setSong(data);
    setLoading(false);
    setCurrentIdx(0);
    setFeedback(null);
  };

  useEffect(() => { fetchSong(); }, []);

  const handleSelect = (opt: string) => {
    if (feedback !== null) return;
    const isCorrect = opt === song.missingWords[currentIdx];
    setFeedback(isCorrect);
    if (isCorrect) {
      setScore(s => s + 400);
      new Audio('https://assets.mixkit.co/sfx/preview/mixkit-correct-answer-tone-2870.mp3').play().catch(()=>{});
    } else {
      new Audio('https://assets.mixkit.co/sfx/preview/mixkit-wrong-answer-fail-notification-946.mp3').play().catch(()=>{});
    }

    setTimeout(() => {
      if (currentIdx < song.lines.length - 1) {
        setCurrentIdx(i => i + 1);
        setFeedback(null);
      } else {
        alert("Encore! You've mastered the track.");
        onClose();
      }
    }, 1500);
  };

  return (
    <div className="min-h-screen animate-slide-up flex flex-col p-8 md:p-12 bg-[#0b0e14]">
      <header className="flex justify-between items-center mb-16 relative z-10">
        <div className="flex items-center gap-6">
          <button onClick={onClose} className="w-14 h-14 glass-panel rounded-2xl flex items-center justify-center text-slate-500 hover:text-white transition-all shadow-xl">
            <i className="fas fa-times"></i>
          </button>
          <div>
            <h2 className="text-3xl font-black uppercase text-white tracking-tighter italic">Lyrics Master</h2>
            <p className="text-[10px] font-black text-rose-500 uppercase tracking-[0.5em] mt-1">J-Pop Linguistics</p>
          </div>
        </div>
        <div className="text-right">
           <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">Fanbase Score</p>
           <p className="text-5xl font-black font-mono text-rose-500">{score}</p>
        </div>
      </header>

      <div className="flex-1 flex flex-col items-center justify-center max-w-5xl mx-auto w-full relative z-10">
        {loading ? (
          <div className="text-center space-y-12">
            <div className="w-32 h-32 border-[12px] border-rose-500/10 border-t-rose-500 rounded-full animate-spin mx-auto shadow-2xl"></div>
            <p className="text-slate-500 font-black uppercase tracking-widest animate-pulse">Scanning J-Pop Charts...</p>
          </div>
        ) : (
          <div className="w-full space-y-12 animate-slide-up">
            <div className="text-center">
               <h3 className="text-5xl font-black text-white uppercase tracking-tighter italic mb-4">Track: {song.title}</h3>
               <div className="inline-block px-10 py-3 rounded-full bg-rose-600/10 border-2 border-rose-500/30 text-rose-500 font-black uppercase tracking-widest animate-pulse">Karaoke Mode Live</div>
            </div>

            <div className="glass-panel p-20 rounded-[5rem] border-white/5 relative overflow-hidden bg-white/[0.01] shadow-2xl">
               <div className="absolute inset-0 washi-grid opacity-10" />
               <div className="space-y-12 relative z-10 text-center">
                  {song.lines.map((line: string, i: number) => (
                    <div key={i} className={`transition-all duration-700 ${i === currentIdx ? 'scale-125 opacity-100' : i < currentIdx ? 'opacity-30 blur-sm' : 'opacity-10 blur-md'}`}>
                       <p className="text-6xl font-black jp-font text-white tracking-tighter leading-none mb-4">
                         {line.split('[MASK]')[0]}
                         <span className="text-rose-500 underline underline-offset-8 px-4 font-mono">{i === currentIdx ? '????' : song.missingWords[i]}</span>
                         {line.split('[MASK]')[1]}
                       </p>
                       {i === currentIdx && <p className="text-xl text-slate-500 font-medium italic mt-6">"{song.translations[i]}"</p>}
                    </div>
                  ))}
               </div>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-6 max-w-4xl mx-auto">
               {song.options[currentIdx].map((opt: string, i: number) => (
                 <button
                   key={i}
                   onClick={() => handleSelect(opt)}
                   className={`
                    p-10 rounded-[3rem] glass-panel border-4 text-3xl font-black transition-all text-center
                    ${feedback !== null 
                      ? opt === song.missingWords[currentIdx] 
                        ? 'border-emerald-500 bg-emerald-500/10 text-emerald-500' 
                        : 'border-white/5 opacity-20'
                      : 'border-white/5 bg-white/[0.03] hover:border-rose-500/40 hover:bg-white/[0.06] text-slate-300 hover:text-white'}
                   `}
                 >
                   {opt}
                 </button>
               ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default SongLyricsMaster;
