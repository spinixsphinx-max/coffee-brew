# COFFEE BREW – SUPABASE DATABASE & REALTIME SYNC SETUP GUIDE

This guide walks you through connecting your **Coffee Brew** website to a free **Supabase** cloud database with real-time multi-device synchronisation.

---

## 1. Architecture: How Multi-Device Sync Works

Previously, changes made on one phone (Phone B) did not reflect on customer phones (Phone A) because data was stored in browser `localStorage` or static files requiring a code rebuild.

Coffee Brew now uses a unified cloud architecture:

```
[Owner Phone / Laptop (Phone B)]
           │
           │ 1. Admin updates Cappuccino price to R32 or adds Special
           ▼
[Supabase Cloud Database (PostgreSQL)]
           │
           │ 2. Row Level Security (RLS) verifies owner session
           │ 3. postgres_changes event emitted over WebSockets
           ▼
[All Customer Phones (Phone A)] ──► Realtime DOM updates instantaneously (No refresh needed!)
```

### Key Reliability Safeguards
1. **Supabase Realtime WebSockets**: Instant event broadcast within 100ms.
2. **Phone Wake / Tab Refocus (`visibilitychange`)**: When a customer unlocks their phone or returns to the browser tab, the site automatically polls for updates.
3. **Reconnection Recovery (`online`)**: Automatically refetches if the customer moved through poor cell coverage.
4. **Heartbeat Poll Fallback**: Checks every 30 seconds as a safety net.

---

## 2. Step 1: Create a Free Supabase Project

1. Visit [https://supabase.com](https://supabase.com) and click **Sign Up** (free tier includes 500MB database and 200 concurrent Realtime connections, more than enough for a high-volume cafe).
2. Click **New Project**.
3. Fill in:
   - **Name**: `coffee-brew`
   - **Database Password**: Choose a strong password (save it safely).
   - **Region**: Choose the closest region (e.g. `EU (Frankfurt)` or `London`).
   - **Pricing Plan**: Free Tier.
4. Click **Create new project** and wait ~2 minutes for initialization.

---

## 3. Step 2: Execute the Database Migration (`supabase-schema.sql`)

1. In your Supabase Project Dashboard, click on the **SQL Editor** tab (icon on the left sidebar: `>_`).
2. Click **New Query**.
3. Open `supabase-schema.sql` from your project folder:
   - Copy the entire contents of `supabase-schema.sql`.
4. Paste it into the Supabase SQL Editor.
5. Click **Run** (green button at the bottom right).
6. You will see: `Success. No rows returned.`

### What this migration created:
- ✅ **`menu_categories`**: All 10 cafe categories with display orders and quotes.
- ✅ **`menu_items`**: All 48 authentic menu items seeded with their verified prices and size matrices (`Small`, `Medium`, `Large`).
- ✅ **`specials`**: Promotional campaigns table supporting 7 decorative themes and expiry dates.
- ✅ **`site_settings`**: Editable phone, WhatsApp ordering number, Instagram, address, and opening hours.
- ✅ **`activity_log`**: Audit log recording previous vs new prices and authors.
- ✅ **Row Level Security (RLS)**: Public can read active items; only authenticated owners can write.
- ✅ **Realtime Publication**: `menu_items`, `specials`, and `site_settings` configured for instant broadcast.
- ✅ **Storage Bucket**: `specials-images` bucket configured with public read access.

---

## 4. Step 3: Create the Owner Admin User

1. In the Supabase Dashboard, click on **Authentication** (person icon on left menu) -> **Users**.
2. Click **Add User** -> **Create user**.
3. Enter:
   - **User Email**: `owner@coffeebrew.co.za` (or your personal email).
   - **User Password**: Choose a strong password (e.g. `CoffeeBrew2026!`).
   - **Auto Confirm User?**: Check this box so no email verification link is required.
4. Click **Create user**.

---

## 5. Step 4: Connect the Website to Your Supabase Project

1. In Supabase Dashboard, go to **Project Settings** (gear icon) -> **API**.
2. Find:
   - **Project URL**: (e.g. `https://xuxwzchvbtrmjlduvypk.supabase.co`)
   - **Project API keys** -> **`anon` `public`** key (starts with `eyJ...`).
   *(Never use `service_role` key).*
3. Open the Coffee Brew Admin portal on your computer or phone:
   - Local: `http://localhost:8080/admin`
   - Production: `https://your-domain.vercel.app/admin`
4. Click the **DB Settings** button in the header.
5. Paste your **Project URL** and **Anon Key**.
6. Click **Test Connection** -> Confirm the green checkmark appears: `✓ Successfully connected to live Supabase database!`.
7. Click **Save & Connect**.

*Tip: You can also edit `src/config/supabaseConfig.js` and paste your URL and Anon Key directly as defaults.*

---

## 6. Step 5: How to Test Multi-Device Sync (The 2-Phone Test)

To prove that multi-device synchronisation works without page reloads:

1. **On Device 1 (Customer Phone / Tab 1)**:
   - Open `http://localhost:8080/` (or your live site).
   - Scroll down to the **Hot Drinks** section and look at **Cappuccino** (`R30` for Medium).
2. **On Device 2 (Owner Phone / Tab 2)**:
   - Open `http://localhost:8080/admin` and log in.
   - Go to the **Manage Menu** tab.
   - Click **Edit** next to **Cappuccino**.
   - Change the Medium price to `32`.
   - Click **Save & Sync**.
3. **Observe Device 1**:
   - **Without touching or refreshing Device 1**, the Medium Cappuccino price button instantly flashes green and changes from `R30` to `R32`!
   - Tap the `R32` button on Device 1: WhatsApp automatically opens with the text:
     `Hi Coffee Brew, I would like to order: Cappuccino (Medium 350ml - R32).`
4. **Test Specials Sync**:
   - On Device 2, go to **Specials Builder**.
   - Create a special titled "Friday Freezo Frenzy", price `R35`, theme `Weekend Special`.
   - Click **Save Special**.
   - Observe Device 1: The new special card immediately animates into the **Specials & Promotions** section on the homepage!

---

## 7. Step 6: Deploying to Production (Vercel)

The website is 100% static, production-grade, and includes `vercel.json` for seamless `/admin` routing:

1. Push your repository to GitHub.
2. In [Vercel](https://vercel.com):
   - Click **Add New...** -> **Project**.
   - Select your `coffee-brew` GitHub repository.
   - Framework Preset: **Other**.
   - Root Directory: `./`.
3. Add Environment Variables (optional, or configure via the `/admin` UI):
   - `VITE_SUPABASE_URL` = `https://your-project.supabase.co`
   - `VITE_SUPABASE_ANON_KEY` = `your_anon_key`
4. Click **Deploy**.

Your live URL (e.g. `https://coffee-brew-kzn.vercel.app`) will be live, and `https://coffee-brew-kzn.vercel.app/admin` will serve your protected owner dashboard!
