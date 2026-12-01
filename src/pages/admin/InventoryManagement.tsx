import { useState, useMemo } from 'react';
import AdminLayout from '@/components/admin/AdminLayout';
import { mockProducts, mockInventory, InventoryItem, Product } from '@/lib/mockData';

export function InventoryManagement() {
  // Join inventory items with product info
  const initialData = useMemo(() => {
    return mockProducts.map((p) => {
      const inv = mockInventory.find((i) => i.productId === p.id);
      return {
        productId: p.id,
        name: p.name,
        sku: p.sku,
        category: p.category,
        currentStock: p.stock,
        reorderLevel: inv?.reorderLevel ?? 15,
        lastRestocked: inv?.lastRestocked ?? '2024-11-15',
        status: (p.stock < 5 ? 'critical' : p.stock < 15 ? 'low' : 'ok') as
          | 'ok'
          | 'low'
          | 'critical',
      };
    });
  }, []);

  const [items, setItems] = useState(initialData);
  const [statusFilter, setStatusFilter] = useState<'all' | 'ok' | 'low' | 'critical'>('all');
  const [search, setSearch] = useState('');

  // Modal State
  const [restockTarget, setRestockTarget] = useState<(typeof initialData)[0] | null>(null);
  const [restockQty, setRestockQty] = useState(25);
  const [toastMessage, setToastMessage] = useState('');

  const filteredItems = useMemo(() => {
    return items.filter((item) => {
      const matchesStatus = statusFilter === 'all' || item.status === statusFilter;
      const matchesSearch =
        item.name.toLowerCase().includes(search.toLowerCase()) ||
        item.sku.toLowerCase().includes(search.toLowerCase()) ||
        item.category.toLowerCase().includes(search.toLowerCase());
      return matchesStatus && matchesSearch;
    });
  }, [items, statusFilter, search]);

  const handleRestockSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!restockTarget) return;

    setItems((prev) =>
      prev.map((item) => {
        if (item.productId === restockTarget.productId) {
          const newStock = item.currentStock + Number(restockQty);
          const newStatus: 'ok' | 'low' | 'critical' =
            newStock < 5 ? 'critical' : newStock < 15 ? 'low' : 'ok';
          return {
            ...item,
            currentStock: newStock,
            lastRestocked: new Date().toISOString().split('T')[0],
            status: newStatus,
          };
        }
        return item;
      })
    );

    setToastMessage(`Restocked +${restockQty} units for ${restockTarget.name}`);
    setTimeout(() => setToastMessage(''), 3000);
    setRestockTarget(null);
    setRestockQty(25);
  };

  // Stats
  const okCount = items.filter((i) => i.status === 'ok').length;
  const lowCount = items.filter((i) => i.status === 'low').length;
  const criticalCount = items.filter((i) => i.status === 'critical').length;

  return (
    <AdminLayout>
      <div className="space-y-6 max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-extrabold text-[#2D1B1B]">
              Inventory &amp; Stock Management
            </h1>
            <p className="text-xs text-stone-500 mt-1">
              Monitor warehouse supplies, reorder thresholds, and replenish product batches.
            </p>
          </div>
        </div>

        {/* Toast Alert */}
        {toastMessage && (
          <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 px-4 py-3 rounded-xl text-sm font-semibold flex items-center justify-between">
            <span>✓ {toastMessage}</span>
            <button onClick={() => setToastMessage('')} className="text-xs text-emerald-600">✕</button>
          </div>
        )}

        {/* Stats Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-white p-5 rounded-2xl border border-stone-200 shadow-sm flex items-center justify-between">
            <div>
              <p className="text-xs text-stone-400 font-bold uppercase tracking-wider">Adequate Stock</p>
              <p className="text-2xl font-extrabold text-emerald-600 mt-1">{okCount}</p>
              <p className="text-[11px] text-stone-400">Stock &ge; 15 units</p>
            </div>
            <span className="text-3xl">📦</span>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-stone-200 shadow-sm flex items-center justify-between">
            <div>
              <p className="text-xs text-stone-400 font-bold uppercase tracking-wider">Low Stock Warning</p>
              <p className="text-2xl font-extrabold text-amber-500 mt-1">{lowCount}</p>
              <p className="text-[11px] text-stone-400">5 to 14 units left</p>
            </div>
            <span className="text-3xl">⚠️</span>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-stone-200 shadow-sm flex items-center justify-between">
            <div>
              <p className="text-xs text-stone-400 font-bold uppercase tracking-wider">Critical Stock</p>
              <p className="text-2xl font-extrabold text-red-600 mt-1">{criticalCount}</p>
              <p className="text-[11px] text-stone-400">Under 5 units (Urgent)</p>
            </div>
            <span className="text-3xl">🚨</span>
          </div>
        </div>

        {/* Filter & Search Bar */}
        <div className="bg-white p-4 rounded-2xl border border-stone-200 shadow-sm flex flex-col sm:flex-row gap-3 items-center justify-between">
          <div className="relative w-full sm:w-80">
            <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-stone-400">
              🔍
            </span>
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by product name or SKU..."
              className="w-full pl-9 pr-4 py-2 border border-stone-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-[#7B1F3A]"
            />
          </div>

          <div className="flex gap-2 w-full sm:w-auto overflow-x-auto">
            {(['all', 'ok', 'low', 'critical'] as const).map((filter) => (
              <button
                key={filter}
                onClick={() => setStatusFilter(filter)}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold capitalize whitespace-nowrap transition-colors ${
                  statusFilter === filter
                    ? 'bg-[#7B1F3A] text-white'
                    : 'bg-stone-50 text-stone-600 hover:bg-stone-100 border border-stone-200'
                }`}
              >
                {filter === 'all' ? 'All Inventory' : filter}
              </button>
            ))}
          </div>
        </div>

        {/* Inventory Table */}
        <div className="bg-white rounded-2xl border border-stone-200 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs divide-y divide-stone-200">
              <thead className="bg-[#FAF6F3] text-stone-500 font-bold uppercase tracking-wider">
                <tr>
                  <th className="py-3 px-4">Product Name</th>
                  <th className="py-3 px-4">SKU</th>
                  <th className="py-3 px-4">Category</th>
                  <th className="py-3 px-4 text-center">Current Stock</th>
                  <th className="py-3 px-4 text-center">Reorder Threshold</th>
                  <th className="py-3 px-4">Last Restocked</th>
                  <th className="py-3 px-4 text-center">Status</th>
                  <th className="py-3 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {filteredItems.map((item) => (
                  <tr key={item.productId} className="hover:bg-stone-50/60 transition-colors">
                    <td className="py-3.5 px-4 font-bold text-[#2D1B1B] max-w-xs truncate">
                      {item.name}
                    </td>
                    <td className="py-3.5 px-4 font-mono text-stone-500 font-medium">
                      {item.sku}
                    </td>
                    <td className="py-3.5 px-4 text-stone-600">
                      <span className="px-2 py-0.5 bg-[#F5EDE8] text-[#7B1F3A] rounded-md font-medium text-[11px]">
                        {item.category}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-center font-extrabold text-sm text-[#2D1B1B]">
                      {item.currentStock}
                    </td>
                    <td className="py-3.5 px-4 text-center text-stone-400">
                      {item.reorderLevel} units
                    </td>
                    <td className="py-3.5 px-4 text-stone-500 font-mono text-[11px]">
                      {item.lastRestocked}
                    </td>
                    <td className="py-3.5 px-4 text-center">
                      {item.status === 'ok' ? (
                        <span className="inline-flex px-2 py-0.5 text-[11px] font-bold rounded-full bg-emerald-100 text-emerald-800">
                          Healthy
                        </span>
                      ) : item.status === 'low' ? (
                        <span className="inline-flex px-2 py-0.5 text-[11px] font-bold rounded-full bg-amber-100 text-amber-800">
                          Low Stock
                        </span>
                      ) : (
                        <span className="inline-flex px-2 py-0.5 text-[11px] font-bold rounded-full bg-red-100 text-red-800 animate-pulse">
                          Critical
                        </span>
                      )}
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <button
                        onClick={() => setRestockTarget(item)}
                        className="px-3 py-1.5 bg-[#7B1F3A] hover:bg-[#5a1629] text-white rounded-lg font-semibold text-xs shadow-sm transition-all active:scale-95"
                      >
                        + Restock
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Restock Modal */}
        {restockTarget && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-fade-in">
            <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-stone-200">
              <div className="flex items-center justify-between pb-3 border-b border-stone-100">
                <h3 className="text-base font-bold text-[#2D1B1B]">
                  Restock Inventory
                </h3>
                <button
                  onClick={() => setRestockTarget(null)}
                  className="text-stone-400 hover:text-stone-600 text-sm font-bold"
                >
                  ✕
                </button>
              </div>

              <div className="mt-4 p-3 bg-[#FAF6F3] rounded-xl border border-stone-200 text-xs space-y-1">
                <p>
                  <strong>Product:</strong> {restockTarget.name}
                </p>
                <p>
                  <strong>SKU:</strong> <span className="font-mono">{restockTarget.sku}</span>
                </p>
                <p>
                  <strong>Current Available Stock:</strong>{' '}
                  <span className="font-bold text-[#7B1F3A]">
                    {restockTarget.currentStock} units
                  </span>
                </p>
              </div>

              <form onSubmit={handleRestockSubmit} className="mt-4 space-y-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-stone-500 mb-1">
                    Add Units to Stock
                  </label>
                  <input
                    type="number"
                    min="1"
                    required
                    value={restockQty}
                    onChange={(e) => setRestockQty(Math.max(1, Number(e.target.value)))}
                    className="w-full px-4 py-2.5 rounded-xl border border-stone-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#7B1F3A]"
                  />
                  <p className="text-[11px] text-stone-400 mt-1">
                    New Stock will be: <strong>{restockTarget.currentStock + Number(restockQty)} units</strong>
                  </p>
                </div>

                <div className="flex items-center justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setRestockTarget(null)}
                    className="px-4 py-2 border border-stone-300 rounded-xl text-xs font-semibold text-stone-600 hover:bg-stone-50"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-6 py-2 bg-[#7B1F3A] hover:bg-[#5a1629] text-white rounded-xl text-xs font-bold shadow-sm"
                  >
                    Confirm Restock
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </AdminLayout>
  );
}

export default InventoryManagement;
