
import React from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line, Cell } from 'recharts';

interface ProgressViewProps {
  xp: number;
}

const masteryData = [
  { name: 'Vocabulary', val: 75, color: '#3b82f6' },
  { name: 'Kanji', val: 60, color: '#8b5cf6' },
  { name: 'Grammar', val: 45, color: '#10b981' },
  { name: 'Listening', val: 30, color: '#f59e0b' },
];

const engagementWeekly = [
  { day: 'Mon', min: 45 },
  { day: 'Tue', min: 120 },
  { day: 'Wed', min: 30 },
  { day: 'Thu', min: 90 },
  { day: 'Fri', min: 60 },
  { day: 'Sat', min: 180 },
  { day: 'Sun', min: 40 },
];

const ProgressView: React.FC<ProgressViewProps> = ({ xp }) => {
  return (
    <div className="space-y-12 animate-slide-up pb-24">
      <div className="flex flex-col md:flex-row justify-between items-end gap-8 bg-white/[0.02] p-10 rounded-[3rem] border border-white/5">
        <div>
          <h2 className="text-5xl font-black tracking-tighter uppercase text-white leading-none">Intelligence Metrics</h2>
          <p className="text-slate-400 font-bold mt-3 uppercase tracking-[0.4em] text-[10px] opacity-60">Comprehensive Statistical Diagnostic Breakdown</p>
        </div>
        <div className="text-right glass-panel px-12 py-6 rounded-3xl border-blue-500/20 shadow-blue-600/5 bg-blue-600/5">
          <p className="text-[10px] font-black text-blue-500 uppercase tracking-widest mb-1">Total Intelligence Yield</p>
          <p className="text-5xl font-black text-white font-mono leading-none">{xp.toLocaleString()} XP</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
        <div className="glass-panel p-12 rounded-[4rem] border-white/5 shadow-2xl relative overflow-hidden">
          <div className="absolute top-0 left-0 w-1.5 h-full bg-blue-600/20" />
          <h3 className="text-[11px] font-black mb-12 uppercase tracking-[0.5em] text-slate-500">Core Mastery Vectors</h3>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={masteryData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} opacity={0.3} />
                <XAxis dataKey="name" stroke="#475569" fontSize={10} fontWeight={900} tickLine={false} axisLine={false} />
                <YAxis stroke="#475569" fontSize={10} fontWeight={900} tickLine={false} axisLine={false} />
                <Tooltip 
                  cursor={{fill: 'rgba(255,255,255,0.02)'}}
                  contentStyle={{backgroundColor: '#0f172a', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '24px', boxShadow: '0 20px 40px rgba(0,0,0,0.6)'}}
                />
                <Bar dataKey="val" radius={[12, 12, 0, 0]} barSize={50}>
                   {masteryData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} fillOpacity={0.8} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="glass-panel p-12 rounded-[4rem] border-white/5 shadow-2xl relative overflow-hidden">
          <div className="absolute top-0 left-0 w-1.5 h-full bg-purple-600/20" />
          <h3 className="text-[11px] font-black mb-12 uppercase tracking-[0.5em] text-slate-500">Weekly Engagement Velocity</h3>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={engagementWeekly}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} opacity={0.3} />
                <XAxis dataKey="day" stroke="#475569" fontSize={10} fontWeight={900} tickLine={false} axisLine={false} />
                <YAxis stroke="#475569" fontSize={10} fontWeight={900} tickLine={false} axisLine={false} />
                <Tooltip 
                  contentStyle={{backgroundColor: '#0f172a', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '24px', boxShadow: '0 20px 40px rgba(0,0,0,0.6)'}}
                />
                <Line type="monotone" dataKey="min" stroke="#3b82f6" strokeWidth={6} dot={{r: 7, fill: '#3b82f6', strokeWidth: 3, stroke: '#0b0e14'}} activeDot={{r: 12, fill: '#3b82f6', stroke: '#fff', strokeWidth: 4}} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="glass-panel p-12 rounded-[4rem] border-white/5 shadow-2xl relative">
         <h3 className="text-[11px] font-black mb-10 uppercase tracking-[0.5em] text-slate-500">Sensei's Analytical Diagnostics</h3>
         <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
            <div className="p-10 bg-white/[0.01] rounded-[3rem] border border-white/5 shadow-inner group hover:bg-blue-600/5 hover:border-blue-500/20 transition-all duration-700">
               <div className="w-12 h-12 bg-blue-600/10 rounded-2xl flex items-center justify-center text-blue-500 mb-6 border border-blue-500/10 shadow-lg">
                  <i className="fas fa-chart-line"></i>
               </div>
               <p className="text-blue-500 font-black text-[9px] uppercase tracking-[0.3em] mb-4">Mastery Recommendation</p>
               <h4 className="text-2xl font-black text-white tracking-tight uppercase group-hover:text-blue-400 transition-colors">Verb Conjugates</h4>
               <p className="text-sm text-slate-500 mt-4 leading-relaxed italic opacity-80">Accuracy in Te-form conjugates has surged by 14% this cycle. Sustain this trajectory to unlock advanced N4 modules.</p>
            </div>
            <div className="p-10 bg-white/[0.01] rounded-[3rem] border border-white/5 shadow-inner group hover:bg-rose-600/5 hover:border-rose-500/20 transition-all duration-700">
               <div className="w-12 h-12 bg-rose-600/10 rounded-2xl flex items-center justify-center text-rose-500 mb-6 border border-rose-500/10 shadow-lg">
                  <i className="fas fa-triangle-exclamation"></i>
               </div>
               <p className="text-rose-500 font-black text-[9px] uppercase tracking-[0.3em] mb-4">Structural Vulnerability</p>
               <h4 className="text-2xl font-black text-white tracking-tight uppercase group-hover:text-rose-400 transition-colors">Directional Particles</h4>
               <p className="text-sm text-slate-500 mt-4 leading-relaxed italic opacity-80">Lesson 3 particle usage shows regression. Targeted drills in "は/に" are mandated to prevent proficiency decay.</p>
            </div>
            <div className="p-10 bg-white/[0.01] rounded-[3rem] border border-white/5 shadow-inner group hover:bg-emerald-600/5 hover:border-emerald-500/20 transition-all duration-700">
               <div className="w-12 h-12 bg-emerald-600/10 rounded-2xl flex items-center justify-center text-emerald-500 mb-6 border border-emerald-500/10 shadow-lg">
                  <i className="fas fa-bullseye"></i>
               </div>
               <p className="text-emerald-500 font-black text-[9px] uppercase tracking-[0.3em] mb-4">Target Milestone</p>
               <h4 className="text-2xl font-black text-white tracking-tight uppercase group-hover:text-emerald-400 transition-colors">1,000 Tokens</h4>
               <p className="text-sm text-slate-500 mt-4 leading-relaxed italic opacity-80">Current lexical volume: 840. You are 160 unique tokens away from the elite N5 proficiency threshold.</p>
            </div>
         </div>
      </div>
    </div>
  );
};

export default ProgressView;
