-- ============================================================================
-- SUNSHINE KIDS WEAR - SUPABASE DATABASE & STORAGE SCHEMA
-- Run this entire script inside: Supabase Dashboard -> SQL Editor -> New Query
-- ============================================================================

-- 1. Enable UUID extension (already enabled on most Supabase projects)
create extension if not exists "pgcrypto";

-- 2. Admin authorization table (Single-admin model, extensible later)
create table if not exists public.admin_profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text not null unique,
  full_name text not null default 'Store Administrator',
  is_admin boolean not null default false,
  created_at timestamptz not null default now()
);

-- Helper function used by Row Level Security policies
create or replace function public.is_store_admin()
returns boolean
language sql
security definer
stable
set search_path = public
as $$
  select exists (
    select 1
    from public.admin_profiles
    where id = auth.uid()
      and is_admin = true
  );
$$;

-- 3. Categories table (exact 8 categories, no duplicates)
create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  slug text not null unique,
  description text,
  image_url text,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

-- 4. Products table (extensible for future e-commerce: orders, cart, inventory)
create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  description text not null,
  category_id uuid not null references public.categories (id) on delete restrict,
  price numeric(10, 2) not null check (price > 0),
  original_price numeric(10, 2) check (original_price is null or original_price >= price),
  age_group text not null,
  sizes text[] not null default '{}',
  stock_quantity integer check (stock_quantity is null or stock_quantity >= 0),
  availability_status text not null default 'available'
    check (availability_status in ('available', 'low_stock', 'sold_out', 'discontinued')),
  is_featured boolean not null default false,
  is_new_arrival boolean not null default false,
  is_published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Helpful indexes for fast catalogue browsing and filtering
create index if not exists idx_products_category_id on public.products (category_id);
create index if not exists idx_products_published_created on public.products (is_published, created_at desc);
create index if not exists idx_products_featured on public.products (is_published, is_featured) where is_featured = true;
create index if not exists idx_products_new_arrival on public.products (is_published, is_new_arrival) where is_new_arrival = true;
create index if not exists idx_products_age_group on public.products (age_group);
create index if not exists idx_products_availability on public.products (availability_status);

-- Automatic updated_at trigger
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_products_updated_at on public.products;
create trigger trg_products_updated_at
  before update on public.products
  for each row
  execute function public.set_updated_at();

