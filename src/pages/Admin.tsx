import React, { useEffect, useState } from 'react';
import { Users, Package, DollarSign, ShoppingBag, Trash2, BarChart3 } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { fmt } from '@/lib/toy';
import { toast } from '@/components/ui/use-toast';
import Header from '@/components/Header';
import Footer from '@/components/Footer';

const Admin: React.FC = () => {
  const [tab, setTab] = useState<'overview' | 'listings' | 'orders' | 'customers'>('overview');
  const [products, setProducts] = useState<any[]>([]);
  const [orders, setOrders] = useState<any[]>([]);
  const [customers, setCustomers] = useState<any[]>([]);

  const load = async () => {
    const [{ data: p }, { data: o }, { data: c }] = await Promise.all([
      supabase.from('ecom_products').select('*').order('created_at', { ascending: false }),
      supabase.from('ecom_orders').select('*').order('created_at', { ascending: false }),
      supabase.from('ecom_customers').select('*').order('created_at', { ascending: false }),
    ]);
    setProducts(p || []); setOrders(o || []); setCustomers(c || []);
  };
  useEffect(() => { load(); }, []);

  const revenue = orders.filter((o) => o.status === 'paid').reduce((s, o) => s + o.total, 0);
  const stats = [
    { icon: DollarSign, label: 'Revenue', value: fmt(revenue), color: 'from-emerald-500 to-green-500' },
    { icon: ShoppingBag, label: 'Orders', value: orders.length, color: 'from-violet-500 to-purple-500' },
    { icon: Package, label: 'Listings', value: products.length, color: 'from-pink-500 to-rose-500' },
    { icon: Users, label: 'Customers', value: customers.length, color: 'from-amber-500 to-orange-500' },
  ];

  const remove = async (id: string) => {
    await supabase.from('ecom_products').update({ status: 'archived' }).eq('id', id);
    setProducts(products.map((p) => p.id === id ? { ...p, status: 'archived' } : p));
    toast({ title: 'Listing archived' });
  };

  // Simple revenue-by-category for chart
  const byType: Record<string, number> = {};
  products.forEach((p) => { byType[p.product_type || 'Other'] = (byType[p.product_type || 'Other'] || 0) + 1; });
  const maxType = Math.max(1, ...Object.values(byType));

  return (
    <div className="min-h-screen bg-white dark:bg-gray-950">
      <Header />
      <div className="mx-auto max-w-6xl px-4 py-8">
        <h1 className="text-2xl font-extrabold text-gray-900 dark:text-white mb-6">Admin dashboard</h1>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {stats.map((s) => (
            <div key={s.label} className="rounded-2xl border border-gray-100 dark:border-gray-800 p-5">
              <div className={`mb-3 grid h-10 w-10 place-items-center rounded-xl bg-gradient-to-br ${s.color} text-white`}><s.icon size={20} /></div>
              <p className="text-2xl font-extrabold text-gray-900 dark:text-white">{s.value}</p>
              <p className="text-sm text-gray-500">{s.label}</p>
            </div>
          ))}
        </div>

        <div className="flex gap-2 border-b border-gray-100 dark:border-gray-800 mb-6 overflow-x-auto">
          {(['overview', 'listings', 'orders', 'customers'] as const).map((t) => (
            <button key={t} onClick={() => setTab(t)} className={`px-4 py-2.5 text-sm font-semibold capitalize border-b-2 -mb-px whitespace-nowrap ${tab === t ? 'border-violet-600 text-violet-600' : 'border-transparent text-gray-500'}`}>{t}</button>
          ))}
        </div>

        {tab === 'overview' && (
          <div className="rounded-2xl border border-gray-100 dark:border-gray-800 p-6">
            <div className="flex items-center gap-2 mb-5 font-bold text-gray-900 dark:text-white"><BarChart3 size={18} /> Listings by category</div>
            <div className="space-y-3">
              {Object.entries(byType).map(([k, v]) => (
                <div key={k}>
                  <div className="flex justify-between text-sm mb-1 text-gray-600 dark:text-gray-300"><span>{k}</span><span>{v}</span></div>
                  <div className="h-2.5 rounded-full bg-gray-100 dark:bg-gray-800"><div className="h-full rounded-full bg-gradient-to-r from-violet-600 to-pink-500" style={{ width: `${(v / maxType) * 100}%` }} /></div>
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === 'listings' && (
          <div className="space-y-2">
            {products.map((p) => (
              <div key={p.id} className="flex items-center gap-3 rounded-xl border border-gray-100 dark:border-gray-800 p-3">
                <img src={p.images?.[0]} alt="" className="h-12 w-12 rounded-lg object-cover bg-gray-100" />
                <div className="flex-1 min-w-0"><p className="font-semibold text-sm text-gray-900 dark:text-white truncate">{p.name}</p><p className="text-xs text-gray-500">{p.product_type} · {fmt(p.price)}</p></div>
                <span className={`text-xs rounded-full px-2 py-0.5 ${p.status === 'active' ? 'bg-emerald-100 text-emerald-700' : 'bg-gray-200 text-gray-600'}`}>{p.status}</span>
                <button onClick={() => remove(p.id)} className="p-2 text-gray-400 hover:text-red-500"><Trash2 size={16} /></button>
              </div>
            ))}
          </div>
        )}

        {tab === 'orders' && (
          <div className="space-y-2">
            {orders.length === 0 ? <p className="text-gray-400 text-sm py-8 text-center">No orders yet.</p> : orders.map((o) => (
              <div key={o.id} className="flex items-center justify-between rounded-xl border border-gray-100 dark:border-gray-800 p-3">
                <div><p className="font-semibold text-sm text-gray-900 dark:text-white">#{o.id.slice(0, 8)}</p><p className="text-xs text-gray-500">{new Date(o.created_at).toLocaleString()}</p></div>
                <div className="text-right"><p className="font-bold text-gray-900 dark:text-white">{fmt(o.total)}</p><span className="text-xs rounded-full bg-emerald-100 text-emerald-700 px-2 py-0.5 capitalize">{o.status}</span></div>
              </div>
            ))}
          </div>
        )}

        {tab === 'customers' && (
          <div className="space-y-2">
            {customers.length === 0 ? <p className="text-gray-400 text-sm py-8 text-center">No customers yet.</p> : customers.map((c) => (
              <div key={c.id} className="flex items-center justify-between rounded-xl border border-gray-100 dark:border-gray-800 p-3">
                <div><p className="font-semibold text-sm text-gray-900 dark:text-white">{c.name || 'Customer'}</p><p className="text-xs text-gray-500">{c.email}</p></div>
                <p className="text-xs text-gray-400">{new Date(c.created_at).toLocaleDateString()}</p>
              </div>
            ))}
          </div>
        )}
      </div>
      <Footer />
    </div>
  );
};

export default Admin;
