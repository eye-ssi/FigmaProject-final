export type ActivityModule =
  | 'Login'
  | 'Product'
  | 'Inventory'
  | 'Customer'
  | 'Sales'
  | 'Orders'
  | 'Customer Feedback'
  | 'Reports'
  | 'Users'
  | 'Store Settings'
  | 'Sync';

export const ACTIVITY_MODULES: ActivityModule[] = [
  'Login',
  'Product',
  'Inventory',
  'Customer',
  'Sales',
  'Orders',
  'Customer Feedback',
  'Reports',
  'Users',
  'Store Settings',
  'Sync',
];

export interface ActivityRecord {
  id: string;
  timestamp: string;
  person: string;
  role: 'Owner' | 'Staff';
  action: string;
  result: string;
  module: ActivityModule;
}

const ACTIVITY_KEY = 'strand_activity_log';

function getCurrentActor(): { person: string; role: 'Owner' | 'Staff' } {
  try {
    const raw = localStorage.getItem('strand_admin');
    if (raw) {
      const parsed = JSON.parse(raw);
      return {
        person: parsed.name || parsed.email || 'System',
        role: parsed.role === 'owner' || parsed.role === 'admin' ? 'Owner' : 'Staff',
      };
    }
  } catch {
    // ignore
  }
  return { person: 'System', role: 'Owner' };
}

export function getActivityLogs(): ActivityRecord[] {
  try {
    const raw = localStorage.getItem(ACTIVITY_KEY);
    return raw ? (JSON.parse(raw) as ActivityRecord[]) : [];
  } catch {
    return [];
  }
}

export function logActivity(input: {
  module: ActivityModule;
  action: string;
  result?: string;
  person?: string;
  role?: 'Owner' | 'Staff';
}): void {
  const actor = getCurrentActor();
  const record: ActivityRecord = {
    id: `act-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    timestamp: new Date().toISOString(),
    person: input.person || actor.person,
    role: input.role || actor.role,
    action: input.action,
    result: input.result || 'Success',
    module: input.module,
  };

  const existing = getActivityLogs();
  localStorage.setItem(ACTIVITY_KEY, JSON.stringify([record, ...existing].slice(0, 500)));
}
