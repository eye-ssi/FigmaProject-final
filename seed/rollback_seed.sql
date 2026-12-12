-- Rollback ONLY seeded rows recorded in public.olap_seed_log (FK-safe order)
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
