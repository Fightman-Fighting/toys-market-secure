import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { loadStripe } from '@stripe/stripe-js';
import { Elements, PaymentElement, useStripe, useElements } from '@stripe/react-stripe-js';
import { Loader2, Lock } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { useCart } from '@/contexts/CartContext';
import { useAuth } from '@/contexts/AuthContext';
import { fmt, STRIPE_ACCOUNT_ID, STRIPE_PK, PROJECT_ID, subscribeCrm } from '@/lib/toy';
import Header from '@/components/Header';
import Footer from '@/components/Footer';

const stripePromise = STRIPE_ACCOUNT_ID ? loadStripe(STRIPE_PK, { stripeAccount: STRIPE_ACCOUNT_ID }) : null;

function PaymentForm({ onSuccess }: { onSuccess: (pi: any) => void }) {
  const stripe = useStripe();
  const elements = useElements();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!stripe || !elements) return;
    setLoading(true);
    setError('');
    const { error: err, paymentIntent } = await stripe.confirmPayment({ elements, redirect: 'if_required' });
    if (err) { setError(err.message || 'Payment failed'); setLoading(false); }
    else if (paymentIntent?.status === 'succeeded') onSuccess(paymentIntent);
    else setLoading(false);
  };

  return (
    <form onSubmit={submit}>
      <PaymentElement />
      {error && <p className="text-red-500 text-sm mt-2">{error}</p>}
      <button disabled={!stripe || loading} className="w-full mt-4 flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-pink-500 py-3.5 font-semibold text-white disabled:opacity-60">
        {loading ? <><Loader2 size={18} className="animate-spin" /> Processing...</> : <><Lock size={16} /> Pay securely</>}
      </button>
    </form>
  );
}

