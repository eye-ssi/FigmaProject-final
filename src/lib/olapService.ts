import olapConfig from '../../olap/olap.config.json';
import { supabase } from './supabase';

export interface OlapLevel {
  id: string;
  label: string;
  column: string;
}

export interface OlapHierarchy {
  id: string;
  label: string;
  dimView: string;
  levels: OlapLevel[];
}

export interface OlapMeasure {
  id: string;
  label: string;
  column: string;
  aggregation: string;
  format: 'currency' | 'integer' | string;
  description: string;
}

export interface OlapMetadata {
  min_date: string | null;
  max_date: string | null;
  years: Array<{ year: string; order_count: number; net_revenue: number }>;
  dimension_values: Record<string, string[]>;
}

export interface OlapKpis {
  net_revenue: number;
  gross_revenue: number;
  refunded_amount: number;
  all_order_amount: number;
  order_count: number;
  completed_orders: number;
  units_sold: number;
  avg_order_value: number;
}

export interface OlapPivotCell {
  row_key: string;
  col_key: string;
  value: number;
  share_pct: number;
}

export interface OlapRowTotal {
  row_key: string;
  value: number;
  share_pct: number;
}

export interface OlapColTotal {
  col_key: string;
  value: number;
  share_pct: number;
}

export interface OlapTrendPoint {
  period: string;
  value: number;
  orders: number;
}

export interface OlapBreakdownPoint {
  label: string;
  value: number;
  share_pct: number;
}

export interface OlapQueryResult {
  row_dim: string;
  col_dim: string;
  measure: string;
  trend_level: string;
  grand_total: number;
  kpis: OlapKpis;
  pivot_cells: OlapPivotCell[];
  row_totals: OlapRowTotal[];
  col_totals: OlapColTotal[];
  time_trend: OlapTrendPoint[];
  dim_breakdown: OlapBreakdownPoint[];
}

export interface OlapSliceFilter {
  dimension: string;
  value: string;
}

export interface OlapQueryParams {
  rowDim: string;
  colDim: string;
  measure: string;
  slice?: OlapSliceFilter | null;
  dice: Record<string, string[]>;
  limit?: number;
}

export const OLAP_CONFIG = olapConfig;
export const OLAP_HIERARCHIES: OlapHierarchy[] = olapConfig.hierarchies;
export const OLAP_MEASURES: OlapMeasure[] = olapConfig.measures;

export const ALL_DIMENSIONS: Array<{
  id: string;
  label: string;
  hierarchyId: string;
  hierarchyLabel: string;
  levelIndex: number;
}> = OLAP_HIERARCHIES.flatMap((h) =>
  h.levels.map((l, idx) => ({
    id: l.id,
    label: `${h.label}: ${l.label}`,
    hierarchyId: h.id,
    hierarchyLabel: h.label,
    levelIndex: idx,
  }))
);

export function findHierarchyForDimension(dimId: string): {
  hierarchy: OlapHierarchy;
  levelIndex: number;
} | null {
  for (const h of OLAP_HIERARCHIES) {
    const idx = h.levels.findIndex((l) => l.id === dimId);
    if (idx !== -1) return { hierarchy: h, levelIndex: idx };
  }
  return null;
}

export function getNextDrillLevel(dimId: string): OlapLevel | null {
  const found = findHierarchyForDimension(dimId);
  if (!found) return null;
  const next = found.hierarchy.levels[found.levelIndex + 1];
  return next || null;
}

export function getPrevRollupLevel(dimId: string): OlapLevel | null {
  const found = findHierarchyForDimension(dimId);
  if (!found || found.levelIndex <= 0) return null;
  return found.hierarchy.levels[found.levelIndex - 1] || null;
}

export async function fetchOlapMetadata(): Promise<OlapMetadata> {
  try {
    const res = await fetch('/api/olap-query', { method: 'GET' });
    if (res.ok) {
      return (await res.json()) as OlapMetadata;
    }
  } catch {
    // Fallback to direct Supabase RPC when running Vite dev server without Vercel API
  }

  if (!supabase) {
    throw new Error('Supabase is not configured.');
  }

  const { data, error } = await supabase.rpc('olap_cube_metadata');
  if (error) throw new Error(error.message);
  return data as OlapMetadata;
}

export async function fetchOlapCube(params: OlapQueryParams): Promise<OlapQueryResult> {
  const payload = {
    rowDim: params.rowDim,
    colDim: params.colDim,
    measure: params.measure,
    slice: params.slice && params.slice.dimension && params.slice.value ? params.slice : {},
    dice: params.dice || {},
    limit: params.limit ?? 200,
  };

  try {
    const res = await fetch('/api/olap-query', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (res.ok) {
      return (await res.json()) as OlapQueryResult;
    }
  } catch {
    // Fallback to direct Supabase RPC when running Vite dev server without Vercel API
  }

  if (!supabase) {
    throw new Error('Supabase is not configured.');
  }

  const { data, error } = await supabase.rpc('olap_cube_query', {
    p_row_dim: payload.rowDim,
    p_col_dim: payload.colDim,
    p_measure: payload.measure,
    p_slice: payload.slice,
    p_dice: payload.dice,
    p_limit: payload.limit,
  });
  if (error) throw new Error(error.message);
  return data as OlapQueryResult;
}

export function formatMeasureValue(value: number, format: string): string {
  const num = Number(value || 0);
  if (format === 'currency') {
    return `₱${num.toLocaleString('en-PH', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;
  }
  return num.toLocaleString('en-PH');
}
