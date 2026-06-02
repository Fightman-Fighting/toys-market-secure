import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShoppingCart, Search, Sun, Moon, Menu, X, User, Plus } from 'lucide-react';
import { useCart } from '@/contexts/CartContext';
import { useAuth } from '@/contexts/AuthContext';
import { useTheme } from '@/components/theme-provider';
import { supabase } from '@/lib/supabase';
import AuthModal from '@/components/AuthModal';

const Header: React.FC = () => {
  const { count } = useCart();
  const { user, logout } = useAuth();
  const { theme, setTheme } = useTheme();
  const navigate = useNavigate();
  const [collections, setCollections] = useState<any[]>([]);
  const [q, setQ] = useState('');
  const [menuOpen, setMenuOpen] = useState(false);
  const [authOpen, setAuthOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  useEffect(() => {
    supabase.from('ecom_collections').select('id,title,handle').eq('is_visible', true).order('sort_order')
      .then(({ data }) => setCollections(data || []));
  }, []);

  const submitSearch = (e: React.FormEvent) => {
    e.preventDefault();
    navigate(`/shop?q=${encodeURIComponent(q)}`);
    setMenuOpen(false);
  };

  const isDark = theme === 'dark';

  return (
    <header className="sticky top-0 z-40 border-b border-gray-100 dark:border-gray-800 bg-white/80 dark:bg-gray-950/80 backdrop-blur-xl">
      <div className="mx-auto max-w-7xl px-4">
        <div className="flex h-16 items-center gap-4">
          <Link to="/" className="flex items-center gap-2 shrink-0">
            <div className="h-9 w-9 rounded-xl bg-gradient-to-br from-violet-500 to-pink-500 grid place-items-center text-white font-extrabold">T</div>
            <span className="text-xl font-extrabold text-gray-900 dark:text-white hidden sm:block">Toy<span className="text-violet-600">Loop</span></span>
          </Link>

          <form onSubmit={submitSearch} className="hidden md:flex flex-1 max-w-md relative">
            <Search size={18} className="absolute left-3 top-2.5 text-gray-400" />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search toys, brands, categories..."
              className="w-full rounded-full border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 pl-10 pr-4 py-2 text-sm dark:text-white focus:outline-none focus:ring-2 focus:ring-violet-400" />
          </form>

          <nav className="hidden lg:flex items-center gap-1 text-sm font-medium text-gray-600 dark:text-gray-300">
            <Link to="/shop" className="px-3 py-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800">Shop</Link>
            <Link to="/messages" className="px-3 py-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800">Messages</Link>
          </nav>

          <div className="flex items-center gap-1 ml-auto">
            <button onClick={() => setTheme(isDark ? 'light' : 'dark')} aria-label="Toggle theme"
              className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-600 dark:text-gray-300">
              {isDark ? <Sun size={20} /> : <Moon size={20} />}
            </button>

            <Link to="/sell" className="hidden sm:flex items-center gap-1 rounded-full bg-gradient-to-r from-violet-600 to-pink-500 px-4 py-2 text-sm font-semibold text-white hover:opacity-95">
              <Plus size={16} /> Sell
            </Link>

            <Link to="/cart" className="relative p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-600 dark:text-gray-300">
              <ShoppingCart size={22} />
              {count > 0 && <span className="absolute -right-0.5 -top-0.5 grid h-5 w-5 place-items-center rounded-full bg-pink-500 text-[11px] font-bold text-white">{count}</span>}
            </Link>

            {user ? (
              <div className="relative">
                <button onClick={() => setProfileOpen((v) => !v)} className="ml-1">
                  <img src={user.avatar} alt="avatar" className="h-9 w-9 rounded-full border-2 border-violet-300 bg-gray-100" />
                </button>
                {profileOpen && (
                  <div className="absolute right-0 mt-2 w-52 rounded-2xl bg-white dark:bg-gray-900 shadow-xl border border-gray-100 dark:border-gray-800 py-2 text-sm">
                    <div className="px-4 py-2 border-b border-gray-100 dark:border-gray-800">
                      <p className="font-semibold text-gray-900 dark:text-white truncate">{user.name}</p>
                      <p className="text-xs text-gray-500 truncate">{user.email}</p>
                    </div>
                    <Link to="/dashboard" onClick={() => setProfileOpen(false)} className="block px-4 py-2 hover:bg-gray-50 dark:hover:bg-gray-800 dark:text-gray-200">Dashboard</Link>
                    <Link to="/sell" onClick={() => setProfileOpen(false)} className="block px-4 py-2 hover:bg-gray-50 dark:hover:bg-gray-800 dark:text-gray-200">List a toy</Link>
                    <Link to="/messages" onClick={() => setProfileOpen(false)} className="block px-4 py-2 hover:bg-gray-50 dark:hover:bg-gray-800 dark:text-gray-200">Messages</Link>
                    {user.isAdmin && <Link to="/admin" onClick={() => setProfileOpen(false)} className="block px-4 py-2 hover:bg-gray-50 dark:hover:bg-gray-800 dark:text-gray-200">Admin</Link>}
                    <button onClick={() => { logout(); setProfileOpen(false); }} className="w-full text-left px-4 py-2 text-red-500 hover:bg-gray-50 dark:hover:bg-gray-800">Log out</button>
                  </div>
                )}
              </div>
            ) : (
              <button onClick={() => setAuthOpen(true)} className="ml-1 flex items-center gap-1 rounded-full border border-gray-200 dark:border-gray-700 px-3 py-2 text-sm font-medium text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-800">
                <User size={16} /> <span className="hidden sm:inline">Sign in</span>
              </button>
            )}

            <button onClick={() => setMenuOpen((v) => !v)} className="lg:hidden p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-600 dark:text-gray-300">
              {menuOpen ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>
        </div>

        {/* Collection nav bar */}
        <div className="hidden lg:flex items-center gap-1 pb-2 overflow-x-auto text-sm">
          {collections.map((c) => (
            <Link key={c.id} to={`/collections/${c.handle}`} className="whitespace-nowrap rounded-full px-3 py-1.5 text-gray-600 dark:text-gray-300 hover:bg-violet-50 dark:hover:bg-violet-900/30 hover:text-violet-700">{c.title}</Link>
          ))}
        </div>
      </div>

      {/* Mobile menu */}
      {menuOpen && (
        <div className="lg:hidden border-t border-gray-100 dark:border-gray-800 px-4 py-3 space-y-2 bg-white dark:bg-gray-950">
          <form onSubmit={submitSearch} className="relative">
            <Search size={18} className="absolute left-3 top-2.5 text-gray-400" />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search toys..."
              className="w-full rounded-full border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 pl-10 pr-4 py-2 text-sm dark:text-white" />
          </form>
          <div className="flex flex-wrap gap-1">
            {collections.map((c) => (
              <Link key={c.id} to={`/collections/${c.handle}`} onClick={() => setMenuOpen(false)} className="rounded-full bg-gray-100 dark:bg-gray-800 px-3 py-1.5 text-sm text-gray-700 dark:text-gray-200">{c.title}</Link>
            ))}
          </div>
          <Link to="/sell" onClick={() => setMenuOpen(false)} className="block text-center rounded-full bg-gradient-to-r from-violet-600 to-pink-500 py-2.5 text-white font-semibold">Sell a toy</Link>
        </div>
      )}

      <AuthModal open={authOpen} onClose={() => setAuthOpen(false)} />
    </header>
  );
};

export default Header;
