import { useEffect, useState } from 'react';
import { Plus, Trash2, Upload, X } from 'lucide-react';
import api from '../../lib/api';

export default function AdminGallery() {
  const [items, setItems]     = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm]       = useState({ title: '', description: '' });
  const [file, setFile]       = useState(null);
  const [uploading, setUploading] = useState(false);

  const load = () => api.get('/admin/gallery').then(r => setItems(r.data)).catch(() => {});
  useEffect(() => { load(); }, []);

  const submit = async (e) => {
    e.preventDefault();
    if (!file) return;
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append('file', file);
      if (form.title) fd.append('title', form.title);
      if (form.description) fd.append('description', form.description);
      await api.post('/admin/gallery', fd);
      load();
      setShowForm(false);
      setForm({ title: '', description: '' });
      setFile(null);
    } catch {}
    setUploading(false);
  };

  const remove = async (id) => {
    if (!confirm('Delete this item?')) return;
    await api.delete(`/admin/gallery/${id}`);
    setItems(i => i.filter(x => x.id !== id));
  };

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-tattoo-gold">Gallery</h1>
          <p className="text-tattoo-cream/40">{items.length} items</p>
        </div>
        <button onClick={() => setShowForm(true)}
          className="flex items-center gap-2 bg-tattoo-gold text-black font-bold px-5 py-3 rounded-xl hover:brightness-110 transition-all">
          <Plus size={18} /> Upload
        </button>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
        {items.map(item => (
          <div key={item.id} className="group relative bg-tattoo-gray rounded-xl overflow-hidden border border-tattoo-maroon/20">
            {item.file_type === 'image'
              ? <img src={`/${item.file_path}`} className="w-full h-48 object-cover" />
              : <div className="w-full h-48 bg-tattoo-dark flex items-center justify-center text-tattoo-cream/30 text-sm">Video</div>}
            <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col justify-between p-3">
              <button onClick={() => remove(item.id)} className="self-end text-red-400 hover:text-red-300 bg-black/40 p-1.5 rounded-lg">
                <Trash2 size={16} />
              </button>
              <div>
                <p className="text-sm font-bold truncate">{item.title || 'Untitled'}</p>
                <p className="text-xs text-tattoo-cream/50">{item.likeCount || 0} likes</p>
              </div>
            </div>
          </div>
        ))}
      </div>

      {showForm && (
        <div className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4">
          <div className="bg-tattoo-gray rounded-2xl w-full max-w-md border border-tattoo-maroon/30 p-8">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-bold">Upload to Gallery</h2>
              <button onClick={() => setShowForm(false)}><X size={20} /></button>
            </div>
            <form onSubmit={submit} className="space-y-4">
              <div>
                <label className="text-xs text-tattoo-cream/50 uppercase tracking-widest mb-2 block">File *</label>
                <input type="file" accept="image/*,video/*" required onChange={e => setFile(e.target.files[0])}
                  className="w-full text-sm text-tattoo-cream/50 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:bg-tattoo-maroon file:text-white" />
              </div>
              <div>
                <label className="text-xs text-tattoo-cream/50 uppercase tracking-widest mb-2 block">Title</label>
                <input value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))}
                  className="w-full bg-tattoo-dark border border-tattoo-maroon/30 rounded-lg px-4 py-3 outline-none focus:border-tattoo-gold" />
              </div>
              <div>
                <label className="text-xs text-tattoo-cream/50 uppercase tracking-widest mb-2 block">Description</label>
                <textarea value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
                  rows={3} className="w-full bg-tattoo-dark border border-tattoo-maroon/30 rounded-lg px-4 py-3 outline-none focus:border-tattoo-gold resize-none" />
              </div>
              <button type="submit" disabled={uploading}
                className="w-full flex items-center justify-center gap-2 bg-tattoo-gold text-black font-bold py-3 rounded-lg hover:brightness-110 disabled:opacity-50">
                <Upload size={16} /> {uploading ? 'Uploading...' : 'Upload'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
