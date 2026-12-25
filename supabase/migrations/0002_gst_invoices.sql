-- ProvenPath: a numbered GST invoice for every payment.
-- Run once after 0001, in the Supabase SQL editor (or `supabase db push`).
-- All money is in paise. No seller details live in this file: they are entered on invoices.html and kept in invoice_settings.

-- People who can see every invoice and edit the seller details. Add yourself once, after signing up on the site:
--   insert into public.admins select id from auth.users where email = 'you@example.com';
create table if not exists public.admins (
  user_id uuid primary key references auth.users (id) on delete cascade
);

create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = '' as
$$ select exists (select 1 from public.admins where user_id = auth.uid()) $$;

-- GST state codes (first two digits of a GSTIN). Same list as STATES in js/invoice.js.
create table if not exists public.gst_states (code text primary key, name text not null);
insert into public.gst_states (code, name) values
  ('01','Jammu and Kashmir'),('02','Himachal Pradesh'),('03','Punjab'),('04','Chandigarh'),('05','Uttarakhand'),('06','Haryana'),
  ('07','Delhi'),('08','Rajasthan'),('09','Uttar Pradesh'),('10','Bihar'),('11','Sikkim'),('12','Arunachal Pradesh'),('13','Nagaland'),
  ('14','Manipur'),('15','Mizoram'),('16','Tripura'),('17','Meghalaya'),('18','Assam'),('19','West Bengal'),('20','Jharkhand'),
  ('21','Odisha'),('22','Chhattisgarh'),('23','Madhya Pradesh'),('24','Gujarat'),('26','Dadra and Nagar Haveli and Daman and Diu'),
  ('27','Maharashtra'),('29','Karnataka'),('30','Goa'),('31','Lakshadweep'),('32','Kerala'),('33','Tamil Nadu'),('34','Puducherry'),
  ('35','Andaman and Nicobar Islands'),('36','Telangana'),('37','Andhra Pradesh'),('38','Ladakh')
on conflict (code) do nothing;

-- Format and check digit of a GSTIN.
create or replace function public.valid_gstin(g text) returns boolean
language plpgsql immutable set search_path = '' as $$
declare
  chars constant text := '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  total int := 0; v int;
begin
  if g !~ '^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z][1-9A-Z]Z[0-9A-Z]$' then return false; end if;
  for i in 1..14 loop
    v := (strpos(chars, substr(g, i, 1)) - 1) * (case when i % 2 = 1 then 1 else 2 end);
    total := total + v / 36 + v % 36;
  end loop;
  return substr(chars, (36 - total % 36) % 36 + 1, 1) = substr(g, 15, 1);
end $$;

-- Seller details printed on invoices: one row, edited by an admin on invoices.html.
create table if not exists public.invoice_settings (
  id boolean primary key default true check (id),
  active boolean not null default false,       -- invoices are issued only once this is on
  legal_name text not null,
  tagline text not null default '',
  address text not null,
  phone text not null default '',
  email text not null,
  gstin text not null check (public.valid_gstin(gstin)),
  pan text not null default '',
  signatory text not null default '',
  service_name text not null default 'Online Career Training and Coaching',
  sac text not null default '999293' check (sac ~ '^[0-9]{4,8}$'),
  gst_rate numeric(5,2) not null default 18 check (gst_rate between 0 and 40),
  -- PP/2026-27/0001. Two characters at most: GST invoice numbers may not be longer than 16.
  prefix text not null default 'PP' check (prefix ~ '^[A-Z0-9]{1,2}$'),
  updated_at timestamptz not null default now()
);

-- Who each learner's invoices are made out to. The state decides CGST + SGST or IGST.
create table if not exists public.billing_details (
  user_id uuid primary key references auth.users (id) on delete cascade,
  name text not null check (length(trim(name)) between 1 and 200),
  address text not null default '' check (length(address) <= 500),
  state_code text not null references public.gst_states (code),
  gstin text check (gstin is null or (public.valid_gstin(gstin) and left(gstin, 2) = state_code and length(trim(address)) > 0)),
  updated_at timestamptz not null default now()
);

-- Every payment received. A payment without an invoice shows on invoices.html with the reason in `error`.
-- Payments and invoices outlive a deleted account, because tax records have to be kept.
create table if not exists public.payments (
  id text primary key,                         -- Razorpay payment id, pay_...
  subscription_id text not null,
  user_id uuid references auth.users (id) on delete set null,
  plan text not null,
  amount bigint not null check (amount > 0),
  period_start timestamptz,
  period_end timestamptz,
  paid_at timestamptz not null,
  buyer jsonb not null,                        -- billing details at the time of payment, plus email
  error text,
  created_at timestamptz not null default now()
);
create index if not exists payments_user_idx on public.payments (user_id);

create table if not exists public.invoice_counters (
  prefix text not null, fy text not null, last int not null,
  primary key (prefix, fy)
);

create table if not exists public.invoices (
  id uuid primary key default gen_random_uuid(),
  number text not null unique check (length(number) <= 16),
  payment_id text not null unique references public.payments (id),
  user_id uuid references auth.users (id) on delete set null,
  issued_on date not null,
  seller jsonb not null,                       -- copies, so later edits never change an issued invoice
  buyer jsonb not null,
  plan text not null,
  period_start timestamptz,
  period_end timestamptz,
  paid_at timestamptz not null,
  gst_rate numeric(5,2) not null,
  taxable bigint not null,
  cgst bigint not null,
  sgst bigint not null,
  igst bigint not null,
  round_off bigint not null,
  total bigint not null check (total = taxable + cgst + sgst + igst + round_off),
  emailed_at timestamptz,
  created_at timestamptz not null default now()
);
create index if not exists invoices_user_idx on public.invoices (user_id);
create index if not exists invoices_issued_idx on public.invoices (issued_on);

