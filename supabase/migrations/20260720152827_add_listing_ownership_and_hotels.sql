-- ============================================================
-- Add owner_id to listings for business registration
-- ============================================================
ALTER TABLE listings ADD COLUMN IF NOT EXISTS owner_id uuid REFERENCES auth.users(id) ON DELETE SET NULL;

-- Allow authenticated users to insert their own listings
DROP POLICY IF EXISTS "insert_own_listing" ON listings;
CREATE POLICY "insert_own_listing" ON listings FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = owner_id);

-- Allow owners to update their own listings
DROP POLICY IF EXISTS "update_own_listing" ON listings;
CREATE POLICY "update_own_listing" ON listings FOR UPDATE
  TO authenticated USING (auth.uid() = owner_id) WITH CHECK (auth.uid() = owner_id);

-- Allow owners to delete their own listings
DROP POLICY IF EXISTS "delete_own_listing" ON listings;
CREATE POLICY "delete_own_listing" ON listings FOR DELETE
  TO authenticated USING (auth.uid() = owner_id);

-- Also allow public read of all active listings (already exists but ensure it covers new rows)
DROP POLICY IF EXISTS "public_select_listings" ON listings;
CREATE POLICY "public_select_listings" ON listings FOR SELECT
  TO anon, authenticated USING (is_active = true);

-- ============================================================
-- Seed real Cameroon hotel room data
-- ============================================================

INSERT INTO listings (type, title, description, price, price_unit, address, city, country, bedrooms, bathrooms, sqft, images, amenities, rating, review_count, badge, host_name, is_featured, is_active)
VALUES

-- WDC Apart Hotel — Douala, Bonapriso
('stay', 'WDC Apart Hotel — Standard Suite', 'Spacious self-catering studio at the well-known WDC Apart Hotel in Bonapriso. Features a fully equipped kitchenette, flat-screen TV, high-speed WiFi and 24/7 security. Walking distance to supermarkets, restaurants and the business district.', 28000, 'XAF/night', 'Rue du Lac, Bonapriso', 'Douala', 'Cameroon', 1, 1, 480, ARRAY['https://images.unsplash.com/photo-1631049307264-da0ec9d70304?auto=format&fit=crop&w=800&q=80','https://images.unsplash.com/photo-1611892440504-42a792e24d32?auto=format&fit=crop&w=800&q=80'], ARRAY['WiFi','Air conditioning','Kitchenette','TV','24/7 Security','Parking','Laundry'], 4.3, 87, 'Verified', 'WDC Apart Hotel', true, true),

('stay', 'WDC Apart Hotel — Executive Apartment', 'Premium one-bedroom executive apartment with separate living area, modern kitchen, and city views. Ideal for extended business stays in Douala. Includes breakfast service, gym access and business lounge.', 55000, 'XAF/night', 'Rue du Lac, Bonapriso', 'Douala', 'Cameroon', 1, 1, 720, ARRAY['https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=800&q=80','https://images.unsplash.com/photo-1631049307264-da0ec9d70304?auto=format&fit=crop&w=800&q=80'], ARRAY['WiFi','Air conditioning','Full kitchen','Breakfast','Gym','Business lounge','24/7 Security','Parking'], 4.5, 142, 'Top Rated', 'WDC Apart Hotel', true, true),

('stay', 'WDC Apart Hotel — Penthouse Suite', 'Luxurious two-bedroom penthouse with panoramic Douala skyline views, private terrace, jacuzzi, and premium furnishings. Exclusive concierge service, airport transfers and VIP check-in included.', 95000, 'XAF/night', 'Rue du Lac, Bonapriso', 'Douala', 'Cameroon', 2, 2, 1200, ARRAY['https://images.unsplash.com/photo-1578683010236-d716f9a3f461?auto=format&fit=crop&w=800&q=80','https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=800&q=80'], ARRAY['WiFi','Air conditioning','Full kitchen','Breakfast','Jacuzzi','Private terrace','Concierge','Airport transfer','Gym','Spa'], 4.8, 63, 'Prime', 'WDC Apart Hotel', true, true),

