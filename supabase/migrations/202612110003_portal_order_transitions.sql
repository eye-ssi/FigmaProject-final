alter table public.orders
  add column courier text not null default '',
  add column tracking_number text not null default '',
  drop constraint orders_status_check,
  add constraint orders_status_check check (status in ('pending','processing','shipped','delivered','cancelled','refunded'));

create function public.portal_change_order(token text, order_id text, prior_status text, next_status text,
  shipping_courier text default '', tracking text default '') returns void
language plpgsql security definer set search_path = '' as $$
begin
  perform private.portal_email(token);
  if next_status = 'shipped' and (nullif(trim(shipping_courier),'') is null or nullif(trim(tracking),'') is null) then
    raise exception 'Enter a courier and tracking number.';
  end if;
  update public.orders set status = next_status,
    courier = case when next_status = 'shipped' then trim(shipping_courier) else courier end,
    tracking_number = case when next_status = 'shipped' then trim(tracking) else tracking_number end
  where id = order_id and status = prior_status and (status,next_status) in (
    ('pending','processing'),('pending','cancelled'),('processing','shipped'),('processing','cancelled'),
    ('shipped','delivered'),('delivered','refunded'),('cancelled','refunded'));
  if not found then raise exception 'Order changed or this action is unavailable. Refresh and try again.'; end if;
end $$;
revoke all on function public.portal_change_order(text,text,text,text,text,text) from public;
grant execute on function public.portal_change_order(text,text,text,text,text,text) to anon,authenticated;
