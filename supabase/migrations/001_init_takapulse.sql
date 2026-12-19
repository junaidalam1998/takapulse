-- 1. PROFILES TABLE (Extends Supabase auth.users)
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  has_tin boolean not null default true,
  telegram_chat_id text,
  push_subscription jsonb,
  daily_digest_enabled boolean not null default true,
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

create policy "Users can view own profile"
  on public.profiles for select
  using (auth.uid() = id);

create policy "Users can update own profile"
  on public.profiles for update
  using (auth.uid() = id);

-- Auto-create profile row on signup
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, email)
  values (new.id, new.email);
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- 2. STOCKS_MASTER TABLE (Live & EOD DSE Data)
create table public.stocks_master (
  ticker text primary key,
  company_name text not null,
  sector text not null,
  ltp numeric(10,2) not null,
  ycp numeric(10,2) not null,
  change_percent numeric(6,2) not null default 0,
  volume bigint not null default 0,
  circuit_upper numeric(10,2) not null,
  circuit_lower numeric(10,2) not null,
  dividend_yield numeric(5,2),
  updated_at timestamptz not null default now()
);

alter table public.stocks_master enable row level security;

create policy "Anyone can read stocks_master"
  on public.stocks_master for select
  using (true);

-- 3. USER_ALERTS TABLE (Watchlist, Break-Even & Triggers)
create table public.user_alerts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  ticker text not null references public.stocks_master(ticker) on delete cascade,
  buy_price numeric(10,2),
  condition text not null check (condition in ('ABOVE', 'BELOW', 'DROP_PERCENT', 'CIRCUIT_HIT')),
  target_value numeric(10,2) not null,
  channels text[] not null default array['email'],
  is_active boolean not null default true,
  is_triggered boolean not null default false,
  triggered_at timestamptz,
  created_at timestamptz not null default now()
);

alter table public.user_alerts enable row level security;

create policy "Users manage own alerts"
  on public.user_alerts for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- 4. DAILY_REPORTS TABLE (3:00 PM BST 1-Page Market Digest)
create table public.daily_reports (
  report_date date primary key,
  dsex_index numeric(10,2) not null,
  dsex_change numeric(8,2) not null,
  total_turnover_cr numeric(12,2) not null,
  summary_json jsonb not null,
  created_at timestamptz not null default now()
);

alter table public.daily_reports enable row level security;

create policy "Anyone can read daily_reports"
  on public.daily_reports for select
  using (true);

-- 5. MACRO_RATES TABLE (Bangladesh Fixed-Income Benchmarks)
create table public.macro_rates (
  id serial primary key,
  tbill_91d numeric(5,2) not null,
  tbill_182d numeric(5,2) not null,
  tbill_364d numeric(5,2) not null,
  avg_bank_fdr numeric(5,2) not null,
  effective_date date not null default current_date
);

alter table public.macro_rates enable row level security;

create policy "Anyone can read macro_rates"
  on public.macro_rates for select
  using (true);

-- INITIAL SEED DATA (Macro Rates & 5 Sample DSE Stocks)
insert into public.macro_rates (tbill_91d, tbill_182d, tbill_364d, avg_bank_fdr)
values (10.75, 11.10, 11.35, 9.50);

insert into public.stocks_master (ticker, company_name, sector, ltp, ycp, change_percent, volume, circuit_upper, circuit_lower, dividend_yield)
values
  ('GP', 'Grameenphone Ltd.', 'Telecommunication', 324.50, 320.00, 1.41, 412500, 352.00, 288.00, 6.80),
  ('SQURPHARMA', 'Square Pharmaceuticals PLC', 'Pharmaceuticals', 218.40, 219.00, -0.27, 685200, 240.90, 197.10, 5.10),
  ('BATBC', 'British American Tobacco BD', 'Food & Allied', 385.00, 382.50, 0.65, 194300, 420.70, 344.30, 7.20),
  ('BRACBANK', 'BRAC Bank PLC', 'Bank', 51.20, 49.80, 2.81, 1840000, 54.70, 44.90, 3.90),
  ('ROBI', 'Robi Axiata PLC', 'Telecommunication', 28.40, 28.90, -1.73, 2150000, 31.70, 26.10, 3.50);
