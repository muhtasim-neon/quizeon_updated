
import React, { useState, useEffect, useCallback } from 'react';

interface QuizOverlayProps {
  type: 'vocab' | 'kanji';
  pool: any[];
  onClose: () => void;
  onMistake: (item: any) => void;
}

const QuizOverlay: React.FC<QuizOverlayProps> = ({ type, pool, onClose, onMistake }) => {
  const [currentPool, setCurrentPool] = useState(() => [...pool].sort(() => Math.random() - 0.5));
  const [currentIdx, setCurrentIdx] = useState(0);
  const [options, setOptions] = useState<any[]>([]);
  const [score, setScore] = useState(0);
  const [lives, setLives] = useState(3);
  const [feedback, setFeedback] = useState<{ isCorrect: boolean, msg: string } | null>(null);
  const [selectedItem, setSelectedItem] = useState<any>(null);

  const generateQuestion = useCallback(() => {
    if (lives <= 0 || currentPool.length === 0) return;
    
    let targetPool = currentPool;
    let idx = currentIdx;
    if (idx >= currentPool.length) {
      targetPool = [...pool].sort(() => Math.random() - 0.5);
      setCurrentPool(targetPool);
      idx = 0;
      setCurrentIdx(0);
    }

    const correct = targetPool[idx];
    const distractors = [...pool]
      .filter(item => (item.ja || item.kanji) !== (correct.ja || correct.kanji))
      .sort(() => Math.random() - 0.5)
      .slice(0, 3);
    
    setOptions([...distractors, correct].sort(() => Math.random() - 0.5));
    setFeedback(null);
    setSelectedItem(null);
  }, [currentIdx, currentPool, lives, pool]);

  useEffect(() => {
    generateQuestion();
  }, [generateQuestion]);

  const handleAnswer = (selected: any) => {
    if (feedback || !currentPool[currentIdx]) return;
    
    setSelectedItem(selected);
    const correct = currentPool[currentIdx];
    const isCorrect = selected === correct;
    
    if (isCorrect) {
      setScore(s => s + 10);
      setFeedback({ isCorrect: true, msg: "SEIKAI! Precision Logic Applied." });
      new Audio('https://assets.mixkit.co/sfx/preview/mixkit-correct-answer-tone-2870.mp3').play().catch(()=>{});
    } else {
      setLives(l => l - 1);
      setFeedback({ isCorrect: false, msg: `ZANNEN. Yield was: ${type === 'vocab' ? correct.en : correct.romaji}` });
      onMistake(correct);
      new Audio('https://assets.mixkit.co/sfx/preview/mixkit-wrong-answer-fail-notification-946.mp3').play().catch(()=>{});
    }

    setTimeout(() => {
      if (lives > (isCorrect ? 0 : 1)) {
        setCurrentIdx(i => i + 1);
      }
    }, 1500);
  };

  const item = currentPool[currentIdx];

  return (
    <div className="fixed inset-0 z-[1002] bg-[#0b0e14]/98 flex items-center justify-center p-4">
      <div className="w-full max-w-4xl glass-panel rounded-[4rem] p-12 md:p-20 relative border-white/10 animate-slide-up shadow-2xl">
        <button onClick={onClose} className="absolute top-12 right-12 text-slate-500 hover:text-rose-500 transition-all text-2xl">
          <i className="fas fa-times"></i>
        </button>

        <div className="flex flex-col md:flex-row justify-between items-center mb-16 gap-8">
          <div className="text-center md:text-left">
            <span className="text-blue-500 text-[10px] font-black tracking-[0.5em] uppercase">Arcade Mode active</span>
            <h2 className="text-5xl font-black mt-1 text-white tracking-tighter uppercase">{type === 'vocab' ? 'Vocab Blitz' : 'Kanji Quest'}</h2>
          </div>
          <div className="flex gap-12">
            <div className="text-center">
              <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2">XP Earned</p>
              <p className="text-5xl font-black font-mono text-blue-500 leading-none">{score}</p>
            </div>
            <div className="text-center">
              <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-3">Vitality</p>
              <div className="text-3xl flex gap-2">
                {[...Array(3)].map((_, i) => (
                  <i key={i} className={`fas fa-heart transition-all duration-700 ${i < lives ? 'text-rose-600 drop-shadow-[0_0_10px_rgba(225,29,72,0.4)]' : 'text-slate-800'}`}></i>
                ))}
              </div>
            </div>
          </div>
        </div>

        {lives <= 0 ? (
          <div className="text-center py-20 animate-slide-up space-y-10">
            <div className="w-32 h-32 bg-rose-600/10 rounded-[3rem] border-4 border-rose-600/30 flex items-center justify-center mx-auto text-rose-600 shadow-2xl shadow-rose-600/10">
               <i className="fas fa-skull-crossbones text-6xl"></i>
            </div>
            <div className="space-y-4">
              <h3 className="text-7xl font-black tracking-tighter uppercase text-white">Defeat</h3>
              <p className="text-slate-500 text-xl font-medium max-w-lg mx-auto leading-relaxed italic">"The path to mastery is built on failure. Your mistakes have been logged for remediation."</p>
            </div>
            <button onClick={onClose} className="px-20 py-7 bg-white text-slate-900 font-black rounded-3xl hover:scale-105 active:scale-95 transition-all uppercase tracking-widest text-sm shadow-2xl">Return to Command Deck</button>
          </div>
        ) : (
          <div className="space-y-16">
            <div className="text-center">
              <div className="relative inline-block">
                <div className="absolute inset-0 bg-white/5 blur-[50px] rounded-full animate-pulse" />
                <h3 className="text-9xl md:text-[11rem] font-black jp-font text-white drop-shadow-[0_0_40px_rgba(255,255,255,0.1)] leading-none relative z-10 transition-all duration-500">
                  {type === 'vocab' ? item?.ja : item?.kanji}
                </h3>
              </div>
              <p className="text-slate-500 uppercase font-black tracking-[0.6em] text-[10px] mt-12 opacity-50 italic">Identification target</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {options.map((opt, i) => (
                <button
                  key={i}
                  disabled={!!feedback}
                  onClick={() => handleAnswer(opt)}
                  className={`
                    p-10 rounded-[3rem] border-4 text-3xl font-black transition-all relative overflow-hidden group active:scale-95
                    ${feedback 
                      ? opt === currentPool[currentIdx] 
                        ? 'border-emerald-500 bg-emerald-500/10 text-emerald-500 shadow-2xl' 
                        : feedback.isCorrect === false && opt === selectedItem 
                          ? 'border-rose-600 bg-rose-600/10 text-rose-600'
                          : 'border-white/5 opacity-20 grayscale blur-[1px]'
                      : 'border-white/5 bg-white/[0.03] hover:border-blue-500/40 hover:bg-white/[0.06] text-slate-400 hover:text-white'}
                  `}
                >
                  {type === 'vocab' ? opt.en : opt.romaji}
                </button>
              ))}
            </div>

            {feedback && (
              <div className={`p-8 rounded-[2.5rem] text-center font-black uppercase tracking-[0.3em] animate-bounce text-sm shadow-xl ${feedback.isCorrect ? 'text-emerald-500 bg-emerald-600/10 border border-emerald-500/20' : 'text-rose-500 bg-rose-600/10 border border-rose-500/20'}`}>
                {feedback.msg}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default QuizOverlay;
