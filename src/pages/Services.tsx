import React from 'react';
import { 
  Plus, 
  Search, 
  Edit2, 
  Trash2, 
  CheckCircle2, 
  XCircle,
  Briefcase,
  Code,
  Cpu,
  Globe,
  Database,
  Cloud,
  Layers,
  Monitor,
  Smartphone,
  ChevronUp,
  ChevronDown,
  X as XIcon,
  Loader2
} from 'lucide-react';
import { 
  collection, 
  addDoc, 
  getDocs, 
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
import { TechService } from '../types';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '../lib/utils';

const ICON_OPTIONS = [
  { name: 'Code', icon: Code },
  { name: 'Cpu', icon: Cpu },
  { name: 'Globe', icon: Globe },
  { name: 'Database', icon: Database },
  { name: 'Cloud', icon: Cloud },
  { name: 'Layers', icon: Layers },
  { name: 'Monitor', icon: Monitor },
  { name: 'Smartphone', icon: Smartphone },
  { name: 'Briefcase', icon: Briefcase },
];

export const Services: React.FC = () => {
  const { isAdmin } = useAuth();
  const [services, setServices] = React.useState<TechService[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [isModalOpen, setIsModalOpen] = React.useState(false);
  const [editingService, setEditingService] = React.useState<Partial<TechService> | null>(null);
  const [saving, setSaving] = React.useState(false);

  React.useEffect(() => {
    const q = query(collection(db, 'services'), orderBy('order', 'asc'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const docs = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as TechService));
      setServices(docs);
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingService?.name || !editingService?.description) return;
    setSaving(true);

    try {
      const serviceData = {
        ...editingService,
        active: editingService.active ?? true,
        order: editingService.order ?? services.length,
        updatedAt: serverTimestamp(),
      };

      if (editingService.id) {
        await updateDoc(doc(db, 'services', editingService.id), serviceData);
      } else {
        await addDoc(collection(db, 'services'), serviceData);
      }
      setIsModalOpen(false);
      setEditingService(null);
    } catch (err) {
      console.error("Error saving service:", err);
      alert("Unauthorized. Admin access required.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm("Remove this service from offerings?")) return;
    try {
      await deleteDoc(doc(db, 'services', id));
    } catch (err) {
      console.error("Error deleting service:", err);
      alert("Permission denied.");
    }
  };

  const reorder = async (id: string, direction: 'up' | 'down') => {
    const index = services.findIndex(s => s.id === id);
    if ((direction === 'up' && index === 0) || (direction === 'down' && index === services.length - 1)) return;

    const neighborIndex = direction === 'up' ? index - 1 : index + 1;
    const current = services[index];
    const neighbor = services[neighborIndex];

    try {
      await updateDoc(doc(db, 'services', current.id), { order: neighbor.order, updatedAt: serverTimestamp() });
      await updateDoc(doc(db, 'services', neighbor.id), { order: current.order, updatedAt: serverTimestamp() });
    } catch (err) {
      console.error("Reorder failed:", err);
    }
  };

  return (
    <div className="space-y-10">
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <h2 className="text-5xl font-black tracking-tighter uppercase italic serif mb-2">
            Service Stack
          </h2>
          <p className="opacity-60 max-w-lg font-medium">
            Define and manage the professional technical solutions provided by Aiman Tech Services.
          </p>
        </div>
        {isAdmin && (
          <button 
            onClick={() => {
              setEditingService({ active: true, iconName: 'Code', order: services.length });
              setIsModalOpen(true);
            }}
            className="flex items-center gap-2 px-6 py-3 border-2 border-[#141414] bg-[#141414] text-[#E4E3E0] font-bold uppercase tracking-tight hover:shadow-[4px_4px_0px_0px_rgba(30,30,30,0.5)] transition-all"
          >
            <Plus size={20} />
            Register Service
          </button>
        )}
      </header>

      {loading ? (
        <div className="space-y-4">
           {[1,2,3].map(i => <div key={i} className="h-24 bg-white border-2 border-[#141414] animate-pulse"></div>)}
        </div>
      ) : (
        <div className="space-y-4">
          {services.map((service, index) => {
            const Icon = ICON_OPTIONS.find(o => o.name === service.iconName)?.icon || Briefcase;
            return (
              <motion.div 
                layout
                key={service.id}
                className="bg-white border-2 border-[#141414] p-6 flex flex-col md:flex-row items-center gap-6 shadow-[4px_4px_0px_0px_rgba(20,20,20,1)] group"
              >
                <div className="flex flex-col gap-1">
                   <button onClick={() => reorder(service.id, 'up')} disabled={index === 0} className="p-1 hover:bg-[#141414]/10 disabled:opacity-20"><ChevronUp size={16} /></button>
                   <button onClick={() => reorder(service.id, 'down')} disabled={index === services.length - 1} className="p-1 hover:bg-[#141414]/10 disabled:opacity-20"><ChevronDown size={16} /></button>
                </div>
                
                <div className="w-16 h-16 bg-[#141414] text-[#E4E3E0] flex items-center justify-center">
                   <Icon size={32} />
                </div>

                <div className="flex-1 text-center md:text-left">
                   <div className="flex flex-col md:flex-row md:items-center gap-2 mb-1">
                      <h3 className="text-xl font-black uppercase tracking-tight italic serif">{service.name}</h3>
                      <span className="text-[10px] uppercase font-mono px-2 py-0.5 bg-[#141414]/5 border border-[#141414]/10 w-fit mx-auto md:mx-0">{service.category}</span>
                   </div>
                   <p className="text-xs opacity-60 line-clamp-2 max-w-2xl">{service.description}</p>
                </div>

                <div className="flex items-center gap-8">
                   <div className="flex flex-col items-center">
                      <p className="text-[8px] uppercase font-bold opacity-40 mb-1">Status</p>
                      {service.active ? (
                        <div className="flex items-center gap-1 text-green-600 text-[10px] font-bold uppercase"><CheckCircle2 size={14} /> Active</div>
                      ) : (
                        <div className="flex items-center gap-1 text-red-600 text-[10px] font-bold uppercase"><XCircle size={14} /> Offline</div>
                      )}
                   </div>

                   <div className="flex gap-2">
                      <button 
                         onClick={() => {
                           setEditingService(service);
                           setIsModalOpen(true);
                         }}
                         className="p-3 border border-[#141414]/20 hover:bg-[#141414] hover:text-[#E4E3E0] transition-all"
                      >
                         <Edit2 size={16} />
                      </button>
                      <button 
                         onClick={() => handleDelete(service.id)}
                         className="p-3 border border-[#141414]/20 hover:bg-red-500 hover:text-white transition-all"
                      >
                         <Trash2 size={16} />
                      </button>
                   </div>
                </div>
              </motion.div>
            );
          })}
          {services.length === 0 && (
            <div className="p-20 text-center border-2 border-dashed border-[#141414]/20">
               <p className="uppercase font-mono text-xs opacity-40">No services detected in the stack buffer.</p>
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
            className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4"
          >
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-[#E4E3E0] border-4 border-[#141414] w-full max-w-2xl overflow-hidden"
            >
               <div className="p-4 bg-[#141414] text-[#E4E3E0] flex justify-between items-center">
                  <h3 className="font-black uppercase tracking-widest text-xs italic">Service Schema // Edit Mode</h3>
                  <button onClick={() => setIsModalOpen(false)}><XIcon size={20} /></button>
               </div>

               <form onSubmit={handleSave} className="p-8 space-y-8">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                     <div className="space-y-6">
                        <div>
                           <label className="block text-[10px] uppercase font-bold opacity-40 mb-2">Service ID Name</label>
                           <input 
                              type="text" 
                              required
                              value={editingService?.name || ''}
                              onChange={e => setEditingService(prev => ({ ...prev, name: e.target.value }))}
                              className="w-full border-2 border-[#141414] p-3 font-black uppercase text-lg focus:outline-none focus:bg-[#141414] focus:text-[#E4E3E0] transition-all"
                              placeholder="CLOUD_ARCHITECTURE"
                           />
                        </div>
                        <div>
                           <label className="block text-[10px] uppercase font-bold opacity-40 mb-2">Iconography</label>
                           <div className="grid grid-cols-5 gap-2">
                              {ICON_OPTIONS.map(opt => (
                                <button
                                   key={opt.name}
                                   type="button"
                                   onClick={() => setEditingService(prev => ({ ...prev, iconName: opt.name }))}
                                   className={cn(
                                     "p-2 border border-[#141414]/20 flex items-center justify-center transition-all",
                                     editingService?.iconName === opt.name ? "bg-[#141414] text-[#E4E3E0]" : "bg-white hover:bg-[#141414]/5"
                                   )}
                                >
                                   <opt.icon size={20} />
                                </button>
                              ))}
                           </div>
                        </div>
                     </div>

                     <div className="space-y-6">
                        <div>
                           <label className="block text-[10px] uppercase font-bold opacity-40 mb-2">Category Label</label>
                           <input 
                              type="text" 
                              value={editingService?.category || ''}
                              onChange={e => setEditingService(prev => ({ ...prev, category: e.target.value }))}
                              className="w-full border-2 border-[#141414] p-3 text-xs font-bold uppercase focus:outline-none"
                              placeholder="DEVELOPMENT / CONSULTING"
                           />
                        </div>
                        <div className="flex items-center gap-4">
                           <div className="flex-1">
                              <label className="block text-[10px] uppercase font-bold opacity-40 mb-2">Price Estimate</label>
                              <input 
                                 type="text" 
                                 value={editingService?.priceRange || ''}
                                 onChange={e => setEditingService(prev => ({ ...prev, priceRange: e.target.value }))}
                                 className="w-full border-2 border-[#141414] p-3 text-xs font-mono"
                                 placeholder="$500 - $1500"
                              />
                           </div>
                           <div className="pt-6">
                              <button 
                                 type="button"
                                 onClick={() => setEditingService(prev => ({ ...prev, active: !prev?.active }))}
                                 className={cn(
                                   "px-4 py-3 border-2 border-[#141414] text-[10px] font-black uppercase transition-all",
                                   editingService?.active ? "bg-green-500 text-[#141414]" : "bg-[#141414] text-white opacity-40"
                                 )}
                              >
                                 {editingService?.active ? 'ACTIVE' : 'OFFLINE'}
                              </button>
                           </div>
                        </div>
                     </div>
                  </div>

                  <div>
                     <label className="block text-[10px] uppercase font-bold opacity-40 mb-2">Solution Description</label>
                     <textarea 
                        required
                        value={editingService?.description || ''}
                        onChange={e => setEditingService(prev => ({ ...prev, description: e.target.value }))}
                        className="w-full border-2 border-[#141414] p-4 text-sm font-medium min-h-[120px] focus:outline-none"
                        placeholder="Describe the technical solution in detail..."
                     />
                  </div>

                  <div className="flex justify-end gap-4 pt-4">
                     <button 
                        type="button" 
                        onClick={() => setIsModalOpen(false)}
                        className="px-6 py-3 border-2 border-[#141414] font-bold uppercase text-xs"
                     >
                        Cancel
                     </button>
                     <button 
                        type="submit" 
                        disabled={saving}
                        className="px-8 py-3 bg-[#141414] text-[#E4E3E0] font-black uppercase text-xs flex items-center gap-2 hover:shadow-[6px_6px_0px_0px_rgba(20,20,20,0.5)] transition-all disabled:opacity-50"
                     >
                        {saving && <Loader2 size={16} className="animate-spin" />}
                        {editingService?.id ? 'Update Offering' : 'Register Service'}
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
