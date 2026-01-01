
import React, { useState, useEffect, useMemo } from 'react';
import { GoogleGenAI } from "@google/genai";
import { VOCAB_DATA, KANJI_DATA, GRAMMAR_DATA } from '../constants';

interface JLPTSimulatorProps {
  onClose: () => void;
}

type ExamStage = 'intro' | 'testing' | 'analyzing' | 'results';

const JLPTSimulator: React.FC<JLPTSimulatorProps> = ({ onClose }) => {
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

  // Exam Configuration: 20 mixed questions including Listening
  const examPool = useMemo(() => {
    const vPool = Object.values(VOCAB_DATA.minna).flat().sort(() => 0.5 - Math.random()).slice(0, 6);
    const kPool = KANJI_DATA.sort(() => 0.5 - Math.random()).slice(0, 6);
    const gPool = Object.values(GRAMMAR_DATA).flat().sort(() => 0.5 - Math.random()).slice(0, 4);
    const lPool = Object.values(VOCAB_DATA.minna).flat().sort(() => 0.5 - Math.random()).slice(0, 4);
    
    // Fix: Explicitly added isAudio: false to non-listening items to fix TypeScript union type inference error
    return [
      ...vPool.map(i => ({ type: 'Vocabulary', q: i.ja, target: i.en, pool: vPool, display: i.ja, isAudio: false })),
      ...kPool.map(i => ({ type: 'Kanji', q: i.kanji, target: i.romaji, pool: kPool, display: i.kanji, isAudio: false })),
      ...gPool.map(i => ({ type: 'Grammar', q: i.rule, target: i.explanation, pool: gPool, display: i.rule, isAudio: false })),
      ...lPool.map(i => ({ type: 'Listening', q: i.ja, target: i.en, pool: lPool, display: '🔈 Click to Listen', isAudio: true }))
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
    
    try {
      // Fix: Initializing GoogleGenAI with process.env.API_KEY directly as per guidelines
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: `Analyze these JLPT N5 Simulator results: Score ${finalScore}%. Mistakes: ${JSON.stringify(errors)}. 
        1. Give a summary of strengths/weaknesses.
        2. Provide 3 study recommendations referencing "Arcade Arena", "Learning Hub", or "Writing Lab".
        Format: Return text with clear bullet points.`,
      });
      setAiAnalysis(response.text || 'Great attempt! Keep practicing core vocabulary.');
    } catch (e) {
      setAiAnalysis('Gemini Sensei is offline, but your data is ready! Review the breakdown below.');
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
    <div className="min-h-screen flex flex-col p-6 md:p-12 animate-slide-up relative">
      <header className="flex justify-between items-center mb-16 relative z-10">
        <div className="flex items-center gap-6">
          <button onClick={onClose} className="w-14 h-14 glass-panel rounded-2xl flex items-center justify-center text-slate-500 hover:text-white transition-all shadow-xl">
            <i className="fas fa-arrow-left"></i>
          </button>
          <div>
            <h2 className="text-4xl font-black uppercase text-white tracking-tighter">JLPT SIMULATOR</h2>
            <p className="text-[10px] font-black text-indigo-500 uppercase tracking-[0.5em] mt-1">JLPT সিমুলেটর - N5 Mock Exam</p>
          </div>
        </div>

        {stage === 'testing' && (
          <div className="glass-panel px-8 py-4 rounded-3xl flex items-center gap-8 shadow-2xl border-white/5">
            <div className="text-center">
              <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">Time Limit</p>
              <p className={`text-3xl font-black font-mono ${timer < 120 ? 'text-rose-500 animate-pulse' : 'text-white'}`}>
                {Math.floor(timer / 60)}:{String(timer % 60).padStart(2, '0')}
              </p>
            </div>
            <div className="h-10 w-px bg-white/10"></div>
            <div className="text-center">
              <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">Items Remaining</p>
              <p className="text-3xl font-black font-mono text-indigo-500">{examPool.length - currentIdx}</p>
            </div>
          </div>
        )}
      </header>

      <div className="flex-1 flex flex-col items-center justify-center max-w-5xl mx-auto w-full relative z-10">
        {stage === 'intro' && (
          <div className="text-center space-y-12 animate-slide-up">
            <div className="w-40 h-40 rounded-[3.5rem] bg-indigo-600/10 border-4 border-indigo-500/20 flex items-center justify-center text-indigo-500 mx-auto shadow-2xl mb-12">
               <i className="fas fa-file-signature text-7xl"></i>
            </div>
            <div className="space-y-4">
              <h3 className="text-7xl font-black text-white uppercase tracking-tighter">Enter Exam Hall</h3>
              <p className="text-slate-400 text-xl font-medium max-w-2xl mx-auto leading-relaxed">
                A professional 20-question N5 assessment covering Vocabulary, Kanji, Grammar, and Listening. Results analyzed by Gemini Sensei.
              </p>
            </div>
            <div className="pt-8">
               <button onClick={() => setStage('testing')} className="px-24 py-8 bg-indigo-600 text-white font-black rounded-[2.5rem] hover:scale-105 transition-all shadow-2xl shadow-indigo-600/40 text-2xl uppercase tracking-widest border border-indigo-400/30">BEGIN SIMULATION</button>
            </div>
          </div>
        )}

        {stage === 'testing' && (
          <div className="w-full space-y-16 animate-slide-up">
            <div className="text-center space-y-8">
               <div className="inline-block px-6 py-2 rounded-full bg-indigo-600/10 border border-indigo-500/20 text-[11px] font-black text-indigo-500 uppercase tracking-widest">
                 Section: {currentQuestion.type}
               </div>
               
               {/* Fixed isAudio check by ensuring the property exists on all union members in examPool */}
               {currentQuestion.isAudio ? (
                 <button onClick={() => speak(currentQuestion.q)} className="w-48 h-48 rounded-[4rem] bg-indigo-600/10 border-4 border-indigo-500/20 flex items-center justify-center text-indigo-500 mx-auto group hover:scale-105 transition-all shadow-2xl">
                    <i className="fas fa-volume-high text-6xl group-hover:animate-pulse"></i>
                 </button>
               ) : (
                 <h3 className="text-[10rem] md:text-[12rem] font-black jp-font text-white drop-shadow-[0_0_40px_rgba(255,255,255,0.1)] leading-none">
                   {currentQuestion.display}
                 </h3>
               )}
               <p className="text-slate-500 font-black uppercase tracking-[0.4em] text-xs">Analyze and select correct variant</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
               {currentOptions.map((opt, i) => (
                 <button
                   key={i}
                   onClick={() => handleSelect(opt)}
                   className={`
                    p-12 rounded-[3.5rem] text-2xl font-black transition-all border-4 text-center
                    ${answers[currentIdx] === opt 
                      ? 'border-indigo-500 bg-indigo-500/20 text-white shadow-2xl' 
                      : 'border-white/5 bg-white/[0.03] hover:border-indigo-500/30 text-slate-400 hover:text-white'}
                   `}
                 >
                   {opt}
                 </button>
               ))}
            </div>

            <div className="flex justify-between items-center pt-12 border-t border-white/5">
               <button 
                 disabled={currentIdx === 0}
                 onClick={() => setCurrentIdx(i => i - 1)}
                 className="px-12 py-5 glass-panel rounded-2xl text-slate-500 hover:text-white disabled:opacity-20 transition-all font-black uppercase tracking-widest text-sm"
               >
                 <i className="fas fa-chevron-left mr-3"></i> PREVIOUS
               </button>
               <div className="flex items-center gap-2">
                 {examPool.map((_, i) => (
                    <div key={i} className={`h-1.5 rounded-full transition-all ${i === currentIdx ? 'w-8 bg-indigo-500' : 'w-2 bg-white/10'}`} />
                 ))}
               </div>
               {currentIdx === examPool.length - 1 ? (
                 <button onClick={finishExam} className="px-16 py-6 bg-emerald-600 text-white font-black rounded-3xl hover:scale-105 transition-all shadow-2xl shadow-emerald-600/30 text-lg uppercase tracking-widest">SUBMIT EXAM</button>
               ) : (
                 <button onClick={() => setCurrentIdx(i => i + 1)} className="px-12 py-5 glass-panel rounded-2xl text-slate-400 hover:text-white transition-all font-black uppercase tracking-widest text-sm">NEXT <i className="fas fa-chevron-right ml-3"></i></button>
               )}
            </div>
          </div>
        )}

        {stage === 'analyzing' && (
          <div className="text-center space-y-12">
             <div className="w-32 h-32 border-[12px] border-indigo-500/10 border-t-indigo-500 rounded-full animate-spin mx-auto shadow-2xl"></div>
             <div className="space-y-2">
                <h3 className="text-4xl font-black uppercase text-white">Grading Simulation...</h3>
                <p className="text-slate-500 font-black uppercase tracking-[0.4em] animate-pulse">Gemini Sensei is evaluating your performance data</p>
             </div>
          </div>
        )}

        {stage === 'results' && (
          <div className="w-full space-y-12 animate-slide-up">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
               <div className="lg:col-span-1 glass-panel p-12 rounded-[4rem] text-center flex flex-col justify-center border-white/5 relative overflow-hidden shadow-2xl">
                  <div className="absolute top-0 left-0 w-full h-2 bg-indigo-500" />
                  <p className="text-[11px] font-black text-slate-500 uppercase tracking-widest mb-6">Aggregate Accuracy</p>
                  <div className="text-[10rem] font-black text-indigo-500 leading-none mb-4">
                    {Math.round((examPool.filter((q,i) => answers[i] === q.target).length / examPool.length) * 100)}%
                  </div>
                  <div className="inline-block px-6 py-2 rounded-full bg-white/5 border border-white/10 text-xl font-bold uppercase tracking-widest text-white mx-auto">
                    {Math.round((examPool.filter((q,i) => answers[i] === q.target).length / examPool.length) * 100) >= 70 ? 'Passed' : 'Needs Review'}
                  </div>
               </div>
               
               <div className="lg:col-span-2 glass-panel p-12 rounded-[4rem] border-indigo-500/20 bg-indigo-600/[0.02] flex flex-col shadow-2xl">
                  <h4 className="text-2xl font-black mb-8 uppercase tracking-tighter flex items-center gap-3">
                    <i className="fas fa-brain text-indigo-500"></i> Sensei's Proficiency Mapping
                  </h4>
                  <div className="text-slate-300 leading-relaxed font-medium whitespace-pre-line text-lg italic bg-white/5 p-8 rounded-3xl border border-white/5 flex-1">
                     "{aiAnalysis}"
                  </div>
               </div>
            </div>

            <div className="flex gap-6 justify-center pt-8">
               <button onClick={() => setStage('intro')} className="px-16 py-7 glass-panel text-white font-black rounded-3xl border border-white/5 hover:bg-white/10 transition-all uppercase tracking-widest text-lg">RETRY SIMULATION</button>
               <button onClick={onClose} className="px-20 py-7 bg-indigo-600 text-white font-black rounded-3xl hover:scale-105 transition-all shadow-2xl uppercase tracking-widest text-lg">ARCADE ARENA</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default JLPTSimulator;