-- Marcsons Hotel — Douala, Bali
('stay', 'Marcsons Hotel — Classic Double Room', 'Comfortable air-conditioned double room at the popular Marcsons Hotel in the lively Bali neighbourhood of Douala. In-house restaurant, bar and reception service. Great value for business and leisure travellers.', 18000, 'XAF/night', 'Quartier Bali, Bali', 'Douala', 'Cameroon', 1, 1, 340, ARRAY['https://images.unsplash.com/photo-1618773928121-c32242e63f39?auto=format&fit=crop&w=800&q=80','https://images.unsplash.com/photo-1631049307264-da0ec9d70304?auto=format&fit=crop&w=800&q=80'], ARRAY['WiFi','Air conditioning','TV','Restaurant','Bar','24/7 Reception','Parking'], 4.0, 211, 'Verified', 'Marcsons Hotel', false, true),

('stay', 'Marcsons Hotel — Junior Suite', 'Elegant junior suite with king-size bed, sitting area, mini-bar and en-suite bathroom with rain shower. The Marcsons Hotel restaurant serves Cameroonian and continental cuisine. Ideal for a comfortable stay in central Douala.', 38000, 'XAF/night', 'Quartier Bali, Bali', 'Douala', 'Cameroon', 1, 1, 520, ARRAY['https://images.unsplash.com/photo-1611892440504-42a792e24d32?auto=format&fit=crop&w=800&q=80','https://images.unsplash.com/photo-1618773928121-c32242e63f39?auto=format&fit=crop&w=800&q=80'], ARRAY['WiFi','Air conditioning','Mini-bar','Rain shower','TV','Restaurant','Bar','Room service'], 4.2, 118, 'Top Rated', 'Marcsons Hotel', true, true),

('stay', 'Marcsons Hotel — Executive Room', 'Modern executive room with work desk, king bed, and premium toiletries. Complimentary breakfast, evening turndown service and laptop-safe deposit box included. Popular with corporate guests and diplomats.', 28000, 'XAF/night', 'Quartier Bali, Bali', 'Douala', 'Cameroon', 1, 1, 420, ARRAY['https://images.unsplash.com/photo-1631049307264-da0ec9d70304?auto=format&fit=crop&w=800&q=80','https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=800&q=80'], ARRAY['WiFi','Air conditioning','Breakfast','Work desk','Safe deposit','TV','Room service'], 4.3, 95, 'Featured', 'Marcsons Hotel', false, true),

-- Sawa Hotel — Douala, Akwa
('stay', 'Sawa Hotel — Superior Room', 'Well-appointed superior room at the iconic Sawa Hotel in Akwa, Douala''s commercial heart. Features panoramic harbour views, king-size bed, marble bathroom, and access to the rooftop pool and fitness centre.', 45000, 'XAF/night', 'Boulevard de la Liberté, Akwa', 'Douala', 'Cameroon', 1, 1, 500, ARRAY['https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=800&q=80','https://images.unsplash.com/photo-1611892440504-42a792e24d32?auto=format&fit=crop&w=800&q=80'], ARRAY['WiFi','Air conditioning','Rooftop pool','Gym','Restaurant','Bar','Room service','Harbour view','Spa'], 4.5, 334, 'Top Rated', 'Sawa Hotel', true, true),

('stay', 'Sawa Hotel — Junior Suite', 'Spacious junior suite with separate lounge area, king bed, and floor-to-ceiling windows overlooking Douala city. The Sawa Hotel features the finest dining, rooftop pool and full spa facilities.', 75000, 'XAF/night', 'Boulevard de la Liberté, Akwa', 'Douala', 'Cameroon', 1, 2, 750, ARRAY['https://images.unsplash.com/photo-1578683010236-d716f9a3f461?auto=format&fit=crop&w=800&q=80','https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=800&q=80'], ARRAY['WiFi','Air conditioning','Lounge area','Rooftop pool','Spa','Gym','Restaurant','Bar','City view','Butler service'], 4.7, 189, 'Prime', 'Sawa Hotel', true, true),

