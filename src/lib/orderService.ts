import { mockOrders, Order } from './mockData';
import { getProducts } from './productService';
import { logActivity } from './activityService';
import { deductStockFIFO, restoreBatchesForOrder } from './batchService';

export type OrderStatus = 'Placed' | 'Packed' | 'Shipped' | 'Delivered' | 'Cancelled' | 'Refunded';
export type CanonicalStatus = 'Pending' | 'Processing' | 'Completed' | 'Cancelled' | 'Refunded';

export function toCanonicalStatus(status: string): CanonicalStatus {
  const s = (status || '').toLowerCase();
  if (s === 'placed' || s === 'pending') return 'Pending';
  if (s === 'packed' || s === 'shipped' || s === 'processing') return 'Processing';
  if (s === 'delivered' || s === 'completed') return 'Completed';
  if (s === 'cancelled') return 'Cancelled';
  if (s === 'refunded') return 'Refunded';
  return 'Pending';
}

export interface ManagedOrder {
  id: string;
  customerId: string;
  customerName: string;
  items: Array<{
    productId: string;
    productName: string;
    variant: string;
    qty: number;
    price: number;
  }>;
  subtotal: number;
  total: number;
  status: OrderStatus;
  paymentMethod: string;
  gcashRef: string;
  deliveryAddress: string;
  courier: string;
  trackingNumber: string;
  createdAt: string;
}

const ORDERS_KEY = 'strand_orders';

export function mapLegacyStatus(status: string): OrderStatus {
  const s = (status || '').toLowerCase();
  if (s === 'pending' || s === 'placed') return 'Placed';
  if (s === 'processing' || s === 'packed') return 'Packed';
  if (s === 'shipped') return 'Shipped';
  if (s === 'delivered') return 'Delivered';
  if (s === 'cancelled') return 'Cancelled';
  if (s === 'refunded') return 'Refunded';
  return 'Placed';
}

function normalizeOrder(o: Order | ManagedOrder): ManagedOrder {
  return {
    ...o,
    status: mapLegacyStatus(o.status),
    courier: (o as ManagedOrder).courier || 'J&T Express',
    trackingNumber: (o as ManagedOrder).trackingNumber || '',
  };
}

export function getOnlineOrders(): ManagedOrder[] {
  try {
    const raw = localStorage.getItem(ORDERS_KEY);
    if (!raw) {
      const seeded = mockOrders.map(normalizeOrder);
      localStorage.setItem(ORDERS_KEY, JSON.stringify(seeded));
      return seeded;
    }
    const parsed = JSON.parse(raw) as Array<Order | ManagedOrder>;
    return parsed.map(normalizeOrder);
  } catch {
    return mockOrders.map(normalizeOrder);
  }
}

export function saveOnlineOrders(orders: ManagedOrder[]): void {
  localStorage.setItem(ORDERS_KEY, JSON.stringify(orders));
}

export function createOnlineOrder(order: Omit<ManagedOrder, 'status'>): ManagedOrder[] {
  const products = getProducts();
  for (const item of order.items) {
    const prod = products.find((p) => p.id === item.productId);
    const variant = prod?.variants.find(
      (v) => v.label === item.variant || v.id === item.variant
    );
    if (prod && variant) {
      deductStockFIFO(variant.id, Number(item.qty || 0), order.id, prod.id, variant.sku);
    }
  }

  const existing = getOnlineOrders();
  const newOrder: ManagedOrder = { ...order, status: 'Placed' };
  const updated = [newOrder, ...existing];
  saveOnlineOrders(updated);
  return updated;
}

export function advanceOrderStatus(
  orderId: string,
  payload?: { courier?: string; trackingNumber?: string }
): { ok: true; orders: ManagedOrder[] } | { ok: false; error: string } {
  const orders = getOnlineOrders();
  const target = orders.find((o) => o.id === orderId);
  if (!target) return { ok: false, error: 'Order not found.' };

  let nextStatus: OrderStatus = target.status;
  if (target.status === 'Placed') nextStatus = 'Packed';
  else if (target.status === 'Packed') {
    if (!payload?.trackingNumber?.trim()) {
      return { ok: false, error: 'Tracking number is required when marking an order Shipped.' };
    }
    nextStatus = 'Shipped';
  } else if (target.status === 'Shipped') {
    nextStatus = 'Delivered';
  } else {
    return { ok: false, error: 'Order cannot be advanced further.' };
  }

  const updated = orders.map((o) =>
    o.id === orderId
      ? {
          ...o,
          status: nextStatus,
          courier: payload?.courier || o.courier,
          trackingNumber: payload?.trackingNumber?.trim() || o.trackingNumber,
        }
      : o
  );
  saveOnlineOrders(updated);
  logActivity({
    module: 'Orders',
    action: `Cancelled order ${orderId}`,
    result: 'Success',
  });
  return { ok: true, orders: updated };
}

export function refundOnlineOrder(
  orderId: string
): { ok: true; orders: ManagedOrder[] } | { ok: false; error: string } {
  const orders = getOnlineOrders();
  const target = orders.find((o) => o.id === orderId);
  if (!target) return { ok: false, error: 'Order not found.' };

  if (target.status !== 'Delivered' && target.status !== 'Cancelled') {
    return {
      ok: false,
      error: 'Refund is allowed only from Delivered or Cancelled orders.',
    };
  }

  // Refund by itself does NOT change stock
  const updated = orders.map((o) =>
    o.id === orderId ? { ...o, status: 'Refunded' as const } : o
  );
  saveOnlineOrders(updated);
  logActivity({
    module: 'Orders',
    action: `Refunded order ${orderId}`,
    result: 'Success',
  });
  return { ok: true, orders: updated };
}

export function cancelOnlineOrder(
  orderId: string
): { ok: true; orders: ManagedOrder[] } | { ok: false; error: string } {
  const orders = getOnlineOrders();
  const target = orders.find((o) => o.id === orderId);
  if (!target) return { ok: false, error: 'Order not found.' };

  if (target.status !== 'Placed' && target.status !== 'Packed') {
    return { ok: false, error: 'Only Placed or Packed orders can be cancelled.' };
  }

  // Return stock to original batches
  restoreBatchesForOrder(orderId);

  const updated = orders.map((o) =>
    o.id === orderId ? { ...o, status: 'Cancelled' as const } : o
  );
  saveOnlineOrders(updated);
  logActivity({
    module: 'Orders',
    action: `Cancelled order ${orderId}`,
    result: 'Success',
  });
  return { ok: true, orders: updated };
}

