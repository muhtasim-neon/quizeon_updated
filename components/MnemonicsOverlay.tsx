
import React, { useState, useEffect } from 'react';
import { generateKanjiMnemonic } from '../services/geminiService';

interface MnemonicsOverlayProps {
  kanji: string;
  meaning: string;
  onClose: () => void;
}

const MnemonicsOverlay: React.FC<MnemonicsOverlayProps> = ({ kanji, meaning, onClose }) => {
  const [imgUrl, setImgUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchMnemonic = async () => {
      setLoading(true);
      const url = await generateKanjiMnemonic(kanji, meaning);
      setImgUrl(url);
      setLoading(false);
    };
    fetchMnemonic();
  }, [kanji, meaning]);

  return (
    <div className="fixed inset-0 z-[3000] bg-[#0f1419]/95 backdrop-blur-xl flex items-center justify-center p-4">
      <div className="w-full max-w-2xl glass-panel rounded-[4rem] p-10 md:p-20 relative overflow-hidden animate-slide-up border-white/10 shadow-[0_0_100px_rgba(139,92,246,0.2)]">
        <button 
          onClick={onClose} 
          className="absolute top-12 right-12 w-14 h-14 rounded-full glass-panel flex items-center justify-center text-slate-500 hover:text-white hover:bg-rose-600/10 transition-all z-20"
        >
          <i className="fas fa-times text-xl"></i>
        </button>

        <div className="relative z-10 space-y-12 text-center">
          <header>
            <span className="text-purple-500 text-[11px] font-black tracking-[0.6em] uppercase mb-6 block">Visual Memory Core</span>
            <div className="flex items-center justify-center gap-10">
              <h3 className="text-9xl font-black yuji-font text-white drop-shadow-[0_0_40px_rgba(255,255,255,0.15)] leading-none">{kanji}</h3>
              <div className="h-24 w-px bg-white/10" />
              <div className="text-left space-y-1">
                <p className="text-5xl font-black text-white capitalize tracking-tighter">{meaning}</p>
                <p className="text-slate-500 font-black uppercase tracking-[0.2em] text-[10px] opacity-70">Neural Association Map</p>
              </div>
            </div>
          </header>

          <div className="relative aspect-square w-full max-w-sm mx-auto group">
            <div className="absolute -inset-6 bg-purple-500/20 blur-3xl rounded-full opacity-30 group-hover:opacity-60 transition-opacity duration-1000" />
            <div className="relative h-full w-full rounded-[4rem] overflow-hidden bg-black/60 border-2 border-white/5 flex items-center justify-center shadow-2xl transition-transform duration-700 group-hover:scale-[1.02]">
              {loading ? (
                <div className="flex flex-col items-center gap-10">
                  <div className="w-20 h-20 border-4 border-purple-500 border-t-transparent rounded-full animate-spin shadow-lg"></div>
                  <div className="space-y-3">
                    <p className="text-xs font-black text-slate-500 uppercase tracking-[0.5em] animate-pulse">Rendering Shape...</p>
                    <p className="text-[10px] text-slate-700 font-bold uppercase tracking-widest">Constructing mnemonic visual</p>
                  </div>
                </div>
              ) : imgUrl ? (
                <img 
                  src={imgUrl} 
                  alt={`Mnemonic illustration for ${kanji}`} 
                  className="w-full h-full object-cover transition-all duration-1000 group-hover:scale-110 opacity-90 group-hover:opacity-100" 
                />
              ) : (
                <div className="text-center p-12 space-y-4">
                  <i className="fas fa-image-slash text-6xl text-slate-800 mb-4 opacity-50"></i>
                  <p className="text-slate-600 italic font-medium">Neural link disrupted. Could not generate visual mapping.</p>
                </div>
              )}
            </div>
          </div>

          <div className="p-10 bg-purple-600/5 rounded-[3rem] border border-purple-500/10 relative overflow-hidden shadow-inner">
             <div className="absolute top-0 right-0 p-6 opacity-[0.03]">
                <i className="fas fa-brain text-7xl text-purple-500"></i>
             </div>
             <p className="text-xl text-slate-300 leading-relaxed font-medium relative z-10 italic">
               "This scene fuses the physical strokes of <strong>{kanji}</strong> with the essence of <strong>{meaning}</strong>. By anchoring syntax to a vivid visual context, the brain bypasses traditional rote memorization."
             </p>
          </div>
          
          <button 
            onClick={onClose}
            className="w-full py-6 bg-white text-slate-900 font-black rounded-3xl hover:scale-105 transition-all shadow-2xl shadow-white/5 uppercase tracking-[0.3em] text-xs"
          >
            RESUME TRAINING
          </button>
        </div>
      </div>
    </div>
  );
};

export default MnemonicsOverlay;
