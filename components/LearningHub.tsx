import React, { useState, useMemo, useEffect } from 'react';
import { 
  HIRAGANA_BASIC, HIRAGANA_DAKUTEN, HIRAGANA_YOUON, 
  KATAKANA_BASIC, KATAKANA_DAKUTEN, KATAKANA_YOUON, 
  VOCAB_DATA, KANJI_DATA, GRAMMAR_DATA,
  SYNONYM_DATA, ANTONYM_DATA, COUNTING_DATA, LISTENING_DATA
} from '../constants';
import { getCulturalContext } from '../services/geminiService';

const LearningHub: React.FC<{ onShowMnemonic?: (kanji: string, meaning: string) => void }> = ({ onShowMnemonic }) => {
  const [tab, setTab] = useState<'hira' | 'kata' | 'vocab' | 'kanji' | 'grammar' | 'synonyms' | 'counting' | 'listening'>('hira');
  const [kanaSubTab, setKanaSubTab] = useState<'basic' | 'dakuten' | 'youon'>('basic');
  const [vocabType, setVocabType] = useState<'minna' | 'category'>('minna');
  const [lesson, setLesson] = useState("1");
  const [contextItem, setContextItem] = useState<{word: string, data: any} | null>(null);
  const [loadingContext, setLoadingContext] = useState(false);
  const [drillMode, setDrillMode] = useState(false);
  const [challengeMode, setChallengeMode] = useState(false);
  const [revealedPairs, setRevealedPairs] = useState<Record<string, boolean>>({});

  // Challenge State
  const [challengeQuestion, setChallengeQuestion] = useState<any>(null);
  const [challengeOptions, setChallengeOptions] = useState<string[]>([]);
  const [challengeFeedback, setChallengeFeedback] = useState<'correct' | 'wrong' | null>(null);

  const speak = (text: string) => {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'ja-JP';
    utterance.rate = 0.85;
    window.speechSynthesis.speak(utterance);
  };

  const handleContext = async (word: string) => {
    setLoadingContext(true);
    const result = await getCulturalContext(word);
    setContextItem({ word, data: result });
    setLoadingContext(false);
  };

  const currentKana = useMemo(() => {
    const isKata = tab === 'kata';
    if (kanaSubTab === 'basic') return isKata ? KATAKANA_BASIC : HIRAGANA_BASIC;
    if (kanaSubTab === 'dakuten') return isKata ? KATAKANA_DAKUTEN : HIRAGANA_DAKUTEN;
    return isKata ? KATAKANA_YOUON : HIRAGANA_YOUON;
  }, [tab, kanaSubTab]);

  const currentVocab = useMemo(() => {
    if (vocabType === 'minna') return (VOCAB_DATA.minna[lesson] || []);
    return (VOCAB_DATA.category[lesson]?.words || []);
  }, [vocabType, lesson]);

  const toggleReveal = (id: string) => {
    setRevealedPairs(prev => ({ ...prev, [id]: !prev[id] }));
  };

  const generateChallenge = () => {
    setChallengeFeedback(null);
    const allPairs = [...SYNONYM_DATA.map(s => ({ ...s, type: 'synonym' })), ...ANTONYM_DATA.map(a => ({ ...a, type: 'antonym' }))];
    const target = allPairs[Math.floor(Math.random() * allPairs.length)];
    const correct = target.type === 'synonym' ? (target as any).synonym : (target as any).antonym;
    
    let distractors: string[] = [];
    if (target.type === 'synonym') {
      distractors = SYNONYM_DATA.filter(s => s.synonym !== correct).map(s => s.synonym).sort(() => 0.5 - Math.random()).slice(0, 3);
    } else {
      distractors = ANTONYM_DATA.filter(a => a.antonym !== correct).map(a => a.antonym).sort(() => 0.5 - Math.random()).slice(0, 3);
    }

    setChallengeQuestion(target);
    setChallengeOptions([...distractors, correct].sort(() => 0.5 - Math.random()));
  };

  useEffect(() => {
    if (challengeMode) generateChallenge();
  }, [challengeMode]);

  const handleChallengeAnswer = (opt: string) => {
    const correct = challengeQuestion.type === 'synonym' ? challengeQuestion.synonym : challengeQuestion.antonym;
    if (opt === correct) {
      setChallengeFeedback('correct');
      new Audio('https://assets.mixkit.co/sfx/preview/mixkit-correct-answer-tone-2870.mp3').play().catch(() => {});
      setTimeout(() => generateChallenge(), 1500);
    } else {
      setChallengeFeedback('wrong');
      new Audio('https://assets.mixkit.co/sfx/preview/mixkit-wrong-answer-fail-notification-946.mp3').play().catch(() => {});
      setTimeout(() => setChallengeFeedback(null), 1000);
    }
  };

  return (
    <div className="space-y-10 animate-slide-up pb-24 px-4 md:px-0">
      <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
        <h2 className="text-4xl font-black uppercase tracking-tighter text-white">Learning Hub</h2>
        <div className="flex p-1 bg-white/[0.03] rounded-2xl border border-white/5 overflow-x-auto w-full lg:w-auto scrollbar-hide shadow-xl">
          {[
            { id: 'hira', label: 'Hiragana' },
            { id: 'kata', label: 'Katakana' },
            { id: 'vocab', label: 'Vocab' },
            { id: 'kanji', label: 'Kanji' },
            { id: 'grammar', label: 'Grammar' },
            { id: 'synonyms', label: 'Syn/Ant' },
            { id: 'counting', label: 'Counting' },
            { id: 'listening', label: 'Listening' },
          ].map(t => (
            <button
              key={t.id}
              onClick={() => setTab(t.id as any)}
              className={`px-6 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all whitespace-nowrap ${
                tab === t.id ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/20' : 'text-slate-500 hover:text-slate-300'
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
            <button key={s} onClick={() => setKanaSubTab(s as any)} className={`px-10 py-3 rounded-2xl text-[10px] font-black uppercase tracking-[0.3em] transition-all border-2 ${kanaSubTab === s ? 'bg-blue-600/10 border-blue-500 text-blue-500 shadow-inner' : 'border-white/5 text-slate-600 hover:text-slate-400'}`}>
              {s}
            </button>
          ))}
        </div>
      )}

      {(tab === 'vocab' || tab === 'grammar') && (
        <div className="flex flex-wrap items-end gap-8 glass-panel p-8 rounded-[2.5rem] border-white/5 shadow-2xl">
          {tab === 'vocab' && (
            <div className="flex flex-col gap-3">
              <label className="text-[10px] font-black uppercase tracking-widest text-slate-600 px-1">Source Selection</label>
              <div className="flex bg-white/[0.03] p-1.5 rounded-xl border border-white/5">
                <button onClick={() => setVocabType('minna')} className={`px-8 py-2.5 rounded-lg text-[11px] font-black transition-all ${vocabType === 'minna' ? 'bg-blue-600 text-white shadow-lg' : 'text-slate-500 hover:text-slate-300'}`}>MINNA</button>
                <button onClick={() => setVocabType('category')} className={`px-8 py-2.5 rounded-lg text-[11px] font-black transition-all ${vocabType === 'category' ? 'bg-blue-600 text-white shadow-lg' : 'text-slate-500 hover:text-slate-300'}`}>CATEGORIES</button>
              </div>
            </div>
          )}
          <div className="flex flex-col gap-3 flex-1 min-w-[200px]">
            <label className="text-[10px] font-black uppercase tracking-widest text-slate-600 px-1">Curriculum Node</label>
            <div className="relative group">
              <select value={lesson} onChange={(e) => setLesson(e.target.value)} className="w-full bg-[#141a23] border border-white/10 rounded-2xl px-5 py-4 text-sm font-bold text-white focus:outline-none focus:border-blue-500 appearance-none cursor-pointer hover:bg-white/[0.03] transition-all">
                {vocabType === 'minna' || tab === 'grammar' ? [...Array(25)].map((_, i) => <option key={i+1} value={(i+1).toString()}>Lesson {i+1}</option>) : Object.entries(VOCAB_DATA.category).map(([k, v]) => <option key={k} value={k}>{v.name}</option>)}
              </select>
              <i className="fas fa-chevron-down absolute right-5 top-1/2 -translate-y-1/2 text-slate-600 pointer-events-none group-hover:text-blue-500 transition-colors"></i>
            </div>
          </div>
        </div>
      )}

      {tab === 'synonyms' && (
        <div className="flex flex-col md:flex-row justify-between items-center gap-4 mb-4">
          <p className="text-slate-400 text-sm font-medium italic">Master Japanese lexical pairings and binary opposites (N5 proficiency).</p>
          <div className="flex gap-4">
            <button 
              onClick={() => { setDrillMode(!drillMode); setChallengeMode(false); setRevealedPairs({}); }}
              className={`px-8 py-3 rounded-2xl font-black text-[10px] uppercase tracking-widest transition-all border-2 flex items-center gap-3 ${drillMode ? 'bg-blue-600 border-blue-400 text-white shadow-lg shadow-blue-500/20' : 'bg-white/5 border-white/10 text-slate-500 hover:text-slate-300'}`}
            >
              <i className={`fas ${drillMode ? 'fa-toggle-on' : 'fa-toggle-off'} text-lg`}></i>
              Drill Mode {drillMode ? 'ON' : 'OFF'}
            </button>
            <button 
              onClick={() => { setChallengeMode(!challengeMode); setDrillMode(false); }}
              className={`px-8 py-3 rounded-2xl font-black text-[10px] uppercase tracking-widest transition-all border-2 flex items-center gap-3 ${challengeMode ? 'bg-purple-600 border-purple-400 text-white shadow-lg shadow-purple-500/20' : 'bg-white/5 border-white/10 text-slate-500 hover:text-slate-300'}`}
            >
              <i className={`fas ${challengeMode ? 'fa-bolt-lightning' : 'fa-brain'} text-lg`}></i>
              Challenge Mode {challengeMode ? 'ON' : 'OFF'}
            </button>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {(tab === 'hira' || tab === 'kata') && currentKana.map(([char, romaji], i) => (
          <button key={i} onClick={() => speak(char)} className="glass-panel p-8 rounded-[2.5rem] flex flex-col items-center group hover:bg-blue-600/[0.05] transition-all hover:scale-105 border-white/5 shadow-lg border-b-4 border-b-white/5 hover:border-b-blue-500/50">
            <span className="text-5xl font-black mb-3 jp-font text-white drop-shadow-md">{char}</span>
            <span className="text-[10px] font-mono font-black text-slate-500 group-hover:text-blue-500 transition-colors tracking-widest uppercase">{romaji}</span>
          </button>
        ))}

        {tab === 'vocab' && currentVocab.map((v, i) => (
          <div 
            key={i} 
            onClick={() => speak(v.ja)}
            className="glass-panel p-8 rounded-[2.5rem] border-white/5 shadow-xl hover:border-blue-500/30 hover:bg-blue-600/[0.02] transition-all group relative cursor-pointer flex flex-col items-center justify-between min-h-[300px]"
          >
            <div className="absolute top-6 right-6">
              <button 
                onClick={(e) => { e.stopPropagation(); handleContext(v.ja); }} 
                className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center text-slate-500 hover:text-blue-500 hover:bg-blue-500/10 transition-all border border-white/10 group-hover:border-blue-500/30"
                title="Sensei Insights"
              >
                <i className="fas fa-brain text-[12px]"></i>
              </button>
            </div>

            <div className="flex flex-col items-center gap-4 mt-8">
              <span className="text-5xl font-black jp-font text-white drop-shadow-[0_0_20px_rgba(255,255,255,0.1)] leading-tight">{v.ja}</span>
              <span className="text-xs font-mono text-blue-500 font-black uppercase tracking-[0.4em] opacity-80">{v.romaji}</span>
            </div>

            <div className="w-full flex flex-col items-center gap-2 mb-4">
              <div className="h-px w-1/2 bg-white/5 group-hover:w-3/4 transition-all duration-700" />
              <div className="text-center space-y-1">
                <span className="text-xl font-black text-slate-100 block tracking-tight">{v.en}</span>
                <span className="text-sm font-bold text-slate-400 block opacity-90">{v.bn}</span>
              </div>
            </div>

            <div className="absolute bottom-4 opacity-0 group-hover:opacity-40 transition-opacity flex items-center gap-2">
              <i className="fas fa-volume-high text-[10px] text-blue-500"></i>
              <span className="text-[9px] font-black text-slate-500 uppercase tracking-widest">TAP TO REPLAY</span>
            </div>
          </div>
        ))}

        {tab === 'kanji' && KANJI_DATA.map((k, i) => (
          <div key={i} className="glass-panel p-8 rounded-[2.5rem] flex flex-col items-center group relative overflow-hidden transition-all hover:border-purple-500/30 hover:shadow-2xl shadow-lg border-white/5 border-b-4 border-b-white/5 hover:border-b-purple-500/50">
            <div className="absolute top-0 right-0 w-16 h-16 bg-purple-600/5 blur-2xl group-hover:bg-purple-600/10" />
            <span className="text-6xl font-black mb-6 jp-font text-white drop-shadow-md">{k.kanji}</span>
            <div className="space-y-1 text-center mb-6">
              <p className="text-xs font-black text-purple-400 uppercase tracking-widest leading-none">{k.romaji}</p>
              <p className="text-xs font-medium text-slate-500">{k.bn}</p>
            </div>
            <button onClick={() => onShowMnemonic?.(k.kanji, k.bn)} className="mt-auto w-full py-2 bg-white/5 border border-white/10 rounded-xl text-[9px] font-black uppercase tracking-widest text-slate-500 hover:bg-purple-600 hover:text-white hover:border-purple-400 transition-all shadow-md">Mnemonics</button>
          </div>
        ))}

        {tab === 'grammar' && (GRAMMAR_DATA[lesson] || []).map((g, i) => (
          <div key={i} className="col-span-full glass-panel p-10 rounded-[3.5rem] border-white/5 flex flex-col lg:flex-row gap-10 items-start hover:bg-white/[0.01] transition-all shadow-2xl border-l-4 border-l-blue-600/30">
             <div className="flex-1 space-y-6">
                <div className="inline-block px-4 py-2 bg-blue-600/10 border border-blue-500/20 rounded-2xl shadow-inner">
                   <h3 className="text-2xl font-black text-white jp-font">{g.rule}</h3>
                </div>
                <p className="text-slate-400 text-lg leading-relaxed font-medium italic">"{g.explanation}"</p>
             </div>
             <div className="flex-1 space-y-4 w-full">
                {g.examples.map((ex, j) => (
                  <div key={j} className="p-6 bg-white/[0.03] rounded-3xl border border-white/5 group hover:border-blue-500/20 transition-all shadow-md">
                    <p className="text-xl font-bold jp-font mb-1 text-white">{ex.ja}</p>
                    <p className="text-xs font-mono text-slate-500 mb-2 italic opacity-60">{ex.romaji}</p>
                    <p className="text-base font-semibold text-blue-400">{ex.meaning}</p>
                  </div>
                ))}
             </div>
          </div>
        ))}

        {tab === 'synonyms' && (
          <div className="col-span-full space-y-12">
            {challengeMode && challengeQuestion ? (
              <div className="glass-panel p-12 md:p-20 rounded-[4rem] border-purple-500/20 bg-purple-600/[0.01] animate-slide-up shadow-2xl relative overflow-hidden">
                <div className="absolute top-0 right-0 p-8 opacity-5">
                   <i className="fas fa-brain text-9xl text-purple-500"></i>
                </div>
                <div className="text-center space-y-12 relative z-10">
                  <div className="space-y-4">
                    <p className="text-purple-500 font-black text-xs uppercase tracking-[0.6em]">Identification Mission</p>
                    <h3 className="text-6xl md:text-8xl font-black text-white uppercase tracking-tighter italic leading-none">
                      Pick the {challengeQuestion.type}:
                    </h3>
                  </div>

                  <div className="flex flex-col items-center gap-6">
                    <span className="text-[8rem] md:text-[10rem] font-black jp-font text-white drop-shadow-[0_0_50px_rgba(255,255,255,0.1)] leading-none">
                      {challengeQuestion.word}
                    </span>
                    <p className="text-2xl text-slate-400 font-bold opacity-60">"{challengeQuestion.en}"</p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-4xl mx-auto">
                    {challengeOptions.map((opt, i) => (
                      <button 
                        key={i} 
                        onClick={() => handleChallengeAnswer(opt)}
                        disabled={!!challengeFeedback}
                        className={`p-10 rounded-[3rem] text-4xl font-black transition-all border-4 shadow-xl active:scale-95 ${
                          challengeFeedback === 'correct' && (challengeQuestion.type === 'synonym' ? opt === challengeQuestion.synonym : opt === challengeQuestion.antonym)
                          ? 'border-emerald-500 bg-emerald-500/10 text-emerald-500'
                          : challengeFeedback === 'wrong' && opt === challengeQuestion.word 
                          ? 'border-rose-600 bg-rose-600/10 text-rose-600'
                          : 'border-white/5 bg-white/[0.03] hover:border-purple-500/40 text-slate-400 hover:text-white'
                        }`}
                      >
                        {opt}
                      </button>
                    ))}
                  </div>

                  {challengeFeedback && (
                    <div className={`text-2xl font-black uppercase tracking-[0.4em] animate-bounce ${challengeFeedback === 'correct' ? 'text-emerald-500' : 'text-rose-500'}`}>
                      {challengeFeedback === 'correct' ? 'SEIKAI identified' : 'System misalignment'}
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8 animate-slide-up">
                <div className="space-y-6">
                  <h3 className="text-xl font-black uppercase text-blue-500 tracking-widest flex items-center gap-3">
                    <i className="fas fa-equals"></i> Lexical Synonyms
                  </h3>
                  {SYNONYM_DATA.map((s, i) => {
                    const id = `syn-${i}`;
                    const isRevealed = !drillMode || revealedPairs[id];
                    return (
                      <div 
                        key={i} 
                        onClick={() => drillMode && toggleReveal(id)}
                        className={`glass-panel p-8 rounded-[2.5rem] border-white/5 flex flex-col sm:flex-row items-center justify-between gap-6 hover:bg-blue-600/5 transition-all shadow-xl group border-l-4 border-l-blue-500/20 ${drillMode && !isRevealed ? 'cursor-help' : ''}`}
                      >
                        <div className="flex items-center gap-6">
                            <div className="text-center">
                              <button onClick={(e) => { e.stopPropagation(); speak(s.word); }} className="text-2xl font-black jp-font text-white hover:text-blue-500 transition-colors">{s.word}</button>
                              <p className="text-[10px] font-mono text-slate-500 uppercase mt-1">Base</p>
                            </div>
                            <i className="fas fa-arrows-left-right text-blue-600/30 group-hover:text-blue-600 transition-colors"></i>
                            <div className={`text-center transition-all duration-500 ${!isRevealed ? 'blur-md opacity-20 scale-90' : ''}`}>
                              <button onClick={(e) => { e.stopPropagation(); speak(s.synonym); }} className="text-2xl font-black jp-font text-white hover:text-blue-500 transition-colors">{s.synonym}</button>
                              <p className="text-[10px] font-mono text-slate-500 uppercase mt-1">Synonym</p>
                            </div>
                        </div>
                        <div className={`text-center sm:text-right transition-all duration-500 ${!isRevealed ? 'blur-md opacity-20 scale-90' : ''}`}>
                            <p className="text-lg font-black text-slate-100">{s.en}</p>
                            <p className="text-sm font-bold text-blue-400">{s.bn}</p>
                        </div>
                      </div>
                    );
                  })}
                </div>
                <div className="space-y-6">
                  <h3 className="text-xl font-black uppercase text-rose-500 tracking-widest flex items-center gap-3">
                    <i className="fas fa-not-equal"></i> Binary Antonyms
                  </h3>
                  {ANTONYM_DATA.map((a, i) => {
                    const id = `ant-${i}`;
                    const isRevealed = !drillMode || revealedPairs[id];
                    return (
                      <div 
                        key={i} 
                        onClick={() => drillMode && toggleReveal(id)}
                        className={`glass-panel p-8 rounded-[2.5rem] border-white/5 flex flex-col sm:flex-row items-center justify-between gap-6 hover:bg-rose-600/5 transition-all shadow-xl group border-l-4 border-l-rose-500/20 ${drillMode && !isRevealed ? 'cursor-help' : ''}`}
                      >
                        <div className="flex items-center gap-6">
                            <div className="text-center">
                              <button onClick={(e) => { e.stopPropagation(); speak(a.word); }} className="text-2xl font-black jp-font text-white hover:text-rose-500 transition-colors">{a.word}</button>
                              <p className="text-[10px] font-mono text-slate-500 uppercase mt-1">Base</p>
                            </div>
                            <i className="fas fa-bolt text-rose-600/30 group-hover:text-rose-600 transition-colors"></i>
                            <div className={`text-center transition-all duration-500 ${!isRevealed ? 'blur-md opacity-20 scale-90' : ''}`}>
                              <button onClick={(e) => { e.stopPropagation(); speak(a.antonym); }} className="text-2xl font-black jp-font text-white hover:text-rose-500 transition-colors">{a.antonym}</button>
                              <p className="text-[10px] font-mono text-slate-500 uppercase mt-1">Antonym</p>
                            </div>
                        </div>
                        <div className={`text-center sm:text-right transition-all duration-500 ${!isRevealed ? 'blur-md opacity-20 scale-90' : ''}`}>
                            <p className="text-lg font-black text-slate-100">{a.en}</p>
                            <p className="text-sm font-bold text-rose-400">{a.bn}</p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        )}

        {tab === 'counting' && Object.entries(COUNTING_DATA).map(([category, items]) => (
          <div key={category} className="col-span-full space-y-6">
             <h3 className="text-xl font-black uppercase text-indigo-400 tracking-widest border-l-4 border-indigo-600 pl-4">{category} Counters</h3>
             <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {items.map((item, i) => (
                  <div key={i} className="glass-panel p-8 rounded-[2.5rem] border-white/5 flex items-center justify-between hover:border-indigo-500/30 transition-all shadow-xl bg-white/[0.01] relative overflow-hidden">
                     <div className="absolute inset-0 washi-grid opacity-[0.03] pointer-events-none" />
                     <div className="relative z-10 flex flex-col">
                        <span className="text-3xl font-black jp-font text-white">{item.ja}</span>
                        <span className="text-[10px] font-mono text-indigo-400 uppercase tracking-widest mt-1 italic">{item.romaji}</span>
                        <span className="text-lg font-bold text-slate-400 mt-4">{item.bn}</span>
                     </div>
                     <button onClick={() => speak(item.ja)} className="w-14 h-14 rounded-2xl bg-indigo-600/10 flex items-center justify-center text-indigo-500 hover:bg-indigo-600 hover:text-white transition-all shadow-inner relative z-10">
                        <i className="fas fa-volume-up text-xl"></i>
                     </button>
                  </div>
                ))}
             </div>
          </div>
        ))}

        {tab === 'listening' && (
          <div className="col-span-full grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {LISTENING_DATA.map((l, i) => (
              <button 
                key={i} 
                onClick={() => speak(l.ja)} 
                className="glass-panel p-10 rounded-[3.5rem] border-white/5 hover:bg-blue-600/5 hover:border-blue-500/20 transition-all shadow-2xl flex flex-col items-center text-center group relative overflow-hidden"
              >
                <div className="absolute top-0 right-0 w-24 h-24 bg-blue-600/5 blur-3xl group-hover:bg-blue-600/15 transition-all" />
                <div className="w-20 h-20 rounded-[2rem] bg-blue-600/10 flex items-center justify-center text-blue-500 mb-8 border border-blue-500/10 shadow-lg group-hover:scale-110 transition-transform">
                   <i className="fas fa-ear-listen text-3xl"></i>
                </div>
                <span className="text-[10px] font-black text-slate-500 uppercase tracking-[0.5em] mb-4">{l.situation}</span>
                <h4 className="text-3xl font-black jp-font text-white mb-2 leading-tight">{l.ja}</h4>
                <p className="text-xs font-mono text-blue-400 opacity-60 mb-8 italic tracking-widest">{l.romaji}</p>
                <div className="h-px w-full bg-white/5 mb-8" />
                <p className="text-lg font-bold text-slate-400">{l.bn}</p>
                <div className="mt-8 flex items-center gap-3 text-blue-500 font-black text-[10px] uppercase tracking-widest opacity-0 group-hover:opacity-100 transition-all">
                  <span className="animate-pulse">Analyzing audio context</span>
                  <i className="fas fa-bolt"></i>
                </div>
              </button>
            ))}
          </div>
        )}
      </div>

      {contextItem && (
        <div className="fixed inset-0 z-[2000] flex items-center justify-center p-4 bg-black/90 backdrop-blur-md">
           <div className="w-full max-w-2xl glass-panel p-10 rounded-[3rem] space-y-8 animate-slide-up shadow-[0_0_100px_rgba(58,134,255,0.1)] border-white/10">
              <div className="flex justify-between items-center">
                 <h3 className="text-3xl font-black text-white tracking-tighter">SENSEI INSIGHTS</h3>
                 <button onClick={() => setContextItem(null)} className="text-slate-500 hover:text-white transition-colors"><i className="fas fa-times text-xl"></i></button>
              </div>
              <div className="space-y-6">
                 <div className="flex items-center gap-4">
                    <span className="text-5xl jp-font font-black text-blue-500 drop-shadow-sm">{contextItem.word}</span>
                    <button onClick={() => speak(contextItem.word)} className="w-12 h-12 rounded-xl bg-blue-600/20 flex items-center justify-center text-blue-500 shadow-inner"><i className="fas fa-volume-up text-xl"></i></button>
                 </div>
                 {loadingContext ? (
                    <div className="h-40 bg-white/5 rounded-3xl animate-pulse" />
                 ) : (
                    <div className="space-y-6 animate-slide-up">
                       <p className="text-xl text-slate-300 leading-relaxed font-medium italic">"{contextItem.data.text}"</p>
                       <div className="pt-6 border-t border-white/5">
                          <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-4 opacity-60">Verified Sources</p>
                          <div className="space-y-3">
                            {(contextItem.data.sources || []).map((s: any, idx: number) => (
                               <a key={idx} href={s.web?.uri} target="_blank" className="block p-4 bg-white/5 rounded-2xl hover:bg-blue-600/10 transition-colors border border-transparent hover:border-blue-500/20 group">
                                  <p className="text-sm font-bold text-white mb-1 group-hover:text-blue-400 transition-colors">{s.web?.title}</p>
                                  <p className="text-[10px] text-blue-500/60 truncate font-mono">{s.web?.uri}</p>
                               </a>
                            ))}
                          </div>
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