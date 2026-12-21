-- =====================================================================
--  nspxce_  ·  Supabase schema
--  Run this whole file once in Supabase → SQL Editor → New query → Run.
--  It is safe to run again (idempotent): it will not duplicate seed data.
-- =====================================================================

-- ---------------------------------------------------------------------
-- 1. Tables
-- ---------------------------------------------------------------------
create table if not exists public.products (
  id           uuid primary key default gen_random_uuid(),
  slug         text not null unique check (slug ~ '^[a-z0-9-]{2,80}$'),
  name         text not null check (char_length(name) between 1 and 120),
  category     text not null check (category ~ '^[a-z0-9-]{2,40}$'),
  price        integer not null check (price > 0),
  old_price    integer check (old_price is null or old_price > 0),
  stock        integer not null default 0 check (stock >= 0),
  sold         integer not null default 0 check (sold >= 0),
  badge        text check (badge in ('new', 'bestseller')),
  featured     boolean not null default false,
  visible      boolean not null default true,
  description  text not null default '' check (char_length(description) <= 4000),
  details      text not null default '' check (char_length(details) <= 4000),
  images       text[] not null default '{}',
  art          text,                       -- key of a built-in placeholder SVG
  sort         integer not null default 0,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);
create index if not exists products_category_idx on public.products (category);
create index if not exists products_visible_idx  on public.products (visible);

create table if not exists public.orders (
  id            uuid primary key default gen_random_uuid(),
  code          text not null unique,
  user_id       uuid references auth.users (id) on delete set null,  -- the signed-in customer
  customer_name text not null,
  phone         text not null,
  address       text not null,
  area          text not null default '',
  note          text not null default '',
  zone          text not null check (zone in ('inside', 'outside')),
  items         jsonb not null,            -- [{product_id, name, price, qty, image}]
  subtotal      integer not null,
  delivery      integer not null,
  total         integer not null,
  status        text not null default 'placed'
                check (status in ('placed','confirmed','making','shipping','delivered','cancelled')),
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);
create index if not exists orders_created_idx on public.orders (created_at desc);
create index if not exists orders_status_idx  on public.orders (status);
create index if not exists orders_phone_idx   on public.orders (phone);
-- v2: orders belong to a signed-in customer (safe to re-run on a v1 database)
alter table public.orders add column if not exists user_id uuid references auth.users (id) on delete set null;
create index if not exists orders_user_idx    on public.orders (user_id);

create table if not exists public.requests (
  id         uuid primary key default gen_random_uuid(),
  name       text not null,
  phone      text not null,
  idea       text not null,
  budget     text not null default '',
  done       boolean not null default false,
  created_at timestamptz not null default now()
);
create index if not exists requests_created_idx on public.requests (created_at desc);

create table if not exists public.settings (
  id         integer primary key default 1 check (id = 1),
  data       jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

create table if not exists public.admins (
  user_id    uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------
-- 2. Helpers
-- ---------------------------------------------------------------------
create or replace function public.touch_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

drop trigger if exists products_touch on public.products;
create trigger products_touch before update on public.products
  for each row execute function public.touch_updated_at();
drop trigger if exists orders_touch on public.orders;
create trigger orders_touch before update on public.orders
  for each row execute function public.touch_updated_at();
drop trigger if exists settings_touch on public.settings;
create trigger settings_touch before update on public.settings
  for each row execute function public.touch_updated_at();

-- Is the signed-in user an admin?
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (select 1 from public.admins a where a.user_id = (select auth.uid()));
$$;

-- Normalise a Bangladeshi mobile number to 01XXXXXXXXX, or return null if invalid.
create or replace function public.normalize_bd_phone(p text)
returns text
language plpgsql
immutable
set search_path = ''
as $$
declare
  d text := regexp_replace(coalesce(p, ''), '[^0-9+]', '', 'g');
begin
  if d like '+880%' then d := '0' || substr(d, 5);
  elsif d like '880%' and length(d) = 13 then d := '0' || substr(d, 4);
  end if;
  if d ~ '^01[3-9][0-9]{8}$' then return d; end if;
  return null;
end;
$$;

-- ---------------------------------------------------------------------
-- 3. Row Level Security
-- ---------------------------------------------------------------------
alter table public.products enable row level security;
alter table public.orders   enable row level security;
alter table public.requests enable row level security;
alter table public.settings enable row level security;
alter table public.admins   enable row level security;

-- products: everyone reads visible products; admins read and manage all
drop policy if exists "products read" on public.products;
create policy "products read" on public.products
  for select to anon, authenticated
  using (visible or (select public.is_admin()));

drop policy if exists "products admin insert" on public.products;
create policy "products admin insert" on public.products
  for insert to authenticated with check ((select public.is_admin()));
drop policy if exists "products admin update" on public.products;
create policy "products admin update" on public.products
  for update to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));
