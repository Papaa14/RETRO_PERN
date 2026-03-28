import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { 
  Menu, X, Image, Calendar, Newspaper, 
  MessageSquare, User, LogOut, LayoutDashboard, Home 
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const userNav = [
  { name: 'Home',       path: '/',          icon: Home }, // Added Home for the bottom bar
  { name: 'Gallery',    path: '/gallery',   icon: Image },
  { name: 'Bookings',   path: '/bookings',  icon: Calendar },
  { name: 'Community',  path: '/chat',      icon: MessageSquare },
  { name: 'News',       path: '/news',      icon: Newspaper },
  { name: 'Profile',    path: '/profile',   icon: User },
];

const adminNav = [
  { name: 'Dashboard',  path: '/admin',           icon: LayoutDashboard },
  { name: 'Gallery',    path: '/admin/gallery',   icon: Image },
  { name: 'News',       path: '/admin/news',      icon: Newspaper },
  { name: 'Bookings',   path: '/admin/bookings',  icon: Calendar },
  { name: 'Community',  path: '/admin/chat',      icon: MessageSquare },
  { name: 'Users',      path: '/admin/users',     icon: User },
];

export default function Layout({ children }) {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate  = useNavigate();
  const [open, setOpen] = useState(false);

  const isAdmin = user?.role === 'admin';
  const nav = isAdmin ? adminNav : userNav;

  // Items specifically for the floating bottom bar (limit to 4-5)
  const bottomNavItems = [
    { path: '/', icon: Home },
    { path: '/gallery', icon: Image },
    { path: '/bookings', icon: Calendar },
    { path: '/profile', icon: User },
  ];

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  return (
    <div className="min-h-screen bg-tattoo-dark text-tattoo-cream flex">
      {/* Overlay for Sidebar */}
      {open && <div className="fixed inset-0 bg-black/60 z-40 md:hidden" onClick={() => setOpen(false)} />}

      {/* Sidebar (Desktop & Hamburger Content) */}
      <aside className={`fixed inset-y-0 left-0 z-50 w-64 bg-tattoo-gray border-r border-tattoo-maroon/30 flex flex-col transform transition-transform duration-300 ${open ? 'translate-x-0' : '-translate-x-full'} md:translate-x-0`}>
        <div className="p-6 border-b border-tattoo-maroon/20 flex items-center gap-3">
          <img src="/logo.jpg" alt="Logo" className="w-12 h-12 rounded-full object-cover border border-tattoo-gold/30" />
          <div>
            <h1 className="text-lg font-bold text-tattoo-gold tracking-tighter leading-none">Retro Ink</h1>
            <p className="text-[10px] text-tattoo-cream/30 uppercase tracking-[0.2em] mt-1">
              {isAdmin ? 'Admin' : 'Member'}
            </p>
          </div>
        </div>

        <nav className="flex-1 p-4 space-y-1">
          {nav.map(({ name, path, icon: Icon }) => (
            <Link
              key={path}
              to={path}
              onClick={() => setOpen(false)}
              className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all text-sm font-medium ${
                location.pathname === path
                  ? 'bg-tattoo-maroon text-white shadow-lg shadow-maroon/20'
                  : 'text-tattoo-cream/60 hover:bg-tattoo-maroon/10 hover:text-tattoo-cream'
              }`}
            >
              <Icon size={18} />
              {name}
            </Link>
          ))}
        </nav>

        <div className="p-4 border-t border-tattoo-maroon/20">
          <button
            onClick={handleLogout}
            className="flex items-center gap-3 px-4 py-3 w-full rounded-xl text-red-400 hover:bg-red-950/20 transition-all text-sm"
          >
            <LogOut size={18} /> Logout
          </button>
        </div>
      </aside>

      {/* Mobile Top Header (Keeps the Hamburger) */}
      <div className="fixed top-0 left-0 right-0 z-30 md:hidden flex items-center justify-between px-6 py-4 bg-tattoo-dark/80 backdrop-blur-md">
        <div className="flex items-center gap-2">
          <img src="/logo.jpg" alt="Logo" className="w-8 h-8 rounded-full border border-tattoo-gold/30" />
          <h1 className="text-tattoo-gold font-bold tracking-tighter">Retro Ink</h1>
        </div>
        <button 
          onClick={() => setOpen(o => !o)}
          className="p-2 bg-tattoo-gray rounded-lg border border-tattoo-maroon/20"
        >
          {open ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>

      {/* NEW: Floating Bottom Navigation Bar (Matches your Image) */}
      {!isAdmin && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 md:hidden w-[90%] max-w-[400px]">
          <nav className="flex items-center justify-around bg-[#1a1a2e]/80 backdrop-blur-xl border border-white/10 p-2 rounded-[2rem] shadow-2xl">
            {bottomNavItems.map(({ path, icon: Icon }) => {
              const isActive = location.pathname === path;
              return (
                <Link
                  key={path}
                  to={path}
                  className={`relative p-4 rounded-full transition-all duration-300 ${
                    isActive ? 'text-white' : 'text-tattoo-cream/40'
                  }`}
                >
                  <Icon size={24} strokeWidth={isActive ? 2.5 : 2} />
                  {isActive && (
                    <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-1 h-1 bg-tattoo-gold rounded-full" />
                  )}
                </Link>
              );
            })}
          </nav>
        </div>
      )}

      {/* Main Content Area */}
      <main className={`flex-1 md:ml-64 p-4 md:p-8 pt-20 md:pt-8 ${!isAdmin ? 'pb-28 md:pb-8' : ''}`}>
        {children}
      </main>
    </div>
  );
}