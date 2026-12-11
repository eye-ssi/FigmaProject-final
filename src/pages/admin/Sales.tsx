import { useState, useMemo } from 'react';
import { AdminLayout } from '@/components/admin/AdminLayout';
import { useAuth } from '@/context/AuthContext';
import { getEnabledPaymentMethods, getStoreSettings } from '@/lib/storeSettings';
import { getProducts, ManagedProduct } from '@/lib/productService';
import { addWalkInCustomer, getWalkInCustomers } from '@/lib/customerService';
import {
  createWalkInSale,
  getWalkInSales,
  WalkInSale,
  WalkInSaleItem,
} from '@/lib/salesService';

export function Sales() {
  const { user } = useAuth();
  const storeSettings = getStoreSettings();
  const enabledPayments = getEnabledPaymentMethods();

  const [sales, setSales] = useState<WalkInSale[]>(() => getWalkInSales());
  const [products, setProducts] = useState<ManagedProduct[]>(() =>
    getProducts().filter((p) => p.status === 'Active')
  );
  const [walkInCustomers, setWalkInCustomers] = useState(() => getWalkInCustomers());

  // Filters
  const [search, setSearch] = useState('');
  const [dateFilter, setDateFilter] = useState('');
  const [paymentFilter, setPaymentFilter] = useState('All');

  // New walk-in sale form
  const [showForm, setShowForm] = useState(false);
  const [selectedCustomerId, setSelectedCustomerId] = useState(() => walkInCustomers[0]?.id || '');
  const [cartRows, setCartRows] = useState<Array<{ productId: string; variantId: string; qty: number }>>(() => {
    const firstP = products[0];
    const firstV = firstP?.variants[0];
    return firstP && firstV ? [{ productId: firstP.id, variantId: firstV.id, qty: 1 }] : [];
  });
  const [discount, setDiscount] = useState(0);
  const [paymentMethod, setPaymentMethod] = useState<string>(() => enabledPayments[0] || 'Cash');
  const [cashReceived, setCashReceived] = useState<string>('');
  const [notes, setNotes] = useState('');
  const [formError, setFormError] = useState('');

  // Quick Add Walk-in Customer modal
  const [showCustomerModal, setShowCustomerModal] = useState(false);
  const [newCustName, setNewCustName] = useState('');
  const [newCustPhone, setNewCustPhone] = useState('');
  const [newCustEmail, setNewCustEmail] = useState('');
  const [newCustAddress, setNewCustAddress] = useState('');

  // Receipt Modal
  const [receiptSale, setReceiptSale] = useState<WalkInSale | null>(null);

  const filteredSales = useMemo(() => {
    const q = search.toLowerCase();
    return sales.filter((s) => {
      const matchSearch =
        !q ||
        s.id.toLowerCase().includes(q) ||
        s.customerName.toLowerCase().includes(q);
      const matchDate = !dateFilter || s.createdAt.split('T')[0] === dateFilter;
      const matchPay = paymentFilter === 'All' || s.paymentMethod === paymentFilter;
      return matchSearch && matchDate && matchPay;
    });
  }, [sales, search, dateFilter, paymentFilter]);

  const resolvedItems: WalkInSaleItem[] = useMemo(() => {
    return cartRows
      .map((row) => {
        const prod = products.find((p) => p.id === row.productId);
        const variant = prod?.variants.find((v) => v.id === row.variantId);
        if (!prod || !variant) return null;
        return {
          productId: prod.id,
          productName: prod.name,
          variantId: variant.id,
          variantLabel: variant.label,
          sku: variant.sku,
          price: Number(variant.price),
          qty: Number(row.qty),
        };
      })
      .filter((x): x is WalkInSaleItem => x !== null);
  }, [cartRows, products]);

  const subtotal = useMemo(
    () => resolvedItems.reduce((sum, i) => sum + i.price * i.qty, 0),
    [resolvedItems]
  );
  const safeDiscount = Math.max(0, Number(discount) || 0);
  const total = Math.max(0, subtotal - safeDiscount);

  const handleAddRow = () => {
    const firstP = products[0];
    const firstV = firstP?.variants[0];
    if (!firstP || !firstV) return;
    setCartRows([...cartRows, { productId: firstP.id, variantId: firstV.id, qty: 1 }]);
  };

  const handleSaveSale = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    const cust = walkInCustomers.find((c) => c.id === selectedCustomerId);
    const customerId = cust ? cust.id : 'walkin-guest';
    const customerName = cust ? cust.name : 'Walk-in Guest';

    if (resolvedItems.length === 0) {
      setFormError('Add at least one item.');
      return;
    }
    if (safeDiscount > subtotal) {
      setFormError('Discount cannot exceed the subtotal.');
      return;
    }
    const isCash = paymentMethod.trim().toLowerCase() === 'cash';
    const parsedCash = cashReceived.trim() === '' ? total : Number(cashReceived);
    if (isCash && parsedCash < total) {
      setFormError('Cash received cannot be less than the total due.');
      return;
    }

    const res = createWalkInSale({
      customerId,
      customerName,
      items: resolvedItems,
      discount: safeDiscount,
      paymentMethod,
      cashReceived: isCash ? parsedCash : undefined,
      notes,
      recordedBy: user?.name || user?.email || 'Staff',
    });

    if (res.ok === false) {
      setFormError(res.error);
      return;
    }

    setSales(res.sales);
    setProducts(getProducts().filter((p) => p.status === 'Active'));
    setShowForm(false);
    setDiscount(0);
    setCashReceived('');
    setNotes('');
    setReceiptSale(res.sale);
  };

  const handleQuickAddCustomer = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCustName.trim() || !newCustPhone.trim()) return;
    const created = addWalkInCustomer({
      name: newCustName,
      phone: newCustPhone,
      email: newCustEmail,
      address: newCustAddress,
    });
    const updatedList = getWalkInCustomers();
    setWalkInCustomers(updatedList);
    setSelectedCustomerId(created.id);
    setNewCustName('');
    setNewCustPhone('');
    setNewCustEmail('');
    setNewCustAddress('');
    setShowCustomerModal(false);
  };

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h1 className="text-2xl font-serif font-bold text-[#221C1A]">Sales</h1>
            <p className="text-xs text-[#6B5D54] mt-1">
              Record and review walk-in sales.
            </p>
          </div>
          <button
            onClick={() => {
              setFormError('');
              setShowForm((v) => !v);
            }}
            className="px-4 py-2 rounded-xl bg-[#B86544] hover:bg-[#a05537] text-white text-xs font-semibold transition-colors"
          >
            {showForm ? 'Close Form' : '+ New walk-in sale'}
          </button>
        </div>

        {/* New Walk-in Sale Form */}
        {showForm && (
          <form
            onSubmit={handleSaveSale}
            className="bg-white rounded-2xl border border-[#EBE5DF] p-6 space-y-5"
          >
            <h2 className="text-base font-bold text-[#221C1A]">New Walk-in Sale</h2>

            {formError && (
              <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-xs font-medium text-red-700">
                {formError}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-[11px] font-bold uppercase tracking-wider text-stone-400">
                    Walk-in Customer
                  </label>
                  <button
                    type="button"
                    onClick={() => setShowCustomerModal(true)}
                    className="text-xs font-semibold text-[#B86544] hover:underline"
                  >
                    + Add walk-in customer
                  </button>
                </div>
                <select
                  value={selectedCustomerId}
                  onChange={(e) => setSelectedCustomerId(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl border border-[#EBE5DF] text-xs bg-white"
                >
                  <option value="">Walk-in Guest</option>
                  {walkInCustomers.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name} ({c.phone})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-stone-400 mb-1">
                  Payment Method
                </label>
                <select
                  value={paymentMethod}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl border border-[#EBE5DF] text-xs bg-white"
                >
                  {enabledPayments.map((m) => (
                    <option key={m} value={m}>
                      {m}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Items */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <label className="text-[11px] font-bold uppercase tracking-wider text-stone-400">
                  Items
                </label>
                <button
                  type="button"
                  onClick={handleAddRow}
                  className="text-xs font-semibold text-[#B86544] hover:underline"
                >
                  + Add another item
                </button>
              </div>

              {cartRows.map((row, idx) => {
                const prod = products.find((p) => p.id === row.productId) || products[0];
                const variant = prod?.variants.find((v) => v.id === row.variantId);
                return (
                  <div key={idx} className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center">
                    <select
                      value={row.productId}
                      onChange={(e) => {
                        const p = products.find((pr) => pr.id === e.target.value);
                        const next = [...cartRows];
                        next[idx] = {
                          productId: e.target.value,
                          variantId: p?.variants[0]?.id || '',
                          qty: 1,
                        };
                        setCartRows(next);
                      }}
                      className="sm:col-span-5 px-3 py-2 rounded-xl border border-[#EBE5DF] text-xs bg-white"
                    >
                      {products.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.name}
                        </option>
                      ))}
                    </select>
                    <select
                      value={row.variantId}
                      onChange={(e) => {
                        const next = [...cartRows];
                        next[idx].variantId = e.target.value;
                        setCartRows(next);
                      }}
                      className="sm:col-span-4 px-3 py-2 rounded-xl border border-[#EBE5DF] text-xs bg-white"
                    >
                      {(prod?.variants || []).map((v) => (
                        <option key={v.id} value={v.id}>
                          {v.label} — ₱{v.price} (Stock: {v.stock})
                        </option>
                      ))}
                    </select>
                    <input
                      type="number"
                      min={1}
                      max={variant?.stock || 999}
                      value={row.qty}
                      onChange={(e) => {
                        const next = [...cartRows];
                        next[idx].qty = Math.max(1, Number(e.target.value));
                        setCartRows(next);
                      }}
                      className="sm:col-span-2 px-3 py-2 rounded-xl border border-[#EBE5DF] text-xs"
                    />
                    <button
                      type="button"
                      onClick={() => setCartRows(cartRows.filter((_, i) => i !== idx))}
                      className="sm:col-span-1 text-xs text-red-500 hover:underline"
                    >
                      Remove item
                    </button>
                  </div>
                );
              })}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-stone-400 mb-1">
                  Discount (₱)
                </label>
                <input
                  type="number"
                  min={0}
                  max={subtotal}
                  value={discount}
                  onChange={(e) => setDiscount(Math.max(0, Number(e.target.value)))}
                  className="w-full px-3.5 py-2 rounded-xl border border-[#EBE5DF] text-xs"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-stone-400 mb-1">
                  Order Notes
                </label>
                <input
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Optional notes..."
                  className="w-full px-3.5 py-2 rounded-xl border border-[#EBE5DF] text-xs"
                />
              </div>
            </div>

            {paymentMethod.trim().toLowerCase() === 'cash' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-[#FAF7F2] border border-[#EBE5DF] rounded-xl p-4">
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-stone-400 mb-1">
                    Cash Received (₱)
                  </label>
                  <input
                    type="number"
                    min={0}
                    step="0.01"
                    value={cashReceived}
                    onChange={(e) => setCashReceived(e.target.value)}
                    placeholder={total.toFixed(2)}
                    className="w-full px-3.5 py-2 rounded-xl border border-[#EBE5DF] bg-white text-xs"
                  />
                </div>
                <div className="flex flex-col justify-center">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-stone-400">
                    Change Due
                  </span>
                  <span className="text-lg font-extrabold text-emerald-700 mt-0.5">
                    ₱{Math.max(0, (cashReceived.trim() === '' ? total : Number(cashReceived) || 0) - total).toLocaleString('en-PH', { minimumFractionDigits: 2 })}
                  </span>
                </div>
              </div>
            )}

            {/* Live Totals */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-4 border-t border-[#EBE5DF]">
              <div className="flex gap-6 text-xs">
                <div>
                  <span className="text-stone-400">Subtotal: </span>
                  <span className="font-semibold">
                    ₱{subtotal.toLocaleString('en-PH', { minimumFractionDigits: 2 })}
                  </span>
                </div>
                <div>
                  <span className="text-stone-400">Discount: </span>
                  <span className="font-semibold text-red-600">
                    -₱{safeDiscount.toLocaleString('en-PH', { minimumFractionDigits: 2 })}
                  </span>
                </div>
                <div>
                  <span className="text-stone-400">Total: </span>
                  <span className="font-bold text-[#B86544] text-sm">
                    ₱{total.toLocaleString('en-PH', { minimumFractionDigits: 2 })}
                  </span>
                </div>
              </div>

              <button
                type="submit"
                className="px-5 py-2.5 rounded-xl bg-[#B86544] hover:bg-[#a05537] text-white text-xs font-semibold"
              >
                Save Sale
              </button>
            </div>
          </form>
        )}

        {/* Filters */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <input
            type="text"
            placeholder="Search by sale ID or customer..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="px-3.5 py-2 rounded-xl border border-[#EBE5DF] bg-white text-xs"
          />
          <input
            type="date"
            value={dateFilter}
            onChange={(e) => setDateFilter(e.target.value)}
            className="px-3.5 py-2 rounded-xl border border-[#EBE5DF] bg-white text-xs"
          />
          <select
            value={paymentFilter}
            onChange={(e) => setPaymentFilter(e.target.value)}
            className="px-3 py-2 rounded-xl border border-[#EBE5DF] bg-white text-xs"
          >
            <option value="All">All Payment Methods</option>
            {enabledPayments.map((m) => (
              <option key={m} value={m}>
                {m}
              </option>
            ))}
          </select>
        </div>

        {/* Sales Table */}
        <div className="bg-white rounded-2xl border border-[#EBE5DF] overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#EBE5DF] text-[11px] font-bold uppercase tracking-wider text-stone-400">
                <th className="py-3 px-4">Sale ID</th>
                <th className="py-3 px-4">Customer</th>
                <th className="py-3 px-4">Date</th>
                <th className="py-3 px-4">Items</th>
                <th className="py-3 px-4">Payment</th>
                <th className="py-3 px-4">Total</th>
                <th className="py-3 px-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100 text-xs">
              {filteredSales.map((s) => (
                <tr key={s.id} className="hover:bg-[#FAF7F2]/60">
                  <td className="py-3 px-4 font-mono font-bold text-[#221C1A]">{s.id}</td>
                  <td className="py-3 px-4 font-semibold">{s.customerName}</td>
                  <td className="py-3 px-4 text-stone-600">{s.createdAt.split('T')[0]}</td>
                  <td className="py-3 px-4 text-stone-600">
                    {s.items.reduce((sum, i) => sum + i.qty, 0)} items
                  </td>
                  <td className="py-3 px-4">{s.paymentMethod}</td>
                  <td className="py-3 px-4 font-bold">
                    ₱{s.total.toLocaleString('en-PH', { minimumFractionDigits: 2 })}
                  </td>
                  <td className="py-3 px-4 text-right">
                    <button
                      onClick={() => setReceiptSale(s)}
                      className="px-3 py-1 rounded-lg border border-[#EBE5DF] text-xs font-semibold text-[#B86544] hover:bg-[#FAF7F2]"
                    >
                      Receipt
                    </button>
                  </td>
                </tr>
              ))}
              {filteredSales.length === 0 && (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-stone-400">
                    No walk-in sales recorded yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Quick Add Walk-in Customer Modal */}
      {showCustomerModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <form
            onSubmit={handleQuickAddCustomer}
            className="bg-white rounded-2xl border border-[#EBE5DF] p-6 w-full max-w-sm space-y-3"
          >
            <h3 className="text-base font-bold text-[#221C1A]">Add Walk-in Customer</h3>
            <input
              type="text"
              required
              placeholder="Full Name *"
              value={newCustName}
              onChange={(e) => setNewCustName(e.target.value)}
              className="w-full px-3.5 py-2 rounded-xl border border-[#EBE5DF] text-xs"
            />
            <input
              type="text"
              required
              placeholder="Phone Number *"
              value={newCustPhone}
              onChange={(e) => setNewCustPhone(e.target.value)}
              className="w-full px-3.5 py-2 rounded-xl border border-[#EBE5DF] text-xs"
            />
            <input
              type="email"
              placeholder="Email (optional)"
              value={newCustEmail}
              onChange={(e) => setNewCustEmail(e.target.value)}
              className="w-full px-3.5 py-2 rounded-xl border border-[#EBE5DF] text-xs"
            />
            <input
              type="text"
              placeholder="Delivery Address"
              value={newCustAddress}
              onChange={(e) => setNewCustAddress(e.target.value)}
              className="w-full px-3.5 py-2 rounded-xl border border-[#EBE5DF] text-xs"
            />
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowCustomerModal(false)}
                className="px-4 py-2 rounded-xl border border-[#EBE5DF] text-xs font-semibold"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-[#B86544] text-white text-xs font-semibold"
              >
                Save
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Printable Receipt Modal */}
      {receiptSale && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="bg-white rounded-2xl border border-[#EBE5DF] p-6 w-full max-w-sm space-y-4">
            <div className="text-center border-b border-dashed border-stone-300 pb-3">
              <p className="text-sm font-serif font-bold text-[#221C1A]">
                {storeSettings.receipt.receiptHeader}
              </p>
              <p className="text-[11px] text-stone-500 mt-0.5">
                {receiptSale.id} · {receiptSale.createdAt.split('T')[0]}
              </p>
              <p className="text-[11px] text-stone-500">
                Customer: {receiptSale.customerName} · Cashier: {receiptSale.recordedBy}
              </p>
            </div>

            <div className="space-y-1.5 text-xs">
              {receiptSale.items.map((item, idx) => (
                <div key={idx} className="flex justify-between">
                  <span>
                    {item.productName} ({item.variantLabel}) × {item.qty}
                  </span>
                  <span className="font-semibold">
                    ₱{(item.price * item.qty).toLocaleString('en-PH', { minimumFractionDigits: 2 })}
                  </span>
                </div>
              ))}
            </div>

            <div className="border-t border-dashed border-stone-300 pt-3 space-y-1 text-xs">
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span>₱{receiptSale.subtotal.toLocaleString('en-PH', { minimumFractionDigits: 2 })}</span>
              </div>
              <div className="flex justify-between text-red-600">
                <span>Discount</span>
                <span>-₱{receiptSale.discount.toLocaleString('en-PH', { minimumFractionDigits: 2 })}</span>
              </div>
              <div className="flex justify-between font-bold text-sm pt-1">
                <span>Total ({receiptSale.paymentMethod})</span>
                <span>₱{receiptSale.total.toLocaleString('en-PH', { minimumFractionDigits: 2 })}</span>
              </div>
            </div>

            <p className="text-center text-[11px] text-stone-500 border-t border-dashed border-stone-300 pt-3">
              {storeSettings.receipt.receiptFooter}
            </p>

            <div className="flex gap-2 pt-1 print:hidden">
              <button
                type="button"
                onClick={() => window.print()}
                className="flex-1 py-2 rounded-xl border border-[#EBE5DF] text-xs font-semibold hover:bg-[#FAF7F2]"
              >
                Print Receipt
              </button>
              <button
                type="button"
                onClick={() => setReceiptSale(null)}
                className="flex-1 py-2 rounded-xl bg-[#B86544] text-white text-xs font-semibold"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}

export default Sales;
