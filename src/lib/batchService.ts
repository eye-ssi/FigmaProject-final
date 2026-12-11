import { getProducts, saveAllProducts } from './productService';
import { logActivity } from './activityService';

export interface InventoryBatch {
  id: string;
  organizationId: string;
  productId: string;
  variantId: string;
  sku: string;
  batchCode: string;
  dateReceived: string;
  initialQty: number;
  remainingQty: number;
  unitCost: number;
  sourceRef: string;
  createdAt: string;
}

export interface BatchDeduction {
  id: string;
  orderId: string;
  productId: string;
  variantId: string;
  batchId: string;
  qty: number;
  unitCost: number;
  createdAt: string;
}

export type StockMovementType = 'Receive' | 'Sale' | 'Cancel Return' | 'Adjustment';

export interface StockMovement {
  id: string;
  date: string;
  productId: string;
  variantId: string;
  sku: string;
  reference: string;
  qty: number;
  type: StockMovementType;
  reason?: string;
}

const BATCHES_KEY = 'strand_inventory_batches';
const DEDUCTIONS_KEY = 'strand_batch_deductions';
const MOVEMENTS_KEY = 'strand_stock_movements';
const ORG_ID = 'jacoh-strand';

function backfillOpeningBatches(): InventoryBatch[] {
  const products = getProducts();
  const batches: InventoryBatch[] = [];
  for (const p of products) {
    const dateRec = (p.createdAt || new Date().toISOString()).split('T')[0];
    for (const v of p.variants) {
      const qty = Number(v.stock || 0);
      batches.push({
        id: `batch-open-${p.id}-${v.id}`,
        organizationId: ORG_ID,
        productId: p.id,
        variantId: v.id,
        sku: v.sku,
        batchCode: `OPENING-${v.sku}`,
        dateReceived: dateRec,
        initialQty: qty,
        remainingQty: qty,
        unitCost: Number(p.costPrice || 0),
        sourceRef: 'OPENING',
        createdAt: p.createdAt || new Date().toISOString(),
      });
    }
  }
  localStorage.setItem(BATCHES_KEY, JSON.stringify(batches));
  return batches;
}

function reconcileBatchesWithProducts(batches: InventoryBatch[]): InventoryBatch[] {
  const products = getProducts();
  let changed = false;
  const next = [...batches];

  for (const p of products) {
    const dateRec = (p.createdAt || new Date().toISOString()).split('T')[0];
    for (const v of p.variants) {
      const targetStock = Math.max(0, Number(v.stock || 0));
      const variantBatches = next.filter(
        (b) => b.productId === p.id && b.variantId === v.id
      );
      const batchSum = variantBatches.reduce(
        (s, b) => s + Number(b.remainingQty || 0),
        0
      );

      if (targetStock > batchSum) {
        const diff = targetStock - batchSum;
        next.push({
          id: `batch-sync-${p.id}-${v.id}-${Date.now().toString(36)}`,
          organizationId: ORG_ID,
          productId: p.id,
          variantId: v.id,
          sku: v.sku,
          batchCode: `SYNC-${v.sku}`,
          dateReceived: dateRec,
          initialQty: diff,
          remainingQty: diff,
          unitCost: Number(p.costPrice || 0),
          sourceRef: 'STOCK-SYNC',
          createdAt: p.createdAt || new Date().toISOString(),
        });
        changed = true;
      }
    }
  }

  if (changed) {
    localStorage.setItem(BATCHES_KEY, JSON.stringify(next));
  }
  return next;
}

export function getBatches(): InventoryBatch[] {
  try {
    const raw = localStorage.getItem(BATCHES_KEY);
    if (!raw) return backfillOpeningBatches();
    const parsed = JSON.parse(raw) as InventoryBatch[];
    return reconcileBatchesWithProducts(parsed);
  } catch {
    return backfillOpeningBatches();
  }
}