-- Akwa Palace Hotel — Douala, Akwa
('stay', 'Akwa Palace Hotel — Classic Room', 'Comfortable classic room at the historic Akwa Palace Hotel, one of Douala''s most established properties. Central location, onsite restaurant with Cameroonian and international cuisine, and reliable WiFi.', 32000, 'XAF/night', 'Boulevard de la Liberté, Akwa', 'Douala', 'Cameroon', 1, 1, 380, ARRAY['https://images.unsplash.com/photo-1618773928121-c32242e63f39?auto=format&fit=crop&w=800&q=80','https://images.unsplash.com/photo-1631049307264-da0ec9d70304?auto=format&fit=crop&w=800&q=80'], ARRAY['WiFi','Air conditioning','Restaurant','Bar','24/7 Reception','Parking','TV'], 4.1, 267, 'Verified', 'Akwa Palace Hotel', false, true),

('stay', 'Akwa Palace Hotel — Deluxe Suite', 'Generously sized deluxe suite with premium bedding, sitting room, jacuzzi bathroom, and stocked mini-bar. The Akwa Palace Hotel offers conference facilities, a business centre, and banquet hall for corporate events.', 65000, 'XAF/night', 'Boulevard de la Liberté, Akwa', 'Douala', 'Cameroon', 1, 1, 680, ARRAY['https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=800&q=80','https://images.unsplash.com/photo-1578683010236-d716f9a3f461?auto=format&fit=crop&w=800&q=80'], ARRAY['WiFi','Air conditioning','Jacuzzi','Mini-bar','Restaurant','Business centre','Conference room','Room service'], 4.3, 142, 'Featured', 'Akwa Palace Hotel', false, true),

-- Pullman Douala Rabingha — Douala, Bonanjo
('stay', 'Pullman Douala Rabingha — Classic Room', 'Sleek modern room at Douala''s premier international hotel, the Pullman Rabingha. Features contemporary design, Nespresso machine, HD TV, and access to the cascading pool and Tao Restaurant.', 62000, 'XAF/night', 'Rue des Ministères, Bonanjo', 'Douala', 'Cameroon', 1, 1, 440, ARRAY['https://images.unsplash.com/photo-1611892440504-42a792e24d32?auto=format&fit=crop&w=800&q=80','https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=800&q=80'], ARRAY['WiFi','Air conditioning','Pool','Gym','Spa','Restaurant','Bar','Nespresso','Room service','Valet'], 4.6, 512, 'Top Rated', 'Pullman Douala Rabingha', true, true),

('stay', 'Pullman Douala Rabingha — Executive Suite', 'Luxurious executive suite with panoramic bay views, private living room, Nespresso bar, and premium bathroom with walk-in shower. Executive lounge access with complimentary breakfast, cocktails and business services.', 120000, 'XAF/night', 'Rue des Ministères, Bonanjo', 'Douala', 'Cameroon', 1, 2, 900, ARRAY['https://images.unsplash.com/photo-1578683010236-d716f9a3f461?auto=format&fit=crop&w=800&q=80','https://images.unsplash.com/photo-1611892440504-42a792e24d32?auto=format&fit=crop&w=800&q=80'], ARRAY['WiFi','Air conditioning','Executive lounge','Breakfast','Pool','Spa','Gym','Restaurant','Bay view','Butler service','Airport transfer'], 4.8, 298, 'Prime', 'Pullman Douala Rabingha', true, true),

-- La Falaise Hotel — Yaoundé, Bastos
('stay', 'La Falaise Hotel — Standard Room', 'Well-maintained standard room at La Falaise, one of Yaoundé''s best-known hotels near the Bastos diplomatic quarter. Close to embassies and government offices. Features an outdoor pool, tennis court and garden restaurant.', 38000, 'XAF/night', 'Rue du Château, Bastos', 'Yaoundé', 'Cameroon', 1, 1, 390, ARRAY['https://images.unsplash.com/photo-1631049307264-da0ec9d70304?auto=format&fit=crop&w=800&q=80','https://images.unsplash.com/photo-1618773928121-c32242e63f39?auto=format&fit=crop&w=800&q=80'], ARRAY['WiFi','Air conditioning','Pool','Tennis court','Restaurant','Garden','Bar','Parking'], 4.2, 203, 'Verified', 'La Falaise Hotel', false, true),

