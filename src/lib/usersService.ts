import { mockAdminUsers } from './mockData';
import { AdminRole } from '@/context/AuthContext';
import { logActivity } from './activityService';

export interface PortalUser {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: AdminRole;
  status: 'Active' | 'Inactive';
  joinedDate: string;
  password: string;
  photoUrl?: string;
}

const USERS_KEY = 'strand_admin_users';

function seedUsers(): PortalUser[] {
  const today = new Date().toISOString().split('T')[0];
  return mockAdminUsers.map((u, idx) => ({
    id: u.id,
    name: idx === 0 ? 'Owner' : u.name,
    email: u.email,
    phone: idx === 0 ? '09171234567' : `0917000000${idx + 1}`,
    role: u.role === 'owner' ? 'owner' : 'staff',
    status: 'Active',
    joinedDate: u.lastLogin ? u.lastLogin.split(' ')[0] : today,
    password: u.email === 'admin@jacoh.com' ? 'admin123' : 'manager123',
  }));
}

export function getPortalUsers(): PortalUser[] {
  try {
    const raw = localStorage.getItem(USERS_KEY);
    if (!raw) {
      const seeded = seedUsers();
      localStorage.setItem(USERS_KEY, JSON.stringify(seeded));
      return seeded;
    }
    return JSON.parse(raw) as PortalUser[];
  } catch {
    return seedUsers();
  }
}

export function savePortalUsers(users: PortalUser[]): void {
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

function generateTempPassword(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789';
  let out = '';
  for (let i = 0; i < 8; i++) {
    out += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return out;
}

export function addStaffUser(input: {
  name: string;
  email: string;
  phone: string;
}): { ok: true; user: PortalUser; tempPassword: string; users: PortalUser[] } | { ok: false; error: string } {
  const users = getPortalUsers();
  const normalizedEmail = input.email.trim().toLowerCase();
  if (users.some((u) => u.email.toLowerCase() === normalizedEmail)) {
    return { ok: false, error: 'An account with this email already exists.' };
  }

  const tempPassword = generateTempPassword();
  const newUser: PortalUser = {
    id: `usr-${Date.now()}`,
    name: input.name.trim(),
    email: normalizedEmail,
    phone: input.phone.trim(),
    role: 'staff',
    status: 'Active',
    joinedDate: new Date().toISOString().split('T')[0],
    password: tempPassword,
  };

  const updated = [...users, newUser];
  savePortalUsers(updated);
  logActivity({
    module: 'Users',
    action: `Added staff account ${newUser.name} (${newUser.email})`,
    result: 'Success',
  });
  return { ok: true, user: newUser, tempPassword, users: updated };
}

export function updatePortalUser(
  id: string,
  updates: { name: string; phone: string }
): PortalUser[] {
  const users = getPortalUsers();
  const updated = users.map((u) =>
    u.id === id ? { ...u, name: updates.name.trim(), phone: updates.phone.trim() } : u
  );
  savePortalUsers(updated);
  const changed = updated.find((u) => u.id === id);
  if (changed) {
    logActivity({
      module: 'Users',
      action: `${changed.status === 'Active' ? 'Activated' : 'Deactivated'} staff ${changed.name}`,
      result: 'Success',
    });
  }
  return updated;
}

export function getPortalUserByEmail(email: string): PortalUser | undefined {
  const normalized = email.trim().toLowerCase();
  return getPortalUsers().find((u) => u.email.trim().toLowerCase() === normalized);
}

export function updateOwnProfile(
  email: string,
  updates: { name: string; phone: string; photoUrl?: string }
): PortalUser | undefined {
  const normalized = email.trim().toLowerCase();
  const users = getPortalUsers();
  let updatedUser: PortalUser | undefined;

  const updated = users.map((u) => {
    if (u.email.trim().toLowerCase() !== normalized) return u;
    updatedUser = {
      ...u,
      name: updates.name.trim(),
      phone: updates.phone.trim(),
      photoUrl: updates.photoUrl !== undefined ? updates.photoUrl : u.photoUrl,
    };
    return updatedUser;
  });

  savePortalUsers(updated);
  if (updatedUser) {
    try {
      const raw = localStorage.getItem('strand_admin');
      if (raw) {
        const parsed = JSON.parse(raw);
        localStorage.setItem(
          'strand_admin',
          JSON.stringify({ ...parsed, name: updatedUser.name })
        );
      }
    } catch {
      // ignore
    }
  }
  return updatedUser;
}

export function changeOwnPassword(
  email: string,
  currentPassword: string,
  newPassword: string
): { ok: true } | { ok: false; error: string } {
  const normalized = email.trim().toLowerCase();
  const users = getPortalUsers();
  const target = users.find((u) => u.email.trim().toLowerCase() === normalized);
  if (!target) return { ok: false, error: 'User account not found.' };

  if (target.password !== currentPassword) {
    return { ok: false, error: 'Current password is incorrect.' };
  }

  if (newPassword.length < 8 || !/[a-zA-Z]/.test(newPassword) || !/\d/.test(newPassword)) {
    return {
      ok: false,
      error: 'New password must be at least 8 characters with at least one letter and one number.',
    };
  }

  const updated = users.map((u) =>
    u.email.trim().toLowerCase() === normalized ? { ...u, password: newPassword } : u
  );
  savePortalUsers(updated);
  return { ok: true };
}

export function togglePortalUserStatus(id: string): PortalUser[] {
  const users = getPortalUsers();
  const updated = users.map((u) => {
    if (u.id !== id) return u;
    if (u.role === 'owner') return u; // Owner cannot be deactivated
    return {
      ...u,
      status: u.status === 'Active' ? ('Inactive' as const) : ('Active' as const),
    };
  });
  savePortalUsers(updated);
  const changed = updated.find((u) => u.id === id);
  if (changed) {
    logActivity({
      module: 'Users',
      action: `${changed.status === 'Active' ? 'Activated' : 'Deactivated'} staff ${changed.name}`,
      result: 'Success',
    });
  }
  return updated;
}
