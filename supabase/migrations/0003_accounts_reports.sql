-- ProvenPath: AVRM's accounts, for the owner's private reports page (reports.html).
-- Run once after 0002, in the Supabase SQL editor (or `supabase db push`).
-- Holds a copy of the accounts workbook, replaced each time an admin loads the file. Student invoices are not copied
-- here: they are already in public.invoices, so each figure has one source. Money is in paise.
-- `fy` is the year the financial year starts in: 2026 means April 2026 to March 2027.

create table if not exists public.acc_years (
  fy int primary key check (fy between 2020 and 2100),
  reverse_rate numeric(5,2) not null check (reverse_rate between 0 and 40),
  file_name text not null,
  loaded_at timestamptz not null default now()
);

create table if not exists public.acc_income (
  fy int not null references public.acc_years (fy) on delete cascade,
  number text not null,
  date date not null check (date >= make_date(fy, 4, 1) and date < make_date(fy + 1, 4, 1)),
  customer text not null, gstin text,
  line text not null check (line in ('Placements', 'ProvenPath', 'Advisory and training', 'Other')),
  what text, sac text,
  taxable bigint not null, rate numeric(5,2) not null,
  cgst bigint not null, sgst bigint not null, igst bigint not null, round_off bigint not null,
  due date, tds bigint not null, source text, notes text,
  primary key (fy, number)
);

create table if not exists public.acc_expenses (
  fy int not null references public.acc_years (fy) on delete cascade,
  number text not null,
  date date not null check (date >= make_date(fy, 4, 1) and date < make_date(fy + 1, 4, 1)),
  supplier text not null, gstin text,
  type text not null, line text, what text,
  taxable bigint not null, cgst bigint not null, sgst bigint not null, igst bigint not null,
  reverse_charge text check (reverse_charge in ('Yes', 'No', 'Check')),
  claim text check (claim in ('Yes', 'No', 'Check')),
  source text, notes text,
  primary key (fy, number)
);

create table if not exists public.acc_bank (
  fy int not null references public.acc_years (fy) on delete cascade,
  row int not null,
  date date not null check (date >= make_date(fy, 4, 1) and date < make_date(fy + 1, 4, 1)),
  account text, details text, kind text not null, pays_for text,
  money_in bigint not null check (money_in >= 0), money_out bigint not null check (money_out >= 0),
  reference text, source text,
  primary key (fy, row)
);

-- Open questions from the workbook's "To confirm" sheet.
create table if not exists public.acc_questions (
  fy int not null references public.acc_years (fy) on delete cascade,
  row int not null,
  who text, question text not null, why text,
  primary key (fy, row)
);

-- Only admins can read or write any of it.
do $$ declare t text; begin
  foreach t in array array['acc_years', 'acc_income', 'acc_expenses', 'acc_bank', 'acc_questions'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('drop policy if exists "admin only" on public.%I', t);
    execute format('create policy "admin only" on public.%I for all using (public.is_admin()) with check (public.is_admin())', t);
    execute format('revoke all on public.%I from anon', t);
    execute format('grant select, insert, update, delete on public.%I to authenticated', t);
  end loop;
end $$;

-- Replaces one year's copy in a single step: if any row is wrong, the earlier copy stays as it was.
-- Runs with the caller's own rights, so the policies above apply.
-- Income rows that are website invoices are left out. Returns how many.
create or replace function public.load_accounts(p jsonb) returns int
language plpgsql security invoker set search_path = '' as $$
declare y int := (p ->> 'fy')::int; skipped int;
begin
  if not public.is_admin() then raise exception 'Only an admin can load the accounts.'; end if;
  delete from public.acc_years where fy = y;
  insert into public.acc_years (fy, reverse_rate, file_name) values (y, (p ->> 'reverse_rate')::numeric, p ->> 'file_name');
  select count(*) into skipped from jsonb_populate_recordset(null::public.acc_income, p -> 'income') r
    where exists (select 1 from public.invoices i where i.number = r.number);
  insert into public.acc_income select r.* from jsonb_populate_recordset(null::public.acc_income, p -> 'income') r
    where not exists (select 1 from public.invoices i where i.number = r.number);
  insert into public.acc_expenses select r.* from jsonb_populate_recordset(null::public.acc_expenses, p -> 'expenses') r;
  insert into public.acc_bank select r.* from jsonb_populate_recordset(null::public.acc_bank, p -> 'bank') r;
  insert into public.acc_questions select r.* from jsonb_populate_recordset(null::public.acc_questions, p -> 'questions') r;
  return skipped;
end $$;
revoke all on function public.load_accounts(jsonb) from public, anon;
grant execute on function public.load_accounts(jsonb) to authenticated;
