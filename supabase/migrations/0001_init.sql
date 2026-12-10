-- CAMPO LIGA — showcase storefront schema (Supabase / PostgreSQL).
-- Money is stored as integer kuruş (1 TRY = 100 kuruş), tax included.
-- 100,000 kuruş = 1,000 TRY free-shipping threshold; 6,000 kuruş = 60 TRY flat.
-- Run with: supabase db push (or psql -f).

create extension if not exists pgcrypto;

-- ---------------------------------------------------------------------------
-- Types & enums
-- ---------------------------------------------------------------------------
do $$ begin
  create type public.app_role as enum ('customer', 'admin');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.product_category as enum ('men', 'women', 'kids');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.product_version as enum ('fan', 'player');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.kit_type as enum ('home', 'away', 'third');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.order_status as enum (
    'pending_payment', 'confirmed', 'processing', 'shipped',
    'in_transit', 'delivered', 'cancelled', 'expired', 'needs_refund'
  );
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.shipment_stage as enum ('confirmed', 'processing', 'shipped', 'in_transit', 'delivered');
exception when duplicate_object then null; end $$;

-- ---------------------------------------------------------------------------
-- Profiles (auth.users mirror)
-- ---------------------------------------------------------------------------
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text not null,
  full_name text not null default '',
  role public.app_role not null default 'customer',
  created_at timestamptz not null default now()
);

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'admin'
  );
$$;

revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to authenticated, service_role;

-- Role can only be changed by service_role / SQL editor, never by the user.
create or replace function public.protect_profile_role()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if auth.uid() is not null and new.role <> old.role then
    raise exception 'PROFILE_ROLE_IMMUTABLE';
  end if;
  return new;
end;
$$;

drop trigger if exists profiles_protect_role on public.profiles;
create trigger profiles_protect_role
  before update on public.profiles
  for each row execute function public.protect_profile_role();

-- Auto-create a profile for every Supabase Auth signup.
do $$
begin
  if exists (
    select 1 from information_schema.tables
    where table_schema = 'auth' and table_name = 'users'
  ) then
    execute $fn$
      create or replace function public.handle_new_user()
      returns trigger
      language plpgsql
      security definer
      set search_path = public
      as $body$
      begin
        insert into public.profiles (id, email, full_name)
        values (
          new.id,
          coalesce(new.email, ''),
          coalesce(new.raw_user_meta_data ->> 'full_name', '')
        )
        on conflict (id) do nothing;
        return new;
      end;
      $body$;
    $fn$;
    drop trigger if exists on_auth_user_created on auth.users;
    create trigger on_auth_user_created
      after insert on auth.users
      for each row execute function public.handle_new_user();
  end if;
end $$;

-- ---------------------------------------------------------------------------
-- Catalog
-- ---------------------------------------------------------------------------
create table if not exists public.clubs (
  slug text primary key,
  short_code text not null check (char_length(short_code) between 2 and 4),
  name_ar text not null,
  name_tr text not null,
  city_ar text not null,
  city_tr text not null,
  primary_hex text not null check (primary_hex ~ '^#[0-9A-Fa-f]{6}$'),
  secondary_hex text not null check (secondary_hex ~ '^#[0-9A-Fa-f]{6}$'),
  tier smallint not null default 3 check (tier between 1 and 3)
);

create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  club_slug text not null references public.clubs (slug) on update cascade,
  kit public.kit_type not null,
  season text not null default '2026/27',
  name_ar text not null,
  name_tr text not null,
  image_path text not null,
  featured boolean not null default false,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  unique (club_slug, kit, season)
);

create index if not exists products_club_idx on public.products (club_slug);
create index if not exists products_active_idx on public.products (active) where active;

create table if not exists public.product_variants (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products (id) on delete cascade,
  sku text not null unique,
  category public.product_category not null,
  version public.product_version not null,
  size text not null,
  price_kurus integer not null check (price_kurus > 0),
  stock_qty integer not null default 0 check (stock_qty >= 0),
  reserved_qty integer not null default 0 check (reserved_qty >= 0),
  updated_at timestamptz not null default now(),
  check (reserved_qty <= stock_qty),
  check (
    (category = 'kids' and size in ('6-7Y', '8-9Y', '10-11Y', '12-13Y'))
    or (category <> 'kids' and size in ('S', 'M', 'L', 'XL', 'XXL'))
  )
);

