
import React, { useState, useMemo } from 'react';
import { 
  HIRAGANA_BASIC, HIRAGANA_DAKUTEN, HIRAGANA_YOUON, 
  KATAKANA_BASIC, KATAKANA_DAKUTEN, KATAKANA_YOUON, 
  VOCAB_DATA, KANJI_DATA, GRAMMAR_DATA,
  SYNONYM_DATA, ANTONYM_DATA, COUNTING_DATA
} from '../constants';
import { generateKanjiMnemonic, getCulturalContext } from '../services/geminiService';

interface LearningHubProps {
  onShowMnemonic?: (kanji: string, meaning: string) => void;
}

const LearningHub: React.FC<LearningHubProps> = ({ onShowMnemonic }) => {
  const [tab, setTab] = useState<'hira' | 'kata' | 'vocab' | 'kanji' | 'grammar' | 'syn-ant' | 'counting'>('hira');
  const [kanaSubTab, setKanaSubTab] = useState<'basic' | 'dakuten' | 'youon'>('basic');
  const [vocabType, setVocabType] = useState<'minna' | 'category'>('minna');
  const [lesson, setLesson] = useState("1");
  const [contextItem, setContextItem] = useState<{word: string, data: any} | null>(null);
  const [loadingContext, setLoadingContext] = useState(false);
  const [flippedCards, setFlippedCards] = useState<Record<number, boolean>>({});

  const speak = (text: string) => {
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'ja-JP';
    utterance.rate = 0.8;
    window.speechSynthesis.speak(utterance);
  };

  const handleContext = async (word: string) => {
    setLoadingContext(true);
    const result = await getCulturalContext(word);
    setContextItem({ word, data: result });
    setLoadingContext(false);
  };

  const toggleFlip = (idx: number) => {
    setFlippedCards(prev => ({ ...prev, [idx]: !prev[idx] }));
    const item = currentVocab[idx];
    if (item) speak(item.ja);
  };

  const currentKana = useMemo(() => {
    if (tab === 'hira') {
      if (kanaSubTab === 'basic') return HIRAGANA_BASIC;
      if (kanaSubTab === 'dakuten') return HIRAGANA_DAKUTEN;
      return HIRAGANA_YOUON;
    } else if (tab === 'kata') {
      if (kanaSubTab === 'basic') return KATAKANA_BASIC;
      if (kanaSubTab === 'dakuten') return KATAKANA_DAKUTEN;
      return KATAKANA_YOUON;
    }
    return [];
  }, [tab, kanaSubTab]);

  const currentVocab = useMemo(() => {
    if (vocabType === 'minna') return VOCAB_DATA.minna[lesson] || [];
    return VOCAB_DATA.category[lesson]?.words || [];
  }, [vocabType, lesson]);

  const tabs = [
    { id: 'hira', label: 'Hiragana' },
    { id: 'kata', label: 'Katakana' },
    { id: 'vocab', label: 'Vocabulary' },
    { id: 'kanji', label: 'Kanji' },
    { id: 'grammar', label: 'Grammar' },
    { id: 'syn-ant', label: 'Syn/Ant' },
    { id: 'counting', label: 'Counting' },
  ];

  return (
    <div className="space-y-10 animate-slide-up pb-24">
      <div className="flex flex-wrap items-center justify-between gap-6">
        <h2 className="text-4xl font-black uppercase tracking-tighter text-white">Learning Hub</h2>
        <div className="flex p-1.5 bg-white/[0.03] rounded-2xl border border-white/5 overflow-x-auto max-w-full scrollbar-hide shadow-xl">
          {tabs.map(t => (
            <button
              key={t.id}
              onClick={() => setTab(t.id as any)}
              className={`px-6 py-3 rounded-xl text-[11px] font-black uppercase tracking-widest transition-all whitespace-nowrap ${
                tab === t.id ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/30' : 'text-slate-500 hover:text-slate-300'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {(tab === 'hira' || tab === 'kata') && (
        <div className="flex justify-center gap-3">
          {['basic', 'dakuten', 'youon'].map((s) => (
            <button key={s} onClick={() => setKanaSubTab(s as any)} className={`px-10 py-3 rounded-2xl text-[10px] font-black uppercase tracking-[0.3em] transition-all border-2 ${kanaSubTab === s ? 'bg-blue-600/10 border-blue-500 text-blue-500' : 'border-white/5 text-slate-600 hover:text-slate-400'}`}>
              {s}
            </button>
          ))}
        </div>
      )}

      {(tab === 'vocab' || tab === 'grammar') && (
        <div className="flex flex-wrap items-center gap-8 glass-panel p-8 rounded-[3rem] border-white/5 shadow-2xl">
          {tab === 'vocab' && (
            <div className="flex flex-col gap-3">
              <label className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-600">Curriculum Source</label>
              <div className="flex bg-white/[0.03] p-2 rounded-2xl border border-white/5">
                <button onClick={() => setVocabType('minna')} className={`px-8 py-3 rounded-xl text-xs font-black transition-all ${vocabType === 'minna' ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/20' : 'text-slate-500 hover:text-slate-300'}`}>MINNA</button>
                <button onClick={() => setVocabType('category')} className={`px-8 py-3 rounded-xl text-xs font-black transition-all ${vocabType === 'category' ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/20' : 'text-slate-500 hover:text-slate-300'}`}>CATEGORIES</button>
              </div>
            </div>
          )}
          <div className="flex flex-col gap-3 flex-1 min-w-[200px]">
            <label className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-600">{vocabType === 'minna' || tab === 'grammar' ? 'Unit / Lesson' : 'Categorized Topic'}</label>
            <div className="relative group">
              <select value={lesson} onChange={(e) => setLesson(e.target.value)} className="w-full bg-[#141a23] border border-white/10 rounded-2xl px-6 py-4 text-sm font-bold text-white focus:outline-none focus:border-blue-500 appearance-none cursor-pointer group-hover:bg-white/[0.03] transition-all">
                {vocabType === 'minna' || tab === 'grammar' ? [...Array(25)].map((_, i) => <option key={i+1} value={(i+1).toString()}>Lesson {i+1}</option>) : Object.entries(VOCAB_DATA.category).map(([k, v]) => <option key={k} value={k}>{v.name}</option>)}
              </select>
              <i className="fas fa-chevron-down absolute right-6 top-1/2 -translate-y-1/2 text-slate-600 pointer-events-none group-hover:text-blue-500 transition-colors"></i>
            </div>
          </div>
        </div>
      )}

      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-5">
        {(tab === 'hira' || tab === 'kata') && currentKana.map(([char, romaji], i) => (
          <button key={i} onClick={() => speak(char)} className="glass-panel p-8 rounded-3xl flex flex-col items-center group hover:bg-blue-600/[0.05] transition-all hover:scale-105 border-white/5">
            <span className="text-5xl font-black mb-3 jp-font text-white drop-shadow-[0_0_10px_rgba(255,255,255,0.1)]">{char}</span>
            <span className="text-[10px] font-mono font-black text-slate-500 group-hover:text-blue-500 transition-colors tracking-[0.4em] uppercase">{romaji}</span>
          </button>
        ))}

        {tab === 'vocab' && currentVocab.map((v, i) => (
          <div key={i} className="perspective-1000 w-full aspect-square">
            <div onClick={() => toggleFlip(i)} className={`relative w-full h-full duration-700 preserve-3d cursor-pointer transition-transform ${flippedCards[i] ? 'rotate-y-180' : ''}`}>
              <div className="absolute inset-0 backface-hidden glass-panel p-6 rounded-[2.5rem] flex flex-col items-center justify-center border-white/5">
                <span className="text-3xl font-black jp-font text-white mb-2">{v.ja}</span>
                <span className="text-[10px] font-mono text-slate-600 tracking-widest">{v.romaji}</span>
                <button onClick={(e) => { e.stopPropagation(); handleContext(v.ja); }} className="mt-4 text-[9px] font-black uppercase text-blue-500 border border-blue-500/20 px-3 py-1 rounded-full hover:bg-blue-500 hover:text-white transition-all">Context</button>
              </div>
              <div className="absolute inset-0 backface-hidden rotate-y-180 bg-blue-600/10 glass-panel border-blue-500/30 p-6 rounded-[2.5rem] flex flex-col items-center justify-center text-center">
                <span className="text-lg font-black text-white mb-1 leading-tight">{v.en}</span>
                <span className="text-sm font-bold text-blue-400">{v.bn}</span>
              </div>
            </div>
          </div>
        ))}

        {tab === 'kanji' && KANJI_DATA.map((k, i) => (
          <div key={i} className="glass-panel p-8 rounded-[2.5rem] flex flex-col items-center group relative overflow-hidden transition-all hover:border-purple-500/30 hover:shadow-2xl hover:shadow-purple-500/10">
            <div className="absolute top-0 right-0 w-16 h-16 bg-purple-600/5 blur-2xl group-hover:bg-purple-600/10" />
            <span className="text-6xl font-black jp-font text-white mb-6 drop-shadow-md">{k.kanji}</span>
            <div className="space-y-1 text-center mb-6">
              <p className="text-xs font-black text-purple-400 uppercase tracking-widest leading-none">{k.romaji}</p>
              <p className="text-xs font-medium text-slate-500">{k.bn}</p>
            </div>
            <button 
              onClick={() => onShowMnemonic?.(k.kanji, k.bn)}
              className="mt-auto px-6 py-2 bg-white/5 border border-white/10 rounded-2xl text-[9px] font-black uppercase tracking-widest text-slate-500 hover:bg-purple-600 hover:text-white hover:border-purple-400 transition-all"
            >
              Mnemonic
            </button>
          </div>
        ))}

        {tab === 'grammar' && (GRAMMAR_DATA[lesson] || []).map((g, i) => (
          <div key={i} className="col-span-full glass-panel p-10 rounded-[3.5rem] border-white/5 flex flex-col md:flex-row gap-10 items-start hover:bg-white/[0.01] transition-all">
             <div className="flex-1 space-y-6">
                <div className="inline-block px-5 py-2 bg-blue-600/10 border border-blue-500/20 rounded-2xl">
                   <h3 className="text-2xl font-black text-white jp-font">{g.rule}</h3>
                </div>
                <p className="text-slate-400 text-lg leading-relaxed font-medium">"{g.explanation}"</p>
             </div>
             <div className="flex-1 space-y-4 w-full">
                {g.examples.map((ex, j) => (
                  <div key={j} className="p-6 bg-white/[0.03] rounded-3xl border border-white/5 group hover:border-blue-500/20 transition-all">
                    <p className="text-xl font-bold jp-font mb-2 text-white">{ex.ja}</p>
                    <p className="text-xs font-mono text-slate-500 mb-2 italic">{ex.romaji}</p>
                    <p className="text-sm font-semibold text-blue-400">{ex.meaning}</p>
                  </div>
                ))}
             </div>
          </div>
        ))}

        {tab === 'syn-ant' && (
          <div className="col-span-full space-y-12">
            <div>
              <h3 className="text-2xl font-black text-white mb-8 border-l-4 border-blue-500 pl-4">Synonyms (সমার্থক শব্দ)</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {SYNONYM_DATA.map((s, idx) => (
                  <div key={idx} className="glass-panel p-6 rounded-3xl border-white/5 flex flex-col gap-4 group">
                    <div className="flex justify-between items-center">
                      <div className="space-y-1">
                        <p className="text-2xl font-black text-white jp-font">{s.word}</p>
                        <p className="text-2xl font-black text-blue-500 jp-font">{s.synonym}</p>
                      </div>
                      <button onClick={() => {speak(s.word); setTimeout(()=>speak(s.synonym), 800)}} className="w-12 h-12 rounded-2xl bg-blue-600/10 text-blue-500 flex items-center justify-center hover:bg-blue-600 hover:text-white transition-all">
                        <i className="fas fa-volume-up"></i>
                      </button>
                    </div>
                    <div className="pt-4 border-t border-white/5">
                      <p className="text-xs font-black text-slate-500 uppercase tracking-widest">{s.en}</p>
                      <p className="text-sm font-bold text-slate-400 mt-1">{s.bn}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <div>
              <h3 className="text-2xl font-black text-white mb-8 border-l-4 border-rose-500 pl-4">Antonyms (বিপরীত শব্দ)</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {ANTONYM_DATA.map((a, idx) => (
                  <div key={idx} className="glass-panel p-6 rounded-3xl border-white/5 flex flex-col gap-4 group">
                    <div className="flex justify-between items-center">
                      <div className="space-y-1 text-center flex-1">
                        <p className="text-2xl font-black text-white jp-font">{a.word}</p>
                        <div className="h-px bg-white/10 w-1/2 mx-auto my-1" />
                        <p className="text-2xl font-black text-rose-500 jp-font">{a.antonym}</p>
                      </div>
                      <button onClick={() => {speak(a.word); setTimeout(()=>speak(a.antonym), 800)}} className="w-12 h-12 rounded-2xl bg-rose-600/10 text-rose-500 flex items-center justify-center hover:bg-rose-600 hover:text-white transition-all">
                        <i className="fas fa-volume-up"></i>
                      </button>
                    </div>
                    <div className="pt-4 border-t border-white/5">
                      <p className="text-xs font-black text-slate-500 uppercase tracking-widest text-center">{a.en}</p>
                      <p className="text-sm font-bold text-slate-400 mt-1 text-center">{a.bn}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {tab === 'counting' && (
          <div className="col-span-full space-y-12">
            {Object.entries(COUNTING_DATA).map(([category, items]) => (
              <div key={category}>
                <h3 className="text-2xl font-black text-white mb-8 border-l-4 border-emerald-500 pl-4 uppercase tracking-widest">{category} Counting</h3>
                <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-6">
                  {items.map((item, idx) => (
                    <button key={idx} onClick={() => speak(item.ja)} className="glass-panel p-8 rounded-[2.5rem] border-white/5 flex flex-col items-center gap-3 hover:bg-emerald-600/5 hover:border-emerald-500/30 transition-all hover:scale-105 group">
                      <p className="text-4xl font-black text-white jp-font mb-1">{item.ja}</p>
                      <p className="text-[10px] font-black text-emerald-500 uppercase tracking-widest leading-none">{item.romaji}</p>
                      <p className="text-sm font-bold text-slate-500">{item.bn}</p>
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {contextItem && (
        <div className="fixed inset-0 z-[2000] flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
           <div className="w-full max-w-2xl glass-panel p-10 rounded-[3rem] space-y-8 animate-slide-up">
              <div className="flex justify-between items-center">
                 <h3 className="text-3xl font-black text-white">Sensei Insights</h3>
                 <button onClick={() => setContextItem(null)} className="text-slate-500 hover:text-white"><i className="fas fa-times text-xl"></i></button>
              </div>
              <div className="space-y-6">
                 <div className="flex items-center gap-4">
                    <span className="text-4xl jp-font font-black text-blue-500">{contextItem.word}</span>
                    <button onClick={() => speak(contextItem.word)} className="w-10 h-10 rounded-xl bg-blue-600/20 flex items-center justify-center text-blue-500"><i className="fas fa-volume-up"></i></button>
                 </div>
                 {loadingContext ? (
                    <div className="h-40 bg-white/5 rounded-3xl animate-pulse" />
                 ) : (
                    <div className="space-y-6">
                       <p className="text-lg text-slate-300 leading-relaxed font-medium">"{contextItem.data.text}"</p>
                       <div className="pt-6 border-t border-white/5">
                          <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-4">Real World Sources</p>
                          {contextItem.data.sources.map((s: any, idx: number) => (
                             <a key={idx} href={s.web?.uri} target="_blank" className="block p-4 bg-white/5 rounded-2xl hover:bg-blue-600/10 transition-colors border border-transparent hover:border-blue-500/20">
                                <p className="text-sm font-bold text-white mb-1">{s.web?.title}</p>
                                <p className="text-xs text-blue-500 truncate">{s.web?.uri}</p>
                             </a>
                          ))}
                       </div>
                    </div>
                 )}
              </div>
           </div>
        </div>
      )}
    </div>
  );
};

export default LearningHub;
