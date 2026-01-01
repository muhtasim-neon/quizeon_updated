
import React, { useState, useEffect } from 'react';
import { generateConversation } from '../services/geminiService';

// Added onXP to ConversationSimulatorProps to fix TypeScript error in App.tsx
interface ConversationSimulatorProps {
  onClose: () => void;
  onXP: (x: number) => void;
}

const ConversationSimulator: React.FC<ConversationSimulatorProps> = ({ onClose, onXP }) => {
  const [scenario, setScenario] = useState<string | null>(null);
  const [conversation, setConversation] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [currentTurn, setCurrentTurn] = useState(0);
  const [history, setHistory] = useState<any[]>([]);

  const startScenario = async (selectedScenario: string) => {
    setLoading(true);
    setScenario(selectedScenario);
    const data = await generateConversation(selectedScenario);
    setConversation(data);
    if (data && data.turns.length > 0) {
      setHistory([data.turns[0]]);
    }
    setLoading(false);
  };

  const handleChoice = (choice: any) => {
    const userTurn = {
      speaker: 'You',
      text: choice.text,
      romaji: choice.romaji,
      translationEn: choice.translationEn,
      translationBn: choice.translationBn
    };
    
    const nextNpcTurn = conversation.turns[currentTurn + 1];
    if (nextNpcTurn) {
      setHistory(prev => [...prev, userTurn, nextNpcTurn]);
      setCurrentTurn(prev => prev + 1);
    } else {
      setHistory(prev => [...prev, userTurn]);
      setCurrentTurn(prev => prev + 1);
      onXP(500); // commit points when scenario is finished
    }
  };

  const scenarios = [
    { id: 'restaurant', label: 'Restaurant', icon: 'fa-utensils', color: 'rose' },
    { id: 'shopping', label: 'Shopping', icon: 'fa-bag-shopping', color: 'emerald' },
    { id: 'travel', label: 'Station / Travel', icon: 'fa-train', color: 'blue' },
    { id: 'introduction', label: 'Self Introduction', icon: 'fa-id-card', color: 'amber' }
  ];

  const speak = (text: string) => {
    const u = new SpeechSynthesisUtterance(text);
    u.lang = 'ja-JP';
    u.rate = 0.85;
    window.speechSynthesis.speak(u);
  };

  return (
    <div className="min-h-screen animate-slide-up flex flex-col p-8 md:p-12 relative overflow-hidden bg-[#0b0e14]">
      <header className="flex justify-between items-center mb-12 relative z-10">
        <div className="flex items-center gap-6">
          <button onClick={onClose} className="w-14 h-14 glass-panel rounded-2xl flex items-center justify-center text-slate-500 hover:text-white transition-all">
            <i className="fas fa-times text-xl"></i>
          </button>
          <div>
            <h2 className="text-3xl font-black uppercase text-white tracking-tighter">Conversation SIM</h2>
            <p className="text-[10px] font-black text-blue-500 uppercase tracking-[0.5em] mt-1">Roleplay Mastery</p>
          </div>
        </div>
      </header>

      {!scenario ? (
        <div className="flex-1 flex flex-col items-center justify-center space-y-12 relative z-10">
          <div className="text-center">
            <h3 className="text-6xl font-black text-white mb-4 uppercase tracking-tighter italic">Choose a Mission</h3>
            <p className="text-slate-500 text-xl font-medium">Select a real-world scenario to practice your fluency.</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 w-full max-w-4xl">
            {scenarios.map(s => (
              <button 
                key={s.id} 
                onClick={() => startScenario(s.label)}
                className={`p-12 rounded-[3.5rem] glass-panel border-4 border-transparent hover:border-${s.color}-500/50 hover:bg-${s.color}-600/10 transition-all text-left group shadow-2xl flex items-center gap-8`}
              >
                <div className={`w-24 h-24 rounded-3xl bg-${s.color}-600/20 flex items-center justify-center text-${s.color}-500 text-4xl shadow-xl`}>
                  <i className={`fas ${s.icon}`}></i>
                </div>
                <div>
                  <p className="text-[11px] font-black uppercase tracking-[0.4em] text-slate-500 group-hover:text-white mb-2">Scenario Module</p>
                  <h4 className="text-4xl font-black text-white">{s.label}</h4>
                </div>
              </button>
            ))}
          </div>
        </div>
      ) : loading ? (
        <div className="flex-1 flex flex-col items-center justify-center relative z-10">
          <div className="w-16 h-16 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mb-6"></div>
          <p className="text-slate-500 font-black uppercase tracking-[0.3em] animate-pulse">Sensei is setting the scene...</p>
        </div>
      ) : (
        <div className="flex-1 max-w-4xl mx-auto w-full flex flex-col gap-8 relative z-10 overflow-hidden">
          <div className="flex-1 overflow-y-auto pr-4 space-y-6 scrollbar-hide pb-32">
            {history.map((h, i) => (
              <div key={i} className={`flex flex-col ${h.speaker === 'You' ? 'items-end' : 'items-start'} animate-slide-up`}>
                <p className="text-[10px] font-black text-slate-600 uppercase tracking-widest mb-2 ml-4 mr-4">{h.speaker}</p>
                <div className={`max-w-xl p-8 rounded-[2.5rem] border-2 shadow-2xl relative group ${h.speaker === 'You' ? 'bg-blue-600 border-blue-400 text-white rounded-tr-none' : 'glass-panel border-white/5 text-slate-100 rounded-tl-none'}`}>
                   <button onClick={() => speak(h.text)} className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity"><i className="fas fa-volume-high text-xs opacity-50"></i></button>
                   <p className="text-3xl font-black jp-font mb-3">{h.text}</p>
                   <p className="text-xs font-mono text-slate-400 mb-4 opacity-70 italic">{h.romaji}</p>
                   <div className="pt-4 border-t border-white/10 space-y-1">
                      <p className="text-sm font-bold text-slate-300">{h.translationEn}</p>
                      <p className="text-sm font-bold text-blue-400">{h.translationBn}</p>
                   </div>
                </div>
              </div>
            ))}
            
            {currentTurn < conversation.turns.length && conversation.turns[currentTurn].choices && (
              <div className="pt-12 space-y-4">
                <p className="text-center text-[10px] font-black text-slate-600 uppercase tracking-[0.5em] mb-4 italic">Respond to Sensei</p>
                <div className="grid grid-cols-1 gap-4">
                  {conversation.turns[currentTurn].choices.map((choice: any, idx: number) => (
                    <button 
                      key={idx}
                      onClick={() => handleChoice(choice)}
                      className="p-6 glass-panel border border-white/5 rounded-3xl hover:bg-blue-600/10 hover:border-blue-500/30 transition-all text-left group"
                    >
                      <p className="text-2xl font-black jp-font text-white group-hover:text-blue-500 transition-colors">{choice.text}</p>
                      <div className="flex justify-between items-center mt-2">
                        <p className="text-xs text-slate-500 italic">{choice.translationEn}</p>
                        <p className="text-xs text-blue-400 font-bold">{choice.translationBn}</p>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {currentTurn >= conversation.turns.length && (
              <div className="text-center py-16 animate-slide-up">
                 <div className="w-24 h-24 bg-emerald-600 rounded-full flex items-center justify-center mx-auto mb-8 shadow-2xl">
                   <i className="fas fa-check text-4xl text-white"></i>
                 </div>
                 <h3 className="text-4xl font-black text-white mb-8">Scenario Accomplished!</h3>
                 <button onClick={() => { setScenario(null); setHistory([]); setCurrentTurn(0); }} className="px-12 py-5 bg-white text-slate-900 font-black rounded-2xl hover:scale-105 transition-all uppercase tracking-widest">NEW MISSION</button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default ConversationSimulator;
