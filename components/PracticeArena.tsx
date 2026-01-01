
import React, { useState } from 'react';
import { VOCAB_DATA } from '../constants';
import { AppView, QuizConfig } from '../types';

interface PracticeArenaProps {
  setView: (view: AppView) => void;
  setQuizConfig: (config: QuizConfig) => void;
  onStartTyping: () => void;
  onStartFlashcards: (pool: any[]) => void;
}

const PracticeArena: React.FC<PracticeArenaProps> = ({ setView, setQuizConfig, onStartTyping, onStartFlashcards }) => {
  const [vocabSource, setVocabSource] = useState<'minna' | 'category'>('minna');
  const [selectedLesson, setSelectedLesson] = useState("1");

  const handleStartVocab = () => {
    setQuizConfig({ 
      type: 'vocab', 
      vocabSource: vocabSource,
      lesson: selectedLesson 
    });
    setView('vocab-quiz');
  };

  const games = [
    { id: 'scramble-game', icon: 'fa-puzzle-piece', title: 'Sentence Builder', desc: 'Construct grammar correctly.', color: 'blue', bn: 'বাক্য গঠনকারী' },
    { id: 'synonym-game', icon: 'fa-equals', title: 'Synonym Pulse', desc: 'Identify lexical affinities.', color: 'blue', bn: 'সমার্থক শব্দ খেলা' },
    { id: 'antonym-game', icon: 'fa-bolt', title: 'Antonym Binary', desc: 'Master opposites in speed.', color: 'rose', bn: 'বিপরীত শব্দ খেলা' },
    { id: 'word-hunter', icon: 'fa-magnifying-glass', title: 'Word Hunter', desc: 'Find hidden vocab in grid.', color: 'emerald', bn: 'শব্দ শিকারী' },
    { id: 'sound-detective', icon: 'fa-ear-listen', title: 'Sound Detective', desc: 'Listen and identify vocab.', color: 'rose', bn: 'শব্দ শনাক্তকরণ' },
    { id: 'conversation-simulator', icon: 'fa-comments', title: 'Chat Master', desc: 'Roleplay real scenarios.', color: 'amber', bn: 'কথোপকথন সিমুলেটর' },
    { id: 'audio-memory-match', icon: 'fa-brain', title: 'Audio Memory', desc: 'Listen and match meanings.', color: 'indigo', bn: 'অডিও মেমোরি ম্যাচ' },
    { id: 'kanji-stroke-pro', icon: 'fa-feather-pointed', title: 'Stroke Pro', desc: 'Gamified brush strokes.', color: 'purple', bn: 'কানজি স্ট্রোক প্রো' },
    { id: 'kanji-puzzle', icon: 'fa-shapes', title: 'Radical Puzzle', desc: 'Build Kanji from parts.', color: 'blue', bn: 'কানজি পাজল' },
    { id: 'kanji-detective', icon: 'fa-user-secret', title: 'Kanji Detective', desc: 'Spot Kanji in context.', color: 'emerald', bn: 'কানজি গোয়েন্দা' },
    { id: 'quiz-league', icon: 'fa-trophy', title: 'Quiz League', desc: 'Global weekly tournament.', color: 'amber', bn: 'জাপানি কুইজ লীগ' },
    { id: 'speed-read', icon: 'fa-bolt', title: 'Speed Reader', desc: 'Timed comprehension test.', color: 'blue', bn: 'স্পীড রিড চ্যালেঞ্জ' },
    { id: 'particle-ninja', icon: 'fa-user-ninja', title: 'Particle Ninja', desc: 'Master は, を, に markers.', color: 'indigo', bn: 'পার্টিকেল নিনজা' },
    { id: 'conjugation-dojo', icon: 'fa-kaaba', title: 'Conjugation Dojo', desc: 'Speed drill verb forms.', color: 'amber', bn: 'কনজুগেশন দোজো' }
  ];

  return (
    <div className="space-y-12 animate-slide-up pb-24">
      <section>
        <h2 className="text-4xl font-black uppercase tracking-tighter text-white mb-8">Mastery Drills</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {/* Vocab Quiz Card */}
          <div className="glass-panel p-10 rounded-[3.5rem] border-white/5 hover:border-blue-500/20 transition-all group relative overflow-hidden flex flex-col">
            <div className="absolute top-0 right-0 w-32 h-32 bg-blue-600/5 blur-3xl" />
            <div className="flex items-center gap-5 mb-8">
              <div className="w-16 h-16 bg-blue-600/10 rounded-2xl flex items-center justify-center text-blue-500 border border-blue-500/20 shadow-lg">
                <i className="fas fa-language text-3xl"></i>
              </div>
              <h3 className="text-3xl font-black">Vocab Mastery</h3>
            </div>
            
            <div className="space-y-6 mb-8 flex-1">
              <div>
                <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 mb-3 block">Source Type</label>
                <div className="flex bg-[#141a23] p-1.5 rounded-2xl border border-white/5">
                  <button 
                    onClick={() => { setVocabSource('minna'); setSelectedLesson("1"); }}
                    className={`flex-1 py-2 rounded-xl text-[10px] font-black uppercase transition-all ${vocabSource === 'minna' ? 'bg-blue-600 text-white shadow-lg' : 'text-slate-500 hover:text-slate-300'}`}
                  >
                    Textbook
                  </button>
                  <button 
                    onClick={() => { setVocabSource('category'); setSelectedLesson("1"); }}
                    className={`flex-1 py-2 rounded-xl text-[10px] font-black uppercase transition-all ${vocabSource === 'category' ? 'bg-blue-600 text-white shadow-lg' : 'text-slate-500 hover:text-slate-300'}`}
                  >
                    Category
                  </button>
                </div>
              </div>

              <div>
                <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 mb-3 block">Selection</label>
                <div className="relative">
                  <select 
                    value={selectedLesson} 
                    onChange={(e) => setSelectedLesson(e.target.value)}
                    className="w-full bg-[#141a23] border-2 border-white/5 rounded-2xl px-5 py-4 text-sm font-bold text-white focus:outline-none focus:border-blue-500 appearance-none cursor-pointer hover:bg-white/[0.02] transition-colors"
                  >
                    {vocabSource === 'minna' ? (
                      Object.keys(VOCAB_DATA.minna).map(k => <option key={k} value={k}>Lesson {k}</option>)
                    ) : (
                      Object.entries(VOCAB_DATA.category).map(([k, v]) => <option key={k} value={k}>{v.name}</option>)
                    )}
                  </select>
                  <i className="fas fa-chevron-down absolute right-5 top-1/2 -translate-y-1/2 text-slate-500 pointer-events-none" />
                </div>
              </div>
            </div>

            <button onClick={handleStartVocab} className="w-full py-6 bg-blue-600 hover:bg-blue-500 text-white font-black rounded-[2rem] transition-all shadow-2xl shadow-blue-600/30 uppercase tracking-widest text-sm relative z-10">
              START CHALLENGE <i className="fas fa-bolt ml-2"></i>
            </button>
          </div>

          {/* Kanji Quiz Card */}
          <div className="glass-panel p-10 rounded-[3.5rem] border-white/5 hover:border-purple-500/20 transition-all group relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-purple-600/5 blur-3xl" />
            <div className="flex items-center gap-5 mb-8">
              <div className="w-16 h-16 bg-purple-600/10 rounded-2xl flex items-center justify-center text-purple-500 border border-purple-500/20 shadow-lg">
                <i className="fas fa-dragon text-3xl"></i>
              </div>
              <h3 className="text-3xl font-black">Kanji Quest</h3>
            </div>
            <p className="text-slate-400 font-medium leading-relaxed mb-10 h-16">High-speed recognition of core N5 Kanjis. Requires instant reading identification.</p>
            <button onClick={() => { setQuizConfig({type: 'kanji'}); setView('kanji-quiz'); }} className="w-full py-6 bg-purple-600 hover:bg-purple-500 text-white font-black rounded-[2rem] transition-all shadow-2xl shadow-purple-600/30 uppercase tracking-widest text-sm relative z-10">
              BEGIN QUEST <i className="fas fa-fire ml-2"></i>
            </button>
          </div>

          {/* Story Weaver (Reading Room) Card */}
          <div className="glass-panel p-10 rounded-[3.5rem] border-white/5 hover:border-indigo-500/20 transition-all group relative overflow-hidden bg-indigo-600/[0.02]">
            <div className="flex items-center gap-5 mb-8">
              <div className="w-16 h-16 bg-indigo-600/10 rounded-2xl flex items-center justify-center text-indigo-500 border border-indigo-500/20 shadow-lg">
                <i className="fas fa-book-sparkles text-3xl"></i>
              </div>
              <h3 className="text-3xl font-black">Story Weaver</h3>
            </div>
            <p className="text-slate-400 font-medium leading-relaxed mb-10 h-16">Gemini weaves adaptive N5 stories using your current weaknesses. (গল্প বোনা)</p>
            <button onClick={() => setView('reading')} className="w-full py-6 bg-indigo-600 hover:bg-indigo-500 text-white font-black rounded-[2rem] transition-all shadow-2xl shadow-indigo-600/40 uppercase tracking-widest text-sm relative z-10">
              READ STORY <i className="fas fa-pen-nib ml-2"></i>
            </button>
          </div>
        </div>
      </section>

      <section>
        <div className="flex items-center gap-6 mb-10">
          <h2 className="text-4xl font-black uppercase tracking-tighter text-white">Arcade Arena</h2>
          <div className="h-px bg-white/5 flex-1"></div>
        </div>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
          <button onClick={onStartTyping} className="glass-panel p-8 rounded-[2.5rem] border-emerald-500/10 bg-emerald-600/[0.01] flex flex-col items-center text-center hover:scale-[1.03] transition-all border-2 group">
            <div className="w-16 h-16 rounded-2xl bg-emerald-500/20 flex items-center justify-center text-emerald-500 mb-6 shadow-xl group-hover:rotate-6 transition-transform"><i className="fas fa-keyboard text-2xl"></i></div>
            <h4 className="text-lg font-black mb-1 uppercase tracking-tight">Kana Speed</h4>
            <p className="text-[10px] text-slate-500 font-bold uppercase">TYPING</p>
          </button>
          
          {games.map(g => (
            <button key={g.id} onClick={() => setView(g.id as AppView)} className={`glass-panel p-8 rounded-[2.5rem] border-${g.color}-500/10 flex flex-col items-center text-center hover:scale-[1.03] transition-all border-2 group`}>
              <div className={`w-16 h-16 rounded-2xl bg-${g.color}-500/20 flex items-center justify-center text-${g.color}-500 mb-6 shadow-xl group-hover:scale-110 transition-all`}><i className={`fas ${g.icon} text-2xl`}></i></div>
              <h4 className="text-lg font-black mb-1 uppercase tracking-tight truncate w-full">{g.title}</h4>
              <p className="text-[10px] text-slate-500 font-bold uppercase">{g.bn}</p>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
};

export default PracticeArena;
