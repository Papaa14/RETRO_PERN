import { useEffect, useState } from 'react';
import { Share2 } from 'lucide-react';
import api from '../../lib/api';

export default function News() {
  const [news, setNews]       = useState([]);
  const [selected, setSelected] = useState(null);

  useEffect(() => {
    api.get('/user/news').then(r => setNews(r.data)).catch(() => {});
  }, []);

  const featured = news[0];
  const rest      = news.slice(1);

  return (
    <div className="max-w-5xl mx-auto space-y-10">
      <h1 className="text-4xl font-bold text-tattoo-gold">Latest News</h1>

      {featured && (
        <div className="relative h-[420px] rounded-2xl overflow-hidden group cursor-pointer" onClick={() => setSelected(featured)}>
          {featured.image
            ? <img src={`/${featured.image}`} className="w-full h-full object-cover" />
            : <div className="w-full h-full bg-tattoo-gray" />}
          <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent p-8 flex flex-col justify-end">
            <span className="bg-tattoo-maroon text-white text-xs font-bold px-3 py-1 rounded w-fit mb-3">FEATURED</span>
            <h2 className="text-3xl font-bold mb-2 leading-tight">{featured.title}</h2>
            <p className="text-tattoo-cream/60 text-sm mb-4 line-clamp-2">{featured.content}</p>
            <div className="flex items-center gap-4 text-xs text-tattoo-cream/40">
              <span>{featured.author?.name}</span>
              <span>{new Date(featured.created_at).toLocaleDateString()}</span>
            </div>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {rest.map(item => (
          <div key={item.id} onClick={() => setSelected(item)}
            className="bg-tattoo-gray rounded-xl overflow-hidden border border-tattoo-maroon/20 hover:border-tattoo-gold/30 transition-all cursor-pointer group">
            {item.image
              ? <img src={`/${item.image}`} className="w-full h-48 object-cover opacity-80 group-hover:opacity-100 transition-opacity" />
              : <div className="w-full h-48 bg-tattoo-dark flex items-center justify-center text-tattoo-cream/20 text-sm">No image</div>}
            <div className="p-4">
              <h3 className="font-bold mb-1 line-clamp-2">{item.title}</h3>
              <p className="text-tattoo-cream/50 text-sm line-clamp-2">{item.content}</p>
              <div className="flex justify-between items-center mt-3 text-xs text-tattoo-cream/30">
                <span>{item.author?.name}</span>
                <span>{new Date(item.created_at).toLocaleDateString()}</span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {news.length === 0 && (
        <div className="text-center py-20 text-tattoo-cream/30">No news yet.</div>
      )}

      {/* Article Modal */}
      {selected && (
        <div className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4" onClick={() => setSelected(null)}>
          <div onClick={e => e.stopPropagation()} className="bg-tattoo-gray rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto border border-tattoo-maroon/30">
            {selected.image && <img src={`/${selected.image}`} className="w-full h-64 object-cover rounded-t-2xl" />}
            <div className="p-8">
              <h2 className="text-2xl font-bold mb-2">{selected.title}</h2>
              <div className="flex items-center gap-3 text-xs text-tattoo-cream/40 mb-6">
                <span>{selected.author?.name}</span>
                <span>•</span>
                <span>{new Date(selected.created_at).toLocaleDateString()}</span>
              </div>
              <p className="text-tattoo-cream/80 leading-relaxed whitespace-pre-wrap">{selected.content}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
