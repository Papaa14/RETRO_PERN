import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Layout from './components/layout/Layout';
import Login from './pages/Login';

import Home from './pages/Home';

// User pages
import Gallery   from './pages/user/Gallery';
import News      from './pages/user/News';
import GroupChat from './pages/user/GroupChat';
import Bookings  from './pages/user/Bookings';
import Profile   from './pages/user/Profile';

// Admin pages
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminGallery   from './pages/admin/AdminGallery';
import AdminNews      from './pages/admin/AdminNews';
import AdminBookings  from './pages/admin/AdminBookings';
import AdminUsers     from './pages/admin/AdminUsers';
import AdminGroupChat from './pages/admin/AdminGroupChat';

const ProtectedRoute = ({ children, adminOnly = false }) => {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  if (adminOnly && user.role !== 'admin') return <Navigate to="/gallery" replace />;
  if (!adminOnly && user.role === 'admin') return <Navigate to="/admin" replace />;
  return children;
};

const AppRoutes = () => {
  const { user } = useAuth();
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/" element={<ProtectedRoute><Layout><Home /></Layout></ProtectedRoute>} />

      {/* User routes */}
      <Route path="/gallery"  element={<ProtectedRoute><Layout><Gallery /></Layout></ProtectedRoute>} />
      <Route path="/news"     element={<ProtectedRoute><Layout><News /></Layout></ProtectedRoute>} />
      <Route path="/chat"     element={<ProtectedRoute><Layout><GroupChat /></Layout></ProtectedRoute>} />
      <Route path="/bookings" element={<ProtectedRoute><Layout><Bookings /></Layout></ProtectedRoute>} />
      <Route path="/profile"  element={<ProtectedRoute><Layout><Profile /></Layout></ProtectedRoute>} />

      {/* Admin routes */}
      <Route path="/admin"          element={<ProtectedRoute adminOnly><Layout><AdminDashboard /></Layout></ProtectedRoute>} />
      <Route path="/admin/gallery"  element={<ProtectedRoute adminOnly><Layout><AdminGallery /></Layout></ProtectedRoute>} />
      <Route path="/admin/news"     element={<ProtectedRoute adminOnly><Layout><AdminNews /></Layout></ProtectedRoute>} />
      <Route path="/admin/bookings" element={<ProtectedRoute adminOnly><Layout><AdminBookings /></Layout></ProtectedRoute>} />
      <Route path="/admin/users"    element={<ProtectedRoute adminOnly><Layout><AdminUsers /></Layout></ProtectedRoute>} />
      <Route path="/admin/chat"     element={<ProtectedRoute adminOnly><Layout><AdminGroupChat /></Layout></ProtectedRoute>} />

      {/* Default redirect */}
      <Route path="*" element={<Navigate to={user ? (user.role === 'admin' ? '/admin' : '/') : '/login'} replace />} />
    </Routes>
  );
};

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  );
}
