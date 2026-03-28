import { useState } from 'react';
import { User, Lock, Save } from 'lucide-react';
import api from '../../lib/api';
import { useAuth } from '../../context/AuthContext';

export default function Profile() {
  const { user, updateUser } = useAuth();
  const [tab, setTab] = useState('profile');

  const [profile, setProfile]   = useState({ name: user?.name || '', email: user?.email || '' });
  const [passwords, setPasswords] = useState({ currentPassword: '', newPassword: '', confirm: '' });
  const [msg, setMsg]   = useState(null);
  const [err, setErr]   = useState(null);
  const [saving, setSaving] = useState(false);

  const flash = (ok, text) => { ok ? setMsg(text) : setErr(text); setTimeout(() => { setMsg(null); setErr(null); }, 3000); };

  const saveProfile = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const { data } = await api.put('/auth/profile', profile);
      updateUser(data);
      flash(true, 'Profile updated successfully');
    } catch (err) {
      flash(false, err.response?.data?.message || 'Update failed');
    }
    setSaving(false);
  };

  const savePassword = async (e) => {
    e.preventDefault();
    if (passwords.newPassword !== passwords.confirm) return flash(false, 'Passwords do not match');
    setSaving(true);
    try {
      await api.put('/auth/password', { currentPassword: passwords.currentPassword, newPassword: passwords.newPassword });
      flash(true, 'Password changed successfully');
      setPasswords({ currentPassword: '', newPassword: '', confirm: '' });
    } catch (err) {
      flash(false, err.response?.data?.message || 'Failed to change password');
    }
    setSaving(false);
  };

  return (
    <div className="max-w-xl mx-auto space-y-8">
      <div>
        <h1 className="text-4xl font-bold text-tattoo-gold">Profile</h1>
        <p className="text-tattoo-cream/50">Manage your account settings</p>
      </div>

      <div className="flex gap-2 bg-tattoo-gray p-1 rounded-xl border border-tattoo-maroon/20">
        {[['profile', User, 'Profile'], ['password', Lock, 'Password']].map(([key, Icon, label]) => (
          <button key={key} onClick={() => setTab(key)}
            className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-medium transition-all ${tab === key ? 'bg-tattoo-maroon text-white' : 'text-tattoo-cream/50 hover:text-tattoo-cream'}`}>
            <Icon size={16} /> {label}
          </button>
        ))}
      </div>

      {msg && <div className="bg-green-950/40 border border-green-800/40 text-green-400 text-sm px-4 py-3 rounded-lg">{msg}</div>}
      {err && <div className="bg-red-950/40 border border-red-800/40 text-red-400 text-sm px-4 py-3 rounded-lg">{err}</div>}

      {tab === 'profile' && (
        <form onSubmit={saveProfile} className="bg-tattoo-gray rounded-2xl p-8 border border-tattoo-maroon/20 space-y-5">
          <div>
            <label className="text-xs text-tattoo-cream/50 uppercase tracking-widest mb-2 block">Name</label>
            <input value={profile.name} onChange={e => setProfile(p => ({ ...p, name: e.target.value }))}
              className="w-full bg-tattoo-dark border border-tattoo-maroon/30 rounded-lg px-4 py-3 outline-none focus:border-tattoo-gold" />
          </div>
          <div>
            <label className="text-xs text-tattoo-cream/50 uppercase tracking-widest mb-2 block">Email</label>
            <input type="email" value={profile.email} onChange={e => setProfile(p => ({ ...p, email: e.target.value }))}
              className="w-full bg-tattoo-dark border border-tattoo-maroon/30 rounded-lg px-4 py-3 outline-none focus:border-tattoo-gold" />
          </div>
          <button type="submit" disabled={saving}
            className="flex items-center gap-2 bg-tattoo-gold text-black font-bold px-6 py-3 rounded-lg hover:brightness-110 transition-all disabled:opacity-50">
            <Save size={16} /> {saving ? 'Saving...' : 'Save Changes'}
          </button>
        </form>
      )}

      {tab === 'password' && (
        <form onSubmit={savePassword} className="bg-tattoo-gray rounded-2xl p-8 border border-tattoo-maroon/20 space-y-5">
          {[
            ['currentPassword', 'Current Password'],
            ['newPassword', 'New Password'],
            ['confirm', 'Confirm New Password'],
          ].map(([key, label]) => (
            <div key={key}>
              <label className="text-xs text-tattoo-cream/50 uppercase tracking-widest mb-2 block">{label}</label>
              <input type="password" value={passwords[key]} onChange={e => setPasswords(p => ({ ...p, [key]: e.target.value }))}
                className="w-full bg-tattoo-dark border border-tattoo-maroon/30 rounded-lg px-4 py-3 outline-none focus:border-tattoo-gold" />
            </div>
          ))}
          <button type="submit" disabled={saving}
            className="flex items-center gap-2 bg-tattoo-gold text-black font-bold px-6 py-3 rounded-lg hover:brightness-110 transition-all disabled:opacity-50">
            <Lock size={16} /> {saving ? 'Saving...' : 'Change Password'}
          </button>
        </form>
      )}
    </div>
  );
}
