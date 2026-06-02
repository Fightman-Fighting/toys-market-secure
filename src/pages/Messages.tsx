import React, { useEffect, useRef, useState } from 'react';
import { Send, MessageCircle } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/contexts/AuthContext';
import Header from '@/components/Header';
import Footer from '@/components/Footer';

const Messages: React.FC = () => {
  const { user } = useAuth();
  const [threads, setThreads] = useState<Record<string, any[]>>({});
  const [active, setActive] = useState<string | null>(null);
  const [text, setText] = useState('');
  const endRef = useRef<HTMLDivElement>(null);

  const load = async () => {
    const { data } = await supabase.from('toyloop_messages').select('*').order('created_at');
    const grouped: Record<string, any[]> = {};
    (data || []).forEach((m) => {
      const key = m.product_name || 'General';
      grouped[key] = grouped[key] || [];
      grouped[key].push(m);
    });
    setThreads(grouped);
    if (!active && Object.keys(grouped).length) setActive(Object.keys(grouped)[0]);
  };

  useEffect(() => { load(); /* eslint-disable-next-line */ }, []);
  useEffect(() => {
    const ch = supabase.channel('toyloop-msgs').on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'toyloop_messages' }, () => load()).subscribe();
    return () => { supabase.removeChannel(ch); };
  // eslint-disable-next-line
  }, [active]);
  useEffect(() => { endRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [threads, active]);

  const send = async () => {
    if (!text.trim() || !active) return;
    const sample = threads[active]?.[0];
    await supabase.from('toyloop_messages').insert({
      product_id: sample?.product_id, product_name: active,
      buyer_email: user?.email || 'guest@toyloop.com', buyer_name: user?.name || 'Guest',
      sender: 'buyer', body: text.trim(),
    });
    setText('');
  };

  const threadKeys = Object.keys(threads);

  return (
    <div className="min-h-screen bg-white dark:bg-gray-950 flex flex-col">
      <Header />
      <div className="mx-auto max-w-5xl w-full px-4 py-8 flex-1">
        <h1 className="text-2xl font-extrabold text-gray-900 dark:text-white mb-6">Messages</h1>
        {threadKeys.length === 0 ? (
          <div className="text-center py-20 text-gray-400 flex flex-col items-center gap-2"><MessageCircle size={36} className="text-gray-300" /> No conversations yet. Ask a seller a question from any toy page.</div>
        ) : (
          <div className="grid md:grid-cols-3 gap-4 rounded-2xl border border-gray-100 dark:border-gray-800 overflow-hidden h-[520px]">
            <div className="border-r border-gray-100 dark:border-gray-800 overflow-y-auto">
              {threadKeys.map((k) => (
                <button key={k} onClick={() => setActive(k)} className={`w-full text-left px-4 py-3 border-b border-gray-50 dark:border-gray-800 ${active === k ? 'bg-violet-50 dark:bg-violet-900/30' : ''}`}>
                  <p className="font-semibold text-sm text-gray-900 dark:text-white truncate">{k}</p>
                  <p className="text-xs text-gray-500 truncate">{threads[k][threads[k].length - 1]?.body}</p>
                </button>
              ))}
            </div>
            <div className="md:col-span-2 flex flex-col">
              <div className="flex-1 overflow-y-auto p-4 space-y-3">
                {active && threads[active]?.map((m) => (
                  <div key={m.id} className={`max-w-[75%] rounded-2xl px-4 py-2.5 text-sm ${m.sender === 'buyer' ? 'ml-auto bg-gradient-to-r from-violet-600 to-pink-500 text-white' : 'bg-gray-100 dark:bg-gray-800 text-gray-800 dark:text-gray-100'}`}>
                    {m.body}
                  </div>
                ))}
                <div ref={endRef} />
              </div>
              <div className="border-t border-gray-100 dark:border-gray-800 p-3 flex gap-2">
                <input value={text} onChange={(e) => setText(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && send()} placeholder="Type a message..."
                  className="flex-1 rounded-full border border-gray-200 dark:border-gray-700 bg-transparent px-4 py-2.5 text-sm dark:text-white" />
                <button onClick={send} className="grid h-11 w-11 place-items-center rounded-full bg-gradient-to-r from-violet-600 to-pink-500 text-white"><Send size={18} /></button>
              </div>
            </div>
          </div>
        )}
      </div>
      <Footer />
    </div>
  );
};

export default Messages;