const Checkout: React.FC = () => {
  const { cart, subtotal, clearCart } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [addr, setAddr] = useState({ name: user?.name || '', email: user?.email || '', address: '', city: '', state: '', zip: '', country: 'US' });
  const [tax, setTax] = useState(0);
  const [clientSecret, setClientSecret] = useState('');
  const [payError, setPayError] = useState('');
  const shipping = 0;
  const total = subtotal + shipping + tax;

  useEffect(() => {
    if (subtotal <= 0) return;
    supabase.functions.invoke('create-payment-intent', { body: { amount: total, currency: 'usd' } })
      .then(({ data, error }) => {
        if (error || !data?.clientSecret) { setPayError('Unable to initialize payment. Please try again.'); return; }
        setClientSecret(data.clientSecret);
      });
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [total]);

  useEffect(() => {
    if (!addr.state || subtotal <= 0) return;
    supabase.functions.invoke('calculate-tax', { body: { state: addr.state, subtotal } })
      .then(({ data }) => { if (data?.success) setTax(data.taxCents); });
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [addr.state, subtotal]);

  const onSuccess = async (pi: any) => {
    const { data: customer } = await supabase.from('ecom_customers')
      .upsert({ email: addr.email, name: addr.name }, { onConflict: 'email' }).select('id').single();
    const { data: order } = await supabase.from('ecom_orders').insert({
      customer_id: customer?.id, status: 'paid', subtotal, tax, shipping, total,
      shipping_address: addr, stripe_payment_intent_id: pi.id,
    }).select('id').single();
    if (order) {
      const items = cart.map((i) => ({
        order_id: order.id, product_id: i.product_id, variant_id: i.variant_id || null,
        product_name: i.name, variant_title: i.variant_title || null, sku: i.sku || null,
        quantity: i.quantity, unit_price: i.price, total: i.price * i.quantity,
      }));
      await supabase.from('ecom_order_items').insert(items);
      subscribeCrm(addr.email, addr.name, 'checkout', ['customer']);
      try {
        await fetch(`https://famous.ai/api/ecommerce/${PROJECT_ID}/send-confirmation`, {
          method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            orderId: order.id, customerEmail: addr.email, customerName: addr.name,
            orderItems: items, subtotal, shipping, tax, total, shippingAddress: addr,
          }),
        });
      } catch { /* ignore */ }
    }
    clearCart();
    navigate('/order-confirmation', { state: { orderId: order?.id, total } });
  };

  if (cart.length === 0) {
    return (<div className="min-h-screen bg-white dark:bg-gray-950"><Header /><p className="text-center py-32 text-gray-500">Your cart is empty.</p><Footer /></div>);
  }

  const input = "w-full rounded-xl border border-gray-200 dark:border-gray-700 bg-transparent px-3 py-2.5 text-sm dark:text-white";

  return (
    <div className="min-h-screen bg-white dark:bg-gray-950">
      <Header />
      <div className="mx-auto max-w-4xl px-4 py-8">
        <h1 className="text-2xl font-extrabold text-gray-900 dark:text-white mb-6">Checkout</h1>
        <div className="grid lg:grid-cols-5 gap-8">
          <div className="lg:col-span-3 space-y-8">
            <div>
              <h2 className="font-bold text-gray-900 dark:text-white mb-3">Shipping address</h2>
              <div className="grid grid-cols-2 gap-3">
                <input placeholder="Full name" className={`col-span-2 ${input}`} value={addr.name} onChange={(e) => setAddr({ ...addr, name: e.target.value })} />
                <input placeholder="Email" type="email" className={`col-span-2 ${input}`} value={addr.email} onChange={(e) => setAddr({ ...addr, email: e.target.value })} />
                <input placeholder="Address" className={`col-span-2 ${input}`} value={addr.address} onChange={(e) => setAddr({ ...addr, address: e.target.value })} />
                <input placeholder="City" className={input} value={addr.city} onChange={(e) => setAddr({ ...addr, city: e.target.value })} />
                <input placeholder="State (e.g. CA)" className={input} value={addr.state} onChange={(e) => setAddr({ ...addr, state: e.target.value })} />
                <input placeholder="ZIP" className={input} value={addr.zip} onChange={(e) => setAddr({ ...addr, zip: e.target.value })} />
                <input placeholder="Country" className={input} value={addr.country} onChange={(e) => setAddr({ ...addr, country: e.target.value })} />
              </div>
            </div>
            <div>
              <h2 className="font-bold text-gray-900 dark:text-white mb-3">Payment</h2>
              {!stripePromise ? (
                <div className="rounded-xl bg-yellow-50 border border-yellow-200 p-4 text-yellow-800 text-sm">Payment processing is being set up. Please check back soon.</div>
              ) : payError ? (
                <div className="rounded-xl bg-red-50 border border-red-200 p-4 text-red-700 text-sm">{payError}</div>
              ) : clientSecret ? (
                <Elements stripe={stripePromise} options={{ clientSecret, appearance: { theme: 'stripe' } }}>
                  <PaymentForm onSuccess={onSuccess} />
                </Elements>
              ) : (
                <div className="flex items-center gap-2 text-gray-500 text-sm py-4"><Loader2 size={18} className="animate-spin" /> Loading payment form...</div>
              )}
            </div>
          </div>
          <div className="lg:col-span-2">
            <div className="rounded-2xl border border-gray-100 dark:border-gray-800 p-6 h-fit sticky top-24">
              <h3 className="font-bold text-gray-900 dark:text-white mb-4">Order summary</h3>
              <div className="space-y-2 max-h-48 overflow-y-auto mb-3">
                {cart.map((i) => (
                  <div key={i.product_id + (i.variant_id || '')} className="flex justify-between text-sm text-gray-600 dark:text-gray-300">
                    <span className="truncate pr-2">{i.name} × {i.quantity}</span><span>{fmt(i.price * i.quantity)}</span>
                  </div>
                ))}
              </div>
              <div className="space-y-2 text-sm border-t border-gray-100 dark:border-gray-800 pt-3">
                <div className="flex justify-between text-gray-600 dark:text-gray-300"><span>Subtotal</span><span>{fmt(subtotal)}</span></div>
                <div className="flex justify-between text-gray-600 dark:text-gray-300"><span>Shipping</span><span className="text-emerald-600">Free</span></div>
                <div className="flex justify-between text-gray-600 dark:text-gray-300"><span>Tax</span><span>{fmt(tax)}</span></div>
                <div className="border-t border-gray-100 dark:border-gray-800 pt-2 flex justify-between font-bold text-gray-900 dark:text-white text-lg"><span>Total</span><span>{fmt(total)}</span></div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
};

export default Checkout;
