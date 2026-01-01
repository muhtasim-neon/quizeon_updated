
import React from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line, Cell } from 'recharts';

const data = [
  { name: 'Vocab', val: 75, color: '#3b82f6' },
  { name: 'Kanji', val: 60, color: '#8b5cf6' },
  { name: 'Grammar', val: 45, color: '#10b981' },
  { name: 'Listening', val: 30, color: '#f59e0b' },
];

const weekly = [
  { day: 'Mon', min: 45 },
  { day: 'Tue', min: 120 },
  { day: 'Wed', min: 30 },
  { day: 'Thu', min: 90 },
  { day: 'Fri', min: 60 },
  { day: 'Sat', min: 180 },
  { day: 'Sun', min: 40 },
];

const ProgressView: React.FC = () => {
  return (
    <div className="space-y-8 animate-slide-up">
      <h2 className="text-3xl font-black">PROGRESS TRACKING</h2>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="glass-panel p-8 rounded-[2rem] border-white/5">
          <h3 className="text-lg font-bold mb-8 uppercase tracking-widest text-slate-500">Skills Mastery</h3>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="name" stroke="#64748b" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="#64748b" fontSize={12} tickLine={false} axisLine={false} />
                <Tooltip 
                  cursor={{fill: 'rgba(255,255,255,0.05)'}}
                  contentStyle={{backgroundColor: '#0f172a', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px'}}
                />
                <Bar dataKey="val" radius={[6, 6, 0, 0]}>
                   {data.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="glass-panel p-8 rounded-[2rem] border-white/5">
          <h3 className="text-lg font-bold mb-8 uppercase tracking-widest text-slate-500">Study Frequency</h3>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={weekly}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="day" stroke="#64748b" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="#64748b" fontSize={12} tickLine={false} axisLine={false} />
                <Tooltip 
                  contentStyle={{backgroundColor: '#0f172a', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px'}}
                />
                <Line type="monotone" dataKey="min" stroke="#3b82f6" strokeWidth={4} dot={{r: 6, fill: '#3b82f6', strokeWidth: 0}} activeDot={{r: 8}} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="glass-panel p-8 rounded-[2rem] border-white/5">
         <h3 className="text-lg font-bold mb-6 uppercase tracking-widest text-slate-500">Learning Insights</h3>
         <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="p-6 bg-white/5 rounded-2xl">
               <p className="text-blue-500 font-bold mb-2">Most Improved</p>
               <h4 className="text-2xl font-black">VERB CONJUGATION</h4>
               <p className="text-sm text-slate-500 mt-2">Your accuracy increased by 14% this week.</p>
            </div>
            <div className="p-6 bg-white/5 rounded-2xl">
               <p className="text-purple-500 font-bold mb-2">Weakest Area</p>
               <h4 className="text-2xl font-black">TIME PARTICLES</h4>
               <p className="text-sm text-slate-500 mt-2">Spend more time on Lesson 3 grammar points.</p>
            </div>
            <div className="p-6 bg-white/5 rounded-2xl">
               <p className="text-emerald-500 font-bold mb-2">Next Milestone</p>
               <h4 className="text-2xl font-black">1,000 WORDS</h4>
               <p className="text-sm text-slate-500 mt-2">You are 160 words away from N5 proficiency.</p>
            </div>
         </div>
      </div>
    </div>
  );
};

export default ProgressView;