-- An issued invoice is never changed or deleted. Only the link to a deleted account and the email date may change.
create or replace function public.keep_invoice() returns trigger
language plpgsql set search_path = '' as $$
begin
  if tg_op = 'DELETE' or (to_jsonb(new) - 'user_id' - 'emailed_at') is distinct from (to_jsonb(old) - 'user_id' - 'emailed_at') then
    raise exception 'An issued invoice cannot be changed or deleted.';
  end if;
  return new;
end $$;
drop trigger if exists keep_invoice on public.invoices;
create trigger keep_invoice before update or delete on public.invoices for each row execute function public.keep_invoice();

-- Issues the invoice for a payment, or returns the one it already has. Safe to call twice, also at the same moment.
-- The number comes from a counter row in the same transaction, so there are no gaps or repeats.
create or replace function public.issue_invoice(p_payment text) returns public.invoices
language plpgsql security definer set search_path = '' as $$
declare
  p public.payments; s public.invoice_settings; inv public.invoices; b jsonb;
  today date := (now() at time zone 'Asia/Kolkata')::date;
  start_year int; year_label text; n int; state text; home text;
  net bigint; c bigint := 0; i bigint := 0;
begin
  select * into p from public.payments where id = p_payment for update;
  if not found then raise exception 'Payment not found.'; end if;
  select * into inv from public.invoices where payment_id = p.id;
  if found then return inv; end if;

  select * into s from public.invoice_settings;
  if not found or not s.active then raise exception 'Automatic invoices are switched off.'; end if;

  b := p.buyer;
  if b ->> 'state_code' is null then            -- not known when they paid: use what they have saved since
    select b || jsonb_build_object('name', d.name, 'address', d.address, 'state_code', d.state_code, 'gstin', d.gstin)
      into b from public.billing_details d where d.user_id = p.user_id;
  end if;
  select g.name into state from public.gst_states g where g.code = b ->> 'state_code';
  if state is null then raise exception 'The student''s state is missing.'; end if;
  b := b || jsonb_build_object('state', state);
  select g.name into home from public.gst_states g where g.code = left(s.gstin, 2);

  -- The amount paid already contains the GST, so it is split out of the total.
  net := round(p.amount * 100 / (100 + s.gst_rate));
  if net >= 5000000 and coalesce(trim(b ->> 'address'), '') = '' then
    raise exception 'The student''s address is needed for an invoice of Rs 50,000 or more.';
  end if;
  if b ->> 'state_code' = left(s.gstin, 2) then c := round(net * s.gst_rate / 200); else i := round(net * s.gst_rate / 100); end if;

  start_year := extract(year from today)::int - (case when extract(month from today) < 4 then 1 else 0 end);
  year_label := start_year || '-' || lpad(((start_year + 1) % 100)::text, 2, '0');
  insert into public.invoice_counters as k (prefix, fy, last) values (s.prefix, year_label, 1)
    on conflict (prefix, fy) do update set last = k.last + 1 returning last into n;

  insert into public.invoices (number, payment_id, user_id, issued_on, seller, buyer, plan, period_start, period_end, paid_at,
                               gst_rate, taxable, cgst, sgst, igst, round_off, total)
  values (s.prefix || '/' || year_label || '/' || (case when n < 10000 then lpad(n::text, 4, '0') else n::text end),
          p.id, p.user_id, today,
          to_jsonb(s) - 'id' - 'active' - 'updated_at' || jsonb_build_object('state', home), b,
          p.plan, p.period_start, p.period_end, p.paid_at,
          s.gst_rate, net, c, c, i, p.amount - net - c - c - i, p.amount)
  returning * into inv;
  update public.payments set error = null where id = p.id;
  return inv;
end $$;
revoke all on function public.issue_invoice(text) from public;
do $$ begin
  -- Supabase grants new functions to these roles by default. Only the server functions may issue invoices.
  revoke all on function public.issue_invoice(text) from anon, authenticated;
  grant execute on function public.issue_invoice(text) to service_role;
end $$;

alter table public.admins enable row level security;
alter table public.gst_states enable row level security;
alter table public.invoice_settings enable row level security;
alter table public.billing_details enable row level security;
alter table public.payments enable row level security;
alter table public.invoice_counters enable row level security;   -- no policies: server only
alter table public.invoices enable row level security;

drop policy if exists "own admin row" on public.admins;
create policy "own admin row" on public.admins for select using (auth.uid() = user_id);
drop policy if exists "states read" on public.gst_states;
create policy "states read" on public.gst_states for select using (true);
drop policy if exists "admin settings" on public.invoice_settings;
create policy "admin settings" on public.invoice_settings for all using (public.is_admin()) with check (public.is_admin());
drop policy if exists "own billing details" on public.billing_details;
create policy "own billing details" on public.billing_details for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
drop policy if exists "admin payments read" on public.payments;
create policy "admin payments read" on public.payments for select using (public.is_admin());
drop policy if exists "invoices read" on public.invoices;
create policy "invoices read" on public.invoices for select using (auth.uid() = user_id or public.is_admin());

grant select on public.admins, public.gst_states, public.payments, public.invoices to authenticated;
grant select, insert, update, delete on public.invoice_settings, public.billing_details to authenticated;
grant all on public.admins, public.gst_states, public.invoice_settings, public.billing_details, public.payments, public.invoice_counters, public.invoices to service_role;
-- Explicit, because newer Supabase projects grant nothing by default. The policies and checks above run these as the signed-in user.
grant execute on function public.is_admin() to authenticated, service_role;
grant execute on function public.valid_gstin(text) to authenticated, service_role;