export function getBatchesForVariant(productId: string, variantId: string): InventoryBatch[] {
  return getBatches()
    .filter((b) => b.productId === productId && b.variantId === variantId)
    .sort((a, b) => {
      const d = a.dateReceived.localeCompare(b.dateReceived);
      return d !== 0 ? d : a.createdAt.localeCompare(b.createdAt);
    });
}

export function getBatchDeductions(): BatchDeduction[] {
  try {
    const raw = localStorage.getItem(DEDUCTIONS_KEY);
    return raw ? (JSON.parse(raw) as BatchDeduction[]) : [];
  } catch {
    return [];
  }
}

export function getStockMovements(): StockMovement[] {
  try {
    const raw = localStorage.getItem(MOVEMENTS_KEY);
    return raw ? (JSON.parse(raw) as StockMovement[]) : [];
  } catch {
    return [];
  }
}

function appendMovement(m: Omit<StockMovement, 'id'>): void {
  const list = getStockMovements();
  const entry: StockMovement = {
    id: `mov-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    ...m,
  };
  localStorage.setItem(MOVEMENTS_KEY, JSON.stringify([entry, ...list].slice(0, 500)));
}

export function syncVariantStockFromBatches(productId: string, variantId: string): void {
  const batches = getBatches().filter(
    (b) => b.productId === productId && b.variantId === variantId
  );
  const sum = batches.reduce((s, b) => s + Number(b.remainingQty || 0), 0);
  const products = getProducts();
  const updated = products.map((p) => {
    if (p.id !== productId) return p;
    const updatedVariants = p.variants.map((v) =>
      v.id === variantId ? { ...v, stock: sum } : v
    );
    const totalStock = updatedVariants.reduce((acc, v) => acc + Number(v.stock || 0), 0);
    return { ...p, variants: updatedVariants, stock: totalStock };
  });
  saveAllProducts(updated);
}

export function createBatchFromReceive(input: {
  productId: string;
  variantId: string;
  sku: string;
  dateReceived: string;
  qty: number;
  unitCost: number;
  sourceRef: string;
}): InventoryBatch {
  const batches = getBatches();
  const newBatch: InventoryBatch = {
    id: `batch-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    organizationId: ORG_ID,
    productId: input.productId,
    variantId: input.variantId,
    sku: input.sku,
    batchCode: `B-${input.sku}-${batches.length + 1}`,
    dateReceived: input.dateReceived,
    initialQty: Number(input.qty),
    remainingQty: Number(input.qty),
    unitCost: Number(input.unitCost),
    sourceRef: input.sourceRef,
    createdAt: new Date().toISOString(),
  };

  localStorage.setItem(BATCHES_KEY, JSON.stringify([...batches, newBatch]));
  syncVariantStockFromBatches(input.productId, input.variantId);
  appendMovement({
    date: input.dateReceived,
    productId: input.productId,
    variantId: input.variantId,
    sku: input.sku,
    reference: input.sourceRef,
    qty: Number(input.qty),
    type: 'Receive',
  });
  return newBatch;
}

