import React, { useRef, useState, useEffect } from 'react';
import { GoogleGenAI, Type } from "@google/genai";
import { KANJI_DATA } from '../constants';

const WritingLab: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [targetIdx, setTargetIdx] = useState(0);
  const [evaluating, setEvaluating] = useState(false);
  const [feedback, setFeedback] = useState<{ score: number, feedback: string } | null>(null);

  const target = KANJI_DATA[targetIdx];

  useEffect(() => {
    const canvas = canvasRef.current;
    if (canvas) {
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.strokeStyle = '#3a86ff';
        ctx.lineWidth = 12;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.shadowBlur = 4;
        ctx.shadowColor = 'rgba(58, 134, 255, 0.5)';
      }
    }
  }, []);

  const getPointerPos = (e: React.MouseEvent | React.TouchEvent) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    const x = ('touches' in e) ? e.touches[0].clientX : e.clientX;
    const y = ('touches' in e) ? e.touches[0].clientY : e.clientY;
    return {
      x: (x - rect.left) * (canvas.width / rect.width),
      y: (y - rect.top) * (canvas.height / rect.height)
    };
  };

  const startDrawing = (e: React.MouseEvent | React.TouchEvent) => {
    setIsDrawing(true);
    const { x, y } = getPointerPos(e);
    const ctx = canvasRef.current?.getContext('2d');
    ctx?.beginPath();
    ctx?.moveTo(x, y);
  };

  const draw = (e: React.MouseEvent | React.TouchEvent) => {
    if (!isDrawing) return;
    const { x, y } = getPointerPos(e);
    const ctx = canvasRef.current?.getContext('2d');
    ctx?.lineTo(x, y);
    ctx?.stroke();
  };

  const stopDrawing = () => setIsDrawing(false);

  const clear = () => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (canvas && ctx) {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      setFeedback(null);
    }
  };

  const handleReview = async () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    setEvaluating(true);
    setFeedback(null);

    try {
      const dataUrl = canvas.toDataURL('image/png');
      const base64 = dataUrl.split(',')[1];

      // Fix: initializing GoogleGenAI inside handleReview with process.env.API_KEY directly as per guidelines
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: [
          { inlineData: { data: base64, mimeType: "image/png" } },
          { text: `Evaluate this student's handwritten Japanese character: "${target.kanji}". Check for stroke order, balance, and proportions. Provide a score out of 10 and a short encouraging tip in English.` }
        ],
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              score: { type: Type.NUMBER },
              feedback: { type: Type.STRING }
            }
          }
        }
      });
      
      setFeedback(JSON.parse(response.text));
    } catch (error) {
      console.error(error);
    } finally {
      setEvaluating(false);
    }
  };

  return (
    <div className="space-y-10 animate-slide-up">
      <header className="flex justify-between items-center">
        <div>
          <h2 className="text-4xl font-black uppercase tracking-tighter text-white">Writing Lab</h2>
          <p className="text-slate-400 font-medium">Stroke-precision training with AI analysis.</p>
        </div>
        <div className="flex gap-3">
           <button onClick={() => setTargetIdx(prev => (prev - 1 + KANJI_DATA.length) % KANJI_DATA.length)} className="w-14 h-14 glass-panel rounded-2xl flex items-center justify-center hover:bg-white/10 transition-all border-white/5"><i className="fas fa-chevron-left text-lg"></i></button>
           <button onClick={() => setTargetIdx(prev => (prev + 1) % KANJI_DATA.length)} className="w-14 h-14 glass-panel rounded-2xl flex items-center justify-center hover:bg-white/10 transition-all border-white/5"><i className="fas fa-chevron-right text-lg"></i></button>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10 items-start">
        <div className="glass-panel p-10 rounded-[3.5rem] text-center space-y-8 relative overflow-hidden">
           <div className="absolute top-0 right-0 w-24 h-24 bg-blue-600/10 rounded-full blur-3xl -mr-12 -mt-12" />
           <span className="text-[10px] font-black text-blue-500 uppercase tracking-[0.5em] block">Study Character</span>
           <h3 className="text-[11rem] font-black jp-font text-white drop-shadow-[0_0_30px_rgba(255,255,255,0.1)]">{target.kanji}</h3>
           <div className="space-y-2">
              <p className="text-3xl font-black text-white">{target.romaji}</p>
              <p className="text-slate-400 font-bold">{target.bn}</p>
           </div>
           <div className="pt-6 border-t border-white/5">
              <p className="text-[10px] font-black text-slate-600 uppercase tracking-widest mb-3">Sensei Tip</p>
              <p className="text-sm text-slate-400 leading-relaxed italic px-4">Focus on the center of gravity. Each stroke should feel deliberate and balanced.</p>
           </div>
        </div>

        <div className="lg:col-span-2 relative group">
           <div className="absolute -inset-2 bg-gradient-to-tr from-blue-600/30 to-purple-600/30 rounded-[3.5rem] blur-xl opacity-0 group-hover:opacity-100 transition-opacity duration-1000"></div>
           <div className="relative glass-panel rounded-[3.5rem] p-1 bg-[#10141b] overflow-hidden washi-grid shadow-2xl">
              <canvas
                ref={canvasRef}
                width={800}
                height={650}
                className="w-full h-[650px] cursor-crosshair touch-none"
                onMouseDown={startDrawing}
                onMouseMove={draw}
                onMouseUp={stopDrawing}
                onMouseLeave={stopDrawing}
                onTouchStart={startDrawing}
                onTouchMove={draw}
                onTouchEnd={stopDrawing}
              />
              
              {/* Guides */}
              <div className="absolute inset-0 pointer-events-none flex items-center justify-center opacity-[0.03]">
                 <div className="w-full h-full border border-white flex items-center justify-center">
                    <div className="absolute inset-y-0 left-1/2 w-px bg-white"></div>
                    <div className="absolute inset-x-0 top-1/2 h-px bg-white"></div>
                 </div>
              </div>

              <div className="absolute bottom-10 left-10 right-10 flex justify-between items-center">
                 <button onClick={clear} className="px-8 py-4 glass-panel rounded-2xl text-xs font-black text-slate-500 hover:text-white transition-all hover:bg-rose-600/10 border-white/5">CLEAR CANVAS</button>
                 <button 
                   onClick={handleReview} 
                   disabled={evaluating}
                   className="px-10 py-4 bg-blue-600 text-white font-black rounded-2xl text-sm shadow-2xl shadow-blue-600/30 hover:scale-105 transition-all flex items-center gap-3"
                 >
                   {evaluating ? <i className="fas fa-sync fa-spin"></i> : <i className="fas fa-brain"></i>}
                   {evaluating ? 'ANALYZING...' : 'SENSEI REVIEW'}
                 </button>
              </div>
           </div>
        </div>
      </div>

      {feedback && (
        <div className="glass-panel p-10 rounded-[3.5rem] border-blue-500/30 animate-slide-up flex flex-col md:flex-row gap-10 items-center bg-blue-600/[0.02]">
           <div className="w-32 h-32 rounded-[2rem] bg-white/[0.03] border border-blue-500/30 flex flex-col items-center justify-center shrink-0">
             <p className="text-4xl font-black text-blue-500">{feedback.score}</p>
             <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mt-1">Score</p>
           </div>
           <div className="flex-1 text-center md:text-left">
              <h4 className="text-2xl font-black text-white mb-3 tracking-tight">Handwriting Analysis</h4>
              <p className="text-slate-400 text-lg leading-relaxed font-medium">"{feedback.feedback}"</p>
           </div>
           <button onClick={clear} className="px-12 py-5 bg-white text-slate-900 rounded-2xl font-black text-sm hover:scale-105 transition-all shadow-xl shadow-white/10">TRY NEXT</button>
        </div>
      )}
    </div>
  );
};

export default WritingLab;