create index if not exists variants_product_idx on public.product_variants (product_id);
create index if not exists variants_stock_idx on public.product_variants (sku, stock_qty, reserved_qty);

create or replace function public.touch_variant()
returns trigger
language plpgsql
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

drop trigger if exists variants_touch on public.product_variants;
create trigger variants_touch
  before update on public.product_variants
  for each row execute function public.touch_variant();

-- ---------------------------------------------------------------------------
-- Addresses
-- ---------------------------------------------------------------------------
create table if not exists public.addresses (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  full_name text not null,
  phone text not null,
  city text not null,
  district text not null,
  address_line text not null,
  postal_code text,
  is_default boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists addresses_user_idx on public.addresses (user_id);

-- ---------------------------------------------------------------------------
-- Orders
-- ---------------------------------------------------------------------------
create sequence if not exists public.order_number_seq start 10001;
create sequence if not exists public.tracking_seq start 1000;

create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  order_number bigint not null unique default nextval('public.order_number_seq'),
  user_id uuid references public.profiles (id) on delete set null,
  email text not null,
  status public.order_status not null default 'pending_payment',
  subtotal_kurus integer not null check (subtotal_kurus >= 0),
  shipping_kurus integer not null check (shipping_kurus >= 0),
  total_kurus integer not null check (total_kurus >= 0),
  tracking_code text unique,
  idempotency_key uuid not null,
  stripe_session_id text,
  stripe_payment_intent text,
  reservation_expires_at timestamptz,
  shipping_name text not null,
  shipping_phone text not null,
  shipping_city text not null,
  shipping_district text not null,
  shipping_address text not null,
  shipping_postal_code text,
  notes text,
  placed_at timestamptz not null default now(),
  confirmed_at timestamptz,
  delivered_at timestamptz,
  cancelled_at timestamptz,
  updated_at timestamptz not null default now(),
  check (total_kurus = subtotal_kurus + shipping_kurus),
  check (shipping_kurus = case when subtotal_kurus >= 100000 then 0 else 6000 end),
  unique (user_id, idempotency_key)
);

create index if not exists orders_user_idx on public.orders (user_id, placed_at desc);
create index if not exists orders_status_idx on public.orders (status);
create index if not exists orders_pending_idx on public.orders (reservation_expires_at)
  where status = 'pending_payment';

create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders (id) on delete cascade,
  variant_id uuid references public.product_variants (id) on delete set null,
  sku text not null,
  product_name_ar text not null,
  product_name_tr text not null,
  image_path text not null,
  category public.product_category not null,
  version public.product_version not null,
  size text not null,
  unit_price_kurus integer not null check (unit_price_kurus > 0),
  quantity integer not null check (quantity between 1 and 10)
);

create index if not exists order_items_order_idx on public.order_items (order_id);

create table if not exists public.shipment_events (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders (id) on delete cascade,
  stage public.shipment_stage not null,
  location text not null,
  note text,
  occurred_at timestamptz not null default now()
);

create index if not exists shipment_events_order_idx on public.shipment_events (order_id, occurred_at);

create or replace function public.touch_order()
returns trigger
language plpgsql
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

drop trigger if exists orders_touch on public.orders;
create trigger orders_touch
  before update on public.orders
  for each row execute function public.touch_order();

-- ---------------------------------------------------------------------------
-- Live availability view
-- ---------------------------------------------------------------------------
-- `available_qty` subtracts only *active* pending reservations (not expired
-- ones), so a failed/late cron sweep can never keep stock hidden for longer
-- than the 30-minute reservation window. Reads of this view are always live.
create or replace view public.product_variants_availability as
select
  pv.id,
  pv.product_id,
  pv.sku,
  pv.stock_qty,
  pv.reserved_qty,
  coalesce(active.active_reserved_qty, 0)::integer as active_reserved_qty,
  greatest(pv.stock_qty - coalesce(active.active_reserved_qty, 0), 0)::integer as available_qty
