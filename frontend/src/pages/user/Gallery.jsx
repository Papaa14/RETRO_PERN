import { useEffect, useState } from 'react';
import { Heart, Play, X } from 'lucide-react';
import { motion } from 'framer-motion';
import api from '../../lib/api';
import { useAuth } from '../../context/AuthContext';

export default function Gallery() {
  const { user } = useAuth();
  const [items, setItems]   = useState([]);
  const [filter, setFilter] = useState('all');
  const [liked, setLiked]   = useState({});
  const [preview, setPreview] = useState(null);

  useEffect(() => {
    api.get('/user/gallery').then(r => setItems(r.data)).catch(() => {});
  }, []);

  const toggleLike = async (item) => {
    try {
      if (liked[item.id]) {
        const { data } = await api.delete(`/user/gallery/${item.id}/like`);
        setLiked(l => ({ ...l, [item.id]: false }));
        setItems(prev => prev.map(i => i.id === item.id ? { ...i, likeCount: data.likes } : i));
      } else {
        const { data } = await api.post(`/user/gallery/${item.id}/like`);
        setLiked(l => ({ ...l, [item.id]: true }));
        setItems(prev => prev.map(i => i.id === item.id ? { ...i, likeCount: data.likes } : i));
      }
    } catch {}
  };

  const filtered = items.filter(i => filter === 'all' || i.file_type === filter);

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-4">
        <div>
          <h1 className="text-4xl font-bold text-tattoo-gold">Gallery Collection</h1>
          <p className="text-tattoo-cream/50">Curated designs and process videos</p>
        </div>
        <div className="flex gap-1 bg-tattoo-gray p-1 rounded-lg border border-tattoo-maroon/30">
          {['all', 'image', 'video'].map(t => (
            <button key={t} onClick={() => setFilter(t)}
              className={`px-4 py-2 rounded-md capitalize text-sm transition-all ${filter === t ? 'bg-tattoo-maroon text-white' : 'text-tattoo-cream/50 hover:text-tattoo-cream'}`}>
              {t}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 && (
        <div className="text-center py-20 text-tattoo-cream/30">No items yet.</div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {filtered.map(item => (
          <motion.div layout key={item.id}
            className="group relative bg-tattoo-gray rounded-xl overflow-hidden border border-tattoo-maroon/20 hover:border-tattoo-gold/40 transition-all cursor-pointer"
            onClick={() => setPreview(item)}
          >
            {item.file_type === 'image' ? (
              <img src={`/${item.file_path}`} alt={item.title} className="w-full h-72 object-cover opacity-80 group-hover:opacity-100 transition-opacity" />
            ) : (
              <div className="w-full h-72 bg-black flex flex-col items-center justify-center gap-2">
                <Play className="text-tattoo-gold" size={48} />
                <p className="text-xs text-tattoo-cream/40">Video</p>
              </div>
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex flex-col justify-end p-4">
              <p className="font-bold text-sm mb-2">{item.title || 'Untitled'}</p>
              <div className="flex justify-between items-center">
                <button onClick={e => { e.stopPropagation(); toggleLike(item); }}
                  className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-sm transition-all ${liked[item.id] ? 'bg-tattoo-maroon text-white' : 'bg-black/40 hover:bg-tattoo-maroon'}`}>
                  <Heart size={14} fill={liked[item.id] ? 'white' : 'none'} />
                  {item.likeCount || 0}
                </button>
                <span className="text-xs text-tattoo-gold/70 uppercase">{item.uploader?.name}</span>
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Lightbox */}
      {preview && (
        <div className="fixed inset-0 bg-black/90 z-50 flex items-center justify-center p-4" onClick={() => setPreview(null)}>
          <button className="absolute top-4 right-4 text-white"><X size={28} /></button>
          <div onClick={e => e.stopPropagation()} className="max-w-3xl w-full">
            {preview.file_type === 'image' ? (
              <img src={`/${preview.file_path}`} className="w-full rounded-xl" />
            ) : (
              <video src={`/${preview.file_path}`} controls autoPlay className="w-full rounded-xl" />
            )}
            <p className="text-center text-tattoo-gold mt-4 font-bold">{preview.title}</p>
            {preview.description && <p className="text-center text-tattoo-cream/50 text-sm mt-1">{preview.description}</p>}
          </div>
        </div>
      )}
    </div>
  );
}
