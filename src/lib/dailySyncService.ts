import { computeSalesAnalytics } from './analyticsService';
import { getStoreSettings } from './storeSettings';
import { logActivity } from './activityService';

export interface DailySalesSummary {
  id: string;
  organization: string;
  date: string;
  revenue: number;
  grossProfit: number;
  transactions: number;
  itemsSold: number;
  byChannel: Array<{ channel: string; revenue: number; unitsSold: number }>;
  byPaymentMethod: Array<{ paymentMethod: string; revenue: number; unitsSold: number }>;
  syncedAt: string;
}

export interface SyncLogEntry {
  id: string;
  date: string;
  time: string;
  status: 'Success' | 'Failed';
}

const SUMMARY_KEY = 'daily_sales_summary';
const SYNC_LOG_KEY = 'strand_daily_sync_log';

export function getDailySalesSummaries(): DailySalesSummary[] {
  try {
    const raw = localStorage.getItem(SUMMARY_KEY);
    return raw ? (JSON.parse(raw) as DailySalesSummary[]) : [];
  } catch {
    return [];
  }
}

export function getSyncLogs(): SyncLogEntry[] {
  try {
    const raw = localStorage.getItem(SYNC_LOG_KEY);
    return raw ? (JSON.parse(raw) as SyncLogEntry[]) : [];
  } catch {
    return [];
  }
}

export function getLastSyncTime(): string {
  const logs = getSyncLogs();
  if (logs.length === 0) return 'Never';
  return `${logs[0].date} ${logs[0].time}`;
}

export function sendDailySalesSummary(targetDate?: string): {
  summary: DailySalesSummary;
  logs: SyncLogEntry[];
} {
  const now = new Date();
  const dateStr = targetDate || now.toISOString().split('T')[0];
  const orgName = getStoreSettings().profile.businessName || 'Strand & Co. by JACOH';

  const channelAnalytics = computeSalesAnalytics(dateStr, dateStr, 'Channel');
  const paymentAnalytics = computeSalesAnalytics(dateStr, dateStr, 'Payment method');

  const summary: DailySalesSummary = {
    id: `${orgName.toLowerCase().replace(/[^a-z0-9]/g, '-')}-${dateStr}`,
    organization: orgName,
    date: dateStr,
    revenue: channelAnalytics.revenue,
    grossProfit: channelAnalytics.grossProfit,
    transactions: channelAnalytics.completedOrders,
    itemsSold: channelAnalytics.unitsSold,
    byChannel: channelAnalytics.breakdown.map((b) => ({
      channel: b.group,
      revenue: b.revenue,
      unitsSold: b.unitsSold,
    })),
    byPaymentMethod: paymentAnalytics.breakdown.map((b) => ({
      paymentMethod: b.group,
      revenue: b.revenue,
      unitsSold: b.unitsSold,
    })),
    syncedAt: now.toISOString(),
  };

  // One record per day per organization
  const existing = getDailySalesSummaries().filter(
    (s) => !(s.date === dateStr && s.organization === orgName)
  );
  localStorage.setItem(SUMMARY_KEY, JSON.stringify([summary, ...existing]));

  const logEntry: SyncLogEntry = {
    id: `sync-${Date.now()}`,
    date: dateStr,
    time: now.toLocaleTimeString('en-PH', { hour: '2-digit', minute: '2-digit' }),
    status: 'Success',
  };
  const updatedLogs = [logEntry, ...getSyncLogs()].slice(0, 30);
  localStorage.setItem(SYNC_LOG_KEY, JSON.stringify(updatedLogs));

  logActivity({
    module: 'Sync',
    action: 'Daily sales summary synced',
    result: `${dateStr} · Sent`,
  });

  return { summary, logs: updatedLogs };
}

function parseTimeToMinutes(timeStr: string): number {
  const match = timeStr.trim().match(/^(\d{1,2}):(\d{2})\s*(AM|PM)?$/i);
  if (!match) return 17 * 60; // default 5:00 PM
  let hours = parseInt(match[1], 10);
  const mins = parseInt(match[2], 10);
  const period = match[3]?.toUpperCase();
  if (period === 'PM' && hours < 12) hours += 12;
  if (period === 'AM' && hours === 12) hours = 0;
  return hours * 60 + mins;
}

export function checkAndRunScheduledSync(): void {
  const now = new Date();
  const todayStr = now.toISOString().split('T')[0];
  const logs = getSyncLogs();
  if (logs.some((l) => l.date === todayStr && l.status === 'Success')) {
    return;
  }

  const syncTimeStr = getStoreSettings().receipt.dailySyncTime || '5:00 PM';
  const targetMins = parseTimeToMinutes(syncTimeStr);
  const currentMins = now.getHours() * 60 + now.getMinutes();

  if (currentMins >= targetMins) {
    sendDailySalesSummary(todayStr);
  }
}
