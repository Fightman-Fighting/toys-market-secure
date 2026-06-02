import React, { useState } from 'react';
import { loadStripe } from '@stripe/stripe-js';
import { Elements, PaymentElement, useStripe, useElements } from '@stripe/react-stripe-js';
import { Crown, Check, Loader2 } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/contexts/AuthContext';
import { STRIPE_ACCOUNT_ID, STRIPE_PK, subscribeCrm } from '@/lib/toy';
import { toast } from '@/components/ui/use-toast';
import Header from '@/components/Header';
import Footer from '@/components/Footer';

const stripePromise = STRIPE_ACCOUNT_ID ? loadStripe(STRIPE_PK, { stripeAccount: STRIPE_ACCOUNT_ID }) : null;

const PERKS = ['Lower 0% selling fees', 'Boosted listing placement', 'Premium seller badge', 'Priority support', 'Early access to deals'];

function SubForm({ customerId, onDone }: { customerId: string; onDone: () => void }) {
  const stripe = useStripe();
  const elements = useElements();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!stripe || !elements) return;
    setLoading(true);
    setError('');
    const { error: err, setupIntent } = await stripe.confirmSetup({ elements, confirmParams: { return_url: window.location.origin }, redirect: 'if_required' });
    if (err) { setError(err.message || 'Setup failed'); setLoading(false); return; }
    if (setupIntent?.status === 'succeeded') {
      const { data, error: se } = await supabase.functions.invoke('create-subscription', {
        body: { action: 'activate-subscription', customerId, paymentMethodId: setupIntent.payment_method },
      });
      if (se || data?.error) { setError(data?.error || 'Could not activate'); setLoading(false); return; }
      onDone();
    }
  };

  return (
    <form onSubmit={submit}>
      <PaymentElement options={{ layout: 'tabs' }} />
      {error && <p className="text-red-500 text-sm mt-2">{error}</p>}
      <button disabled={!stripe || loading} className="w-full mt-4 flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 py-3.5 font-semibold text-white disabled:opacity-60">
        {loading ? <Loader2 size={18} className="animate-spin" /> : <Crown size={18} />} Subscribe — $4.99/mo
      </button>
    </form>
  );
}

const Premium: React.FC = () => {
  const { user, updateProfile } = useAuth();
  const [email, setEmail] = useState(user?.email || '');
  const [clientSecret, setClientSecret] = useState('');
  const [customerId, setCustomerId] = useState('');
  const [loading, setLoading] = useState(false);

  const start = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;
    setLoading(true);
    const { data, error } = await supabase.functions.invoke('create-subscription', { body: { email, name: user?.name, action: 'create-setup-intent' } });
    setLoading(false);
    if (error || data?.error) { toast({ title: 'Error', description: data?.error || 'Try again' }); return; }
    setClientSecret(data.clientSecret); setCustomerId(data.customerId);
  };

  const done = () => {
    updateProfile({ isPremium: true });
    subscribeCrm(email, user?.name, 'premium', ['premium', 'subscriber']);
    toast({ title: 'Welcome to Premium!', description: 'Your perks are now active.' });
  };

  return (
    <div className="min-h-screen bg-white dark:bg-gray-950">
      <Header />
      <div className="mx-auto max-w-3xl px-4 py-12">
        <div className="text-center mb-10">
          <div className="mx-auto mb-4 grid h-16 w-16 place-items-center rounded-2xl bg-gradient-to-br from-amber-400 to-orange-500 text-white"><Crown size={30} /></div>
          <h1 className="text-3xl font-extrabold text-gray-900 dark:text-white">ToyLoop Premium</h1>
          <p className="mt-2 text-gray-500">Sell smarter and save more — just $4.99/month.</p>
        </div>

        {user?.isPremium ? (
          <div className="rounded-3xl bg-gradient-to-r from-amber-400 to-orange-500 p-8 text-white text-center">
            <Crown size={32} className="mx-auto mb-3" />
            <h2 className="text-2xl font-extrabold">You're a Premium member!</h2>
            <p className="text-white/90 mt-1">Enjoy all your perks.</p>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 gap-6">
            <div className="rounded-3xl border border-gray-100 dark:border-gray-800 p-7">
              <h3 className="font-bold text-gray-900 dark:text-white mb-4">What you get</h3>
              <ul className="space-y-3">
                {PERKS.map((p) => (
                  <li key={p} className="flex items-center gap-2 text-sm text-gray-700 dark:text-gray-200"><Check size={18} className="text-emerald-500" /> {p}</li>
                ))}
              </ul>
            </div>
            <div className="rounded-3xl border border-gray-100 dark:border-gray-800 p-7">
              {!clientSecret ? (
                <form onSubmit={start} className="space-y-3">
                  <h3 className="font-bold text-gray-900 dark:text-white">Get started</h3>
                  <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Your email"
                    className="w-full rounded-xl border border-gray-200 dark:border-gray-700 bg-transparent px-3 py-3 text-sm dark:text-white" />
                  <button disabled={loading || !stripePromise} className="w-full flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 py-3.5 font-semibold text-white disabled:opacity-60">
                    {loading ? <Loader2 size={18} className="animate-spin" /> : null} Continue to payment
                  </button>
                  {!stripePromise && <p className="text-xs text-yellow-600">Payments are being set up.</p>}
                </form>
              ) : (
                <Elements stripe={stripePromise!} options={{ clientSecret, appearance: { theme: 'stripe' } }}>
                  <SubForm customerId={customerId} onDone={done} />
                </Elements>
              )}
            </div>
          </div>
        )}
      </div>
      <Footer />
    </div>
  );
};

export default Premium;
