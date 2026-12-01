import { Link } from "react-router-dom";
import AdminLayout from "@/components/admin/AdminLayout";
import { useAuth } from "@/context/AuthContext";
import { mockOrders, mockProducts, mockCustomers } from "@/lib/mockData";

// ─── Helpers ────────────────────────────────────────────────────────────────

const statusStyles: Record<string, string> = {
  pending: "bg-yellow-100 text-yellow-700",
  processing: "bg-blue-100 text-blue-700",
  shipped: "bg-purple-100 text-purple-700",
  delivered: "bg-green-100 text-green-700",
  cancelled: "bg-red-100 text-red-700",
};

const totalRevenue = mockOrders.reduce(
  (sum: number, order: any) => sum + (order.total ?? 0),
  0
);

const recentOrders = [...mockOrders]
  .sort(
    (a: any, b: any) =>
      new Date(b.date ?? b.createdAt ?? 0).getTime() -
      new Date(a.date ?? a.createdAt ?? 0).getTime()
  )
  .slice(0, 5);

const lowStockProducts = mockProducts.filter(
  (p: any) => (p.stock ?? p.quantity ?? 0) < 15
);

function formatPeso(amount: number) {
  return `₱${amount.toLocaleString("en-PH", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

function getGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 18) return "Good afternoon";
  return "Good evening";
}

// ─── Stat Card ───────────────────────────────────────────────────────────────

interface StatCardProps {
  label: string;
  value: string;
  icon: string;
  gradient?: string;
}

function StatCard({ label, value, icon, gradient }: StatCardProps) {
  return (
    <div
      className={`rounded-xl p-6 shadow-sm flex items-center gap-4 ${
        gradient ? gradient : "bg-white"
      }`}
    >
      <div className="text-4xl">{icon}</div>
      <div>
        <p
          className={`text-2xl font-bold ${
            gradient ? "text-white" : "text-gray-800"
          }`}
        >
          {value}
        </p>
        <p
          className={`text-sm mt-0.5 ${
            gradient ? "text-white/80" : "text-gray-500"
          }`}
        >
          {label}
        </p>
      </div>
    </div>
  );
}

// ─── Component ───────────────────────────────────────────────────────────────

export default function Dashboard() {
  const { user } = useAuth();

  return (
    <AdminLayout>
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-800">Dashboard</h1>
        <p className="text-gray-600 mt-1">
          {getGreeting()}, {user?.name ?? "Admin"}!
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-10">
        <StatCard
          label="Total Revenue"
          value={formatPeso(totalRevenue)}
          icon="💰"
          gradient="bg-gradient-to-br from-[#7B1F3A] to-[#5a1629]"
        />
        <StatCard
          label="Total Orders"
          value={String(mockOrders.length)}
          icon="🧾"
        />
        <StatCard
          label="Total Products"
          value={String(mockProducts.length)}
          icon="📦"
        />
        <StatCard
          label="Total Customers"
          value={String(mockCustomers.length)}
          icon="👥"
        />
      </div>

      {/* Recent Orders */}
      <div className="bg-white rounded-xl shadow-sm p-6 mb-8">
        <h2 className="text-lg font-semibold text-gray-800 mb-4">
          Recent Orders
        </h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-100 text-left text-gray-500">
                <th className="pb-3 pr-4 font-medium">Order ID</th>
                <th className="pb-3 pr-4 font-medium">Customer</th>
                <th className="pb-3 pr-4 font-medium">Total</th>
                <th className="pb-3 pr-4 font-medium">Status</th>
                <th className="pb-3 font-medium">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {recentOrders.map((order: any) => {
                const status = (order.status ?? "pending").toLowerCase();
                const badgeClass =
                  statusStyles[status] ?? "bg-gray-100 text-gray-600";
                const dateStr = order.date ?? order.createdAt ?? "";
                const formatted = dateStr
                  ? new Date(dateStr).toLocaleDateString("en-PH", {
                      year: "numeric",
                      month: "short",
                      day: "numeric",
                    })
                  : "—";

                return (
                  <tr key={order.id} className="hover:bg-gray-50 transition">
                    <td className="py-3 pr-4 font-mono text-xs text-gray-500">
                      #{String(order.id).slice(0, 8).toUpperCase()}
                    </td>
                    <td className="py-3 pr-4 text-gray-700">
                      {order.customer ?? order.customerName ?? "—"}
                    </td>
                    <td className="py-3 pr-4 font-semibold text-gray-800">
                      {formatPeso(order.total ?? 0)}
                    </td>
                    <td className="py-3 pr-4">
                      <span
                        className={`inline-block px-2.5 py-0.5 rounded-full text-xs font-medium capitalize ${badgeClass}`}
                      >
                        {status}
                      </span>
                    </td>
                    <td className="py-3 text-gray-500">{formatted}</td>
                  </tr>
                );
              })}
              {recentOrders.length === 0 && (
                <tr>
                  <td
                    colSpan={5}
                    className="py-6 text-center text-gray-400 text-sm"
                  >
                    No orders yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Low Stock Alerts */}
      <div className="bg-white rounded-xl shadow-sm p-6">
        <h2 className="text-lg font-semibold text-gray-800 mb-4">
          Low Stock Alerts
        </h2>
        {lowStockProducts.length === 0 ? (
          <p className="text-sm text-gray-400">
            All products are sufficiently stocked.
          </p>
        ) : (
          <div className="space-y-3">
            {lowStockProducts.map((product: any) => {
              const stock = product.stock ?? product.quantity ?? 0;
              return (
                <div
                  key={product.id}
                  className="flex items-center justify-between bg-red-50 border border-red-100 rounded-lg px-4 py-3"
                >
                  <div>
                    <p className="text-sm font-medium text-gray-800">
                      {product.name}
                    </p>
                    <p className="text-xs text-red-600 mt-0.5">
                      {stock} unit{stock !== 1 ? "s" : ""} remaining
                    </p>
                  </div>
                  <Link
                    to="/admin/inventory"
                    className="text-xs font-semibold text-[#7B1F3A] hover:underline whitespace-nowrap"
                  >
                    Reorder Now →
                  </Link>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </AdminLayout>
  );
}

export { Dashboard };

