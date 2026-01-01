
import React, { useRef, useState, useEffect } from 'react';
import { KANJI_DATA } from '../constants';
import { evaluateHandwriting } from '../services/geminiService';

// Added onXP to KanjiStrokeProProps to fix TypeScript error in App.tsx
interface KanjiStrokeProProps {
  onClose: () => void;
  onXP: (x: number) => void;
}

const KanjiStrokePro: React.FC<KanjiStrokeProProps> = ({ onClose, onXP }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [strokes, setStrokes] = useState(0);
  const [evaluating, setEvaluating] = useState(false);
  const [feedback, setFeedback] = useState<any>(null);
  const [score, setScore] = useState(0);

  const target = KANJI_DATA[currentIdx];

  useEffect(() => {
    const canvas = canvasRef.current;
    if (canvas) {
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.strokeStyle = '#8b5cf6';
        ctx.lineWidth = 14;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
      }
    }
  }, []);

  const startDrawing = () => {
    setIsDrawing(true);
    setStrokes(s => s + 1);
  };

  const draw = (e: any) => {
    if (!isDrawing) return;
    const canvas = canvasRef.current!;
    const rect = canvas.getBoundingClientRect();
    const ctx = canvas.getContext('2d')!;
    const x = (e.clientX || e.touches[0].clientX) - rect.left;
    const y = (e.clientY || e.touches[0].clientY) - rect.top;
    ctx.lineTo(x, y);
    ctx.stroke();
  };

  const stopDrawing = () => {
    setIsDrawing(false);
    canvasRef.current?.getContext('2d')?.beginPath();
  };

  const clear = () => {
    const ctx = canvasRef.current?.getContext('2d');
    ctx?.clearRect(0, 0, 800, 600);
    setStrokes(0);
    setFeedback(null);
  };

  const verify = async () => {
    setEvaluating(true);
    const dataUrl = canvasRef.current?.toDataURL();
    if (dataUrl) {
      const result = await evaluateHandwriting(dataUrl, target.kanji);
      setFeedback(result);
      if (result && result.score > 7) {
        setScore(s => s + 200);
        onXP(200); // Commit points
        new Audio('https://assets.mixkit.co/sfx/preview/mixkit-correct-answer-tone-2870.mp3').play().catch(()=>{});
      }
    }
    setEvaluating(false);
  };

  return (
    <div className="min-h-screen animate-slide-up flex flex-col p-8 md:p-12 relative overflow-hidden bg-[#0b0e14]">
      <header className="flex justify-between items-center mb-12 relative z-10">
        <div className="flex items-center gap-6">
          <button onClick={onClose} className="w-14 h-14 glass-panel rounded-2xl flex items-center justify-center text-slate-500 hover:text-white transition-all shadow-xl">
            <i className="fas fa-times"></i>
          </button>
          <div>
            <h2 className="text-3xl font-black uppercase text-white tracking-tighter italic">Stroke Order PRO</h2>
            <p className="text-[10px] font-black text-purple-500 uppercase tracking-[0.5em] mt-1">Calligraphy Master</p>
          </div>
        </div>
        <div className="text-right">
           <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">Honor Points</p>
           <p className="text-5xl font-black font-mono text-purple-500">{score}</p>
        </div>
      </header>

      <div className="flex-1 flex flex-col lg:flex-row gap-12 max-w-6xl mx-auto w-full relative z-10">
        <div className="lg:w-1/3 glass-panel p-12 rounded-[4rem] text-center flex flex-col justify-center border-white/5 shadow-2xl relative overflow-hidden">
           <div className="absolute top-0 right-0 p-8 opacity-5">
              <i className="fas fa-feather-pointed text-9xl text-purple-500"></i>
           </div>
           <span className="text-[11px] font-black text-slate-500 uppercase tracking-[0.4em] mb-4">Target Character</span>
           <h3 className="text-[10rem] font-black jp-font text-white leading-none mb-10 drop-shadow-2xl">{target.kanji}</h3>
           <div className="space-y-2 mb-10">
              <p className="text-4xl font-black text-white">{target.romaji}</p>
              <p className="text-xl text-slate-400 font-bold">{target.bn}</p>
           </div>
           <div className="flex justify-center gap-8">
              <div className="text-center">
                 <p className="text-[10px] font-black text-slate-600 uppercase tracking-widest">Strokes</p>
                 <p className="text-3xl font-black text-purple-500">{strokes}</p>
              </div>
              <div className="w-px bg-white/10" />
              <div className="text-center">
                 <p className="text-[10px] font-black text-slate-600 uppercase tracking-widest">Type</p>
                 <p className="text-lg font-black text-slate-300 uppercase">{target.type}</p>
              </div>
           </div>
        </div>

        <div className="flex-1 relative group">
           <div className="absolute -inset-2 bg-purple-500/20 blur-3xl opacity-0 group-hover:opacity-100 transition-opacity duration-1000" />
           <div className="relative glass-panel rounded-[4rem] p-1 bg-[#10141b] overflow-hidden washi-grid shadow-2xl">
              <canvas 
                ref={canvasRef} width={800} height={600} 
                className="w-full h-[600px] cursor-crosshair touch-none"
                onMouseDown={startDrawing} onMouseMove={draw} onMouseUp={stopDrawing} onMouseLeave={stopDrawing}
                onTouchStart={startDrawing} onTouchMove={draw} onTouchEnd={stopDrawing}
              />
              <div className="absolute bottom-10 left-10 right-10 flex justify-between items-center">
                 <button onClick={clear} className="px-10 py-5 glass-panel rounded-2xl text-xs font-black text-slate-500 hover:text-white transition-all hover:bg-rose-600/10 uppercase tracking-widest">RESET BRUSH</button>
                 <button 
                   onClick={verify} disabled={evaluating || strokes === 0}
                   className="px-12 py-5 bg-purple-600 text-white font-black rounded-3xl text-sm shadow-2xl shadow-purple-600/30 hover:scale-105 transition-all flex items-center gap-3 uppercase tracking-widest"
                 >
                   {evaluating ? <i className="fas fa-sync fa-spin"></i> : <i className="fas fa-dragon"></i>}
                   {evaluating ? 'ANALYZING...' : 'VERIFY LINEAGE'}
                 </button>
              </div>
           </div>
        </div>
      </div>

      {feedback && (
        <div className="mt-12 max-w-6xl mx-auto w-full glass-panel p-10 rounded-[3rem] animate-slide-up flex flex-col md:flex-row items-center gap-10 bg-purple-600/5 border-purple-500/20">
           <div className="w-32 h-32 rounded-[2.5rem] bg-black/40 border-2 border-purple-500/30 flex flex-col items-center justify-center">
              <p className="text-5xl font-black text-purple-500">{feedback.score}</p>
              <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mt-1">Score</p>
           </div>
           <div className="flex-1 text-center md:text-left">
              <h4 className="text-2xl font-black text-white mb-2 uppercase tracking-tighter italic">Sensei's Verdict</h4>
              <p className="text-slate-300 text-lg font-medium leading-relaxed italic">"{feedback.feedback}"</p>
           </div>
           <button onClick={() => { setCurrentIdx(i => (i+1)%KANJI_DATA.length); clear(); }} className="px-16 py-6 bg-white text-slate-900 font-black rounded-2xl hover:scale-105 transition-all shadow-xl uppercase tracking-widest">NEXT KANJI</button>
        </div>
      )}
    </div>
  );
};

export default KanjiStrokePro;
