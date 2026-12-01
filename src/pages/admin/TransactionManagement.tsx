import { useState, useMemo } from "react";
import AdminLayout from "@/components/admin/AdminLayout";
import { mockOrders } from "@/lib/mockData";

type OrderStatus = "pending" | "processing" | "shipped" | "delivered" | "cancelled";

interface OrderItem {
  product: string;
  variant?: string;
  qty: number;
  price: number;
}

interface Order {
  id: string;
  customer: string;
  date: string;
  items: OrderItem[];
  total: number;
  paymentMethod: string;
  status: OrderStatus;
  address?: string;
  city?: string;
  postal?: string;
  gcashRef?: string;
}

const STATUS_STYLES: Record<OrderStatus, string> = {
  pending: "bg-yellow-100 text-yellow-800",
  processing: "bg-blue-100 text-blue-800",
  shipped: "bg-purple-100 text-purple-800",
  delivered: "bg-green-100 text-green-800",
  cancelled: "bg-red-100 text-red-800",
};

const STATUS_OPTIONS: OrderStatus[] = ["pending", "processing", "shipped", "delivered", "cancelled"];

const ITEMS_PER_PAGE = 10;

function StatusBadge({ status }: { status: OrderStatus }) {
  return (
    <span
      className={`inline-block px-2.5 py-1 rounded-full text-xs font-semibold capitalize ${STATUS_STYLES[status]}`}
    >
      {status}
    </span>
  );
}

