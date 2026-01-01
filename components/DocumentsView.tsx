
import React, { useState } from 'react';
import { StudyDocument } from '../types';

interface DocumentsViewProps {
  documents: StudyDocument[];
  setDocuments: React.Dispatch<React.SetStateAction<StudyDocument[]>>;
}

const DocumentsView: React.FC<DocumentsViewProps> = ({ documents, setDocuments }) => {
  const [showUpload, setShowUpload] = useState(false);
  const [formData, setFormData] = useState({ name: '', category: 'Grammar', desc: '' });

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const newDoc: StudyDocument = {
        id: Math.random().toString(36).substr(2, 9),
        name: formData.name || file.name,
        category: formData.category,
        description: formData.desc,
        type: file.type,
        size: file.size,
        uploadDate: new Date().toLocaleDateString(),
        data: event.target?.result as string
      };
      setDocuments(prev => [...prev, newDoc]);
      setShowUpload(false);
      setFormData({ name: '', category: 'Grammar', desc: '' });
    };
    reader.readAsDataURL(file);
  };

  const deleteDoc = (id: string) => {
    if (window.confirm("Delete this document?")) {
      setDocuments(prev => prev.filter(d => d.id !== id));
    }
  };

  return (
    <div className="space-y-8 animate-slide-up">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-3xl font-black">RESOURCE VAULT</h2>
          <p className="text-slate-400 font-medium">Your personal library of study materials.</p>
        </div>
        <button 
          onClick={() => setShowUpload(true)}
          className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white font-black rounded-xl transition-all flex items-center gap-2"
        >
          <i className="fas fa-plus"></i>
          UPLOAD NEW
        </button>
      </div>

      {showUpload && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80">
          <div className="w-full max-w-md glass-panel p-8 rounded-3xl space-y-6">
            <div className="flex justify-between items-center">
              <h3 className="text-xl font-bold">New Document</h3>
              <button onClick={() => setShowUpload(false)} className="text-slate-500 hover:text-white"><i className="fas fa-times"></i></button>
            </div>
            <div className="space-y-4">
              <input 
                type="text" placeholder="Document Title" 
                className="w-full p-4 bg-white/5 border border-white/10 rounded-xl focus:outline-none focus:border-blue-500"
                value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})}
              />
              <select 
                 className="w-full p-4 bg-white/5 border border-white/10 rounded-xl focus:outline-none focus:border-blue-500 appearance-none"
                 value={formData.category} onChange={e => setFormData({...formData, category: e.target.value})}
              >
                <option value="Grammar">Grammar</option>
                <option value="Vocabulary">Vocabulary</option>
                <option value="Kanji">Kanji</option>
                <option value="Reading">Reading</option>
              </select>
              <textarea 
                placeholder="Brief description..."
                className="w-full p-4 bg-white/5 border border-white/10 rounded-xl focus:outline-none focus:border-blue-500 h-24"
                value={formData.desc} onChange={e => setFormData({...formData, desc: e.target.value})}
              />
              <div className="relative group">
                <div className="w-full py-10 border-2 border-dashed border-white/10 rounded-2xl flex flex-col items-center justify-center group-hover:border-blue-500/50 transition-colors">
                  <i className="fas fa-cloud-arrow-up text-3xl text-slate-500 mb-2"></i>
                  <p className="text-sm font-bold text-slate-500">CHOOSE FILE</p>
                  <input type="file" className="absolute inset-0 opacity-0 cursor-pointer" onChange={handleFileUpload} />
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {documents.length === 0 && (
          <div className="col-span-full py-20 text-center glass-panel rounded-3xl border-dashed">
            <i className="fas fa-file-invoice text-6xl text-slate-800 mb-4"></i>
            <p className="text-slate-500 font-bold uppercase tracking-widest">No resources found</p>
          </div>
        )}
        {documents.map((doc) => (
          <div key={doc.id} className="glass-panel p-6 rounded-2xl hover:bg-white/5 transition-all group flex flex-col">
            <div className="flex items-start justify-between mb-4">
               <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${doc.type.includes('pdf') ? 'bg-rose-500/10 text-rose-500' : 'bg-blue-500/10 text-blue-500'}`}>
                 <i className={`fas ${doc.type.includes('pdf') ? 'fa-file-pdf' : 'fa-file-image'} text-xl`}></i>
               </div>
               <button onClick={() => deleteDoc(doc.id)} className="p-2 text-slate-700 hover:text-rose-500 transition-colors">
                 <i className="fas fa-trash"></i>
               </button>
            </div>
            <h4 className="font-bold text-lg mb-1 truncate">{doc.name}</h4>
            <p className="text-[10px] uppercase font-bold text-blue-500 mb-3">{doc.category} • {doc.uploadDate}</p>
            <p className="text-sm text-slate-500 line-clamp-2 mb-6">{doc.description || 'No description provided.'}</p>
            <div className="mt-auto pt-4 border-t border-white/5 flex gap-2">
              <a href={doc.data} download={doc.name} className="flex-1 py-3 text-center bg-white/5 hover:bg-white/10 rounded-xl text-xs font-bold transition-all">DOWNLOAD</a>
              <button className="flex-1 py-3 text-center bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold transition-all">PREVIEW</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default DocumentsView;
