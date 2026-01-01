
import React, { useState, useEffect, useCallback } from 'react';
import { VocabItem, KanjiItem } from '../types';

interface QuizPageProps {
  type: 'vocab' | 'kanji';
  pool: any[];
  title: string;
  onClose: () => void;
  onMistake: (item: any) => void;
}

const QuizPage: React.FC<QuizPageProps> = ({ type, pool, title, onClose, onMistake }) => {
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
    generateQuestion();
  }, [generateQuestion]);

  const handleAnswer = (opt: any) => {
    if (feedback) return;
    setSelected(opt);
    const correct = shuffledPool[currentIdx];
    const isCorrect = opt === correct;

    if (isCorrect) {
      setScore(s => s + 10);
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
    <div className="min-h-screen animate-slide-up flex flex-col p-6 md:p-12 relative overflow-hidden">
      <header className="flex justify-between items-center mb-20 relative z-10">
        <div className="flex items-center gap-6">
           <button onClick={onClose} className="w-14 h-14 glass-panel rounded-2xl flex items-center justify-center text-slate-500 hover:text-white transition-all"><i className="fas fa-arrow-left"></i></button>
           <div>
             <h2 className="text-4xl font-black uppercase text-white tracking-tighter">{title}</h2>
             <p className="text-[10px] font-black text-blue-500 uppercase tracking-[0.5em] mt-1">Active Drill Session</p>
           </div>
        </div>

        <div className="flex gap-12">
          <div className="text-right">
             <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">XP Points</p>
             <p className="text-5xl font-black font-mono text-blue-500">{score}</p>
          </div>
          <div className="text-right">
             <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2">Hearts</p>
             <div className="flex gap-2">
                {[...Array(3)].map((_, i) => (
                  <i key={i} className={`fas fa-heart text-2xl transition-all duration-500 ${i < lives ? 'text-rose-500 drop-shadow-[0_0_8px_rgba(244,63,94,0.4)]' : 'text-slate-800'}`}></i>
                ))}
             </div>
          </div>
        </div>
      </header>

      {lives <= 0 ? (
        <div className="flex-1 flex flex-col items-center justify-center text-center animate-slide-up">
           <div className="w-32 h-32 bg-rose-600 rounded-[3rem] flex items-center justify-center mb-10 shadow-2xl shadow-rose-600/30">
              <i className="fas fa-skull text-5xl text-white"></i>
           </div>
           <h3 className="text-7xl font-black mb-4">DRILLED OUT</h3>
           <p className="text-slate-400 text-xl max-w-lg mb-12 font-medium">Accuracy dropped too low. Log entries updated.</p>
           <button onClick={onClose} className="px-16 py-6 bg-white text-slate-900 font-black rounded-3xl hover:scale-105 transition-all text-lg shadow-xl shadow-white/10 uppercase tracking-widest">RETURN TO BASE</button>
        </div>
      ) : (
        <div className="flex-1 max-w-5xl mx-auto w-full flex flex-col justify-center relative z-10">
           <div className="text-center mb-20">
              <h3 className="text-[10rem] md:text-[14rem] font-black jp-font text-white drop-shadow-[0_0_40px_rgba(255,255,255,0.1)] leading-none mb-10">
                {type === 'vocab' ? item?.ja : item?.kanji}
              </h3>
              {feedback && (
                <div className={`text-xl font-black uppercase tracking-widest animate-bounce ${feedback.correct ? 'text-emerald-500' : 'text-rose-500'}`}>
                  {feedback.correct ? 'SEIKAI! (+10)' : `ZANNEN! ${type === 'vocab' ? feedback.target.en : feedback.target.romaji}`}
                </div>
              )}
           </div>

           <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
             {options.map((opt, i) => (
                <button
                  key={i}
                  disabled={!!feedback}
                  onClick={() => handleAnswer(opt)}
                  className={`
                    p-10 rounded-[3rem] text-3xl font-black transition-all border-4 relative overflow-hidden group
                    ${feedback 
                      ? opt === item 
                        ? 'border-emerald-500 bg-emerald-500/10 text-emerald-500' 
                        : opt === selected 
                          ? 'border-rose-500 bg-rose-500/10 text-rose-500'
                          : 'border-white/5 opacity-20'
                      : 'border-white/5 bg-white/[0.03] hover:border-blue-500/40 hover:bg-white/[0.06] text-slate-400 hover:text-white'}
                  `}
                >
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
