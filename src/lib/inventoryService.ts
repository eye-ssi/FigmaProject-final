import { getProducts, saveAllProducts } from './productService';
import { logActivity } from './activityService';
import { createBatchFromReceive } from './batchService';

export type StockStatus = 'Out of Stock' | 'Low Stock' | 'In Stock';

export const INBOUND_COURIERS = ['J&T Express', 'LBC Express', 'Ninja Van'] as const;
export type InboundCourier = (typeof INBOUND_COURIERS)[number];

export interface Supplier {
  id: string;
  name: string;
  contactPerson: string;
  phone: string;
  email: string;
  address: string;
  inboundCourier: InboundCourier;
  linkedBrands: string;
}

export interface StockOrderItem {
  productId: string;
  productName: string;
  variantId: string;
  variantLabel: string;
  sku: string;
  qty: number;
}

export type StockOrderStatus = 'Ordered' | 'Delayed' | 'Received' | 'Cancelled';

export interface StockOrder {
  id: string;
  supplierId: string;
  supplierName: string;
  courier: string;
  dateOrdered: string;
  expectedArrival: string;
  notes: string;
  items: StockOrderItem[];
  status: StockOrderStatus;
}

export interface StockReceivedLog {
  id: string;
  dateReceived: string;
  productName: string;
  size: string;
  sku: string;
  supplierName: string;
  courier: string;
  trackingNumber: string;
  qtyReceived: number;
  referencePoId: string;
}

const SUPPLIERS_KEY = 'strand_suppliers';
const STOCK_ORDERS_KEY = 'strand_stock_orders';
const STOCK_RECEIVED_KEY = 'strand_stock_received';

const DEFAULT_SUPPLIERS: Supplier[] = [
  {
    id: 'sup-1',
    name: 'JACOH Botanicals Supply',
    contactPerson: 'Elena Cruz',
    phone: '09171112233',
    email: 'orders@jacohbotanicals.ph',
    address: 'Makati City, Metro Manila',
    inboundCourier: 'J&T Express',
    linkedBrands: 'Argila Amazonia, Kerafill',
  },
  {
    id: 'sup-2',
    name: 'Pure Essentials PH',
    contactPerson: 'Marco Santos',
    phone: '09182223344',
    email: 'supply@pureessentials.ph',
    address: 'Quezon City, Metro Manila',
    inboundCourier: 'LBC Express',
    linkedBrands: 'American Crew, Brazilian Blowout',
  },
  {
    id: 'sup-3',
    name: 'Manila Hair Tools & Packaging',
    contactPerson: 'Carlo Reyes',
    phone: '09193334455',
    email: 'sales@manilahairtools.ph',
    address: 'Pasig City, Metro Manila',
    inboundCourier: 'Ninja Van',
    linkedBrands: 'BaByliss, Denman, Dyson',
  },
];

export function getStockStatus(stock: number, lowStockThreshold: number): StockStatus {
  if (stock <= 0) return 'Out of Stock';
  if (stock <= lowStockThreshold) return 'Low Stock';
  return 'In Stock';
}

export function getSuppliers(): Supplier[] {
  try {
    const raw = localStorage.getItem(SUPPLIERS_KEY);
    if (!raw) {
      localStorage.setItem(SUPPLIERS_KEY, JSON.stringify(DEFAULT_SUPPLIERS));
      return DEFAULT_SUPPLIERS;
    }
    return JSON.parse(raw) as Supplier[];
  } catch {
    return DEFAULT_SUPPLIERS;
  }
}

export function addSupplier(supplier: Omit<Supplier, 'id'>): Supplier[] {
  const list = getSuppliers();
  const newSup: Supplier = {
    id: `sup-${Date.now()}`,
    ...supplier,
  };
  const updated = [...list, newSup];
  localStorage.setItem(SUPPLIERS_KEY, JSON.stringify(updated));
  return updated;
}

export function updateSupplier(id: string, updates: Omit<Supplier, 'id'>): Supplier[] {
  const list = getSuppliers();
  const updated = list.map((s) => (s.id === id ? { id, ...updates } : s));
  localStorage.setItem(SUPPLIERS_KEY, JSON.stringify(updated));
  return updated;
}

