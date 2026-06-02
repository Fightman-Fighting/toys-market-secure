import React, { useState } from 'react';
import { X, Mail, Lock, User, Loader2 } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { subscribeCrm } from '@/lib/toy';

type Mode = 'login' | 'signup' | 'recover';

const AuthModal: React.FC<{ open: boolean; onClose: () => void }> = ({ open, onClose }) => {
  const { login, signup, socialLogin, recover } = useAuth();
  const [mode, setMode] = useState<Mode>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');

  if (!open) return null;

  const handle = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true); setMsg(''); setErr('');
    try {
      if (mode === 'login') { await login(email, password); onClose(); }
      else if (mode === 'signup') {
        const { needsVerification } = await signup(name, email, password);
        subscribeCrm(email, name, 'signup', ['member']);
        if (needsVerification) setMsg('Check your inbox to verify your email, then log in.');
        else onClose();
      } else {
        await recover(email);
        setMsg('If an account exists, a reset link has been sent to your email.');
      }
    } catch (e: any) { setErr(e.message || 'Something went wrong'); }
    finally { setLoading(false); }
  };

  const social = async (p: 'google' | 'facebook') => {
    setErr('');
    try { await socialLogin(p); } catch (e: any) { setErr(e.message || 'OAuth not configured'); }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 animate-in fade-in">
      <div className="w-full max-w-md rounded-3xl bg-white dark:bg-gray-900 shadow-2xl p-7 relative animate-in zoom-in-95">
        <button onClick={onClose} className="absolute right-4 top-4 text-gray-400 hover:text-gray-700 dark:hover:text-white"><X size={22} /></button>
        <div className="text-center mb-6">
          <div className="mx-auto mb-3 h-12 w-12 rounded-2xl bg-gradient-to-br from-violet-500 to-pink-500 grid place-items-center text-white font-extrabold text-xl">T</div>
          <h2 className="text-2xl font-extrabold text-gray-900 dark:text-white">
            {mode === 'login' ? 'Welcome back' : mode === 'signup' ? 'Join ToyLoop' : 'Reset password'}
          </h2>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
            {mode === 'recover' ? "We'll email you a recovery link" : 'Give toys a second adventure'}
          </p>
        </div>

        {mode !== 'recover' && (
          <div className="grid grid-cols-2 gap-3 mb-5">
            <button onClick={() => social('google')} className="flex items-center justify-center gap-2 rounded-xl border border-gray-200 dark:border-gray-700 py-2.5 text-sm font-medium hover:bg-gray-50 dark:hover:bg-gray-800 transition dark:text-white">
              <span className="text-[#EA4335] font-bold">G</span> Google
            </button>
            <button onClick={() => social('facebook')} className="flex items-center justify-center gap-2 rounded-xl border border-gray-200 dark:border-gray-700 py-2.5 text-sm font-medium hover:bg-gray-50 dark:hover:bg-gray-800 transition dark:text-white">
              <span className="text-[#1877F2] font-bold">f</span> Facebook
            </button>
          </div>
        )}

        <form onSubmit={handle} className="space-y-3">
          {mode === 'signup' && (
            <div className="relative">
              <User size={18} className="absolute left-3 top-3.5 text-gray-400" />
              <input required value={name} onChange={(e) => setName(e.target.value)} placeholder="Full name"
                className="w-full rounded-xl border border-gray-200 dark:border-gray-700 bg-transparent pl-10 pr-3 py-3 text-sm dark:text-white" />
            </div>
          )}
          <div className="relative">
            <Mail size={18} className="absolute left-3 top-3.5 text-gray-400" />
            <input required type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email"
              className="w-full rounded-xl border border-gray-200 dark:border-gray-700 bg-transparent pl-10 pr-3 py-3 text-sm dark:text-white" />
          </div>
          {mode !== 'recover' && (
            <div className="relative">
              <Lock size={18} className="absolute left-3 top-3.5 text-gray-400" />
              <input required type="password" minLength={6} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Password (min 6 chars)"
                className="w-full rounded-xl border border-gray-200 dark:border-gray-700 bg-transparent pl-10 pr-3 py-3 text-sm dark:text-white" />
            </div>
          )}
          {msg && <p className="text-sm text-emerald-600">{msg}</p>}
          {err && <p className="text-sm text-red-500">{err}</p>}
          <button disabled={loading} className="w-full rounded-xl bg-gradient-to-r from-violet-600 to-pink-500 py-3 text-white font-semibold hover:opacity-95 transition flex items-center justify-center gap-2 disabled:opacity-60">
            {loading && <Loader2 size={18} className="animate-spin" />}
            {mode === 'login' ? 'Log in' : mode === 'signup' ? 'Create account' : 'Send reset link'}
          </button>
        </form>

        <div className="mt-5 text-center text-sm text-gray-500 dark:text-gray-400 space-y-1">
          {mode === 'login' && (
            <>
              <button onClick={() => { setMode('recover'); setErr(''); setMsg(''); }} className="text-violet-600 hover:underline">Forgot password?</button>
              <p>No account? <button onClick={() => { setMode('signup'); setErr(''); setMsg(''); }} className="text-violet-600 font-medium hover:underline">Sign up</button></p>
            </>
          )}
          {mode === 'signup' && <p>Have an account? <button onClick={() => { setMode('login'); setErr(''); setMsg(''); }} className="text-violet-600 font-medium hover:underline">Log in</button></p>}
          {mode === 'recover' && <p><button onClick={() => { setMode('login'); setErr(''); setMsg(''); }} className="text-violet-600 font-medium hover:underline">Back to login</button></p>}
        </div>
      </div>
    </div>
  );
};

export default AuthModal;
