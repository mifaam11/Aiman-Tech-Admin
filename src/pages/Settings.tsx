import React from 'react';
import { 
  Save, 
  Settings as SettingsIcon, 
  Globe, 
  Mail, 
  Copyright, 
  Power,
  RefreshCw
} from 'lucide-react';
import { motion } from 'motion/react';
import { 
  doc, 
  getDoc, 
  setDoc, 
  serverTimestamp,
  onSnapshot 
} from 'firebase/firestore';
import { db } from '../firebase';
import { SiteSettings } from '../types';
import { cn } from '../lib/utils';

export const Settings: React.FC = () => {
  const [settings, setSettings] = React.useState<SiteSettings>({
    siteName: 'Aiman Tech Services',
    contactEmail: 'contact@aiman-tech.com',
    footerText: '© 2026 Aiman Tech Services. All rights reserved.',
    maintenanceMode: false,
    updatedAt: null,
  });
  const [loading, setLoading] = React.useState(true);
  const [saving, setSaving] = React.useState(false);

  React.useEffect(() => {
    const unsub = onSnapshot(doc(db, 'settings', 'site'), (docSnap) => {
      if (docSnap.exists()) {
        setSettings(docSnap.data() as SiteSettings);
      }
      setLoading(false);
    });
    return () => unsub();
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await setDoc(doc(db, 'settings', 'site'), {
        ...settings,
        updatedAt: serverTimestamp(),
      });
      alert("Settings globally synchronized.");
    } catch (err) {
      console.error("Error saving settings:", err);
      alert("Unauthorized. Admin privileges required.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) return (
    <div className="flex items-center justify-center h-full">
      <RefreshCw size={32} className="animate-spin opacity-20" />
    </div>
  );

  return (
    <div className="space-y-12">
      <header>
        <h2 className="text-5xl font-black tracking-tighter uppercase italic serif mb-2">
          Site Configuration
        </h2>
        <p className="opacity-60 max-w-lg font-medium">
          Global parameters for the Aiman Tech public interface. Changes here reflect instantly across all production nodes.
        </p>
      </header>

      <form onSubmit={handleSave} className="grid grid-cols-1 lg:grid-cols-3 gap-10">
        <div className="lg:col-span-2 space-y-8">
          <div className="bg-white border-2 border-[#141414] shadow-[4px_4px_0px_0px_rgba(20,20,20,1)] p-8">
            <h3 className="text-sm font-black uppercase tracking-widest border-b border-[#141414] pb-4 mb-8 flex items-center gap-3 italic">
               <Globe size={18} />
               General Identity
            </h3>
            
            <div className="space-y-8">
               <div>
                  <label className="block text-[10px] uppercase font-mono font-bold opacity-50 mb-2">VIRTUAL_HOST_NAME</label>
                  <input 
                    type="text" 
                    value={settings.siteName}
                    onChange={e => setSettings(prev => ({ ...prev, siteName: e.target.value }))}
                    className="w-full border-2 border-[#141414] p-4 font-black uppercase italic serif text-2xl focus:outline-none focus:bg-[#141414] focus:text-[#E4E3E0] transition-all"
                  />
               </div>
               
               <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div>
                     <label className="block text-[10px] uppercase font-mono font-bold opacity-50 mb-2">CONTACT_EMAIL_BUFFER</label>
                     <div className="relative">
                        <Mail size={16} className="absolute left-4 top-1/2 -translate-y-1/2 opacity-30" />
                        <input 
                          type="email" 
                          value={settings.contactEmail}
                          onChange={e => setSettings(prev => ({ ...prev, contactEmail: e.target.value }))}
                          className="w-full border-2 border-[#141414] pl-12 pr-4 py-4 font-mono text-sm focus:outline-none"
                        />
                     </div>
                  </div>
                  <div>
                     <label className="block text-[10px] uppercase font-mono font-bold opacity-50 mb-2">COPYRIGHT_STRING</label>
                     <div className="relative">
                        <Copyright size={16} className="absolute left-4 top-1/2 -translate-y-1/2 opacity-30" />
                        <input 
                          type="text" 
                          value={settings.footerText}
                          onChange={e => setSettings(prev => ({ ...prev, footerText: e.target.value }))}
                          className="w-full border-2 border-[#141414] pl-12 pr-4 py-4 text-sm font-medium focus:outline-none"
                        />
                     </div>
                  </div>
               </div>
            </div>
          </div>

          <div className="flex justify-end pt-4">
             <button 
               type="submit"
               disabled={saving}
               className="flex items-center gap-3 px-10 py-5 bg-[#141414] text-[#E4E3E0] font-black uppercase tracking-tighter hover:shadow-[10px_10px_0px_0px_rgba(20,20,20,0.3)] transition-all disabled:opacity-50"
             >
               {saving ? <RefreshCw size={24} className="animate-spin" /> : <Save size={24} />}
               Push to Production
             </button>
          </div>
        </div>

        <div className="space-y-6">
           <div className="bg-white border-2 border-[#141414] shadow-[4px_4px_0px_0px_rgba(20,20,20,1)] p-8">
              <h3 className="text-sm font-black uppercase tracking-widest border-b border-[#141414] pb-4 mb-8 flex items-center gap-3 italic">
                 <Power size={18} />
                 System State
              </h3>
              
              <div className="space-y-6">
                 <div className="flex items-center justify-between p-4 bg-[#141414]/5">
                    <div>
                       <p className="text-sm font-black uppercase tracking-tight">Maintenance Mode</p>
                       <p className="text-[10px] opacity-60">Block public access to node</p>
                    </div>
                    <button 
                      type="button"
                      onClick={() => setSettings(prev => ({ ...prev, maintenanceMode: !prev.maintenanceMode }))}
                      className={cn(
                        "w-14 h-8 border-2 border-[#141414] relative transition-colors duration-300",
                        settings.maintenanceMode ? "bg-red-500" : "bg-white"
                      )}
                    >
                      <motion.div 
                        animate={{ x: settings.maintenanceMode ? 24 : 4 }}
                        className="w-6 h-4 top-1 absolute bg-[#141414]"
                      />
                    </button>
                 </div>
                 
                 <div className="p-4 border-l-4 border-[#141414] bg-[#141414]/5 space-y-2">
                    <p className="text-[10px] font-mono uppercase opacity-50">Last Synchronized</p>
                    <p className="text-xs font-black">
                       {settings.updatedAt?.toDate ? new Date(settings.updatedAt.toDate()).toLocaleString() : 'UNDEFINED_STATE'}
                    </p>
                 </div>
              </div>
           </div>

           <div className="p-8 border-2 border-[#141414] bg-white text-[#141414] relative overflow-hidden">
              <div className="relative z-10">
                 <h3 className="font-black uppercase tracking-tighter italic mb-4">Integrity Check</h3>
                 <p className="text-xs font-medium opacity-70 mb-4 leading-relaxed">
                    All updates to the site configuration are signed by your identity and propagated via globally distributed edge caches.
                 </p>
                 <div className="h-1 w-full bg-[#141414]/10 mb-4">
                    <motion.div 
                      animate={{ width: ["0%", "100%"] }} 
                      transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                      className="h-full bg-[#141414]" 
                    />
                 </div>
              </div>
              <SettingsIcon size={120} className="absolute -bottom-10 -right-10 opacity-5" />
           </div>
        </div>
      </form>
    </div>
  );
};
