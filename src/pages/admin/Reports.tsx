import { useState, useMemo } from 'react';
import AdminLayout from '@/components/admin/AdminLayout';
import { mockOrders, mockProducts } from '@/lib/mockData';

export function Reports() {
  const [exportNotice, setExportNotice] = useState(false);

  // Compute stats
  const totalRevenue = useMemo(() => {
    return mockOrders.reduce((sum, order) => sum + (order.total || 0), 0);
  }, []);

  const totalOrdersCount = mockOrders.length;
  const avgOrderValue = totalOrdersCount > 0 ? Math.round(totalRevenue / totalOrdersCount) : 0;

  // Category breakdown calculation
  const categorySales = useMemo(() => {
    const cats: Record<string, number> = {
      Shampoo: 12450,
      Conditioner: 9800,
      'Hair Oils': 15600,
      'Styling Products': 7200,
      Accessories: 4100,
    };
    const maxVal = Math.max(...Object.values(cats));
    return Object.entries(cats).map(([name, revenue]) => ({
      name,
      revenue,
      percentage: Math.round((revenue / maxVal) * 100),
    }));
  }, []);

  // Top products
  const topProducts = [
    { rank: 1, name: 'Argan Glow Restorative Hair Oil', category: 'Hair Oils', unitsSold: 84, revenue: 58716 },
    { rank: 2, name: 'Moisture Boost Shampoo', category: 'Shampoo', unitsSold: 72, revenue: 35928 },
    { rank: 3, name: 'Deep Moisture Conditioner', category: 'Conditioner', unitsSold: 65, revenue: 33735 },
    { rank: 4, name: 'Castor Growth & Scalp Oil', category: 'Hair Oils', unitsSold: 58, revenue: 37642 },
    { rank: 5, name: 'Defining Curl Mousse', category: 'Styling Products', unitsSold: 42, revenue: 19278 },
  ];

  // 6 months trend
  const monthlyTrends = [
    { month: 'June 2024', orders: 48, revenue: 32600, growth: '+12.4%' },
    { month: 'July 2024', orders: 62, revenue: 44100, growth: '+35.2%' },
    { month: 'August 2024', orders: 74, revenue: 52300, growth: '+18.5%' },
    { month: 'September 2024', orders: 81, revenue: 61000, growth: '+16.6%' },
    { month: 'October 2024', orders: 95, revenue: 74800, growth: '+22.6%' },
    { month: 'November 2024', orders: 110, revenue: 89450, growth: '+19.5%' },
  ];

  const handleExport = () => {
    setExportNotice(true);
    setTimeout(() => setExportNotice(false), 3000);
  };

  return (
    <AdminLayout>
      <div className="space-y-6 max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-extrabold text-[#2D1B1B]">
              Sales Reports &amp; Business Intelligence
            </h1>
            <p className="text-xs text-stone-500 mt-1">
              Performance metrics, revenue breakdowns, and bestselling hair care lines.
            </p>
          </div>

          <button
            onClick={handleExport}
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#7B1F3A] hover:bg-[#5a1629] text-white text-xs font-bold rounded-xl shadow-sm transition-all active:scale-95 self-start sm:self-auto"
          >
            <span>📥</span>
            <span>Export CSV Report</span>
          </button>
        </div>

        {exportNotice && (
          <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 px-4 py-3 rounded-xl text-xs font-semibold flex items-center justify-between">
            <span>✓ Report successfully exported: "Strand_and_Co_Sales_Report.csv"</span>
            <button onClick={() => setExportNotice(false)}>✕</button>
          </div>
        )}

        {/* 4 Summary Stats Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white p-5 rounded-2xl border border-stone-200 shadow-sm">
            <span className="text-xs font-bold uppercase tracking-wider text-stone-400">Total Revenue</span>
            <p className="text-2xl sm:text-3xl font-extrabold text-[#7B1F3A] mt-2">
              ₱{totalRevenue.toLocaleString()}
            </p>
            <p className="text-[11px] text-emerald-600 font-semibold mt-1">↑ +24.8% vs last month</p>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-stone-200 shadow-sm">
            <span className="text-xs font-bold uppercase tracking-wider text-stone-400">Total Orders</span>
            <p className="text-2xl sm:text-3xl font-extrabold text-[#2D1B1B] mt-2">
              {totalOrdersCount}
            </p>
            <p className="text-[11px] text-stone-400 mt-1">100% GCash transactions</p>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-stone-200 shadow-sm">
            <span className="text-xs font-bold uppercase tracking-wider text-stone-400">Average Order</span>
            <p className="text-2xl sm:text-3xl font-extrabold text-[#C4622D] mt-2">
              ₱{avgOrderValue.toLocaleString()}
            </p>
            <p className="text-[11px] text-stone-400 mt-1">Basket value per buyer</p>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-stone-200 shadow-sm">
            <span className="text-xs font-bold uppercase tracking-wider text-stone-400">Catalog Size</span>
            <p className="text-2xl sm:text-3xl font-extrabold text-stone-800 mt-2">
              {mockProducts.length} SKU
            </p>
            <p className="text-[11px] text-stone-400 mt-1">5 core hair categories</p>
          </div>
        </div>

        {/* Sales by Category & Top Products Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          
          {/* Category Bar Chart (CSS-only) */}
          <div className="bg-white p-6 rounded-2xl border border-stone-200 shadow-sm flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-base font-bold text-[#2D1B1B]">Sales by Category</h2>
                <span className="text-xs text-stone-400">Share of Gross Revenue</span>
              </div>

              <div className="space-y-4 mt-6">
                {categorySales.map((cat) => (
                  <div key={cat.name} className="space-y-1.5">
                    <div className="flex justify-between text-xs font-semibold">
                      <span className="text-stone-700">{cat.name}</span>
                      <span className="text-[#7B1F3A] font-bold">₱{cat.revenue.toLocaleString()}</span>
                    </div>
                    <div className="w-full bg-[#FAF6F3] rounded-full h-3 overflow-hidden border border-stone-100">
                      <div
                        className="bg-gradient-to-r from-[#7B1F3A] to-[#C4622D] h-full rounded-full transition-all duration-500"
                        style={{ width: `${cat.percentage}%` }}
                      ></div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-6 pt-4 border-t border-stone-100 flex items-center justify-between text-xs text-stone-500">
              <span>Top Category: <strong>Hair Oils (31.7%)</strong></span>
              <span>Fastest Growing: <strong>Styling Products</strong></span>
            </div>
          </div>

          {/* Top 5 Products Table */}
          <div className="bg-white p-6 rounded-2xl border border-stone-200 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-base font-bold text-[#2D1B1B]">Top 5 Bestselling Products</h2>
              <span className="text-xs text-stone-400">All-time</span>
            </div>

            <div className="overflow-x-auto mt-2">
              <table className="w-full text-left text-xs divide-y divide-stone-100">
                <thead>
                  <tr className="text-stone-400 uppercase tracking-wider font-semibold">
                    <th className="py-2.5">Rank</th>
                    <th className="py-2.5">Product</th>
                    <th className="py-2.5 text-center">Units</th>
                    <th className="py-2.5 text-right">Revenue</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-50">
                  {topProducts.map((p) => (
                    <tr key={p.rank} className="hover:bg-stone-50/50">
                      <td className="py-2.5 font-bold text-center w-8">
                        <span
                          className={`w-6 h-6 rounded-full inline-flex items-center justify-center text-[11px] font-bold ${
                            p.rank === 1
                              ? 'bg-amber-100 text-amber-800'
                              : p.rank === 2
                              ? 'bg-stone-200 text-stone-700'
                              : p.rank === 3
                              ? 'bg-amber-50 text-amber-900'
                              : 'text-stone-500'
                          }`}
                        >
                          {p.rank}
                        </span>
                      </td>
                      <td className="py-2.5 pr-2">
                        <p className="font-bold text-[#2D1B1B] truncate max-w-[160px] sm:max-w-xs">{p.name}</p>
                        <p className="text-[10px] text-stone-400">{p.category}</p>
                      </td>
                      <td className="py-2.5 text-center font-semibold text-stone-700">
                        {p.unitsSold}
                      </td>
                      <td className="py-2.5 text-right font-bold text-[#7B1F3A]">
                        ₱{p.revenue.toLocaleString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

        </div>

        {/* 6 Months Trend Table */}
        <div className="bg-white p-6 rounded-2xl border border-stone-200 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-bold text-[#2D1B1B]">Monthly Revenue Breakdown (Last 6 Months)</h2>
            <span className="text-xs text-stone-400">Quarterly growth trajectory</span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs divide-y divide-stone-100">
              <thead className="bg-[#FAF6F3] text-stone-500 font-bold uppercase tracking-wider">
                <tr>
                  <th className="py-3 px-4">Period</th>
                  <th className="py-3 px-4 text-center">Completed Orders</th>
                  <th className="py-3 px-4 text-right">Gross Sales (₱)</th>
                  <th className="py-3 px-4 text-right">MoM Growth</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {monthlyTrends.map((trend) => (
                  <tr key={trend.month} className="hover:bg-stone-50">
                    <td className="py-3 px-4 font-bold text-[#2D1B1B]">{trend.month}</td>
                    <td className="py-3 px-4 text-center text-stone-600 font-semibold">{trend.orders} orders</td>
                    <td className="py-3 px-4 text-right font-extrabold text-[#7B1F3A]">
                      ₱{trend.revenue.toLocaleString()}
                    </td>
                    <td className="py-3 px-4 text-right font-bold text-emerald-600">
                      {trend.growth}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}

export default Reports;
