import { useEffect, useState } from 'react';
import { Plus, Trash2, Pencil, X, Save } from 'lucide-react';
import api from '../../lib/api';

export default function AdminNews() {
  const [news, setNews]       = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm]       = useState({ title: '', content: '' });
  const [file, setFile]       = useState(null);
  const [saving, setSaving]   = useState(false);

  const load = () => api.get('/admin/news').then(r => setNews(r.data)).catch(() => {});
  useEffect(() => { load(); }, []);

  const openNew = () => { setEditing(null); setForm({ title: '', content: '' }); setFile(null); setShowForm(true); };
  const openEdit = (item) => { setEditing(item); setForm({ title: item.title, content: item.content }); setFile(null); setShowForm(true); };

  const submit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const fd = new FormData();
      fd.append('title', form.title);
      fd.append('content', form.content);
      if (file) fd.append('image', file);
      if (editing) {
        await api.put(`/admin/news/${editing.id}`, fd);
      } else {
        await api.post('/admin/news', fd);
      }
      load();
      setShowForm(false);
    } catch {}
    setSaving(false);
  };

  const remove = async (id) => {
    if (!confirm('Delete this post?')) return;
    await api.delete(`/admin/news/${id}`);
    setNews(n => n.filter(x => x.id !== id));
  };

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-tattoo-gold">News</h1>
          <p className="text-tattoo-cream/40">{news.length} posts</p>
        </div>
        <button onClick={openNew}
          className="flex items-center gap-2 bg-tattoo-gold text-black font-bold px-5 py-3 rounded-xl hover:brightness-110 transition-all">
          <Plus size={18} /> New Post
        </button>
      </div>

      <div className="space-y-4">
        {news.map(item => (
          <div key={item.id} className="bg-tattoo-gray rounded-xl border border-tattoo-maroon/20 p-5 flex gap-4">
            {item.image
              ? <img src={`/${item.image}`} className="w-20 h-20 rounded-lg object-cover shrink-0" />
              : <div className="w-20 h-20 rounded-lg bg-tattoo-dark shrink-0" />}
            <div className="flex-1 min-w-0">
              <h3 className="font-bold truncate">{item.title}</h3>
              <p className="text-sm text-tattoo-cream/50 line-clamp-2 mt-1">{item.content}</p>
              <p className="text-xs text-tattoo-cream/30 mt-2">{item.author?.name} • {new Date(item.created_at).toLocaleDateString()}</p>
            </div>
            <div className="flex gap-2 shrink-0">
              <button onClick={() => openEdit(item)} className="p-2 text-tattoo-gold hover:bg-tattoo-maroon/20 rounded-lg transition-all"><Pencil size={16} /></button>
              <button onClick={() => remove(item.id)} className="p-2 text-red-400 hover:bg-red-950/20 rounded-lg transition-all"><Trash2 size={16} /></button>
            </div>
          </div>
        ))}
        {news.length === 0 && <p className="text-center py-20 text-tattoo-cream/30">No posts yet.</p>}
      </div>

      {showForm && (
        <div className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4">
          <div className="bg-tattoo-gray rounded-2xl w-full max-w-lg border border-tattoo-maroon/30 p-8 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-bold">{editing ? 'Edit Post' : 'New Post'}</h2>
              <button onClick={() => setShowForm(false)}><X size={20} /></button>
            </div>
            <form onSubmit={submit} className="space-y-4">
              <div>
                <label className="text-xs text-tattoo-cream/50 uppercase tracking-widest mb-2 block">Title *</label>
                <input required value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))}
                  className="w-full bg-tattoo-dark border border-tattoo-maroon/30 rounded-lg px-4 py-3 outline-none focus:border-tattoo-gold" />
              </div>
              <div>
                <label className="text-xs text-tattoo-cream/50 uppercase tracking-widest mb-2 block">Content *</label>
                <textarea required rows={6} value={form.content} onChange={e => setForm(f => ({ ...f, content: e.target.value }))}
                  className="w-full bg-tattoo-dark border border-tattoo-maroon/30 rounded-lg px-4 py-3 outline-none focus:border-tattoo-gold resize-none" />
              </div>
              <div>
                <label className="text-xs text-tattoo-cream/50 uppercase tracking-widest mb-2 block">Image {editing ? '(leave blank to keep current)' : ''}</label>
                <input type="file" accept="image/*" onChange={e => setFile(e.target.files[0])}
                  className="w-full text-sm text-tattoo-cream/50 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:bg-tattoo-maroon file:text-white" />
              </div>
              <button type="submit" disabled={saving}
                className="w-full flex items-center justify-center gap-2 bg-tattoo-gold text-black font-bold py-3 rounded-lg hover:brightness-110 disabled:opacity-50">
                <Save size={16} /> {saving ? 'Saving...' : 'Save Post'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
