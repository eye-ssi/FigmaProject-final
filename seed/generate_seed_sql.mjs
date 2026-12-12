import fs from 'fs';
import path from 'path';

const rawOutput = fs.readFileSync(
  'C:/Users/User/.gemini/antigravity/brain/56ee1f03-7ba5-44d3-938f-3f45e32aa88e/.system_generated/steps/1661/output.txt',
  'utf8'
);
const parsedOuter = JSON.parse(rawOutput);
const startIdx = parsedOuter.result.indexOf('[{"id"');
const endIdx = parsedOuter.result.indexOf('}]', startIdx) + 2;
const PRODUCTS = JSON.parse(parsedOuter.result.slice(startIdx, endIdx)).map((p) => ({
  id: p.id,
  name: p.name,
  category: p.category,
  price: Number(p.price),
  sku: p.sku,
  weight: p.weight || 'Standard',
}));

// Deterministic PRNG (Mulberry32)
let seed = 20261212;
function rand() {
  let t = (seed += 0x6d2b79f5);
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}
function pick(arr) {
  return arr[Math.floor(rand() * arr.length)];
}
function weightedPick(items, weights) {
  const total = weights.reduce((s, w) => s + w, 0);
  let r = rand() * total;
  for (let i = 0; i < items.length; i++) {
    r -= weights[i];
    if (r <= 0) return items[i];
  }
  return items[items.length - 1];
}
function esc(str) {
  return String(str).replace(/'/g, "''");
}

// Product popularity weights (Zipf-like: best sellers + long tail)
const productWeights = PRODUCTS.map((p, idx) => {
  const rank = idx + 1;
  const priceFactor = p.price > 10000 ? 0.25 : p.price > 3000 ? 0.6 : 1.3;
  return (1 / Math.pow(rank, 0.55)) * priceFactor;
});

const CITIES = [
  { city: 'Taguig', postal: '1634', addr: 'SEED-BGC High Street, Taguig' },
  { city: 'Makati', postal: '1200', addr: 'SEED-Ayala Ave, Makati' },
  { city: 'Quezon City', postal: '1100', addr: 'SEED-Katipunan Ave, Quezon City' },
  { city: 'Cebu City', postal: '6000', addr: 'SEED-IT Park, Cebu City' },
  { city: 'Davao City', postal: '8000', addr: 'SEED-J.P. Laurel Ave, Davao City' },
];

const CUSTOMERS = Array.from({ length: 25 }, (_, i) => {
  const num = String(i + 1).padStart(3, '0');
  const loc = CITIES[i % CITIES.length];
  return {
    id: `SEED-CUST-${num}`,
    name: `SEED-Customer ${num}`,
    email: `seed.customer${num}@example.invalid`,
    phone: `09000000${num.slice(1)}`,
    address: loc.addr,
    city: loc.city,
    postal_code: loc.postal,
  };
});

const COURIERS = ['J&T Express', 'LBC', 'Ninja Van', 'Lalamove', 'Own Delivery'];
const WALKIN_PAYMENTS = ['Cash', 'Cash', 'Cash', 'GCash', 'Maya', 'Card'];
const ONLINE_PAYMENTS = ['GCash', 'GCash', 'Maya', 'COD'];

const YEAR_COUNTS = [
  { year: 2023, count: 400, onlineProb: 0.40, maxMonth: 12, maxDayDec: 31 },
  { year: 2024, count: 475, onlineProb: 0.43, maxMonth: 12, maxDayDec: 31 },
  { year: 2025, count: 525, onlineProb: 0.46, maxMonth: 12, maxDayDec: 31 },
  { year: 2026, count: 600, onlineProb: 0.50, maxMonth: 12, maxDayDec: 12 },
];

function buildDayPool(year, maxMonth, maxDayDec) {
  const days = [];
  const weights = [];
  for (let m = 1; m <= maxMonth; m++) {
    const daysInMonth = new Date(Date.UTC(year, m, 0)).getUTCDate();
    const limitDay = m === 12 ? Math.min(daysInMonth, maxDayDec) : daysInMonth;
    for (let d = 1; d <= limitDay; d++) {
      const dt = new Date(Date.UTC(year, m - 1, d));
      const dow = dt.getUTCDay();
      let w = 1.0;
      if (m === 11 || m === 12) w *= 1.4; // +40% holiday peak
      if (m === 1 || m === 2) w *= 0.8;   // -20% post-holiday dip
      if (d === 15 || d === 30 || d === 31) w *= 1.5; // payday boost
      if (dow === 0 || dow === 6) w *= 1.25; // weekend boost
      days.push({ m, d, w });
      weights.push(w);
    }
  }
  return { days, weights };
}

function generateOrdersForYear({ year, count, onlineProb, maxMonth, maxDayDec }) {
  const { days, weights } = buildDayPool(year, maxMonth, maxDayDec);
  const orders = [];
  const cutoffRecent = new Date('2026-11-13T00:00:00+08:00').getTime();

  for (let i = 1; i <= count; i++) {
    const seq = String(i).padStart(4, '0');
    const orderId = `SEED-${year}-${seq}`;
    const day = weightedPick(days, weights);
    const isOnline = rand() < onlineProb;
    const hour = isOnline
      ? 9 + Math.floor(rand() * 13) // 09:00 - 21:59
      : 10 + Math.floor(rand() * 9); // 10:00 - 18:59
    const minute = Math.floor(rand() * 60);
    const second = Math.floor(rand() * 60);

    const mm = String(day.m).padStart(2, '0');
    const dd = String(day.d).padStart(2, '0');
    const hh = String(hour).padStart(2, '0');
    const mi = String(minute).padStart(2, '0');
    const ss = String(second).padStart(2, '0');
    const createdAt = `${year}-${mm}-${dd}T${hh}:${mi}:${ss}+08:00`;
    const ts = new Date(createdAt).getTime();

    // Status distribution
    let status;
    const sr = rand();
    if (ts >= cutoffRecent) {
      if (sr < 0.80) status = 'delivered';
      else if (sr < 0.86) status = 'refunded';
      else if (sr < 0.91) status = 'cancelled';
      else if (sr < 0.95) status = 'pending';
      else if (sr < 0.98) status = 'processing';
      else status = 'shipped';
    } else {
      if (sr < 0.85) status = 'delivered';
      else if (sr < 0.93) status = 'refunded';
      else status = 'cancelled';
    }

    // 1 to 3 items
    const lineRand = rand();
    const numLines = lineRand < 0.55 ? 1 : lineRand < 0.85 ? 2 : 3;
    const chosenIds = new Set();
    const items = [];
    for (let l = 0; l < numLines; l++) {
      let prod = weightedPick(PRODUCTS, productWeights);
      let tries = 0;
      while (chosenIds.has(prod.id) && tries < 10) {
        prod = weightedPick(PRODUCTS, productWeights);
        tries++;
      }
      chosenIds.add(prod.id);
      const qty = rand() < 0.78 ? 1 : rand() < 0.95 ? 2 : 3;
      items.push({
        productId: prod.id,
        productName: prod.name,
        variant: prod.weight || 'Standard',
        qty,
        price: prod.price,
      });
    }

    const subtotal = items.reduce((s, it) => s + it.qty * it.price, 0);
    const total = subtotal;
    const cust = pick(CUSTOMERS);
    const paymentMethod = isOnline ? pick(ONLINE_PAYMENTS) : pick(WALKIN_PAYMENTS);
    const courier = isOnline ? pick(COURIERS) : 'Walk-in (In-store)';
    const deliveryAddress = isOnline
      ? `${cust.address}, ${cust.city}`
      : 'SEED-Walk-in (In-store)';
    const gcashRef =
      paymentMethod === 'GCash' || paymentMethod === 'Maya'
        ? `SEED-REF-${year}${seq}`
        : '';
    const trackingNumber =
      isOnline && (status === 'shipped' || status === 'delivered' || status === 'refunded')
        ? `SEED-TRK-${year}${seq}`
        : '';

    orders.push({
      id: orderId,
      customer_id: cust.id,
      customer_name: cust.name,
      items,
      subtotal,
      total,
      status,
      payment_method: paymentMethod,
      gcash_ref: gcashRef,
      delivery_address: deliveryAddress,
      created_at: createdAt,
      courier,
      tracking_number: trackingNumber,
    });
  }
  return orders;
}

fs.mkdirSync('seed', { recursive: true });

// 1. Setup SQL (olap_seed_log + 25 SEED customers)
const custValues = CUSTOMERS.map(
  (c) =>
    `('${esc(c.id)}', '${esc(c.name)}', '${esc(c.email)}', '${esc(c.phone)}', '${esc(
      c.address
    )}', '${esc(c.city)}', '${esc(c.postal_code)}', 0, 0, '2023-01-01T08:00:00+08:00')`
).join(',\n  ');

const custLogValues = CUSTOMERS.map((c) => `('public.customers', '${esc(c.id)}')`).join(',\n  ');

const setupSql = `-- JACOH HAIR Seed Setup (Idempotent)
-- Creates olap_seed_log and inserts 25 tagged SEED customers.

BEGIN;

CREATE TABLE IF NOT EXISTS public.olap_seed_log (
  table_name text NOT NULL,
  row_id text NOT NULL,
  seeded_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (table_name, row_id)
);

INSERT INTO public.customers (id, name, email, phone, address, city, postal_code, total_orders, total_spent, created_at)
VALUES
  ${custValues}
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.olap_seed_log (table_name, row_id)
VALUES
  ${custLogValues}
ON CONFLICT (table_name, row_id) DO NOTHING;

COMMIT;
`;

fs.writeFileSync('seed/seed_jacoh_hair_00_setup.sql', setupSql, 'utf8');

const allYearFiles = [setupSql];
const summary = {};

for (const cfg of YEAR_COUNTS) {
  const orders = generateOrdersForYear(cfg);
  summary[cfg.year] = {
    count: orders.length,
    revenueDelivered: orders
      .filter((o) => o.status === 'delivered')
      .reduce((s, o) => s + o.total, 0),
    revenueRefunded: orders
      .filter((o) => o.status === 'refunded')
      .reduce((s, o) => s + o.total, 0),
  };

  const orderValues = orders
    .map(
      (o) =>
        `('${esc(o.id)}', '${esc(o.customer_id)}', '${esc(o.customer_name)}', '${esc(
          JSON.stringify(o.items)
        )}'::jsonb, ${o.subtotal.toFixed(2)}, ${o.total.toFixed(2)}, '${esc(o.status)}', '${esc(
          o.payment_method
        )}', '${esc(o.gcash_ref)}', '${esc(o.delivery_address)}', '${o.created_at}', '${esc(
          o.courier
        )}', '${esc(o.tracking_number)}')`
    )
    .join(',\n  ');

  const logValues = orders.map((o) => `('public.orders', '${esc(o.id)}')`).join(',\n  ');

  const yearSql = `-- JACOH HAIR Seed Orders for ${cfg.year} (${cfg.count} orders, idempotent)
BEGIN;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM public.olap_seed_log
    WHERE table_name = 'public.orders' AND row_id LIKE 'SEED-${cfg.year}-%'
    LIMIT 1
  ) THEN
    INSERT INTO public.orders (
      id, customer_id, customer_name, items, subtotal, total, status,
      payment_method, gcash_ref, delivery_address, created_at, courier, tracking_number
    )
    VALUES
      ${orderValues}
    ON CONFLICT (id) DO NOTHING;

    INSERT INTO public.olap_seed_log (table_name, row_id)
    VALUES
      ${logValues}
    ON CONFLICT (table_name, row_id) DO NOTHING;
  END IF;
END $$;

COMMIT;
`;
  fs.writeFileSync(`seed/seed_jacoh_hair_${cfg.year}.sql`, yearSql, 'utf8');
  allYearFiles.push(yearSql);
}

fs.writeFileSync('seed/seed_jacoh_hair.sql', allYearFiles.join('\n'), 'utf8');

const rollbackSql = `-- Rollback ONLY seeded rows recorded in public.olap_seed_log (FK-safe order)
BEGIN;

DELETE FROM public.orders
WHERE id IN (
  SELECT row_id FROM public.olap_seed_log WHERE table_name = 'public.orders'
);

DELETE FROM public.customers
WHERE id IN (
  SELECT row_id FROM public.olap_seed_log WHERE table_name = 'public.customers'
);

DELETE FROM public.olap_seed_log
WHERE row_id LIKE 'SEED-%';

COMMIT;
`;

fs.writeFileSync('seed/rollback_seed.sql', rollbackSql, 'utf8');

console.log('Generated SQL files successfully:', JSON.stringify(summary, null, 2));
