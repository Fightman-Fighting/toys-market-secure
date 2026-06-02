import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { ShoppingCart, Heart, Star, Minus, Plus, MessageCircle, ShieldCheck, ChevronLeft } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { Product, fmt, conditionStyle } from '@/lib/toy';
import { useCart } from '@/contexts/CartContext';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from '@/components/ui/use-toast';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import ProductCard from '@/components/ProductCard';

const BOOKING_URL = 'https://famous.ai/api/crm/6a1f27537973bfa5238fc772/calendar/public?calendarId=441caaa0-c531-41e8-b9fa-dd71c6425ff0&view=booking';

const ProductDetail: React.FC = () => {
  const { handle } = useParams<{ handle: string }>();
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const { user } = useAuth();
  const [product, setProduct] = useState<Product | null>(null);
  const [related, setRelated] = useState<Product[]>([]);
  const [reviews, setReviews] = useState<any[]>([]);
  const [qty, setQty] = useState(1);
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState('');
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');

  useEffect(() => {
    (async () => {
      if (!handle) return;
      setLoading(true);
      setQty(1);
      const { data } = await supabase.from('ecom_products').select('*').eq('handle', handle).single();
      setProduct(data as Product);
      if (data) {
        const { data: rel } = await supabase.from('ecom_products').select('*').eq('product_type', data.product_type).neq('id', data.id).eq('status', 'active').limit(4);
        setRelated((rel || []) as Product[]);
        const { data: rev } = await supabase.from('toyloop_reviews').select('*').eq('product_id', data.id).order('created_at', { ascending: false });
        setReviews(rev || []);
      }
      setLoading(false);
    })();
  }, [handle]);

  const inStock = product ? (product.inventory_qty == null || product.inventory_qty > 0) : false;

  const add = () => {
    if (!product || !inStock) return;
    addToCart({ product_id: product.id, name: product.name, sku: product.sku || product.handle, price: product.price, image: product.images?.[0] }, qty);
    toast({ title: 'Added to cart', description: `${qty} × ${product.name}` });
  };

  const buyNow = () => { add(); navigate('/cart'); };

  const sendMessage = async () => {
    if (!product || !msg.trim()) return;
    await supabase.from('toyloop_messages').insert({
      product_id: product.id, product_name: product.name,
      buyer_email: user?.email || 'guest@toyloop.com', buyer_name: user?.name || 'Guest',
      sender: 'buyer', body: msg.trim(),
    });
    setMsg('');
    toast({ title: 'Message sent', description: 'The seller will reply soon.' });
  };

  const submitReview = async () => {
    if (!product || !comment.trim()) return;
    const { data } = await supabase.from('toyloop_reviews').insert({
      product_id: product.id, reviewer_name: user?.name || 'Guest', rating, comment: comment.trim(),
    }).select().single();
    if (data) setReviews([data, ...reviews]);
    setComment('');
    toast({ title: 'Review posted', description: 'Thanks for your feedback!' });
  };

  const avgRating = reviews.length ? (reviews.reduce((s, r) => s + r.rating, 0) / reviews.length).toFixed(1) : '5.0';

  if (loading) return (<div className="min-h-screen bg-white dark:bg-gray-950"><Header /><div className="mx-auto max-w-6xl px-4 py-12"><div className="grid md:grid-cols-2 gap-10"><div className="aspect-square rounded-3xl bg-gray-100 dark:bg-gray-800 animate-pulse" /><div className="space-y-4"><div className="h-8 bg-gray-100 dark:bg-gray-800 rounded animate-pulse" /><div className="h-6 w-1/3 bg-gray-100 dark:bg-gray-800 rounded animate-pulse" /></div></div></div></div>);

  if (!product) return (<div className="min-h-screen bg-white dark:bg-gray-950"><Header /><p className="text-center py-32 text-gray-500">Toy not found.</p><Footer /></div>);

  const cond = product.metadata?.condition;

  return (
    <div className="min-h-screen bg-white dark:bg-gray-950">
      <Header />
      <div className="mx-auto max-w-6xl px-4 py-8">
        <button onClick={() => navigate(-1)} className="flex items-center gap-1 text-sm text-gray-500 hover:text-violet-600 mb-6"><ChevronLeft size={16} /> Back</button>
        <div className="grid md:grid-cols-2 gap-10">
          <div className="relative rounded-3xl overflow-hidden bg-gray-50 dark:bg-gray-900 border border-gray-100 dark:border-gray-800">
            <img src={product.images?.[0]} alt={product.name} className="w-full aspect-square object-cover" />
            {cond && <span className={`absolute left-4 top-4 rounded-full px-3 py-1 text-xs font-semibold ${conditionStyle(cond)}`}>{cond}</span>}
          </div>

          <div>
            <p className="text-sm uppercase tracking-wide text-violet-500 font-semibold">{product.product_type}</p>
            <h1 className="mt-1 text-3xl font-extrabold text-gray-900 dark:text-white">{product.name}</h1>
            <div className="mt-2 flex items-center gap-2">
              <div className="flex text-amber-400">{Array.from({ length: 5 }).map((_, i) => <Star key={i} size={16} className={i < Math.round(Number(avgRating)) ? 'fill-amber-400' : ''} />)}</div>
              <span className="text-sm text-gray-500">{avgRating} ({reviews.length} reviews)</span>
            </div>
            <p className="mt-4 text-3xl font-extrabold text-gray-900 dark:text-white">{fmt(product.price)}</p>
            <p className="mt-4 text-gray-600 dark:text-gray-300 leading-relaxed">{product.description}</p>

            <div className="mt-5 flex flex-wrap gap-2 text-sm">
              {product.metadata?.age && <span className="rounded-full bg-gray-100 dark:bg-gray-800 px-3 py-1 text-gray-700 dark:text-gray-200">Ages {product.metadata.age}</span>}
              <span className="rounded-full bg-emerald-50 dark:bg-emerald-900/30 px-3 py-1 text-emerald-700 dark:text-emerald-300 flex items-center gap-1"><ShieldCheck size={14} /> Buyer protected</span>
            </div>

            <div className="mt-6 flex items-center gap-4">
              <div className="flex items-center rounded-xl border border-gray-200 dark:border-gray-700">
                <button onClick={() => setQty((q) => Math.max(1, q - 1))} className="p-3 text-gray-500"><Minus size={16} /></button>
                <span className="w-10 text-center font-semibold dark:text-white">{qty}</span>
                <button onClick={() => setQty((q) => q + 1)} className="p-3 text-gray-500"><Plus size={16} /></button>
              </div>
              <button onClick={() => toast({ title: 'Saved to wishlist' })} className="grid h-12 w-12 place-items-center rounded-xl border border-gray-200 dark:border-gray-700 text-gray-500 hover:text-pink-500"><Heart size={20} /></button>
            </div>

            <div className="mt-4 flex flex-col sm:flex-row gap-3">
              <button onClick={add} disabled={!inStock} className="flex-1 flex items-center justify-center gap-2 rounded-xl border-2 border-violet-600 py-3.5 font-semibold text-violet-600 hover:bg-violet-50 dark:hover:bg-violet-900/30 disabled:opacity-50 transition">
                <ShoppingCart size={18} /> {inStock ? 'Add to cart' : 'Out of stock'}
              </button>
              <button onClick={buyNow} disabled={!inStock} className="flex-1 rounded-xl bg-gradient-to-r from-violet-600 to-pink-500 py-3.5 font-semibold text-white hover:opacity-95 disabled:opacity-50 transition">Buy now</button>
            </div>

            <a href={BOOKING_URL} target="_blank" rel="noopener noreferrer" className="mt-3 block text-center rounded-xl border border-gray-200 dark:border-gray-700 py-3 text-sm font-medium text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-800">Book a pickup time with the seller</a>

            {/* Seller card */}
            <div className="mt-6 rounded-2xl border border-gray-100 dark:border-gray-800 p-4 flex items-center gap-3">
              <img src="https://api.dicebear.com/7.x/fun-emoji/svg?seed=seller" alt="seller" className="h-12 w-12 rounded-full bg-gray-100" />
              <div className="flex-1">
                <p className="font-semibold text-gray-900 dark:text-white">ToyLoop Seller</p>
                <p className="text-xs text-gray-500 flex items-center gap-1"><Star size={12} className="fill-amber-400 text-amber-400" /> 4.9 · 128 sales</p>
              </div>
              <Link to="/messages" className="text-sm font-medium text-violet-600 flex items-center gap-1"><MessageCircle size={16} /> Chat</Link>
            </div>

            {/* Ask seller */}
            <div className="mt-4">
              <div className="flex gap-2">
                <input value={msg} onChange={(e) => setMsg(e.target.value)} placeholder="Ask the seller a question..."
                  className="flex-1 rounded-xl border border-gray-200 dark:border-gray-700 bg-transparent px-3 py-2.5 text-sm dark:text-white" />
                <button onClick={sendMessage} className="rounded-xl bg-violet-600 px-4 text-white text-sm font-semibold">Send</button>
              </div>
            </div>
          </div>
        </div>

        {/* Reviews */}
        <div className="mt-14">
          <h2 className="text-2xl font-extrabold text-gray-900 dark:text-white mb-5">Reviews</h2>
          <div className="rounded-2xl border border-gray-100 dark:border-gray-800 p-5 mb-6">
            <p className="font-semibold text-gray-900 dark:text-white mb-2">Write a review</p>
            <div className="flex gap-1 mb-3">
              {Array.from({ length: 5 }).map((_, i) => (
                <button key={i} onClick={() => setRating(i + 1)}><Star size={22} className={i < rating ? 'fill-amber-400 text-amber-400' : 'text-gray-300'} /></button>
              ))}
            </div>
            <textarea value={comment} onChange={(e) => setComment(e.target.value)} placeholder="Share your thoughts..." rows={3}
              className="w-full rounded-xl border border-gray-200 dark:border-gray-700 bg-transparent px-3 py-2.5 text-sm dark:text-white" />
            <button onClick={submitReview} className="mt-3 rounded-xl bg-gradient-to-r from-violet-600 to-pink-500 px-5 py-2.5 text-sm font-semibold text-white">Post review</button>
          </div>
          {reviews.length === 0 ? <p className="text-gray-500 text-sm">No reviews yet. Be the first!</p> : (
            <div className="space-y-4">
              {reviews.map((r) => (
                <div key={r.id} className="rounded-2xl border border-gray-100 dark:border-gray-800 p-4">
                  <div className="flex items-center justify-between">
                    <p className="font-semibold text-gray-900 dark:text-white">{r.reviewer_name}</p>
                    <div className="flex text-amber-400">{Array.from({ length: 5 }).map((_, i) => <Star key={i} size={14} className={i < r.rating ? 'fill-amber-400' : 'text-gray-300'} />)}</div>
                  </div>
                  <p className="mt-2 text-sm text-gray-600 dark:text-gray-300">{r.comment}</p>
                </div>
              ))}
            </div>
          )}
        </div>

        {related.length > 0 && (
          <div className="mt-14">
            <h2 className="text-2xl font-extrabold text-gray-900 dark:text-white mb-5">You may also like</h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">{related.map((p) => <ProductCard key={p.id} product={p} />)}</div>
          </div>
        )}
      </div>
      <Footer />
    </div>
  );
};

export default ProductDetail;
