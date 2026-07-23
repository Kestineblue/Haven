/*
# Haven Platform — Core Schema (Fixed)

Creates profiles, listings, saved_listings, and payment_methods tables with RLS policies and seed data.

## New Tables
1. profiles — user display info linked to auth.users
2. listings — all property/service listings (buy/rent/land/stay/mover)
3. saved_listings — auth-gated user saves
4. payment_methods — user payment accounts

## Security
- RLS enabled on all tables
- listings: public read via anon+authenticated
- saved_listings, payment_methods: owner-scoped authenticated only
- profiles: owner-scoped authenticated only
*/

-- ============================================================
-- PROFILES
-- ============================================================
CREATE TABLE IF NOT EXISTS profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name text,
  phone text,
  avatar_url text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "select_own_profile" ON profiles;
CREATE POLICY "select_own_profile" ON profiles FOR SELECT
  TO authenticated USING (auth.uid() = id);

DROP POLICY IF EXISTS "insert_own_profile" ON profiles;
CREATE POLICY "insert_own_profile" ON profiles FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = id);

DROP POLICY IF EXISTS "update_own_profile" ON profiles;
CREATE POLICY "update_own_profile" ON profiles FOR UPDATE
  TO authenticated USING (auth.uid() = id) WITH CHECK (auth.uid() = id);

DROP POLICY IF EXISTS "delete_own_profile" ON profiles;
CREATE POLICY "delete_own_profile" ON profiles FOR DELETE
  TO authenticated USING (auth.uid() = id);

CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  INSERT INTO profiles (id, full_name)
  VALUES (NEW.id, COALESCE(NEW.raw_user_meta_data->>'full_name', ''))
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION handle_new_user();

-- ============================================================
-- LISTINGS
-- ============================================================
CREATE TABLE IF NOT EXISTS listings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  type text NOT NULL CHECK (type IN ('buy', 'rent', 'land', 'stay', 'mover')),
  title text NOT NULL,
  description text,
  price numeric,
  price_unit text DEFAULT 'XAF',
  address text,
  city text,
  country text DEFAULT 'Cameroon',
  bedrooms integer,
  bathrooms integer,
  sqft integer,
  images text[],
  amenities text[],
  rating numeric(3,1),
  review_count integer DEFAULT 0,
  badge text,
  host_name text,
  is_featured boolean DEFAULT false,
  is_active boolean DEFAULT true,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE listings ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "public_select_listings" ON listings;
CREATE POLICY "public_select_listings" ON listings FOR SELECT
  TO anon, authenticated USING (is_active = true);

-- ============================================================
-- SAVED LISTINGS
-- ============================================================
CREATE TABLE IF NOT EXISTS saved_listings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  listing_id uuid NOT NULL REFERENCES listings(id) ON DELETE CASCADE,
  created_at timestamptz DEFAULT now(),
  UNIQUE(user_id, listing_id)
);

ALTER TABLE saved_listings ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "select_own_saved" ON saved_listings;
CREATE POLICY "select_own_saved" ON saved_listings FOR SELECT
  TO authenticated USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "insert_own_saved" ON saved_listings;
CREATE POLICY "insert_own_saved" ON saved_listings FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "delete_own_saved" ON saved_listings;
CREATE POLICY "delete_own_saved" ON saved_listings FOR DELETE
  TO authenticated USING (auth.uid() = user_id);

