import { useState, useMemo } from 'react';
import { AdminLayout } from '@/components/admin/AdminLayout';
import {
  ACTIVITY_MODULES,
  ActivityModule,
  ActivityRecord,
  getActivityLogs,
} from '@/lib/activityService';

const PAGE_SIZE = 15;

export function Activity() {
  const [logs] = useState<ActivityRecord[]>(() => getActivityLogs());
  const [search, setSearch] = useState('');
  const [moduleFilter, setModuleFilter] = useState<'All' | ActivityModule>('All');
  const [roleFilter, setRoleFilter] = useState<'All' | 'Owner' | 'Staff'>('All');
  const [page, setPage] = useState(1);

  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    return logs.filter((l) => {
      const matchSearch =
        !q ||
        l.action.toLowerCase().includes(q) ||
        l.person.toLowerCase().includes(q);
      const matchModule = moduleFilter === 'All' || l.module === moduleFilter;
      const matchRole = roleFilter === 'All' || l.role === roleFilter;
      return matchSearch && matchModule && matchRole;
    });
  }, [logs, search, moduleFilter, roleFilter]);

  const total = filtered.length;
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const startIdx = (safePage - 1) * PAGE_SIZE;
  const paginated = filtered.slice(startIdx, startIdx + PAGE_SIZE);

  const showingStart = total === 0 ? 0 : startIdx + 1;
  const showingEnd = Math.min(startIdx + PAGE_SIZE, total);

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-serif font-bold text-[#221C1A]">Activity</h1>
          <p className="text-xs text-[#6B5D54] mt-1">
            Searchable activity across the organization.
          </p>
        </div>

        {/* Controls */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <input
            type="text"
            placeholder="Search action or staff name..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            className="px-3.5 py-2 rounded-xl border border-[#EBE5DF] bg-white text-xs focus:outline-none focus:ring-1 focus:ring-[#B86544]"
          />
          <select
            value={moduleFilter}
            onChange={(e) => {
              setModuleFilter(e.target.value as 'All' | ActivityModule);
              setPage(1);
            }}
            className="px-3 py-2 rounded-xl border border-[#EBE5DF] bg-white text-xs"
          >
            <option value="All">All modules</option>
            {ACTIVITY_MODULES.map((m) => (
              <option key={m} value={m}>
                {m}
              </option>
            ))}
          </select>
          <select
            value={roleFilter}
            onChange={(e) => {
              setRoleFilter(e.target.value as 'All' | 'Owner' | 'Staff');
              setPage(1);
            }}
            className="px-3 py-2 rounded-xl border border-[#EBE5DF] bg-white text-xs"
          >
            <option value="All">All</option>
            <option value="Owner">Owner</option>
            <option value="Staff">Staff</option>
          </select>
        </div>

        {/* Table */}
        <div className="bg-white rounded-2xl border border-[#EBE5DF] overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#EBE5DF] text-[11px] font-bold uppercase tracking-wider text-stone-400">
                <th className="py-3 px-4">Timestamp</th>
                <th className="py-3 px-4">Person</th>
                <th className="py-3 px-4">Role</th>
                <th className="py-3 px-4">Action</th>
                <th className="py-3 px-4">Covered period / Result</th>
                <th className="py-3 px-4">Module</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100 text-xs">
              {paginated.map((l) => (
                <tr key={l.id} className="hover:bg-[#FAF7F2]/60">
                  <td className="py-3 px-4 font-mono text-[11px] text-stone-500 whitespace-nowrap">
                    {new Date(l.timestamp).toLocaleString('en-PH')}
                  </td>
                  <td className="py-3 px-4 font-semibold text-[#221C1A]">{l.person}</td>
                  <td className="py-3 px-4">
                    <span
                      className={`inline-flex px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        l.role === 'Owner'
                          ? 'bg-red-100 text-red-700'
                          : 'bg-blue-100 text-blue-700'
                      }`}
                    >
                      {l.role}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-[#221C1A]">{l.action}</td>
                  <td className="py-3 px-4 text-stone-600">{l.result}</td>
                  <td className="py-3 px-4">
                    <span className="px-2 py-0.5 rounded-lg bg-[#FAF7F2] border border-[#EBE5DF] text-[11px] font-medium text-stone-700">
                      {l.module}
                    </span>
                  </td>
                </tr>
              ))}
              {paginated.length === 0 && (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-stone-400">
                    No activity records found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="flex items-center justify-between text-xs text-stone-500">
          <span>
            Showing {showingStart}-{showingEnd} of {total}
          </span>
          <div className="flex gap-2">
            <button
              type="button"
              disabled={safePage <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="px-3.5 py-1.5 rounded-xl border border-[#EBE5DF] bg-white font-semibold disabled:opacity-40 hover:bg-[#FAF7F2]"
            >
              Previous
            </button>
            <button
              type="button"
              disabled={safePage >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="px-3.5 py-1.5 rounded-xl border border-[#EBE5DF] bg-white font-semibold disabled:opacity-40 hover:bg-[#FAF7F2]"
            >
              Next
            </button>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}

export default Activity;