export function getStockOrders(): StockOrder[] {
  try {
    const raw = localStorage.getItem(STOCK_ORDERS_KEY);
    if (!raw) return [];
    return JSON.parse(raw) as StockOrder[];
  } catch {
    return [];
  }
}

export function createStockOrder(order: Omit<StockOrder, 'id' | 'status'>): StockOrder[] {
  const list = getStockOrders();
  const nextNum = String(list.length + 1).padStart(3, '0');
  const year = new Date().getFullYear();
  const newOrder: StockOrder = {
    ...order,
    id: `PO-${year}-${nextNum}`,
    status: 'Ordered',
  };
  const updated = [newOrder, ...list];
  localStorage.setItem(STOCK_ORDERS_KEY, JSON.stringify(updated));
  logActivity({
    module: 'Inventory',
    action: `Created stock order ${newOrder.id} (${newOrder.supplierName})`,
    result: 'Success',
  });
  return updated;
}

export function updateStockOrderStatus(orderId: string, status: StockOrderStatus): StockOrder[] {
  const list = getStockOrders();
  const updated = list.map((o) => (o.id === orderId ? { ...o, status } : o));
  localStorage.setItem(STOCK_ORDERS_KEY, JSON.stringify(updated));
  return updated;
}

export function getStockReceivedLogs(): StockReceivedLog[] {
  try {
    const raw = localStorage.getItem(STOCK_RECEIVED_KEY);
    if (!raw) return [];
    return JSON.parse(raw) as StockReceivedLog[];
  } catch {
    return [];
  }
}

export function addVariantStock(productId: string, variantId: string, qtyToAdd: number): void {
  const products = getProducts();
  const updated = products.map((p) => {
    if (p.id !== productId) return p;
    const updatedVariants = p.variants.map((v) =>
      v.id === variantId ? { ...v, stock: Number(v.stock) + Number(qtyToAdd) } : v
    );
    const totalStock = updatedVariants.reduce((sum, v) => sum + Number(v.stock), 0);
    return {
      ...p,
      variants: updatedVariants,
      stock: totalStock,
    };
  });
  saveAllProducts(updated);
}

export function markStockOrderReceived(
  orderId: string,
  trackingNumber = 'N/A'
): { orders: StockOrder[]; logs: StockReceivedLog[] } {
  const orders = getStockOrders();
  const target = orders.find((o) => o.id === orderId);
  if (!target || target.status === 'Received') {
    return { orders, logs: getStockReceivedLogs() };
  }

  const today = new Date().toISOString().split('T')[0];
  const existingLogs = getStockReceivedLogs();
  const newLogs: StockReceivedLog[] = [];

  const products = getProducts();
  for (const item of target.items) {
    const prod = products.find((p) => p.id === item.productId);
    createBatchFromReceive({
      productId: item.productId,
      variantId: item.variantId,
      sku: item.sku,
      dateReceived: today,
      qty: item.qty,
      unitCost: Number(prod?.costPrice || 0),
      sourceRef: target.id,
    });
    newLogs.push({
      id: `REC-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      dateReceived: today,
      productName: item.productName,
      size: item.variantLabel,
      sku: item.sku,
      supplierName: target.supplierName,
      courier: target.courier,
      trackingNumber: trackingNumber.trim() || 'N/A',
      qtyReceived: item.qty,
      referencePoId: target.id,
    });
  }

  const updatedOrders = orders.map((o) =>
    o.id === orderId ? { ...o, status: 'Received' as const } : o
  );
  const updatedLogs = [...newLogs, ...existingLogs];

  localStorage.setItem(STOCK_ORDERS_KEY, JSON.stringify(updatedOrders));
  localStorage.setItem(STOCK_RECEIVED_KEY, JSON.stringify(updatedLogs));
  logActivity({
    module: 'Inventory',
    action: `Marked stock order ${orderId} received`,
    result: 'Success',
  });

  return { orders: updatedOrders, logs: updatedLogs };
}