from public.product_variants pv
left join (
  select oi.variant_id, sum(oi.quantity)::integer as active_reserved_qty
  from public.order_items oi
  join public.orders o on o.id = oi.order_id
  where o.status = 'pending_payment'
    and (o.reservation_expires_at is null or o.reservation_expires_at > now())
  group by oi.variant_id
) active on active.variant_id = pv.id;

grant select on public.product_variants_availability to anon, authenticated, service_role;

-- ---------------------------------------------------------------------------
-- Tracking & stock helpers
-- ---------------------------------------------------------------------------
create or replace function public.generate_tracking_code()
returns text
language plpgsql
set search_path = public
as $$
declare
  candidate text;
  attempt integer := 0;
begin
  -- Cryptographically random 4-digit suffix (1000-9999) with a uniqueness
  -- retry loop; codes are non-sequential and not guessable from order numbers.
  loop
    attempt := attempt + 1;
    candidate := 'CL-' || to_char(now(), 'YYYY') || '-' ||
      lpad(
        (1000 + (('x' || encode(gen_random_bytes(2), 'hex'))::bit(16)::int % 9000))::text,
        4,
        '0'
      );
    exit when not exists (select 1 from public.orders where tracking_code = candidate);
    if attempt >= 64 then
      raise exception 'TRACKING_EXHAUSTED' using errcode = 'P0001';
    end if;
  end loop;
  return candidate;
end;
$$;

create or replace function public.get_available_stock(p_sku text)
returns integer
language sql
stable
security definer
set search_path = public
as $$
  select coalesce(
    (select available_qty from public.product_variants_availability where sku = p_sku),
    0
  );
$$;

revoke all on function public.get_available_stock(text) from public;
grant execute on function public.get_available_stock(text) to anon, authenticated, service_role;

-- ---------------------------------------------------------------------------
-- RPC: release expired reservations (cron / lazy sweep)
-- Defined before create_order() because create_order() calls it directly.
-- ---------------------------------------------------------------------------
create or replace function public.release_expired_reservations()
returns integer
language plpgsql
security definer
set search_path = public
as $$
declare
  v_order public.orders%rowtype;
  v_item public.order_items%rowtype;
  v_released integer := 0;
begin
  for v_order in
    select * from public.orders
    where status = 'pending_payment'
      and reservation_expires_at is not null
      and reservation_expires_at < now()
    order by reservation_expires_at
    for update skip locked
  loop
    if v_order.stripe_payment_intent is not null then
      update public.orders set status = 'needs_refund' where id = v_order.id;
      continue;
    end if;

    for v_item in select * from public.order_items where order_id = v_order.id
    loop
      update public.product_variants
      set reserved_qty = greatest(reserved_qty - v_item.quantity, 0)
      where id = v_item.variant_id;
    end loop;

    update public.orders set status = 'expired' where id = v_order.id;
    v_released := v_released + 1;
  end loop;

  return v_released;
end;
$$;

revoke all on function public.release_expired_reservations() from public;
grant execute on function public.release_expired_reservations() to service_role;

