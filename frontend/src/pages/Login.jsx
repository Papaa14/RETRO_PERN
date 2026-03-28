import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { LogIn, UserPlus, Eye, EyeOff } from 'lucide-react';
import api from '../lib/api';

export default function Login() {
  const { login, loading, error, user } = useAuth();
  const navigate = useNavigate();

  const [mode, setMode] = useState('login');
  const [showPass, setShowPass] = useState(false);
  const [regError, setRegError] = useState(null);
  const [regLoading, setRegLoading] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '' });

  if (user) return <Navigate to={user.role === 'admin' ? '/admin' : '/'} replace />;

  const set = (field) => (e) => setForm(f => ({ ...f, [field]: e.target.value }));
  const isLogin = mode === 'login';

  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      const u = await login(form.email, form.password);
      navigate(u.role === 'admin' ? '/admin' : '/', { replace: true });
    } catch { }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    if (form.password !== form.confirm) return setRegError('Passwords do not match');
    setRegError(null);
    setRegLoading(true);
    try {
      await api.post('/auth/register', { name: form.name, email: form.email, password: form.password });
      const u = await login(form.email, form.password);
      navigate(u.role === 'admin' ? '/admin' : '/', { replace: true });
    } catch (err) {
      setRegError(err.response?.data?.message || 'Registration failed');
    }
    setRegLoading(false);
  };

  const switchMode = () => {
    setMode(isLogin ? 'register' : 'login');
    setRegError(null);
  };

  return (
    <div className="min-h-screen bg-tattoo-dark flex items-center justify-center p-4">
      <div className="w-full max-w-md">

        {/* Logo */}
        <div className="flex flex-col items-center mb-10">
          <img
            src="/logo.jpg"
            alt="Retro Ink"
            className="w-36 h-36 rounded-full object-contain border-2 border-tattoo-gold/40 mb-4 bg-black"
          />
          <h1 className="text-4xl font-bold text-tattoo-gold tracking-tighter">Retro Ink</h1>
          <p className="text-tattoo-cream/40 mt-1 tracking-widest text-xs uppercase">Tattoo & Piercing</p>
        </div>

        {/* Card */}
        <div className="bg-tattoo-gray border border-tattoo-maroon/30 rounded-2xl p-8 space-y-6">
          <h2 className="text-xl font-bold text-tattoo-cream">
            {isLogin ? 'Sign In' : 'Create Account'}
          </h2>

          {/* Error */}
          {(isLogin ? error : regError) && (
            <div className="bg-red-950/40 border border-red-800/40 text-red-400 text-sm px-4 py-3 rounded-lg">
              {isLogin ? error : regError}
            </div>
          )}

          {/* Login Form */}
          {isLogin && (
            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className="text-xs text-tattoo-cream/50 uppercase tracking-widest mb-2 block">Email</label>
                <input type="email" required value={form.email} onChange={set('email')}
                  placeholder="you@example.com"
                  className="w-full bg-tattoo-dark border border-tattoo-maroon/30 rounded-lg px-4 py-3 text-tattoo-cream outline-none focus:border-tattoo-gold transition-colors" />
              </div>
              <div>
                <label className="text-xs text-tattoo-cream/50 uppercase tracking-widest mb-2 block">Password</label>
                <div className="relative">
                  <input type={showPass ? 'text' : 'password'} required value={form.password} onChange={set('password')}
                    placeholder="••••••••"
                    className="w-full bg-tattoo-dark border border-tattoo-maroon/30 rounded-lg px-4 py-3 pr-12 text-tattoo-cream outline-none focus:border-tattoo-gold transition-colors" />
                  <button type="button" onClick={() => setShowPass(s => !s)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-tattoo-cream/40 hover:text-tattoo-gold">
                    {showPass ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>
              <button type="submit" disabled={loading}
                className="w-full bg-tattoo-gold text-black font-bold py-3 rounded-lg flex items-center justify-center gap-2 hover:brightness-110 transition-all disabled:opacity-50">
                <LogIn size={18} /> {loading ? 'Signing in...' : 'Sign In'}
              </button>
            </form>
          )}

          {/* Register Form */}
          {!isLogin && (
            <form onSubmit={handleRegister} className="space-y-4">
              <div>
                <label className="text-xs text-tattoo-cream/50 uppercase tracking-widest mb-2 block">Name</label>
                <input type="text" required value={form.name} onChange={set('name')}
                  placeholder="Your name"
                  className="w-full bg-tattoo-dark border border-tattoo-maroon/30 rounded-lg px-4 py-3 text-tattoo-cream outline-none focus:border-tattoo-gold transition-colors" />
              </div>
              <div>
                <label className="text-xs text-tattoo-cream/50 uppercase tracking-widest mb-2 block">Email</label>
                <input type="email" required value={form.email} onChange={set('email')}
                  placeholder="you@example.com"
                  className="w-full bg-tattoo-dark border border-tattoo-maroon/30 rounded-lg px-4 py-3 text-tattoo-cream outline-none focus:border-tattoo-gold transition-colors" />
              </div>
              <div>
                <label className="text-xs text-tattoo-cream/50 uppercase tracking-widest mb-2 block">Password</label>
                <div className="relative">
                  <input type={showPass ? 'text' : 'password'} required value={form.password} onChange={set('password')}
                    placeholder="Min 8 characters"
                    className="w-full bg-tattoo-dark border border-tattoo-maroon/30 rounded-lg px-4 py-3 pr-12 text-tattoo-cream outline-none focus:border-tattoo-gold transition-colors" />
                  <button type="button" onClick={() => setShowPass(s => !s)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-tattoo-cream/40 hover:text-tattoo-gold">
                    {showPass ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>
              <div>
                <label className="text-xs text-tattoo-cream/50 uppercase tracking-widest mb-2 block">Confirm Password</label>
                <input type="password" required value={form.confirm} onChange={set('confirm')}
                  placeholder="••••••••"
                  className="w-full bg-tattoo-dark border border-tattoo-maroon/30 rounded-lg px-4 py-3 text-tattoo-cream outline-none focus:border-tattoo-gold transition-colors" />
              </div>
              <button type="submit" disabled={regLoading}
                className="w-full bg-tattoo-gold text-black font-bold py-3 rounded-lg flex items-center justify-center gap-2 hover:brightness-110 transition-all disabled:opacity-50">
                <UserPlus size={18} /> {regLoading ? 'Creating account...' : 'Create Account'}
              </button>
            </form>
          )}

          {/* Toggle between login and register */}
          <p className="text-center text-sm text-tattoo-cream/40 pt-2 border-t border-tattoo-maroon/20">
            {isLogin ? "Don't have an account? " : 'Already have an account? '}
            <button onClick={switchMode} className="text-tattoo-gold hover:underline font-semibold">
              {isLogin ? 'Sign up' : 'Sign in'}
            </button>
          </p>
        </div>

      </div>
    </div>
  );
}
