import React from 'react';
import { 
  Plus, 
  Search, 
  Edit2, 
  Trash2, 
  Briefcase,
  ExternalLink,
  Calendar,
  X as XIcon,
  Loader2,
  FileText,
  Filter,
  CheckCircle2,
  AlertCircle,
  Link as LinkIcon
} from 'lucide-react';
import { 
  collection, 
  addDoc, 
  updateDoc, 
  deleteDoc, 
  doc, 
  query, 
  orderBy, 
  onSnapshot,
  serverTimestamp
} from 'firebase/firestore';
import { db } from '../firebase';
import { useAuth } from '../contexts/AuthContext';
import { PublicOpportunity } from '../types';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '../lib/utils';

export const Opportunities: React.FC = () => {
  const { isEditor } = useAuth();
  const [opportunities, setOpportunities] = React.useState<PublicOpportunity[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [isModalOpen, setIsModalOpen] = React.useState(false);
  const [editingOpp, setEditingOpp] = React.useState<Partial<PublicOpportunity> | null>(null);
  const [saving, setSaving] = React.useState(false);
  const [filterType, setFilterType] = React.useState<'all' | 'job' | 'scheme'>('all');
  const [search, setSearch] = React.useState('');

  React.useEffect(() => {
    const q = query(collection(db, 'opportunities'), orderBy('createdAt', 'desc'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const docs = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as PublicOpportunity));
      setOpportunities(docs);
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingOpp?.title || !editingOpp?.link || !editingOpp?.type) return;
    setSaving(true);

    try {
      const oppData = {
        ...editingOpp,
        status: editingOpp.status || 'active',
        category: editingOpp.category || 'General',
        updatedAt: serverTimestamp(),
      };

      if (editingOpp.id) {
        await updateDoc(doc(db, 'opportunities', editingOpp.id), oppData);
      } else {
        await addDoc(collection(db, 'opportunities'), {
          ...oppData,
          createdAt: serverTimestamp(),
        });
      }
      setIsModalOpen(false);
      setEditingOpp(null);
    } catch (err) {
      console.error("Error saving opportunity:", err);
      alert("Failed to save entry.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm("Delete this entry?")) return;
    try {
      await deleteDoc(doc(db, 'opportunities', id));
    } catch (err) {
      console.error("Error deleting:", err);
    }
  };

  const filtered = opportunities.filter(o => {
    const matchesSearch = o.title.toLowerCase().includes(search.toLowerCase()) || 
                         o.description.toLowerCase().includes(search.toLowerCase());
    const matchesFilter = filterType === 'all' || o.type === filterType;
    return matchesSearch && matchesFilter;
  });

  return (
    <div className="space-y-10">
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <h2 className="text-5xl font-black tracking-tighter uppercase italic serif mb-2">
            Public Portal
          </h2>
          <p className="opacity-60 max-w-lg font-medium">
            Broadcast government schemes and job opportunities to the public infrastructure.
          </p>
        </div>
        {isEditor && (
          <button 
            onClick={() => {
              setEditingOpp({ type: 'job', status: 'active' });
              setIsModalOpen(true);
            }}
            className="flex items-center gap-2 px-6 py-3 border-2 border-[#141414] bg-[#141414] text-[#E4E3E0] font-bold uppercase tracking-tight hover:shadow-[4px_4px_0px_0px_rgba(30,30,30,0.5)] transition-all"
          >
            <Plus size={20} />
            Post New Opportunity
          </button>
        )}
      </header>

      {/* Control Bar */}
      <div className="flex flex-col md:flex-row gap-4 bg-white border-2 border-[#141414] p-4 shadow-[4px_4px_0px_0px_rgba(20,20,20,1)]">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 opacity-30" size={18} />
          <input 
            type="text" 
            placeholder="Search jobs & schemes..." 
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-[#E4E3E0]/20 border border-[#141414]/10 py-3 pl-10 pr-4 text-xs font-bold uppercase focus:bg-white focus:outline-none"
          />
        </div>
        <div className="flex gap-1">
           {(['all', 'job', 'scheme'] as const).map(t => (
             <button 
               key={t}
               onClick={() => setFilterType(t)}
               className={cn(
                 "px-4 py-2 text-[10px] font-black uppercase border-2 transition-all",
                 filterType === t ? "bg-[#141414] text-[#E4E3E0] border-[#141414]" : "bg-white text-[#141414] border-transparent hover:border-[#141414]/20"
               )}
             >
               {t}s
             </button>
           ))}
        </div>
      </div>

      {loading ? (
        <div className="space-y-4">
           {[1,2,3].map(i => <div key={i} className="h-32 bg-white border-2 border-[#141414] animate-pulse"></div>)}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6">
          {filtered.map((opp) => (
            <motion.div 
              layout
              key={opp.id}
              className="group bg-white border-2 border-[#141414] p-6 flex flex-col md:flex-row items-start gap-8 shadow-[4px_4px_0px_0px_rgba(20,20,20,1)] hover:translate-x-1 hover:translate-y-1 hover:shadow-none transition-all duration-300"
            >
              <div className={cn(
                "w-16 h-16 flex items-center justify-center shrink-0 border-2 border-[#141414]",
                opp.type === 'job' ? "bg-amber-100" : "bg-blue-100"
              )}>
                 {opp.type === 'job' ? <Briefcase size={28} /> : <FileText size={28} />}
              </div>

              <div className="flex-1 space-y-2">
                 <div className="flex flex-wrap items-center gap-3">
                    <span className="text-[10px] font-black uppercase tracking-widest px-2 py-0.5 bg-[#141414] text-[#E4E3E0]">
                       {opp.type}
                    </span>
                    <h3 className="text-xl font-black uppercase tracking-tight italic serif underline-offset-4 group-hover:underline">
                       {opp.title}
                    </h3>
                    {opp.status === 'expired' && (
                       <span className="flex items-center gap-1 text-[8px] font-black uppercase text-red-600 bg-red-100 px-2 py-0.5 border border-red-600/20">
                          <AlertCircle size={10} /> Expired
                       </span>
                    )}
                 </div>
                 <p className="text-sm opacity-60 line-clamp-2 leading-relaxed">{opp.description}</p>
                 <div className="flex flex-wrap gap-4 pt-2">
                    <div className="flex items-center gap-1 opacity-40 text-[10px] font-bold uppercase">
                       <Calendar size={12} />
                       {opp.deadline ? new Date(opp.deadline).toLocaleDateString() : 'No Deadline'}
                    </div>
                    <div className="flex items-center gap-1 opacity-40 text-[10px] font-bold uppercase">
                       <Filter size={12} />
                       {opp.category}
                    </div>
                 </div>
              </div>

              <div className="flex md:flex-col items-center gap-2 pt-2 md:pt-0 w-full md:w-auto">
                 <a 
                   href={opp.link} 
                   target="_blank" 
                   rel="noreferrer"
                   className="flex-1 md:w-full flex items-center justify-center gap-2 px-6 py-3 bg-[#141414] text-[#E4E3E0] text-[10px] font-black uppercase hover:bg-[#141414]/90 transition-all"
                 >
                    Apply <ExternalLink size={14} />
                 </a>
                 {isEditor && (
                   <div className="flex gap-2">
                      <button 
                        onClick={() => { setEditingOpp(opp); setIsModalOpen(true); }}
                        className="p-3 border-2 border-[#141414] hover:bg-[#141414]/5"
                      >
                         <Edit2 size={14} />
                      </button>
                      <button 
                        onClick={() => handleDelete(opp.id)}
                        className="p-3 border-2 border-[#141414] hover:bg-red-500 hover:text-white transition-all"
                      >
                         <Trash2 size={14} />
                      </button>
                   </div>
                 )}
              </div>
            </motion.div>
          ))}
          {filtered.length === 0 && (
            <div className="p-20 text-center border-4 border-dashed border-[#141414]/10 bg-white/50">
               <p className="uppercase font-mono text-xs opacity-40">Zero database matches for the active query.</p>
            </div>
          )}
        </div>
      )}

      {/* Editor Modal */}
      <AnimatePresence>
        {isModalOpen && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[70] bg-black/80 flex items-center justify-center p-4"
          >
            <motion.div 
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 20, opacity: 0 }}
              className="bg-[#E4E3E0] border-4 border-[#141414] w-full max-w-2xl overflow-hidden shadow-[12px_12px_0px_0px_rgba(20,20,20,0.5)]"
            >
               <div className="p-4 bg-[#141414] text-[#E4E3E0] flex justify-between items-center">
                  <h3 className="font-black uppercase tracking-widest text-[10px] italic">Public Opportunity // Database Commit</h3>
                  <button onClick={() => setIsModalOpen(false)}><XIcon size={20} /></button>
               </div>

               <form onSubmit={handleSave} className="p-8 space-y-6">
                  <div className="grid grid-cols-2 gap-6">
                     <div className="col-span-2">
                        <label className="block text-[10px] uppercase font-black opacity-40 mb-2">Opportunity Title</label>
                        <input 
                           type="text" 
                           required
                           value={editingOpp?.title || ''}
                           onChange={e => setEditingOpp(prev => ({ ...prev, title: e.target.value }))}
                           className="w-full border-2 border-[#141414] p-3 font-black text-lg focus:outline-none focus:bg-[#141414] focus:text-[#E4E3E0]"
                           placeholder="JUNIOR_SOFTWARE_ENGINEER"
                        />
                     </div>

                     <div>
                        <label className="block text-[10px] uppercase font-black opacity-40 mb-2">Classification</label>
                        <select 
                           value={editingOpp?.type}
                           onChange={e => setEditingOpp(prev => ({ ...prev, type: e.target.value as any }))}
                           className="w-full border-2 border-[#141414] p-3 text-xs font-black uppercase outline-none"
                        >
                           <option value="job">Public Sector Job</option>
                           <option value="scheme">Government Scheme</option>
                        </select>
                     </div>

                     <div>
                        <label className="block text-[10px] uppercase font-black opacity-40 mb-2">Category / Department</label>
                        <input 
                           type="text" 
                           value={editingOpp?.category || ''}
                           onChange={e => setEditingOpp(prev => ({ ...prev, category: e.target.value }))}
                           className="w-full border-2 border-[#141414] p-3 text-xs font-black uppercase outline-none"
                           placeholder="TECHNOLOGY"
                        />
                     </div>

                     <div className="col-span-2">
                        <label className="block text-[10px] uppercase font-black opacity-40 mb-2">Application URL / Portal Link</label>
                        <div className="relative">
                           <LinkIcon size={14} className="absolute left-3 top-1/2 -translate-y-1/2 opacity-40" />
                           <input 
                              type="url" 
                              required
                              value={editingOpp?.link || ''}
                              onChange={e => setEditingOpp(prev => ({ ...prev, link: e.target.value }))}
                              className="w-full border-2 border-[#141414] pl-10 pr-4 py-3 text-xs font-mono outline-none"
                              placeholder="https://ssc.nic.in/..."
                           />
                        </div>
                     </div>

                     <div>
                        <label className="block text-[10px] uppercase font-black opacity-40 mb-2">Deadline Date</label>
                        <input 
                           type="date" 
                           value={editingOpp?.deadline || ''}
                           onChange={e => setEditingOpp(prev => ({ ...prev, deadline: e.target.value }))}
                           className="w-full border-2 border-[#141414] p-3 text-xs font-mono outline-none"
                        />
                     </div>

                     <div>
                        <label className="block text-[10px] uppercase font-black opacity-40 mb-2">Availability Status</label>
                        <select 
                           value={editingOpp?.status}
                           onChange={e => setEditingOpp(prev => ({ ...prev, status: e.target.value as any }))}
                           className="w-full border-2 border-[#141414] p-3 text-xs font-black uppercase outline-none"
                        >
                           <option value="active">Active Intake</option>
                           <option value="expired">Call Closed</option>
                        </select>
                     </div>
                  </div>

                  <div>
                     <label className="block text-[10px] uppercase font-black opacity-40 mb-2">Detailed Summary / Requirements</label>
                     <textarea 
                        required
                        value={editingOpp?.description || ''}
                        onChange={e => setEditingOpp(prev => ({ ...prev, description: e.target.value }))}
                        className="w-full border-2 border-[#141414] p-4 text-sm font-medium min-h-[120px] focus:outline-none"
                        placeholder="Outline the eligibility criteria and key responsibilities..."
                     />
                  </div>

                  <div className="flex justify-end gap-3 pt-4">
                     <button 
                        type="button" 
                        onClick={() => setIsModalOpen(false)}
                        className="px-6 py-3 border-2 border-[#141414] font-bold uppercase text-[10px]"
                     >
                        Cancel
                     </button>
                     <button 
                        type="submit" 
                        disabled={saving}
                        className="px-10 py-3 bg-[#141414] text-[#E4E3E0] font-black uppercase text-[10px] flex items-center gap-2 hover:translate-x-1 hover:translate-y-1 hover:shadow-none transition-all disabled:opacity-50"
                     >
                        {saving && <Loader2 size={14} className="animate-spin" />}
                        {editingOpp?.id ? 'Synchronize Record' : 'Post Broadcast'}
                     </button>
                  </div>
               </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
