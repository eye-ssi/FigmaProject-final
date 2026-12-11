import { useCallback, useEffect, useRef, useState } from 'react';
import { supabase } from './supabase';
import { ManagedOrder, mapLegacyStatus } from './orderService';
import type { CustomerInquiry } from './feedbackService';

export function useStoreInbox() {
  const [orders, setOrders] = useState<ManagedOrder[]>([]);
  const [inquiries, setInquiries] = useState<CustomerInquiry[]>([]);
  const [state, setState] = useState('Loading store records…');
  const version = useRef(0);
  const refresh = useCallback(async () => {
    const request = ++version.current;
    try {
      if (!supabase) throw new Error('Store database is not configured.');
      const token = sessionStorage.getItem('store_session');
      if (!token) throw new Error('Sign in again with your store account to view live customer records.');
      const client = supabase;
      async function read(table: string) {
        const rows = [];
        for (let start = 0; ; start += 500) {
          const {data,error} = await client.rpc('portal_' + table, {token}).order('id').range(start,start+499);
          if (error) throw new Error(error.code === '28000' ? 'Your session expired. Sign in again.' : 'Could not load store records.');
          rows.push(...data);
          if (data.length < 500) return rows;
        }
      }
      const [sales, questions] = await Promise.all([read('orders'), read('inquiries')]);
      if (request !== version.current) return;
      setOrders(sales.map(r => ({id:r.id, customerId:r.customer_id, customerName:r.customer_name, items:r.items,
        subtotal:Number(r.subtotal), total:Number(r.total), status:mapLegacyStatus(r.status), paymentMethod:r.payment_method,
        gcashRef:r.gcash_ref, deliveryAddress:r.delivery_address, courier:r.courier || '', trackingNumber:r.tracking_number || '', createdAt:r.created_at})).sort((a,b)=>b.createdAt.localeCompare(a.createdAt)));
      setInquiries((questions as CustomerInquiry[]).sort((a,b)=>b.date.localeCompare(a.date)));
      setState('');
    } catch (err) {
      if (request !== version.current) return;
      setOrders([]); setInquiries([]);
      setState(err instanceof Error ? err.message : 'Store database unavailable.');
    }
  }, []);
  useEffect(() => {
    void refresh();
    const timer = window.setInterval(refresh, 30000);
    window.addEventListener('focus',refresh);
    return () => { version.current++; clearInterval(timer); window.removeEventListener('focus',refresh); };
  }, [refresh]);
  return {orders,inquiries,state,refresh};
}

export function StoreAccess({state}: {state:string}) {
  if (!state) return null;
  return <div className="rounded border bg-white p-4" role="status">{state}
    {state.toLowerCase().includes('sign in') && <a className="underline ml-2" href="/admin-login">Sign in</a>}
  </div>;
}
