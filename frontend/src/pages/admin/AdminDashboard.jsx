import { useEffect, useState } from 'react';
import { Users, CalendarCheck, Image, Newspaper, TrendingUp } from 'lucide-react';
import api from '../../lib/api';
import { useAuth } from '../../context/AuthContext';

export default function AdminDashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState({ bookings: [], users: [], gallery: [], news: [] });

  useEffect(() => {
    Promise.all([
      api.get('/admin/bookings'),
      api.get('/admin/users'),
      api.get('/admin/gallery'),
      api.get('/admin/news'),
    ]).then(([b, u, g, n]) => setStats({ bookings: b.data, users: u.data, gallery: g.data, news: n.data }))
      .catch(() => {});
  }, []);

  const pending = stats.bookings.filter(b => b.status === 'pending');

  const cards = [
    { label: 'Total Bookings', val: stats.bookings.length, icon: CalendarCheck, color: 'text-tattoo-gold' },
    { label: 'Clients',        val: stats.users.length,    icon: Users,         color: 'text-blue-400' },
    { label: 'Gallery Items',  val: stats.gallery.length,  icon: Image,         color: 'text-purple-400' },
    { label: 'News Posts',     val: stats.news.length,     icon: Newspaper,     color: 'text-green-400' },
  ];

  const statusColor = { pending: 'text-yellow-400', confirmed: 'text-green-400', cancelled: 'text-red-400', completed: 'text-blue-400' };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold">Welcome back, {user?.name}</h1>
        <p className="text-tattoo-cream/40 mt-1">Here's what's happening at the shop</p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {cards.map(c => (
          <div key={c.label} className="bg-tattoo-gray rounded-2xl p-6 border border-tattoo-maroon/20">
            <c.icon className={`${c.color} mb-3`} size={24} />
            <p className="text-3xl font-bold">{c.val}</p>
            <p className="text-xs text-tattoo-cream/40 uppercase tracking-widest mt-1">{c.label}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Pending Bookings */}
        <div className="bg-tattoo-gray rounded-2xl p-6 border border-tattoo-maroon/20">
          <h2 className="font-bold mb-4 flex items-center gap-2"><TrendingUp size={18} className="text-tattoo-gold" /> Pending Bookings</h2>
          {pending.length === 0 && <p className="text-tattoo-cream/30 text-sm">No pending bookings</p>}
          <div className="space-y-3">
            {pending.slice(0, 5).map(b => (
              <div key={b.id} className="flex items-center justify-between p-3 bg-tattoo-dark rounded-xl border border-tattoo-maroon/10">
                <div>
                  <p className="font-medium text-sm">{b.client?.name}</p>
                  <p className="text-xs text-tattoo-cream/40">{new Date(b.appointment_date).toLocaleDateString()}</p>
                </div>
                <span className={`text-xs font-bold capitalize ${statusColor[b.status]}`}>{b.status}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Users */}
        <div className="bg-tattoo-gray rounded-2xl p-6 border border-tattoo-maroon/20">
          <h2 className="font-bold mb-4 flex items-center gap-2"><Users size={18} className="text-blue-400" /> Recent Clients</h2>
          <div className="space-y-3">
            {stats.users.slice(0, 5).map(u => (
              <div key={u.id} className="flex items-center gap-3 p-3 bg-tattoo-dark rounded-xl border border-tattoo-maroon/10">
                <div className="w-8 h-8 rounded-full bg-tattoo-maroon/50 flex items-center justify-center text-xs font-bold">
                  {u.name?.[0]?.toUpperCase()}
                </div>
                <div>
                  <p className="text-sm font-medium">{u.name}</p>
                  <p className="text-xs text-tattoo-cream/40">{u.email}</p>
                </div>
                <span className={`ml-auto text-xs px-2 py-1 rounded-full ${u.role === 'admin' ? 'bg-tattoo-maroon/40 text-tattoo-gold' : 'bg-tattoo-dark text-tattoo-cream/40'}`}>{u.role}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
