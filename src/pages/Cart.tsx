import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Minus, Plus, Trash2, ShoppingBag, ArrowRight } from 'lucide-react';
import { useCart } from '@/contexts/CartContext';
import { fmt } from '@/lib/toy';
import Header from '@/components/Header';
import Footer from '@/components/Footer';

const Cart: React.FC = () => {
  const { cart, subtotal, updateQty, removeFromCart } = useCart();
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-white dark:bg-gray-950">
      <Header />
      <div className="mx-auto max-w-5xl px-4 py-8">
        <h1 className="text-2xl font-extrabold text-gray-900 dark:text-white mb-6">Your cart</h1>
        {cart.length === 0 ? (
          <div className="text-center py-20">
            <ShoppingBag size={48} className="mx-auto text-gray-300 mb-4" />
            <p className="text-gray-500 mb-6">Your cart is empty.</p>
            <Link to="/shop" className="rounded-full bg-gradient-to-r from-violet-600 to-pink-500 px-7 py-3 font-semibold text-white">Browse toys</Link>
          </div>
        ) : (
          <div className="grid lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-3">
              {cart.map((item) => (
                <div key={item.product_id + (item.variant_id || '')} className="flex items-center gap-4 rounded-2xl border border-gray-100 dark:border-gray-800 p-3">
                  <img src={item.image} alt={item.name} className="h-20 w-20 rounded-xl object-cover bg-gray-100" />
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-gray-900 dark:text-white truncate">{item.name}</p>
                    {item.variant_title && <p className="text-xs text-gray-500">{item.variant_title}</p>}
                    <p className="text-violet-600 font-bold mt-1">{fmt(item.price)}</p>
                  </div>
                  <div className="flex items-center rounded-xl border border-gray-200 dark:border-gray-700">
                    <button onClick={() => updateQty(item.product_id, item.quantity - 1, item.variant_id)} className="p-2 text-gray-500"><Minus size={14} /></button>
                    <span className="w-8 text-center text-sm font-semibold dark:text-white">{item.quantity}</span>
                    <button onClick={() => updateQty(item.product_id, item.quantity + 1, item.variant_id)} className="p-2 text-gray-500"><Plus size={14} /></button>
                  </div>
                  <button onClick={() => removeFromCart(item.product_id, item.variant_id)} className="p-2 text-gray-400 hover:text-red-500"><Trash2 size={18} /></button>
                </div>
              ))}
            </div>
            <div className="rounded-2xl border border-gray-100 dark:border-gray-800 p-6 h-fit">
              <h3 className="font-bold text-gray-900 dark:text-white mb-4">Order summary</h3>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between text-gray-600 dark:text-gray-300"><span>Subtotal</span><span>{fmt(subtotal)}</span></div>
                <div className="flex justify-between text-gray-600 dark:text-gray-300"><span>Shipping</span><span className="text-emerald-600 font-medium">Free</span></div>
                <div className="border-t border-gray-100 dark:border-gray-800 pt-2 flex justify-between font-bold text-gray-900 dark:text-white"><span>Total</span><span>{fmt(subtotal)}</span></div>
              </div>
              <button onClick={() => navigate('/checkout')} className="mt-5 w-full flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-pink-500 py-3.5 font-semibold text-white">Checkout <ArrowRight size={18} /></button>
              <Link to="/shop" className="mt-3 block text-center text-sm text-violet-600">Continue shopping</Link>
            </div>
          </div>
        )}
      </div>
      <Footer />
    </div>
  );
};

export default Cart;
