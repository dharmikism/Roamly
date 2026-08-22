insert into public.destinations (
  slug, name, country, continent, image_url, description, rating, daily_budget,
  best_time, category, crowd, weather, smart_window, smart_reason, seasons,
  activities, attractions, foods, tags, latitude, longitude, source_url,
  image_credit, image_credit_url
)
values
(
  'hyderabad-telangana', 'Hyderabad & Telangana', 'India', 'Asia',
  'https://images.unsplash.com/photo-1750834115164-8c2658f18dd0?auto=format&fit=crop&w=1200&q=85',
  'Old-city landmarks, Deccan food, dramatic forts and day trips to Telangana temple country.',
  4.7, 3200, 'Oct–Feb', 'Heritage & Food', 'Medium', '27°C · Mostly clear',
  'Nov 5 – Feb 20', 'Cooler, drier days suit old-city walks, forts and longer Telangana road trips.',
  '[{"name":"Peak","months":"Nov–Jan","crowd":"High","price":"₹₹","weather":"Cool & dry"},{"name":"Shoulder","months":"Feb–Mar · Oct","crowd":"Medium","price":"₹₹","weather":"Warm / pleasant"},{"name":"Off-season","months":"Apr–Sep","crowd":"Low","price":"₹","weather":"Hot / monsoon"}]'::jsonb,
  '["Charminar heritage walk","Golconda evening","Hyderabadi food trail","Ramappa Temple day trip"]'::jsonb,
  '["Charminar","Golconda Fort","Salar Jung Museum","Ramappa Temple"]'::jsonb,
  '["Hyderabadi biryani","Haleem","Irani chai","Qubani ka meetha"]'::jsonb,
  '["History","Culture","Food","Architecture"]'::jsonb,
  17.385, 78.4867,
  'https://www.tourism.telangana.gov.in/attractions/charminar',
  'Kanishq Kancharla / Unsplash',
  'https://unsplash.com/photos/charminar-in-hyderabad-india-stands-tall-pWH7AigRk18'
),
(
  'goa', 'Goa', 'India', 'Asia',
  'https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?auto=format&fit=crop&w=1200&q=85',
  'A tropical escape mixing beaches, Portuguese quarters, nightlife and coastal food.',
  4.6, 3500, 'Nov–Feb', 'Beach & Nightlife', 'High', '29°C · Breezy',
  'Nov 5 – Dec 12', 'Pleasant weather before Christmas and New Year peak pricing.',
  '[]'::jsonb, '["Beach hopping","Scooter trail","Night market"]'::jsonb,
  '["Fontainhas","Chapora Fort","Palolem","Dudhsagar"]'::jsonb,
  '["Fish thali","Poi","Bebinca"]'::jsonb,
  '["Beaches","Nightlife","Food","Friends"]'::jsonb,
  15.2993, 74.124, null, 'Unsplash', 'https://unsplash.com'
),
(
  'jaipur', 'Jaipur', 'India', 'Asia',
  'https://images.unsplash.com/photo-1477587458883-47145ed94245?auto=format&fit=crop&w=1200&q=85',
  'Palaces, bazaars, hill forts and Rajasthani food in a photogenic pink-city core.',
  4.7, 2800, 'Oct–Mar', 'History & Culture', 'Medium', '25°C · Dry',
  'Feb 1 – Mar 10', 'Comfortable days and softer crowds than the winter holidays.',
  '[]'::jsonb, '["Fort trail","Bazaar walk","Food tour"]'::jsonb,
  '["Amber Fort","Hawa Mahal","City Palace","Nahargarh"]'::jsonb,
  '["Dal baati","Pyaaz kachori","Ghewar"]'::jsonb,
  '["History","Culture","Food","Shopping"]'::jsonb,
  26.9124, 75.7873, null, 'Unsplash', 'https://unsplash.com'
)
on conflict (slug) do update set
  name = excluded.name,
  country = excluded.country,
  continent = excluded.continent,
  image_url = excluded.image_url,
  description = excluded.description,
  rating = excluded.rating,
  daily_budget = excluded.daily_budget,
  best_time = excluded.best_time,
  category = excluded.category,
  crowd = excluded.crowd,
  weather = excluded.weather,
  smart_window = excluded.smart_window,
  smart_reason = excluded.smart_reason,
  seasons = excluded.seasons,
  activities = excluded.activities,
  attractions = excluded.attractions,
  foods = excluded.foods,
  tags = excluded.tags,
  latitude = excluded.latitude,
  longitude = excluded.longitude,
  source_url = excluded.source_url,
  image_credit = excluded.image_credit,
  image_credit_url = excluded.image_credit_url,
  published = true;

