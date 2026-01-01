
import React, { useState } from 'react';
import { VocabItem, KanjiItem } from '../types';

interface MistakesViewProps {
  mistakes: { vocab: VocabItem[], kanji: KanjiItem[] };
  setMistakes: React.Dispatch<React.SetStateAction<{ vocab: VocabItem[], kanji: KanjiItem[] }>>;
  onStartQuiz: (type: 'vocab' | 'kanji', pool: any[]) => void;
}

const MistakesView: React.FC<MistakesViewProps> = ({ mistakes, setMistakes, onStartQuiz }) => {
  const [tab, setTab] = useState<'vocab' | 'kanji'>('vocab');

  const clearAll = () => {
    if (window.confirm(`Permanently clear all ${tab} remediation logs?`)) {
      setMistakes(prev => ({ ...prev, [tab]: [] }));
    }
  };

  const removeOne = (item: any) => {
    setMistakes(prev => ({
      ...prev,
      [tab]: (prev[tab] as any[]).filter(i => (i.ja || i.kanji) !== (item.ja || item.kanji))
    }));
  };

  const currentList = mistakes[tab];

  return (
    <div className="space-y-10 animate-slide-up">
      <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div>
          <h2 className="text-4xl font-black tracking-tighter text-white uppercase">Remediation Logs</h2>
          <p className="text-slate-400 font-medium mt-1">Adaptive tracking of your weak points.</p>
        </div>
        <div className="flex gap-4">
          <button 
            disabled={currentList.length === 0}
            onClick={() => onStartQuiz(tab, currentList)}
            className="px-8 py-4 bg-blue-600 disabled:opacity-20 hover:bg-blue-700 text-white font-black rounded-2xl transition-all shadow-xl shadow-blue-600/30 flex items-center gap-3 group"
          >
            <i className="fas fa-bolt group-hover:scale-125 transition-transform"></i>
            REMEDIATION QUIZ
          </button>
          <button 
            onClick={clearAll}
            className="px-8 py-4 bg-white/5 hover:bg-rose-600/10 hover:text-rose-500 text-slate-500 font-black rounded-2xl border border-white/5 transition-all flex items-center gap-3"
          >
            <i className="fas fa-trash-alt"></i>
            CLEAR LOGS
          </button>
        </div>
      </header>

      <div className="flex bg-white/[0.03] p-1.5 rounded-2xl border border-white/5 max-w-fit">
        <button 
          onClick={() => setTab('vocab')}
          className={`px-10 py-3 font-black text-xs uppercase tracking-widest rounded-xl transition-all ${tab === 'vocab' ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/20' : 'text-slate-500 hover:text-slate-300'}`}
        >
          VOCABULARY ({mistakes.vocab.length})
        </button>
        <button 
          onClick={() => setTab('kanji')}
          className={`px-10 py-3 font-black text-xs uppercase tracking-widest rounded-xl transition-all ${tab === 'kanji' ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/20' : 'text-slate-500 hover:text-slate-300'}`}
        >
          KANJI ({mistakes.kanji.length})
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {currentList.length === 0 ? (
          <div className="col-span-full py-32 text-center glass-panel rounded-[3rem] border-dashed border-white/10 opacity-60">
            <div className="w-24 h-24 bg-emerald-600/10 rounded-full flex items-center justify-center mx-auto mb-6 text-emerald-500">
               <i className="fas fa-shield-check text-4xl"></i>
            </div>
            <p className="text-slate-500 font-black uppercase tracking-[0.4em] text-sm">Clear Horizon</p>
            <p className="text-slate-600 mt-2 font-medium">No weak points detected in this category.</p>
          </div>
        ) : (
          currentList.map((item, i) => (
            <div key={i} className="glass-panel p-8 rounded-[2.5rem] border-l-8 border-l-amber-500 flex justify-between items-center group relative overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-32 bg-amber-500/5 rounded-full blur-3xl -mr-16 -mt-16" />
              <div className="relative z-10">
                <div className="text-3xl font-black jp-font text-white">{tab === 'vocab' ? item.ja : (item as KanjiItem).kanji}</div>
                <div className="text-xs font-mono text-amber-500 font-black uppercase mt-2 tracking-widest">
                  {tab === 'vocab' ? item.romaji : (item as KanjiItem).romaji}
                </div>
                <div className="text-slate-400 font-bold text-sm mt-1">
                   {tab === 'vocab' ? item.en : (item as KanjiItem).bn}
                </div>
              </div>
              <button 
                onClick={() => removeOne(item)}
                className="w-12 h-12 bg-white/5 rounded-2xl flex items-center justify-center text-slate-700 hover:bg-emerald-600/10 hover:text-emerald-500 transition-all relative z-10 border border-white/5"
                title="Mark as Mastered"
              >
                <i className="fas fa-check"></i>
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default MistakesView;
