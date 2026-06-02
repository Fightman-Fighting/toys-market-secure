import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { CheckCircle2, Package } from 'lucide-react';
import { fmt } from '@/lib/toy';
import Header from '@/components/Header';
import Footer from '@/components/Footer';

const OrderConfirmation: React.FC = () => {
  const { state } = useLocation() as { state: { orderId?: string; total?: number } };

  return (
    <div className="min-h-screen bg-white dark:bg-gray-950">
      <Header />
      <div className="mx-auto max-w-lg px-4 py-20 text-center">
        <div className="mx-auto mb-6 grid h-20 w-20 place-items-center rounded-full bg-emerald-100 dark:bg-emerald-900/40 text-emerald-600 animate-in zoom-in">
          <CheckCircle2 size={44} />
        </div>
        <h1 className="text-3xl font-extrabold text-gray-900 dark:text-white">Order confirmed!</h1>
        <p className="mt-3 text-gray-500 dark:text-gray-400">Thank you for your purchase. A confirmation email is on its way.</p>
        {state?.orderId && (
          <div className="mt-6 rounded-2xl border border-gray-100 dark:border-gray-800 p-5 text-left">
            <div className="flex items-center gap-2 text-gray-900 dark:text-white font-semibold mb-2"><Package size={18} /> Order details</div>
            <p className="text-sm text-gray-500">Order ID: <span className="font-mono">{state.orderId.slice(0, 8)}</span></p>
            {state.total != null && <p className="text-sm text-gray-500 mt-1">Total paid: <span className="font-semibold text-gray-900 dark:text-white">{fmt(state.total)}</span></p>}
          </div>
        )}
        <div className="mt-8 flex flex-col sm:flex-row gap-3 justify-center">
          <Link to="/dashboard" className="rounded-full bg-gradient-to-r from-violet-600 to-pink-500 px-7 py-3 font-semibold text-white">View orders</Link>
          <Link to="/shop" className="rounded-full border border-gray-200 dark:border-gray-700 px-7 py-3 font-semibold text-gray-700 dark:text-gray-200">Keep shopping</Link>
        </div>
      </div>
      <Footer />
    </div>
  );
};

export default OrderConfirmation;
