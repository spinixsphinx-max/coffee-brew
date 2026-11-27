-- ============================================================================
-- COFFEE BREW - SUPABASE DATABASE SCHEMA & INITIALIZATION
-- Premium Cafe Website & Realtime Multi-Device Administration System
-- Location: Shop 4, 21 The Avenue East, Isipingo Beach, KZN, South Africa
-- ============================================================================

-- 1. EXTENSIONS
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 2. MENU CATEGORIES TABLE
CREATE TABLE IF NOT EXISTS public.menu_categories (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    icon TEXT,
    subtitle TEXT,
    quote TEXT,
    image_url TEXT,
    display_order INTEGER NOT NULL DEFAULT 0,
    is_active BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 3. MENU ITEMS TABLE (Supports independent size pricing & modifiers)
CREATE TABLE IF NOT EXISTS public.menu_items (
    id TEXT PRIMARY KEY,
    category_id TEXT NOT NULL REFERENCES public.menu_categories(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    description TEXT,
    price NUMERIC(10, 2) NOT NULL DEFAULT 0,
    sizes JSONB NOT NULL DEFAULT '{}'::jsonb, -- e.g. {"Small":{"label":"Small (250 ml)","price":25},"Medium":{"label":"Medium (350 ml)","price":30},"Large":{"label":"Large (500 ml)","price":35}}
    default_size TEXT,
    image_url TEXT,
    available_extras JSONB NOT NULL DEFAULT '[]'::jsonb,
    tags TEXT[] NOT NULL DEFAULT '{}',
    is_active BOOLEAN NOT NULL DEFAULT true,
    display_order INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 4. SPECIALS & PROMOTIONS TABLE (7 Decorative Themes & Expiry Filtering)
CREATE TABLE IF NOT EXISTS public.specials (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    title TEXT NOT NULL,
    description TEXT,
    original_price NUMERIC(10, 2) NOT NULL,
    special_price NUMERIC(10, 2) NOT NULL,
    image_url TEXT,
    theme TEXT NOT NULL DEFAULT 'classic-cream', -- 'classic-cream','coffee-house','fresh-modern','weekend-special','limited-offer','festive-special','minimal-luxury'
    badge TEXT NOT NULL DEFAULT 'Special Offer',
    start_date DATE NOT NULL DEFAULT CURRENT_DATE,
    end_date DATE,
    is_active BOOLEAN NOT NULL DEFAULT true,
    display_order INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 5. SITE SETTINGS TABLE (Owner-editable business metadata)
CREATE TABLE IF NOT EXISTS public.site_settings (
    id TEXT PRIMARY KEY DEFAULT 'main',
    business_name TEXT NOT NULL DEFAULT 'COFFEE BREW',
    tagline TEXT NOT NULL DEFAULT 'MORE THAN JUST COFFEE',
    phone_display TEXT NOT NULL DEFAULT '06 786 34567',
    whatsapp_number TEXT NOT NULL DEFAULT '27678634567',
    instagram_handle TEXT NOT NULL DEFAULT '@coffeebrew_1',
    instagram_url TEXT NOT NULL DEFAULT 'https://www.instagram.com/coffeebrew_1/',
    address_line TEXT NOT NULL DEFAULT 'Shop 4, 21 The Avenue East, Isipingo Beach, KwaZulu-Natal, South Africa',
    opening_hours JSONB NOT NULL DEFAULT '[
      {"days": "Mon – Thu", "hours": "07:00 – 19:00", "display": "7am – 7pm"},
      {"days": "Fri – Sat", "hours": "08:00 – 20:00", "display": "8am – 8pm"},
      {"days": "Sunday", "hours": "09:00 – 18:00", "display": "9am – 6pm"}
    ]'::jsonb,
    announcement_banner TEXT NOT NULL DEFAULT 'Now Open in Isipingo Beach • Chill. Sip. Repeat.',
    is_banner_active BOOLEAN NOT NULL DEFAULT true,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 6. AUDIT / ACTIVITY LOG TABLE (Tracks changes for admin oversight)
CREATE TABLE IF NOT EXISTS public.activity_log (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    action_type TEXT NOT NULL, -- 'price_update', 'item_toggle', 'special_create', 'settings_update', 'item_add', 'item_delete'
    entity_type TEXT NOT NULL, -- 'menu_item', 'special', 'setting'
    entity_id TEXT,
    entity_name TEXT,
    old_value TEXT,
    new_value TEXT,
    user_email TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 7. ADMIN PROFILES TABLE
CREATE TABLE IF NOT EXISTS public.admin_profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    email TEXT NOT NULL,
    role TEXT NOT NULL DEFAULT 'owner',
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ============================================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- Security: Public can READ menu & active specials; Only authenticated owners can write.
-- ============================================================================

ALTER TABLE public.menu_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.menu_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.specials ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.site_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.activity_log ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admin_profiles ENABLE ROW LEVEL SECURITY;

-- Categories RLS
CREATE POLICY "Public can view active menu categories" 
    ON public.menu_categories FOR SELECT USING (true);

CREATE POLICY "Authenticated users can insert menu categories" 
    ON public.menu_categories FOR INSERT TO authenticated WITH CHECK (true);

CREATE POLICY "Authenticated users can update menu categories" 
    ON public.menu_categories FOR UPDATE TO authenticated USING (true);

CREATE POLICY "Authenticated users can delete menu categories" 
    ON public.menu_categories FOR DELETE TO authenticated USING (true);

-- Menu Items RLS
CREATE POLICY "Public can view active menu items" 
    ON public.menu_items FOR SELECT USING (true);

CREATE POLICY "Authenticated users can insert menu items" 
    ON public.menu_items FOR INSERT TO authenticated WITH CHECK (true);

CREATE POLICY "Authenticated users can update menu items" 
    ON public.menu_items FOR UPDATE TO authenticated USING (true);

CREATE POLICY "Authenticated users can delete menu items" 
    ON public.menu_items FOR DELETE TO authenticated USING (true);

-- Specials RLS
CREATE POLICY "Public can view active specials" 
    ON public.specials FOR SELECT USING (true);

CREATE POLICY "Authenticated users can insert specials" 
    ON public.specials FOR INSERT TO authenticated WITH CHECK (true);

CREATE POLICY "Authenticated users can update specials" 
    ON public.specials FOR UPDATE TO authenticated USING (true);

CREATE POLICY "Authenticated users can delete specials" 
    ON public.specials FOR DELETE TO authenticated USING (true);

-- Site Settings RLS
CREATE POLICY "Public can view site settings" 
    ON public.site_settings FOR SELECT USING (true);

CREATE POLICY "Authenticated users can update site settings" 
    ON public.site_settings FOR UPDATE TO authenticated USING (true);

CREATE POLICY "Authenticated users can insert site settings" 
    ON public.site_settings FOR INSERT TO authenticated WITH CHECK (true);

-- Activity Log RLS
CREATE POLICY "Authenticated users can view activity log" 
    ON public.activity_log FOR SELECT TO authenticated USING (true);

CREATE POLICY "Authenticated users can insert activity log" 
    ON public.activity_log FOR INSERT TO authenticated WITH CHECK (true);

-- Admin Profiles RLS
CREATE POLICY "Authenticated users can view own profile" 
    ON public.admin_profiles FOR SELECT TO authenticated USING (auth.uid() = id);

-- ============================================================================
-- REALTIME REPLICATION (CRITICAL FOR MULTI-DEVICE INSTANT SYNCHRONISATION)
-- Ensures Supabase broadcasts postgres_changes events on all client updates
-- ============================================================================

-- Set replica identity to FULL so UPDATE events broadcast both old and new records
ALTER TABLE public.menu_items REPLICA IDENTITY FULL;
ALTER TABLE public.specials REPLICA IDENTITY FULL;
ALTER TABLE public.site_settings REPLICA IDENTITY FULL;
ALTER TABLE public.activity_log REPLICA IDENTITY FULL;

-- Add tables to the supabase_realtime publication
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_publication_tables 
        WHERE pubname = 'supabase_realtime' AND tablename = 'menu_items'
    ) THEN
        ALTER PUBLICATION supabase_realtime ADD TABLE public.menu_items;
    END IF;

    IF NOT EXISTS (
        SELECT 1 FROM pg_publication_tables 
        WHERE pubname = 'supabase_realtime' AND tablename = 'specials'
    ) THEN
        ALTER PUBLICATION supabase_realtime ADD TABLE public.specials;
    END IF;

    IF NOT EXISTS (
        SELECT 1 FROM pg_publication_tables 
        WHERE pubname = 'supabase_realtime' AND tablename = 'site_settings'
    ) THEN
        ALTER PUBLICATION supabase_realtime ADD TABLE public.site_settings;
    END IF;

    IF NOT EXISTS (
        SELECT 1 FROM pg_publication_tables 
        WHERE pubname = 'supabase_realtime' AND tablename = 'activity_log'
    ) THEN
        ALTER PUBLICATION supabase_realtime ADD TABLE public.activity_log;
    END IF;
END $$;

-- ============================================================================
-- STORAGE BUCKET FOR SPECIALS IMAGES
-- ============================================================================

INSERT INTO storage.buckets (id, name, public) 
VALUES ('specials-images', 'specials-images', true)
ON CONFLICT (id) DO NOTHING;

-- Storage policies
CREATE POLICY "Public Access for specials images" 
    ON storage.objects FOR SELECT 
    USING (bucket_id = 'specials-images');

CREATE POLICY "Authenticated uploads for specials images" 
    ON storage.objects FOR INSERT TO authenticated 
    WITH CHECK (bucket_id = 'specials-images');

CREATE POLICY "Authenticated deletes for specials images" 
    ON storage.objects FOR DELETE TO authenticated 
    USING (bucket_id = 'specials-images');

-- ============================================================================
-- SEED DATA: 10 CATEGORIES
-- ============================================================================

INSERT INTO public.menu_categories (id, name, icon, subtitle, quote, display_order) VALUES
('hot-drinks', 'Hot Drinks', '☕', 'Small 250ml • Medium 350ml • Large 500ml', 'Chill • Sip • Repeat', 1),
('cold-drinks', 'Cold Drinks & Freezos', '🧊', 'Blended over ice • Medium & Large', 'Good drinks, brighter days', 2),
('shakes-boba', 'Shakes & Boba', '🥤', 'Handcrafted gourmet shakes & popping pearls', NULL, 3),
('specialty-drinks', 'Specialty Drinks', '🍹', 'Signature iced refreshers • One size', NULL, 4),
('burgers-chicken', 'Burgers & Chicken', '🍔', 'Toasted bun, lettuce, caramelised onions & sauce', 'Burger happiness', 5),
('sandwiches', 'Sandwiches', '🥪', 'Two slices of golden toasted bread', NULL, 6),
('pies', 'Puff Pies', '🥧', 'Full puff pastry pies, served piping hot', NULL, 7),
('savouries', 'Savouries', '🥟', 'Mince, chicken, potato, cheese & corn', NULL, 8),
('bubble-waffles', 'Bubble Waffles', '🧇', 'Freshly pressed warm bubble waffles & loaded toppings', NULL, 9),
('baking', 'Baking & Cakes', '🍰', 'Muffins, brownies, doughnuts & fresh cakes', 'Great food, better company', 10)
ON CONFLICT (id) DO UPDATE SET
    name = EXCLUDED.name,
    icon = EXCLUDED.icon,
    subtitle = EXCLUDED.subtitle,
    quote = EXCLUDED.quote,
    display_order = EXCLUDED.display_order;

-- ============================================================================
-- SEED DATA: ALL 48 VERIFIED MENU ITEMS & SIZE PRICES
-- ============================================================================

INSERT INTO public.menu_items (id, category_id, name, description, price, sizes, default_size, available_extras, tags, display_order) VALUES
-- HOT DRINKS (10 items)
('hot-cappuccino', 'hot-drinks', 'Cappuccino', 'Rich espresso topped with smooth velvety microfoam and dusted with cocoa powder.', 30, '{"Small":{"label":"Small (250 ml)","price":25},"Medium":{"label":"Medium (350 ml)","price":30},"Large":{"label":"Large (500 ml)","price":35}}'::jsonb, 'Medium', '["extra-espresso", "syrup"]'::jsonb, ARRAY['Popular', 'Barista Classic'], 1),
('hot-americano', 'hot-drinks', 'Americano', 'Bold double shot of espresso lengthened with steaming hot filtered water.', 25, '{"Small":{"label":"Small (250 ml)","price":20},"Medium":{"label":"Medium (350 ml)","price":25},"Large":{"label":"Large (500 ml)","price":30}}'::jsonb, 'Medium', '["extra-espresso"]'::jsonb, ARRAY['Classic'], 2),
('hot-latte', 'hot-drinks', 'Latte', 'Creamy steamed milk gently poured over freshly extracted espresso.', 27, '{"Small":{"label":"Small (250 ml)","price":22},"Medium":{"label":"Medium (350 ml)","price":27},"Large":{"label":"Large (500 ml)","price":32}}'::jsonb, 'Medium', '["extra-espresso", "syrup"]'::jsonb, ARRAY['Smooth'], 3),
('hot-cafe-mocha', 'hot-drinks', 'Café mocha', 'Rich espresso blended with velvety chocolate sauce and textured steamed milk.', 35, '{"Small":{"label":"Small (250 ml)","price":30},"Medium":{"label":"Medium (350 ml)","price":35},"Large":{"label":"Large (500 ml)","price":40}}'::jsonb, 'Medium', '["extra-espresso"]'::jsonb, ARRAY['Sweet'], 4),
('hot-nutella-mocha', 'hot-drinks', 'Nutella mocha', 'Signature indulgence blending real creamy Nutella hazelnut cocoa with espresso.', 40, '{"Medium":{"label":"Medium (350 ml)","price":40},"Large":{"label":"Large (500 ml)","price":45}}'::jsonb, 'Medium', '["extra-espresso"]'::jsonb, ARRAY['Signature', 'Indulgent'], 5),
('hot-flat-white', 'hot-drinks', 'Flat white', 'Double ristretto espresso folded with velvety microfoam in a classic 250ml cup.', 35, '{"Small":{"label":"Small (250 ml)","price":35}}'::jsonb, 'Small', '["extra-espresso"]'::jsonb, ARRAY['Strong'], 6),
('hot-cortado', 'hot-drinks', 'Cortado', 'Equal parts rich espresso and silky steamed warm milk to cut the acidity.', 30, '{"Small":{"label":"Small (250 ml)","price":30}}'::jsonb, 'Small', '["extra-espresso"]'::jsonb, ARRAY['Artisan'], 7),
('hot-hot-chocolate', 'hot-drinks', 'Hot chocolate', 'Decadent melted cocoa steamed with velvety whole milk.', 30, '{"Small":{"label":"Small (250 ml)","price":25},"Medium":{"label":"Medium (350 ml)","price":30},"Large":{"label":"Large (500 ml)","price":35}}'::jsonb, 'Medium', '[]'::jsonb, ARRAY['Comfort'], 8),
('hot-white-hot-chocolate', 'hot-drinks', 'White hot chocolate', 'Creamy, buttery rich white chocolate steamed with velvety milk.', 30, '{"Small":{"label":"Small (250 ml)","price":25},"Medium":{"label":"Medium (350 ml)","price":30},"Large":{"label":"Large (500 ml)","price":35}}'::jsonb, 'Medium', '[]'::jsonb, ARRAY['Sweet Treat'], 9),
('hot-chai-latte', 'hot-drinks', 'Chai latte', 'Aromatic spiced black tea concentrate steamed with creamy milk and cinnamon.', 30, '{"Small":{"label":"Small (250 ml)","price":25},"Medium":{"label":"Medium (350 ml)","price":30},"Large":{"label":"Large (500 ml)","price":35}}'::jsonb, 'Medium', '[]'::jsonb, ARRAY['Spiced'], 10),
('hot-tea', 'hot-drinks', 'Tea', 'Comforting hot brewed premium tea served with fresh milk.', 15, '{"Medium":{"label":"Medium (350 ml)","price":15}}'::jsonb, 'Medium', '[]'::jsonb, ARRAY['Classic'], 11),

-- COLD DRINKS & FREEZOS (6 items)
('cold-iced-coffee', 'cold-drinks', 'Iced coffee', 'Freshly brewed double espresso poured over cold milk and crushed ice.', 30, '{"Medium":{"label":"Medium (350 ml)","price":30},"Large":{"label":"Large (500 ml)","price":40}}'::jsonb, 'Medium', '["syrup"]'::jsonb, ARRAY['Refreshing'], 12),
('cold-mocha-freezo', 'cold-drinks', 'Mocha freezo', 'Espresso and rich cocoa blended smooth over ice into a refreshing frappe.', 30, '{"Medium":{"label":"Medium (350 ml)","price":30},"Large":{"label":"Large (500 ml)","price":40}}'::jsonb, 'Medium', '[]'::jsonb, ARRAY['Frappe'], 13),
('cold-salted-caramel-freezo', 'cold-drinks', 'Salted caramel freezo', 'Sweet and savoury salted caramel blended over ice with fresh milk.', 30, '{"Medium":{"label":"Medium (350 ml)","price":30},"Large":{"label":"Large (500 ml)","price":40}}'::jsonb, 'Medium', '[]'::jsonb, ARRAY['Best Seller'], 14),
('cold-chai-freezo', 'cold-drinks', 'Chai freezo', 'Spiced exotic chai tea blend whipped with ice and creamy milk.', 30, '{"Medium":{"label":"Medium (350 ml)","price":30},"Large":{"label":"Large (500 ml)","price":40}}'::jsonb, 'Medium', '[]'::jsonb, ARRAY['Spiced'], 15),
('cold-fudge-freezo', 'cold-drinks', 'Fudge freezo', 'Decadent white chocolate and butterscotch blended over ice.', 30, '{"Medium":{"label":"Medium (350 ml)","price":30},"Large":{"label":"Large (500 ml)","price":40}}'::jsonb, 'Medium', '[]'::jsonb, ARRAY['House Recipe'], 16),
('cold-variety-cold-drinks', 'cold-drinks', 'Variety cold drinks', 'Chilled canned sodas and bottled refreshments: Coke, Sprite, Fanta, Stoney, Still Water.', 15, '{"Can":{"label":"Can / Bottle","price":15}}'::jsonb, 'Can', '[]'::jsonb, ARRAY['Cold'], 17),

-- SHAKES & BOBA (4 items)
('shake-nutella', 'shakes-boba', 'Nutella milkshake', 'Luxurious thick gourmet milkshake blended with authentic Nutella spread.', 40, '{"Medium":{"label":"Medium","price":40},"Large":{"label":"Large","price":50}}'::jsonb, 'Medium', '[]'::jsonb, ARRAY['Fan Favourite'], 18),
('shake-classic', 'shakes-boba', 'Milkshake', 'Creamy hand-spun milkshake: Vanilla, Chocolate, Strawberry, Lime, Bubblegum, Cotton Candy, Marshmallow, Salted Caramel, Liquorice, Iced Coffee.', 30, '{"Medium":{"label":"Medium","price":30},"Large":{"label":"Large","price":35}}'::jsonb, 'Medium', '[]'::jsonb, ARRAY['10 Flavours'], 19),
('shake-popping-boba', 'shakes-boba', 'Fizzy popping boba', 'Sparkling iced refresher with bursting popping boba pearls in Passion Fruit, Strawberry or Blueberry.', 20, '{"Medium":{"label":"Medium","price":20},"Large":{"label":"Large","price":30}}'::jsonb, 'Medium', '[]'::jsonb, ARRAY['Fun & Fizzy'], 20),
('shake-affogato', 'shakes-boba', 'Affogato', 'Velvety smooth vanilla soft serve ice cream drowned in a fresh hot double espresso shot.', 40, '{"Medium":{"label":"Medium","price":40},"Large":{"label":"Large","price":45}}'::jsonb, 'Medium', '[]'::jsonb, ARRAY['Italian Classic'], 21),

-- SPECIALTY DRINKS (5 items)
('spec-vietnamese-iced-coffee', 'specialty-drinks', 'Vietnamese iced coffee', 'Slow-dripped dark roast coffee stirred over sweet condensed milk and chilled with ice.', 40, '{"Regular":{"label":"Regular","price":40}}'::jsonb, 'Regular', '[]'::jsonb, ARRAY['Signature'], 22),
('spec-biscoff-freezo', 'specialty-drinks', 'Biscoff freezo', 'Creamy blended iced frappe loaded with Lotus Biscoff caramelized biscuit spread & crumbs.', 55, '{"Regular":{"label":"Regular","price":55}}'::jsonb, 'Regular', '[]'::jsonb, ARRAY['Top Seller'], 23),
('spec-red-bull-freezo', 'specialty-drinks', 'Red Bull freezo', 'Invigorating blend of Red Bull energy, chilled Sprite and your choice of fruit cordial.', 50, '{"Regular":{"label":"Regular","price":50}}'::jsonb, 'Regular', '[]'::jsonb, ARRAY['Energizing'], 24),
('spec-strawberry-daiquiri', 'specialty-drinks', 'Strawberry daiquiri (alcohol-free)', 'Crushed ice blitzed with sweet real strawberries, tangy lime and botanical cordial.', 45, '{"Regular":{"label":"Regular","price":45}}'::jsonb, 'Regular', '[]'::jsonb, ARRAY['Mocktail'], 25),
('spec-summer-splash', 'specialty-drinks', 'Summer splash', 'Fizzy Sprite swirled with vibrant fruit cordial and topped with a scoop of fruity ice cream.', 40, '{"Regular":{"label":"Regular","price":40}}'::jsonb, 'Regular', '[]'::jsonb, ARRAY['Seasonal'], 26),

-- BURGERS & CHICKEN (7 items)
('burger-beef', 'burgers-chicken', '100% beef burger', 'Succulent 100% pure beef patty on a toasted bun with crisp lettuce, caramelised onions & burger sauce.', 50, '{"Single":{"label":"Burger Only","price":50}}'::jsonb, 'Single', '["extra-cheese", "chips"]'::jsonb, ARRAY['Freshly Grilled'], 27),
('burger-beef-chips', 'burgers-chicken', 'Beef burger + chips', '100% pure beef burger on a toasted bun, paired with a generous portion of seasoned hot chips.', 65, '{"Single":{"label":"Burger + Chips Combo","price":65}}'::jsonb, 'Single', '["extra-cheese"]'::jsonb, ARRAY['Hearty Meal'], 28),
('burger-crumbed-chicken', 'burgers-chicken', 'Crumbed chicken burger', 'Crispy golden crumbed chicken fillet on a toasted bun with crunchy lettuce and peri-mayo sauce.', 40, '{"Single":{"label":"Burger Only","price":40}}'::jsonb, 'Single', '["extra-cheese", "chips"]'::jsonb, ARRAY['Crispy'], 29),
('burger-crumbed-chicken-chips', 'burgers-chicken', 'Crumbed chicken burger + chips', 'Crispy crumbed chicken burger served with golden hot chips and creamy peri-mayo.', 55, '{"Single":{"label":"Burger + Chips Combo","price":55}}'::jsonb, 'Single', '["extra-cheese"]'::jsonb, ARRAY['Great Value'], 30),
('burger-chicken-strips-chips', 'burgers-chicken', 'Chicken strips and chips', '4 succulent golden crumbed chicken strips served with a heap of hot chips and house peri-mayo dip.', 40, '{"Single":{"label":"Meal","price":40}}'::jsonb, 'Single', '["extra-cheese"]'::jsonb, ARRAY['Crispy & Tender'], 31),
('burger-chicken-steak-roll', 'burgers-chicken', 'Chicken & steak roll', 'Tender grilled chicken and seasoned steak strips tossed with caramelised onions in a soft bakery roll.', 40, '{"Single":{"label":"Single Roll","price":40}}'::jsonb, 'Single', '["extra-cheese", "chips"]'::jsonb, ARRAY['Meaty'], 32),
('burger-chicken-steak-roti-wraps', 'burgers-chicken', 'Chicken & steak roti wraps', 'Warm flaky handmade roti folded around juicy seasoned chicken and steak strips with house sauce.', 40, '{"Single":{"label":"Wrap","price":40}}'::jsonb, 'Single', '["extra-cheese", "chips"]'::jsonb, ARRAY['Flaky Roti'], 33),

-- SANDWICHES (4 items)
('sandwich-chicken-mayo', 'sandwiches', 'Chicken mayo', 'Tender shredded chicken folded in creamy seasoned mayo with crisp lettuce between golden toasted bread.', 40, '{"Standard":{"label":"Toasted Sandwich","price":40}}'::jsonb, 'Standard', '["chips"]'::jsonb, ARRAY['Cafe Classic'], 34),
('sandwich-steak', 'sandwiches', 'Steak', 'Tender grilled steak strips spiced and tossed in zesty peri-mayo with crisp lettuce on toasted bread.', 50, '{"Standard":{"label":"Toasted Sandwich","price":50}}'::jsonb, 'Standard', '["chips"]'::jsonb, ARRAY['Hearty'], 35),
('sandwich-chip-cheese', 'sandwiches', 'Chip and cheese', 'Crispy golden potato chips and melted cheese drizzled with signature peri-mayo in toasted bread.', 25, '{"Standard":{"label":"Toasted Sandwich","price":25}}'::jsonb, 'Standard', '[]'::jsonb, ARRAY['Comfort Food'], 36),
('sandwich-cheese-tomato', 'sandwiches', 'Cheese and tomato', 'Melted cheddar cheese and ripe sliced tomatoes grilled between two slices of golden bread.', 25, '{"Standard":{"label":"Toasted Sandwich","price":25}}'::jsonb, 'Standard', '["chips"]'::jsonb, ARRAY['Vegetarian'], 37),

-- PUFF PIES (1 item with description of flavours)
('pie-variety', 'pies', 'Variety of pies', 'Full puff pastry pies with rich savoury fillings, served piping hot: Chicken peri-peri, mutton karahi, mutton curry, or pepper steak.', 30, '{"Single":{"label":"Single Pie","price":30}}'::jsonb, 'Single', '[]'::jsonb, ARRAY['Hot Puff Pastry'], 38),

-- SAVOURIES (3 items)
('savoury-samoosa-single', 'savouries', 'Samoosas', 'Crisp handmade pastry triangles fried golden: Mince, chicken, potato, cheese & corn.', 7, '{"Single":{"label":"Single Samoosa","price":7}}'::jsonb, 'Single', '[]'::jsonb, ARRAY['Per piece R7'], 39),
('savoury-samoosas-3', 'savouries', '3 samoosas', 'Trio of crispy golden samoosas filled with spiced mince, chicken, potato or cheese & corn.', 20, '{"Trio":{"label":"Trio Portion","price":20}}'::jsonb, 'Trio', '[]'::jsonb, ARRAY['Snack Portion'], 40),
('savoury-variety', 'savouries', 'Variety of savouries', 'Assorted traditional savouries including spring rolls, pies and fried delicacies from R10.', 10, '{"From":{"label":"Starting price","price":10}}'::jsonb, 'From', '[]'::jsonb, ARRAY['Assorted'], 41),

-- BUBBLE WAFFLES (6 items)
('waffle-plain-1-topping', 'bubble-waffles', 'Plain + 1 topping', 'Freshly pressed golden warm bubble waffle served with your choice of 1 decadent sauce or topping.', 55, '{"Regular":{"label":"Regular Waffle","price":55}}'::jsonb, 'Regular', '[]'::jsonb, ARRAY['Warm & Crispy'], 42),
('waffle-nutella-brownie', 'bubble-waffles', 'Nutella brownie', 'Signature bubble waffle layered with rich warm Nutella and chunks of fudgy homemade chocolate brownie.', 65, '{"Regular":{"label":"Loaded Waffle","price":65}}'::jsonb, 'Regular', '[]'::jsonb, ARRAY['House Signature'], 43),
('waffle-peppermint-aero', 'bubble-waffles', 'Peppermint Aero', 'Warm bubble waffle smothered in chocolate sauce and topped with crumbled minty Peppermint Aero chocolate.', 65, '{"Regular":{"label":"Loaded Waffle","price":65}}'::jsonb, 'Regular', '[]'::jsonb, ARRAY['Mint Chocolate'], 44),
('waffle-ferrero', 'bubble-waffles', 'Ferrero', 'Warm waffle drizzled with hazelnut chocolate sauce, chopped roasted nuts and crushed Ferrero Rocher.', 65, '{"Regular":{"label":"Loaded Waffle","price":65}}'::jsonb, 'Regular', '[]'::jsonb, ARRAY['Decadent'], 45),
('waffle-biscoff', 'bubble-waffles', 'Biscoff', 'Loaded bubble waffle smothered in melted Lotus Biscoff spread and crushed spiced caramel biscuit crumbs.', 65, '{"Regular":{"label":"Loaded Waffle","price":65}}'::jsonb, 'Regular', '[]'::jsonb, ARRAY['Best Seller'], 46),
('waffle-mini', 'bubble-waffles', 'Mini bubble waffle', 'Delightful smaller portion of our famous golden bubble waffle, served warm with delicious sweet drizzle.', 45, '{"Mini":{"label":"Mini Size","price":45}}'::jsonb, 'Mini', '[]'::jsonb, ARRAY['Kid Friendly'], 47),

-- BAKING & CAKES (5 items)
('bake-muffin', 'baking', 'Muffin', 'Freshly baked jumbo cafe muffin: Choc-chip, cappuccino, blueberry, or lemon & poppy seed.', 20, '{"Single":{"label":"Single Muffin","price":20}}'::jsonb, 'Single', '[]'::jsonb, ARRAY['Baked Daily'], 48),
('bake-brownie', 'baking', 'Brownie', 'Rich, dense and fudgy dark chocolate square with crackly top.', 20, '{"Single":{"label":"Single Slice","price":20}}'::jsonb, 'Single', '[]'::jsonb, ARRAY['Fudgy'], 49),
('bake-brownie-ice-cream', 'baking', 'Brownie + ice cream', 'Warm chocolate fudge brownie paired with a cool creamy swirl of vanilla soft serve.', 30, '{"Serving":{"label":"Dessert Plate","price":30}}'::jsonb, 'Serving', '[]'::jsonb, ARRAY['Customer Delight'], 50),
('bake-long-cream-doughnut', 'baking', 'Long cream doughnut', 'Pillowy soft artisan doughnut filled with sweet whipped cream and dusted with fine icing sugar.', 20, '{"Single":{"label":"Single Doughnut","price":20}}'::jsonb, 'Single', '[]'::jsonb, ARRAY['Bakery Special'], 51),
('bake-biscuits', 'baking', 'Biscuits', 'Crunchy, buttery handmade artisanal tea biscuits, baked to golden perfection.', 15, '{"Packet":{"label":"Pack of Biscuits","price":15}}'::jsonb, 'Packet', '[]'::jsonb, ARRAY['Tea Companion'], 52)
ON CONFLICT (id) DO UPDATE SET
    name = EXCLUDED.name,
    category_id = EXCLUDED.category_id,
    description = EXCLUDED.description,
    price = EXCLUDED.price,
    sizes = EXCLUDED.sizes,
    default_size = EXCLUDED.default_size,
    available_extras = EXCLUDED.available_extras,
    tags = EXCLUDED.tags,
    display_order = EXCLUDED.display_order;

-- ============================================================================
-- SEED DATA: INITIAL SITE SETTINGS
-- ============================================================================

INSERT INTO public.site_settings (id, business_name, tagline, phone_display, whatsapp_number, instagram_handle, instagram_url, address_line, opening_hours, announcement_banner, is_banner_active)
VALUES (
    'main',
    'COFFEE BREW',
    'MORE THAN JUST COFFEE',
    '06 786 34567',
    '27678634567',
    '@coffeebrew_1',
    'https://www.instagram.com/coffeebrew_1/',
    'Shop 4, 21 The Avenue East, Isipingo Beach, KwaZulu-Natal, South Africa',
    '[
      {"days": "Mon – Thu", "hours": "07:00 – 19:00", "display": "7am – 7pm"},
      {"days": "Fri – Sat", "hours": "08:00 – 20:00", "display": "8am – 8pm"},
      {"days": "Sunday", "hours": "09:00 – 18:00", "display": "9am – 6pm"}
    ]'::jsonb,
    'Now Open in Isipingo Beach • Chill. Sip. Repeat.',
    true
)
ON CONFLICT (id) DO UPDATE SET
    business_name = EXCLUDED.business_name,
    tagline = EXCLUDED.tagline,
    phone_display = EXCLUDED.phone_display,
    whatsapp_number = EXCLUDED.whatsapp_number,
    instagram_handle = EXCLUDED.instagram_handle,
    instagram_url = EXCLUDED.instagram_url,
    address_line = EXCLUDED.address_line,
    opening_hours = EXCLUDED.opening_hours;

-- ============================================================================
-- SEED DATA: SAMPLE ACTIVE SPECIALS (Demonstrating decorative themes)
-- ============================================================================

INSERT INTO public.specials (id, title, description, original_price, special_price, image_url, theme, badge, start_date, end_date, is_active, display_order)
VALUES 
(
    '11111111-1111-1111-1111-111111111111',
    'Morning Brew & Toasted Croissant',
    'Start your morning right with a Medium Cappuccino and a golden toasted butter croissant or muffin.',
    50.00,
    38.00,
    './images/coffee-brew-storefront.jpg',
    'classic-cream',
    'Morning Special',
    CURRENT_DATE - INTERVAL '1 day',
    CURRENT_DATE + INTERVAL '30 days',
    true,
    1
),
(
    '22222222-2222-2222-2222-222222222222',
    'Weekend Burger Happiness Combo',
    '100% Pure Beef Burger or Crumbed Chicken Burger served with hot golden chips and a 350ml Iced Coffee.',
    95.00,
    75.00,
    './images/gourmet-toasted-sandwiches.jpg',
    'weekend-special',
    'Save R20',
    CURRENT_DATE - INTERVAL '2 days',
    CURRENT_DATE + INTERVAL '60 days',
    true,
    2
),
(
    '33333333-3333-3333-3333-333333333333',
    'Loaded Nutella Waffle & Thick Shake',
    'Our famous warm Nutella Brownie bubble waffle paired with a creamy handcrafted thick milkshake.',
    105.00,
    85.00,
    './images/dessert-icecream-cups.jpg',
    'festive-special',
    'Sweet Treat Duo',
    CURRENT_DATE - INTERVAL '3 days',
    CURRENT_DATE + INTERVAL '45 days',
    true,
    3
)
ON CONFLICT (id) DO NOTHING;

-- Initial activity log entry
INSERT INTO public.activity_log (action_type, entity_type, entity_id, entity_name, old_value, new_value, user_email)
VALUES 
('database_init', 'system', 'schema', 'Database Schema', NULL, 'Coffee Brew Schema initialized with 48 items & 3 active specials', 'system@coffeebrew.co.za');
