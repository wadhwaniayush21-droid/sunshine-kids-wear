# Sunshine Kids Wear — Beginner Setup & Launch Guide

Follow these steps once to connect your database, image storage, and private admin dashboard.

---

## 1. Create a Free Supabase Project

1. Go to [https://supabase.com](https://supabase.com) and sign in.
2. Click **New Project**.
3. Choose a project name (for example: `sunshine-kids-wear`), set a strong database password, and pick the **Mumbai (ap-south-1)** region for fast loading in Maharashtra.
4. Wait ~1 minute for the project to finish provisioning.

---

## 2. Run the Database & Storage Schema

1. In your Supabase Dashboard, open **SQL Editor** → **New Query**.
2. Open the file `supabase/schema.sql` from this project and paste its entire contents into the editor.
3. Click **Run**.

This automatically creates:
- `categories` table seeded with the **exact 8 approved categories** (no duplicates).
- `products` table with indexes and automatic `updated_at`.
- `product_images` table supporting multiple photos, ordering, and primary image.
- `admin_profiles` table for single-admin authorization.
- **Row Level Security (RLS)** so visitors can only read published products, and only the authorized admin can edit products or upload photos.
- `product-images` Storage bucket (public read, admin-only upload/delete, max 5 MB, JPG/PNG/WEBP).

---

## 3. Create Your Single Authorized Admin Account

1. In Supabase Dashboard, go to **Authentication** → **Providers** → **Email** and turn **OFF** "Allow new users to sign up" (so no public registration is possible).
2. Go to **Authentication** → **Users** → **Add user** → **Create new user**.
3. Enter your email address and a strong password, and check **Auto Confirm User**.
4. Now go back to **SQL Editor** → **New Query** and run (replacing `YOUR_ADMIN_EMAIL_HERE` with your exact email):

```sql
insert into public.admin_profiles (id, email, full_name, is_admin)
select id, email, 'Sunshine Admin', true
from auth.users
where email = 'YOUR_ADMIN_EMAIL_HERE'
on conflict (id) do update set is_admin = true;
```

---

## 4. Configure Environment Variables (`.env.local`)

1. Copy `.env.local.example` to `.env.local` in the project root:
   ```powershell
   Copy-Item .env.local.example .env.local
   ```
2. In Supabase Dashboard, go to **Settings** → **API**.
3. Copy your **Project URL** and **Publishable / anon key** into `.env.local`:
   ```env
   NEXT_PUBLIC_SUPABASE_URL=https://YOUR-PROJECT.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=YOUR_ANON_KEY
   NEXT_PUBLIC_SITE_URL=http://localhost:3000
   ```
   > **Security note:** Never use or expose the `service_role` key in frontend code or commit `.env.local` to GitHub.

---

## 5. Optional: Add Verified Google Maps Link

Once you confirm the exact shop pin for **Shop No. 64, Japani Bazar, Near Avtar Gali, Opposite Roopam Collection, Ulhasnagar – 2**:

1. Open Google Maps → search and verify the exact pin → click **Share**.
2. Paste the share link into `NEXT_PUBLIC_GOOGLE_MAPS_URL`.
3. Click **Embed a map** → copy the `src="..."` URL from the `<iframe>` into `NEXT_PUBLIC_GOOGLE_MAPS_EMBED_URL`.

---

## 6. Run the Website Locally (Windows)

```powershell
npm.cmd run dev
```

- Public website: `http://localhost:3000`
- Girls' catalogue: `http://localhost:3000/collection`
- Private admin dashboard: `http://localhost:3000/admin`

If PowerShell ever blocks `npm`, use `npm.cmd` (as shown above).
