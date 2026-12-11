export interface StockLogEntry {
  id: string;
  productId: string;
  variantId?: string;
  changeQuantity: number;
  reason: string;
  orderId?: string | null;
  userId?: string | null;
  createdAt: string;
}

const STOCK_LOGS_KEY = 'strand_stock_logs';

export function getStockLogs(): StockLogEntry[] {
  try {
    const raw = localStorage.getItem(STOCK_LOGS_KEY);
    return raw ? (JSON.parse(raw) as StockLogEntry[]) : [];
  } catch {
    return [];
  }
}

export function addStockLog(
  entry: Omit<StockLogEntry, 'id' | 'createdAt'>
): StockLogEntry {
  const newEntry: StockLogEntry = {
    ...entry,
    id: `SLOG-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    createdAt: new Date().toISOString(),
  };
  const existing = getStockLogs();
  localStorage.setItem(STOCK_LOGS_KEY, JSON.stringify([newEntry, ...existing].slice(0, 500)));
  return newEntry;
}
