
import React, { useState } from 'react';
import { StudyDocument } from '../types';

interface DocumentsViewProps {
  documents: StudyDocument[];
  setDocuments: React.Dispatch<React.SetStateAction<StudyDocument[]>>;
}

const DocumentsView: React.FC<DocumentsViewProps> = ({ documents, setDocuments }) => {
  const [showUpload, setShowUpload] = useState(false);
  const [previewDoc, setPreviewDoc] = useState<StudyDocument | null>(null);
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
    if (window.confirm("Permanently remove this resource from the vault?")) {
      setDocuments(prev => prev.filter(d => d.id !== id));
    }
  };

  return (
    <div className="space-y-10 animate-slide-up pb-24">
      <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div>
          <h2 className="text-4xl font-black tracking-tighter text-white">RESOURCE VAULT</h2>
          <p className="text-slate-400 font-medium mt-1">Managed storage for your custom JLPT curriculum.</p>
        </div>
        <button 
          onClick={() => setShowUpload(true)}
          className="px-10 py-4 bg-blue-600 hover:bg-blue-500 text-white font-black rounded-2xl transition-all shadow-xl shadow-blue-600/20 flex items-center gap-3 uppercase tracking-widest text-xs"
        >
          <i className="fas fa-plus"></i>
          SECURE UPLOAD
        </button>
      </header>

      {showUpload && (
        <div className="fixed inset-0 z-[2000] flex items-center justify-center p-4 bg-black/90 backdrop-blur-md">
          <div className="w-full max-w-xl glass-panel p-10 rounded-[3rem] space-y-8 animate-slide-up shadow-2xl border-white/10">
            <div className="flex justify-between items-center">
              <h3 className="text-2xl font-black text-white uppercase tracking-tighter">New Resource</h3>
              <button onClick={() => setShowUpload(false)} className="text-slate-500 hover:text-white transition-colors"><i className="fas fa-times text-xl"></i></button>
            </div>
            <div className="space-y-6">
              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest px-2">Label</label>
                <input 
                  type="text" placeholder="e.g. Lesson 5 Grammar Notes" 
                  className="w-full p-5 bg-white/[0.03] border border-white/10 rounded-2xl focus:outline-none focus:border-blue-500 text-white font-bold transition-all"
                  value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})}
                />
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest px-2">Module</label>
                <select 
                   className="w-full p-5 bg-[#141a23] border border-white/10 rounded-2xl focus:outline-none focus:border-blue-500 text-white font-bold appearance-none cursor-pointer"
                   value={formData.category} onChange={e => setFormData({...formData, category: e.target.value})}
                >
                  <option value="Grammar">Grammar Rules</option>
                  <option value="Vocabulary">Word Lists</option>
                  <option value="Kanji">Stroke Charts</option>
                  <option value="Reading">Comprehension</option>
                </select>
              </div>
              <div className="relative group">
                <div className="w-full py-16 border-2 border-dashed border-white/10 rounded-[2.5rem] flex flex-col items-center justify-center group-hover:border-blue-500/50 transition-all bg-white/[0.01]">
                  <i className="fas fa-cloud-arrow-up text-5xl text-blue-500/50 mb-4 group-hover:scale-110 transition-transform"></i>
                  <p className="text-xs font-black text-slate-500 uppercase tracking-widest">DRAG & DROP OR BROWSE</p>
                  <p className="text-[10px] text-slate-700 mt-2">Support: PDF, JPEG, PNG</p>
                  <input type="file" className="absolute inset-0 opacity-0 cursor-pointer" onChange={handleFileUpload} accept="application/pdf,image/*" />
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {previewDoc && (
        <div className="fixed inset-0 z-[2001] flex items-center justify-center p-4 bg-black/95 backdrop-blur-lg">
          <div className="w-full max-w-6xl glass-panel h-[90vh] rounded-[3.5rem] flex flex-col overflow-hidden animate-slide-up border-white/10 shadow-[0_0_100px_rgba(0,0,0,0.5)]">
            <header className="p-8 border-b border-white/5 flex justify-between items-center bg-white/[0.02]">
              <div className="flex items-center gap-6">
                 <div className="w-14 h-14 bg-blue-600/10 rounded-2xl flex items-center justify-center text-blue-500 border border-blue-500/10">
                   <i className={`fas ${previewDoc.type.includes('pdf') ? 'fa-file-pdf' : 'fa-file-image'} text-2xl`}></i>
                 </div>
                 <div>
                   <h3 className="text-2xl font-black text-white">{previewDoc.name}</h3>
                   <p className="text-[10px] font-black text-slate-500 uppercase tracking-[0.3em]">{previewDoc.category} • RESOURCE ID: {previewDoc.id}</p>
                 </div>
              </div>
              <button onClick={() => setPreviewDoc(null)} className="w-14 h-14 glass-panel rounded-2xl flex items-center justify-center text-slate-500 hover:text-rose-500 transition-all"><i className="fas fa-times text-xl"></i></button>
            </header>
            <div className="flex-1 overflow-auto bg-black/40 p-10 flex justify-center items-start">
               {previewDoc.type.includes('pdf') ? (
                 <iframe src={previewDoc.data} className="w-full h-full rounded-2xl shadow-2xl" />
               ) : (
                 <img src={previewDoc.data} alt={previewDoc.name} className="max-w-full rounded-2xl shadow-2xl border border-white/5" />
               )}
            </div>
            <footer className="p-6 border-t border-white/5 bg-white/[0.02] flex justify-center gap-4">
              <a href={previewDoc.data} download={previewDoc.name} className="px-12 py-5 bg-white text-slate-900 font-black rounded-2xl uppercase tracking-widest text-xs hover:scale-105 transition-all">DOWNLOAD LOCAL COPY</a>
            </footer>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
        {documents.length === 0 && (
          <div className="col-span-full py-40 text-center glass-panel rounded-[3.5rem] border-dashed border-2 border-white/5 opacity-50">
            <i className="fas fa-file-invoice text-7xl text-slate-800 mb-6"></i>
            <p className="text-slate-500 font-black uppercase tracking-[0.5em] text-sm">Vault Empty</p>
            <p className="text-slate-600 mt-2 font-medium">Upload your first curriculum asset to begin tracking.</p>
          </div>
        )}
        {documents.map((doc) => (
          <div key={doc.id} className="glass-panel p-8 rounded-[3rem] border-white/5 hover:border-blue-500/20 transition-all group relative overflow-hidden flex flex-col shadow-xl">
            <div className="absolute top-0 right-0 w-24 h-24 bg-blue-600/5 blur-3xl group-hover:bg-blue-600/10 transition-all" />
            
            <div className="flex items-start justify-between mb-6 relative z-10">
               <div className={`w-14 h-14 rounded-2xl flex items-center justify-center shadow-lg border border-white/5 ${doc.type.includes('pdf') ? 'bg-rose-600/10 text-rose-500' : 'bg-emerald-600/10 text-emerald-500'}`}>
                 <i className={`fas ${doc.type.includes('pdf') ? 'fa-file-pdf' : 'fa-file-image'} text-2xl`}></i>
               </div>
               <button onClick={() => deleteDoc(doc.id)} className="w-10 h-10 glass-panel rounded-xl flex items-center justify-center text-slate-700 hover:text-rose-500 transition-colors">
                 <i className="fas fa-trash-can text-sm"></i>
               </button>
            </div>

            <h4 className="font-black text-xl text-white mb-1 truncate tracking-tight">{doc.name}</h4>
            <div className="flex items-center gap-3 mb-4">
              <span className="text-[9px] font-black px-2.5 py-1 bg-blue-600/10 text-blue-500 rounded-lg uppercase tracking-widest">{doc.category}</span>
              <span className="text-[9px] font-bold text-slate-600 uppercase tracking-widest">{doc.uploadDate}</span>
            </div>
            
            <p className="text-sm text-slate-500 line-clamp-2 mb-8 font-medium leading-relaxed italic opacity-80 h-10">
              {doc.description || "Stored intelligence for N5 proficiency training."}
            </p>

            <div className="mt-auto grid grid-cols-2 gap-3 relative z-10">
              <button 
                onClick={() => setPreviewDoc(doc)}
                className="py-4 bg-white/[0.04] hover:bg-blue-600 hover:text-white rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all shadow-md active:scale-95"
              >
                PREVIEW
              </button>
              <a 
                href={doc.data} download={doc.name}
                className="py-4 bg-white/[0.04] hover:bg-white/[0.1] rounded-2xl text-[10px] font-black uppercase tracking-widest text-center flex items-center justify-center transition-all shadow-md active:scale-95"
              >
                EXPORT
              </a>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default DocumentsView;
