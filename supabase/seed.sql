-- CAMPO LIGA — deterministic showcase seed for Supabase.
-- Prices mirror src/lib/catalog/products.ts in kuruş (fan 75,000-83,000; player 115,000-127,000).

insert into public.clubs
  (slug, short_code, name_ar, name_tr, city_ar, city_tr, primary_hex, secondary_hex, tier)
values
  ('real-madrid', 'RMA', 'ريال مدريد', 'Real Madrid', 'مدريد', 'Madrid', '#FEBE10', '#FFFFFF', 1),
  ('barcelona', 'FCB', 'برشلونة', 'Barcelona', 'برشلونة', 'Barcelona', '#004D98', '#A50044', 1),
  ('atletico-madrid', 'ATM', 'أتلتيكو مدريد', 'Atlético Madrid', 'مدريد', 'Madrid', '#CB3524', '#1B2A4A', 2),
  ('sevilla', 'SEV', 'إشبيلية', 'Sevilla', 'إشبيلية', 'Sevilla', '#D81920', '#FFFFFF', 2),
  ('real-betis', 'BET', 'ريال بيتيس', 'Real Betis', 'إشبيلية', 'Sevilla', '#00954C', '#F5F2E8', 2),
  ('valencia', 'VAL', 'فالنسيا', 'Valencia', 'فالنسيا', 'Valencia', '#F18E00', '#111318', 2),
  ('villarreal', 'VIL', 'فياريال', 'Villarreal', 'فياريال', 'Villarreal', '#FFE667', '#005187', 3),
  ('athletic-club', 'ATH', 'أتلتيك بلباو', 'Athletic Bilbao', 'بلباو', 'Bilbao', '#EE2523', '#FFFFFF', 3),
  ('real-sociedad', 'RSO', 'ريال سوسيداد', 'Real Sociedad', 'سان سيباستيان', 'San Sebastián', '#0067B1', '#FFFFFF', 3),
  ('girona', 'GIR', 'جيرونا', 'Girona', 'جيرونا', 'Girona', '#CD2534', '#FFFFFF', 3)
on conflict (slug) do update set
  short_code = excluded.short_code,
  name_ar = excluded.name_ar,
  name_tr = excluded.name_tr,
  primary_hex = excluded.primary_hex,
  secondary_hex = excluded.secondary_hex,
  tier = excluded.tier;

insert into public.products (slug, club_slug, kit, season, name_ar, name_tr, image_path, featured)
select
  c.slug || '-' || k.kit,
  c.slug,
  k.kit::public.kit_type,
  '2026/27',
  c.name_ar || ' — ' || case k.kit
    when 'home' then 'الطقم الأساسي'
    when 'away' then 'الطقم الاحتياطي'
    else 'الطقم الثالث' end || ' 2026/27',
  c.name_tr || ' — ' || case k.kit
    when 'home' then 'İç Saha Forması'
    when 'away' then 'Deplasman Forması'
    else 'Üçüncü Forma' end || ' 2026/27',
  '/jerseys/' || c.slug || '-' || k.kit || '.webp',
  (c.slug || '-' || k.kit) in (
    'real-madrid-home', 'barcelona-home', 'atletico-madrid-home',
    'sevilla-home', 'real-betis-home', 'girona-home'
  )
from public.clubs c
cross join (values ('home'), ('away'), ('third')) as k (kit)
where c.slug in ('real-madrid', 'barcelona') or k.kit <> 'third'
on conflict (slug) do update set
  name_ar = excluded.name_ar,
  name_tr = excluded.name_tr,
  featured = excluded.featured,
  image_path = excluded.image_path;

with sizes as (
  select 'men'::text as category, unnest(array['S', 'M', 'L', 'XL', 'XXL']) as size
  union all
  select 'women'::text, unnest(array['S', 'M', 'L', 'XL', 'XXL'])
  union all
  select 'kids'::text, unnest(array['6-7Y', '8-9Y', '10-11Y', '12-13Y'])
),
base as (
  select
    p.id as product_id,
    p.slug as product_slug,
    c.tier,
    format(
      '%s-%s-%s-%s-%s',
      c.short_code,
      upper(p.kit::text),
      upper(s.category),
      upper(v.version::text),
      s.size
    ) as sku,
    s.category,
    v.version,
    s.size
  from public.products p
  join public.clubs c on c.slug = p.club_slug
  cross join sizes s
  cross join (values ('fan'::public.product_version), ('player'::public.product_version)) as v (version)
)
insert into public.product_variants
  (product_id, sku, category, version, size, price_kurus, stock_qty)
select
  product_id,
  sku,
  category::public.product_category,
  version,
  size,
  case
    when version = 'fan' then
      79000 + case tier when 1 then 4000 when 2 then 2000 else 0 end
      - case when category = 'kids' then 4000 else 0 end
    else
      119000 + case tier when 1 then 8000 when 2 then 4000 else 0 end
      - case when category = 'kids' then 4000 else 0 end
  end,
  case
    when abs(hashtext(sku)::bigint) % 23 = 0 then 0
    when abs(hashtext(sku)::bigint) % 7 = 0 then 1 + (abs(hashtext(sku)::bigint) % 3)
    else 4 + (abs(hashtext(sku)::bigint) % 10)
  end
from base
on conflict (sku) do nothing;