-- ---------------------------------------------------------------------------
-- RPC: create order + 30-minute reservation
-- p_items:    [{ "sku": "RMA-HOME-MEN-FAN-M", "quantity": 1 }]
-- p_customer: { full_name, phone, email, city, district, address_line,
--               postal_code, notes }
-- ---------------------------------------------------------------------------
create or replace function public.create_order(
  p_idempotency_key uuid,
  p_items jsonb,
  p_customer jsonb
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user uuid := auth.uid();
  v_existing public.orders%rowtype;
  v_order_id uuid;
  v_tracking text;
  v_subtotal integer := 0;
  v_shipping integer;
  v_total integer;
  v_item jsonb;
  v_lines jsonb;
  v_line record;
  v_variant public.product_variants%rowtype;
  v_product public.products%rowtype;
  v_qty integer;
  v_count integer;
  v_expires timestamptz := now() + interval '30 minutes';
begin
  if v_user is null then
    raise exception 'AUTH_REQUIRED' using errcode = 'P0001';
  end if;

  select * into v_existing
  from public.orders
  where user_id = v_user and idempotency_key = p_idempotency_key;
  if found then
    return jsonb_build_object(
      'order_id', v_existing.id,
      'order_number', v_existing.order_number,
      'tracking_code', v_existing.tracking_code,
      'status', v_existing.status,
      'reservation_expires_at', v_existing.reservation_expires_at,
      'subtotal_kurus', v_existing.subtotal_kurus,
      'shipping_kurus', v_existing.shipping_kurus,
      'total_kurus', v_existing.total_kurus,
      'idempotent_replay', true
    );
  end if;

  if p_items is null or jsonb_typeof(p_items) <> 'array' or jsonb_array_length(p_items) = 0 then
    raise exception 'EMPTY_CART' using errcode = 'P0001';
  end if;

  if jsonb_array_length(p_items) > 20 then
    raise exception 'CART_TOO_LARGE' using errcode = 'P0001';
  end if;

  -- Expired 30-minute reservations must be released before availability is
  -- evaluated, otherwise a stale reservation can hide sellable stock.
  perform public.release_expired_reservations();

  -- 1) Validate every raw line on its own (quantity 1..10, SKU present).
  for v_item in select * from jsonb_array_elements(p_items)
  loop
    v_qty := coalesce((v_item ->> 'quantity')::integer, 0);
    if coalesce(trim(v_item ->> 'sku'), '') = '' then
      raise exception 'INVALID_ITEM' using errcode = 'P0001';
    end if;
    if v_qty < 1 or v_qty > 10 then
      raise exception 'INVALID_QUANTITY:%', v_item ->> 'sku' using errcode = 'P0001';
    end if;
  end loop;

  -- 2) Aggregate duplicate SKUs so repeated lines cannot bypass the per-line
  --    cap or the stock check (e.g. ten lines of quantity 10 for one SKU).
  select coalesce(
    jsonb_agg(jsonb_build_object('sku', agg.sku, 'qty', agg.qty) order by agg.sku),
    '[]'::jsonb
  )
  into v_lines
  from (
    select value ->> 'sku' as sku,
           sum(coalesce((value ->> 'quantity')::integer, 0))::integer as qty
    from jsonb_array_elements(p_items)
    group by 1
  ) agg;

  -- Lock every variant in a deterministic SKU order to prevent deadlocks.
  perform 1
  from public.product_variants
  where sku in (select value ->> 'sku' from jsonb_array_elements(v_lines))
  order by sku
  for update;

  -- Reject quantities above the live availability before inserting anything.
  for v_line in
    select value ->> 'sku' as sku, (value ->> 'qty')::integer as qty
    from jsonb_array_elements(v_lines)
  loop
    v_qty := v_line.qty;
    if v_qty < 1 or v_qty > 10 then
      raise exception 'INVALID_QUANTITY:%', v_line.sku using errcode = 'P0001';
    end if;

    select * into v_variant
    from public.product_variants
    where sku = v_line.sku;

    if not found then
      raise exception 'VARIANT_NOT_FOUND:%', v_line.sku using errcode = 'P0001';
    end if;

    if (v_variant.stock_qty - v_variant.reserved_qty) < v_qty then
      raise exception 'STOCK_CONFLICT:%', v_variant.sku using errcode = 'P0001';
    end if;

    v_subtotal := v_subtotal + (v_variant.price_kurus * v_qty);
  end loop;

  v_shipping := case when v_subtotal >= 100000 then 0 else 6000 end;
  v_total := v_subtotal + v_shipping;
  v_tracking := public.generate_tracking_code();

  insert into public.orders (
    user_id, email, status, subtotal_kurus, shipping_kurus, total_kurus,
    tracking_code, idempotency_key, reservation_expires_at,
    shipping_name, shipping_phone, shipping_city, shipping_district,
    shipping_address, shipping_postal_code, notes
  ) values (
    v_user,
    coalesce(p_customer ->> 'email', ''),
    'pending_payment',
    v_subtotal, v_shipping, v_total,
    v_tracking, p_idempotency_key, v_expires,
    coalesce(p_customer ->> 'full_name', ''),
    coalesce(p_customer ->> 'phone', ''),
    coalesce(p_customer ->> 'city', ''),
    coalesce(p_customer ->> 'district', ''),
    coalesce(p_customer ->> 'address_line', ''),
    nullif(p_customer ->> 'postal_code', ''),
    nullif(p_customer ->> 'notes', '')
  ) returning id into v_order_id;

  for v_line in
    select value ->> 'sku' as sku, (value ->> 'qty')::integer as qty
    from jsonb_array_elements(v_lines)
  loop
    v_qty := v_line.qty;

    select pv.* into v_variant
    from public.product_variants pv
    where pv.sku = v_line.sku;

    select p.* into v_product
    from public.products p
    where p.id = v_variant.product_id;

    insert into public.order_items (
      order_id, variant_id, sku, product_name_ar, product_name_tr,
      image_path, category, version, size, unit_price_kurus, quantity
    ) values (
      v_order_id, v_variant.id, v_variant.sku,
      v_product.name_ar, v_product.name_tr, v_product.image_path,
      v_variant.category, v_variant.version, v_variant.size,
      v_variant.price_kurus, v_qty
    );

    update public.product_variants
    set reserved_qty = reserved_qty + v_qty
    where id = v_variant.id;
  end loop;

  select count(*) into v_count from public.order_items where order_id = v_order_id;

  return jsonb_build_object(
    'order_id', v_order_id,
    'order_number', (select order_number from public.orders where id = v_order_id),
    'tracking_code', v_tracking,
    'status', 'pending_payment',
    'reservation_expires_at', v_expires,
    'subtotal_kurus', v_subtotal,
    'shipping_kurus', v_shipping,
    'total_kurus', v_total,
    'items', v_count,
    'idempotent_replay', false
  );