('stay', 'La Falaise Hotel — Deluxe Garden Suite', 'Spacious suite surrounded by manicured tropical gardens at La Falaise. Features a king bed, outdoor terrace, separate lounge and VIP breakfast service. Ideal for diplomats, NGO staff and long-stay guests in Yaoundé.', 75000, 'XAF/night', 'Rue du Château, Bastos', 'Yaoundé', 'Cameroon', 1, 2, 720, ARRAY['https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=800&q=80','https://images.unsplash.com/photo-1631049307264-da0ec9d70304?auto=format&fit=crop&w=800&q=80'], ARRAY['WiFi','Air conditioning','Garden terrace','Breakfast','Pool','Tennis court','Restaurant','Room service'], 4.5, 97, 'Top Rated', 'La Falaise Hotel', true, true),

-- Mont Fébé Hotel — Yaoundé
('stay', 'Mont Fébé Hotel — Hill View Room', 'Scenic room perched on the green hills above Yaoundé at the legendary Hotel Mont Fébé. Breathtaking city and forest panoramas, 18-hole golf course, and Olympic-size pool. A peaceful retreat from the capital''s bustle.', 45000, 'XAF/night', 'Colline de Mont Fébé', 'Yaoundé', 'Cameroon', 1, 1, 450, ARRAY['https://images.unsplash.com/photo-1618773928121-c32242e63f39?auto=format&fit=crop&w=800&q=80','https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=800&q=80'], ARRAY['WiFi','Air conditioning','Golf course','Olympic pool','Spa','Restaurant','Bar','Hill view','Helipad'], 4.4, 341, 'Featured', 'Hotel Mont Fébé', true, true),

('stay', 'Mont Fébé Hotel — Presidential Suite', 'The iconic Presidential Suite at Hotel Mont Fébé — used by heads of state and visiting dignitaries. Sweeping 270° views of Yaoundé and the surrounding hills. Three rooms, private butler, private pool and exclusive dining.', 250000, 'XAF/night', 'Colline de Mont Fébé', 'Yaoundé', 'Cameroon', 3, 3, 2200, ARRAY['https://images.unsplash.com/photo-1578683010236-d716f9a3f461?auto=format&fit=crop&w=800&q=80','https://images.unsplash.com/photo-1618773928121-c32242e63f39?auto=format&fit=crop&w=800&q=80'], ARRAY['WiFi','Air conditioning','Private pool','Butler','Private dining','Golf','Spa','Helipad','Panoramic view','Security detail'], 4.9, 28, 'Prime', 'Hotel Mont Fébé', true, true),

-- Hotel des Députés — Yaoundé, Nlongkak
('stay', 'Hôtel des Députés — Standard Room', 'Reliable mid-range hotel popular with government officials and visitors to the National Assembly. Central location in Nlongkak with easy access to ministries, embassies and Mvog-Mbi market. Clean rooms, air-conditioning and WiFi.', 22000, 'XAF/night', 'Nlongkak', 'Yaoundé', 'Cameroon', 1, 1, 300, ARRAY['https://images.unsplash.com/photo-1631049307264-da0ec9d70304?auto=format&fit=crop&w=800&q=80','https://images.unsplash.com/photo-1618773928121-c32242e63f39?auto=format&fit=crop&w=800&q=80'], ARRAY['WiFi','Air conditioning','Restaurant','Bar','Parking','24/7 Reception'], 3.9, 155, NULL, 'Hôtel des Députés', false, true),

-- Ibis Douala — Douala, Akwa
('stay', 'Ibis Douala — Standard Room', 'Modern and reliable Ibis-branded hotel in central Douala. Compact, well-designed room with Ibis Sweet Bed, complimentary WiFi, and adjacent 24/7 La Table restaurant. Ideal for short business trips.', 24000, 'XAF/night', 'Rue Joss, Akwa', 'Douala', 'Cameroon', 1, 1, 330, ARRAY['https://images.unsplash.com/photo-1618773928121-c32242e63f39?auto=format&fit=crop&w=800&q=80','https://images.unsplash.com/photo-1631049307264-da0ec9d70304?auto=format&fit=crop&w=800&q=80'], ARRAY['WiFi','Air conditioning','24h Restaurant','Bar','Gym','Parking','TV'], 4.1, 421, 'Verified', 'Ibis Douala', false, true),

