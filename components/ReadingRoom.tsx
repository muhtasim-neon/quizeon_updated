
import React, { useState, useEffect } from 'react';
import { generateAdaptiveStory } from '../services/geminiService';
import { Story } from '../types';

interface ReadingRoomProps {
  mistakes: string[];
}

const ReadingRoom: React.FC<ReadingRoomProps> = ({ mistakes }) => {
  const [story, setStory] = useState<Story | null>(null);
  const [loading, setLoading] = useState(false);
  const [currentSentence, setCurrentSentence] = useState(0);
  const [showTranslation, setShowTranslation] = useState(false);
  const [quizActive, setQuizActive] = useState(false);
  const [userAnswers, setUserAnswers] = useState<Record<number, string>>({});
  const [quizFinished, setQuizFinished] = useState(false);
  const [selectedLesson, setSelectedLesson] = useState("1");

  const loadStory = async () => {
    setLoading(true);
    setQuizFinished(false);
    setQuizActive(false);
    setCurrentSentence(0);
    setUserAnswers({});
    const data = await generateAdaptiveStory(
      mistakes.length > 0 ? mistakes.slice(0, 5) : ["せんせい", "にほんご", "がくせい"],
      selectedLesson
    );
    setStory(data);
    setLoading(false);
  };

  const progress = story ? ((currentSentence + 1) / story.content.length) * 100 : 0;

  const handleNext = () => {
    if (story && currentSentence < story.content.length - 1) {
      setCurrentSentence(prev => prev + 1);
      setShowTranslation(false);
    } else {
      setQuizActive(true);
    }
  };

  const handleAnswer = (qIdx: number, option: string) => {
    setUserAnswers(prev => ({ ...prev, [qIdx]: option }));
  };

  const calculateQuizResult = () => {
    if (!story) return 0;
    let correct = 0;
    story.questions.forEach((q, i) => {
      if (userAnswers[i] === q.answer) correct++;
    });
    return Math.round((correct / story.questions.length) * 100);
  };

  return (
    <div className="space-y-8 animate-slide-up max-w-4xl mx-auto">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-4xl font-black tracking-tighter uppercase">Story Weaver</h2>
          <p className="text-slate-400 font-medium">Kana-only adaptive stories with dual translations.</p>
        </div>
        {!loading && (
          <div className="flex gap-4 w-full md:w-auto">
            <select 
              value={selectedLesson} 
              onChange={(e) => setSelectedLesson(e.target.value)}
              className="bg-[#141a23] border border-white/10 rounded-2xl px-4 py-4 text-sm font-bold text-white focus:outline-none focus:border-indigo-500 appearance-none cursor-pointer"
            >
              {[...Array(25)].map((_, i) => (
                <option key={i+1} value={(i+1).toString()}>Lesson {i+1}</option>
              ))}
            </select>
            <button 
              onClick={loadStory}
              className="flex-1 px-8 py-4 bg-indigo-600 hover:bg-indigo-700 rounded-2xl font-black flex items-center justify-center gap-3 transition-all shadow-xl shadow-indigo-600/20 whitespace-nowrap"
            >
              <i className="fas fa-book-open"></i>
              WEAVE STORY
            </button>
          </div>
        )}
      </div>

      {loading && (
        <div className="py-32 text-center space-y-6 glass-panel rounded-[3rem]">
          <div className="w-16 h-16 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin mx-auto"></div>
          <p className="text-slate-500 font-black uppercase tracking-[0.3em] animate-pulse">AI Sensei is weaving a tale...</p>
        </div>
      )}

      {story && !quizActive && (
        <div className="relative">
          <div className="glass-panel rounded-[3rem] p-8 md:p-20 shadow-2xl relative overflow-hidden bg-gradient-to-br from-[#1a1f26] to-[#0f1419]">
             <div className="absolute left-6 md:left-10 top-0 bottom-0 w-px bg-white/5" />
             <div className="relative z-10 space-y-12 min-h-[350px] flex flex-col justify-center">
                <header className="text-center space-y-2">
                   <span className="text-[10px] font-black text-indigo-500 uppercase tracking-[0.5em]">Lesson {selectedLesson} Reading</span>
                   <h3 className="text-3xl font-black text-white">{story.title}</h3>
                </header>

                <div className="space-y-8 animate-slide-up" key={currentSentence}>
                  <p className="text-3xl md:text-5xl jp-font text-white leading-relaxed text-center font-medium">
                    {story.content[currentSentence]}
                  </p>
                  {showTranslation && (
                    <div className="space-y-4 text-center animate-slide-up bg-white/5 p-6 rounded-[2rem] border border-white/5">
                      <p className="text-slate-500 font-mono italic text-sm">{story.romaji[currentSentence]}</p>
                      <div className="space-y-2">
                        <p className="text-indigo-400 font-bold text-lg">{story.translationEn[currentSentence]}</p>
                        <p className="text-emerald-400 font-bold text-lg">{story.translationBn[currentSentence]}</p>
                      </div>
                    </div>
                  )}
                </div>

                <div className="flex flex-col items-center gap-6 mt-auto pt-12">
                   <button 
                     onClick={() => setShowTranslation(!showTranslation)}
                     className="text-xs font-black text-slate-500 hover:text-white uppercase tracking-widest transition-colors"
                   >
                     {showTranslation ? 'Hide Translation' : 'Show Translation'}
                   </button>
                   <button 
                     onClick={handleNext}
                     className="w-full max-w-xs py-5 bg-indigo-600 hover:bg-indigo-500 text-white font-black rounded-2xl transition-all shadow-xl shadow-indigo-600/30 flex items-center justify-center gap-3 group"
                   >
                     {currentSentence < story.content.length - 1 ? (
                       <>NEXT SENTENCE <i className="fas fa-arrow-right group-hover:translate-x-1 transition-transform"></i></>
                     ) : (
                       <>FINISH READING <i className="fas fa-check"></i></>
                     )}
                   </button>
                </div>
             </div>
             <div className="absolute bottom-0 left-0 right-0 h-2 bg-white/5">
                <div 
                  className="h-full bg-indigo-600 transition-all duration-700 ease-out shadow-[0_0_15px_rgba(79,70,229,0.5)]" 
                  style={{ width: `${progress}%` }}
                />
             </div>
          </div>
          <p className="text-center mt-6 text-slate-500 font-mono text-xs uppercase tracking-widest">Sentence {currentSentence + 1} of {story.content.length}</p>
        </div>
      )}

      {story && quizActive && !quizFinished && (
        <div className="glass-panel rounded-[3rem] p-12 space-y-12 animate-slide-up bg-gradient-to-br from-indigo-900/10 to-transparent">
          <div className="text-center">
            <h3 className="text-3xl font-black">Comprehension Check</h3>
            <p className="text-slate-400">Prove your mastery of this chapter.</p>
          </div>
          <div className="space-y-10">
            {story.questions.map((q, qIdx) => (
              <div key={qIdx} className="space-y-4">
                <p className="text-xl font-bold text-white flex gap-4">
                  <span className="text-indigo-500">0{qIdx + 1}.</span> {q.q}
                </p>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {q.options.map((opt, oIdx) => (
                    <button 
                      key={oIdx}
                      onClick={() => handleAnswer(qIdx, opt)}
                      className={`p-4 rounded-xl text-left font-bold transition-all border-2 ${
                        userAnswers[qIdx] === opt 
                          ? 'bg-indigo-600 border-indigo-400 text-white' 
                          : 'bg-white/5 border-transparent text-slate-400 hover:bg-white/10'
                      }`}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
          <button 
            disabled={Object.keys(userAnswers).length < story.questions.length}
            onClick={() => setQuizFinished(true)}
            className="w-full py-6 bg-emerald-600 disabled:opacity-30 hover:bg-emerald-500 text-white font-black rounded-3xl transition-all shadow-xl shadow-emerald-600/20 uppercase tracking-widest"
          >
            SUBMIT VERDICT
          </button>
        </div>
      )}

      {quizFinished && (
        <div className="glass-panel rounded-[3rem] p-16 text-center animate-slide-up">
           <h3 className="text-5xl font-black mb-4">{calculateQuizResult()}% Accuracy</h3>
           <p className="text-slate-400 text-lg mb-12">Adaptive storytelling successfully logged to your profile.</p>
           <button onClick={loadStory} className="px-10 py-5 bg-indigo-600 text-white font-black rounded-2xl hover:scale-105 transition-transform shadow-xl">NEXT STORY</button>
        </div>
      )}
    </div>
  );
};

export default ReadingRoom;
