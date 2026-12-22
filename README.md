# nspace_ 🎀

**Version 2.0.0**: customer sign-in with Google, polka-dot styling, #FAE6E7 background. Version 1 is tagged `v1.0.0`.

A dreamy, mobile-first shop for handmade crochet, paintings, accessories and gift sets. It's built for customers in Bangladesh: Cash on Delivery only, prices in ৳, and Chattogram delivery zones.

**Stack:** Next.js 16 (App Router) · TypeScript · Tailwind CSS v4 · Framer Motion · Supabase (Postgres, Auth, Storage) · Vercel (free Hobby plan)

---

## Run it locally

```bash
npm install
npm run dev          # http://localhost:3000
```

If `.env.local` has no Supabase keys, the site runs in **demo mode**. Products, orders, requests and settings are kept in your browser's localStorage, so you can try every feature straight away. In demo mode the admin panel (`/admin`) accepts any email with the password **`demo`**.

Other scripts: `npm run build` (production build) and `npm run lint` (type-check).

---

## 1. Create the Supabase project

1. Go to <https://supabase.com>, sign in, and click **New project** (the Free plan is fine). Pick the region **Mumbai (ap-south-1)**, which is the closest to Bangladesh.
2. When the project is ready, open **SQL Editor → New query**. Paste the whole of [`supabase/schema.sql`](supabase/schema.sql) and click **Run**.
   This creates:
   - the tables, with Row Level Security turned on for every one
   - the `place_order` and `track_order` functions
   - the public `product-images` storage bucket
   - the seed data: 12 sample products with placeholder art, plus delivery settings for Chattogram

   You can run the file again safely. It won't duplicate anything.

## 2. Create her admin account

1. In Supabase go to **Authentication → Users → Add user → Create new user**.
   Enter her email and a strong password, and tick **Auto confirm user**.
2. Open **SQL Editor** and run the following, using her real email:

   ```sql
   insert into public.admins (user_id)
   select id from auth.users where email = 'her-email@example.com'
   on conflict do nothing;
   ```

Only users listed in `admins` can see orders or change products, requests and settings. Everyone else is blocked by the database itself, not only by the website.

## 3. Customer sign-in with Google (v2)

Anyone can browse, but customers must **sign in with Google to place an order**. Admin access is unaffected: a Google user is just a customer unless they are in `admins`.

1. **Keep sign-ups ON.** In **Authentication → Sign In / Providers → User Signups**, leave **Allow new users to sign up** switched on. Otherwise new customers can't create an account with Google. This is safe: only users in `admins` can manage the shop.
2. **Create a Google OAuth client.** Go to <https://console.cloud.google.com> → create a project → **APIs & Services → OAuth consent screen**: choose *External*, fill in the app name (nspace_), support email and logo, then **Publish app**. Next, **Credentials → Create credentials → OAuth client ID → Web application**:
   - *Authorized JavaScript origins*: `https://nspxce.vercel.app`
   - *Authorized redirect URIs*: `https://<your-project-ref>.supabase.co/auth/v1/callback` (copy it from the Google provider page in Supabase)
3. **Turn on Google in Supabase.** In **Authentication → Sign In / Providers → Google**, switch it on, paste the **Client ID** and **Client Secret**, and save.
4. **Allow the redirect back to the shop.** In **Authentication → URL Configuration**, set **Site URL** to `https://nspxce.vercel.app` and add these **Redirect URLs**: `https://nspxce.vercel.app/**` and `http://localhost:3000/**`.

In demo mode, "Continue with Google" signs you in as a pretend shopper, so you can try the whole flow without any setup.

## 4. Environment variables

Copy `.env.local.example` to `.env.local` and fill it in from **Project Settings → API Keys** (or **Data API**):

```
NEXT_PUBLIC_SUPABASE_URL=https://YOUR-PROJECT.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=sb_publishable_...   # the publishable / anon key, NOT the secret/service key
NEXT_PUBLIC_SITE_URL=https://your-site.vercel.app  # optional, used for social previews
```

The anon/publishable key is designed to be public. Never put the `service_role` / secret key anywhere in this project.

## 5. Deploy to Vercel (free)

1. Push this folder to a GitHub repository. `.env.local` is git-ignored, so your keys stay out of the repo.
2. Go to <https://vercel.com/new>, import the repository, and keep the defaults (Framework: Next.js).
3. Under **Environment Variables**, add `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` (and `NEXT_PUBLIC_SITE_URL` if you like).
4. Click **Deploy**. Every later push to `main` redeploys automatically.

You can also use the CLI: `npx vercel login`, then `npx vercel --prod`, then add the same variables with `npx vercel env add`.

> Free-plan note: a Supabase Free project pauses after about a week with no activity. Normal shop traffic keeps it awake. If it ever pauses, click **Restore** in the Supabase dashboard.

---

## How it fits together

```
supabase/schema.sql        tables, RLS, RPCs, storage bucket, seed data
src/app/(shop)/            customer pages: home (hero, shop, custom order, about, FAQ) and /track
src/app/admin/             admin panel: dashboard, orders, products, requests, settings, login
src/components/art/        all original SVG art (cats, cameo frame, bows, roses, product placeholders)
src/components/fx/         petals, sparkles, floating cats, fade-up, fly-to-cart
src/components/…           layout, shop, cart/checkout, sections, ui (modal, toast, confirm)
src/lib/api.ts             one data API → Supabase, or demo.ts (localStorage) when there are no keys
src/lib/store.tsx          bag + wishlist (localStorage), drawer/modal state
```

### Security model
- **RLS on every table.** Visitors can read *visible* products and the settings, and can insert a custom request (validated). A signed-in customer can read **only their own** orders. Everything else needs `is_admin()`.
- **Orders can only be created through `place_order(customer, items)`, and only by a signed-in customer.** Anonymous visitors can't call it at all, and it also checks `auth.uid()` and raises `LOGIN_REQUIRED`. The order is saved with the customer's `user_id`. This is a `security definer` function. It validates every field, locks the product rows (`FOR UPDATE`), uses the **database prices** (whatever price the browser sends is ignored), checks and decrements stock, increases `sold`, works out delivery from the settings, and generates a unique `NSP-XXXXXX` code. It also allows at most 5 orders per phone number or account every 30 minutes.
- **`track_order(code, phone)`** returns only the status and the item names and quantities, and only when both the code and the phone number match.
- **Storage:** anyone can view `product-images`, but only admins can upload or delete.
- Supabase's security advisor flags `track_order` and `is_admin` as "callable by anon", and `place_order` as callable by signed-in users. That is intentional: they are the public API, and `is_admin()` only reports on the caller.
- Cancelling an order does **not** restock automatically. Adjust the stock in Products if needed.

### Customising
- Colours and fonts: `src/app/globals.css` (`@theme` block) and `src/app/layout.tsx`.
- Announcement, delivery charges and labels, free-delivery threshold, contact links, About text and FAQ: all editable in **/admin → Settings**.
- Product photos: **/admin → Products → edit → Add photos**. Photos are resized in the browser to about 1400px JPEG, and the first photo is the cover. Until a product has a photo, it shows its cute placeholder drawing.
