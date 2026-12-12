-- JACOH HAIR Seed Setup (Idempotent)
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
  ('SEED-CUST-001', 'SEED-Customer 001', 'seed.customer001@example.invalid', '0900000001', 'SEED-BGC High Street, Taguig', 'Taguig', '1634', 0, 0, '2023-01-01T08:00:00+08:00'),
  ('SEED-CUST-002', 'SEED-Customer 002', 'seed.customer002@example.invalid', '0900000002', 'SEED-Ayala Ave, Makati', 'Makati', '1200', 0, 0, '2023-01-01T08:00:00+08:00'),
  ('SEED-CUST-003', 'SEED-Customer 003', 'seed.customer003@example.invalid', '0900000003', 'SEED-Katipunan Ave, Quezon City', 'Quezon City', '1100', 0, 0, '2023-01-01T08:00:00+08:00'),
  ('SEED-CUST-004', 'SEED-Customer 004', 'seed.customer004@example.invalid', '0900000004', 'SEED-IT Park, Cebu City', 'Cebu City', '6000', 0, 0, '2023-01-01T08:00:00+08:00'),
  ('SEED-CUST-005', 'SEED-Customer 005', 'seed.customer005@example.invalid', '0900000005', 'SEED-J.P. Laurel Ave, Davao City', 'Davao City', '8000', 0, 0, '2023-01-01T08:00:00+08:00'),
  ('SEED-CUST-006', 'SEED-Customer 006', 'seed.customer006@example.invalid', '0900000006', 'SEED-BGC High Street, Taguig', 'Taguig', '1634', 0, 0, '2023-01-01T08:00:00+08:00'),
  ('SEED-CUST-007', 'SEED-Customer 007', 'seed.customer007@example.invalid', '0900000007', 'SEED-Ayala Ave, Makati', 'Makati', '1200', 0, 0, '2023-01-01T08:00:00+08:00'),
  ('SEED-CUST-008', 'SEED-Customer 008', 'seed.customer008@example.invalid', '0900000008', 'SEED-Katipunan Ave, Quezon City', 'Quezon City', '1100', 0, 0, '2023-01-01T08:00:00+08:00'),
  ('SEED-CUST-009', 'SEED-Customer 009', 'seed.customer009@example.invalid', '0900000009', 'SEED-IT Park, Cebu City', 'Cebu City', '6000', 0, 0, '2023-01-01T08:00:00+08:00'),
  ('SEED-CUST-010', 'SEED-Customer 010', 'seed.customer010@example.invalid', '0900000010', 'SEED-J.P. Laurel Ave, Davao City', 'Davao City', '8000', 0, 0, '2023-01-01T08:00:00+08:00'),
  ('SEED-CUST-011', 'SEED-Customer 011', 'seed.customer011@example.invalid', '0900000011', 'SEED-BGC High Street, Taguig', 'Taguig', '1634', 0, 0, '2023-01-01T08:00:00+08:00'),
  ('SEED-CUST-012', 'SEED-Customer 012', 'seed.customer012@example.invalid', '0900000012', 'SEED-Ayala Ave, Makati', 'Makati', '1200', 0, 0, '2023-01-01T08:00:00+08:00'),
  ('SEED-CUST-013', 'SEED-Customer 013', 'seed.customer013@example.invalid', '0900000013', 'SEED-Katipunan Ave, Quezon City', 'Quezon City', '1100', 0, 0, '2023-01-01T08:00:00+08:00'),
  ('SEED-CUST-014', 'SEED-Customer 014', 'seed.customer014@example.invalid', '0900000014', 'SEED-IT Park, Cebu City', 'Cebu City', '6000', 0, 0, '2023-01-01T08:00:00+08:00'),
  ('SEED-CUST-015', 'SEED-Customer 015', 'seed.customer015@example.invalid', '0900000015', 'SEED-J.P. Laurel Ave, Davao City', 'Davao City', '8000', 0, 0, '2023-01-01T08:00:00+08:00'),
  ('SEED-CUST-016', 'SEED-Customer 016', 'seed.customer016@example.invalid', '0900000016', 'SEED-BGC High Street, Taguig', 'Taguig', '1634', 0, 0, '2023-01-01T08:00:00+08:00'),
  ('SEED-CUST-017', 'SEED-Customer 017', 'seed.customer017@example.invalid', '0900000017', 'SEED-Ayala Ave, Makati', 'Makati', '1200', 0, 0, '2023-01-01T08:00:00+08:00'),
  ('SEED-CUST-018', 'SEED-Customer 018', 'seed.customer018@example.invalid', '0900000018', 'SEED-Katipunan Ave, Quezon City', 'Quezon City', '1100', 0, 0, '2023-01-01T08:00:00+08:00'),
  ('SEED-CUST-019', 'SEED-Customer 019', 'seed.customer019@example.invalid', '0900000019', 'SEED-IT Park, Cebu City', 'Cebu City', '6000', 0, 0, '2023-01-01T08:00:00+08:00'),
  ('SEED-CUST-020', 'SEED-Customer 020', 'seed.customer020@example.invalid', '0900000020', 'SEED-J.P. Laurel Ave, Davao City', 'Davao City', '8000', 0, 0, '2023-01-01T08:00:00+08:00'),
  ('SEED-CUST-021', 'SEED-Customer 021', 'seed.customer021@example.invalid', '0900000021', 'SEED-BGC High Street, Taguig', 'Taguig', '1634', 0, 0, '2023-01-01T08:00:00+08:00'),
  ('SEED-CUST-022', 'SEED-Customer 022', 'seed.customer022@example.invalid', '0900000022', 'SEED-Ayala Ave, Makati', 'Makati', '1200', 0, 0, '2023-01-01T08:00:00+08:00'),
  ('SEED-CUST-023', 'SEED-Customer 023', 'seed.customer023@example.invalid', '0900000023', 'SEED-Katipunan Ave, Quezon City', 'Quezon City', '1100', 0, 0, '2023-01-01T08:00:00+08:00'),
  ('SEED-CUST-024', 'SEED-Customer 024', 'seed.customer024@example.invalid', '0900000024', 'SEED-IT Park, Cebu City', 'Cebu City', '6000', 0, 0, '2023-01-01T08:00:00+08:00'),
  ('SEED-CUST-025', 'SEED-Customer 025', 'seed.customer025@example.invalid', '0900000025', 'SEED-J.P. Laurel Ave, Davao City', 'Davao City', '8000', 0, 0, '2023-01-01T08:00:00+08:00')
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.olap_seed_log (table_name, row_id)
VALUES
  ('public.customers', 'SEED-CUST-001'),
  ('public.customers', 'SEED-CUST-002'),
  ('public.customers', 'SEED-CUST-003'),
  ('public.customers', 'SEED-CUST-004'),
  ('public.customers', 'SEED-CUST-005'),
  ('public.customers', 'SEED-CUST-006'),
  ('public.customers', 'SEED-CUST-007'),
  ('public.customers', 'SEED-CUST-008'),
  ('public.customers', 'SEED-CUST-009'),
  ('public.customers', 'SEED-CUST-010'),
  ('public.customers', 'SEED-CUST-011'),
  ('public.customers', 'SEED-CUST-012'),
  ('public.customers', 'SEED-CUST-013'),
  ('public.customers', 'SEED-CUST-014'),
  ('public.customers', 'SEED-CUST-015'),
  ('public.customers', 'SEED-CUST-016'),
  ('public.customers', 'SEED-CUST-017'),
  ('public.customers', 'SEED-CUST-018'),
  ('public.customers', 'SEED-CUST-019'),
  ('public.customers', 'SEED-CUST-020'),
  ('public.customers', 'SEED-CUST-021'),
  ('public.customers', 'SEED-CUST-022'),
  ('public.customers', 'SEED-CUST-023'),
  ('public.customers', 'SEED-CUST-024'),
  ('public.customers', 'SEED-CUST-025')
ON CONFLICT (table_name, row_id) DO NOTHING;

COMMIT;
