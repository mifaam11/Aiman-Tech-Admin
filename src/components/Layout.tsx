import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { 
  LayoutDashboard, 
  FileText, 
  Users, 
  Settings, 
  LogOut, 
  ChevronRight,
  Menu,
  X,
  Briefcase,
  ShoppingBag,
  Globe
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { auth } from '../firebase';
import { cn } from '../lib/utils';
import { motion, AnimatePresence } from 'motion/react';

const SidebarItem = ({ icon: Icon, label, path, active }: { icon: any, label: string, path: string, active: boolean }) => (
  <Link 
    to={path}
    className={cn(
      "flex items-center gap-3 px-4 py-3 text-sm font-medium transition-all duration-200 border-l-2",
      active 
        ? "bg-indigo-50 text-indigo-600 border-indigo-600" 
        : "text-slate-500 hover:bg-slate-50 hover:text-slate-900 border-transparent"
    )}
  >
    <Icon size={18} />
    <span>{label}</span>
    {active && <ChevronRight size={14} className="ml-auto opacity-50" />}
  </Link>
);

export const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { profile, isAdmin, isEditor } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = React.useState(false);

  const handleLogout = async () => {
    await auth.signOut();
    navigate('/login');
  };

  const navItems = [
    { label: 'Dashboard', icon: LayoutDashboard, path: '/', show: true },
    { label: 'Public Portal', icon: Globe, path: '/opportunities', show: isEditor },
    { label: 'Digital Shop', icon: ShoppingBag, path: '/shop', show: isEditor },
    { label: 'Services', icon: Briefcase, path: '/services', show: isEditor },
    { label: 'Blog Posts', icon: FileText, path: '/blogs', show: isEditor },
    { label: 'User Management', icon: Users, path: '/users', show: isAdmin },
    { label: 'Site Settings', icon: Settings, path: '/settings', show: isAdmin },
  ];

  return (
    <div className="flex h-screen bg-slate-50 text-slate-900 font-sans selection:bg-indigo-600 selection:text-white">
      {/* Sidebar - Desktop */}
      <aside className="hidden md:flex flex-col w-64 border-r border-slate-200 bg-white">
        <div className="p-6 border-b border-slate-100/50">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-600 flex items-center justify-center font-black text-white text-lg tracking-tighter">ATS</div>
            <div>
              <h1 className="text-sm font-bold tracking-tight text-slate-900 leading-tight">AIMAN TECH</h1>
              <p className="text-[9px] uppercase text-indigo-600 font-bold tracking-widest leading-tight">Admin System</p>
            </div>
          </div>
        </div>

        <nav className="flex-1 mt-6 px-3 space-y-1">
          {navItems.filter(item => item.show).map((item) => (
            <SidebarItem 
              key={item.path}
              icon={item.icon}
              label={item.label}
              path={item.path}
              active={location.pathname === item.path}
            />
          ))}
        </nav>

        <div className="p-4 border-t border-slate-100/50 space-y-4">
          <div className="px-2">
            <p className="text-[10px] uppercase text-slate-400 font-bold tracking-widest mb-3">SYSTEM ACCOUNT</p>
            <div className="flex items-center gap-3 p-3 rounded-xl bg-slate-50 border border-slate-100">
              <div className="w-9 h-9 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-600 text-xs font-bold ring-2 ring-white">
                {profile?.displayName?.charAt(0) || profile?.email.charAt(0)}
              </div>
              <div className="overflow-hidden">
                <p className="text-xs font-bold truncate text-slate-900">{profile?.displayName || 'User'}</p>
                <p className="text-[9px] uppercase text-slate-400 font-bold truncate tracking-tight">{profile?.role}</p>
              </div>
            </div>
          </div>
          <button 
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 px-4 py-2.5 text-[10px] font-bold text-slate-500 hover:text-white hover:bg-red-500 hover:border-red-600 border border-slate-200 rounded-xl transition-all duration-200 uppercase tracking-widest bg-white shadow-sm"
          >
            <LogOut size={14} />
            Term. Session
          </button>
        </div>
      </aside>

      {/* Mobile Menu Overlay */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/80 md:hidden backdrop-blur-sm"
            onClick={() => setIsMobileMenuOpen(false)}
          >
            <motion.aside 
              initial={{ x: -280 }}
              animate={{ x: 0 }}
              exit={{ x: -280 }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="w-64 h-full bg-slate-900 border-r border-slate-800 flex flex-col pt-20"
              onClick={e => e.stopPropagation()}
            >
              <nav className="flex-1 px-3">
                {navItems.filter(item => item.show).map((item) => (
                  <SidebarItem 
                    key={item.path}
                    icon={item.icon}
                    label={item.label}
                    path={item.path}
                    active={location.pathname === item.path}
                  />
                ))}
              </nav>
              <div className="p-4 border-t border-slate-800">
                <button 
                  onClick={handleLogout}
                  className="w-full flex items-center justify-center gap-2 px-4 py-2 text-sm font-bold border border-slate-700 text-slate-400"
                >
                  <LogOut size={16} />
                  Sign Out
                </button>
              </div>
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col overflow-hidden relative">
        {/* Top Header */}
        <header className="h-16 flex items-center justify-between px-6 border-b border-slate-200 bg-white/80 backdrop-blur-md sticky top-0 z-40">
          <button 
            className="md:hidden text-slate-500"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          >
            {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
          
          <div className="flex items-center gap-4">
             <div className="h-2 w-2 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.3)]"></div>
             <p className="text-[10px] uppercase font-bold tracking-widest text-slate-400">Environment Online</p>
          </div>

          <div className="hidden md:flex gap-6 items-center">
             <div className="text-[10px] uppercase font-bold tracking-widest text-slate-500 bg-slate-100/50 border border-slate-200 px-4 py-1.5 rounded-full">
                {new Date().toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' })}
             </div>
          </div>
        </header>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-6 md:p-10 bg-slate-50">
          {children}
        </div>
      </main>
    </div>
  );
};
