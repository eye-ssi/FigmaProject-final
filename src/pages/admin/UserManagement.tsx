import { useState } from 'react';
import { AdminLayout } from '@/components/admin/AdminLayout';
import { mockAdminUsers } from '@/lib/mockData';
import { useAuth } from '@/context/AuthContext';

interface AdminUser {
  id: string;
  name: string;
  email: string;
  role: 'admin' | 'manager' | 'staff';
  lastLogin: string;
  avatar?: string;
}

function getInitials(name: string): string {
  return name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
}

function RoleBadge({ role }: { role: AdminUser['role'] }) {
  const styles: Record<AdminUser['role'], string> = {
    admin: 'bg-red-100 text-red-700 border border-red-200',
    manager: 'bg-blue-100 text-blue-700 border border-blue-200',
    staff: 'bg-green-100 text-green-700 border border-green-200',
  };
  return (
    <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold capitalize ${styles[role]}`}>
      {role}
    </span>
  );
}

const EMPTY_FORM = {
  name: '',
  email: '',
  role: 'staff' as AdminUser['role'],
  password: '',
  confirmPassword: '',
};

export function UserManagement() {
  const { user: currentUser } = useAuth();
  const [users, setUsers] = useState<AdminUser[]>(mockAdminUsers as AdminUser[]);

  // Add modal
  const [showAdd, setShowAdd] = useState(false);
  const [addForm, setAddForm] = useState({ ...EMPTY_FORM });
  const [addError, setAddError] = useState('');

  // Edit modal
  const [editUser, setEditUser] = useState<AdminUser | null>(null);
  const [editForm, setEditForm] = useState({ name: '', role: 'staff' as AdminUser['role'] });
  const [editError, setEditError] = useState('');

  // Delete confirm
  const [deleteTarget, setDeleteTarget] = useState<AdminUser | null>(null);

  /* ── Add User ── */
  const openAdd = () => {
    setAddForm({ ...EMPTY_FORM });
    setAddError('');
    setShowAdd(true);
  };
  const handleAddSave = () => {
    if (!addForm.name.trim() || !addForm.email.trim() || !addForm.password) {
      setAddError('Please fill in all required fields.');
      return;
    }
    if (addForm.password !== addForm.confirmPassword) {
      setAddError('Passwords do not match.');
      return;
    }
    if (addForm.password.length < 8) {
      setAddError('Password must be at least 8 characters.');
      return;
    }
    const newUser: AdminUser = {
      id: `u-${Date.now()}`,
      name: addForm.name.trim(),
      email: addForm.email.trim(),
      role: addForm.role,
      lastLogin: 'Never',
    };
    setUsers((prev) => [newUser, ...prev]);
    setShowAdd(false);
  };

  /* ── Edit User ── */
  const openEdit = (u: AdminUser) => {
    setEditUser(u);
    setEditForm({ name: u.name, role: u.role });
    setEditError('');
  };
  const handleEditSave = () => {
    if (!editForm.name.trim()) {
      setEditError('Name is required.');
      return;
    }
    setUsers((prev) =>
      prev.map((u) =>
        u.id === editUser!.id ? { ...u, name: editForm.name.trim(), role: editForm.role } : u,
      ),
    );
    setEditUser(null);
  };

  /* ── Delete User ── */
  const handleDelete = () => {
    if (!deleteTarget) return;
    setUsers((prev) => prev.filter((u) => u.id !== deleteTarget.id));
    setDeleteTarget(null);
  };

  return (
    <AdminLayout>
      <div className="p-6 max-w-6xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">User Management</h1>
            <p className="text-sm text-gray-500 mt-0.5">Manage admin users and their roles</p>
          </div>
          <button
            onClick={openAdd}
            className="flex items-center gap-2 px-4 py-2 bg-[#7B1F3A] text-white text-sm font-medium rounded-lg hover:bg-[#6a1a32] transition-colors"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
            </svg>
            Add User
          </button>
        </div>

        {/* Table */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-[#F5EDE8] text-[#7B1F3A]">
                  <th className="px-4 py-3 text-left font-semibold">Avatar</th>
                  <th className="px-4 py-3 text-left font-semibold">Name</th>
                  <th className="px-4 py-3 text-left font-semibold">Email</th>
                  <th className="px-4 py-3 text-left font-semibold">Role</th>
                  <th className="px-4 py-3 text-left font-semibold">Last Login</th>
                  <th className="px-4 py-3 text-right font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {users.map((u) => {
                  const isSelf = currentUser?.email === u.email;
                  return (
                    <tr key={u.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-4 py-3">
                        <div
                          className="w-9 h-9 rounded-full flex items-center justify-center font-bold text-sm bg-[#F5EDE8] text-[#7B1F3A]"
                          title={u.name}
                        >
                          {getInitials(u.name)}
                        </div>
                      </td>
                      <td className="px-4 py-3 font-medium text-gray-800">
                        {u.name}
                        {isSelf && (
                          <span className="ml-2 text-xs text-gray-400 font-normal">(you)</span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-gray-600">{u.email}</td>
                      <td className="px-4 py-3">
                        <RoleBadge role={u.role} />
                      </td>
                      <td className="px-4 py-3 text-gray-500">{u.lastLogin}</td>
                      <td className="px-4 py-3">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={() => openEdit(u)}
                            className="px-3 py-1 text-xs font-medium text-[#7B1F3A] border border-[#7B1F3A] rounded-md hover:bg-[#F5EDE8] transition-colors"
                          >
                            Edit
                          </button>
                          <button
                            onClick={() => !isSelf && setDeleteTarget(u)}
                            disabled={isSelf}
                            className="px-3 py-1 text-xs font-medium text-white bg-red-500 rounded-md hover:bg-red-600 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
                {users.length === 0 && (
                  <tr>
                    <td colSpan={6} className="px-4 py-10 text-center text-gray-400">
                      No users found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* ── Add User Modal ── */}
      {showAdd && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm">
          <div className="bg-white w-full max-w-md rounded-2xl shadow-2xl p-6 mx-4">
            <h2 className="text-lg font-bold text-gray-900 mb-4">Add New User</h2>

            {addError && (
              <div className="mb-3 px-3 py-2 bg-red-50 border border-red-200 text-red-600 rounded-lg text-sm">
                {addError}
              </div>
            )}

            <div className="space-y-3">
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Full Name <span className="text-red-500">*</span></label>
                <input
                  type="text"
                  value={addForm.name}
                  onChange={(e) => setAddForm((f) => ({ ...f, name: e.target.value }))}
                  placeholder="e.g. Jane Doe"
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#7B1F3A]/30 focus:border-[#7B1F3A]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Email <span className="text-red-500">*</span></label>
                <input
                  type="email"
                  value={addForm.email}
                  onChange={(e) => setAddForm((f) => ({ ...f, email: e.target.value }))}
                  placeholder="jane@strandco.com"
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#7B1F3A]/30 focus:border-[#7B1F3A]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Role <span className="text-red-500">*</span></label>
                <select
                  value={addForm.role}
                  onChange={(e) => setAddForm((f) => ({ ...f, role: e.target.value as AdminUser['role'] }))}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#7B1F3A]/30 focus:border-[#7B1F3A] bg-white"
                >
                  <option value="admin">Admin</option>
                  <option value="manager">Manager</option>
                  <option value="staff">Staff</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Password <span className="text-red-500">*</span></label>
                <input
                  type="password"
                  value={addForm.password}
                  onChange={(e) => setAddForm((f) => ({ ...f, password: e.target.value }))}
                  placeholder="Min. 8 characters"
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#7B1F3A]/30 focus:border-[#7B1F3A]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Confirm Password <span className="text-red-500">*</span></label>
                <input
                  type="password"
                  value={addForm.confirmPassword}
                  onChange={(e) => setAddForm((f) => ({ ...f, confirmPassword: e.target.value }))}
                  placeholder="Re-enter password"
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#7B1F3A]/30 focus:border-[#7B1F3A]"
                />
              </div>
            </div>

            <div className="flex gap-3 mt-5">
              <button
                onClick={handleAddSave}
                className="flex-1 bg-[#7B1F3A] text-white py-2 rounded-lg text-sm font-medium hover:bg-[#6a1a32] transition-colors"
              >
                Save
              </button>
              <button
                onClick={() => setShowAdd(false)}
                className="flex-1 border border-gray-200 text-gray-700 py-2 rounded-lg text-sm font-medium hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── Edit User Modal ── */}
      {editUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm">
          <div className="bg-white w-full max-w-md rounded-2xl shadow-2xl p-6 mx-4">
            <h2 className="text-lg font-bold text-gray-900 mb-4">Edit User</h2>

            {editError && (
              <div className="mb-3 px-3 py-2 bg-red-50 border border-red-200 text-red-600 rounded-lg text-sm">
                {editError}
              </div>
            )}

            {/* Avatar preview */}
            <div className="flex items-center gap-3 mb-4 p-3 bg-[#F5EDE8] rounded-xl">
              <div className="w-10 h-10 rounded-full bg-[#7B1F3A] text-white flex items-center justify-center font-bold text-sm">
                {getInitials(editForm.name || editUser.name)}
              </div>
              <div>
                <p className="text-xs text-gray-500">Editing</p>
                <p className="text-sm font-medium text-gray-800">{editUser.email}</p>
              </div>
            </div>

            <div className="space-y-3">
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Full Name <span className="text-red-500">*</span></label>
                <input
                  type="text"
                  value={editForm.name}
                  onChange={(e) => setEditForm((f) => ({ ...f, name: e.target.value }))}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#7B1F3A]/30 focus:border-[#7B1F3A]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Role</label>
                <select
                  value={editForm.role}
                  onChange={(e) => setEditForm((f) => ({ ...f, role: e.target.value as AdminUser['role'] }))}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#7B1F3A]/30 focus:border-[#7B1F3A] bg-white"
                >
                  <option value="admin">Admin</option>
                  <option value="manager">Manager</option>
                  <option value="staff">Staff</option>
                </select>
              </div>
            </div>

            <div className="flex gap-3 mt-5">
              <button
                onClick={handleEditSave}
                className="flex-1 bg-[#7B1F3A] text-white py-2 rounded-lg text-sm font-medium hover:bg-[#6a1a32] transition-colors"
              >
                Save Changes
              </button>
              <button
                onClick={() => setEditUser(null)}
                className="flex-1 border border-gray-200 text-gray-700 py-2 rounded-lg text-sm font-medium hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── Delete Confirm Dialog ── */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm">
          <div className="bg-white w-full max-w-sm rounded-2xl shadow-2xl p-6 mx-4 text-center">
            <div className="w-12 h-12 rounded-full bg-red-100 flex items-center justify-center mx-auto mb-3">
              <svg xmlns="http://www.w3.org/2000/svg" className="w-6 h-6 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6M9 7V4h6v3M3 7h18" />
              </svg>
            </div>
            <h3 className="text-base font-bold text-gray-900 mb-1">Delete User</h3>
            <p className="text-sm text-gray-500 mb-5">
              Are you sure you want to delete <span className="font-semibold text-gray-800">{deleteTarget.name}</span>? This action cannot be undone.
            </p>
            <div className="flex gap-3">
              <button
                onClick={handleDelete}
                className="flex-1 bg-red-500 text-white py-2 rounded-lg text-sm font-medium hover:bg-red-600 transition-colors"
              >
                Delete
              </button>
              <button
                onClick={() => setDeleteTarget(null)}
                className="flex-1 border border-gray-200 text-gray-700 py-2 rounded-lg text-sm font-medium hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}
