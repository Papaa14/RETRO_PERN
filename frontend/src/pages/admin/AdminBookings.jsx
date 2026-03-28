import { useEffect, useState } from 'react';
import { Calendar, MessageSquare, X, Send } from 'lucide-react';
import api from '../../lib/api';

const STATUS = ['pending', 'confirmed', 'cancelled', 'completed'];
const statusColor = { pending: 'text-yellow-400 bg-yellow-950/30', confirmed: 'text-green-400 bg-green-950/30', cancelled: 'text-red-400 bg-red-950/30', completed: 'text-blue-400 bg-blue-950/30' };

export default function AdminBookings() {
  const [bookings, setBookings] = useState([]);
  const [active, setActive]     = useState(null);
  const [messages, setMessages] = useState([]);
  const [reply, setReply]       = useState('');

  const load = () => api.get('/admin/bookings').then(r => setBookings(r.data)).catch(() => {});
  useEffect(() => { load(); }, []);

  const openBooking = async (b) => {
    const { data } = await api.get(`/admin/bookings/${b.id}`);
    setActive(data);
    setMessages(data.messages || []);
  };

  const updateStatus = async (id, status) => {
    await api.patch(`/admin/bookings/${id}/status`, { status });
    setBookings(b => b.map(x => x.id === id ? { ...x, status } : x));
    if (active?.id === id) setActive(a => ({ ...a, status }));
  };

  const sendReply = async (e) => {
    e.preventDefault();
    if (!reply.trim()) return;
    const { data } = await api.post(`/admin/bookings/${active.id}/messages`, { content: reply });
    setMessages(m => [...m, data]);
    setReply('');
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-tattoo-gold">Bookings</h1>
        <p className="text-tattoo-cream/40">{bookings.length} total</p>
      </div>

      <div className="space-y-3">
        {bookings.map(b => (
          <div key={b.id} className="bg-tattoo-gray rounded-xl border border-tattoo-maroon/20 p-5 flex flex-col sm:flex-row gap-4 justify-between">
            <div className="flex gap-4 items-start">
              <div className="w-10 h-10 rounded-full bg-tattoo-maroon/50 flex items-center justify-center font-bold text-sm shrink-0">
                {b.client?.name?.[0]?.toUpperCase()}
              </div>
              <div>
                <p className="font-bold">{b.client?.name}</p>
                <p className="text-sm text-tattoo-cream/50">{b.client?.email}</p>
                <p className="text-sm text-tattoo-cream/40 mt-1 flex items-center gap-1">
                  <Calendar size={14} /> {new Date(b.appointment_date).toLocaleDateString('en-US', { weekday: 'short', year: 'numeric', month: 'short', day: 'numeric' })}
                </p>
                {b.notes && <p className="text-sm text-tattoo-cream/40 mt-1">{b.notes}</p>}
              </div>
            </div>
            <div className="flex items-center gap-3 flex-wrap">
              <select value={b.status} onChange={e => updateStatus(b.id, e.target.value)}
                className={`text-xs font-bold px-3 py-2 rounded-lg border-0 outline-none cursor-pointer bg-tattoo-dark capitalize ${statusColor[b.status]}`}>
                {STATUS.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
              <button onClick={() => openBooking(b)}
                className="flex items-center gap-1 text-sm text-tattoo-gold hover:underline">
                <MessageSquare size={16} /> Chat
              </button>
            </div>
          </div>
        ))}
        {bookings.length === 0 && <p className="text-center py-20 text-tattoo-cream/30">No bookings yet.</p>}
      </div>

      {active && (
        <div className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4">
          <div className="bg-tattoo-gray rounded-2xl w-full max-w-lg border border-tattoo-maroon/30 flex flex-col max-h-[80vh]">
            <div className="flex justify-between items-center p-6 border-b border-tattoo-maroon/20">
              <div>
                <h2 className="font-bold">{active.client?.name}</h2>
                <p className="text-xs text-tattoo-cream/40">{new Date(active.appointment_date).toLocaleDateString()}</p>
              </div>
              <button onClick={() => setActive(null)}><X size={20} /></button>
            </div>
            <div className="flex-1 overflow-y-auto p-6 space-y-3">
              {messages.map(m => (
                <div key={m.id} className="bg-tattoo-dark rounded-xl p-3 text-sm border border-tattoo-maroon/10">
                  <p className="text-tattoo-gold text-xs font-bold mb-1">{m.sender?.name}</p>
                  <p>{m.content}</p>
                  <p className="text-tattoo-cream/30 text-xs mt-1">{new Date(m.created_at).toLocaleString()}</p>
                </div>
              ))}
              {messages.length === 0 && <p className="text-tattoo-cream/30 text-sm text-center">No messages yet</p>}
            </div>
            <form onSubmit={sendReply} className="p-4 border-t border-tattoo-maroon/20 flex gap-3">
              <input value={reply} onChange={e => setReply(e.target.value)} placeholder="Reply to client..."
                className="flex-1 bg-tattoo-dark border border-tattoo-maroon/30 rounded-lg px-4 py-2 outline-none focus:border-tattoo-gold text-sm" />
              <button type="submit" className="bg-tattoo-gold text-black px-4 py-2 rounded-lg font-bold text-sm flex items-center gap-1">
                <Send size={14} /> Send
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