with new_places (
  slug, name, country, continent, image_url, rating, daily_budget, best_time,
  category, crowd, weather, latitude, longitude, attractions
) as (
  values
    ('bali','Bali','Indonesia','Asia','https://images.unsplash.com/photo-1537996194471-e657df975ab4?auto=format&fit=crop&w=1200&q=85',4.8,5500,'Apr–Oct','Beach & Culture','Medium','27°C · Mostly sunny',-8.4095,115.1889,'["Uluwatu Temple","Tegallalang","Nusa Penida","Ubud"]'::jsonb),
    ('dubai','Dubai','United Arab Emirates','Asia','https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&w=1200&q=85',4.7,9000,'Nov–Mar','City & Luxury','High','31°C · Clear',25.2048,55.2708,'["Burj Khalifa","Museum of the Future","Al Fahidi","Dubai Marina"]'::jsonb),
    ('tokyo','Tokyo','Japan','Asia','https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?auto=format&fit=crop&w=1200&q=85',4.9,8500,'Mar–May · Oct–Nov','City & Food','High','21°C · Mild',35.6762,139.6503,'["Shibuya","Asakusa","Meiji Shrine","teamLab"]'::jsonb),
    ('switzerland','Interlaken','Switzerland','Europe','https://images.unsplash.com/photo-1530122037265-a5f1f91d3b99?auto=format&fit=crop&w=1200&q=85',4.9,14500,'May–Sep','Nature & Adventure','Medium','18°C · Crisp',46.6863,7.8632,'["Jungfraujoch","Harder Kulm","Lake Brienz","Lauterbrunnen"]'::jsonb),
    ('singapore','Singapore','Singapore','Asia','https://images.unsplash.com/photo-1525625293386-3f8f99389edd?auto=format&fit=crop&w=1200&q=85',4.8,10500,'Feb–Apr','City & Food','Medium','30°C · Tropical',1.3521,103.8198,'["Gardens by the Bay","Marina Bay","National Gallery","Sentosa"]'::jsonb),
    ('london','London','United Kingdom','Europe','https://images.unsplash.com/photo-1513635269975-59663e0ac1ad?auto=format&fit=crop&w=1200&q=85',4.8,15500,'Apr–Jun · Sep','History & City','High','16°C · Changeable',51.5072,-0.1276,'["British Museum","Tower of London","South Bank","Kew Gardens"]'::jsonb),
    ('paris','Paris','France','Europe','https://images.unsplash.com/photo-1502602898657-3e91760cbb34?auto=format&fit=crop&w=1200&q=85',4.8,14500,'Apr–Jun · Sep–Oct','Culture & Food','High','18°C · Mild',48.8566,2.3522,'["Louvre Museum","Eiffel Tower","Musée d’Orsay","Luxembourg Gardens"]'::jsonb),
    ('new-york','New York City','United States','North America','https://images.unsplash.com/photo-1485871981521-5b1fd3805eee?auto=format&fit=crop&w=1200&q=85',4.8,18500,'Apr–Jun · Sep–Nov','City & Culture','High','17°C · Seasonal',40.7128,-74.006,'["MoMA","Central Park","Brooklyn Bridge Park","High Line"]'::jsonb),
    ('sydney','Sydney','Australia','Oceania','https://images.unsplash.com/photo-1506973035872-a4ec16b8e8d9?auto=format&fit=crop&w=1200&q=85',4.8,15000,'Mar–May · Sep–Nov','Coast & City','Medium','22°C · Sunny',-33.8688,151.2093,'["Sydney Opera House","Royal Botanic Garden","Manly","Australian Museum"]'::jsonb),
    ('seoul','Seoul','South Korea','Asia','https://images.unsplash.com/photo-1538485399081-7c8972cc310e?auto=format&fit=crop&w=1200&q=85',4.8,9000,'Apr–May · Sep–Oct','Culture & City','Medium','20°C · Clear',37.5665,126.978,'["Gyeongbokgung","National Museum of Korea","Dongdaemun Design Plaza","Seoul Forest"]'::jsonb),
    ('bangkok','Bangkok','Thailand','Asia','https://images.unsplash.com/photo-1508009603885-50cf7c579365?auto=format&fit=crop&w=1200&q=85',4.7,5500,'Nov–Feb','Food & Culture','High','30°C · Tropical',13.7563,100.5018,'["Grand Palace","Wat Pho","Museum Siam","Lumphini Park"]'::jsonb),
    ('cape-town','Cape Town','South Africa','Africa','https://images.unsplash.com/photo-1580060839134-75a5edca2e99?auto=format&fit=crop&w=1200&q=85',4.8,7500,'Nov–Mar','Nature & Food','Medium','24°C · Breezy',-33.9249,18.4241,'["Table Mountain Aerial Cableway","V&A Waterfront","Kirstenbosch","Zeitz MOCAA"]'::jsonb),
    ('mumbai','Mumbai','India','Asia','https://images.unsplash.com/photo-1570168007204-dfb528c6958f?auto=format&fit=crop&w=1200&q=85',4.7,4300,'Nov–Feb','City & Food','High','29°C · Coastal',19.076,72.8777,'["Gateway of India","Chhatrapati Shivaji Maharaj Terminus","Siddhivinayak Temple"]'::jsonb),
    ('delhi','Delhi','India','Asia','https://images.unsplash.com/photo-1587474260584-136574528ed5?auto=format&fit=crop&w=1200&q=85',4.7,3800,'Oct–Mar','History & Food','High','24°C · Dry',28.6139,77.209,'["Qutub Minar","India Gate","Red Fort"]'::jsonb),
    ('bengaluru','Bengaluru','India','Asia','https://images.unsplash.com/photo-1675589412450-571c4a5afe6e?auto=format&fit=crop&w=1200&q=85',4.6,4000,'Oct–Feb','City & Food','Medium','25°C · Mild',12.9716,77.5946,'["Lalbagh Botanical Garden","Vidhana Soudha","HAL Heritage Centre"]'::jsonb),
    ('chennai','Chennai & Tamil Nadu','India','Asia','https://images.unsplash.com/photo-1582510003544-4d00b7f74220?auto=format&fit=crop&w=1200&q=85',4.6,3500,'Nov–Feb','Culture & Coast','Medium','29°C · Coastal',13.0827,80.2707,'["Marina Beach","Government Museum","Kapaleeshwarar Temple"]'::jsonb),
    ('kolkata','Kolkata','India','Asia','https://images.unsplash.com/photo-1598434191795-3c886e10f948?auto=format&fit=crop&w=1200&q=85',4.7,3300,'Oct–Feb','Culture & Food','Medium','26°C · Mild',22.5726,88.3639,'["Victoria Memorial","Howrah Bridge","Indian Museum"]'::jsonb),
    ('barcelona','Barcelona','Spain','Europe','https://images.unsplash.com/photo-1539037116277-4db20889f2d4?auto=format&fit=crop&w=1200&q=85',4.8,12500,'Apr–Jun · Sep–Oct','Architecture & Coast','High','22°C · Mediterranean',41.3874,2.1686,'["Sagrada Família","Park Güell","Museu de la Música"]'::jsonb),
    ('lisbon','Lisbon','Portugal','Europe','https://images.unsplash.com/photo-1555881400-74d7acaacd8b?auto=format&fit=crop&w=1200&q=85',4.8,11000,'Mar–Jun · Sep–Oct','History & Food','Medium','21°C · Sunny',38.7223,-9.1393,'["Belém Tower","Jerónimos Monastery","Lisboa Story Centre"]'::jsonb)
)
insert into public.destinations (
  slug, name, country, continent, image_url, description, rating, daily_budget,
  best_time, category, crowd, weather, smart_window, smart_reason, seasons,
  activities, attractions, foods, tags, latitude, longitude, image_credit, image_credit_url
)
select
  slug, name, country, continent, image_url,
  'Expanded demo destination imported from the project data catalogue.',
  rating, daily_budget, best_time, category, crowd, weather, best_time,
  'Demo travel window; verify current local conditions before booking.', '[]'::jsonb,
  '[]'::jsonb, attractions, '[]'::jsonb, '[]'::jsonb,
  latitude, longitude, 'Unsplash', 'https://unsplash.com'
