
import React, { useState, useEffect, useCallback } from 'react';
import { AppView, VocabItem, KanjiItem, StudyDocument, QuizConfig } from './types';
import Sidebar from './components/Sidebar';
import Dashboard from './components/Dashboard';
import LearningHub from './components/LearningHub';
import PracticeArena from './components/PracticeArena';
import MistakesView from './components/MistakesView';
import DocumentsView from './components/DocumentsView';
import ProgressView from './components/ProgressView';
import QuizPage from './components/QuizPage';
import TypingGame from './components/TypingGame';
import FlashcardOverlay from './components/FlashcardOverlay';
import SenseiLive from './components/SenseiLive';
import ReadingRoom from './components/ReadingRoom';
import MnemonicsOverlay from './components/MnemonicsOverlay';
import WritingLab from './components/WritingLab';
import SentenceScramble from './components/SentenceScramble';
import WordHunter from './components/WordHunter';
import SoundDetective from './components/SoundDetective';
import ParticleNinja from './components/ParticleNinja';
import ConjugationDojo from './components/ConjugationDojo';
import ConversationSimulator from './components/ConversationSimulator';
import AudioMemoryMatch from './components/AudioMemoryMatch';
import KanjiStrokePro from './components/KanjiStrokePro';
import KanjiPuzzle from './components/KanjiPuzzle';
import KanjiDetective from './components/KanjiDetective';
import QuizLeague from './components/QuizLeague';
import SpeedReadChallenge from './components/SpeedReadChallenge';
import { VOCAB_DATA, KANJI_DATA } from './constants';

