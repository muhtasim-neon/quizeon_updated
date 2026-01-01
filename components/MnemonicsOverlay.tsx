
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
    <div className="fixed inset-0 z-[100] bg-[#0f1419]/95 backdrop-blur-xl flex items-center justify-center p-4">
      <div className="w-full max-w-2xl glass-panel rounded-[4rem] p-10 md:p-16 relative overflow-hidden animate-slide-up border-white/10 shadow-[0_0_100px_rgba(139,92,246,0.15)]">
        <button 
          onClick={onClose} 
          className="absolute top-10 right-10 w-12 h-12 rounded-full glass-panel flex items-center justify-center text-slate-500 hover:text-white hover:bg-rose-600/10 transition-all z-20"
        >
          <i className="fas fa-times text-xl"></i>
        </button>

        <div className="relative z-10 space-y-10 text-center">
          <header>
            <span className="text-purple-500 text-[11px] font-black tracking-[0.5em] uppercase mb-4 block">Visual Memory Palace</span>
            <div className="flex items-center justify-center gap-6">
              <h3 className="text-9xl font-black yuji-font text-white drop-shadow-[0_0_30px_rgba(255,255,255,0.1)]">{kanji}</h3>
              <div className="h-20 w-px bg-white/10" />
              <div className="text-left">
                <p className="text-4xl font-black text-white capitalize">{meaning}</p>
                <p className="text-slate-500 font-bold uppercase tracking-widest text-sm">Mind Mapping...</p>
              </div>
            </div>
          </header>

          <div className="relative aspect-square w-full max-w-sm mx-auto group">
            <div className="absolute -inset-4 bg-purple-500/20 blur-3xl rounded-full opacity-50 group-hover:opacity-100 transition-opacity duration-1000" />
            <div className="relative h-full w-full rounded-[3.5rem] overflow-hidden bg-black/40 border-2 border-white/5 flex items-center justify-center shadow-2xl">
              {loading ? (
                <div className="flex flex-col items-center gap-6">
                  <div className="w-16 h-16 border-4 border-purple-500 border-t-transparent rounded-full animate-spin"></div>
                  <div className="space-y-2">
                    <p className="text-xs font-black text-slate-400 uppercase tracking-[0.3em] animate-pulse">Sketching Shape...</p>
                    <p className="text-[10px] text-slate-600 italic">Sensei is visualizing the strokes</p>
                  </div>
                </div>
              ) : imgUrl ? (
                <img 
                  src={imgUrl} 
                  alt={`Mnemonic illustration for ${kanji}`} 
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" 
                />
              ) : (
                <div className="text-center p-8">
                  <i className="fas fa-image-slash text-4xl text-slate-700 mb-4"></i>
                  <p className="text-slate-500 italic">Could not generate visual mnemonic. Sensei's brush is dry.</p>
                </div>
              )}
            </div>
          </div>

          <div className="p-8 bg-purple-600/5 rounded-[2.5rem] border border-purple-500/20 relative overflow-hidden">
             <div className="absolute top-0 right-0 p-4 opacity-10">
                <i className="fas fa-brain text-4xl text-purple-500"></i>
             </div>
             <p className="text-lg text-slate-300 leading-relaxed font-medium relative z-10">
               "This AI-generated scene merges the physical form of <strong>{kanji}</strong> with its essence of <strong>{meaning}</strong>. By anchoring the strokes to a familiar visual context, you're building a neurological bridge for faster recall."
             </p>
          </div>
          
          <button 
            onClick={onClose}
            className="w-full py-5 bg-white text-slate-900 font-black rounded-3xl hover:scale-[1.02] transition-all shadow-xl uppercase tracking-widest text-sm"
          >
            CONTINUE LEARNING
          </button>
        </div>
      </div>
    </div>
  );
};

export default MnemonicsOverlay;
