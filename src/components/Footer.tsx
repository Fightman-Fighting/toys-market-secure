import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Mail, Check } from 'lucide-react';
import { subscribeCrm } from '@/lib/toy';

const Footer: React.FC = () => {
  const [email, setEmail] = useState('');
  const [done, setDone] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;
    await subscribeCrm(email, undefined, 'footer-signup', ['newsletter', 'footer-signup']);
    setDone(true);
    setEmail('');
  };

  return (
    <footer className="mt-20 border-t border-gray-100 dark:border-gray-800 bg-gray-50 dark:bg-gray-950">
      <div className="mx-auto max-w-7xl px-4 py-14">
        <div className="grid gap-10 md:grid-cols-4">
          <div>
            <div className="flex items-center gap-2 mb-3">
              <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-violet-500 to-pink-500 grid place-items-center text-white font-extrabold">T</div>
              <span className="text-lg font-extrabold text-gray-900 dark:text-white">ToyLoop</span>
            </div>
            <p className="text-sm text-gray-500 dark:text-gray-400 max-w-xs">The friendly marketplace to buy and sell gently-used toys. Give toys a second adventure.</p>
          </div>
          <div>
            <h4 className="font-semibold text-gray-900 dark:text-white mb-3">Marketplace</h4>
            <ul className="space-y-2 text-sm text-gray-500 dark:text-gray-400">
              <li><Link to="/shop" className="hover:text-violet-600">Browse all toys</Link></li>
              <li><Link to="/collections/sale" className="hover:text-violet-600">Deals & Sale</Link></li>
              <li><Link to="/collections/new-arrivals" className="hover:text-violet-600">New arrivals</Link></li>
              <li><Link to="/sell" className="hover:text-violet-600">Sell your toys</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="font-semibold text-gray-900 dark:text-white mb-3">Company</h4>
            <ul className="space-y-2 text-sm text-gray-500 dark:text-gray-400">
              <li><Link to="/premium" className="hover:text-violet-600">ToyLoop Premium</Link></li>
              <li><Link to="/dashboard" className="hover:text-violet-600">My account</Link></li>
              <li><Link to="/messages" className="hover:text-violet-600">Messages</Link></li>
              <li><Link to="/admin" className="hover:text-violet-600">Admin</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="font-semibold text-gray-900 dark:text-white mb-3">Stay in the loop</h4>
            <p className="text-sm text-gray-500 dark:text-gray-400 mb-3">Get new listings & deals in your inbox.</p>
            {done ? (
              <p className="flex items-center gap-2 text-sm text-emerald-600"><Check size={16} /> You're subscribed!</p>
            ) : (
              <form onSubmit={submit} className="flex gap-2">
                <div className="relative flex-1">
                  <Mail size={16} className="absolute left-3 top-3 text-gray-400" />
                  <input value={email} onChange={(e) => setEmail(e.target.value)} type="email" required placeholder="Your email"
                    className="w-full rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 pl-9 pr-3 py-2.5 text-sm dark:text-white" />
                </div>
                <button className="rounded-xl bg-gradient-to-r from-violet-600 to-pink-500 px-4 py-2.5 text-sm font-semibold text-white">Join</button>
              </form>
            )}
          </div>
        </div>
        <div className="mt-10 border-t border-gray-200 dark:border-gray-800 pt-6 text-center text-sm text-gray-400">
          &copy; {new Date().getFullYear()} ToyLoop. All rights reserved.
        </div>
      </div>
    </footer>
  );
};

export default Footer;
