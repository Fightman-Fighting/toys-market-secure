import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Upload, Loader2, X, ImagePlus } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from '@/components/ui/use-toast';
import Header from '@/components/Header';
import Footer from '@/components/Footer';

const TYPES = ['Action Figures', 'Dolls & Plush', 'Board Games', 'Educational', 'Building Blocks', 'Outdoor & Sports'];
const CONDS = ['Excellent', 'Good', 'Fair'];

const Sell: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', description: '', price: '', product_type: TYPES[0], condition: 'Excellent', age: '3-6' });
  const [images, setImages] = useState<string[]>([]);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);

  const upload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;
    setUploading(true);
    for (const file of files.slice(0, 8 - images.length)) {
      const path = `${Date.now()}-${file.name.replace(/[^a-zA-Z0-9.]/g, '')}`;
      const { error } = await supabase.storage.from('toyloop-listings').upload(path, file, { upsert: true });
      if (!error) {
        const { data } = supabase.storage.from('toyloop-listings').getPublicUrl(path);
        setImages((prev) => [...prev, data.publicUrl]);
      }
    }
    setUploading(false);
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) { toast({ title: 'Please sign in to list a toy' }); return; }
    if (!form.name || !form.price) { toast({ title: 'Add a name and price' }); return; }
    setSaving(true);
    const handle = form.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') + '-' + Math.random().toString(36).slice(2, 6);
    const { error } = await supabase.from('ecom_products').insert({
      name: form.name, handle, description: form.description,
      price: Math.round(parseFloat(form.price) * 100), sku: handle.toUpperCase(),
      inventory_qty: 1, images: images.length ? images : ['https://d64gsuwffb70l.cloudfront.net/6a1f27537973bfa5238fc772_1780426876328_298e6643.jpg'],
      status: 'active', has_variants: false, product_type: form.product_type,
      tags: ['new-arrivals'], metadata: { condition: form.condition, age: form.age, seller: user.email },
    });
    setSaving(false);
    if (error) { toast({ title: 'Could not create listing', description: error.message }); return; }
    toast({ title: 'Listing published!', description: 'Your toy is now live on ToyLoop.' });
    navigate('/dashboard');
  };

  const input = "w-full rounded-xl border border-gray-200 dark:border-gray-700 bg-transparent px-3 py-2.5 text-sm dark:text-white";

  return (
    <div className="min-h-screen bg-white dark:bg-gray-950">
      <Header />
      <div className="mx-auto max-w-2xl px-4 py-8">
        <h1 className="text-2xl font-extrabold text-gray-900 dark:text-white mb-1">List a toy</h1>
        <p className="text-gray-500 mb-6">Snap some photos, set a price, and reach thousands of buyers.</p>
        <form onSubmit={submit} className="space-y-5">
          <div>
            <label className="block text-sm font-semibold mb-2 dark:text-white">Photos (up to 8)</label>
            <div className="grid grid-cols-4 gap-3">
              {images.map((img, i) => (
                <div key={i} className="relative aspect-square rounded-xl overflow-hidden border border-gray-200 dark:border-gray-700">
                  <img src={img} alt="" className="h-full w-full object-cover" />
                  <button type="button" onClick={() => setImages(images.filter((_, idx) => idx !== i))} className="absolute right-1 top-1 grid h-6 w-6 place-items-center rounded-full bg-black/60 text-white"><X size={14} /></button>
                </div>
              ))}
              {images.length < 8 && (
                <label className="aspect-square rounded-xl border-2 border-dashed border-gray-300 dark:border-gray-700 grid place-items-center cursor-pointer hover:border-violet-400 text-gray-400">
                  {uploading ? <Loader2 className="animate-spin" size={20} /> : <ImagePlus size={22} />}
                  <input type="file" accept="image/*" multiple className="hidden" onChange={upload} />
                </label>
              )}
            </div>
          </div>
          <div>
            <label className="block text-sm font-semibold mb-1.5 dark:text-white">Toy name</label>
            <input className={input} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="e.g. Wooden Train Set" />
          </div>
          <div>
            <label className="block text-sm font-semibold mb-1.5 dark:text-white">Description</label>
            <textarea rows={4} className={input} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Tell buyers about condition, accessories, etc." />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold mb-1.5 dark:text-white">Price (USD)</label>
              <input type="number" step="0.01" className={input} value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} placeholder="9.99" />
            </div>
            <div>
              <label className="block text-sm font-semibold mb-1.5 dark:text-white">Category</label>
              <select className={input} value={form.product_type} onChange={(e) => setForm({ ...form, product_type: e.target.value })}>
                {TYPES.map((t) => <option key={t}>{t}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-semibold mb-1.5 dark:text-white">Condition</label>
              <select className={input} value={form.condition} onChange={(e) => setForm({ ...form, condition: e.target.value })}>
                {CONDS.map((c) => <option key={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-semibold mb-1.5 dark:text-white">Age range</label>
              <input className={input} value={form.age} onChange={(e) => setForm({ ...form, age: e.target.value })} placeholder="3-6" />
            </div>
          </div>
          <button disabled={saving} className="w-full flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-pink-500 py-3.5 font-semibold text-white disabled:opacity-60">
            {saving ? <Loader2 size={18} className="animate-spin" /> : <Upload size={18} />} Publish listing
          </button>
        </form>
      </div>
      <Footer />
    </div>
  );
};

export default Sell;
