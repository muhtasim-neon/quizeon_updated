
import React, { useState, useEffect, useCallback } from 'react';

interface QuizPageProps {
  type: 'vocab' | 'kanji';
  pool: any[];
  title: string;
  onClose: () => void;
  onMistake: (item: any) => void;
  onXP: (x: number) => void;
}

const QuizPage: React.FC<QuizPageProps> = ({ type, pool, title, onClose, onMistake, onXP }) => {
  const [shuffledPool, setShuffledPool] = useState(() => [...pool].sort(() => Math.random() - 0.5));
  const [currentIdx, setCurrentIdx] = useState(0);
  const [options, setOptions] = useState<any[]>([]);
  const [score, setScore] = useState(0);
  const [lives, setLives] = useState(3);
  const [feedback, setFeedback] = useState<{ correct: boolean, target: any } | null>(null);
  const [selected, setSelected] = useState<any>(null);

  const generateQuestion = useCallback(() => {
    if (shuffledPool.length === 0) return;
    
    let idx = currentIdx;
    if (idx >= shuffledPool.length) {
      const reshuffled = [...pool].sort(() => Math.random() - 0.5);
      setShuffledPool(reshuffled);
      idx = 0;
      setCurrentIdx(0);
    }

    const correct = shuffledPool[idx];
    const distractors = [...pool]
      .filter(item => (item.ja || item.kanji) !== (correct.ja || correct.kanji))
      .sort(() => Math.random() - 0.5)
      .slice(0, 3);
    
    setOptions([...distractors, correct].sort(() => Math.random() - 0.5));
    setFeedback(null);
    setSelected(null);
  }, [currentIdx, shuffledPool, pool]);

  useEffect(() => {
    if (lives > 0) generateQuestion();
  }, [generateQuestion, lives]);

  const handleAnswer = (opt: any) => {
    if (feedback) return;
    setSelected(opt);
    const correct = shuffledPool[currentIdx];
    const isCorrect = opt === correct;

    if (isCorrect) {
      setScore(s => s + 10);
      onXP(10);
      setFeedback({ correct: true, target: correct });
      new Audio('https://assets.mixkit.co/sfx/preview/mixkit-correct-answer-tone-2870.mp3').play().catch(()=>{});
    } else {
      setLives(l => l - 1);
      setFeedback({ correct: false, target: correct });
      onMistake(correct);
      new Audio('https://assets.mixkit.co/sfx/preview/mixkit-wrong-answer-fail-notification-946.mp3').play().catch(()=>{});
    }

    setTimeout(() => {
      if (lives > (isCorrect ? 0 : 1)) {
        setCurrentIdx(i => i + 1);
      }
    }, 1500);
  };

  const item = shuffledPool[currentIdx];

  return (
    <div className="min-h-screen-safe bg-[#0b0e14] flex flex-col p-6 md:p-12 relative overflow-hidden">
      <header className="flex flex-col md:flex-row justify-between items-center mb-12 md:mb-20 relative z-10 gap-8">
        <div className="flex items-center gap-8 w-full md:w-auto">
           <button onClick={onClose} className="w-16 h-16 glass-panel rounded-3xl flex items-center justify-center text-slate-500 hover:text-white transition-all active:scale-90 shadow-2xl border-white/10"><i className="fas fa-arrow-left"></i></button>
           <div className="min-w-0">
             <h2 className="text-3xl md:text-5xl font-black uppercase text-white tracking-tighter truncate leading-none">{title}</h2>
             <p className="text-[10px] md:text-[11px] font-black text-blue-500 uppercase tracking-[0.5em] mt-2 opacity-70">Identification Sequence Active</p>
           </div>
        </div>

        <div className="flex justify-between md:justify-end gap-12 w-full md:w-auto px-4 bg-white/[0.02] p-6 rounded-[2.5rem] border border-white/5">
          <div className="text-center md:text-right">
             <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1 opacity-60">Yield Gain</p>
             <p className="text-4xl md:text-5xl font-black font-mono text-blue-500 drop-shadow-[0_0_15px_rgba(58,134,255,0.3)]">{score} XP</p>
          </div>
          <div className="text-center md:text-right">
             <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2 opacity-60">Vitality Core</p>
             <div className="flex gap-2 justify-center md:justify-end">
                {[...Array(3)].map((_, i) => (
                  <i key={i} className={`fas fa-heart text-2xl md:text-3xl transition-all duration-700 ${i < lives ? 'text-rose-500 drop-shadow-[0_0_10px_rgba(244,63,94,0.4)]' : 'text-slate-800'}`}></i>
                ))}
             </div>
          </div>
        </div>
      </header>

      {lives <= 0 ? (
        <div className="flex-1 flex flex-col items-center justify-center text-center animate-slide-up px-6">
           <div className="w-32 h-32 md:w-48 md:h-48 bg-rose-600/10 border-4 border-rose-500/20 rounded-[3.5rem] md:rounded-[5rem] flex items-center justify-center mb-12 shadow-2xl shadow-rose-600/20">
              <i className="fas fa-skull-crossbones text-5xl md:text-7xl text-rose-500"></i>
           </div>
           <h3 className="text-6xl md:text-9xl font-black mb-6 tracking-tighter text-white uppercase">DEFEAT</h3>
           <p className="text-slate-500 text-lg md:text-2xl max-w-2xl mb-16 font-medium italic leading-relaxed opacity-70">
             "The mastery cycle has encountered critical interference. Your failed identifies have been exported to Remediation Logs."
           </p>
           <button onClick={onClose} className="w-full md:w-auto px-20 py-8 bg-white text-slate-900 font-black rounded-3xl md:rounded-[2.5rem] hover:scale-105 active:scale-95 transition-all text-xl shadow-2xl shadow-white/10 uppercase tracking-widest">RE-ENTER DECK</button>
        </div>
      ) : (
        <div className="flex-1 max-w-6xl mx-auto w-full flex flex-col justify-center relative z-10">
           <div className="text-center mb-16 md:mb-28 space-y-10 md:space-y-12">
              <div className="relative inline-block">
                <div className="absolute -inset-10 bg-white/5 blur-[60px] rounded-full opacity-50 animate-pulse" />
                <h3 className="text-7xl sm:text-9xl md:text-[16rem] font-black jp-font text-white drop-shadow-[0_0_60px_rgba(255,255,255,0.15)] leading-none transition-all duration-500 relative z-10">
                  {type === 'vocab' ? item?.ja : item?.kanji}
                </h3>
              </div>
              
              <div className="h-16 flex items-center justify-center relative z-10">
                {feedback ? (
                  <div className={`text-xl md:text-3xl font-black uppercase tracking-[0.4em] animate-bounce px-8 py-3 rounded-full border-2 ${feedback.correct ? 'text-emerald-500 border-emerald-500/20 bg-emerald-500/5' : 'text-rose-500 border-rose-500/20 bg-rose-500/5'}`}>
                    {feedback.correct ? 'SEIKAI IDENTIFIED' : `ZANNEN » REVEALED: ${type === 'vocab' ? feedback.target.en : feedback.target.romaji}`}
                  </div>
                ) : (
                  <p className="text-slate-600 font-black uppercase tracking-[0.6em] text-[11px] md:text-xs opacity-50 italic">Identification target locked</p>
                )}
              </div>
           </div>

           <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-8 max-w-4xl mx-auto w-full">
             {options.map((opt, i) => (
                <button
                  key={i}
                  disabled={!!feedback}
                  onClick={() => handleAnswer(opt)}
                  className={`
                    p-8 md:p-14 rounded-[2.5rem] md:rounded-[4rem] text-2xl md:text-4xl font-black transition-all border-4 relative overflow-hidden group active:scale-[0.98] shadow-xl
                    ${feedback 
                      ? opt === item 
                        ? 'border-emerald-500 bg-emerald-500/10 text-emerald-500 shadow-2xl scale-105' 
                        : opt === selected 
                          ? 'border-rose-500 bg-rose-500/10 text-rose-500'
                          : 'border-white/5 opacity-20 grayscale blur-[2px] scale-95'
                      : 'border-white/5 bg-white/[0.03] hover:border-blue-500/40 hover:bg-white/[0.06] text-slate-400 hover:text-white'}
                  `}
                >
                  <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
                    <i className="fas fa-fingerprint text-6xl"></i>
                  </div>
                  {type === 'vocab' ? opt.en : opt.romaji}
                </button>
             ))}
           </div>
        </div>
      )}
    </div>
  );
};

export default QuizPage;