export default function TransactionManagement() {
  const [orders, setOrders] = useState<Order[]>(() =>
    (mockOrders as any[]).map((o) => ({
      id: o.id,
      customer: o.customerName || o.customer || 'Customer',
      date: o.createdAt || o.date || '2024-11-20',
      items: (o.items || []).map((it: any) => ({
        product: it.productName || it.product || 'Product',
        variant: it.variant,
        qty: it.qty,
        price: it.price,
      })),
      total: o.total ?? 0,
      paymentMethod: o.paymentMethod || 'GCash',
      status: o.status || 'pending',
      address: o.deliveryAddress || o.address || 'Metro Manila',
      city: o.city || 'Metro Manila',
      postal: o.postal || '1000',
      gcashRef: o.gcashRef || '1002984512091',
    }))
  );
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [modalStatus, setModalStatus] = useState<OrderStatus>("pending");

  const filtered = useMemo(() => {
    return orders.filter((o) => {
      const matchStatus = statusFilter === "all" || o.status === statusFilter;
      const q = search.toLowerCase();
      const matchSearch =
        !q ||
        o.id.toLowerCase().includes(q) ||
        o.customer.toLowerCase().includes(q);
      return matchStatus && matchSearch;
    });
  }, [orders, statusFilter, search]);

  const totalPages = Math.ceil(filtered.length / ITEMS_PER_PAGE);
  const paginated = filtered.slice((page - 1) * ITEMS_PER_PAGE, page * ITEMS_PER_PAGE);

  function openModal(order: Order) {
    setSelectedOrder(order);
    setModalStatus(order.status);
  }

  function closeModal() {
    setSelectedOrder(null);
  }

  function handleStatusUpdate() {
    if (!selectedOrder) return;
    setOrders((prev) =>
      prev.map((o) =>
        o.id === selectedOrder.id ? { ...o, status: modalStatus } : o
      )
    );
    setSelectedOrder((prev) => (prev ? { ...prev, status: modalStatus } : null));
  }

  function handleFilterChange(val: string) {
    setStatusFilter(val);
    setPage(1);
  }

  function handleSearch(val: string) {
    setSearch(val);
    setPage(1);
  }

  return (
    <AdminLayout>
      <div className="p-6 space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-2xl font-bold text-[#7B1F3A]">Transaction Management</h1>
          <p className="text-sm text-gray-500 mt-1">View and manage all customer orders</p>
        </div>

        {/* Filters */}
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="flex gap-2 flex-wrap">
            {["all", ...STATUS_OPTIONS].map((s) => (
              <button
                key={s}
                onClick={() => handleFilterChange(s)}
                className={`px-4 py-2 rounded-lg text-sm font-medium capitalize transition-colors ${
                  statusFilter === s
                    ? "bg-[#7B1F3A] text-white"
                    : "bg-white border border-gray-200 text-gray-600 hover:border-[#7B1F3A] hover:text-[#7B1F3A]"
                }`}
              >
                {s === "all" ? "All" : s}
              </button>
            ))}
          </div>
          <div className="sm:ml-auto">
            <input
              type="text"
              placeholder="Search by Order ID or Customer..."
              value={search}
              onChange={(e) => handleSearch(e.target.value)}
              className="w-full sm:w-72 px-4 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#7B1F3A]/30 focus:border-[#7B1F3A]"
            />
          </div>
        </div>

        {/* Table */}
        <div className="bg-white rounded-xl shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-[#F5EDE8] text-[#7B1F3A]">
                  <th className="px-4 py-3 text-left font-semibold">Order ID</th>
                  <th className="px-4 py-3 text-left font-semibold">Customer</th>
                  <th className="px-4 py-3 text-left font-semibold">Date</th>
                  <th className="px-4 py-3 text-center font-semibold">Items</th>
                  <th className="px-4 py-3 text-right font-semibold">Total (₱)</th>
                  <th className="px-4 py-3 text-left font-semibold">Payment</th>
                  <th className="px-4 py-3 text-center font-semibold">Status</th>
                  <th className="px-4 py-3 text-center font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {paginated.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="py-12 text-center text-gray-400">
                      No orders found.
                    </td>
                  </tr>
                ) : (
                  paginated.map((order) => (
                    <tr key={order.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-4 py-3 font-mono text-xs text-gray-700 font-medium">
                        #{order.id}
                      </td>
                      <td className="px-4 py-3 text-gray-800">{order.customer}</td>
                      <td className="px-4 py-3 text-gray-500">
                        {new Date(order.date).toLocaleDateString("en-PH", {
                          year: "numeric",
                          month: "short",
                          day: "numeric",
                        })}
                      </td>
                      <td className="px-4 py-3 text-center text-gray-700">
                        {order.items?.reduce((sum, i) => sum + i.qty, 0) ?? 0}
                      </td>
                      <td className="px-4 py-3 text-right font-semibold text-gray-800">
                        ₱{order.total?.toLocaleString("en-PH", { minimumFractionDigits: 2 })}
                      </td>
                      <td className="px-4 py-3 text-gray-600">{order.paymentMethod}</td>
                      <td className="px-4 py-3 text-center">
                        <StatusBadge status={order.status} />
                      </td>
                      <td className="px-4 py-3 text-center">
                        <button
                          onClick={() => openModal(order)}
                          className="px-3 py-1.5 text-xs font-medium rounded-lg bg-[#F5EDE8] text-[#7B1F3A] hover:bg-[#7B1F3A] hover:text-white transition-colors"
                        >
                          View
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between px-4 py-3 border-t border-gray-100">
              <span className="text-xs text-gray-500">
                Showing {(page - 1) * ITEMS_PER_PAGE + 1}–
                {Math.min(page * ITEMS_PER_PAGE, filtered.length)} of {filtered.length} orders
              </span>
              <div className="flex gap-1">
                <button
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  disabled={page === 1}
                  className="px-3 py-1.5 text-xs rounded-lg border border-gray-200 disabled:opacity-40 hover:bg-gray-50"
                >
                  ← Prev
                </button>
                {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
                  <button
                    key={p}
                    onClick={() => setPage(p)}
                    className={`px-3 py-1.5 text-xs rounded-lg border ${
                      p === page
                        ? "bg-[#7B1F3A] text-white border-[#7B1F3A]"
                        : "border-gray-200 hover:bg-gray-50"
                    }`}
                  >
                    {p}
                  </button>
                ))}
                <button
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  disabled={page === totalPages}
                  className="px-3 py-1.5 text-xs rounded-lg border border-gray-200 disabled:opacity-40 hover:bg-gray-50"
                >
                  Next →
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* View Order Modal */}
      {selectedOrder && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) closeModal();
          }}
        >
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            {/* Modal Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 sticky top-0 bg-white rounded-t-2xl z-10">
              <h2 className="text-lg font-bold text-[#7B1F3A]">
                Order #{selectedOrder.id}
              </h2>
              <button
                onClick={closeModal}
                className="text-gray-400 hover:text-gray-700 transition-colors text-2xl leading-none"
              >
                &times;
              </button>
            </div>

            <div className="px-6 py-5 space-y-6">
              {/* Order Items */}
              <section>
                <h3 className="text-sm font-semibold text-gray-700 mb-3 uppercase tracking-wide">
                  Order Items
                </h3>
                <div className="rounded-xl overflow-hidden border border-gray-100">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="bg-[#F5EDE8] text-[#7B1F3A]">
                        <th className="px-4 py-2 text-left font-semibold">Product</th>
                        <th className="px-4 py-2 text-left font-semibold">Variant</th>
                        <th className="px-4 py-2 text-center font-semibold">Qty</th>
                        <th className="px-4 py-2 text-right font-semibold">Price (₱)</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {selectedOrder.items?.map((item, idx) => (
                        <tr key={idx} className="hover:bg-gray-50">
                          <td className="px-4 py-2 text-gray-800">{item.product}</td>
                          <td className="px-4 py-2 text-gray-500">{item.variant || "—"}</td>
                          <td className="px-4 py-2 text-center text-gray-700">{item.qty}</td>
                          <td className="px-4 py-2 text-right font-medium text-gray-800">
                            ₱{(item.price * item.qty).toLocaleString("en-PH", { minimumFractionDigits: 2 })}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                    <tfoot>
                      <tr className="border-t-2 border-gray-200 bg-gray-50">
                        <td colSpan={3} className="px-4 py-2 font-semibold text-gray-700 text-right">
                          Total
                        </td>
                        <td className="px-4 py-2 text-right font-bold text-[#7B1F3A]">
                          ₱{selectedOrder.total?.toLocaleString("en-PH", { minimumFractionDigits: 2 })}
                        </td>
                      </tr>
                    </tfoot>
                  </table>
                </div>
              </section>

              {/* Delivery & Payment Info */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <section className="bg-[#F5EDE8]/50 rounded-xl p-4 space-y-2">
                  <h3 className="text-sm font-semibold text-gray-700 uppercase tracking-wide">
                    Delivery Info
                  </h3>
                  <div className="text-sm space-y-1">
                    <div className="flex gap-2">
                      <span className="text-gray-500 w-16 shrink-0">Address</span>
                      <span className="text-gray-800">{selectedOrder.address || "—"}</span>
                    </div>
                    <div className="flex gap-2">
                      <span className="text-gray-500 w-16 shrink-0">City</span>
                      <span className="text-gray-800">{selectedOrder.city || "—"}</span>
                    </div>
                    <div className="flex gap-2">
                      <span className="text-gray-500 w-16 shrink-0">Postal</span>
                      <span className="text-gray-800">{selectedOrder.postal || "—"}</span>
                    </div>
                  </div>
                </section>

                <section className="bg-[#F5EDE8]/50 rounded-xl p-4 space-y-2">
                  <h3 className="text-sm font-semibold text-gray-700 uppercase tracking-wide">
                    Payment Info
                  </h3>
                  <div className="text-sm space-y-1">
                    <div className="flex gap-2">
                      <span className="text-gray-500 w-20 shrink-0">Method</span>
                      <span className="text-gray-800">{selectedOrder.paymentMethod || "—"}</span>
                    </div>
                    {selectedOrder.gcashRef && (
                      <div className="flex gap-2">
                        <span className="text-gray-500 w-20 shrink-0">GCash Ref</span>
                        <span className="text-gray-800 font-mono">{selectedOrder.gcashRef}</span>
                      </div>
                    )}
                    <div className="flex gap-2 items-center">
                      <span className="text-gray-500 w-20 shrink-0">Status</span>
                      <StatusBadge status={selectedOrder.status} />
                    </div>
                  </div>
                </section>
              </div>

              {/* Status Update */}
              <section className="border-t border-gray-100 pt-5">
                <h3 className="text-sm font-semibold text-gray-700 mb-3 uppercase tracking-wide">
                  Update Status
                </h3>
                <div className="flex gap-3 items-center">
                  <select
                    value={modalStatus}
                    onChange={(e) => setModalStatus(e.target.value as OrderStatus)}
                    className="flex-1 px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#7B1F3A]/30 focus:border-[#7B1F3A] capitalize"
                  >
                    {STATUS_OPTIONS.map((s) => (
                      <option key={s} value={s} className="capitalize">
                        {s.charAt(0).toUpperCase() + s.slice(1)}
                      </option>
                    ))}
                  </select>
                  <button
                    onClick={handleStatusUpdate}
                    className="px-5 py-2 bg-[#7B1F3A] text-white text-sm font-semibold rounded-lg hover:bg-[#6a1a32] transition-colors"
                  >
                    Update
                  </button>
                </div>
              </section>
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}

export { TransactionManagement };

