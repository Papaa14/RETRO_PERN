import { useEffect, useState, useRef } from 'react';
import { Send, ImageIcon, Trash2 } from 'lucide-react';
import api from '../../lib/api';
import { useAuth } from '../../context/AuthContext';

export default function GroupChat() {
  const { user } = useAuth();
  const [messages, setMessages] = useState([]);
  const [text, setText]         = useState('');
  const [image, setImage]       = useState(null);
  const [sending, setSending]   = useState(false);
  const bottomRef = useRef(null);

  const load = () => api.get('/user/group-chat').then(r => setMessages(r.data)).catch(() => {});

  useEffect(() => { load(); }, []);
  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages]);

  const send = async (e) => {
    e.preventDefault();
    if (!text.trim() && !image) return;
    setSending(true);
    try {
      const fd = new FormData();
      if (text.trim()) fd.append('content', text.trim());
      if (image) fd.append('image', image);
      const { data } = await api.post('/user/group-chat', fd);
      // attach sender info locally
      setMessages(m => [...m, { ...data, sender: { id: user.id, name: user.name } }]);
      setText('');
      setImage(null);
    } catch {}
    setSending(false);
  };

  const remove = async (id) => {
    try {
      await api.delete(`/user/group-chat/${id}`);
      setMessages(m => m.filter(msg => msg.id !== id));
    } catch {}
  };

  const mine = (msg) => msg.sender?.id === user?.id || msg.user_id === user?.id;

  return (
    <div className="h-[calc(100vh-8rem)] flex flex-col bg-tattoo-gray rounded-2xl overflow-hidden border border-tattoo-maroon/20">
      <div className="p-4 bg-tattoo-dark border-b border-tattoo-maroon/20">
        <h2 className="font-bold">Community Chat</h2>
        <p className="text-xs text-tattoo-cream/40">{messages.length} messages</p>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map(msg => (
          <div key={msg.id} className={`flex gap-3 ${mine(msg) ? 'flex-row-reverse' : ''}`}>
            <div className="w-8 h-8 rounded-full bg-tattoo-maroon/60 flex items-center justify-center text-xs font-bold shrink-0">
              {msg.sender?.name?.[0]?.toUpperCase() || '?'}
            </div>
            <div className={`max-w-sm group relative ${mine(msg) ? 'items-end' : 'items-start'} flex flex-col`}>
              {!mine(msg) && <p className="text-xs text-tattoo-gold font-bold mb-1">{msg.sender?.name}</p>}
              <div className={`p-3 rounded-2xl text-sm ${mine(msg) ? 'bg-tattoo-maroon text-white rounded-br-none' : 'bg-tattoo-dark border border-tattoo-maroon/10 rounded-bl-none'}`}>
                {msg.content && <p>{msg.content}</p>}
                {msg.image_path && <img src={`/${msg.image_path}`} className="mt-2 rounded-lg max-w-xs" />}
              </div>
              {mine(msg) && (
                <button onClick={() => remove(msg.id)} className="absolute -left-6 top-1 opacity-0 group-hover:opacity-100 text-red-400 transition-opacity">
                  <Trash2 size={14} />
                </button>
              )}
              <p className="text-xs text-tattoo-cream/20 mt-1">{new Date(msg.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
            </div>
          </div>
        ))}
        <div ref={bottomRef} />
      </div>

      <form onSubmit={send} className="p-4 bg-tattoo-dark border-t border-tattoo-maroon/20">
        {image && (
          <div className="mb-2 flex items-center gap-2 text-xs text-tattoo-cream/50">
            <ImageIcon size={14} /> {image.name}
            <button type="button" onClick={() => setImage(null)} className="text-red-400"><Trash2 size={12} /></button>
          </div>
        )}
        <div className="flex items-center gap-3 bg-tattoo-gray p-2 rounded-xl border border-tattoo-maroon/30">
          <label className="text-tattoo-cream/40 hover:text-tattoo-gold cursor-pointer p-2">
            <ImageIcon size={20} />
            <input type="file" accept="image/*" className="hidden" onChange={e => setImage(e.target.files[0])} />
          </label>
          <input
            value={text}
            onChange={e => setText(e.target.value)}
            placeholder="Share your thoughts..."
            className="flex-1 bg-transparent outline-none text-sm p-2"
          />
          <button type="submit" disabled={sending}
            className="bg-tattoo-gold text-black p-3 rounded-lg hover:brightness-110 transition-all disabled:opacity-50">
            <Send size={16} />
          </button>
        </div>
      </form>
    </div>
  );
}