from new_places
on conflict (slug) do update set
  name = excluded.name,
  country = excluded.country,
  continent = excluded.continent,
  image_url = excluded.image_url,
  rating = excluded.rating,
  daily_budget = excluded.daily_budget,
  best_time = excluded.best_time,
  category = excluded.category,
  crowd = excluded.crowd,
  weather = excluded.weather,
  attractions = excluded.attractions,
  latitude = excluded.latitude,
  longitude = excluded.longitude,
  published = true;

insert into public.destination_accessibility (
  destination_slug, mobility_score, vision_score, hearing_score,
  communication_score, basis, note
)
values
  ('bali',42,28,35,40,'demo','Demo estimate.'),
  ('goa',55,30,27,35,'demo','Demo estimate.'),
  ('jaipur',38,24,20,31,'demo','Demo estimate.'),
  ('dubai',88,75,82,70,'demo','Demo estimate.'),
  ('tokyo',82,80,72,75,'demo','Demo estimate.'),
  ('switzerland',78,64,60,58,'demo','Demo estimate.'),
  ('singapore',94,88,90,87,'demo','Demo estimate.'),
  ('london',76,84,83,80,'demo','Demo estimate.'),
  ('paris',55,72,75,76,'demo','Demo estimate.'),
  ('new-york',70,78,82,75,'demo','Demo estimate.'),
  ('sydney',90,86,88,80,'demo','Demo estimate.'),
  ('seoul',72,77,70,65,'demo','Demo estimate.'),
  ('bangkok',58,52,42,40,'demo','Demo estimate.'),
  ('cape-town',65,54,38,42,'demo','Demo estimate.'),
  ('hyderabad-telangana',40,30,35,38,'demo','Demo estimate.'),
  ('mumbai',48,34,41,39,'demo','Demo estimate.'),
  ('delhi',44,32,38,36,'demo','Demo estimate.'),
  ('bengaluru',56,43,48,45,'demo','Demo estimate.'),
  ('chennai',50,39,44,42,'demo','Demo estimate.'),
  ('kolkata',41,35,40,37,'demo','Demo estimate.'),
  ('barcelona',94,61,66,64,'dataset-plus-demo','Mobility derived from 183 local CSV rows; other scores are demo estimates.'),
  ('lisbon',85,58,62,60,'dataset-plus-demo','Mobility derived from 179 local CSV rows; other scores are demo estimates.')
