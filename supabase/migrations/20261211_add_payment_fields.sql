-- Additive migration: Payment & Order Type fields on public.orders
-- Run this in Supabase Dashboard -> SQL Editor

alter table public.orders
  add column if not exists payment_status text not null default 'pending'
    check (payment_status in ('pending', 'paid', 'failed', 'cancelled', 'refunded')),
  add column if not exists payment_reference text,
  add column if not exists amount_paid numeric(12, 2),
  add column if not exists paid_at timestamptz,
  add column if not exists order_type text not null default 'online'
    check (order_type in ('online', 'walk_in'));

-- Normalize payment_method constraint if desired (supports gcash, maya, cod, cash)
-- Existing rows with 'GCash' can be normalized safely:
update public.orders
set payment_method = lower(payment_method)
where payment_method in ('GCash', 'Maya', 'COD', 'Cash');

alter table public.orders
  drop constraint if exists orders_payment_method_check;

alter table public.orders
  add constraint orders_payment_method_check
    check (lower(payment_method) in ('gcash', 'maya', 'cod', 'cash', 'cash on delivery', 'card', 'bank transfer'));

create index if not exists idx_orders_payment_reference
  on public.orders (payment_reference)
  where payment_reference is not null;

create index if not exists idx_orders_payment_status
  on public.orders (payment_status);
