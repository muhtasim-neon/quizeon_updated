
import React, { useState, useEffect, useMemo } from 'react';
import { GoogleGenAI } from "@google/genai";
import { VOCAB_DATA, KANJI_DATA, GRAMMAR_DATA } from '../constants';

interface JLPTSimulatorProps {
  onClose: () => void;
  onXP: (x: number) => void;
}

type ExamStage = 'intro' | 'testing' | 'analyzing' | 'results';

const JLPTSimulator: React.FC<JLPTSimulatorProps> = ({ onClose, onXP }) => {
  const [stage, setStage] = useState<ExamStage>('intro');
  const [timer, setTimer] = useState(600); // 10 minutes
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [aiAnalysis, setAiAnalysis] = useState<string>('');

  const speak = (text: string) => {
    const u = new SpeechSynthesisUtterance(text);
    u.lang = 'ja-JP';
    u.rate = 0.8;
    window.speechSynthesis.speak(u);
  };

  const examPool = useMemo(() => {
    const vPool = Object.values(VOCAB_DATA.minna).flat().sort(() => 0.5 - Math.random()).slice(0, 6);
    const kPool = KANJI_DATA.sort(() => 0.5 - Math.random()).slice(0, 6);
    const gPool = Object.values(GRAMMAR_DATA).flat().sort(() => 0.5 - Math.random()).slice(0, 4);
    const lPool = Object.values(VOCAB_DATA.minna).flat().sort(() => 0.5 - Math.random()).slice(0, 4);
    
    return [
      ...vPool.map(i => ({ type: 'Vocabulary', q: i.ja, target: i.en, pool: vPool, display: i.ja, isAudio: false })),
      ...kPool.map(i => ({ type: 'Kanji', q: i.kanji, target: i.romaji, pool: kPool, display: i.kanji, isAudio: false })),
      ...gPool.map(i => ({ type: 'Grammar', q: i.rule, target: i.explanation, pool: gPool, display: i.rule, isAudio: false })),
      ...lPool.map(i => ({ type: 'Listening', q: i.ja, target: i.en, pool: lPool, display: '🔈 Tap to Listen', isAudio: true }))
    ].sort(() => 0.5 - Math.random());
  }, []);

  const currentQuestion = examPool[currentIdx];

  const currentOptions = useMemo(() => {
    if (!currentQuestion) return [];
    const correct = currentQuestion.target;
    const others = currentQuestion.pool
      .filter((i: any) => (i.en || i.romaji || i.explanation) !== correct)
      .map((i: any) => i.en || i.romaji || i.explanation)
      .sort(() => 0.5 - Math.random())
      .slice(0, 3);
    return [...others, correct].sort(() => 0.5 - Math.random());
  }, [currentQuestion]);

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (stage === 'testing' && timer > 0) {
      interval = setInterval(() => setTimer(t => t - 1), 1000);
    } else if (timer === 0 && stage === 'testing') {
      finishExam();
    }
    return () => clearInterval(interval);
  }, [stage, timer]);

  const finishExam = async () => {
    setStage('analyzing');
    let correctCount = 0;
    const errors: any[] = [];
    examPool.forEach((q, i) => {
      if (answers[i] === q.target) correctCount++;
      else errors.push({ type: q.type, q: q.q, selected: answers[i] || 'None', correct: q.target });
    });

    const finalScore = Math.round((correctCount / examPool.length) * 100);
    onXP(finalScore * 10);
    
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: `Analyze JLPT N5 Mock Exam: Score ${finalScore}%. Mistakes: ${JSON.stringify(errors)}. 1. Brief summary. 2. 3 short recommendations.`,
      });
      setAiAnalysis(response.text || 'Drill core vocabulary to improve baseline accuracy.');
    } catch (e) {
      setAiAnalysis('Analysis unavailable offline. Review mistakes manually.');
    }
    setStage('results');
  };

  const handleSelect = (opt: string) => {
    setAnswers(prev => ({ ...prev, [currentIdx]: opt }));
    if (currentIdx < examPool.length - 1) {
      setCurrentIdx(i => i + 1);
    }
  };

  return (
    <div className="min-h-screen-safe bg-[#0b0e14] flex flex-col p-4 md:p-12 animate-slide-up relative overflow-hidden">
      <header className="flex flex-col sm:flex-row justify-between items-center mb-8 md:mb-16 relative z-10 gap-6">
        <div className="flex items-center gap-4 md:gap-6 w-full sm:w-auto">
          <button onClick={onClose} className="w-12 h-12 md:w-14 md:h-14 glass-panel rounded-xl md:rounded-2xl flex items-center justify-center text-slate-500 hover:text-white transition-all shadow-xl active:scale-90">
            <i className="fas fa-arrow-left"></i>
          </button>
          <div className="min-w-0">
            <h2 className="text-2xl md:text-4xl font-black uppercase text-white tracking-tighter truncate">JLPT SIM</h2>
            <p className="text-[9px] md:text-[10px] font-black text-indigo-500 uppercase tracking-[0.4em] mt-1 opacity-70">N5 Simulation</p>
          </div>
        </div>

        {stage === 'testing' && (
          <div className="glass-panel w-full sm:w-auto px-6 py-3 rounded-2xl flex items-center justify-center gap-6 md:gap-8 shadow-2xl border-white/5">
            <div className="text-center">
              <p className="text-[8px] md:text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1 opacity-60">Time</p>
              <p className={`text-xl md:text-3xl font-black font-mono ${timer < 120 ? 'text-rose-500 animate-pulse' : 'text-white'}`}>
                {Math.floor(timer / 60)}:{String(timer % 60).padStart(2, '0')}
              </p>
            </div>
            <div className="h-8 w-px bg-white/10 opacity-30"></div>
            <div className="text-center">
              <p className="text-[8px] md:text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1 opacity-60">Queue</p>
              <p className="text-xl md:text-3xl font-black font-mono text-indigo-500">{examPool.length - currentIdx}</p>
            </div>
          </div>
        )}
      </header>

      <div className="flex-1 flex flex-col items-center justify-center max-w-5xl mx-auto w-full relative z-10 px-2">
        {stage === 'intro' && (
          <div className="text-center space-y-10 md:space-y-12 animate-slide-up px-4">
            <div className="w-24 h-24 md:w-40 md:h-40 rounded-[2rem] md:rounded-[3.5rem] bg-indigo-600/10 border-4 border-indigo-500/20 flex items-center justify-center text-indigo-500 mx-auto shadow-2xl mb-8 md:mb-12">
               <i className="fas fa-file-signature text-4xl md:text-7xl"></i>
            </div>
            <div className="space-y-4">
              <h3 className="text-5xl md:text-7xl font-black text-white uppercase tracking-tighter">EXAM HALL</h3>
              <p className="text-slate-400 text-base md:text-xl font-medium max-w-xl mx-auto leading-relaxed italic">
                A timed assessment covering Vocabulary, Kanji, Grammar, and Listening Section. Analyze your readiness for N5.
              </p>
            </div>
            <div className="pt-6">
               <button onClick={() => setStage('testing')} className="w-full sm:w-auto px-16 md:px-24 py-5 md:py-8 bg-indigo-600 text-white font-black rounded-2xl md:rounded-[2.5rem] hover:scale-105 active:scale-95 transition-all shadow-2xl shadow-indigo-600/40 text-xl md:text-2xl uppercase tracking-widest border border-indigo-400/30">BEGIN SESSION</button>
            </div>
          </div>
        )}

        {stage === 'testing' && (
          <div className="w-full space-y-10 md:space-y-16 animate-slide-up">
            <div className="text-center space-y-6 md:space-y-8">
               <div className="inline-block px-5 py-2 rounded-full bg-indigo-600/10 border border-indigo-500/20 text-[10px] md:text-[11px] font-black text-indigo-500 uppercase tracking-widest shadow-inner">
                 Section: {currentQuestion.type}
               </div>
               
               <div className="min-h-[160px] md:min-h-[200px] flex items-center justify-center">
                 {currentQuestion.isAudio ? (
                   <button onClick={() => speak(currentQuestion.q)} className="w-40 h-40 md:w-48 md:h-48 rounded-[2rem] md:rounded-[4rem] bg-indigo-600/10 border-4 border-indigo-500/20 flex items-center justify-center text-indigo-500 mx-auto group hover:scale-105 active:scale-95 transition-all shadow-2xl">
                      <i className="fas fa-volume-high text-5xl md:text-6xl group-hover:animate-pulse"></i>
                   </button>
                 ) : (
                   <h3 className="text-5xl sm:text-8xl md:text-[12rem] font-black jp-font text-white drop-shadow-[0_0_40px_rgba(255,255,255,0.1)] leading-tight tracking-tight px-4 transition-all">
                     {currentQuestion.display}
                   </h3>
                 )}
               </div>
               <p className="text-slate-500 font-black uppercase tracking-[0.3em] text-[10px] md:text-xs opacity-50">Select correct variant</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 md:gap-6">
               {currentOptions.map((opt, i) => (
                 <button
                   key={i}
                   onClick={() => handleSelect(opt)}
                   className={`
                    p-6 md:p-12 rounded-2xl md:rounded-[3.5rem] text-lg md:text-2xl font-black transition-all border-4 text-center active:scale-[0.98]
                    ${answers[currentIdx] === opt 
                      ? 'border-indigo-500 bg-indigo-500/20 text-white shadow-2xl' 
                      : 'border-white/5 bg-white/[0.03] hover:border-indigo-500/30 text-slate-400 hover:text-white'}
                   `}
                 >
                   {opt}
                 </button>
               ))}
            </div>

            <div className="flex flex-col sm:flex-row justify-between items-center pt-8 md:pt-12 border-t border-white/5 gap-6">
               <button 
                 disabled={currentIdx === 0}
                 onClick={() => setCurrentIdx(i => i - 1)}
                 className="w-full sm:w-auto px-10 py-4 glass-panel rounded-xl text-slate-500 hover:text-white disabled:opacity-20 transition-all font-black uppercase tracking-widest text-xs"
               >
                 <i className="fas fa-chevron-left mr-3"></i> PREVIOUS
               </button>
               <div className="flex items-center gap-2 overflow-x-auto max-w-[150px] no-scrollbar">
                 {examPool.map((_, i) => (
                    <div key={i} className={`h-1.5 shrink-0 rounded-full transition-all ${i === currentIdx ? 'w-6 bg-indigo-500' : 'w-1.5 bg-white/10'}`} />
                 ))}
               </div>
               {currentIdx === examPool.length - 1 ? (
                 <button onClick={finishExam} className="w-full sm:w-auto px-12 py-5 bg-emerald-600 text-white font-black rounded-2xl hover:scale-105 active:scale-95 transition-all shadow-2xl shadow-emerald-600/30 text-base md:text-lg uppercase tracking-widest ring-2 ring-emerald-500/20">SUBMIT EXAM</button>
               ) : (
                 <button onClick={() => setCurrentIdx(i => i + 1)} className="w-full sm:w-auto px-10 py-4 glass-panel rounded-xl text-slate-400 hover:text-white transition-all font-black uppercase tracking-widest text-xs active:scale-95">NEXT <i className="fas fa-chevron-right ml-3"></i></button>
               )}
            </div>
          </div>
        )}

        {stage === 'analyzing' && (
          <div className="text-center space-y-10 md:space-y-12">
             <div className="w-24 h-24 md:w-32 md:h-32 border-[10px] md:border-[12px] border-indigo-500/10 border-t-indigo-500 rounded-full animate-spin mx-auto shadow-2xl"></div>
             <div className="space-y-3">
                <h3 className="text-3xl md:text-4xl font-black uppercase text-white tracking-tight">GRADING SESSION...</h3>
                <p className="text-slate-500 font-black uppercase tracking-widest text-xs md:text-sm animate-pulse opacity-60">Sensei is mapping your proficiency profile</p>
             </div>
          </div>
        )}

        {stage === 'results' && (
          <div className="w-full space-y-10 md:space-y-12 animate-slide-up px-2">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 md:gap-8">
               <div className="lg:col-span-1 glass-panel p-8 md:p-12 rounded-[2rem] md:rounded-[4rem] text-center flex flex-col justify-center border-white/5 relative overflow-hidden shadow-2xl">
                  <div className="absolute top-0 left-0 w-full h-1.5 bg-indigo-500" />
                  <p className="text-[10px] md:text-[11px] font-black text-slate-500 uppercase tracking-widest mb-6 opacity-60">Total Yield</p>
                  <div className="text-8xl md:text-[10rem] font-black text-indigo-500 leading-none mb-6 drop-shadow-xl">
                    {Math.round((examPool.filter((q,i) => answers[i] === q.target).length / examPool.length) * 100)}%
                  </div>
                  <div className="inline-block px-8 py-3 rounded-full bg-white/5 border border-white/10 text-base md:text-xl font-black uppercase tracking-widest text-white mx-auto shadow-inner">
                    {Math.round((examPool.filter((q,i) => answers[i] === q.target).length / examPool.length) * 100) >= 70 ? 'PASS CERTIFIED' : 'REVIEW REQUIRED'}
                  </div>
               </div>
               
               <div className="lg:col-span-2 glass-panel p-8 md:p-12 rounded-[2rem] md:rounded-[4rem] border-indigo-500/20 bg-indigo-600/[0.02] flex flex-col shadow-2xl">
                  <h4 className="text-xl md:text-2xl font-black mb-6 md:mb-8 uppercase tracking-tighter flex items-center gap-3">
                    <i className="fas fa-brain text-indigo-500"></i> Sensei's Diagnostics
                  </h4>
                  <div className="text-slate-300 leading-relaxed font-medium whitespace-pre-line text-sm md:text-lg italic bg-white/5 p-6 md:p-8 rounded-2xl md:rounded-3xl border border-white/5 flex-1 shadow-inner opacity-90">
                     "{aiAnalysis}"
                  </div>
               </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-4 md:gap-6 justify-center pt-6 md:pt-8">
               <button onClick={() => setStage('intro')} className="w-full sm:w-auto px-12 md:px-16 py-5 md:py-7 glass-panel text-white font-black rounded-2xl md:rounded-3xl border border-white/10 hover:bg-white/10 transition-all uppercase tracking-widest text-base md:text-lg active:scale-95">NEW SIMULATION</button>
               <button onClick={onClose} className="w-full sm:w-auto px-12 md:px-20 py-5 md:py-7 bg-indigo-600 text-white font-black rounded-2xl md:rounded-3xl hover:scale-105 active:scale-95 transition-all shadow-2xl uppercase tracking-widest text-base md:text-lg">ARCADE EXIT</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default JLPTSimulator;
