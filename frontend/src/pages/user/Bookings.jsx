import { useEffect, useState } from 'react';
import { Calendar, Plus, X, MessageSquare, ChevronDown } from 'lucide-react';
import api from '../../lib/api';

export default function Bookings() {
  const [bookings, setBookings] = useState([]);
  const [gallery, setGallery]   = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [active, setActive]     = useState(null);
  const [messages, setMessages] = useState([]);
  const [reply, setReply]       = useState('');
  const [form, setForm]         = useState({ appointment_date: '', notes: '', gallery_id: '' });
  const [file, setFile]         = useState(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    api.get('/user/bookings').then(r => setBookings(r.data)).catch(() => {});
    api.get('/user/gallery').then(r => setGallery(r.data)).catch(() => {});
  }, []);

  const openBooking = async (b) => {
    setActive(b);
    const { data } = await api.get(`/user/messages/${b.id}`);
    setMessages(data);
  };

  const sendReply = async (e) => {
    e.preventDefault();
    if (!reply.trim()) return;
    const { data } = await api.post(`/user/messages/${active.id}`, { content: reply });
    setMessages(m => [...m, data]);
    setReply('');
  };

  const submit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const fd = new FormData();
      fd.append('appointment_date', form.appointment_date);
      if (form.notes) fd.append('notes', form.notes);
      if (form.gallery_id) fd.append('gallery_id', form.gallery_id);
      if (file) fd.append('reference_image', file);
      const { data } = await api.post('/user/bookings', fd);
      setBookings(b => [data, ...b]);
      setShowForm(false);
      setForm({ appointment_date: '', notes: '', gallery_id: '' });
      setFile(null);
    } catch {}
    setSubmitting(false);
  };

  const statusColor = { pending: 'text-yellow-400', confirmed: 'text-green-400', cancelled: 'text-red-400', completed: 'text-blue-400' };

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-4xl font-bold text-tattoo-gold">My Bookings</h1>
          <p className="text-tattoo-cream/50">Manage your appointments</p>
        </div>
        <button onClick={() => setShowForm(true)}
          className="flex items-center gap-2 bg-tattoo-gold text-black font-bold px-5 py-3 rounded-xl hover:brightness-110 transition-all">
          <Plus size={18} /> Book Now
        </button>
      </div>

      {bookings.length === 0 && (
        <div className="text-center py-20 text-tattoo-cream/30">No bookings yet. Create your first one!</div>
      )}

      <div className="space-y-4">
        {bookings.map(b => (
          <div key={b.id} className="bg-tattoo-gray rounded-xl border border-tattoo-maroon/20 p-5 flex flex-col sm:flex-row justify-between gap-4">
            <div className="flex gap-4 items-start">
              {b.galleryItem?.file_path
                ? <img src={`/${b.galleryItem.file_path}`} className="w-16 h-16 rounded-lg object-cover" />
                : <div className="w-16 h-16 rounded-lg bg-tattoo-dark flex items-center justify-center"><Calendar size={24} className="text-tattoo-cream/20" /></div>}
              <div>
                <p className="font-bold">{new Date(b.appointment_date).toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>
                <p className={`text-sm font-medium capitalize mt-1 ${statusColor[b.status]}`}>{b.status}</p>
                {b.notes && <p className="text-sm text-tattoo-cream/50 mt-1">{b.notes}</p>}
              </div>
            </div>
            <button onClick={() => openBooking(b)}
              className="flex items-center gap-2 text-sm text-tattoo-gold hover:underline self-start sm:self-center">
              <MessageSquare size={16} /> Messages
            </button>
          </div>
        ))}
      </div>

      {/* New Booking Modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4">
          <div className="bg-tattoo-gray rounded-2xl w-full max-w-lg border border-tattoo-maroon/30 p-8">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-bold">New Booking</h2>
              <button onClick={() => setShowForm(false)}><X size={20} /></button>
            </div>
            <form onSubmit={submit} className="space-y-4">
              <div>
                <label className="text-xs text-tattoo-cream/50 uppercase tracking-widest mb-2 block">Appointment Date</label>
                <input type="datetime-local" required value={form.appointment_date}
                  onChange={e => setForm(f => ({ ...f, appointment_date: e.target.value }))}
                  className="w-full bg-tattoo-dark border border-tattoo-maroon/30 rounded-lg px-4 py-3 outline-none focus:border-tattoo-gold" />
              </div>
              <div>
                <label className="text-xs text-tattoo-cream/50 uppercase tracking-widest mb-2 block">Reference from Gallery (optional)</label>
                <select value={form.gallery_id} onChange={e => setForm(f => ({ ...f, gallery_id: e.target.value }))}
                  className="w-full bg-tattoo-dark border border-tattoo-maroon/30 rounded-lg px-4 py-3 outline-none focus:border-tattoo-gold">
                  <option value="">None</option>
                  {gallery.map(g => <option key={g.id} value={g.id}>{g.title || `Item #${g.id}`}</option>)}
                </select>
              </div>
              <div>
                <label className="text-xs text-tattoo-cream/50 uppercase tracking-widest mb-2 block">Notes</label>
                <textarea value={form.notes} onChange={e => setForm(f => ({ ...f, notes: e.target.value }))}
                  rows={3} placeholder="Describe your idea..."
                  className="w-full bg-tattoo-dark border border-tattoo-maroon/30 rounded-lg px-4 py-3 outline-none focus:border-tattoo-gold resize-none" />
              </div>
              <div>
                <label className="text-xs text-tattoo-cream/50 uppercase tracking-widest mb-2 block">Upload Reference Image (optional)</label>
                <input type="file" accept="image/*" onChange={e => setFile(e.target.files[0])}
                  className="w-full text-sm text-tattoo-cream/50 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:bg-tattoo-maroon file:text-white" />
              </div>
              <button type="submit" disabled={submitting}
                className="w-full bg-tattoo-gold text-black font-bold py-3 rounded-lg hover:brightness-110 transition-all disabled:opacity-50">
                {submitting ? 'Submitting...' : 'Submit Booking'}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Messages Modal */}
      {active && (
        <div className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4">
          <div className="bg-tattoo-gray rounded-2xl w-full max-w-lg border border-tattoo-maroon/30 flex flex-col max-h-[80vh]">
            <div className="flex justify-between items-center p-6 border-b border-tattoo-maroon/20">
              <h2 className="font-bold">Booking Messages</h2>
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
            </div>
            <form onSubmit={sendReply} className="p-4 border-t border-tattoo-maroon/20 flex gap-3">
              <input value={reply} onChange={e => setReply(e.target.value)} placeholder="Type a message..."
                className="flex-1 bg-tattoo-dark border border-tattoo-maroon/30 rounded-lg px-4 py-2 outline-none focus:border-tattoo-gold text-sm" />
              <button type="submit" className="bg-tattoo-gold text-black px-4 py-2 rounded-lg font-bold text-sm">Send</button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
