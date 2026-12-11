import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import AdminLayout from '@/components/admin/AdminLayout';
import { useAuth } from '@/context/AuthContext';
import { fetchCustomers, fetchOrders, fetchProducts } from '@/lib/db';
import type { Customer, Order, Product } from '@/lib/mockData';

type DateRange = '30d' | '90d' | '12m' | 'all';
type Dimension = 'month' | 'category' | 'status' | 'payment';
type Measure = 'revenue' | 'orders' | 'units';

const statusStyles: Record<string, string> = {
  pending: 'bg-yellow-100 text-yellow-700',
  processing: 'bg-blue-100 text-blue-700',
  shipped: 'bg-purple-100 text-purple-700',
  delivered: 'bg-green-100 text-green-700',
  cancelled: 'bg-red-100 text-red-700',
};

const formatPeso = (amount: number) =>
  `₱${amount.toLocaleString('en-PH', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

const formatDate = (value?: string) => {
  if (!value) return '—';
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? '—' : date.toLocaleDateString('en-PH', { year: 'numeric', month: 'short', day: 'numeric' });
};

const getGreeting = () => {
  const hour = new Date().getHours();
  return hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';
};

function StatCard({ label, value, detail, icon, featured = false }: {
  label: string; value: string; detail: string; icon: string; featured?: boolean;
}) {
  return (
    <div className={`rounded-2xl p-5 border shadow-sm ${featured ? 'bg-gradient-to-br from-[#7B1F3A] to-[#5a1629] border-[#7B1F3A] text-white' : 'bg-white border-stone-200 text-stone-800'}`}>
      <div className="flex items-center justify-between">
        <p className={`text-xs font-bold uppercase tracking-wider ${featured ? 'text-white/75' : 'text-stone-400'}`}>{label}</p>
        <span className="text-xl" aria-hidden="true">{icon}</span>
      </div>
      <p className="text-2xl sm:text-3xl font-extrabold mt-3 break-words">{value}</p>
      <p className={`text-xs mt-1 ${featured ? 'text-white/75' : 'text-stone-400'}`}>{detail}</p>
    </div>
  );
}

function getOrderDate(order: Order) {
  const value = order.createdAt || (order as Order & { date?: string }).date;
  const date = value ? new Date(value) : null;
  return date && !Number.isNaN(date.getTime()) ? date : null;
}

export default function Dashboard() {
  const { user } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [dateRange, setDateRange] = useState<DateRange>('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [dimension, setDimension] = useState<Dimension>('month');
  const [measure, setMeasure] = useState<Measure>('revenue');

  useEffect(() => {
    let active = true;
    Promise.all([fetchOrders(), fetchProducts(), fetchCustomers()])
      .then(([orderRows, productRows, customerRows]) => {
        if (!active) return;
        setOrders(orderRows);
        setProducts(productRows);
        setCustomers(customerRows);
      })
      .catch((error: unknown) => {
        if (active) setLoadError(error instanceof Error ? error.message : 'Unable to load dashboard data.');
      })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  const productById = useMemo(() => new Map(products.map((product) => [product.id, product])), [products]);
  const categories = useMemo(() => Array.from(new Set(products.map((product) => product.category))).sort(), [products]);

  const filteredOrders = useMemo(() => {
    const now = new Date();
    const cutoff = new Date(now);
    if (dateRange === '30d') cutoff.setDate(now.getDate() - 30);
    if (dateRange === '90d') cutoff.setDate(now.getDate() - 90);
    if (dateRange === '12m') cutoff.setFullYear(now.getFullYear() - 1);

    return orders.filter((order) => {
      const date = getOrderDate(order);
      const inRange = dateRange === 'all' || (date !== null && date >= cutoff && date <= now);
      const inStatus = statusFilter === 'all' || order.status === statusFilter;
      const inCategory = categoryFilter === 'all' || order.items.some((item) => {
        const category = productById.get(item.productId)?.category ?? 'Uncategorized';
        return category === categoryFilter;
      });
      return inRange && inStatus && inCategory;
    });
  }, [orders, dateRange, statusFilter, categoryFilter, productById]);

  const analytics = useMemo(() => {
    const activeOrders = filteredOrders.filter((order) => order.status !== 'cancelled');
    const revenue = activeOrders.reduce((sum, order) => sum + Number(order.total || 0), 0);
    const units = activeOrders.reduce((sum, order) => sum + order.items.reduce((itemSum, item) => itemSum + Number(item.qty || 0), 0), 0);
    const average = activeOrders.length ? revenue / activeOrders.length : 0;

    const groups = new Map<string, { label: string; revenue: number; orders: number; units: number }>();
    const add = (label: string, order: Order, amount: number, quantity: number) => {
      const current = groups.get(label) ?? { label, revenue: 0, orders: 0, units: 0 };
      current.revenue += amount;
      current.orders += 1;
      current.units += quantity;
      groups.set(label, current);
    };

    filteredOrders.forEach((order) => {
      if (order.status === 'cancelled') {
        if (dimension === 'status') add(order.status, order, 0, 0);
        return;
      }
      const orderUnits = order.items.reduce((sum, item) => sum + Number(item.qty || 0), 0);
      if (dimension === 'month') {
        const date = getOrderDate(order);
        const label = date ? date.toLocaleDateString('en-PH', { month: 'short', year: 'numeric' }) : 'Unknown date';
        add(label, order, Number(order.total || 0), orderUnits);
      } else if (dimension === 'status') {
        add(order.status || 'unknown', order, Number(order.total || 0), orderUnits);
      } else if (dimension === 'payment') {
        add(order.paymentMethod || 'Unknown', order, Number(order.total || 0), orderUnits);
      } else {
        const itemGroups = new Map<string, { revenue: number; units: number }>();
        order.items.forEach((item) => {
          const category = productById.get(item.productId)?.category ?? 'Uncategorized';
          if (categoryFilter !== 'all' && category !== categoryFilter) return;
          const current = itemGroups.get(category) ?? { revenue: 0, units: 0 };
          current.revenue += Number(item.price || 0) * Number(item.qty || 0);
          current.units += Number(item.qty || 0);
          itemGroups.set(category, current);
        });
        itemGroups.forEach((value, label) => add(label, order, value.revenue, value.units));
      }
    });

    const rows = Array.from(groups.values()).sort((a, b) => {
      if (dimension === 'month') return new Date(a.label).getTime() - new Date(b.label).getTime();
      const left = measure === 'revenue' ? a.revenue : measure === 'orders' ? a.orders : a.units;
      const right = measure === 'revenue' ? b.revenue : measure === 'orders' ? b.orders : b.units;
      return right - left;
    });
    const maxValue = Math.max(1, ...rows.map((row) => measure === 'revenue' ? row.revenue : measure === 'orders' ? row.orders : row.units));
    const topProducts = new Map<string, { name: string; category: string; units: number; revenue: number }>();
    activeOrders.forEach((order) => order.items.forEach((item) => {
      const product = productById.get(item.productId);
      const category = product?.category ?? 'Uncategorized';
      if (categoryFilter !== 'all' && category !== categoryFilter) return;
      const name = item.productName || product?.name || 'Unknown product';
      const current = topProducts.get(name) ?? { name, category, units: 0, revenue: 0 };
      current.units += Number(item.qty || 0);
      current.revenue += Number(item.price || 0) * Number(item.qty || 0);
      topProducts.set(name, current);
    }));
    return {
      revenue, units, average, activeOrders: activeOrders.length,
      rows: rows.map((row) => ({
        ...row,
        value: measure === 'revenue' ? row.revenue : measure === 'orders' ? row.orders : row.units,
        percentage: Math.max(3, ((measure === 'revenue' ? row.revenue : measure === 'orders' ? row.orders : row.units) / maxValue) * 100),
      })),
      topProducts: Array.from(topProducts.values()).sort((a, b) => b.revenue - a.revenue).slice(0, 5),
    };
  }, [filteredOrders, dimension, measure, productById, categoryFilter]);

  const recentOrders = useMemo(() => [...filteredOrders]
    .sort((a, b) => (getOrderDate(b)?.getTime() ?? 0) - (getOrderDate(a)?.getTime() ?? 0))
    .slice(0, 5), [filteredOrders]);

  const lowStockProducts = useMemo(() => products.filter((product) => product.stock < 15).sort((a, b) => a.stock - b.stock).slice(0, 6), [products]);

  const exportCsv = () => {
    const rows = [
      ['Group', 'Revenue (PHP)', 'Orders', 'Units sold'],
      ...analytics.rows.map((row) => [row.label, row.revenue.toFixed(2), String(row.orders), String(row.units)]),
    ];
    const csv = rows.map((row) => row.map((value) => `"${String(value).replace(/"/g, '""')}"`).join(',')).join('\n');
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8;' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = 'strand-and-co-admin-olap.csv';
    link.click();
    URL.revokeObjectURL(url);
  };

  const measureLabel = measure === 'revenue' ? 'Revenue' : measure === 'orders' ? 'Orders' : 'Units sold';
  const measureValue = (value: number) => measure === 'revenue' ? formatPeso(value) : value.toLocaleString('en-PH');

  return (
    <AdminLayout>
      <div className="max-w-7xl mx-auto space-y-7">
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#B86544]">Business intelligence</p>
            <h1 className="text-2xl font-extrabold text-[#2D1B1B] mt-1">Admin Dashboard</h1>
            <p className="text-sm text-stone-500 mt-1">{getGreeting()}, {user?.name ?? 'Admin'}! Explore your store performance.</p>
          </div>
          <button onClick={exportCsv} disabled={analytics.rows.length === 0} className="px-4 py-2.5 rounded-xl bg-[#7B1F3A] text-white text-xs font-bold hover:bg-[#5a1629] disabled:opacity-40">
            ↓ Export analytics CSV
          </button>
        </div>

        {loadError && <div className="rounded-xl bg-amber-50 border border-amber-200 text-amber-800 px-4 py-3 text-sm">{loadError}</div>}
        {loading && <div className="rounded-xl bg-white border border-stone-200 px-4 py-3 text-sm text-stone-500">Loading live store data…</div>}

        <section className="grid grid-cols-2 xl:grid-cols-4 gap-4">
          <StatCard label="Net sales" value={formatPeso(analytics.revenue)} detail="Excludes cancelled orders" icon="₱" featured />
          <StatCard label="Valid orders" value={analytics.activeOrders.toLocaleString('en-PH')} detail={`${filteredOrders.length} matching orders including cancelled`} icon="🧾" />
          <StatCard label="Average order value" value={formatPeso(analytics.average)} detail="Net sales ÷ valid orders" icon="🛍️" />
          <StatCard label="Units sold" value={analytics.units.toLocaleString('en-PH')} detail={`${customers.length} customers in customer records`} icon="📦" />
        </section>

        <section className="bg-white rounded-2xl border border-stone-200 shadow-sm p-5 sm:p-6 space-y-5">
          <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-[#2D1B1B]">OLAP Explorer</h2>
              <p className="text-xs text-stone-500 mt-1">Slice and dice orders by period, category, status, or payment method.</p>
            </div>
            <button onClick={() => { setDateRange('all'); setStatusFilter('all'); setCategoryFilter('all'); setDimension('month'); setMeasure('revenue'); }} className="text-xs font-bold text-[#7B1F3A] hover:underline self-start">Reset analysis</button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3">
            <label className="text-xs font-semibold text-stone-600">Date range
              <select value={dateRange} onChange={(event) => setDateRange(event.target.value as DateRange)} className="mt-1.5 w-full rounded-lg border border-stone-200 bg-white px-3 py-2.5 text-sm text-stone-800">
                <option value="30d">Last 30 days</option><option value="90d">Last 90 days</option><option value="12m">Last 12 months</option><option value="all">All time</option>
              </select>
            </label>
            <label className="text-xs font-semibold text-stone-600">Order status
              <select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)} className="mt-1.5 w-full rounded-lg border border-stone-200 bg-white px-3 py-2.5 text-sm text-stone-800">
                <option value="all">All statuses</option><option value="pending">Pending</option><option value="processing">Processing</option><option value="shipped">Shipped</option><option value="delivered">Delivered</option><option value="cancelled">Cancelled</option>
              </select>
            </label>
            <label className="text-xs font-semibold text-stone-600">Product category
              <select value={categoryFilter} onChange={(event) => setCategoryFilter(event.target.value)} className="mt-1.5 w-full rounded-lg border border-stone-200 bg-white px-3 py-2.5 text-sm text-stone-800">
                <option value="all">All categories</option>{categories.map((category) => <option key={category} value={category}>{category}</option>)}
              </select>
            </label>
            <label className="text-xs font-semibold text-stone-600">Group results by
              <select value={dimension} onChange={(event) => setDimension(event.target.value as Dimension)} className="mt-1.5 w-full rounded-lg border border-stone-200 bg-white px-3 py-2.5 text-sm text-stone-800">
                <option value="month">Month</option><option value="category">Product category</option><option value="status">Order status</option><option value="payment">Payment method</option>
              </select>
            </label>
          </div>
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-t border-stone-100 pt-4">
            <p className="text-xs text-stone-500">Measure: <strong className="text-stone-700">{measureLabel}</strong></p>
            <div className="inline-flex rounded-lg bg-stone-100 p-1 self-start">
              {(['revenue', 'orders', 'units'] as Measure[]).map((option) => <button key={option} onClick={() => setMeasure(option)} className={`px-3 py-2 rounded-md text-xs font-semibold capitalize ${measure === option ? 'bg-white text-[#7B1F3A] shadow-sm' : 'text-stone-500 hover:text-stone-800'}`}>{option === 'units' ? 'Units sold' : option}</button>)}
            </div>
          </div>

          {analytics.rows.length === 0 ? <p className="py-12 text-center text-sm text-stone-400">No sales data matches the selected filters.</p> : (
            <div className="space-y-4">
              {analytics.rows.map((row) => (
                <div key={row.label} className="space-y-1.5">
                  <div className="flex items-center justify-between gap-3 text-xs">
                    <span className="font-semibold text-stone-700 capitalize">{row.label}</span>
                    <span className="font-bold text-[#7B1F3A] tabular-nums">{measureValue(row.value)}</span>
                  </div>
                  <div className="h-3 bg-[#FAF6F3] rounded-full overflow-hidden">
                    <div className="h-full rounded-full bg-gradient-to-r from-[#7B1F3A] to-[#C4622D] transition-all" style={{ width: `${row.percentage}%` }} />
                  </div>
                  <p className="text-[11px] text-stone-400">{row.orders} order contribution{row.orders === 1 ? '' : 's'} · {row.units} unit{row.units === 1 ? '' : 's'} · {formatPeso(row.revenue)}</p>
                </div>
              ))}
            </div>
          )}
          <p className="text-[11px] text-stone-400 border-t border-stone-100 pt-3">Net sales and product analytics exclude cancelled orders. Category revenue is calculated from each order line (unit price × quantity).</p>
        </section>

        <section className="grid grid-cols-1 xl:grid-cols-2 gap-5">
          <div className="bg-white rounded-2xl border border-stone-200 shadow-sm p-5">
            <div className="flex items-center justify-between mb-4"><h2 className="font-bold text-[#2D1B1B]">Top-selling products</h2><span className="text-[11px] text-stone-400">By units sold</span></div>
            {analytics.topProducts.length === 0 ? <p className="text-sm text-stone-400 py-6">No product sales in this selection.</p> : <div className="divide-y divide-stone-100">
              {analytics.topProducts.map((product, index) => <div key={product.name} className="flex items-center gap-3 py-3">
                <span className="w-7 h-7 rounded-full bg-[#F5EDE8] text-[#7B1F3A] flex items-center justify-center text-xs font-bold">{index + 1}</span>
                <div className="min-w-0 flex-1"><p className="text-sm font-semibold text-stone-800 truncate">{product.name}</p><p className="text-[11px] text-stone-400">{product.category} · {product.units} units</p></div>
                <span className="text-sm font-bold text-[#7B1F3A]">{formatPeso(product.revenue)}</span>
              </div>)}
            </div>}
          </div>
          <div className="bg-white rounded-2xl border border-stone-200 shadow-sm p-5">
            <div className="flex items-center justify-between mb-4"><h2 className="font-bold text-[#2D1B1B]">Recent orders</h2><Link to="/admin/transactions" className="text-xs font-bold text-[#7B1F3A] hover:underline">View all →</Link></div>
            <div className="overflow-x-auto"><table className="w-full text-xs text-left">
              <thead><tr className="text-stone-400 border-b border-stone-100"><th className="pb-2 pr-3">Order</th><th className="pb-2 pr-3">Customer</th><th className="pb-2 pr-3">Total</th><th className="pb-2">Status</th></tr></thead>
              <tbody className="divide-y divide-stone-50">{recentOrders.map((order) => <tr key={order.id}><td className="py-3 pr-3 font-mono text-stone-500">#{String(order.id).slice(0, 8)}</td><td className="py-3 pr-3 text-stone-700">{order.customerName || '—'}</td><td className="py-3 pr-3 font-semibold text-stone-800">{formatPeso(Number(order.total || 0))}</td><td className="py-3"><span className={`px-2 py-1 rounded-full capitalize ${statusStyles[order.status] ?? 'bg-stone-100 text-stone-600'}`}>{order.status}</span></td></tr>)}</tbody>
            </table></div>
            {recentOrders.length === 0 && <p className="text-sm text-stone-400 py-6 text-center">No orders found.</p>}
          </div>
        </section>

        <section className="bg-white rounded-2xl border border-stone-200 shadow-sm p-5">
          <div className="flex items-center justify-between mb-4"><h2 className="font-bold text-[#2D1B1B]">Low-stock alerts</h2><Link to="/admin/inventory" className="text-xs font-bold text-[#7B1F3A] hover:underline">Manage inventory →</Link></div>
          {lowStockProducts.length === 0 ? <p className="text-sm text-stone-400">No products currently below 15 units.</p> : <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3">
            {lowStockProducts.map((product) => <div key={product.id} className="rounded-xl border border-red-100 bg-red-50 px-4 py-3 flex items-center justify-between gap-3"><div className="min-w-0"><p className="text-sm font-semibold text-stone-800 truncate">{product.name}</p><p className="text-[11px] text-red-600">{product.stock} units remaining</p></div><span className="text-xs font-bold text-red-700">Low</span></div>)}
          </div>}
        </section>
      </div>
    </AdminLayout>
  );
}

export { Dashboard };
