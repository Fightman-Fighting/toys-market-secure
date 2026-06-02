import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Package, Tag, Trash2, Pencil, Crown, Star } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/contexts/AuthContext';
import { fmt } from '@/lib/toy';
import { toast } from '@/components/ui/use-toast';
import Header from '@/components/Header';
import Footer from '@/components/Footer';

const Dashboard: React.FC = () => {
  const { user, updateProfile } = useAuth();
  const [tab, setTab] = useState<'listings' | 'orders' | 'profile'>('listings');
  const [listings, setListings] = useState<any[]>([]);
  const [orders, setOrders] = useState<any[]>([]);
  const [bio, setBio] = useState(user?.bio || '');
  const [name, setName] = useState(user?.name || '');

  useEffect(() => {
    if (!user) return;
    supabase.from('ecom_products').select('*').contains('metadata', { seller: user.email }).order('created_at', { ascending: false })
      .then(({ data }) => setListings(data || []));
    (async () => {
      const { data: cust } = await supabase.from('ecom_customers').select('id').eq('email', user.email).single();
      if (cust) {
        const { data: ords } = await supabase.from('ecom_orders').select('*').eq('customer_id', cust.id).order('created_at', { ascending: false });
        setOrders(ords || []);
      }
    })();
  }, [user]);

  const removeListing = async (id: string) => {
    await supabase.from('ecom_products').update({ status: 'archived' }).eq('id', id);
    setListings(listings.filter((l) => l.id !== id));
    toast({ title: 'Listing removed' });
  };

  if (!user) {
    return (<div className="min-h-screen bg-white dark:bg-gray-950"><Header /><div className="text-center py-32"><p className="text-gray-500 mb-4">Please sign in to view your dashboard.</p><Link to="/" className="text-violet-600 font-semibold">Go home</Link></div><Footer /></div>);
  }

  return (
    <div className="min-h-screen bg-white dark:bg-gray-950">
      <Header />
      <div className="mx-auto max-w-5xl px-4 py-8">
        <div className="flex items-center gap-4 mb-8">
          <img src={user.avatar} alt="avatar" className="h-16 w-16 rounded-full border-2 border-violet-300 bg-gray-100" />
          <div>
            <h1 className="text-2xl font-extrabold text-gray-900 dark:text-white flex items-center gap-2">{user.name} {user.isPremium && <Crown size={18} className="text-amber-500" />}</h1>
            <p className="text-gray-500 text-sm flex items-center gap-1"><Star size={14} className="fill-amber-400 text-amber-400" /> 4.9 seller rating</p>
          </div>
        </div>

        <div className="flex gap-2 border-b border-gray-100 dark:border-gray-800 mb-6">
          {(['listings', 'orders', 'profile'] as const).map((t) => (
            <button key={t} onClick={() => setTab(t)} className={`px-4 py-2.5 text-sm font-semibold capitalize border-b-2 -mb-px ${tab === t ? 'border-violet-600 text-violet-600' : 'border-transparent text-gray-500'}`}>{t}</button>
          ))}
        </div>

        {tab === 'listings' && (
          <div>
            <div className="flex justify-between items-center mb-4">
              <p className="text-gray-500 text-sm">{listings.length} active listings</p>
              <Link to="/sell" className="rounded-full bg-gradient-to-r from-violet-600 to-pink-500 px-4 py-2 text-sm font-semibold text-white">+ New listing</Link>
            </div>
            {listings.length === 0 ? <p className="text-gray-400 py-12 text-center text-sm">No listings yet. <Link to="/sell" className="text-violet-600">Create your first!</Link></p> : (
              <div className="space-y-3">
                {listings.map((l) => (
                  <div key={l.id} className="flex items-center gap-4 rounded-2xl border border-gray-100 dark:border-gray-800 p-3">
                    <img src={l.images?.[0]} alt="" className="h-16 w-16 rounded-xl object-cover bg-gray-100" />
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-gray-900 dark:text-white truncate">{l.name}</p>
                      <p className="text-sm text-violet-600 font-bold">{fmt(l.price)}</p>
                    </div>
                    <Link to={`/product/${l.handle}`} className="p-2 text-gray-400 hover:text-violet-600"><Pencil size={18} /></Link>
                    <button onClick={() => removeListing(l.id)} className="p-2 text-gray-400 hover:text-red-500"><Trash2 size={18} /></button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {tab === 'orders' && (
          <div>
            {orders.length === 0 ? <p className="text-gray-400 py-12 text-center text-sm flex flex-col items-center gap-2"><Package size={32} className="text-gray-300" /> No purchases yet.</p> : (
              <div className="space-y-3">
                {orders.map((o) => (
                  <div key={o.id} className="rounded-2xl border border-gray-100 dark:border-gray-800 p-4 flex items-center justify-between">
                    <div>
                      <p className="font-semibold text-gray-900 dark:text-white">Order #{o.id.slice(0, 8)}</p>
                      <p className="text-xs text-gray-500">{new Date(o.created_at).toLocaleDateString()}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-gray-900 dark:text-white">{fmt(o.total)}</p>
                      <span className="text-xs rounded-full bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300 px-2 py-0.5 capitalize">{o.status}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {tab === 'profile' && (
          <div className="max-w-md space-y-4">
            <div>
              <label className="block text-sm font-semibold mb-1.5 dark:text-white">Name</label>
              <input value={name} onChange={(e) => setName(e.target.value)} className="w-full rounded-xl border border-gray-200 dark:border-gray-700 bg-transparent px-3 py-2.5 text-sm dark:text-white" />
            </div>
            <div>
              <label className="block text-sm font-semibold mb-1.5 dark:text-white">Bio</label>
              <textarea value={bio} onChange={(e) => setBio(e.target.value)} rows={3} className="w-full rounded-xl border border-gray-200 dark:border-gray-700 bg-transparent px-3 py-2.5 text-sm dark:text-white" />
            </div>
            <button onClick={() => { updateProfile({ name, bio }); toast({ title: 'Profile updated' }); }} className="rounded-xl bg-gradient-to-r from-violet-600 to-pink-500 px-5 py-2.5 text-sm font-semibold text-white">Save changes</button>
            {!user.isPremium && (
              <div className="mt-6 rounded-2xl bg-gradient-to-r from-amber-400 to-orange-500 p-5 text-white">
                <div className="flex items-center gap-2 font-bold"><Crown size={18} /> Go Premium</div>
                <p className="text-sm text-white/90 mt-1">Lower fees, boosted listings & more.</p>
                <Link to="/premium" className="mt-3 inline-block rounded-full bg-white px-4 py-2 text-sm font-semibold text-orange-600">Upgrade</Link>
              </div>
            )}
          </div>
        )}
      </div>
      <Footer />
    </div>
  );
};

export default Dashboard;
