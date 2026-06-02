import React, { createContext, useContext, useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';

// Real authentication backed by Supabase Auth: email/password (with email
// verification), Google & Facebook OAuth, password recovery and profile updates.

export interface ToyUser {
  id: string;
  email: string;
  name: string;
  avatar?: string;
  bio?: string;
  isPremium?: boolean;
  isAdmin?: boolean;
}

interface AuthCtx {
  user: ToyUser | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  signup: (name: string, email: string, password: string) => Promise<{ needsVerification: boolean }>;
  socialLogin: (provider: 'google' | 'facebook') => Promise<void>;
  recover: (email: string) => Promise<void>;
  logout: () => Promise<void>;
  updateProfile: (patch: Partial<ToyUser>) => Promise<void>;
}

const Ctx = createContext<AuthCtx | undefined>(undefined);

const mapUser = (u: any): ToyUser | null => {
  if (!u) return null;
  const m = u.user_metadata || {};
  const email = u.email || '';
  return {
    id: u.id,
    email,
    name: m.name || m.full_name || email.split('@')[0],
    avatar: m.avatar_url || m.avatar || `https://api.dicebear.com/7.x/fun-emoji/svg?seed=${encodeURIComponent(email)}`,
    bio: m.bio || 'Toy lover & ToyLoop member',
    isPremium: !!m.isPremium,
    isAdmin: email.toLowerCase() === 'admin@toyloop.com' || !!m.isAdmin,
  };
};

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<ToyUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setUser(mapUser(data.session?.user));
      setLoading(false);
    });
    const { data: sub } = supabase.auth.onAuthStateChange((_e, session) => {
      setUser(mapUser(session?.user));
    });
    return () => sub.subscription.unsubscribe();
  }, []);

  const login = async (email: string, password: string) => {
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) throw new Error(error.message);
  };

  const signup = async (name: string, email: string, password: string) => {
    const { data, error } = await supabase.auth.signUp({
      email, password,
      options: {
        data: { name, avatar_url: `https://api.dicebear.com/7.x/fun-emoji/svg?seed=${encodeURIComponent(email)}` },
        emailRedirectTo: window.location.origin,
      },
    });
    if (error) throw new Error(error.message);
    // If email confirmation is required, there is no active session yet.
    return { needsVerification: !data.session };
  };

  const socialLogin = async (provider: 'google' | 'facebook') => {
    const { error } = await supabase.auth.signInWithOAuth({
      provider,
      options: { redirectTo: window.location.origin },
    });
    if (error) throw new Error(error.message);
  };

  const recover = async (email: string) => {
    const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo: window.location.origin });
    if (error) throw new Error(error.message);
  };

  const logout = async () => { await supabase.auth.signOut(); };

  const updateProfile = async (patch: Partial<ToyUser>) => {
    const { data, error } = await supabase.auth.updateUser({
      data: {
        name: patch.name, bio: patch.bio,
        isPremium: patch.isPremium, avatar_url: patch.avatar,
      },
    });
    if (error) throw new Error(error.message);
    setUser(mapUser(data.user));
  };

  return (
    <Ctx.Provider value={{ user, loading, login, signup, socialLogin, recover, logout, updateProfile }}>
      {children}
    </Ctx.Provider>
  );
};

export const useAuth = () => {
  const c = useContext(Ctx);
  if (!c) throw new Error('useAuth must be used within AuthProvider');
  return c;
};
