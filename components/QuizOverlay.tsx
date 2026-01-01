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
  // Fix: Added selectedItem state to track user choice for highlighting and fix line 129 reference error
  const [selectedItem, setSelectedItem] = useState<any>(null);

  const generateQuestion = useCallback(() => {
    if (lives <= 0) return;
    
    // If pool exhausted, reshuffle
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
    // Fix: Reset selected item on new question
    setSelectedItem(null);
  }, [currentIdx, currentPool, lives, pool]);

  useEffect(() => {
    generateQuestion();
  }, [generateQuestion]);

  const handleAnswer = (selected: any) => {
    if (feedback) return;
    
    // Fix: Set selected item to visualize choice
    setSelectedItem(selected);
    const correct = currentPool[currentIdx];
    const isCorrect = selected === correct;
    
    if (isCorrect) {
      setScore(s => s + 10);
      setFeedback({ isCorrect: true, msg: "SEIKAI! Perfect." });
      new Audio('https://assets.mixkit.co/sfx/preview/mixkit-correct-answer-tone-2870.mp3').play().catch(()=>{});
    } else {
      setLives(l => l - 1);
      setFeedback({ isCorrect: false, msg: `ZANNEN. Answer was: ${type === 'vocab' ? correct.en : correct.romaji}` });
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
      <div className="w-full max-w-4xl glass-panel rounded-[3rem] p-10 md:p-16 relative border-white/5 animate-slide-up">
        <button onClick={onClose} className="absolute top-8 right-8 text-slate-500 hover:text-white transition-transform hover:rotate-90">
          <i className="fas fa-times text-2xl"></i>
        </button>

        <div className="flex justify-between items-center mb-16">
          <div className="text-left">
            <span className="text-blue-500 text-[10px] font-black tracking-[0.4em] uppercase">Hyper Mode</span>
            <h2 className="text-4xl font-black mt-1 text-white">{type === 'vocab' ? 'Vocab Blitz' : 'Kanji Quest'}</h2>
          </div>
          <div className="flex gap-10">
            <div className="text-center">
              <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">Session XP</p>
              <p className="text-4xl font-black font-mono text-blue-500">{score}</p>
            </div>
            <div className="text-center">
              <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">Health</p>
              <div className="text-3xl flex gap-1.5">
                {[...Array(3)].map((_, i) => (
                  <i key={i} className={`fas fa-heart ${i < lives ? 'text-rose-500' : 'text-slate-800'}`}></i>
                ))}
              </div>
            </div>
          </div>
        </div>

        {lives <= 0 ? (
          <div className="text-center py-16 animate-slide-up">
            <div className="w-24 h-24 bg-rose-600 rounded-3xl flex items-center justify-center mx-auto mb-8 text-white shadow-xl shadow-rose-600/30">
               <i className="fas fa-skull-crossbones text-4xl"></i>
            </div>
            <h3 className="text-5xl font-black mb-4">DEFEATED</h3>
            <p className="text-slate-400 mb-10 text-lg">Your mistakes have been logged. Review them to recover.</p>
            <button onClick={onClose} className="px-14 py-5 bg-white text-slate-900 font-black rounded-2xl hover:scale-105 transition-transform">DASHBOARD</button>
          </div>
        ) : (
          <div className="space-y-12">
            <div className="text-center py-10">
              <h3 className="text-8xl md:text-9xl font-black jp-font mb-6 text-white drop-shadow-[0_0_20px_rgba(255,255,255,0.15)]">
                {type === 'vocab' ? item?.ja : item?.kanji}
              </h3>
              <p className="text-slate-500 uppercase font-black tracking-[0.3em] text-xs">IDENTIFY THE TRANSLATION</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {options.map((opt, i) => (
                <button
                  key={i}
                  disabled={!!feedback}
                  onClick={() => handleAnswer(opt)}
                  className={`
                    p-8 rounded-3xl border-2 text-2xl font-black transition-all
                    ${feedback 
                      ? opt === currentPool[currentIdx] 
                        ? 'border-emerald-500 bg-emerald-500/10 text-emerald-500 shadow-[0_0_20px_rgba(16,185,129,0.2)]' 
                        : feedback.isCorrect === false && opt === selectedItem 
                          ? 'border-rose-500 bg-rose-500/10 text-rose-500 shadow-[0_0_20px_rgba(244,63,94,0.2)]'
                          : 'border-white/5 opacity-30 grayscale'
                      : 'border-white/5 bg-white/[0.03] hover:border-blue-500/40 hover:bg-white/[0.06] hover:scale-[1.02]'}
                  `}
                >
                  {type === 'vocab' ? opt.en : opt.romaji}
                </button>
              ))}
            </div>

            {feedback && (
              <div className={`p-5 rounded-2xl text-center font-black uppercase tracking-widest animate-pulse ${feedback.isCorrect ? 'text-emerald-500 bg-emerald-500/10' : 'text-rose-500 bg-rose-500/10'}`}>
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