-- 5. Product images table (supports multiple photos, ordering, primary image)
create table if not exists public.product_images (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products (id) on delete cascade,
  image_url text not null,
  storage_path text,
  alt_text text,
  sort_order integer not null default 0,
  is_primary boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists idx_product_images_product_id
  on public.product_images (product_id, sort_order asc);

-- ============================================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- ============================================================================

alter table public.admin_profiles enable row level security;
alter table public.categories enable row level security;
alter table public.products enable row level security;
alter table public.product_images enable row level security;

-- admin_profiles: users can only read their own row
drop policy if exists "Admin can read own profile" on public.admin_profiles;
create policy "Admin can read own profile"
  on public.admin_profiles
  for select
  using (auth.uid() = id);

-- categories: anyone can read; only store admin can modify
drop policy if exists "Public can read categories" on public.categories;
create policy "Public can read categories"
  on public.categories
  for select
  using (true);

drop policy if exists "Admin can manage categories" on public.categories;
create policy "Admin can manage categories"
  on public.categories
  for all
  using (public.is_store_admin())
  with check (public.is_store_admin());

-- products: public reads published only; admin has full CRUD
drop policy if exists "Public can read published products" on public.products;
create policy "Public can read published products"
  on public.products
  for select
  using (is_published = true or public.is_store_admin());

drop policy if exists "Admin can insert products" on public.products;
create policy "Admin can insert products"
  on public.products
  for insert
  with check (public.is_store_admin());

drop policy if exists "Admin can update products" on public.products;
create policy "Admin can update products"
  on public.products
  for update
  using (public.is_store_admin())
  with check (public.is_store_admin());

drop policy if exists "Admin can delete products" on public.products;
create policy "Admin can delete products"
  on public.products
  for delete
  using (public.is_store_admin());

-- product_images: public reads images for published products; admin has full CRUD
drop policy if exists "Public can read published product images" on public.product_images;
create policy "Public can read published product images"
  on public.product_images
  for select
  using (
    public.is_store_admin()
    or exists (
      select 1
      from public.products p
      where p.id = product_images.product_id
        and p.is_published = true
    )
  );

drop policy if exists "Admin can insert product images" on public.product_images;
create policy "Admin can insert product images"
  on public.product_images
  for insert
  with check (public.is_store_admin());

drop policy if exists "Admin can update product images" on public.product_images;
create policy "Admin can update product images"
  on public.product_images
  for update
  using (public.is_store_admin())
  with check (public.is_store_admin());

drop policy if exists "Admin can delete product images" on public.product_images;
create policy "Admin can delete product images"
  on public.product_images
  for delete
  using (public.is_store_admin());

-- ============================================================================
-- SEED THE EXACT 8 APPROVED CATEGORIES (IDEMPOTENT / NO DUPLICATES)
-- ============================================================================

insert into public.categories (name, slug, description, image_url, sort_order)
values
  ('Frocks & Dresses', 'frocks-and-dresses', 'Graceful everyday frocks and occasion-ready silhouettes for every age.', '/images/categories/frocks-and-dresses.svg', 1),
  ('Casual Wear', 'casual-wear', 'Soft, breathable tops, tees, and relaxed daily outfits made to move.', '/images/categories/casual-wear.svg', 2),
  ('Ethnic Wear', 'ethnic-wear', 'Festive kurtas, lehengas, and traditional ensembles crafted for celebrations.', '/images/categories/ethnic-wear.svg', 3),
  ('Party Wear', 'party-wear', 'Statement gowns and shimmering dresses for birthdays and special evenings.', '/images/categories/party-wear.svg', 4),
  ('Nightwear', 'nightwear', 'Gentle cotton pyjama sets and cozy sleepwear for restful nights.', '/images/categories/nightwear.svg', 5),
  ('Co-ord Sets', 'co-ord-sets', 'Effortlessly paired two-piece sets styled for modern everyday charm.', '/images/categories/co-ord-sets.svg', 6),
  ('Western Wear', 'western-wear', 'Chic contemporary styles, jumpsuits, and trend-forward outfits for girls.', '/images/categories/western-wear.svg', 7),
  ('Baby Collection', 'baby-collection', 'Delicate newborn to infant essentials designed with extra-soft care.', '/images/categories/baby-collection.svg', 8)
on conflict (slug) do update set
  name = excluded.name,
  description = excluded.description,
  image_url = excluded.image_url,
  sort_order = excluded.sort_order;

-- ============================================================================
-- SUPABASE STORAGE BUCKET FOR PRODUCT IMAGES
-- ============================================================================

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'product-images',
  'product-images',
  true,
  5242880,
  array['image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do update set
  public = true,
  file_size_limit = 5242880,
  allowed_mime_types = array['image/jpeg', 'image/png', 'image/webp'];

-- Storage RLS policies
drop policy if exists "Public can view product images" on storage.objects;
create policy "Public can view product images"
  on storage.objects
  for select
  using (bucket_id = 'product-images');

drop policy if exists "Admin can upload product images" on storage.objects;
create policy "Admin can upload product images"
  on storage.objects
  for insert
  with check (bucket_id = 'product-images' and public.is_store_admin());

drop policy if exists "Admin can update product images" on storage.objects;
create policy "Admin can update product images"
  on storage.objects
  for update
  using (bucket_id = 'product-images' and public.is_store_admin())
  with check (bucket_id = 'product-images' and public.is_store_admin());

drop policy if exists "Admin can delete product images" on storage.objects;
create policy "Admin can delete product images"
  on storage.objects
  for delete
  using (bucket_id = 'product-images' and public.is_store_admin());

-- ============================================================================
-- FINAL STEP: GRANT ADMIN ACCESS TO YOUR SINGLE AUTHORIZED ACCOUNT
-- ============================================================================
-- 1. In Supabase Dashboard -> Authentication -> Users -> "Add user"
--    Create your single admin account with your email and a strong password.
--    (Also disable public sign-ups in Authentication -> Providers -> Email.)
-- 2. Replace 'YOUR_ADMIN_EMAIL_HERE' below with that exact email and run:
--
-- insert into public.admin_profiles (id, email, full_name, is_admin)
-- select id, email, 'Sunshine Admin', true
-- from auth.users
-- where email = 'YOUR_ADMIN_EMAIL_HERE'
-- on conflict (id) do update set is_admin = true;
