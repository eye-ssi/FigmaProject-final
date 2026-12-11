import { mockOrders, Order } from './mockData';
import { getProducts } from './productService';
import { logActivity } from './activityService';
import { deductStockFIFO, restoreBatchesForOrder } from './batchService';

export type OrderStatus = 'Placed' | 'Packed' | 'Shipped' | 'Delivered' | 'Cancelled' | 'Refunded';
export type CanonicalStatus = 'Pending' | 'Processing' | 'Completed' | 'Cancelled' | 'Refunded';
export type PaymentMethodCode = 'gcash' | 'maya' | 'cod' | 'cash';
export type PaymentStatus = 'pending' | 'paid' | 'failed' | 'cancelled' | 'refunded';
export type OrderType = 'online' | 'walk_in';

export function normalizePaymentMethod(method?: string): PaymentMethodCode {
  const m = (method || '').trim().toLowerCase();
  if (m === 'maya' || m === 'paymaya') return 'maya';
  if (m === 'cod' || m === 'cash on delivery') return 'cod';
  if (m === 'cash') return 'cash';
  return 'gcash';
}

export function formatPaymentMethodLabel(method?: string): string {
  const code = normalizePaymentMethod(method);
  if (code === 'gcash') return 'GCash';
  if (code === 'maya') return 'Maya';
  if (code === 'cod') return 'Cash on Delivery';
  return 'Cash';
}

export function toCanonicalStatus(status: string): CanonicalStatus {
  const s = (status || '').toLowerCase();
  if (s === 'placed' || s === 'pending') return 'Pending';
  if (s === 'packed' || s === 'shipped' || s === 'processing') return 'Processing';
  if (s === 'delivered' || s === 'completed') return 'Completed';
  if (s === 'cancelled') return 'Cancelled';
  if (s === 'refunded') return 'Refunded';
  return 'Pending';
}

export interface StatusHistoryEntry {
  status: string;
  timestamp: string;
  actor: string;
  note: string;
}

export interface RefundRecord {
  id: string;
  orderId: string;
  organizationId: string;
  amount: number;
  reason: string;
  status: 'Pending' | 'Approved' | 'Rejected';
  requestedBy: string;
  decidedBy?: string;
  requestedAt: string;
  decidedAt?: string;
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
  paymentStatus: PaymentStatus;
  paymentReference?: string | null;
  amountPaid?: number | null;
  paidAt?: string | null;
  orderType: OrderType;
  gcashRef: string;
  deliveryAddress: string;
  courier: string;
  trackingNumber: string;
  cancelReason?: string;
  statusHistory?: StatusHistoryEntry[];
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
  const status = mapLegacyStatus(o.status);
  const methodCode = normalizePaymentMethod(o.paymentMethod);
  const existingPaymentStatus = (o as ManagedOrder).paymentStatus;
  const inferredPaymentStatus: PaymentStatus =
    existingPaymentStatus ||
    (status === 'Refunded'
      ? 'refunded'
      : status === 'Cancelled'
        ? 'cancelled'
        : methodCode === 'cod' && status !== 'Delivered'
          ? 'pending'
          : o.gcashRef || status === 'Delivered'
            ? 'paid'
            : 'pending');

