import React, { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { SlidersHorizontal, X } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { Product } from '@/lib/toy';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import ProductCard from '@/components/ProductCard';

const CONDITIONS = ['Excellent', 'Good', 'Fair'];

const Shop: React.FC = () => {
  const [params] = useSearchParams();
  const q = params.get('q') || '';
  const [products, setProducts] = useState<Product[]>([]);
  const [types, setTypes] = useState<string[]>([]);
  const [search, setSearch] = useState(q);
  const [selType, setSelType] = useState<string[]>([]);
  const [selCond, setSelCond] = useState<string[]>([]);
  const [maxPrice, setMaxPrice] = useState(50);
  const [sort, setSort] = useState('newest');
  const [showFilters, setShowFilters] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => { setSearch(q); }, [q]);

  useEffect(() => {
    (async () => {
      const { data } = await supabase.from('ecom_products').select('*').eq('status', 'active').order('created_at', { ascending: false });
      const all = data || [];
      setProducts(all);
      setTypes([...new Set(all.map((p) => p.product_type).filter(Boolean))] as string[]);
      setLoading(false);
    })();
  }, []);

  const toggle = (arr: string[], v: string, set: (a: string[]) => void) =>
    set(arr.includes(v) ? arr.filter((x) => x !== v) : [...arr, v]);

  const filtered = useMemo(() => {
    let r = products.filter((p) => {
      if (search && !p.name.toLowerCase().includes(search.toLowerCase()) && !(p.description || '').toLowerCase().includes(search.toLowerCase())) return false;
      if (selType.length && !selType.includes(p.product_type || '')) return false;
      if (selCond.length && !selCond.includes(p.metadata?.condition)) return false;
      if (p.price > maxPrice * 100) return false;
      return true;
    });
    if (sort === 'price-asc') r = [...r].sort((a, b) => a.price - b.price);
    if (sort === 'price-desc') r = [...r].sort((a, b) => b.price - a.price);
    if (sort === 'name') r = [...r].sort((a, b) => a.name.localeCompare(b.name));
    return r;
  }, [products, search, selType, selCond, maxPrice, sort]);

  const Filters = (
    <div className="space-y-6">
      <div>
        <h4 className="font-semibold text-gray-900 dark:text-white mb-3">Category</h4>
        <div className="space-y-2">
          {types.map((t) => (
            <label key={t} className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-300 cursor-pointer">
              <input type="checkbox" checked={selType.includes(t)} onChange={() => toggle(selType, t, setSelType)} className="accent-violet-600 h-4 w-4" />
              {t}
            </label>
          ))}
        </div>
      </div>
      <div>
        <h4 className="font-semibold text-gray-900 dark:text-white mb-3">Condition</h4>
        <div className="space-y-2">
          {CONDITIONS.map((c) => (
            <label key={c} className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-300 cursor-pointer">
              <input type="checkbox" checked={selCond.includes(c)} onChange={() => toggle(selCond, c, setSelCond)} className="accent-violet-600 h-4 w-4" />
              {c}
            </label>
          ))}
        </div>
      </div>
      <div>
        <h4 className="font-semibold text-gray-900 dark:text-white mb-3">Max price: ${maxPrice}</h4>
        <input type="range" min={5} max={50} value={maxPrice} onChange={(e) => setMaxPrice(Number(e.target.value))} className="w-full accent-violet-600" />
      </div>
      <button onClick={() => { setSelType([]); setSelCond([]); setMaxPrice(50); setSearch(''); }} className="text-sm text-violet-600 font-medium">Clear filters</button>
    </div>
  );

  return (
    <div className="min-h-screen bg-white dark:bg-gray-950">
      <Header />
      <div className="mx-auto max-w-7xl px-4 py-8">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-extrabold text-gray-900 dark:text-white">All toys <span className="text-gray-400 text-base font-medium">({filtered.length})</span></h1>
          <div className="flex items-center gap-2">
            <select value={sort} onChange={(e) => setSort(e.target.value)} className="rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 px-3 py-2 text-sm dark:text-white">
              <option value="newest">Newest</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="name">Name A-Z</option>
            </select>
            <button onClick={() => setShowFilters(true)} className="lg:hidden flex items-center gap-1 rounded-xl border border-gray-200 dark:border-gray-700 px-3 py-2 text-sm dark:text-white"><SlidersHorizontal size={16} /> Filters</button>
          </div>
        </div>

        <div className="flex gap-8">
          <aside className="hidden lg:block w-56 shrink-0">{Filters}</aside>
          <div className="flex-1">
            {loading ? (
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                {Array.from({ length: 9 }).map((_, i) => <div key={i} className="aspect-[3/4] rounded-2xl bg-gray-100 dark:bg-gray-800 animate-pulse" />)}
              </div>
            ) : filtered.length === 0 ? (
              <p className="text-gray-500 py-20 text-center">No toys match your filters.</p>
            ) : (
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                {filtered.map((p) => <ProductCard key={p.id} product={p} />)}
              </div>
            )}
          </div>
        </div>
      </div>

      {showFilters && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-black/40" onClick={() => setShowFilters(false)} />
          <div className="absolute right-0 top-0 h-full w-80 max-w-[85%] bg-white dark:bg-gray-950 p-6 overflow-y-auto">
            <div className="flex items-center justify-between mb-5">
              <h3 className="font-bold text-lg dark:text-white">Filters</h3>
              <button onClick={() => setShowFilters(false)}><X className="dark:text-white" /></button>
            </div>
            {Filters}
          </div>
        </div>
      )}
      <Footer />
    </div>
  );
};

export default Shop;
