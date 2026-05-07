import React from 'react';
import { 
  Users, 
  FileText, 
  ArrowUpRight, 
  Activity,
  Eye,
  MessageSquare
} from 'lucide-react';
import { motion } from 'motion/react';
import { useAuth } from '../contexts/AuthContext';
import { collection, query, getDocs, limit } from 'firebase/firestore';
import { db } from '../firebase';
import { cn } from '../lib/utils';

const StatCard = ({ title, value, icon: Icon, trend }: any) => (
  <div className="bg-white border border-slate-200 p-6 shadow-sm flex flex-col justify-between rounded-2xl group hover:border-indigo-500 hover:shadow-md transition-all duration-300">
    <div className="flex justify-between items-start mb-4">
      <div className="p-3 bg-indigo-50 text-indigo-600 rounded-xl group-hover:bg-indigo-600 group-hover:text-white transition-all">
        <Icon size={20} />
      </div>
      {trend && (
        <span className="text-[10px] font-bold tracking-tight flex items-center gap-1 text-emerald-600 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-100">
          <ArrowUpRight size={10} />
          {trend}
        </span>
      )}
    </div>
    <div>
      <h3 className="text-[10px] uppercase text-slate-400 font-bold tracking-widest mb-1">{title}</h3>
      <p className="text-3xl font-black tracking-tight tabular-nums text-slate-900">{value}</p>
    </div>
  </div>
);

export const Dashboard: React.FC = () => {
  const { profile } = useAuth();
  const [stats, setStats] = React.useState({
    totalUsers: 0,
    totalPosts: 0,
  });

  React.useEffect(() => {
    const fetchStats = async () => {
      try {
        const usersSnap = await getDocs(collection(db, 'users'));
        const postsSnap = await getDocs(collection(db, 'posts'));
        setStats({
          totalUsers: usersSnap.size,
          totalPosts: postsSnap.size,
        });
      } catch (err) {
        console.error("Error fetching stats:", err);
      }
    };
    fetchStats();
  }, []);

  return (
    <div className="space-y-12">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h2 className="text-4xl font-black tracking-tight text-slate-900 mb-2 italic">
            System <span className="text-indigo-600 italic">Core</span>
          </h2>
          <p className="text-slate-500 max-w-lg text-sm font-medium">
            Authorized session for <span className="text-indigo-600 font-bold underline underline-offset-4 decoration-indigo-600/30">{profile?.displayName}</span>. Analyzing operational performance.
          </p>
        </div>
        <div className="flex gap-3">
          <button className="px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold uppercase tracking-widest rounded-full transition-all shadow-lg shadow-indigo-600/20">
            Live Stream
          </button>
          <button className="px-6 py-3 border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 text-xs font-bold uppercase tracking-widest rounded-full transition-all shadow-sm">
            Refresh Logs
          </button>
        </div>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard title="Active Users" value={stats.totalUsers} icon={Users} trend="+12%" />
        <StatCard title="Blog Posts" value={stats.totalPosts} icon={FileText} trend="+2 new" />
        <StatCard title="Total Traffic" value="24.8K" icon={Eye} trend="+54%" />
        <StatCard title="Queue Status" value="12" icon={MessageSquare} trend="0 new" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
           <div className="p-5 border-b border-slate-100 bg-slate-50/50 flex items-center justify-between">
              <div className="flex items-center gap-3">
                 <div className="p-1.5 bg-indigo-100 text-indigo-600 rounded-lg">
                    <Activity size={16} />
                 </div>
                 <h3 className="text-[10px] font-bold uppercase tracking-widest text-slate-600">Operation Manifest</h3>
              </div>
              <button className="text-[10px] font-black uppercase tracking-widest text-indigo-600 hover:text-indigo-700 border-b border-indigo-600/30">Detailed Report</button>
           </div>
           <div className="p-0 divide-y divide-slate-100">
              {[
                { event: 'Post Published', user: 'Admin', time: '12 mins ago', details: 'Aiman Tech: 2026 Roadmap', status: 'success' },
                { event: 'User Registered', user: 'System', time: '1 hour ago', details: 'mifaam11@gmail.com', status: 'info' },
                { event: 'Security Alert', user: 'Sentinel', time: '3 hours ago', details: 'DDoS mitigation active', status: 'warning' },
                { event: 'Config Updated', user: 'Admin', time: '5 hours ago', details: 'API endpoints optimized', status: 'success' },
              ].map((log, i) => (
                <div key={i} className="flex flex-col md:flex-row md:items-center justify-between p-5 hover:bg-slate-50 transition-colors group">
                   <div className="flex gap-4 items-center">
                      <div className={cn(
                        "w-2 h-2 rounded-full ring-4 ring-white shadow-sm",
                        log.status === 'success' ? "bg-emerald-500 ring-emerald-50" : log.status === 'warning' ? "bg-amber-500 ring-amber-50" : "bg-indigo-500 ring-indigo-50"
                      )}></div>
                      <div>
                         <p className="text-sm font-bold text-slate-900 tracking-tight">{log.event}</p>
                         <p className="text-[11px] text-slate-400 font-medium tracking-tight">{log.details}</p>
                      </div>
                   </div>
                   <div className="flex items-center gap-6 mt-3 md:mt-0">
                      <span className="text-[9px] font-bold text-indigo-600 bg-indigo-50 px-2 py-1 rounded uppercase tracking-tighter group-hover:bg-indigo-100 transition-colors">@{log.user}</span>
                      <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest group-hover:text-slate-600 transition-colors">{log.time}</span>
                   </div>
                </div>
              ))}
           </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm divide-y divide-slate-100 h-fit">
           <div className="pb-6">
              <div className="flex items-center gap-2 mb-8">
                 <div className="h-1.5 w-1.5 rounded-full bg-indigo-600"></div>
                 <h3 className="text-[10px] uppercase text-slate-400 font-bold tracking-widest">Network Health</h3>
              </div>
              <div className="space-y-8">
                {[
                  { label: 'Latency', value: '45ms', status: 'optimal' },
                  { label: 'Connections', value: '1.2K', status: 'optimal' },
                  { label: 'Load', value: '18%', status: 'optimal' },
                  { label: 'RAM Pool', value: '52%', status: 'warning' },
                ].map((item, i) => (
                  <div key={i} className="flex justify-between items-end pb-3 border-b border-slate-50 last:border-0 last:pb-0">
                    <div>
                        <p className="text-[9px] uppercase font-bold text-slate-400 mb-1">{item.label}</p>
                        <p className="text-2xl font-black tracking-tight text-slate-900 tabular-nums">{item.value}</p>
                    </div>
                    <div className={cn(
                      "px-2 py-0.5 text-[8px] font-black uppercase rounded-full border shadow-sm",
                      item.status === 'optimal' ? "text-emerald-700 bg-emerald-50 border-emerald-100" : "text-amber-700 bg-amber-50 border-amber-100"
                    )}>
                        {item.status}
                    </div>
                  </div>
                ))}
              </div>
           </div>
           
           <div className="pt-6">
              <div className="p-4 rounded-xl bg-indigo-50 border border-indigo-100">
                <p className="text-[8px] uppercase text-indigo-400 font-bold tracking-widest mb-1">Compute Region</p>
                <p className="text-[10px] font-black text-indigo-900 tracking-tight uppercase">ASIA-SOUTH-A // STABLE</p>
              </div>
           </div>
        </div>
      </div>
    </div>
  );
};
