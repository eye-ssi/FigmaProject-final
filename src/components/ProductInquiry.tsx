import { useState, type FormEvent } from 'react';
import { supabase } from '@/lib/supabase';

export function ProductInquiry({ product }: { product: string }) {
  const [notice, setNotice] = useState('');
  const [busy, setBusy] = useState(false);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const form = event.currentTarget;
    const data = new FormData(form);
    setBusy(true);
    try {
      if (!supabase) throw new Error();
      const { error } = await supabase.from('inquiries').insert({ product, customer: data.get('customer'), message: data.get('message') });
      if (error) throw error;
      form.reset();
      setNotice('Question sent to the store.');
    } catch { setNotice('Could not send your question. Please try again.'); }
    finally { setBusy(false); }
  }
  return <form onSubmit={submit} className="grid gap-3 my-8 max-w-lg">
    <h2 className="font-bold">Ask about {product}</h2>
    <label>Your name<input className="block border rounded p-2 w-full" name="customer" required maxLength={200} /></label>
    <label>Question<textarea className="block border rounded p-2 w-full" name="message" required maxLength={2000} /></label>
    <button disabled={busy} className="rounded bg-stone-800 text-white p-2">{busy ? 'Sending…' : 'Send question'}</button>
    <p role="status">{notice}</p>
  </form>;
}
