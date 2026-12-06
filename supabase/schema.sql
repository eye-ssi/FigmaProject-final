-- Strand & Co. by JACOH — Supabase Database Schema
-- Run this in your Supabase Dashboard -> SQL Editor

-- 1. Products
create table if not exists public.products (
  id text primary key,
  name text not null,
  description text not null default '',
  category text not null check (category in ('Shampoo', 'Conditioner', 'Oils', 'Styling', 'Tools')),
  price numeric(10, 2) not null,
  sku text not null unique,
  weight text not null default '',
  images jsonb not null default '[]'::jsonb,
  stock integer not null default 0,
  has_variants boolean not null default false,
  variants jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now()
);

-- 2. Customers
create table if not exists public.customers (
  id text primary key,
  name text not null,
  email text not null unique,
  phone text not null default '',
  address text not null default '',
  city text not null default '',
  postal_code text not null default '',
  total_orders integer not null default 0,
  total_spent numeric(12, 2) not null default 0,
  created_at timestamptz not null default now()
);

-- 3. Orders
create table if not exists public.orders (
  id text primary key,
  customer_id text not null references public.customers(id) on delete restrict,
  customer_name text not null,
  items jsonb not null default '[]'::jsonb,
  subtotal numeric(12, 2) not null,
  total numeric(12, 2) not null,
  status text not null default 'pending' check (status in ('pending', 'processing', 'shipped', 'delivered', 'cancelled')),
  payment_method text not null default 'GCash',
  gcash_ref text not null default '',
  delivery_address text not null default '',
  created_at timestamptz not null default now()
);

-- 4. Admin Users
create table if not exists public.admin_users (
  id text primary key,
  name text not null,
  email text not null unique,
  role text not null default 'staff' check (role in ('admin', 'manager', 'staff')),
  last_login timestamptz not null default now()
);

-- 5. Inventory
create table if not exists public.inventory (
  product_id text primary key references public.products(id) on delete cascade,
  sku text not null,
  current_stock integer not null default 0,
  reorder_level integer not null default 10,
  last_restocked timestamptz not null default now(),
  status text not null default 'ok' check (status in ('ok', 'low', 'critical'))
);

-- Enable Row Level Security (RLS)
alter table public.products enable row level security;
alter table public.customers enable row level security;
alter table public.orders enable row level security;
alter table public.admin_users enable row level security;
alter table public.inventory enable row level security;

-- Open policies for initial development (tighten for production auth)
create policy "Allow public read products" on public.products for select using (true);
create policy "Allow public write products" on public.products for all using (true) with check (true);

create policy "Allow public read customers" on public.customers for select using (true);
create policy "Allow public write customers" on public.customers for all using (true) with check (true);

create policy "Allow public read orders" on public.orders for select using (true);
create policy "Allow public write orders" on public.orders for all using (true) with check (true);

create policy "Allow public read admin_users" on public.admin_users for select using (true);
create policy "Allow public write admin_users" on public.admin_users for all using (true) with check (true);

create policy "Allow public read inventory" on public.inventory for select using (true);
create policy "Allow public write inventory" on public.inventory for all using (true) with check (true);