drop policy if exists "products admin delete" on public.products;
create policy "products admin delete" on public.products
  for delete to authenticated using ((select public.is_admin()));

-- settings: everyone reads; admins update
drop policy if exists "settings read" on public.settings;
create policy "settings read" on public.settings
  for select to anon, authenticated using (true);
drop policy if exists "settings admin update" on public.settings;
create policy "settings admin update" on public.settings
  for update to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));

-- orders: admins manage everything; a signed-in customer can read only their own orders.
-- NO insert policy — orders are created only via place_order().
drop policy if exists "orders admin read" on public.orders;
create policy "orders admin read" on public.orders
  for select to authenticated using ((select public.is_admin()));
drop policy if exists "orders own read" on public.orders;
create policy "orders own read" on public.orders
  for select to authenticated using (user_id = (select auth.uid()));
drop policy if exists "orders admin update" on public.orders;
create policy "orders admin update" on public.orders
  for update to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));
drop policy if exists "orders admin delete" on public.orders;
create policy "orders admin delete" on public.orders
  for delete to authenticated using ((select public.is_admin()));

-- requests: visitors may insert a well-formed request; admins manage
drop policy if exists "requests public insert" on public.requests;
create policy "requests public insert" on public.requests
  for insert to anon, authenticated
  with check (
    done = false
    and char_length(trim(name)) between 1 and 80
    and public.normalize_bd_phone(phone) is not null
    and char_length(trim(idea)) between 5 and 2000
    and char_length(budget) <= 60
  );
drop policy if exists "requests admin read" on public.requests;
create policy "requests admin read" on public.requests
  for select to authenticated using ((select public.is_admin()));
drop policy if exists "requests admin update" on public.requests;
create policy "requests admin update" on public.requests
  for update to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));
drop policy if exists "requests admin delete" on public.requests;
create policy "requests admin delete" on public.requests
  for delete to authenticated using ((select public.is_admin()));

-- admins: a user can only see their own admin row (used to check access). No writes via the API.
drop policy if exists "admins self read" on public.admins;
create policy "admins self read" on public.admins
  for select to authenticated using (user_id = (select auth.uid()));

-- Table privileges (RLS above still decides which rows)
revoke all on public.products, public.orders, public.requests, public.settings, public.admins from anon, authenticated;
grant select on public.products, public.settings to anon, authenticated;
grant insert on public.requests to anon, authenticated;
grant insert, update, delete on public.products to authenticated;
grant select, update, delete on public.orders to authenticated;
grant select, update, delete on public.requests to authenticated;
grant update on public.settings to authenticated;
grant select on public.admins to authenticated;

-- ---------------------------------------------------------------------
-- 4. place_order — the ONLY way to create an order
--    customer: {name, phone, address, area, note, zone: 'inside'|'outside'}
--    items:    [{id: uuid, qty: int}]
--    returns   {code, total}
-- ---------------------------------------------------------------------
create or replace function public.place_order(customer jsonb, items jsonb)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_name    text := trim(coalesce(customer ->> 'name', ''));
  v_phone   text := public.normalize_bd_phone(customer ->> 'phone');
  v_address text := trim(coalesce(customer ->> 'address', ''));
  v_area    text := trim(coalesce(customer ->> 'area', ''));
  v_note    text := trim(coalesce(customer ->> 'note', ''));
  v_zone    text := coalesce(customer ->> 'zone', '');
  v_settings jsonb;
  v_lines   jsonb := '[]'::jsonb;
  v_subtotal integer := 0;
  v_delivery integer := 0;
  v_free_above integer := 0;
  v_code    text;
  v_recent  integer;
  v_uid     uuid := auth.uid();
  r record;
