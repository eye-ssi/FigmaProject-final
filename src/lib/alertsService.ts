import { getProducts } from './productService';
import { getSuppliers, getStockStatus } from './inventoryService';
import { getStoreSettings } from './storeSettings';

export interface AlertVariantItem {
  productId: string;
  variantId: string;
  productName: string;
  variantLabel: string;
  sku: string;
  stock: number;
  status: 'Low Stock' | 'Out of Stock';
  supplierId: string;
  supplierName: string;
  supplierPhone: string;
  supplierCourier: string;
}

export interface AlertSummary {
  threshold: number;
  lowStockCount: number;
  outOfStockCount: number;
  totalAlertCount: number;
  items: AlertVariantItem[];
}

export interface BellNotification {
  id: string;
  key: string;
  productName: string;
  variantLabel: string;
  remainingQty: number;
  supplierName: string;
  status: 'Low Stock' | 'Out of Stock';
  createdAt: string;
}

const CROSSINGS_KEY = 'strand_alert_crossings';
const BELL_KEY = 'strand_bell_notifications';

export function getAlertSummary(): AlertSummary {
  const threshold = getStoreSettings().receipt.lowStockThreshold;
  const products = getProducts();
  const suppliers = getSuppliers();
  const items: AlertVariantItem[] = [];
  let lowStockCount = 0;
  let outOfStockCount = 0;

  for (const p of products) {
    const sup = suppliers.find((s) => s.id === p.supplierId);
    for (const v of p.variants) {
      const stock = Number(v.stock || 0);
      const status = getStockStatus(stock, threshold);
      if (status === 'Low Stock' || status === 'Out of Stock') {
        if (status === 'Low Stock') lowStockCount += 1;
        else outOfStockCount += 1;

        items.push({
          productId: p.id,
          variantId: v.id,
          productName: p.name,
          variantLabel: v.label,
          sku: v.sku,
          stock,
          status,
          supplierId: sup?.id || '',
          supplierName: sup?.name || 'Unassigned',
          supplierPhone: sup?.phone || '—',
          supplierCourier: sup?.inboundCourier || 'J&T Express',
        });
      }
    }
  }

  return {
    threshold,
    lowStockCount,
    outOfStockCount,
    totalAlertCount: lowStockCount + outOfStockCount,
    items,
  };
}

export function getBellNotifications(): BellNotification[] {
  const summary = getAlertSummary();
  let prevStates: Record<string, string> = {};
  let storedNotifs: BellNotification[] = [];

  try {
    prevStates = JSON.parse(localStorage.getItem(CROSSINGS_KEY) || '{}');
    storedNotifs = JSON.parse(localStorage.getItem(BELL_KEY) || '[]');
  } catch {
    prevStates = {};
    storedNotifs = [];
  }

  const nextStates: Record<string, string> = {};
  const newNotifs: BellNotification[] = [];

  // Track all variants to detect crossings
  const alertMap = new Map(summary.items.map((i) => [`${i.productId}::${i.variantId}`, i]));
  for (const p of getProducts()) {
    for (const v of p.variants) {
      const key = `${p.id}::${v.id}`;
      const alertItem = alertMap.get(key);
      const currentStatus = alertItem ? alertItem.status : 'In Stock';
      nextStates[key] = currentStatus;

      const prevStatus = prevStates[key] || 'In Stock';
      // Create ONE notification when crossing from In Stock into Low Stock or Out of Stock
      if (prevStatus === 'In Stock' && currentStatus !== 'In Stock' && alertItem) {
        newNotifs.push({
          id: `notif-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          key,
          productName: alertItem.productName,
          variantLabel: alertItem.variantLabel,
          remainingQty: alertItem.stock,
          supplierName: alertItem.supplierName,
          status: alertItem.status,
          createdAt: new Date().toISOString(),
        });
      }
    }
  }

  // Keep only active alerts in the bell list, updating remainingQty/status
  const activeKeys = new Set(alertMap.keys());
  const merged = [...newNotifs, ...storedNotifs]
    .filter((n) => activeKeys.has(n.key))
    .map((n) => {
      const current = alertMap.get(n.key);
      return current
        ? { ...n, remainingQty: current.stock, status: current.status, supplierName: current.supplierName }
        : n;
    });

  // Deduplicate by key
  const seen = new Set<string>();
  const deduped = merged.filter((n) => {
    if (seen.has(n.key)) return false;
    seen.add(n.key);
    return true;
  });

  localStorage.setItem(CROSSINGS_KEY, JSON.stringify(nextStates));
  localStorage.setItem(BELL_KEY, JSON.stringify(deduped));
  return deduped;
}
