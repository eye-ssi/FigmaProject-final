create schema if not exists private;
create table private.store_admin_emails (email text primary key check (email = lower(email)));
revoke all on private.store_admin_emails from public, anon, authenticated;
create function public.is_store_admin() returns boolean language sql stable security definer set search_path = '' as $$
  select exists(select 1 from private.store_admin_emails a join auth.users u on lower(u.email) = a.email
    where u.id = auth.uid() and u.email_confirmed_at is not null)
$$;
drop policy if exists "Allow public read customers" on public.customers;
drop policy if exists "Allow public write customers" on public.customers;
drop policy if exists "Allow public read orders" on public.orders;
drop policy if exists "Allow public write orders" on public.orders;
create policy staff_read_orders on public.orders for select to authenticated using (public.is_store_admin());
create policy staff_read_customers on public.customers for select to authenticated using (public.is_store_admin());
create table public.inquiries (
  id uuid primary key default gen_random_uuid(), customer text not null, product text not null,
  message text not null, date timestamptz not null default now(), status text not null default 'Open',
  "replyText" text, "repliedAt" timestamptz, "repliedBy" text
);
alter table public.inquiries enable row level security;
revoke all on public.inquiries from anon,authenticated;
grant insert(customer,product,message) on public.inquiries to anon,authenticated;
grant select,update(status,"replyText","repliedAt","repliedBy") on public.inquiries to authenticated;
create policy submit_questions on public.inquiries for insert to anon,authenticated with check
  (length(trim(customer)) between 1 and 200 and length(trim(message)) between 1 and 2000 and length(product)<=300);
create policy staff_read_questions on public.inquiries for select to authenticated using (public.is_store_admin());
create policy staff_answer_questions on public.inquiries for update to authenticated using (public.is_store_admin());
create function public.submit_store_order(order_id text, buyer text, email_address text, phone_number text,
  address_text text, reference_text text, lines jsonb) returns void language plpgsql security definer set search_path='' as $$
declare cid text; amount numeric;
begin
  if nullif(trim(buyer),'') is null or nullif(trim(email_address),'') is null or nullif(trim(address_text),'') is null
    or nullif(trim(reference_text),'') is null or jsonb_typeof(lines) is distinct from 'array'
    or jsonb_array_length(lines) not between 1 and 200 then raise exception 'Invalid order'; end if;
  if exists(select 1 from jsonb_to_recordset(lines) as i(qty integer, price numeric)
    where qty is null or qty<1 or price is null or price<0) then raise exception 'Invalid items'; end if;
  select sum(qty*price) into amount from jsonb_to_recordset(lines) as i(qty integer, price numeric);
  insert into public.customers(id,name,email,phone,address) values(gen_random_uuid()::text,buyer,lower(trim(email_address)),phone_number,address_text)
    on conflict(email) do nothing;
  select id into strict cid from public.customers where email=lower(trim(email_address));
  insert into public.orders(id,customer_id,customer_name,items,subtotal,total,gcash_ref,delivery_address)
    values(order_id,cid,buyer,lines,amount,amount,reference_text,address_text);
end $$;
revoke all on function public.submit_store_order(text,text,text,text,text,text,jsonb) from public;
grant execute on function public.submit_store_order(text,text,text,text,text,text,jsonb) to anon,authenticated;
