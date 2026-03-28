import { useEffect, useState } from 'react';
import { Trash2, ShieldCheck } from 'lucide-react';
import api from '../../lib/api';
import { useAuth } from '../../context/AuthContext';

export default function AdminUsers() {
  const { user: me } = useAuth();
  const [users, setUsers] = useState([]);

  const load = () => api.get('/admin/users').then(r => setUsers(r.data)).catch(() => {});
  useEffect(() => { load(); }, []);

  const changeRole = async (id, role) => {
    await api.patch(`/admin/users/${id}/role`, { role });
    setUsers(u => u.map(x => x.id === id ? { ...x, role } : x));
  };

  const remove = async (id) => {
    if (!confirm('Delete this user?')) return;
    await api.delete(`/admin/users/${id}`);
    setUsers(u => u.filter(x => x.id !== id));
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-tattoo-gold">Users</h1>
        <p className="text-tattoo-cream/40">{users.length} registered</p>
      </div>

      <div className="bg-tattoo-gray rounded-2xl border border-tattoo-maroon/20 overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-tattoo-maroon/20 text-tattoo-cream/40 text-xs uppercase tracking-widest">
              <th className="text-left p-4">User</th>
              <th className="text-left p-4 hidden sm:table-cell">Joined</th>
              <th className="text-left p-4">Role</th>
              <th className="p-4" />
            </tr>
          </thead>
          <tbody>
            {users.map(u => (
              <tr key={u.id} className="border-b border-tattoo-maroon/10 hover:bg-tattoo-dark/40 transition-colors">
                <td className="p-4">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-tattoo-maroon/50 flex items-center justify-center font-bold text-xs shrink-0">
                      {u.name?.[0]?.toUpperCase()}
                    </div>
                    <div>
                      <p className="font-medium">{u.name}</p>
                      <p className="text-tattoo-cream/40 text-xs">{u.email}</p>
                    </div>
                  </div>
                </td>
                <td className="p-4 hidden sm:table-cell text-tattoo-cream/40">
                  {new Date(u.created_at).toLocaleDateString()}
                </td>
                <td className="p-4">
                  <select value={u.role} disabled={u.id === me?.id}
                    onChange={e => changeRole(u.id, e.target.value)}
                    className={`text-xs font-bold px-3 py-1.5 rounded-lg border-0 outline-none bg-tattoo-dark cursor-pointer ${u.role === 'admin' ? 'text-tattoo-gold' : 'text-tattoo-cream/60'}`}>
                    <option value="user">user</option>
                    <option value="admin">admin</option>
                  </select>
                </td>
                <td className="p-4 text-right">
                  {u.id !== me?.id && (
                    <button onClick={() => remove(u.id)} className="text-red-400 hover:text-red-300 p-1.5 hover:bg-red-950/20 rounded-lg transition-all">
                      <Trash2 size={16} />
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {users.length === 0 && <p className="text-center py-10 text-tattoo-cream/30">No users found.</p>}
      </div>
    </div>
  );
}
