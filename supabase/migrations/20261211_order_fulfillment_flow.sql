-- Additive migration: Order fulfillment workflow, order_items, and stock_logs
-- Run this in Supabase Dashboard -> SQL Editor

-- 1. Extend public.orders with fulfillment columns
alter table public.orders
  add column if not exists order_status text not null default 'pending'
    check (order_status in ('pending', 'accepted', 'preparing', 'ready_for_delivery', 'completed', 'rejected', 'cancelled')),
  add column if not exists accepted_by text,
  add column if not exists accepted_at timestamptz,
  add column if not exists rejection_reason text;

create index if not exists idx_orders_order_status
  on public.orders (order_status);

-- 2. Normalized order_items table
create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id text not null references public.orders(id) on delete cascade,
  product_id text not null references public.products(id) on delete restrict,
  variant_id text,
  variant_label text not null default '',
  quantity integer not null check (quantity > 0),
  price_at_purchase numeric(10, 2) not null check (price_at_purchase >= 0),
  subtotal numeric(12, 2) not null check (subtotal >= 0),
  created_at timestamptz not null default now()
);

create index if not exists idx_order_items_order_id on public.order_items (order_id);

-- 3. Inventory / Stock change log table
create table if not exists public.stock_logs (
  id uuid primary key default gen_random_uuid(),
  product_id text not null references public.products(id) on delete cascade,
  variant_id text,
  change_quantity integer not null,
  reason text not null,
  order_id text references public.orders(id) on delete set null,
  user_id text,
  created_at timestamptz not null default now()
);

create index if not exists idx_stock_logs_product_id on public.stock_logs (product_id);
create index if not exists idx_stock_logs_order_id on public.stock_logs (order_id);

-- RLS policies
alter table public.order_items enable row level security;
alter table public.stock_logs enable row level security;

create policy "Allow public read order_items" on public.order_items for select using (true);
create policy "Allow public write order_items" on public.order_items for all using (true) with check (true);

create policy "Allow public read stock_logs" on public.stock_logs for select using (true);
create policy "Allow public write stock_logs" on public.stock_logs for all using (true) with check (true);

-- 4. Atomic transaction function to accept an order and deduct stock
create or replace function public.accept_online_order(
  p_order_id text,
  p_user_id text
)
returns jsonb
language plpgsql
security definer
as $$
declare
  v_order record;
  v_item record;
  v_product record;
begin
  -- Lock order row to prevent double-acceptance
  select * into v_order
  from public.orders
  where id = p_order_id
  for update;

  if not found then
    return jsonb_build_object('ok', false, 'error', 'Order not found.');
  end if;

  if v_order.order_status <> 'pending' then
    return jsonb_build_object('ok', false, 'error', 'Order has already been processed.');
  end if;

  -- Check and deduct stock for each item
  for v_item in
    select * from public.order_items where order_id = p_order_id
  loop
    select * into v_product
    from public.products
    where id = v_item.product_id
    for update;

    if not found then
      raise exception 'Product % not found.', v_item.product_id;
    end if;

    if v_product.stock < v_item.quantity then
      raise exception 'Insufficient stock for % (available: %, requested: %).',
        v_product.name, v_product.stock, v_item.quantity;
    end if;

    update public.products
    set stock = stock - v_item.quantity
    where id = v_item.product_id;

    insert into public.stock_logs (product_id, variant_id, change_quantity, reason, order_id, user_id)
    values (v_item.product_id, v_item.variant_id, -v_item.quantity, 'order_accepted', p_order_id, p_user_id);
  end loop;

  update public.orders
  set order_status = 'accepted',
      status = 'processing',
      accepted_by = p_user_id,
      accepted_at = now()
  where id = p_order_id;

  return jsonb_build_object('ok', true);
exception
  when others then
    return jsonb_build_object('ok', false, 'error', sqlerrm);
end;
$$;
