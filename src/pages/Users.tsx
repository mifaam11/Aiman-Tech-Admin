import React from 'react';
import { 
  Shield, 
  ShieldCheck, 
  ShieldAlert, 
  User as UserIcon,
  Search,
  MoreVertical,
  Activity,
  ArrowRight
} from 'lucide-react';
import { 
  collection, 
  onSnapshot, 
  doc, 
  updateDoc, 
  query, 
  orderBy 
} from 'firebase/firestore';
import { db } from '../firebase';
import { useAuth } from '../contexts/AuthContext';
import { UserProfile, UserRole } from '../types';
import { cn } from '../lib/utils';

const RoleBadge = ({ role }: { role: UserRole }) => {
  const styles = {
    admin: "text-red-600 bg-red-50 border-red-200",
    editor: "text-blue-600 bg-blue-50 border-blue-200",
    viewer: "text-gray-600 bg-gray-50 border-gray-200",
  };

  const Icons = {
    admin: ShieldAlert,
    editor: ShieldCheck,
    viewer: Shield,
  };

  const Icon = Icons[role];

  return (
    <span className={cn(
      "px-3 py-1 text-[10px] uppercase font-black border flex items-center gap-1.5 w-fit",
      styles[role]
    )}>
      <Icon size={12} />
      {role}
    </span>
  );
};

export const Users: React.FC = () => {
  const { profile: loggedInProfile } = useAuth();
  const [users, setUsers] = React.useState<UserProfile[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [search, setSearch] = React.useState('');

  React.useEffect(() => {
    const q = query(collection(db, 'users'), orderBy('createdAt', 'desc'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const docs = snapshot.docs.map(doc => doc.data() as UserProfile);
      setUsers(docs);
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const handleRoleChange = async (uid: string, newRole: UserRole) => {
    if (uid === loggedInProfile?.uid) {
      alert("You cannot change your own role.");
      return;
    }
    if (!window.confirm(`Promote/Demote user to ${newRole.toUpperCase()}?`)) return;

    try {
      await updateDoc(doc(db, 'users', uid), {
        role: newRole
      });
    } catch (err) {
      console.error("Error updating role:", err);
      alert("Permission denied. Only admins can modify roles.");
    }
  };

  const filteredUsers = users.filter(u => 
    u.email.toLowerCase().includes(search.toLowerCase()) || 
    u.displayName?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-10">
      <header>
        <h2 className="text-5xl font-black tracking-tighter uppercase italic serif mb-2">
          User Directory
        </h2>
        <p className="opacity-60 max-w-lg font-medium">
          Control access levels across the platform. Assign roles carefully to ensure system security and data integrity.
        </p>
      </header>

      <div className="bg-white border-2 border-[#141414] shadow-[4px_4px_0px_0px_rgba(20,20,20,1)]">
        <div className="p-4 border-b border-[#141414] bg-[#141414]/5 flex items-center gap-4">
          <Search size={18} className="opacity-30" />
          <input 
            type="text" 
            placeholder="Search by identity string or email buffer..." 
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="flex-1 bg-transparent border-none focus:ring-0 text-sm font-medium"
          />
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#141414]/20 bg-[#141414]/10">
                <th className="p-4 text-[10px] uppercase font-mono tracking-widest opacity-50">Identity</th>
                <th className="p-4 text-[10px] uppercase font-mono tracking-widest opacity-50">Access Tier</th>
                <th className="p-4 text-[10px] uppercase font-mono tracking-widest opacity-50 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#141414]/10">
              {filteredUsers.map((user) => (
                <tr key={user.uid} className="hover:bg-[#141414]/5 group transition-colors">
                  <td className="p-4">
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 bg-[#141414] text-[#E4E3E0] flex items-center justify-center font-black">
                        {user.displayName?.charAt(0) || user.email.charAt(0)}
                      </div>
                      <div>
                        <p className="font-black uppercase tracking-tight text-sm">{user.displayName || 'Anonymous Node'}</p>
                        <p className="text-xs opacity-50 font-mono italic">{user.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="p-4">
                    <RoleBadge role={user.role} />
                  </td>
                  <td className="p-4 text-right">
                    <div className="flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      <select 
                        className="text-[10px] uppercase font-bold border border-[#141414] bg-white px-2 py-1 outline-none"
                        value={user.role}
                        onChange={(e) => handleRoleChange(user.uid, e.target.value as UserRole)}
                        disabled={user.uid === loggedInProfile?.uid}
                      >
                        <option value="viewer">Viewer</option>
                        <option value="editor">Editor</option>
                        <option value="admin">Admin</option>
                      </select>
                      <button className="p-1 hover:bg-[#141414] hover:text-white transition-colors">
                        <Activity size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-10">
         <div className="border-2 border-[#141414] p-6 bg-amber-50">
           <h4 className="flex items-center gap-2 font-black uppercase tracking-tighter mb-4 text-amber-900 italic">
              <ShieldAlert size={20} />
              Security Protocol: RBAC
           </h4>
           <div className="space-y-4 text-xs font-medium text-amber-900/80">
              <p>• <strong className="text-amber-900">ADMIN:</strong> Unrestricted access. Can modify site-wide settings and manage user roles.</p>
              <p>• <strong className="text-amber-900">EDITOR:</strong> Content management only. Can create, read, update, and delete all blog posts.</p>
              <p>• <strong className="text-amber-900">VIEWER:</strong> Read-only access to published content and the dashboard monitoring tools.</p>
           </div>
         </div>
         <div className="border-2 border-[#141414] p-6 bg-[#141414] text-[#E4E3E0]">
            <h4 className="font-black uppercase tracking-tighter mb-4 italic">Recent Identity Events</h4>
            <div className="space-y-3 font-mono text-[10px] opacity-80">
               <p className="flex items-center gap-2"> <ArrowRight size={10} /> {users[0]?.email} INITIAL_LOGIN // AS_{users[0]?.role.toUpperCase()}</p>
               <p className="flex items-center gap-2 opacity-50"> <ArrowRight size={10} /> SYSTEM_SCAN COMPLETE // 0_ERRORS</p>
               <p className="flex items-center gap-2 opacity-30"> <ArrowRight size={10} /> TOKEN_REFRESH_DAEMON STARTED</p>
            </div>
         </div>
      </div>
    </div>
  );
};
