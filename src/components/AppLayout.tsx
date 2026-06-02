import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ShieldCheck, Truck, Recycle, Heart } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { Product } from '@/lib/toy';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import ProductCard from '@/components/ProductCard';

const HERO = 'https://d64gsuwffb70l.cloudfront.net/6a1f27537973bfa5238fc772_1780426812414_08888567.jpg';

const AppLayout: React.FC = () => {
  const [featured, setFeatured] = useState<Product[]>([]);
  const [recent, setRecent] = useState<Product[]>([]);
  const [collections, setCollections] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      const { data: products } = await supabase
        .from('ecom_products')
        .select('*')
        .eq('status', 'active')
        .order('created_at', { ascending: false });
      const all = products || [];
      setFeatured(all.filter((p) => p.tags?.includes('featured')).slice(0, 8));
      setRecent(all.slice(0, 12));
      const { data: cols } = await supabase.from('ecom_collections').select('*').eq('is_visible', true).neq('handle', 'new-arrivals').order('sort_order');
      setCollections((cols || []).slice(0, 6));
      setLoading(false);
    })();
  }, []);

  return (
    <div className="min-h-screen bg-white dark:bg-gray-950">
      <Header />

      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-violet-600 via-purple-600 to-pink-500" />
        <img src={HERO} alt="toys" className="absolute inset-0 h-full w-full object-cover opacity-25 mix-blend-overlay" />
        <div className="relative mx-auto max-w-7xl px-4 py-20 sm:py-28 text-center text-white">
          <span className="inline-block rounded-full bg-white/20 px-4 py-1.5 text-sm font-medium backdrop-blur mb-5">Buy & sell gently-used toys</span>
          <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight max-w-3xl mx-auto leading-tight">Give Toys a Second Adventure</h1>
          <p className="mt-5 text-lg text-white/90 max-w-xl mx-auto">Thousands of loved toys waiting for a new home. Safe payments, friendly sellers, happy kids.</p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Link to="/shop" className="rounded-full bg-white px-7 py-3.5 font-semibold text-violet-700 hover:bg-gray-100 transition flex items-center gap-2">Browse toys <ArrowRight size={18} /></Link>
            <Link to="/sell" className="rounded-full bg-white/15 px-7 py-3.5 font-semibold text-white backdrop-blur hover:bg-white/25 transition">Sell your toys</Link>
          </div>
        </div>
      </section>

      {/* Trust badges */}
      <section className="mx-auto max-w-7xl px-4 -mt-8 relative z-10">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {[
            { icon: ShieldCheck, t: 'Secure payments', d: 'Stripe protected' },
            { icon: Truck, t: 'Free shipping', d: 'On all orders' },
            { icon: Recycle, t: 'Eco friendly', d: 'Reuse & recycle' },
            { icon: Heart, t: 'Loved toys', d: 'Carefully checked' },
          ].map((b, i) => (
            <div key={i} className="flex items-center gap-3 rounded-2xl bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 p-4 shadow-sm">
              <div className="grid h-10 w-10 place-items-center rounded-xl bg-violet-100 dark:bg-violet-900/40 text-violet-600 dark:text-violet-300"><b.icon size={20} /></div>
              <div>
                <p className="font-semibold text-gray-900 dark:text-white text-sm">{b.t}</p>
                <p className="text-xs text-gray-500">{b.d}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Categories */}
      <section className="mx-auto max-w-7xl px-4 py-14">
        <h2 className="text-2xl font-extrabold text-gray-900 dark:text-white mb-6">Shop by category</h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {collections.map((c) => (
            <Link key={c.id} to={`/collections/${c.handle}`} className="group rounded-2xl bg-gradient-to-br from-violet-50 to-pink-50 dark:from-violet-900/20 dark:to-pink-900/20 p-5 text-center border border-gray-100 dark:border-gray-800 hover:shadow-lg transition">
              <p className="font-semibold text-gray-900 dark:text-white text-sm group-hover:text-violet-600">{c.title}</p>
            </Link>
          ))}
        </div>
      </section>

      {/* Featured */}
      <section className="mx-auto max-w-7xl px-4 pb-6">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-extrabold text-gray-900 dark:text-white">Featured toys</h2>
          <Link to="/shop" className="text-sm font-semibold text-violet-600 flex items-center gap-1">View all <ArrowRight size={16} /></Link>
        </div>
        {loading ? (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {Array.from({ length: 8 }).map((_, i) => <div key={i} className="aspect-[3/4] rounded-2xl bg-gray-100 dark:bg-gray-800 animate-pulse" />)}
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {featured.map((p) => <ProductCard key={p.id} product={p} />)}
          </div>
        )}
      </section>

      {/* CTA banner */}
      <section className="mx-auto max-w-7xl px-4 py-14">
        <div className="rounded-3xl bg-gradient-to-r from-violet-600 to-pink-500 p-8 sm:p-12 text-white flex flex-col sm:flex-row items-center justify-between gap-6">
          <div>
            <h3 className="text-2xl sm:text-3xl font-extrabold">Got toys collecting dust?</h3>
            <p className="mt-2 text-white/90">List them in minutes and earn money while helping the planet.</p>
          </div>
          <Link to="/sell" className="shrink-0 rounded-full bg-white px-7 py-3.5 font-semibold text-violet-700 hover:bg-gray-100">Start selling</Link>
        </div>
      </section>

      {/* Recent */}
      <section className="mx-auto max-w-7xl px-4 pb-6">
        <h2 className="text-2xl font-extrabold text-gray-900 dark:text-white mb-6">Just listed</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {recent.map((p) => <ProductCard key={p.id} product={p} />)}
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default AppLayout;