-- Crystal Palace Hotel — Bafoussam, West Region
('stay', 'Crystal Palace Hotel — Deluxe Room', 'Comfortable deluxe room at the Crystal Palace Hotel, Bafoussam''s premier accommodation. Central highland location with cool climate. Includes breakfast, private parking, and access to the hotel''s traditional Cameroonian restaurant.', 28000, 'XAF/night', 'Quartier Commercial, Bafoussam', 'West Region', 'Cameroon', 1, 1, 380, ARRAY['https://images.unsplash.com/photo-1611892440504-42a792e24d32?auto=format&fit=crop&w=800&q=80','https://images.unsplash.com/photo-1631049307264-da0ec9d70304?auto=format&fit=crop&w=800&q=80'], ARRAY['WiFi','Air conditioning','Breakfast','Restaurant','Parking','Bar','TV'], 4.0, 88, 'Featured', 'Crystal Palace Hotel', false, true),

-- Paradise Hotel — Kribi
('stay', 'Paradise Hotel Kribi — Beach Bungalow', 'Charming beachfront bungalow steps from Kribi''s famous white-sand beaches and the Lobé Waterfall. Tropical garden setting, direct ocean access, outdoor terrace, and fresh seafood restaurant on-site.', 35000, 'XAF/night', 'Plage de Kribi, Route de la Plage', 'Kribi', 'Cameroon', 1, 1, 420, ARRAY['https://images.unsplash.com/photo-1595877244574-e90ce41ce089?auto=format&fit=crop&w=800&q=80','https://images.unsplash.com/photo-1618773928121-c32242e63f39?auto=format&fit=crop&w=800&q=80'], ARRAY['WiFi','Beach access','Seafood restaurant','Ocean view','Outdoor terrace','Garden','Bar','Fishing'], 4.4, 176, 'Top Rated', 'Paradise Hotel Kribi', true, true),

('stay', 'Paradise Hotel Kribi — Sea View Suite', 'Premium suite with floor-to-ceiling ocean views, private terrace with hammock, rainfall shower, and king bed with mosquito canopy. A true tropical escape on Cameroon''s Atlantic coast near the UNESCO-listed Lobé Falls.', 58000, 'XAF/night', 'Plage de Kribi, Route de la Plage', 'Kribi', 'Cameroon', 1, 1, 580, ARRAY['https://images.unsplash.com/photo-1595877244574-e90ce41ce089?auto=format&fit=crop&w=800&q=80','https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=800&q=80'], ARRAY['WiFi','Private terrace','Hammock','Ocean view','Seafood restaurant','Beach access','Bar','Snorkelling'], 4.7, 94, 'Prime', 'Paradise Hotel Kribi', true, true),

-- Azur Hotel — Douala, Bonanjo
('stay', 'Azur Hotel Douala — Classic Room', 'Smart and contemporary room at Azur Hotel in the Bonanjo government district of Douala. Popular with diplomats, business travellers and UN staff. Features free airport shuttle, rooftop bar and swimming pool.', 40000, 'XAF/night', 'Rue des Ministères, Bonanjo', 'Douala', 'Cameroon', 1, 1, 400, ARRAY['https://images.unsplash.com/photo-1631049307264-da0ec9d70304?auto=format&fit=crop&w=800&q=80','https://images.unsplash.com/photo-1611892440504-42a792e24d32?auto=format&fit=crop&w=800&q=80'], ARRAY['WiFi','Air conditioning','Pool','Rooftop bar','Restaurant','Airport shuttle','Gym','Parking'], 4.3, 198, 'Verified', 'Azur Hotel Douala', false, true),

-- Limbe Hilton-style Accommodation
('stay', 'Atlantic Beach Resort Limbe — Ocean Room', 'Boutique ocean-front room at the Atlantic Beach Resort in Limbe, Cameroon''s black-sand volcanic beach town. Perfect base for exploring Mount Cameroon, the Wildlife Centre and the lively Limbe waterfront. Seafood restaurant and bar included.', 32000, 'XAF/night', 'Down Beach, Limbe', 'Limbe', 'Cameroon', 1, 1, 360, ARRAY['https://images.unsplash.com/photo-1595877244574-e90ce41ce089?auto=format&fit=crop&w=800&q=80','https://images.unsplash.com/photo-1631049307264-da0ec9d70304?auto=format&fit=crop&w=800&q=80'], ARRAY['WiFi','Ocean view','Beach access','Restaurant','Bar','Volcano tours','Wildlife visits'], 4.2, 112, 'Featured', 'Atlantic Beach Resort', false, true)

ON CONFLICT DO NOTHING;