on conflict (destination_slug) do update set
  mobility_score = excluded.mobility_score,
  vision_score = excluded.vision_score,
  hearing_score = excluded.hearing_score,
  communication_score = excluded.communication_score,
  basis = excluded.basis,
  note = excluded.note,
  updated_at = now();

insert into public.destination_place_evidence (
  destination_slug, place_name, place_type, latitude, longitude, mobility_status,
  source_kind, source_reference, is_verified
)
values
  ('barcelona','Museu de la Música','museum',41.3988917,2.1855755,'yes','local-csv/osm','node/673264230',false),
  ('barcelona','7 Portes','restaurant',41.3821717,2.1832472,'limited','local-csv/osm','node/1192702494',false),
  ('lisbon','Hard Rock Cafe Lisboa','restaurant',38.7166133,-9.141757,'yes','local-csv/osm','node/376811896',false),
  ('lisbon','SANA Malhoa Hotel','hotel',38.7370692,-9.1623494,'yes','local-csv/osm','node/379573891',false)
on conflict (destination_slug, place_name) do update set
  place_type = excluded.place_type,
  latitude = excluded.latitude,
  longitude = excluded.longitude,
  mobility_status = excluded.mobility_status,
  source_kind = excluded.source_kind,
  source_reference = excluded.source_reference,
  is_verified = excluded.is_verified;
