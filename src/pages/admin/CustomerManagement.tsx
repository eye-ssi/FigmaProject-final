import { useState, useMemo } from "react";
import AdminLayout from "@/components/admin/AdminLayout";
import { mockCustomers } from "@/lib/mockData";

interface Customer {
  id: string;
  name: string;
  email: string;
  phone?: string;
  address?: string;
  city?: string;
  postal?: string;
  registeredDate: string;
  totalOrders: number;
  totalSpent: number;
}

function getInitials(name: string): string {
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

function Avatar({ name, size = "sm" }: { name: string; size?: "sm" | "lg" }) {
  const sizeClass = size === "lg" ? "w-16 h-16 text-xl" : "w-9 h-9 text-sm";
  return (
    <div
      className={`${sizeClass} rounded-full bg-[#F5EDE8] text-[#7B1F3A] font-bold flex items-center justify-center shrink-0`}
    >
      {getInitials(name)}
    </div>
  );
}

export default function CustomerManagement() {
  const customers: Customer[] = useMemo(() => {
    return (mockCustomers as any[]).map((c) => ({
      id: c.id,
      name: c.name,
      email: c.email,
      phone: c.phone,
      address: c.address,
      city: c.city,
      postal: c.postalCode || c.postal,
      registeredDate: c.createdAt || c.registeredDate || '2024-01-01',
      totalOrders: c.totalOrders ?? 0,
      totalSpent: c.totalSpent ?? 0,
    }));
  }, []);
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState<Customer | null>(null);

  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    if (!q) return customers;
    return customers.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.email.toLowerCase().includes(q)
    );
  }, [customers, search]);

  return (
    <AdminLayout>
      <div className="p-6 space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold text-[#7B1F3A]">Customer Management</h1>
            <p className="text-sm text-gray-500 mt-1">
              {customers.length} registered customers
            </p>
          </div>
          <input
            type="text"
            placeholder="Search by name or email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full sm:w-72 px-4 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#7B1F3A]/30 focus:border-[#7B1F3A]"
          />
        </div>

        {/* Table */}
        <div className="bg-white rounded-xl shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-[#F5EDE8] text-[#7B1F3A]">
                  <th className="px-4 py-3 text-left font-semibold">Avatar</th>
                  <th className="px-4 py-3 text-left font-semibold">Name</th>
                  <th className="px-4 py-3 text-left font-semibold">Email</th>
                  <th className="px-4 py-3 text-left font-semibold">Phone</th>
                  <th className="px-4 py-3 text-left font-semibold">Registered</th>
                  <th className="px-4 py-3 text-center font-semibold">Total Orders</th>
                  <th className="px-4 py-3 text-right font-semibold">Total Spent (₱)</th>
                  <th className="px-4 py-3 text-center font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filtered.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="py-12 text-center text-gray-400">
                      No customers found.
                    </td>
                  </tr>
                ) : (
                  filtered.map((customer) => (
                    <tr key={customer.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-4 py-3">
                        <Avatar name={customer.name} />
                      </td>
                      <td className="px-4 py-3 font-medium text-gray-800">
                        {customer.name}
                      </td>
                      <td className="px-4 py-3 text-gray-500">{customer.email}</td>
                      <td className="px-4 py-3 text-gray-500">
                        {customer.phone || "—"}
                      </td>
                      <td className="px-4 py-3 text-gray-500">
                        {new Date(customer.registeredDate).toLocaleDateString("en-PH", {
                          year: "numeric",
                          month: "short",
                          day: "numeric",
                        })}
                      </td>
                      <td className="px-4 py-3 text-center text-gray-700">
                        {customer.totalOrders}
                      </td>
                      <td className="px-4 py-3 text-right font-semibold text-gray-800">
                        ₱{customer.totalSpent.toLocaleString("en-PH", {
                          minimumFractionDigits: 2,
                        })}
                      </td>
                      <td className="px-4 py-3 text-center">
                        <button
                          onClick={() => setSelected(customer)}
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
        </div>
      </div>

      {/* Customer Detail Modal */}
      {selected && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) setSelected(null);
          }}
        >
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md">
            {/* Modal Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
              <h2 className="text-lg font-bold text-[#7B1F3A]">Customer Details</h2>
              <button
                onClick={() => setSelected(null)}
                className="text-gray-400 hover:text-gray-700 transition-colors text-2xl leading-none"
              >
                &times;
              </button>
            </div>

            <div className="px-6 py-6 space-y-6">
              {/* Avatar + Name */}
              <div className="flex items-center gap-4">
                <Avatar name={selected.name} size="lg" />
                <div>
                  <h3 className="text-xl font-bold text-gray-900">{selected.name}</h3>
                  <p className="text-sm text-gray-500">
                    Member since{" "}
                    {new Date(selected.registeredDate).toLocaleDateString("en-PH", {
                      year: "numeric",
                      month: "long",
                      day: "numeric",
                    })}
                  </p>
                </div>
              </div>

              {/* Stats */}
              <div className="grid grid-cols-2 gap-3">
                <div className="bg-[#F5EDE8] rounded-xl p-4 text-center">
                  <p className="text-2xl font-bold text-[#7B1F3A]">
                    {selected.totalOrders}
                  </p>
                  <p className="text-xs text-gray-600 mt-1">Total Orders</p>
                </div>
                <div className="bg-[#F5EDE8] rounded-xl p-4 text-center">
                  <p className="text-2xl font-bold text-[#7B1F3A]">
                    ₱{selected.totalSpent.toLocaleString("en-PH", { minimumFractionDigits: 2 })}
                  </p>
                  <p className="text-xs text-gray-600 mt-1">Total Spent</p>
                </div>
              </div>

              {/* Details */}
              <div className="space-y-3">
                <h4 className="text-xs font-semibold text-gray-500 uppercase tracking-wide">
                  Contact & Address
                </h4>
                <div className="space-y-2 text-sm">
                  <div className="flex gap-3">
                    <span className="text-gray-400 w-20 shrink-0">Email</span>
                    <span className="text-gray-800 break-all">{selected.email}</span>
                  </div>
                  <div className="flex gap-3">
                    <span className="text-gray-400 w-20 shrink-0">Phone</span>
                    <span className="text-gray-800">{selected.phone || "—"}</span>
                  </div>
                  <div className="flex gap-3">
                    <span className="text-gray-400 w-20 shrink-0">Address</span>
                    <span className="text-gray-800">{selected.address || "—"}</span>
                  </div>
                  <div className="flex gap-3">
                    <span className="text-gray-400 w-20 shrink-0">City</span>
                    <span className="text-gray-800">{selected.city || "—"}</span>
                  </div>
                  <div className="flex gap-3">
                    <span className="text-gray-400 w-20 shrink-0">Postal Code</span>
                    <span className="text-gray-800">{selected.postal || "—"}</span>
                  </div>
                </div>
              </div>

              {/* Close Button */}
              <button
                onClick={() => setSelected(null)}
                className="w-full py-2.5 bg-[#7B1F3A] text-white text-sm font-semibold rounded-xl hover:bg-[#6a1a32] transition-colors"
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

export { CustomerManagement };

