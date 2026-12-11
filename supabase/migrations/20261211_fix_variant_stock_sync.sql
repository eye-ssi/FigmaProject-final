-- One-time data sync migration: ensure products.stock equals sum of variant stocks
-- Run in Supabase Dashboard -> SQL Editor

-- Preview any mismatched products first:
-- select id, name, stock,
--   (select coalesce(sum((v->>'stock')::int), 0) from jsonb_array_elements(variants) as v) as variant_sum
-- from public.products
-- where jsonb_array_length(variants) > 0;

update public.products p
set stock = coalesce(
  (select sum((v->>'stock')::int) from jsonb_array_elements(p.variants) as v),
  p.stock
)
where jsonb_array_length(p.variants) > 0
  and p.stock <> coalesce(
    (select sum((v->>'stock')::int) from jsonb_array_elements(p.variants) as v),
    p.stock
  );
