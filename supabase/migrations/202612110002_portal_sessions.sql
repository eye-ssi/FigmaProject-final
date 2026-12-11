drop policy staff_read_orders on public.orders;
drop policy staff_read_customers on public.customers;
drop policy staff_read_questions on public.inquiries;
drop policy staff_answer_questions on public.inquiries;
drop function public.is_store_admin();
drop table private.store_admin_emails;
create extension if not exists pgcrypto with schema extensions;
create table private.portal_accounts(email text primary key, password_hash text not null);
create table private.portal_sessions(token_hash bytea primary key, email text not null references private.portal_accounts, expires_at timestamptz not null);
revoke all on private.portal_accounts,private.portal_sessions from public,anon,authenticated;
create function public.portal_sign_in(login_email text, login_password text) returns text language plpgsql security definer set search_path='' as $$
declare account private.portal_accounts; token text;
begin
 select * into account from private.portal_accounts where email=lower(trim(login_email));
 if account.email is null or login_password is null or account.password_hash <> extensions.crypt(login_password,account.password_hash) then raise exception 'Invalid login'; end if;
 token := encode(extensions.gen_random_bytes(32),'hex');
 delete from private.portal_sessions where expires_at < now();
 insert into private.portal_sessions values(extensions.digest(token,'sha256'),account.email,now()+interval '8 hours');
 return token;
end $$;
create function private.portal_email(token text) returns text language plpgsql stable security definer set search_path='' as $$
declare who text;
begin
 select email into who from private.portal_sessions where token_hash=extensions.digest(token,'sha256') and expires_at>now();
 if who is null then raise exception 'Portal login required' using errcode='28000'; end if;
 return who;
end $$;
create function public.portal_sign_out(token text) returns void language sql security definer set search_path='' as $$
 delete from private.portal_sessions where token_hash=extensions.digest(token,'sha256');
$$;
create function public.portal_orders(token text) returns setof public.orders language plpgsql stable security definer set search_path='' as $$
begin perform private.portal_email(token); return query select * from public.orders; end $$;
create function public.portal_inquiries(token text) returns setof public.inquiries language plpgsql stable security definer set search_path='' as $$
begin perform private.portal_email(token); return query select * from public.inquiries; end $$;
create function public.portal_reply(token text, inquiry_id uuid, reply text) returns void language plpgsql security definer set search_path='' as $$
declare who text := private.portal_email(token);
begin
 if length(trim(reply)) not between 1 and 4000 or reply is null then raise exception 'Invalid reply'; end if;
 update public.inquiries set status='Replied',"replyText"=trim(reply),"repliedBy"=who,"repliedAt"=now() where id=inquiry_id and status='Open';
 if not found then raise exception 'Inquiry already updated'; end if;
end $$;