export function deductStockFIFO(
  variantId: string,
  qty: number,
  orderId: string,
  productId: string,
  sku: string
): { ok: true; totalCost: number } | { ok: false; error: string; available?: number } {
  const allBatches = getBatches();
  const variantBatches = allBatches
    .filter((b) => b.productId === productId && b.variantId === variantId && b.remainingQty > 0)
    .sort((a, b) => {
      const d = a.dateReceived.localeCompare(b.dateReceived);
      return d !== 0 ? d : a.createdAt.localeCompare(b.createdAt);
    });

  const totalAvailable = variantBatches.reduce((s, b) => s + Number(b.remainingQty), 0);
  if (totalAvailable < qty) {
    return {
      ok: false,
      error: `Needs ${qty} but only ${totalAvailable} in stock.`,
      available: totalAvailable,
    };
  }

  let remainingToDeduct = qty;
  let totalCost = 0;
  const newDeductions: BatchDeduction[] = [];
  const nowIso = new Date().toISOString();

  const updatedBatches = allBatches.map((b) => {
    if (b.productId !== productId || b.variantId !== variantId || b.remainingQty <= 0) {
      return b;
    }
    const orderedIdx = variantBatches.findIndex((vb) => vb.id === b.id);
    if (orderedIdx === -1) return b;
    return b;
  });

  // Deduct in sorted FIFO order
  for (const vb of variantBatches) {
    if (remainingToDeduct <= 0) break;
    const take = Math.min(vb.remainingQty, remainingToDeduct);
    remainingToDeduct -= take;
    totalCost += take * Number(vb.unitCost || 0);

    const target = updatedBatches.find((b) => b.id === vb.id);
    if (target) {
      target.remainingQty -= take;
    }

    newDeductions.push({
      id: `ded-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      orderId,
      productId,
      variantId,
      batchId: vb.id,
      qty: take,
      unitCost: Number(vb.unitCost || 0),
      createdAt: nowIso,
    });
  }

  localStorage.setItem(BATCHES_KEY, JSON.stringify(updatedBatches));
  const existingDeductions = getBatchDeductions();
  localStorage.setItem(DEDUCTIONS_KEY, JSON.stringify([...existingDeductions, ...newDeductions]));
  syncVariantStockFromBatches(productId, variantId);

  appendMovement({
    date: nowIso.split('T')[0],
    productId,
    variantId,
    sku,
    reference: orderId,
    qty: -qty,
    type: 'Sale',
  });

  return { ok: true, totalCost };
}

export function restoreBatchesForOrder(orderId: string): void {
  const deductions = getBatchDeductions();
  const orderDeductions = deductions.filter((d) => d.orderId === orderId);
  if (orderDeductions.length === 0) return;

  const batches = getBatches();
  const touchedPairs = new Set<string>();

  for (const ded of orderDeductions) {
    const target = batches.find((b) => b.id === ded.batchId);
    if (target) {
      target.remainingQty += ded.qty;
      touchedPairs.add(`${ded.productId}::${ded.variantId}::${target.sku}`);
    }
  }

  localStorage.setItem(BATCHES_KEY, JSON.stringify(batches));
  const today = new Date().toISOString().split('T')[0];

  for (const key of touchedPairs) {
    const [productId, variantId, sku] = key.split('::');
    syncVariantStockFromBatches(productId, variantId);
    const totalRestored = orderDeductions
      .filter((d) => d.productId === productId && d.variantId === variantId)
      .reduce((s, d) => s + d.qty, 0);
    appendMovement({
      date: today,
      productId,
      variantId,
      sku,
      reference: orderId,
      qty: totalRestored,
      type: 'Cancel Return',
    });
  }
}

export function adjustStock(input: {
  productId: string;
  variantId: string;
  sku: string;
  qtyDelta: number;
  reason: string;
  unitCost?: number;
}): { ok: true } | { ok: false; error: string } {
  if (!input.reason.trim()) {
    return { ok: false, error: 'Adjustment reason is required.' };
  }
  if (input.qtyDelta === 0) {
    return { ok: false, error: 'Adjustment quantity cannot be 0.' };
  }

  const today = new Date().toISOString().split('T')[0];
  if (input.qtyDelta > 0) {
    createBatchFromReceive({
      productId: input.productId,
      variantId: input.variantId,
      sku: input.sku,
      dateReceived: today,
      qty: input.qtyDelta,
      unitCost: Number(input.unitCost || 0),
      sourceRef: `ADJ-${Date.now()}`,
    });
    logActivity({
      module: 'Inventory',
      action: `Adjusted +${input.qtyDelta} for ${input.sku} (${input.reason.trim()})`,
      result: 'Success',
    });
    return { ok: true };
  }

  const res = deductStockFIFO(
    input.variantId,
    Math.abs(input.qtyDelta),
    `ADJ-${Date.now()}`,
    input.productId,
    input.sku
  );
  if (res.ok === false) return res;

  logActivity({
    module: 'Inventory',
    action: `Adjusted ${input.qtyDelta} for ${input.sku} (${input.reason.trim()})`,
    result: 'Success',
  });
  return { ok: true };
}
