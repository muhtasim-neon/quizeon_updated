
import React from 'react';
import { AppView } from '../types';

interface SidebarProps {
  currentView: AppView;
  setView: (view: AppView) => void;
  mistakesCount: number;
  isOpen: boolean;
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
      fixed lg:static inset-y-0 left-0 w-72 glass-panel border-r border-white/5 h-full p-6 z-[999]
      transition-transform duration-500 ease-in-out flex flex-col
      ${isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
    `}>
      <div className="flex items-center gap-3 mb-10 px-2">
        <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center shadow-lg shadow-blue-600/30">
          <i className="fas fa-torii-gate text-white text-xl"></i>
        </div>
        <div>
          <h1 className="text-xl font-black tracking-tighter text-white">QUIZEON</h1>
          <p className="text-[10px] text-blue-500 font-bold tracking-widest uppercase">N5 Master v5.0</p>
        </div>
      </div>

      <div className="space-y-1.5 flex-1 scrollbar-hide overflow-y-auto pr-1">
        {menuItems.map((item) => (
          <button
            key={item.id}
            onClick={() => setView(item.id as AppView)}
            className={`
              w-full flex items-center gap-4 p-4 rounded-xl transition-all duration-300 group relative
              ${currentView === item.id 
                ? 'bg-blue-600/10 text-white border border-blue-500/20 shadow-lg' 
                : 'text-slate-400 hover:text-white hover:bg-white/5 border border-transparent'}
            `}
          >
            <div className={`
              w-8 h-8 flex items-center justify-center rounded-lg transition-transform group-hover:scale-110
              ${currentView === item.id ? 'bg-blue-600/20' : 'bg-white/5'}
            `}>
              <i className={`fas ${item.icon} ${currentView === item.id ? 'text-blue-500' : 'text-slate-500'}`}></i>
            </div>
            <span className="font-bold text-sm">{item.label}</span>
            {item.badge !== undefined && item.badge > 0 && (
              <span className="ml-auto bg-rose-600 text-white text-[10px] font-black px-2 py-0.5 rounded-full animate-pulse">
                {item.badge}
              </span>
            )}
          </button>
        ))}
      </div>

      <div className="mt-8 p-4 glass-panel rounded-2xl bg-white/[0.03] border border-white/5">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-blue-600 to-indigo-600 border-2 border-white/10" />
          <div>
            <p className="text-xs font-black text-white">GAKUSEI #01</p>
            <p className="text-[10px] text-emerald-500 font-bold uppercase">Online Now</p>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Sidebar;
