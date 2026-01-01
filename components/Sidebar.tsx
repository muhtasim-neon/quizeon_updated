
import React from 'react';
import { AppView, MasteryLevel } from '../types';

interface SidebarProps {
  currentView: AppView;
  setView: (view: AppView) => void;
  mistakesCount: number;
  isOpen: boolean;
  xp: number;
  level: MasteryLevel;
}

const Sidebar: React.FC<SidebarProps> = ({ currentView, setView, mistakesCount, isOpen }) => {
  const menuItems = [
    { id: 'dashboard', icon: 'fa-chart-pie', label: 'Dashboard' },
    { id: 'learning', icon: 'fa-brain', label: 'Learning Hub' },
    { id: 'practice', icon: 'fa-gamepad', label: 'Arcade Arena' },
    { id: 'writing', icon: 'fa-pen-nib', label: 'Writing Lab' },
    { id: 'sensei', icon: 'fa-microphone-lines', label: 'AI Sensei' },
    { id: 'reading', icon: 'fa-book-open', label: 'Reading Room' },
    { id: 'mistakes', icon: 'fa-bookmark', label: 'Mistakes', badge: mistakesCount },
    { id: 'documents', icon: 'fa-file', label: 'Library' },
    { id: 'progress', icon: 'fa-chart-simple', label: 'Progress' },
  ];

  return (
    <nav className={`
      fixed lg:static inset-y-0 left-0 w-[280px] md:w-72 glass-panel border-r border-white/5 h-full p-5 z-[999]
      transition-transform duration-500 cubic-bezier(0.16, 1, 0.3, 1) flex flex-col
      ${isOpen ? 'translate-x-0 shadow-2xl' : '-translate-x-full lg:translate-x-0'}
    `}>
      <div className="flex items-center gap-3 mb-8 px-2">
        <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center shadow-lg shadow-blue-600/30">
          <i className="fas fa-torii-gate text-white text-xl"></i>
        </div>
        <div>
          <h1 className="text-xl font-black tracking-tighter text-white">QUIZEON</h1>
          <p className="text-[9px] text-blue-500 font-bold tracking-widest uppercase opacity-70">N5 Master v5.0</p>
        </div>
      </div>

      <div className="space-y-1 flex-1 scrollbar-hide overflow-y-auto pr-1">
        {menuItems.map((item) => (
          <button
            key={item.id}
            onClick={() => setView(item.id as AppView)}
            className={`
              w-full flex items-center gap-4 p-3.5 rounded-xl transition-all duration-300 group relative active:scale-[0.98]
              ${currentView === item.id 
                ? 'bg-blue-600/15 text-white border border-blue-500/20 shadow-md shadow-blue-600/5' 
                : 'text-slate-400 hover:text-white hover:bg-white/5 border border-transparent'}
            `}
          >
            <div className={`
              w-8 h-8 flex items-center justify-center rounded-lg transition-transform group-hover:scale-110
              ${currentView === item.id ? 'bg-blue-600/20 shadow-inner shadow-blue-500/10' : 'bg-white/5'}
            `}>
              <i className={`fas ${item.icon} ${currentView === item.id ? 'text-blue-500' : 'text-slate-500'}`}></i>
            </div>
            <span className="font-bold text-sm tracking-tight">{item.label}</span>
            {item.badge !== undefined && item.badge > 0 && (
              <span className="ml-auto bg-rose-600 text-white text-[9px] font-black px-2 py-0.5 rounded-full ring-2 ring-rose-600/20">
                {item.badge}
              </span>
            )}
          </button>
        ))}
      </div>
    </nav>
  );
};

export default Sidebar;