  return {
    ...o,
    status,
    paymentMethod: methodCode,
    paymentStatus: inferredPaymentStatus,
    paymentReference: (o as ManagedOrder).paymentReference ?? (o.gcashRef || null),
    amountPaid:
      (o as ManagedOrder).amountPaid ??
      (inferredPaymentStatus === 'paid' ? o.total : null),
    paidAt:
      (o as ManagedOrder).paidAt ??
      (inferredPaymentStatus === 'paid' ? o.createdAt : null),
    orderType: (o as ManagedOrder).orderType || 'online',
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

export function createOnlineOrder(
  order: Omit<ManagedOrder, 'status' | 'paymentStatus' | 'orderType'> & {
    paymentStatus?: PaymentStatus;
    orderType?: OrderType;
  }
): ManagedOrder[] {
  const products = getProducts();
  let computedSubtotal = 0;
  const authoritativeItems = order.items.map((item) => {
    const prod = products.find((p) => p.id === item.productId);
    const variant = prod?.variants.find(
      (v) => v.label === item.variant || v.id === item.variant
    );
    const unitPrice = Number(variant?.price ?? prod?.price ?? item.price);
    const qty = Math.max(1, Number(item.qty || 1));
    computedSubtotal += unitPrice * qty;
    if (prod && variant) {
      deductStockFIFO(variant.id, qty, order.id, prod.id, variant.sku);
    }
    return { ...item, qty, price: unitPrice };
  });

  const existing = getOnlineOrders();
  const methodCode = normalizePaymentMethod(order.paymentMethod);
  const newOrder: ManagedOrder = {
    ...order,
    items: authoritativeItems,
    subtotal: computedSubtotal > 0 ? computedSubtotal : order.subtotal,
    total: computedSubtotal > 0 ? computedSubtotal : order.total,
    status: 'Placed',
    paymentMethod: methodCode,
    paymentStatus: order.paymentStatus ?? 'pending',
    paymentReference: order.paymentReference ?? (order.gcashRef || null),
    amountPaid: order.amountPaid ?? null,
    paidAt: order.paidAt ?? null,
    orderType: order.orderType ?? 'online',
  };
  const updated = [newOrder, ...existing];
  saveOnlineOrders(updated);
  return updated;
}

export function getOnlineOrderById(orderId: string): ManagedOrder | undefined {
  return getOnlineOrders().find((o) => o.id === orderId);
}

export function markOrderPaid(
  orderId: string,
  paymentReference: string,
  amountPaid?: number,
  actor = 'System'
): { ok: true; order: ManagedOrder; orders: ManagedOrder[]; duplicate?: boolean } | { ok: false; error: string } {
  const orders = getOnlineOrders();
  const target = orders.find((o) => o.id === orderId);
  if (!target) return { ok: false, error: 'Order not found.' };

  // Idempotency guard: do not process the same paid order twice
  if (target.paymentStatus === 'paid') {
    return { ok: true, order: target, orders, duplicate: true };
  }

  const now = new Date().toISOString();
  const paidOrder: ManagedOrder = {
    ...target,
    paymentStatus: 'paid',
    paymentReference: paymentReference || target.paymentReference || `PAY-${Date.now()}`,
    gcashRef: paymentReference || target.gcashRef,
    amountPaid: amountPaid ?? target.total,
    paidAt: now,
    statusHistory: [
      ...(target.statusHistory || []),
      {
        status: 'Paid',
        timestamp: now,
        actor,
        note: `Payment confirmed (${formatPaymentMethodLabel(target.paymentMethod)}, Ref: ${paymentReference})`,
      },
    ],
  };

  const updated = orders.map((o) => (o.id === orderId ? paidOrder : o));
  saveOnlineOrders(updated);
  logActivity({
    module: 'Orders',
    action: `Payment marked paid for ${orderId} (${formatPaymentMethodLabel(target.paymentMethod)})`,
    result: `Ref: ${paymentReference}`,
    person: actor,
  });
  return { ok: true, order: paidOrder, orders: updated };
}

export function markOrderPaymentFailed(
  orderId: string,
  paymentStatus: 'failed' | 'cancelled' = 'failed',
  actor = 'System'
): { ok: true; order: ManagedOrder; orders: ManagedOrder[] } | { ok: false; error: string } {
  const orders = getOnlineOrders();
  const target = orders.find((o) => o.id === orderId);
  if (!target) return { ok: false, error: 'Order not found.' };
  if (target.paymentStatus === 'paid') {
    return { ok: false, error: 'Paid orders cannot be marked failed.' };
  }

  const now = new Date().toISOString();
  const updatedOrder: ManagedOrder = {
    ...target,
    paymentStatus,
    statusHistory: [
      ...(target.statusHistory || []),
      {
        status: paymentStatus === 'cancelled' ? 'Payment Cancelled' : 'Payment Failed',
        timestamp: now,
        actor,
        note: `Online payment ${paymentStatus}`,
      },
    ],
  };
  const updated = orders.map((o) => (o.id === orderId ? updatedOrder : o));
  saveOnlineOrders(updated);
  return { ok: true, order: updatedOrder, orders: updated };
}

export function switchOrderToCod(
  orderId: string
): { ok: true; order: ManagedOrder; orders: ManagedOrder[] } | { ok: false; error: string } {
  const orders = getOnlineOrders();
  const target = orders.find((o) => o.id === orderId);
  if (!target) return { ok: false, error: 'Order not found.' };
  if (target.paymentStatus === 'paid') {
    return { ok: false, error: 'Order is already paid.' };
  }

  const now = new Date().toISOString();
  const updatedOrder: ManagedOrder = {
    ...target,
    paymentMethod: 'cod',
    paymentStatus: 'pending',
    paymentReference: null,
    statusHistory: [
      ...(target.statusHistory || []),
      {
        status: 'Payment Method Updated',
        timestamp: now,
        actor: 'Customer',
        note: 'Switched payment method to Cash on Delivery',
      },
    ],
  };
  const updated = orders.map((o) => (o.id === orderId ? updatedOrder : o));
  saveOnlineOrders(updated);
  return { ok: true, order: updatedOrder, orders: updated };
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
  orderId: string,
  reason = 'Cancelled by staff/owner',
  actor = 'Staff'
): { ok: true; orders: ManagedOrder[] } | { ok: false; error: string } {
  const orders = getOnlineOrders();
  const target = orders.find((o) => o.id === orderId);
  if (!target) return { ok: false, error: 'Order not found.' };

  if (target.status !== 'Placed' && target.status !== 'Packed') {
    return { ok: false, error: 'Only Placed or Packed orders can be cancelled.' };
  }
  if (!reason.trim()) {
    return { ok: false, error: 'Cancellation reason is required.' };
  }

  // Return stock to original batches
  restoreBatchesForOrder(orderId);

  const historyEntry: StatusHistoryEntry = {
    status: 'Cancelled',
    timestamp: new Date().toISOString(),
    actor,
    note: reason.trim(),
  };

  const updated = orders.map((o) =>
    o.id === orderId
      ? {
          ...o,
          status: 'Cancelled' as const,
          cancelReason: reason.trim(),
          statusHistory: [...(o.statusHistory || []), historyEntry],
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

const REFUNDS_KEY = 'strand_refunds';

export function getRefunds(): RefundRecord[] {
  try {
    const raw = localStorage.getItem(REFUNDS_KEY);
    return raw ? (JSON.parse(raw) as RefundRecord[]) : [];
  } catch {
    return [];
  }
}

export function getApprovedRefundsTotal(): number {
  return getRefunds()
    .filter((r) => r.status === 'Approved')
    .reduce((sum, r) => sum + Number(r.amount || 0), 0);
}

export function requestOnlineRefund(
  orderId: string,
  amount: number,
  reason: string,
  requestedBy: string
): { ok: true; refunds: RefundRecord[]; orders: ManagedOrder[] } | { ok: false; error: string } {
  const orders = getOnlineOrders();
  const target = orders.find((o) => o.id === orderId);
  if (!target) return { ok: false, error: 'Order not found.' };
  if (target.status !== 'Delivered' && target.status !== 'Cancelled') {
    return { ok: false, error: 'Refund is allowed only from Delivered or Cancelled orders.' };
  }
  if (!reason.trim()) return { ok: false, error: 'Refund reason is required.' };
  if (amount <= 0 || amount > target.total) {
    return { ok: false, error: 'Refund amount must be between ₱1 and the order total.' };
  }

  const refunds = getRefunds();
  const hasActive = refunds.some(
    (r) => r.orderId === orderId && (r.status === 'Pending' || r.status === 'Approved')
  );
  if (hasActive) {
    return { ok: false, error: 'This order already has an active refund.' };
  }

  const newRefund: RefundRecord = {
    id: `ref-${Date.now()}`,
    orderId,
    organizationId: 'jacoh-strand',
    amount: Number(amount),
    reason: reason.trim(),
    status: 'Pending',
    requestedBy,
    requestedAt: new Date().toISOString(),
  };

  const updatedRefunds = [newRefund, ...refunds];
  localStorage.setItem(REFUNDS_KEY, JSON.stringify(updatedRefunds));

  const historyEntry: StatusHistoryEntry = {
    status: 'Refund Requested',
    timestamp: new Date().toISOString(),
    actor: requestedBy,
    note: `${reason.trim()} (₱${amount.toFixed(2)})`,
  };
  const updatedOrders = orders.map((o) =>
    o.id === orderId ? { ...o, statusHistory: [...(o.statusHistory || []), historyEntry] } : o
  );
  saveOnlineOrders(updatedOrders);
  return { ok: true, refunds: updatedRefunds, orders: updatedOrders };
}

export function decideOnlineRefund(
  refundId: string,
  decision: 'Approved' | 'Rejected',
  decidedByRole: string,
  decidedByName: string
): { ok: true; refunds: RefundRecord[]; orders: ManagedOrder[] } | { ok: false; error: string } {
  if (decidedByRole !== 'owner') {
    return { ok: false, error: 'Only the Owner can approve or reject refunds.' };
  }

  const refunds = getRefunds();
  const targetRef = refunds.find((r) => r.id === refundId);
  if (!targetRef || targetRef.status !== 'Pending') {
    return { ok: false, error: 'Pending refund request not found.' };
  }

  const nowIso = new Date().toISOString();
  const updatedRefunds = refunds.map((r) =>
    r.id === refundId
      ? { ...r, status: decision, decidedBy: decidedByName, decidedAt: nowIso }
      : r
  );
  localStorage.setItem(REFUNDS_KEY, JSON.stringify(updatedRefunds));

  const orders = getOnlineOrders();
  const historyEntry: StatusHistoryEntry = {
    status: decision === 'Approved' ? 'Refunded' : 'Refund Rejected',
    timestamp: nowIso,
    actor: decidedByName,
    note:
      decision === 'Approved'
        ? `Refund approved: ₱${targetRef.amount.toFixed(2)}`
        : `Refund rejected: ${targetRef.reason}`,
  };

  const updatedOrders = orders.map((o) =>
    o.id === targetRef.orderId
      ? {
          ...o,
          status: decision === 'Approved' ? ('Refunded' as const) : o.status,
          statusHistory: [...(o.statusHistory || []), historyEntry],
        }
      : o
  );
  saveOnlineOrders(updatedOrders);

  logActivity({
    module: 'Orders',
    action: `${decision} refund for ${targetRef.orderId} (₱${targetRef.amount.toFixed(2)})`,
    result: 'Success',
    person: decidedByName,
  });

  return { ok: true, refunds: updatedRefunds, orders: updatedOrders };
}

