import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { readStore, writeStore, removeStore } from '../utils/storage';

const DEMO = { id: 'demo-admin', email: 'admin@demo.local', name: 'Admin', role: 'admin' };
export function useAuth() {
  const [user, setUser] = useState(() => readStore('user', DEMO));
  useEffect(() => { if (!supabase) return; supabase.auth.getUser().then(({ data }) => setUser(data.user)); const { data: sub } = supabase.auth.onAuthStateChange((_e, session) => setUser(session?.user || null)); return () => sub.subscription.unsubscribe(); }, []);
  return { user, login: async (email, password) => { if (!supabase) { const u = email.toLowerCase().includes('employee') ? { ...DEMO, id: 'demo-employee', email, role: 'employee', name: 'Employee' } : { ...DEMO, email }; writeStore('user', u); setUser(u); return u; } const { data, error } = await supabase.auth.signInWithPassword({ email, password }); if (error) throw error; setUser(data.user); return data.user; }, logout: async () => { if (supabase) await supabase.auth.signOut(); removeStore('user'); setUser(null); } };
}