end;
$$;

revoke all on function public.create_order(uuid, jsonb, jsonb) from public;
grant execute on function public.create_order(uuid, jsonb, jsonb) to authenticated, service_role;

-- ---------------------------------------------------------------------------
-- RPC: confirm payment — converts reservation into sold stock.
-- Never oversells: the reserved_qty >= qty check raises instead of going negative.
-- Late payments become needs_refund instead of silently succeeding.
-- ---------------------------------------------------------------------------
create or replace function public.confirm_order_payment(
  p_order_id uuid,
  p_stripe_session_id text,
  p_stripe_payment_intent text default null
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_order public.orders%rowtype;
  v_item public.order_items%rowtype;
begin
  select * into v_order from public.orders where id = p_order_id for update;
  if not found then
    raise exception 'ORDER_NOT_FOUND' using errcode = 'P0001';
  end if;

  if v_order.status in ('confirmed', 'processing', 'shipped', 'in_transit', 'delivered') then
    return jsonb_build_object('order_id', v_order.id, 'status', v_order.status, 'replay', true);
  end if;

  if v_order.status <> 'pending_payment' then
    return jsonb_build_object('order_id', v_order.id, 'status', v_order.status, 'replay', true);
  end if;

  if v_order.reservation_expires_at is not null and now() > v_order.reservation_expires_at then
    update public.orders
    set status = 'needs_refund',
        stripe_session_id = p_stripe_session_id,
        stripe_payment_intent = coalesce(p_stripe_payment_intent, stripe_payment_intent)
    where id = v_order.id;

    return jsonb_build_object('order_id', v_order.id, 'status', 'needs_refund', 'replay', false);
  end if;

  for v_item in select * from public.order_items where order_id = v_order.id
  loop
    update public.product_variants
    set reserved_qty = reserved_qty - v_item.quantity,
        stock_qty = stock_qty - v_item.quantity
    where id = v_item.variant_id
      and reserved_qty >= v_item.quantity
      and stock_qty >= v_item.quantity;
    if not found then
      raise exception 'RESERVATION_MISMATCH:%', v_item.sku using errcode = 'P0001';
    end if;
  end loop;

  update public.orders
  set status = 'confirmed',
      confirmed_at = now(),
      stripe_session_id = p_stripe_session_id,
      stripe_payment_intent = p_stripe_payment_intent
  where id = v_order.id;

  insert into public.shipment_events (order_id, stage, location, note)
  values (v_order.id, 'confirmed', 'Istanbul, TR', 'Payment confirmed');

  return jsonb_build_object('order_id', v_order.id, 'status', 'confirmed', 'replay', false);
end;
$$;

revoke all on function public.confirm_order_payment(uuid, text, text) from public;
grant execute on function public.confirm_order_payment(uuid, text, text) to service_role;

-- ---------------------------------------------------------------------------
-- RPC: customer cancellation before packing (stock/cancel restore)
-- ---------------------------------------------------------------------------
create or replace function public.cancel_order(p_order_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_order public.orders%rowtype;
  v_item public.order_items%rowtype;
begin
  select * into v_order from public.orders where id = p_order_id for update;
  if not found then
    raise exception 'ORDER_NOT_FOUND' using errcode = 'P0001';
  end if;

  if v_order.user_id is distinct from auth.uid() and not public.is_admin() then
    raise exception 'FORBIDDEN' using errcode = 'P0001';
  end if;

  if v_order.status not in ('pending_payment', 'confirmed') then
    raise exception 'CANCEL_NOT_ALLOWED:%', v_order.status using errcode = 'P0001';
  end if;

  if v_order.status = 'pending_payment' then
    for v_item in select * from public.order_items where order_id = v_order.id
    loop
      update public.product_variants
      set reserved_qty = greatest(reserved_qty - v_item.quantity, 0)
      where id = v_item.variant_id;
    end loop;
  else
    -- Payment confirmed: stock was deducted, so put it back.
    for v_item in select * from public.order_items where order_id = v_order.id
    loop
      update public.product_variants
      set stock_qty = stock_qty + v_item.quantity
      where id = v_item.variant_id;
    end loop;
  end if;

  update public.orders
  set status = 'cancelled', cancelled_at = now()
  where id = v_order.id;

  return jsonb_build_object('order_id', v_order.id, 'status', 'cancelled');
end;
$$;

revoke all on function public.cancel_order(uuid) from public;
grant execute on function public.cancel_order(uuid) to authenticated, service_role;

-- ---------------------------------------------------------------------------
-- RPC: admin shipment updates (drives the public tracking page)
-- ---------------------------------------------------------------------------
create or replace function public.update_shipment_stage(
  p_order_id uuid,
  p_stage public.shipment_stage,
  p_location text,
  p_note text default null
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_order public.orders%rowtype;
begin
  if not public.is_admin() then
    raise exception 'FORBIDDEN' using errcode = 'P0001';
  end if;

  select * into v_order from public.orders where id = p_order_id for update;
  if not found then
    raise exception 'ORDER_NOT_FOUND' using errcode = 'P0001';
  end if;

  update public.orders
  set status = case p_stage
        when 'processing' then 'processing'::public.order_status
        when 'shipped' then 'shipped'::public.order_status
        when 'in_transit' then 'in_transit'::public.order_status
        when 'delivered' then 'delivered'::public.order_status
        else status
      end,
      delivered_at = case when p_stage = 'delivered' then now() else delivered_at end
  where id = v_order.id;

  insert into public.shipment_events (order_id, stage, location, note)
  values (v_order.id, p_stage, coalesce(nullif(p_location, ''), 'Istanbul, TR'), nullif(p_note, ''));

  return jsonb_build_object('order_id', v_order.id, 'stage', p_stage, 'location', p_location);
end;
$$;

revoke all on function public.update_shipment_stage(uuid, public.shipment_stage, text, text) from public;
grant execute on function public.update_shipment_stage(uuid, public.shipment_stage, text, text) to authenticated, service_role;

-- ---------------------------------------------------------------------------
-- RPC: admin stock adjustment guarded by active reservations
-- ---------------------------------------------------------------------------
create or replace function public.admin_update_stock(
  p_variant_id uuid,
  p_stock_qty integer
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_variant public.product_variants%rowtype;
begin
  if not public.is_admin() then
    raise exception 'FORBIDDEN' using errcode = 'P0001';
  end if;

  if p_stock_qty < 0 then
    raise exception 'INVALID_STOCK' using errcode = 'P0001';
  end if;

  select * into v_variant from public.product_variants where id = p_variant_id for update;
  if not found then
    raise exception 'VARIANT_NOT_FOUND' using errcode = 'P0001';
  end if;

  if p_stock_qty < v_variant.reserved_qty then
    raise exception 'STOCK_BELOW_RESERVED:%', v_variant.reserved_qty using errcode = 'P0001';
  end if;

  update public.product_variants
  set stock_qty = p_stock_qty
  where id = p_variant_id;

  return jsonb_build_object(
    'variant_id', p_variant_id,
    'stock_qty', p_stock_qty,
    'reserved_qty', v_variant.reserved_qty,
    'available', p_stock_qty - v_variant.reserved_qty
  );
end;
$$;

revoke all on function public.admin_update_stock(uuid, integer) from public;
grant execute on function public.admin_update_stock(uuid, integer) to authenticated, service_role;

-- ---------------------------------------------------------------------------
-- Row Level Security
-- ---------------------------------------------------------------------------
alter table public.profiles enable row level security;
alter table public.clubs enable row level security;
alter table public.products enable row level security;
alter table public.product_variants enable row level security;
alter table public.addresses enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.shipment_events enable row level security;

-- profiles
drop policy if exists "profiles_select_own_or_admin" on public.profiles;
create policy "profiles_select_own_or_admin" on public.profiles
  for select using (auth.uid() = id or public.is_admin());

drop policy if exists "profiles_update_own" on public.profiles;
create policy "profiles_update_own" on public.profiles
  for update using (auth.uid() = id)
  with check (auth.uid() = id);

-- catalog (public read, admin write)
drop policy if exists "clubs_public_read" on public.clubs;
create policy "clubs_public_read" on public.clubs for select using (true);

drop policy if exists "products_public_read" on public.products;
create policy "products_public_read" on public.products
  for select using (active or public.is_admin());

drop policy if exists "variants_public_read" on public.product_variants;
create policy "variants_public_read" on public.product_variants for select using (true);

-- addresses
drop policy if exists "addresses_owner_all" on public.addresses;
create policy "addresses_owner_all" on public.addresses
  for all using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- orders (writes go through security-definer RPCs)
drop policy if exists "orders_select_own_or_admin" on public.orders;
create policy "orders_select_own_or_admin" on public.orders
  for select using (auth.uid() = user_id or public.is_admin());

drop policy if exists "order_items_select_own_or_admin" on public.order_items;
create policy "order_items_select_own_or_admin" on public.order_items
  for select using (
    exists (
      select 1 from public.orders o
      where o.id = order_id and (o.user_id = auth.uid() or public.is_admin())
    )
  );

drop policy if exists "shipment_events_select_own_or_admin" on public.shipment_events;
create policy "shipment_events_select_own_or_admin" on public.shipment_events
  for select using (
    exists (
      select 1 from public.orders o
      where o.id = order_id and (o.user_id = auth.uid() or public.is_admin())
    )
  );

-- ---------------------------------------------------------------------------
-- Grants (RLS still restricts rows)
-- ---------------------------------------------------------------------------
grant usage on schema public to anon, authenticated, service_role;
grant select on public.clubs, public.products, public.product_variants to anon, authenticated;
grant select, update on public.profiles to authenticated;
grant select, insert, update, delete on public.addresses to authenticated;
grant select on public.orders, public.order_items, public.shipment_events to authenticated;
grant all on public.clubs, public.products, public.product_variants,
  public.orders, public.order_items, public.shipment_events, public.addresses,
  public.profiles to service_role;
grant usage, select on all sequences in schema public to authenticated, service_role;
