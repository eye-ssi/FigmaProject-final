import { supabase } from '@/lib/supabase';
import { StoreAccess, useStoreInbox } from '@/lib/useStoreInbox';
import { useState, useMemo } from 'react';
import AdminLayout from '@/components/admin/AdminLayout';
import { getStoreSettings } from '@/lib/storeSettings';
import {
  advanceOrderStatus,
  cancelOnlineOrder,
  getOnlineOrders,
  ManagedOrder,
  OrderStatus,
  refundOnlineOrder,
} from '@/lib/orderService';

const STATUS_BADGE: Record<OrderStatus, string> = {
  Placed: 'bg-yellow-100 text-yellow-800',
  Packed: 'bg-blue-100 text-blue-700',
  Shipped: 'bg-purple-100 text-purple-700',
  Delivered: 'bg-emerald-100 text-emerald-700',
  Cancelled: 'bg-red-100 text-red-700',
  Refunded: 'bg-stone-200 text-stone-700',
};

export function TransactionManagement() {
  const inbox = useStoreInbox();
  const couriers = getStoreSettings().couriers;
  const [legacy, setLegacy] = useState(false);
  const [busy, setBusy] = useState(false);
  const [localOrders, setOrders] = useState<ManagedOrder[]>(() => localStorage.getItem('strand_orders') ? getOnlineOrders() : []);

  const orders = legacy ? localOrders : inbox.orders;

  // Filters
  const [search, setSearch] = useState('');
  const [dateFilter, setDateFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | OrderStatus>('All');
  const [courierFilter, setCourierFilter] = useState('All');

  // Shipped Modal
  const [shipTarget, setShipTarget] = useState<ManagedOrder | null>(null);
  const [shipCourier, setShipCourier] = useState(() => couriers[0]?.name || 'J&T Express');
  const [shipTracking, setShipTracking] = useState('');
  const [shipError, setShipError] = useState('');
  const [toast, setToast] = useState('');

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3500);
  };

  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    return orders.filter((o) => {
      const matchSearch =
        !q ||
        o.id.toLowerCase().includes(q) ||
        o.customerName.toLowerCase().includes(q);
      const matchDate = !dateFilter || o.createdAt.split('T')[0] === dateFilter;
      const matchStatus = statusFilter === 'All' || o.status === statusFilter;
      const matchCourier = courierFilter === 'All' || o.courier === courierFilter;
      return matchSearch && matchDate && matchStatus && matchCourier;
    });
  }, [orders, search, dateFilter, statusFilter, courierFilter]);

  async function updateLive(order: ManagedOrder, next: string) {
    if (busy) return false;
    setBusy(true);
    const statuses = {Placed:'pending', Packed:'processing', Shipped:'shipped', Delivered:'delivered', Cancelled:'cancelled', Refunded:'refunded'};
    try {
      if (!supabase) throw new Error('Database unavailable.');
      const {error} = await supabase.rpc('portal_change_order', {
        token: sessionStorage.getItem('store_session'), order_id: order.id,
        prior_status: statuses[order.status], next_status: next,
        shipping_courier: shipCourier, tracking: shipTracking,
      });
      if (error) throw new Error(error.message);
      showToast('Order updated.');
      return true;
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Order update failed.';
      showToast(message);
      setShipError(message);
      return false;
    } finally {
      await inbox.refresh();
      setBusy(false);
    }
  }

  const handleAdvance = (order: ManagedOrder) => {
    if (order.status === 'Packed') {
      setShipTarget(order);
      setShipCourier(order.courier || couriers[0]?.name || 'J&T Express');
      setShipTracking(order.trackingNumber || '');
      setShipError('');
      return;
    }

    if (!legacy) { void updateLive(order, order.status === 'Placed' ? 'processing' : 'delivered'); return; }
    const res = advanceOrderStatus(order.id);
    if (res.ok) {
      setOrders(res.orders);
      showToast(`Order ${order.id} updated.`);
    }
  };

  const handleConfirmShip = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!shipTarget) return;
    if (!shipTracking.trim()) {
      setShipError('Tracking number is required when marking an order Shipped.');
      return;
    }
    if (!legacy) {
      if (await updateLive(shipTarget, 'shipped')) setShipTarget(null);
      return;
    }
    const res = advanceOrderStatus(shipTarget.id, {
      courier: shipCourier,
      trackingNumber: shipTracking.trim(),
    });
    if (res.ok === false) {
      setShipError(res.error);
      return;
    }
    setOrders(res.orders);
    showToast(`Order ${shipTarget.id} marked as Shipped.`);
    setShipTarget(null);
  };

  const handleCancel = (order: ManagedOrder) => {
    const orderId = order.id;
    if (!legacy) { if (window.confirm('Cancel this order?')) void updateLive(order, 'cancelled'); return; }
    if (!window.confirm(`Cancel order ${orderId}? Stock will be returned to variants.`)) return;
    const res = cancelOnlineOrder(orderId);
    if (res.ok) {
      setOrders(res.orders);
      showToast(`Order ${orderId} cancelled and stock returned.`);
    }
  };

  const handleRefund = (order: ManagedOrder) => {
    const orderId = order.id;
    if (!legacy) { if (window.confirm('Mark this order as refunded?')) void updateLive(order, 'refunded'); return; }
    if (!window.confirm(`Mark order ${orderId} as Refunded? Stock will not be changed.`)) return;
    const res = refundOnlineOrder(orderId);
    if (res.ok) {
      setOrders(res.orders);
      showToast(`Order ${orderId} marked as Refunded (stock unchanged).`);
    }
  };

  const getNextActionLabel = (status: OrderStatus): string | null => {
    if (status === 'Placed') return 'Mark Packed';
    if (status === 'Packed') return 'Mark Shipped';
    if (status === 'Shipped') return 'Mark Delivered';
    return null;
  };

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-serif font-bold text-[#221C1A]">Orders</h1>
          <p className="text-xs text-[#6B5D54] mt-1">
            Online storefront orders only. Advance orders one step at a time.
          </p>
        </div>

        {toast && (
          <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-medium text-emerald-700">
            {toast}
          </div>
        )}

        {localOrders.length > 0 && <label className="block text-xs font-semibold">Order source
          <select className="ml-2 rounded border p-2" disabled={busy} value={legacy ? 'browser' : 'live'} onChange={e => setLegacy(e.target.value === 'browser')}>
            <option value="live">Live storefront</option><option value="browser">Browser history</option>
          </select>
        </label>}
        {!legacy && <StoreAccess state={inbox.state} />}
        {/* Filters */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <input
            type="text"
            placeholder="Search by order ID or customer..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="px-3.5 py-2 rounded-xl border border-[#EBE5DF] bg-white text-xs focus:outline-none focus:ring-1 focus:ring-[#B86544]"
          />
          <input
            type="date"
            value={dateFilter}
            onChange={(e) => setDateFilter(e.target.value)}
            className="px-3.5 py-2 rounded-xl border border-[#EBE5DF] bg-white text-xs"
          />
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as 'All' | OrderStatus)}
            className="px-3 py-2 rounded-xl border border-[#EBE5DF] bg-white text-xs"
          >
            <option value="All">All Statuses</option>
            <option value="Placed">Placed</option>
            <option value="Packed">Packed</option>
            <option value="Shipped">Shipped</option>
            <option value="Delivered">Delivered</option>
            <option value="Cancelled">Cancelled</option>
            <option value="Refunded">Refunded</option>
          </select>
          <select
            value={courierFilter}
            onChange={(e) => setCourierFilter(e.target.value)}
            className="px-3 py-2 rounded-xl border border-[#EBE5DF] bg-white text-xs"
          >
            <option value="All">All Couriers</option>
            {couriers.map((c) => (
              <option key={c.id} value={c.name}>
                {c.name}
              </option>
            ))}
          </select>
        </div>

        {/* Table */}
        <div className="bg-white rounded-2xl border border-[#EBE5DF] overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#EBE5DF] text-[11px] font-bold uppercase tracking-wider text-stone-400">
                <th className="py-3 px-4">Order ID</th>
                <th className="py-3 px-4">Customer</th>
                <th className="py-3 px-4">Date</th>
                <th className="py-3 px-4">Courier</th>
                <th className="py-3 px-4">Tracking #</th>
                <th className="py-3 px-4">Payment</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4">Total</th>
                <th className="py-3 px-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100 text-xs">
              {filtered.map((o) => {
                const nextLabel = getNextActionLabel(o.status);
                const canCancel = o.status === 'Placed' || o.status === 'Packed';
                return (
                  <tr key={o.id} className="hover:bg-[#FAF7F2]/60">
                    <td className="py-3 px-4 font-mono font-bold text-[#221C1A]"><details><summary className="cursor-pointer" title={o.id}>{o.id.length > 18 ? o.id.slice(0,11)+'…' : o.id}</summary>
                      <div className="min-w-48 py-2 font-sans font-normal space-y-1"><p className="break-all">{o.id}</p>
                        <p>{o.deliveryAddress}</p>{o.items.map((i,n) => <p key={n}>{i.qty} × {i.productName} · {i.variant}</p>)}
                      </div></details></td>
                    <td className="py-3 px-4 font-semibold">{o.customerName}</td>
                    <td className="py-3 px-4 text-stone-600">{o.createdAt.split('T')[0]}</td>
                    <td className="py-3 px-4 text-stone-600">{o.courier}</td>
                    <td className="py-3 px-4 font-mono text-stone-600">{o.trackingNumber || '—'}</td>
                    <td className="py-3 px-4">{o.paymentMethod}</td>
                    <td className="py-3 px-4">
                      <span
                        className={`inline-flex px-2.5 py-0.5 rounded-full text-[11px] font-bold ${STATUS_BADGE[o.status]}`}
                      >
                        {o.status}
                      </span>
                    </td>
                    <td className="py-3 px-4 font-bold">
                      ₱{o.total.toLocaleString('en-PH', { minimumFractionDigits: 2 })}
                    </td>
                    <td className="py-3 px-4 text-right space-x-2 whitespace-nowrap">
                      {nextLabel && (
                        <button
                          disabled={busy}
                          onClick={() => handleAdvance(o)}
                          className="px-3 py-1 rounded-lg bg-[#B86544] text-white text-[11px] font-semibold hover:bg-[#a05537]"
                        >
                          {nextLabel}
                        </button>
                      )}
                      {canCancel && (
                        <button
                          disabled={busy}
                          onClick={() => handleCancel(o)}
                          className="px-2.5 py-1 rounded-lg border border-red-200 text-red-600 text-[11px] font-semibold hover:bg-red-50"
                        >
                          Cancel
                        </button>
                      )}
                      {(o.status === 'Delivered' || o.status === 'Cancelled') && (
                        <button
                          disabled={busy}
                          onClick={() => handleRefund(o)}
                          className="px-2.5 py-1 rounded-lg border border-stone-300 text-stone-700 text-[11px] font-semibold hover:bg-stone-50"
                        >
                          Refund
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={9} className="py-8 text-center text-stone-400">
                    {!legacy && inbox.state ? inbox.state : orders.length ? 'No orders match your filters.' : 'No orders yet.'}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Shipped Modal (requires tracking number) */}
      {shipTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <form
            onSubmit={handleConfirmShip}
            className="bg-white rounded-2xl border border-[#EBE5DF] p-6 w-full max-w-sm space-y-4"
          >
            <h3 className="text-base font-bold text-[#221C1A]">
              Mark {shipTarget.id} as Shipped
            </h3>
            {shipError && (
              <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
                {shipError}
              </div>
            )}
            <div>
              <label className="block text-[11px] font-bold uppercase text-stone-400 mb-1">
                Courier *
              </label>
              <select
                value={shipCourier}
                onChange={(e) => setShipCourier(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl border border-[#EBE5DF] text-xs bg-white"
              >
                {couriers.map((c) => (
                  <option key={c.id} value={c.name}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-[11px] font-bold uppercase text-stone-400 mb-1">
                Tracking Number *
              </label>
              <input
                type="text"
                value={shipTracking}
                onChange={(e) => setShipTracking(e.target.value)}
                placeholder="e.g. JT-123456789"
                className="w-full px-3.5 py-2 rounded-xl border border-[#EBE5DF] text-xs"
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShipTarget(null)}
                className="px-4 py-2 rounded-xl border border-[#EBE5DF] text-xs font-semibold"
              >
                Cancel
              </button>
              <button
                disabled={busy}
                type="submit"
                className="px-4 py-2 rounded-xl bg-[#B86544] text-white text-xs font-semibold"
              >
                Confirm Shipped
              </button>
            </div>
          </form>
        </div>
      )}
    </AdminLayout>
  );
}

export default TransactionManagement;