-- ============================================================
-- PAYMENT METHODS
-- ============================================================
CREATE TABLE IF NOT EXISTS payment_methods (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  type text NOT NULL CHECK (type IN ('mtn_momo', 'orange_momo', 'bitcoin', 'paypal', 'virtual_card')),
  display_name text NOT NULL,
  details jsonb DEFAULT '{}'::jsonb,
  is_default boolean DEFAULT false,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE payment_methods ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "select_own_payments" ON payment_methods;
CREATE POLICY "select_own_payments" ON payment_methods FOR SELECT
  TO authenticated USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "insert_own_payments" ON payment_methods;
CREATE POLICY "insert_own_payments" ON payment_methods FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "update_own_payments" ON payment_methods;
CREATE POLICY "update_own_payments" ON payment_methods FOR UPDATE
  TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "delete_own_payments" ON payment_methods;
CREATE POLICY "delete_own_payments" ON payment_methods FOR DELETE
  TO authenticated USING (auth.uid() = user_id);

-- ============================================================
-- SEED DATA
-- ============================================================

-- BUY listings
INSERT INTO listings (type, title, description, price, price_unit, address, city, bedrooms, bathrooms, sqft, images, amenities, badge, is_featured)
VALUES
  ('buy', 'Elegant 4BR Family Residence',
   'A stunning family home with contemporary finishes, lush garden, and open-plan living spaces. Situated in one of Douala''s most sought-after neighborhoods.',
   485000000, 'XAF', '14 Rue des Bougainvillées, Bonapriso', 'Douala', 4, 3, 2800,
   ARRAY['https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=800&q=80','https://images.unsplash.com/photo-1600585154526-990dced4db0d?auto=format&fit=crop&w=800&q=80'],
   ARRAY['Garden','Garage','Security','Generator','Air Conditioning'], 'Featured', true),

  ('buy', 'Modern Penthouse Apartment',
   'Breathtaking panoramic views from this luxurious penthouse. Floor-to-ceiling windows, gourmet kitchen, and private rooftop terrace.',
   320000000, 'XAF', 'Immeuble Central, Avenue Kennedy', 'Yaoundé', 3, 2, 1950,
   ARRAY['https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=800&q=80','https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?auto=format&fit=crop&w=800&q=80'],
   ARRAY['Rooftop Terrace','Concierge','Gym','Pool','Parking'], 'New Listing', true),

  ('buy', 'Beachfront Colonial Villa',
   'Timeless colonial architecture meets modern comfort in this stunning oceanfront estate. Private beach access and tropical gardens.',
   920000000, 'XAF', 'Plage de Kribi Nord', 'Kribi', 5, 4, 4200,
   ARRAY['https://images.unsplash.com/photo-1613977257363-707ba9348227?auto=format&fit=crop&w=800&q=80'],
   ARRAY['Private Beach','Pool','Outdoor Kitchen','Staff Quarters','Sea View'], 'Exclusive', true),

  ('buy', 'Contemporary Townhouse',
   'A beautifully designed townhouse in a secure estate with excellent amenities and easy access to schools and shopping.',
   195000000, 'XAF', 'Résidence Palmier, Kotto', 'Douala', 3, 2, 1600,
   ARRAY['https://images.unsplash.com/photo-1568605114967-8130f3a36994?auto=format&fit=crop&w=800&q=80'],
   ARRAY['Gated Estate','Parking','Security','Water Supply'], NULL, false)
ON CONFLICT DO NOTHING;

-- RENT listings
INSERT INTO listings (type, title, description, price, price_unit, address, city, bedrooms, bathrooms, sqft, images, amenities, badge, is_featured)
VALUES
  ('rent', 'Spacious 3BR Executive Apartment',
   'Fully furnished executive apartment in the heart of the city. Premium finishes, 24/7 security, and underground parking included.',
   850000, 'XAF/mo', '8 Rue du Commerce, Akwa', 'Douala', 3, 2, 1800,
   ARRAY['https://images.unsplash.com/photo-1574362848149-11496d93a7c7?auto=format&fit=crop&w=800&q=80','https://images.unsplash.com/photo-1556909114-44e3e9399a2c?auto=format&fit=crop&w=800&q=80'],
   ARRAY['Furnished','DSTV','Generator','Parking','Security'], 'Verified', true),

  ('rent', 'Charming Studio in City Center',
   'A stylish studio apartment ideal for young professionals. Walking distance to markets, restaurants, and public transport.',
   180000, 'XAF/mo', '22 Avenue de l''Indépendance', 'Yaoundé', 1, 1, 550,
   ARRAY['https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=800&q=80'],
   ARRAY['Furnished','WiFi','Balcony','Security'], NULL, false),

  ('rent', '2BR Home with Garden & Parking',
   'Lovely two-bedroom house with a private garden, secure parking, and a quiet residential setting perfect for families.',
   320000, 'XAF/mo', 'Quartier Bali, Deido', 'Douala', 2, 1, 1100,
   ARRAY['https://images.unsplash.com/photo-1570129477492-45c003edd2be?auto=format&fit=crop&w=800&q=80'],
   ARRAY['Garden','Parking','Generator','Water'], 'New Listing', false)
ON CONFLICT DO NOTHING;

-- LAND listings
INSERT INTO listings (type, title, description, price, price_unit, address, city, sqft, images, amenities, badge, is_featured)
VALUES
  ('land', 'Prime Commercial Corner Plot',
   'Highly visible corner plot in a high-traffic commercial zone. Ideal for retail, hospitality, or mixed-use development. All utilities at boundary.',
   75000000, 'XAF', 'Carrefour Bonanjo', 'Douala', 8000,
   ARRAY['https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=800&q=80'],
   ARRAY['Corner Plot','Road Access','Electricity','Water','Commercial Zone'], 'Prime', true),

  ('land', 'Agricultural Land 5 Acres',
   'Fertile agricultural land with reliable water access and excellent soil quality. Suitable for farming, agribusiness, or eco-tourism.',
   18000000, 'XAF', 'Bafang Road, Bafang', 'West Region', 21780,
   ARRAY['https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=800&q=80'],
   ARRAY['Fertile Soil','Water Access','Road Access','Flat Terrain'], NULL, false),

  ('land', 'Residential Plot — Quiet Suburb',
   'Well-situated residential plot in a planned estate. Documents intact, ready to build. Peaceful neighbourhood with all amenities nearby.',
   12500000, 'XAF', 'Ngousso Extension', 'Yaoundé', 5000,
   ARRAY['https://images.unsplash.com/photo-1558618666-fcd25c85cd64?auto=format&fit=crop&w=800&q=80'],
   ARRAY['Title Deed','Electricity','Water','Paved Road'], 'Docs Ready', false)
ON CONFLICT DO NOTHING;

-- STAY listings
INSERT INTO listings (type, title, description, price, price_unit, address, city, images, amenities, rating, review_count, badge, host_name, is_featured)
VALUES
  ('stay', 'Luxury Suite — Hotel Sawa',
   'Indulge in this exquisite suite featuring a king-size bed, marble bathroom, rain shower, and sweeping city views. Includes daily breakfast.',
   85000, 'XAF/night', 'Rue Joss, Akwa', 'Douala',
   ARRAY['https://images.unsplash.com/photo-1631049307264-da0ec9d70304?auto=format&fit=crop&w=800&q=80','https://images.unsplash.com/photo-1618773928121-c32242e63f39?auto=format&fit=crop&w=800&q=80'],
   ARRAY['Breakfast','Pool','Gym','Spa','Room Service','WiFi'], 4.9, 312, 'Top Rated', 'Hotel Sawa Douala', true),

  ('stay', 'Boutique Guesthouse — Forest View',
   'A serene boutique guesthouse surrounded by greenery. Perfect for business travellers and weekend escapes. All rooms air-conditioned.',
   35000, 'XAF/night', 'Quartier Bastos, Rue 1.820', 'Yaoundé',
   ARRAY['https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=800&q=80'],
   ARRAY['Breakfast','WiFi','Parking','Garden','Air Conditioning'], 4.7, 189, 'Superhost', 'Maison Verte', false),

  ('stay', 'Oceanfront Eco-Lodge',
   'Wake up to the sound of waves in this stunning eco-lodge perched above the Atlantic. Private bungalows with bamboo finishes and ocean views.',
   120000, 'XAF/night', 'Beach Road South', 'Kribi',
   ARRAY['https://images.unsplash.com/photo-1499793983690-e29da59ef1c2?auto=format&fit=crop&w=800&q=80'],
   ARRAY['Ocean View','Beach Access','Restaurant','WiFi','Kayaks'], 4.8, 97, 'Eco Lodge', 'Kribi Waves Lodge', true)
ON CONFLICT DO NOTHING;

-- MOVER listings
INSERT INTO listings (type, title, description, price, price_unit, address, city, images, amenities, rating, review_count, badge, host_name, is_featured)
VALUES
  ('mover', 'Swift Move Cameroon',
   'Professional moving services for homes and offices. GPS-tracked fleet, trained handlers, and full packing service available. We move across Cameroon and internationally.',
   75000, 'XAF from', 'Bonabéri Industrial Zone', 'Douala',
   ARRAY['https://images.unsplash.com/photo-1601584115197-04ecc0da31d7?auto=format&fit=crop&w=800&q=80'],
   ARRAY['GPS Tracking','Packing Service','Insurance','Nationwide','International'], 4.8, 524, 'Top Mover', 'Swift Move Team', true),

  ('mover', 'Pro Movers Express',
   'Fast, reliable, and affordable. Specialising in apartment and office relocations within Douala and Yaoundé. Free survey included.',
   50000, 'XAF from', 'Logpom Business Park', 'Douala',
   ARRAY['https://images.unsplash.com/photo-1600518464441-9306d9e8b60a?auto=format&fit=crop&w=800&q=80'],
   ARRAY['Free Survey','Storage Available','Weekend Service','Local Moves'], 4.5, 210, NULL, 'Pro Movers Team', false),

  ('mover', 'City to City Logistics',
   'Expert intercity relocation specialists. We handle fragile items, antiques, and vehicles. Transparent pricing with no hidden fees.',
   95000, 'XAF from', 'Rue des Palmiers, Akwa', 'Douala',
   ARRAY['https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?auto=format&fit=crop&w=800&q=80'],
   ARRAY['Fragile Handling','Vehicle Transport','Intercity','Insurance','Tracking'], 4.6, 178, 'Verified', 'C2C Logistics', true)
ON CONFLICT DO NOTHING;