const App: React.FC = () => {
  const [currentView, setCurrentView] = useState<AppView>('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [quizConfig, setQuizConfig] = useState<QuizConfig | null>(null);
  const [flashcardPool, setFlashcardPool] = useState<any[]>([]);
  
  const [mistakes, setMistakes] = useState<{ vocab: VocabItem[], kanji: KanjiItem[] }>(() => {
    const saved = localStorage.getItem('qz_mistakes');
    return saved ? JSON.parse(saved) : { vocab: [], kanji: [] };
  });
  const [documents, setDocuments] = useState<StudyDocument[]>(() => {
    const saved = localStorage.getItem('qz_docs');
    return saved ? JSON.parse(saved) : [];
  });
  
  const [activeMnemonic, setActiveMnemonic] = useState<{ kanji: string, meaning: string } | null>(null);

  useEffect(() => {
    localStorage.setItem('qz_mistakes', JSON.stringify(mistakes));
  }, [mistakes]);

  useEffect(() => {
    localStorage.setItem('qz_docs', JSON.stringify(documents));
  }, [documents]);

  const addMistake = useCallback((item: VocabItem | KanjiItem, type: 'vocab' | 'kanji') => {
    setMistakes(prev => {
      const list = prev[type] as any[];
      if (list.some(i => (i.ja || i.kanji) === ((item as any).ja || (item as any).kanji))) return prev;
      return { ...prev, [type]: [...list, item] };
    });
  }, []);

  const changeView = (v: AppView) => {
    setCurrentView(v);
    setSidebarOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const renderView = () => {
    switch (currentView) {
      case 'dashboard': return <Dashboard setView={changeView} mistakesCount={mistakes.vocab.length + mistakes.kanji.length} />;
      case 'learning': return <LearningHub onShowMnemonic={(k, m) => setActiveMnemonic({kanji: k, meaning: m})} />;
      case 'practice': return (
        <PracticeArena 
          setView={changeView} 
          setQuizConfig={setQuizConfig} 
          onStartTyping={() => changeView('kana-game')} 
          onStartFlashcards={(p) => { setFlashcardPool(p); changeView('flashcard-game'); }} 
        />
      );
      case 'mistakes': return <MistakesView mistakes={mistakes} setMistakes={setMistakes} onStartQuiz={(t, p) => { setQuizConfig({type: t}); changeView(`${t}-quiz` as AppView); }} />;
      case 'documents': return <DocumentsView documents={documents} setDocuments={setDocuments} />;
      case 'progress': return <ProgressView />;
      case 'sensei': return <SenseiLive />;
      case 'reading': return <ReadingRoom mistakes={[...mistakes.vocab.map(v => v.ja), ...mistakes.kanji.map(k => k.kanji)]} />;
      case 'writing': return <WritingLab />;
      case 'vocab-quiz': 
        let vocabPool: VocabItem[] = [];
        let displayTitle = "Vocab Master";
        
        if (quizConfig?.vocabSource === 'category' && quizConfig.lesson) {
          vocabPool = VOCAB_DATA.category[quizConfig.lesson]?.words || [];
          displayTitle = `${VOCAB_DATA.category[quizConfig.lesson]?.name} Drill`;
        } else if (quizConfig?.vocabSource === 'minna' && quizConfig.lesson) {
          vocabPool = VOCAB_DATA.minna[quizConfig.lesson] || [];
          displayTitle = `Lesson ${quizConfig.lesson} Drill`;
        } else {
          vocabPool = Object.values(VOCAB_DATA.minna).flat();
        }

        return <QuizPage type="vocab" pool={vocabPool} title={displayTitle} onClose={() => changeView('practice')} onMistake={(i) => addMistake(i, 'vocab')} />;
      case 'kanji-quiz': 
        return <QuizPage type="kanji" pool={KANJI_DATA} title="Kanji Scholar" onClose={() => changeView('practice')} onMistake={(i) => addMistake(i, 'kanji')} />;
      case 'kana-game': return <TypingGame onClose={() => changeView('practice')} />;
      case 'flashcard-game': return <FlashcardOverlay items={flashcardPool} onClose={() => changeView('practice')} onSave={(item) => addMistake(item as any, 'ja' in item ? 'vocab' : 'kanji')} />;
      case 'scramble-game': return <SentenceScramble onClose={() => changeView('practice')} />;
      case 'word-hunter': return <WordHunter onClose={() => changeView('practice')} />;
      case 'sound-detective': return <SoundDetective onClose={() => changeView('practice')} />;
      case 'particle-ninja': return <ParticleNinja onClose={() => changeView('practice')} />;
      case 'conjugation-dojo': return <ConjugationDojo onClose={() => changeView('practice')} />;
      case 'conversation-simulator': return <ConversationSimulator onClose={() => changeView('practice')} />;
      case 'audio-memory-match': return <AudioMemoryMatch onClose={() => changeView('practice')} />;
      case 'kanji-stroke-pro': return <KanjiStrokePro onClose={() => changeView('practice')} />;
      case 'kanji-puzzle': return <KanjiPuzzle onClose={() => changeView('practice')} />;
      case 'kanji-detective': return <KanjiDetective onClose={() => changeView('practice')} />;
      case 'quiz-league': return <QuizLeague onClose={() => changeView('practice')} />;
      case 'speed-read': return <SpeedReadChallenge onClose={() => changeView('practice')} />;
      default: return <Dashboard setView={changeView} mistakesCount={0} />;
    }
  };

  const isFullPageMode = [
    'vocab-quiz', 'kanji-quiz', 'scramble-game', 'word-hunter', 
    'sound-detective', 'kana-game', 'flashcard-game', 'particle-ninja', 
    'conjugation-dojo', 'conversation-simulator', 'audio-memory-match',
    'kanji-stroke-pro', 'kanji-puzzle', 'kanji-detective', 'quiz-league', 'speed-read'
  ].includes(currentView);

  return (
    <div className="flex h-screen overflow-hidden text-slate-100 font-sans">
      {!isFullPageMode && (
        <>
          <button onClick={() => setSidebarOpen(!sidebarOpen)} className="lg:hidden fixed top-6 left-6 z-[1001] w-14 h-14 glass-panel rounded-2xl flex items-center justify-center text-blue-500 shadow-2xl">
            <i className={`fas ${sidebarOpen ? 'fa-times' : 'fa-bars'} text-xl`}></i>
          </button>
          {sidebarOpen && <div className="fixed inset-0 bg-black/70 z-[998] backdrop-blur-sm lg:hidden" onClick={() => setSidebarOpen(false)} />}
          <Sidebar currentView={currentView} setView={changeView} mistakesCount={mistakes.vocab.length + mistakes.kanji.length} isOpen={sidebarOpen} />
        </>
      )}
      
      <main className={`flex-1 overflow-y-auto relative ${!isFullPageMode ? 'p-4 md:p-12 mt-16 lg:mt-0' : ''}`}>
        <div className={`${!isFullPageMode ? 'max-w-6xl mx-auto pb-24' : ''}`}>
          {renderView()}
        </div>
      </main>

      {activeMnemonic && <MnemonicsOverlay kanji={activeMnemonic.kanji} meaning={activeMnemonic.meaning} onClose={() => setActiveMnemonic(null)} />}
    </div>
  );
};

export default App;
