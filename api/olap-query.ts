import { createClient } from '@supabase/supabase-js';
import olapConfig from '../olap/olap.config.json';

const ALLOWED_DIMENSIONS = new Set<string>(
  olapConfig.hierarchies.flatMap((h) => h.levels.map((l) => l.id))
);
const ALLOWED_MEASURES = new Set<string>(olapConfig.measures.map((m) => m.id));

function sanitizeStringArray(val: unknown): string[] {
  if (!Array.isArray(val)) return [];
  return val
    .filter((v): v is string => typeof v === 'string' && v.trim().length > 0)
    .slice(0, 100);
}

export default async function handler(req: any, res: any) {
  const supabaseUrl = process.env.VITE_SUPABASE_URL || process.env.SUPABASE_URL;
  const supabaseKey =
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    process.env.VITE_SUPABASE_PUBLISHABLE_KEY ||
    process.env.VITE_SUPABASE_ANON_KEY;

  if (!supabaseUrl || !supabaseKey) {
    return res.status(500).json({ error: 'Supabase environment variables are not configured.' });
  }

  const supabase = createClient(supabaseUrl, supabaseKey);
  res.setHeader('Cache-Control', 'private, max-age=15, stale-while-revalidate=30');

  if (req.method === 'GET') {
    const { data, error } = await supabase.rpc('olap_cube_metadata');
    if (error) {
      return res.status(500).json({ error: error.message });
    }
    return res.status(200).json(data);
  }

  if (req.method === 'POST') {
    const body = req.body || {};
    const rowDim =
      typeof body.rowDim === 'string' && ALLOWED_DIMENSIONS.has(body.rowDim)
        ? body.rowDim
        : 'year';
    const colDim =
      typeof body.colDim === 'string' && ALLOWED_DIMENSIONS.has(body.colDim)
        ? body.colDim
        : 'category';
    const measure =
      typeof body.measure === 'string' && ALLOWED_MEASURES.has(body.measure)
        ? body.measure
        : 'net_revenue';

    const sliceInput = body.slice && typeof body.slice === 'object' ? body.slice : {};
    const slice =
      typeof sliceInput.dimension === 'string' &&
      ALLOWED_DIMENSIONS.has(sliceInput.dimension) &&
      typeof sliceInput.value === 'string' &&
      sliceInput.value.trim().length > 0
        ? { dimension: sliceInput.dimension, value: sliceInput.value.trim() }
        : {};

    const diceInput = body.dice && typeof body.dice === 'object' ? body.dice : {};
    const dice: Record<string, string[]> = {};
    for (const [key, val] of Object.entries(diceInput)) {
      if (ALLOWED_DIMENSIONS.has(key)) {
        const arr = sanitizeStringArray(val);
        if (arr.length > 0) dice[key] = arr;
      }
    }

    const limit = Math.max(1, Math.min(Number(body.limit || 200), 500));

    const { data, error } = await supabase.rpc('olap_cube_query', {
      p_row_dim: rowDim,
      p_col_dim: colDim,
      p_measure: measure,
      p_slice: slice,
      p_dice: dice,
      p_limit: limit,
    });

    if (error) {
      return res.status(500).json({ error: error.message });
    }
    return res.status(200).json(data);
  }

  return res.status(405).json({ error: 'Method not allowed' });
}
