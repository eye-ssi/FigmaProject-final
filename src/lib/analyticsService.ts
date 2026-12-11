import { getProducts } from './productService';
import { getOnlineOrders } from './orderService';
import { getWalkInSales } from './salesService';

export type BreakdownType =
  | 'Date'
  | 'Product'
  | 'Category'
  | 'Payment method'
  | 'Channel'
  | 'Courier'
  | 'Size/Package';

export interface BreakdownRow {
  group: string;
  unitsSold: number;
  revenue: number;
  grossProfit: number;
}

export interface StaffPerformanceRow {
  staff: string;
  salesCount: number;
  revenue: number;
}

export interface SalesAnalyticsResult {
  revenue: number;
  grossProfit: number;
  completedOrders: number;
  unitsSold: number;
  breakdown: BreakdownRow[];
  topProducts: Array<{ name: string; units: number; revenue: number }>;
  staffPerformance: StaffPerformanceRow[];
}

export function computeSalesAnalytics(
  fromDate: string,
  toDate: string,
  breakdownBy: BreakdownType
): SalesAnalyticsResult {
  const products = getProducts();
  const onlineOrders = getOnlineOrders().filter((o) => {
    if (o.status !== 'Delivered') return false;
    const d = o.createdAt.split('T')[0];
    if (fromDate && d < fromDate) return false;
    if (toDate && d > toDate) return false;
    return true;
  });

  const walkInSales = getWalkInSales().filter((s) => {
    const d = s.createdAt.split('T')[0];
    if (fromDate && d < fromDate) return false;
    if (toDate && d > toDate) return false;
    return true;
  });

  let revenue = 0;
  let totalCost = 0;
  let unitsSold = 0;

  const groupMap: Record<string, BreakdownRow> = {};
  const productMap: Record<string, { name: string; units: number; revenue: number }> = {};
  const staffMap: Record<string, StaffPerformanceRow> = {};

  const addToGroup = (group: string, qty: number, itemRev: number, itemProfit: number) => {
    if (!groupMap[group]) {
      groupMap[group] = { group, unitsSold: 0, revenue: 0, grossProfit: 0 };
    }
    groupMap[group].unitsSold += qty;
    groupMap[group].revenue += itemRev;
    groupMap[group].grossProfit += itemProfit;
  };

  for (const o of onlineOrders) {
    revenue += Number(o.total || 0);
    const dateKey = o.createdAt.split('T')[0];
    for (const item of o.items) {
      const prod = products.find((p) => p.id === item.productId);
      const unitCost = prod?.costPrice ?? 0;
      const qty = Number(item.qty || 0);
      const itemRev = Number(item.price || 0) * qty;
      const itemProfit = (Number(item.price || 0) - unitCost) * qty;

      totalCost += unitCost * qty;
      unitsSold += qty;

      let groupKey = dateKey;
      if (breakdownBy === 'Product') groupKey = item.productName;
      else if (breakdownBy === 'Category') groupKey = prod?.category || 'Other';
      else if (breakdownBy === 'Payment method') groupKey = o.paymentMethod || 'GCash';
      else if (breakdownBy === 'Channel') groupKey = 'Online';
      else if (breakdownBy === 'Courier') groupKey = o.courier || 'Unassigned';
      else if (breakdownBy === 'Size/Package') groupKey = item.variant || 'Standard';

      addToGroup(groupKey, qty, itemRev, itemProfit);

      if (!productMap[item.productId]) {
        productMap[item.productId] = { name: item.productName, units: 0, revenue: 0 };
      }
      productMap[item.productId].units += qty;
      productMap[item.productId].revenue += itemRev;
    }
  }

  for (const s of walkInSales) {
    revenue += Number(s.total || 0);
    const dateKey = s.createdAt.split('T')[0];

    const staffName = s.recordedBy || 'Staff';
    if (!staffMap[staffName]) {
      staffMap[staffName] = { staff: staffName, salesCount: 0, revenue: 0 };
    }
    staffMap[staffName].salesCount += 1;
    staffMap[staffName].revenue += Number(s.total || 0);

    for (const item of s.items) {
      const prod = products.find((p) => p.id === item.productId);
      const unitCost = prod?.costPrice ?? 0;
      const qty = Number(item.qty || 0);
      const itemRev = Number(item.price || 0) * qty;
      const itemProfit = (Number(item.price || 0) - unitCost) * qty;

      totalCost += unitCost * qty;
      unitsSold += qty;

      let groupKey = dateKey;
      if (breakdownBy === 'Product') groupKey = item.productName;
      else if (breakdownBy === 'Category') groupKey = prod?.category || 'Other';
      else if (breakdownBy === 'Payment method') groupKey = s.paymentMethod || 'Cash';
      else if (breakdownBy === 'Channel') groupKey = 'Walk-in';
      else if (breakdownBy === 'Courier') groupKey = 'Walk-in (In-store)';
      else if (breakdownBy === 'Size/Package') groupKey = item.variantLabel || 'Standard';

      addToGroup(groupKey, qty, itemRev, itemProfit);

      if (!productMap[item.productId]) {
        productMap[item.productId] = { name: item.productName, units: 0, revenue: 0 };
      }
      productMap[item.productId].units += qty;
      productMap[item.productId].revenue += itemRev;
    }
  }

  const breakdown = Object.values(groupMap).sort((a, b) =>
    breakdownBy === 'Date' ? a.group.localeCompare(b.group) : b.revenue - a.revenue
  );

  const topProducts = Object.values(productMap)
    .sort((a, b) => b.revenue - a.revenue)
    .slice(0, 5);

  const staffPerformance = Object.values(staffMap).sort((a, b) => b.revenue - a.revenue);

  return {
    revenue,
    grossProfit: revenue - totalCost,
    completedOrders: onlineOrders.length + walkInSales.length,
    unitsSold,
    breakdown,
    topProducts,
    staffPerformance,
  };
}

export function downloadCsv(filename: string, headers: string[], rows: Array<Array<string | number>>): void {
  const escape = (val: string | number) => `"${String(val).replace(/"/g, '""')}"`;
  const csv = [headers.map(escape).join(','), ...rows.map((r) => r.map(escape).join(','))].join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