begin
  -- customers must be signed in to order
  if v_uid is null then raise exception 'LOGIN_REQUIRED'; end if;

  -- validate customer
  if char_length(v_name) < 2 or char_length(v_name) > 80 then raise exception 'INVALID_NAME'; end if;
  if v_phone is null then raise exception 'INVALID_PHONE'; end if;
  if char_length(v_address) < 8 or char_length(v_address) > 400 then raise exception 'INVALID_ADDRESS'; end if;
  if char_length(v_area) > 80 then raise exception 'INVALID_AREA'; end if;
  if char_length(v_note) > 500 then raise exception 'INVALID_NOTE'; end if;
  if v_zone not in ('inside', 'outside') then raise exception 'INVALID_ZONE'; end if;

  -- validate items shape
  if items is null or jsonb_typeof(items) <> 'array' or jsonb_array_length(items) = 0 then
    raise exception 'EMPTY_CART';
  end if;
  if jsonb_array_length(items) > 30 then raise exception 'TOO_MANY_ITEMS'; end if;

  -- basic flood protection: max 5 orders per phone or per account in 30 minutes
  select count(*) into v_recent from public.orders o
   where (o.phone = v_phone or o.user_id = v_uid) and o.created_at > now() - interval '30 minutes';
  if v_recent >= 5 then raise exception 'TOO_MANY_ORDERS'; end if;

  if exists (
    select 1 from jsonb_array_elements(items) e
     where jsonb_typeof(e) <> 'object'
        or coalesce(e ->> 'id', '') !~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
        or coalesce(e ->> 'qty', '') !~ '^[0-9]{1,3}$'
  ) then
    raise exception 'INVALID_ITEMS';
  end if;

  -- every requested product must exist and be visible
  if exists (
    select 1 from jsonb_array_elements(items) e
     where not exists (select 1 from public.products p where p.id = (e ->> 'id')::uuid and p.visible)
  ) then
    raise exception 'PRODUCT_UNAVAILABLE';
  end if;

  -- merge duplicate ids, lock product rows in a stable order, use DB prices
  for r in
    with req as (
      select (e ->> 'id')::uuid as id, sum((e ->> 'qty')::int) as qty
        from jsonb_array_elements(items) e
       group by 1
    )
    select p.id, p.name, p.price, p.stock, p.visible, p.images, p.art, req.qty
      from req
      join public.products p on p.id = req.id
     order by p.id
       for update of p
  loop
    if not r.visible then raise exception 'PRODUCT_UNAVAILABLE'; end if;
    if r.qty < 1 or r.qty > 20 then raise exception 'INVALID_QTY'; end if;
    if r.stock < r.qty then raise exception 'OUT_OF_STOCK:%', r.name; end if;

    update public.products set stock = stock - r.qty, sold = sold + r.qty where id = r.id;

    v_subtotal := v_subtotal + r.price * r.qty;
    v_lines := v_lines || jsonb_build_array(jsonb_build_object(
      'product_id', r.id, 'name', r.name, 'price', r.price, 'qty', r.qty,
      'image', coalesce(r.images[1], ''), 'art', coalesce(r.art, '')));
  end loop;

  -- delivery from settings
  select s.data into v_settings from public.settings s where s.id = 1;
  v_delivery := coalesce((v_settings #>> array['delivery', v_zone])::int, case when v_zone = 'inside' then 70 else 130 end);
  v_free_above := coalesce((v_settings #>> '{delivery,free_above}')::int, 0);
  if v_free_above > 0 and v_subtotal >= v_free_above then v_delivery := 0; end if;

  -- unique order code like NSP-4F7A2C
  loop
    v_code := 'NSP-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 6));
    exit when not exists (select 1 from public.orders o where o.code = v_code);
  end loop;

  insert into public.orders (code, user_id, customer_name, phone, address, area, note, zone, items, subtotal, delivery, total)
  values (v_code, v_uid, v_name, v_phone, v_address, v_area, v_note, v_zone, v_lines, v_subtotal, v_delivery, v_subtotal + v_delivery);

  return jsonb_build_object('code', v_code, 'total', v_subtotal + v_delivery);
end;
$$;

-- ---------------------------------------------------------------------
-- 5. track_order — status + items only, and only when code AND phone match
-- ---------------------------------------------------------------------
create or replace function public.track_order(code text, phone text)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_phone text := public.normalize_bd_phone(phone);
  o record;
begin
  if v_phone is null or code is null then return null; end if;
  select x.status, x.items, x.created_at, x.updated_at into o
    from public.orders x
   where x.code = upper(trim(track_order.code)) and x.phone = v_phone;
  if not found then return null; end if;
  return jsonb_build_object(
    'status', o.status,
    'created_at', o.created_at,
    'updated_at', o.updated_at,
    'items', (select coalesce(jsonb_agg(jsonb_build_object('name', i ->> 'name', 'qty', (i ->> 'qty')::int)), '[]'::jsonb)
                from jsonb_array_elements(o.items) i)
  );
end;
$$;

revoke all on function public.place_order(jsonb, jsonb) from public;
revoke all on function public.track_order(text, text) from public;
revoke execute on function public.place_order(jsonb, jsonb) from anon;
grant execute on function public.place_order(jsonb, jsonb) to authenticated;
grant execute on function public.track_order(text, text) to anon, authenticated;
grant execute on function public.is_admin() to anon, authenticated;
grant execute on function public.normalize_bd_phone(text) to anon, authenticated;

-- ---------------------------------------------------------------------
-- 6. Storage bucket for product photos (public read, admin write)
-- ---------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('product-images', 'product-images', true, 5242880, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update set public = true,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "product images admin insert" on storage.objects;
create policy "product images admin insert" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'product-images' and (select public.is_admin()));
drop policy if exists "product images admin update" on storage.objects;
create policy "product images admin update" on storage.objects
  for update to authenticated
  using (bucket_id = 'product-images' and (select public.is_admin()));
drop policy if exists "product images admin delete" on storage.objects;
create policy "product images admin delete" on storage.objects
  for delete to authenticated
  using (bucket_id = 'product-images' and (select public.is_admin()));
drop policy if exists "product images admin select" on storage.objects;
create policy "product images admin select" on storage.objects
  for select to authenticated
  using (bucket_id = 'product-images' and (select public.is_admin()));

-- ---------------------------------------------------------------------
-- 7. Seed data
-- ---------------------------------------------------------------------
insert into public.settings (id, data) values (1, $json$
{
  "announcement": "Free gift wrapping on every order this month 🎀 Cash on delivery all over Bangladesh",
  "delivery": {
    "inside": 70,
    "outside": 130,
    "inside_label": "Inside Chattogram",
    "outside_label": "Outside Chattogram",
    "free_above": 0
  },
  "contact": {
    "phone": "01700000000",
    "whatsapp": "01700000000",
    "email": "hello@example.com",
    "instagram": "https://instagram.com/",
    "facebook": "https://facebook.com/"
  },
  "about": "Hi, I'm the hands behind nspxce_. Every plushie, bouquet, painting and bow here is made slowly, one at a time, at my little desk in Chattogram (usually with a cat sitting on the yarn). I love soft colours, tiny details and making gifts that feel like a hug.\n\nIf you have something special in mind, a pet portrait, a bouquet in your favourite colours or a gift set for someone you love, send me a custom request and we'll make it together.",
  "faq": [
    {"q": "How do I pay?", "a": "Cash on delivery only. You pay the delivery person when your parcel arrives."},
    {"q": "How long does delivery take?", "a": "Ready-made pieces ship in 2–4 days. Inside Chattogram usually arrives in 1–2 days after shipping, outside Chattogram in 2–4 days."},
    {"q": "Can I order something custom?", "a": "Yes! Use the custom order form with your idea and budget and I'll reply on WhatsApp. Custom pieces usually take 5–14 days depending on size."},
    {"q": "How do I track my order?", "a": "Open Track order and enter the order code (like NSP-4F7A2C) and the phone number you used at checkout."},
    {"q": "Can I return or exchange?", "a": "Because every piece is handmade, returns aren't possible, but if something arrives damaged please message me within 24 hours with a photo and I'll make it right."},
    {"q": "How do I care for crochet pieces?", "a": "Gently hand wash in cool water with mild soap, press out the water with a towel and let it dry flat. No machine washing please!"}
  ]
}
$json$::jsonb)
on conflict (id) do nothing;

insert into public.products (slug, name, category, price, old_price, stock, sold, badge, featured, visible, description, details, art, sort) values
('mochi-cat-plushie', 'Mochi the Cat Plushie', 'crochet', 1450, 1650, 6, 24, 'bestseller', true, true,
 'A squishy little crochet cat with a pink bow and tiny embroidered whiskers. Perfect desk buddy or bedtime friend.',
 'Size: about 18 cm tall
Yarn: soft milk-cotton
Safety eyes, stuffed with hypoallergenic fibre
Hand wash only', 'plush-cat', 1),
('forever-tulip-bouquet', 'Forever Tulip Bouquet', 'crochet', 1850, null, 4, 15, 'bestseller', true, true,
 'Seven crochet tulips in blush, lavender and cream, wrapped in pearl paper with a satin ribbon. They never wilt.',
 '7 stems, about 35 cm tall
Wrapped in pearl-finish paper
Colours can be customised on request', 'bouquet-tulip', 2),
('strawberry-shoulder-bag', 'Strawberry Shoulder Bag', 'crochet', 1250, null, 3, 9, 'new', true, true,
 'A sweet strawberry-shaped bag with a chain-stitch strap. Fits a phone, lip balm and a few secrets.',
 'Size: 16 × 15 cm
Lined inside, magnetic button
Strap length: 110 cm', 'bag-strawberry', 3),
('rose-garden-canvas', 'Rose Garden Canvas', 'paintings', 2400, 2800, 2, 5, null, true, true,
 'An acrylic painting of a dreamy rose garden at golden hour, finished with tiny gold leaf highlights.',
 'Size: 12 × 16 inch stretched canvas
Acrylic and gold leaf
Ready to hang, signed on the back', 'canvas-garden', 4),
('moonlit-cat-mini-canvas', 'Moonlit Cat Mini Canvas', 'paintings', 650, null, 8, 12, 'new', false, true,
 'A tiny painting of a sleepy cat watching the moon from a window full of flowers. Comes with a little easel.',
 'Size: 4 × 4 inch mini canvas
Wooden mini easel included
Acrylic, varnished', 'mini-moon', 5),
('strawberry-cake-mini-canvas', 'Strawberry Cake Mini Canvas', 'paintings', 600, null, 1, 7, null, false, true,
 'A sweet slice of strawberry cake painted on a mini canvas. Lovely on a bookshelf or a vanity.',
 'Size: 4 × 4 inch mini canvas
Wooden mini easel included', 'mini-cake', 6),
('paw-print-keychain', 'Paw Print Keychain', 'accessories', 350, null, 15, 31, 'bestseller', false, true,
 'A tiny crochet paw with a pearl charm. Clip it to your keys, bag or pencil case.',
 'Size: about 5 cm
Gold-tone clasp with pearl bead', 'keychain-paw', 7),
('pearl-ribbon-hair-bow', 'Pearl Ribbon Hair Bow', 'accessories', 420, 480, 10, 18, null, true, true,
 'A soft satin bow trimmed with tiny pearls, on a sturdy alligator clip.',
 'Width: about 11 cm
Satin ribbon, faux pearls
Alligator clip', 'bow-pearl', 8),
('gingham-scrunchie-bow', 'Gingham Bow Scrunchie', 'accessories', 300, null, 0, 22, null, false, true,
 'A pastel gingham scrunchie with a floppy bow. Gentle on hair, very cute in photos.',
 'One size
Cotton gingham, elastic inside', 'bow-gingham', 9),
('little-love-gift-box', 'Little Love Gift Box', 'gift-sets', 1600, 1850, 5, 11, null, true, true,
 'A ready-to-give box with a mini crochet cat, a pearl hair bow, a paw keychain and a handwritten note.',
 'Includes: mini cat plush, pearl bow, paw keychain, note card
Gift-wrapped with ribbon', 'gift-box', 10),
('rose-tea-party-set', 'Rose Tea Party Set', 'gift-sets', 2600, null, 3, 4, 'new', false, true,
 'A crochet rose bouquet, a mini canvas of your choice and a lace pouch, packed in a keepsake box.',
 'Includes: 3-stem crochet roses, 1 mini canvas, lace pouch
Keepsake box with satin ribbon', 'gift-basket', 11),
('tiny-treats-bundle', 'Tiny Treats Bundle', 'gift-sets', 850, null, 7, 6, null, false, true,
 'A small bundle of happiness: a keychain, a scrunchie and a sticker sheet. Lovely for birthdays and best friends.',
 'Includes: 1 keychain, 1 scrunchie, 1 sticker sheet', 'gift-mini', 12)
on conflict (slug) do nothing;

-- ---------------------------------------------------------------------
-- 8. Make yourself an admin (run AFTER creating the user in Authentication → Users):
--    insert into public.admins (user_id)
--    select id from auth.users where email = 'her-email@example.com'
--    on conflict do nothing;
-- ---------------------------------------------------------------------
