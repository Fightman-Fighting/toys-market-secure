import React, { useState } from 'react';
import { Navigate } from 'react-router-dom';
import { Loader2, Lock } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import AuthModal from '@/components/AuthModal';

const ProtectedRoute: React.FC<{ children: React.ReactNode; adminOnly?: boolean }> = ({ children, adminOnly }) => {
  const { user, loading } = useAuth();
  const [authOpen, setAuthOpen] = useState(true);

  if (loading) {
    return (
      <div className="min-h-screen grid place-items-center bg-white dark:bg-gray-950">
        <Loader2 className="animate-spin text-violet-600" size={32} />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-white dark:bg-gray-950">
        <Header />
        <div className="text-center py-32 px-4">
          <div className="mx-auto mb-4 grid h-14 w-14 place-items-center rounded-2xl bg-violet-100 dark:bg-violet-900/40 text-violet-600"><Lock size={26} /></div>
          <h2 className="text-2xl font-extrabold text-gray-900 dark:text-white">Sign in required</h2>
          <p className="text-gray-500 mt-2 mb-6">Please log in to access this page.</p>
          <button onClick={() => setAuthOpen(true)} className="rounded-full bg-gradient-to-r from-violet-600 to-pink-500 px-7 py-3 font-semibold text-white">Sign in</button>
        </div>
        <Footer />
        <AuthModal open={authOpen} onClose={() => setAuthOpen(false)} />
      </div>
    );
  }

  if (adminOnly && !user.isAdmin) return <Navigate to="/" replace />;

  return <>{children}</>;
};

export default ProtectedRoute;
