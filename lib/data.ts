import { Destination, Trip } from './types';

export const destinations: Destination[] = [
  {
    slug:'bali', name:'Bali', country:'Indonesia', continent:'Asia',
    image:'https://images.unsplash.com/photo-1537996194471-e657df975ab4?auto=format&fit=crop&w=1200&q=85',
    description:'Temple mornings, rice terraces, surf beaches and wellness escapes in one compact island.', rating:4.8, dailyBudget:5500,
    bestTime:'Apr–Oct', category:'Beach & Culture', crowd:'Medium', weather:'27°C · Mostly sunny', smartWindow:'May 8 – Jun 20',
    smartReason:'Dry-season weather with noticeably lighter crowds before the July–August rush.',
    seasons:[{name:'Peak',months:'Jul–Aug · Dec',crowd:'High',price:'₹₹₹',weather:'Sunny / festive'},{name:'Shoulder',months:'Apr–Jun · Sep–Oct',crowd:'Medium',price:'₹₹',weather:'Warm & mostly dry'},{name:'Off-season',months:'Nov · Jan–Mar',crowd:'Low',price:'₹',weather:'Humid / rainy'}],
    activities:['Surfing','Temple trail','Rice terrace walk','Sunset beach club'], attractions:['Uluwatu Temple','Tegallalang','Nusa Penida','Ubud'], foods:['Nasi goreng','Satay','Gado-gado'], tripCost:'₹42k–₹75k / person', tags:['Beaches','Culture','Nature','Relaxation']
  },
  {
    slug:'goa', name:'Goa', country:'India', continent:'Asia',
    image:'https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?auto=format&fit=crop&w=1200&q=85',
    description:'A quick tropical escape mixing beaches, Portuguese quarters, nightlife and coastal food.', rating:4.6, dailyBudget:3500,
    bestTime:'Nov–Feb', category:'Beach & Nightlife', crowd:'High', weather:'29°C · Breezy', smartWindow:'Nov 5 – Dec 12',
    smartReason:'Pleasant weather and lower hotel pressure before Christmas and New Year peak pricing.',
    seasons:[{name:'Peak',months:'Dec–Jan',crowd:'High',price:'₹₹₹',weather:'Cool & dry'},{name:'Shoulder',months:'Nov · Feb–Mar',crowd:'Medium',price:'₹₹',weather:'Warm & pleasant'},{name:'Off-season',months:'Jun–Sep',crowd:'Low',price:'₹',weather:'Monsoon'}],
    activities:['Beach hopping','Scooter trail','Night market','Water sports'], attractions:['Fontainhas','Chapora Fort','Palolem','Dudhsagar'], foods:['Fish thali','Poi','Bebinca'], tripCost:'₹18k–₹38k / person', tags:['Beaches','Nightlife','Food','Friends']
  },
  {
    slug:'jaipur', name:'Jaipur', country:'India', continent:'Asia',
    image:'https://images.unsplash.com/photo-1477587458883-47145ed94245?auto=format&fit=crop&w=1200&q=85',
    description:'Palaces, bazaars, hill forts and Rajasthani food wrapped in a photogenic pink-city core.', rating:4.7, dailyBudget:2800,
    bestTime:'Oct–Mar', category:'History & Culture', crowd:'Medium', weather:'25°C · Dry', smartWindow:'Feb 1 – Mar 10',
    smartReason:'Comfortable days, softer crowds than winter holidays, and good heritage-walk conditions.',
    seasons:[{name:'Peak',months:'Nov–Jan',crowd:'High',price:'₹₹₹',weather:'Cool'},{name:'Shoulder',months:'Feb–Mar · Oct',crowd:'Medium',price:'₹₹',weather:'Pleasant'},{name:'Off-season',months:'Apr–Sep',crowd:'Low',price:'₹',weather:'Hot / monsoon'}],
    activities:['Fort trail','Bazaar walk','Food tour','Block printing'], attractions:['Amber Fort','Hawa Mahal','City Palace','Nahargarh'], foods:['Dal baati','Pyaaz kachori','Ghewar'], tripCost:'₹14k–₹28k / person', tags:['History','Culture','Food','Shopping']
  },
  {
    slug:'dubai', name:'Dubai', country:'United Arab Emirates', continent:'Asia',
    image:'https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&w=1200&q=85',
    description:'Futuristic skylines, desert adventures, beaches and mega-attractions with effortless logistics.', rating:4.7, dailyBudget:9000,
    bestTime:'Nov–Mar', category:'City & Luxury', crowd:'High', weather:'31°C · Clear', smartWindow:'Nov 1 – Nov 25',
    smartReason:'Outdoor-friendly temperatures before December event traffic and festive hotel surcharges.',
    seasons:[{name:'Peak',months:'Dec–Feb',crowd:'High',price:'₹₹₹',weather:'Mild'},{name:'Shoulder',months:'Nov · Mar',crowd:'Medium',price:'₹₹',weather:'Warm'},{name:'Off-season',months:'Jun–Aug',crowd:'Low',price:'₹',weather:'Very hot'}],
    activities:['Desert safari','Museum visit','Marina night','Souk shopping'], attractions:['Burj Khalifa','Museum of the Future','Al Fahidi','Dubai Marina'], foods:['Shawarma','Luqaimat','Machboos'], tripCost:'₹65k–₹1.2L / person', tags:['Shopping','Food','Adventure','Luxury']
  },
  {
    slug:'tokyo', name:'Tokyo', country:'Japan', continent:'Asia',
    image:'https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?auto=format&fit=crop&w=1200&q=85',
    description:'Hyper-efficient city energy, neighbourhood food, design, pop culture and tranquil shrine pockets.', rating:4.9, dailyBudget:8500,
    bestTime:'Mar–May · Oct–Nov', category:'City & Food', crowd:'High', weather:'21°C · Mild', smartWindow:'Oct 15 – Nov 12',
    smartReason:'Comfortable walking weather and autumn colour before late-November crowd spikes.',
    seasons:[{name:'Peak',months:'Late Mar–Apr',crowd:'High',price:'₹₹₹',weather:'Cherry blossom season'},{name:'Shoulder',months:'May · Oct–Nov',crowd:'Medium',price:'₹₹',weather:'Mild'},{name:'Off-season',months:'Jan–Feb · Jun',crowd:'Low',price:'₹',weather:'Cold / rainy'}],
    activities:['Food crawl','Shrine trail','Anime district','Observation deck'], attractions:['Shibuya','Asakusa','Meiji Shrine','teamLab'], foods:['Ramen','Sushi','Okonomiyaki'], tripCost:'₹85k–₹1.5L / person', tags:['Food','Culture','Shopping','City']
  },
  {
    slug:'switzerland', name:'Interlaken', country:'Switzerland', continent:'Europe',
    image:'https://images.unsplash.com/photo-1530122037265-a5f1f91d3b99?auto=format&fit=crop&w=1200&q=85',
    description:'Alpine lakes, mountain railways and high-adrenaline activities between dramatic Swiss peaks.', rating:4.9, dailyBudget:14500,
    bestTime:'May–Sep', category:'Nature & Adventure', crowd:'Medium', weather:'18°C · Crisp', smartWindow:'May 20 – Jun 18',
    smartReason:'Long daylight and greener valleys before Europe’s school-holiday peak.',
    seasons:[{name:'Peak',months:'Jul–Aug · Dec',crowd:'High',price:'₹₹₹',weather:'Warm / ski season'},{name:'Shoulder',months:'May–Jun · Sep',crowd:'Medium',price:'₹₹',weather:'Mild'},{name:'Off-season',months:'Oct–Nov',crowd:'Low',price:'₹',weather:'Cool / variable'}],
    activities:['Paragliding','Lake cruise','Mountain train','Hiking'], attractions:['Jungfraujoch','Harder Kulm','Lake Brienz','Lauterbrunnen'], foods:['Rösti','Fondue','Swiss chocolate'], tripCost:'₹1.2L–₹2L / person', tags:['Nature','Adventure','Relaxation','Couple']
  },
  {
    slug:'singapore', name:'Singapore', country:'Singapore', continent:'Asia',
    image:'https://images.unsplash.com/photo-1525625293386-3f8f99389edd?auto=format&fit=crop&w=1200&q=85',
    description:'Hawker food, waterfront gardens, neighbourhood culture and an easy-to-navigate transit network.', rating:4.8, dailyBudget:10500,
    bestTime:'Feb–Apr', category:'City & Food', crowd:'Medium', weather:'30°C · Tropical', smartWindow:'Feb 10 – Mar 20',
    smartReason:'A relatively drier stretch between major holiday peaks, with comfortable evenings for walking.',
    seasons:[{name:'Peak',months:'Dec–Jan · Jun–Jul',crowd:'High',price:'₹₹₹',weather:'Busy / humid'},{name:'Shoulder',months:'Feb–Apr · Aug–Oct',crowd:'Medium',price:'₹₹',weather:'Warm / mixed rain'},{name:'Off-season',months:'Nov',crowd:'Low',price:'₹',weather:'Rainier'}],
    activities:['Hawker trail','Gardens walk','Night safari','Neighbourhood tour'], attractions:['Gardens by the Bay','Marina Bay','National Gallery','Sentosa'], foods:['Hainanese chicken rice','Laksa','Kaya toast'], tripCost:'₹65k–₹1.1L / person', tags:['Food','City','Culture','Family']
  },
  {
    slug:'london', name:'London', country:'United Kingdom', continent:'Europe',
    image:'https://images.unsplash.com/photo-1513635269975-59663e0ac1ad?auto=format&fit=crop&w=1200&q=85',
    description:'World-class museums, theatre, markets and layered neighbourhoods connected by a vast transport system.', rating:4.8, dailyBudget:15500,
    bestTime:'Apr–Jun · Sep', category:'History & City', crowd:'High', weather:'16°C · Changeable', smartWindow:'Apr 15 – May 25',
    smartReason:'Longer daylight and spring colour before the busiest summer visitor period.',
    seasons:[{name:'Peak',months:'Jun–Aug · Dec',crowd:'High',price:'₹₹₹',weather:'Mild / festive'},{name:'Shoulder',months:'Apr–May · Sep–Oct',crowd:'Medium',price:'₹₹',weather:'Cool / mixed'},{name:'Off-season',months:'Jan–Mar',crowd:'Low',price:'₹',weather:'Cold / rainy'}],
    activities:['Museum day','West End show','Market crawl','Thames walk'], attractions:['British Museum','Tower of London','South Bank','Kew Gardens'], foods:['Sunday roast','Fish and chips','Afternoon tea'], tripCost:'₹1.1L–₹1.9L / person', tags:['History','Culture','Food','City']
  },
  {
    slug:'paris', name:'Paris', country:'France', continent:'Europe',
    image:'https://images.unsplash.com/photo-1502602898657-3e91760cbb34?auto=format&fit=crop&w=1200&q=85',
    description:'Art, architecture, cafés and neighbourhood walks anchored by iconic museums and river views.', rating:4.8, dailyBudget:14500,
    bestTime:'Apr–Jun · Sep–Oct', category:'Culture & Food', crowd:'High', weather:'18°C · Mild', smartWindow:'Sep 8 – Oct 12',
    smartReason:'Pleasant walking weather after the summer surge and before shorter winter days.',
    seasons:[{name:'Peak',months:'Jun–Aug · Dec',crowd:'High',price:'₹₹₹',weather:'Warm / festive'},{name:'Shoulder',months:'Apr–May · Sep–Oct',crowd:'Medium',price:'₹₹',weather:'Mild'},{name:'Off-season',months:'Jan–Mar',crowd:'Low',price:'₹',weather:'Cool / wet'}],
    activities:['Museum trail','Seine cruise','Bakery crawl','Montmartre walk'], attractions:['Louvre Museum','Eiffel Tower','Musée d’Orsay','Luxembourg Gardens'], foods:['Croissant','Crêpes','French onion soup'], tripCost:'₹1L–₹1.8L / person', tags:['Culture','Food','History','Couple']
  },
  {
    slug:'new-york', name:'New York City', country:'United States', continent:'North America',
    image:'https://images.unsplash.com/photo-1485871981521-5b1fd3805eee?auto=format&fit=crop&w=1200&q=85',
    description:'Landmark skylines, neighbourhood food, museums, parks and nonstop creative energy across five boroughs.', rating:4.8, dailyBudget:18500,
    bestTime:'Apr–Jun · Sep–Nov', category:'City & Culture', crowd:'High', weather:'17°C · Seasonal', smartWindow:'Sep 10 – Oct 20',
    smartReason:'Comfortable park and walking weather between summer heat and the holiday-season rush.',
    seasons:[{name:'Peak',months:'Jun–Aug · Dec',crowd:'High',price:'₹₹₹',weather:'Hot / festive'},{name:'Shoulder',months:'Apr–May · Sep–Oct',crowd:'Medium',price:'₹₹',weather:'Mild'},{name:'Off-season',months:'Jan–Feb',crowd:'Low',price:'₹',weather:'Cold'}],
    activities:['Museum day','Broadway show','Food neighbourhood tour','Park ride'], attractions:['MoMA','Central Park','Brooklyn Bridge Park','High Line'], foods:['New York pizza','Bagel','Cheesecake'], tripCost:'₹1.3L–₹2.3L / person', tags:['City','Culture','Food','Shopping']
  },
  {
    slug:'sydney', name:'Sydney', country:'Australia', continent:'Oceania',
    image:'https://images.unsplash.com/photo-1506973035872-a4ec16b8e8d9?auto=format&fit=crop&w=1200&q=85',
    description:'Harbour icons, coastal walks, beaches and multicultural food wrapped around a bright outdoor city.', rating:4.8, dailyBudget:15000,
    bestTime:'Mar–May · Sep–Nov', category:'Coast & City', crowd:'Medium', weather:'22°C · Sunny', smartWindow:'Mar 5 – Apr 18',
    smartReason:'Warm water and milder days after the summer holiday peak, ideal for harbour time.',
    seasons:[{name:'Peak',months:'Dec–Feb',crowd:'High',price:'₹₹₹',weather:'Warm / sunny'},{name:'Shoulder',months:'Mar–May · Sep–Nov',crowd:'Medium',price:'₹₹',weather:'Mild'},{name:'Off-season',months:'Jun–Aug',crowd:'Low',price:'₹',weather:'Cool'}],
    activities:['Harbour ferry','Coastal walk','Gallery visit','Beach morning'], attractions:['Sydney Opera House','Royal Botanic Garden','Manly','Australian Museum'], foods:['Flat white','Meat pie','Barramundi'], tripCost:'₹1.1L–₹1.9L / person', tags:['Beaches','City','Nature','Food']
  },
  {
    slug:'seoul', name:'Seoul', country:'South Korea', continent:'Asia',
    image:'https://images.unsplash.com/photo-1538485399081-7c8972cc310e?auto=format&fit=crop&w=1200&q=85',
    description:'Palaces, design districts, mountain edges and late-night food in a fast, connected capital.', rating:4.8, dailyBudget:9000,
    bestTime:'Apr–May · Sep–Oct', category:'Culture & City', crowd:'Medium', weather:'20°C · Clear', smartWindow:'Oct 1 – Oct 28',
    smartReason:'Crisp days, autumn colour and fewer weather disruptions than midsummer.',
    seasons:[{name:'Peak',months:'Apr · Oct',crowd:'High',price:'₹₹₹',weather:'Blossoms / autumn'},{name:'Shoulder',months:'May–Jun · Sep–Nov',crowd:'Medium',price:'₹₹',weather:'Mild'},{name:'Off-season',months:'Jan–Feb',crowd:'Low',price:'₹',weather:'Cold'}],
    activities:['Palace trail','Market food crawl','Han River ride','Design district'], attractions:['Gyeongbokgung','National Museum of Korea','Dongdaemun Design Plaza','Seoul Forest'], foods:['Bibimbap','Tteokbokki','Korean barbecue'], tripCost:'₹75k–₹1.35L / person', tags:['Culture','Food','Shopping','City']
  },
  {
    slug:'bangkok', name:'Bangkok', country:'Thailand', continent:'Asia',
    image:'https://images.unsplash.com/photo-1508009603885-50cf7c579365?auto=format&fit=crop&w=1200&q=85',
    description:'Temple mornings, river rides, markets and bold street food in a high-energy tropical capital.', rating:4.7, dailyBudget:5500,
    bestTime:'Nov–Feb', category:'Food & Culture', crowd:'High', weather:'30°C · Tropical', smartWindow:'Nov 8 – Dec 10',
    smartReason:'Lower humidity and fewer holiday crowds than late December and January.',
    seasons:[{name:'Peak',months:'Dec–Feb',crowd:'High',price:'₹₹₹',weather:'Drier / warm'},{name:'Shoulder',months:'Nov · Mar',crowd:'Medium',price:'₹₹',weather:'Warm'},{name:'Off-season',months:'May–Oct',crowd:'Low',price:'₹',weather:'Rainy / humid'}],
    activities:['Temple route','Canal ride','Night market','Street-food tour'], attractions:['Grand Palace','Wat Pho','Museum Siam','Lumphini Park'], foods:['Pad thai','Mango sticky rice','Tom yum'], tripCost:'₹45k–₹85k / person', tags:['Food','Culture','Shopping','Nightlife']
  },
  {
    slug:'cape-town', name:'Cape Town', country:'South Africa', continent:'Africa',
    image:'https://images.unsplash.com/photo-1580060839134-75a5edca2e99?auto=format&fit=crop&w=1200&q=85',
    description:'Mountain and ocean scenery, creative food, coastal roads and layered history at Africa’s southern edge.', rating:4.8, dailyBudget:7500,
    bestTime:'Nov–Mar', category:'Nature & Food', crowd:'Medium', weather:'24°C · Breezy', smartWindow:'Feb 5 – Mar 18',
    smartReason:'Long, warm days after the year-end peak, with good conditions for coast and mountain views.',
    seasons:[{name:'Peak',months:'Dec–Jan',crowd:'High',price:'₹₹₹',weather:'Warm / dry'},{name:'Shoulder',months:'Feb–Apr · Sep–Nov',crowd:'Medium',price:'₹₹',weather:'Mild'},{name:'Off-season',months:'May–Aug',crowd:'Low',price:'₹',weather:'Cool / wet'}],
    activities:['Cableway view','Peninsula drive','Food market','Waterfront visit'], attractions:['Table Mountain Aerial Cableway','V&A Waterfront','Kirstenbosch','Zeitz MOCAA'], foods:['Cape Malay curry','Braai','Malva pudding'], tripCost:'₹65k–₹1.2L / person', tags:['Nature','Food','Adventure','Culture']
  },
  {
    slug:'hyderabad-telangana', name:'Hyderabad & Telangana', country:'India', continent:'Asia',
    image:'https://images.unsplash.com/photo-1750834115164-8c2658f18dd0?auto=format&fit=crop&w=1200&q=85',
    description:'Old-city landmarks, Deccan food, dramatic forts and day trips to Telangana’s UNESCO-listed temple country.', rating:4.7, dailyBudget:3200,
    bestTime:'Oct–Feb', category:'Heritage & Food', crowd:'Medium', weather:'27°C · Mostly clear', smartWindow:'Nov 5 – Feb 20',
    smartReason:'Cooler, drier days make old-city walks, forts and longer road trips around Telangana more comfortable.',
    seasons:[{name:'Peak',months:'Nov–Jan',crowd:'High',price:'₹₹',weather:'Cool & dry'},{name:'Shoulder',months:'Feb–Mar · Oct',crowd:'Medium',price:'₹₹',weather:'Warm / pleasant'},{name:'Off-season',months:'Apr–Sep',crowd:'Low',price:'₹',weather:'Hot / monsoon'}],
    activities:['Charminar heritage walk','Golconda sound-and-light evening','Hyderabadi food trail','Ramappa Temple day trip'], attractions:['Charminar','Golconda Fort','Salar Jung Museum','Ramappa Temple'], foods:['Hyderabadi biryani','Haleem','Irani chai','Qubani ka meetha'], tripCost:'₹16k–₹34k / person', tags:['History','Culture','Food','Architecture']
  },
  {
    slug:'mumbai', name:'Mumbai', country:'India', continent:'Asia',
    image:'https://images.unsplash.com/photo-1570168007204-dfb528c6958f?auto=format&fit=crop&w=1200&q=85',
    description:'Sea-facing promenades, landmark architecture, markets and food from breakfast stalls to late-night cafés.', rating:4.7, dailyBudget:4300,
    bestTime:'Nov–Feb', category:'City & Food', crowd:'High', weather:'29°C · Coastal', smartWindow:'Jan 8 – Feb 20', smartReason:'Drier weather and cooler evenings make neighbourhood walks and harbour visits easier.',
    seasons:[{name:'Peak',months:'Dec–Jan',crowd:'High',price:'₹₹₹',weather:'Dry / pleasant'},{name:'Shoulder',months:'Feb–Mar · Nov',crowd:'Medium',price:'₹₹',weather:'Warm'},{name:'Off-season',months:'Jun–Sep',crowd:'Low',price:'₹',weather:'Monsoon'}],
    activities:['Colaba heritage walk','Marine Drive sunset','Street-food trail','Museum afternoon'], attractions:['Gateway of India','Chhatrapati Shivaji Maharaj Terminus','Siddhivinayak Temple','Nehru Planetarium'], foods:['Vada pav','Pav bhaji','Bombay sandwich'], tripCost:'₹22k–₹46k / person', tags:['City','Food','History','Nightlife']
  },
  {
    slug:'delhi', name:'Delhi', country:'India', continent:'Asia',
    image:'https://images.unsplash.com/photo-1587474260584-136574528ed5?auto=format&fit=crop&w=1200&q=85',
    description:'Monumental history, energetic bazaars, museums, parks and one of India’s most varied food scenes.', rating:4.7, dailyBudget:3800,
    bestTime:'Oct–Mar', category:'History & Food', crowd:'High', weather:'24°C · Dry', smartWindow:'Feb 1 – Mar 5', smartReason:'Comfortable walking temperatures after midwinter fog and before summer heat.',
    seasons:[{name:'Peak',months:'Nov–Feb',crowd:'High',price:'₹₹',weather:'Cool / dry'},{name:'Shoulder',months:'Mar · Oct',crowd:'Medium',price:'₹₹',weather:'Warm'},{name:'Off-season',months:'Apr–Sep',crowd:'Low',price:'₹',weather:'Hot / monsoon'}],
    activities:['Old Delhi food walk','Monument trail','Museum day','Garden picnic'], attractions:['Qutub Minar','India Gate','Red Fort','Humayun’s Tomb'], foods:['Chole bhature','Paratha','Butter chicken'], tripCost:'₹19k–₹40k / person', tags:['History','Food','Culture','Shopping']
  },
  {
    slug:'bengaluru', name:'Bengaluru', country:'India', continent:'Asia',
    image:'https://images.unsplash.com/photo-1675589412450-571c4a5afe6e?auto=format&fit=crop&w=1200&q=85',
    description:'Leafy parks, technology districts, craft coffee, breweries and easy escapes into Karnataka heritage.', rating:4.6, dailyBudget:4000,
    bestTime:'Oct–Feb', category:'City & Food', crowd:'Medium', weather:'25°C · Mild', smartWindow:'Nov 5 – Feb 15', smartReason:'Mild days work well for parks, markets and long neighbourhood food trails.',
    seasons:[{name:'Peak',months:'Nov–Jan',crowd:'High',price:'₹₹',weather:'Mild / dry'},{name:'Shoulder',months:'Feb–Mar · Oct',crowd:'Medium',price:'₹₹',weather:'Pleasant'},{name:'Off-season',months:'Jun–Sep',crowd:'Low',price:'₹',weather:'Rainy'}],
    activities:['Cubbon Park walk','Coffee crawl','Museum visit','Market food tour'], attractions:['Lalbagh Botanical Garden','Vidhana Soudha','HAL Heritage Centre','Visvesvaraya Museum'], foods:['Masala dosa','Bisi bele bath','Filter coffee'], tripCost:'₹20k–₹42k / person', tags:['City','Food','Nature','Culture']
  },
  {
    slug:'chennai', name:'Chennai & Tamil Nadu', country:'India', continent:'Asia',
    image:'https://images.unsplash.com/photo-1582510003544-4d00b7f74220?auto=format&fit=crop&w=1200&q=85',
    description:'A lively coastal gateway to Tamil architecture, classical arts, beaches and deeply rooted food traditions.', rating:4.6, dailyBudget:3500,
    bestTime:'Nov–Feb', category:'Culture & Coast', crowd:'Medium', weather:'29°C · Coastal', smartWindow:'Dec 1 – Feb 12', smartReason:'Lower humidity improves beach mornings, heritage walks and regional day trips.',
    seasons:[{name:'Peak',months:'Dec–Jan',crowd:'High',price:'₹₹',weather:'Warm / breezy'},{name:'Shoulder',months:'Feb–Mar · Nov',crowd:'Medium',price:'₹₹',weather:'Warm'},{name:'Off-season',months:'Apr–Oct',crowd:'Low',price:'₹',weather:'Hot / monsoon'}],
    activities:['Marina Beach morning','Museum trail','Classical arts evening','Tamil food tour'], attractions:['Marina Beach','Government Museum','Kapaleeshwarar Temple','Elliot’s Beach'], foods:['Idli sambar','Dosa','Chettinad curry'], tripCost:'₹17k–₹36k / person', tags:['Culture','Beaches','Food','History']
  },
  {
    slug:'kolkata', name:'Kolkata', country:'India', continent:'Asia',
    image:'https://images.unsplash.com/photo-1598434191795-3c886e10f948?auto=format&fit=crop&w=1200&q=85',
    description:'Literature, grand architecture, river life, art and legendary sweets across character-rich neighbourhoods.', rating:4.7, dailyBudget:3300,
    bestTime:'Oct–Feb', category:'Culture & Food', crowd:'Medium', weather:'26°C · Mild', smartWindow:'Nov 10 – Feb 15', smartReason:'Cooler, drier days suit riverfront walks, markets and heritage districts.',
    seasons:[{name:'Peak',months:'Oct–Jan',crowd:'High',price:'₹₹',weather:'Festive / cool'},{name:'Shoulder',months:'Feb–Mar',crowd:'Medium',price:'₹₹',weather:'Warm'},{name:'Off-season',months:'Apr–Sep',crowd:'Low',price:'₹',weather:'Hot / monsoon'}],
    activities:['Heritage tram route','College Street book walk','River sunset','Bengali food trail'], attractions:['Victoria Memorial','Howrah Bridge','Indian Museum','Botanical Garden'], foods:['Kathi roll','Macher jhol','Mishti doi'], tripCost:'₹16k–₹34k / person', tags:['Culture','Food','History','Art']
  },
  {
    slug:'barcelona', name:'Barcelona', country:'Spain', continent:'Europe',
    image:'https://images.unsplash.com/photo-1539037116277-4db20889f2d4?auto=format&fit=crop&w=1200&q=85',
    description:'Bold architecture, Mediterranean neighbourhoods, markets, beaches and late evenings built for wandering.', rating:4.8, dailyBudget:12500,
    bestTime:'Apr–Jun · Sep–Oct', category:'Architecture & Coast', crowd:'High', weather:'22°C · Mediterranean', smartWindow:'May 1 – Jun 10', smartReason:'Warm days arrive before the busiest summer period.',
    seasons:[{name:'Peak',months:'Jul–Aug',crowd:'High',price:'₹₹₹',weather:'Hot / sunny'},{name:'Shoulder',months:'Apr–Jun · Sep–Oct',crowd:'Medium',price:'₹₹',weather:'Mild'},{name:'Off-season',months:'Nov–Feb',crowd:'Low',price:'₹',weather:'Cool'}],
    activities:['Modernist architecture trail','Market lunch','Beach evening','Old-city walk'], attractions:['Sagrada Família','Park Güell','Museu de la Música','Gothic Quarter'], foods:['Pa amb tomàquet','Patatas bravas','Crema catalana'], tripCost:'₹90k–₹1.6L / person', tags:['Architecture','Culture','Food','Beaches']
  },
  {
    slug:'lisbon', name:'Lisbon', country:'Portugal', continent:'Europe',
    image:'https://images.unsplash.com/photo-1555881400-74d7acaacd8b?auto=format&fit=crop&w=1200&q=85',
    description:'Hilltop viewpoints, tiled streets, river light, historic trams and relaxed neighbourhood dining.', rating:4.8, dailyBudget:11000,
    bestTime:'Mar–Jun · Sep–Oct', category:'History & Food', crowd:'Medium', weather:'21°C · Sunny', smartWindow:'Apr 10 – Jun 5', smartReason:'Long mild days arrive before midsummer crowds and heat.',
    seasons:[{name:'Peak',months:'Jul–Aug',crowd:'High',price:'₹₹₹',weather:'Hot / sunny'},{name:'Shoulder',months:'Mar–Jun · Sep–Oct',crowd:'Medium',price:'₹₹',weather:'Mild'},{name:'Off-season',months:'Nov–Feb',crowd:'Low',price:'₹',weather:'Cool / rainy'}],
    activities:['Alfama walk','Riverfront ride','Tile museum visit','Viewpoint sunset'], attractions:['Belém Tower','Jerónimos Monastery','Lisboa Story Centre','São Jorge Castle'], foods:['Pastel de nata','Bacalhau','Bifana'], tripCost:'₹80k–₹1.45L / person', tags:['History','Food','Culture','City']
  }
];

export const seedTrip: Trip = {
  id:'mumbai-weekend', name:'Mumbai Weekend', destination:'Mumbai', startDate:'2026-09-12', endDate:'2026-09-14', travellers:2, budget:22000, actualSpend:4200,
  image:'https://images.unsplash.com/photo-1570168007204-dfb528c6958f?auto=format&fit=crop&w=1200&q=85', status:'upcoming', interests:['Food','History','Nightlife'],
  days:[
    {day:1,date:'2026-09-12',activities:[
      {id:'a1',title:'Hotel check-in',time:'12:00',location:'Colaba',cost:3500,lat:18.922,lng:72.833,category:'Stay'},
      {id:'a2',title:'Gateway of India',time:'15:00',location:'Apollo Bandar',cost:0,lat:18.9220,lng:72.8347,category:'History'},
      {id:'a3',title:'Marine Drive',time:'18:00',location:'Marine Drive',cost:200,lat:18.9432,lng:72.8235,category:'Relaxation'},
      {id:'a4',title:'Dinner at Colaba',time:'20:30',location:'Colaba Causeway',cost:1600,lat:18.9187,lng:72.8307,category:'Food'}
    ]},
    {day:2,date:'2026-09-13',activities:[
      {id:'a5',title:'Elephanta Caves',time:'09:00',location:'Elephanta Island',cost:900,lat:18.9633,lng:72.9315,category:'History'},
      {id:'a6',title:'Colaba Causeway',time:'16:00',location:'Colaba',cost:1200,lat:18.9159,lng:72.8265,category:'Shopping'},
      {id:'a7',title:'Kala Ghoda café',time:'18:30',location:'Kala Ghoda',cost:900,lat:18.9270,lng:72.8316,category:'Food'}
    ]},
    {day:3,date:'2026-09-14',activities:[
      {id:'a8',title:'Bandra street art walk',time:'09:30',location:'Chapel Road, Bandra',cost:0,lat:19.0562,lng:72.8296,category:'Culture'},
      {id:'a9',title:'Sea Link viewpoint',time:'12:00',location:'Bandra',cost:300,lat:19.0368,lng:72.8174,category:'Nature'}
    ]}
  ]
};


export const extraSeedTrips: Trip[] = [
  {
    id:'goa-monsoon', name:'Goa Slow Weekend', destination:'Goa', startDate:'2026-08-21', endDate:'2026-08-24', travellers:3, budget:30000, actualSpend:15800,
    image:'https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?auto=format&fit=crop&w=1200&q=85', status:'ongoing', interests:['Beaches','Food','Relaxation'],
    days:[
      {day:1,date:'2026-08-21',activities:[{id:'g1',title:'Fontainhas walk',time:'16:00',location:'Panjim',cost:400,lat:15.4967,lng:73.8287,category:'Culture'},{id:'g2',title:'Riverside dinner',time:'20:00',location:'Panjim',cost:1800,lat:15.498,lng:73.82,category:'Food'}]},
      {day:2,date:'2026-08-22',activities:[{id:'g3',title:'Palolem beach',time:'10:00',location:'Palolem',cost:900,lat:15.010,lng:74.023,category:'Beaches'},{id:'g4',title:'Sunset café',time:'17:30',location:'South Goa',cost:1300,lat:15.015,lng:74.019,category:'Food'}]},
      {day:3,date:'2026-08-23',activities:[{id:'g5',title:'Spice plantation',time:'11:00',location:'Ponda',cost:1200,lat:15.402,lng:74.009,category:'Nature'}]},
      {day:4,date:'2026-08-24',activities:[{id:'g6',title:'Local market breakfast',time:'09:00',location:'Margao',cost:650,lat:15.283,lng:73.986,category:'Food'}]}
    ]
  },
  {
    id:'jaipur-july', name:'Jaipur Heritage Run', destination:'Jaipur', startDate:'2026-07-05', endDate:'2026-07-08', travellers:2, budget:26000, actualSpend:23700,
    image:'https://images.unsplash.com/photo-1477587458883-47145ed94245?auto=format&fit=crop&w=1200&q=85', status:'completed', interests:['History','Food','Shopping'],
    days:[
      {day:1,date:'2026-07-05',activities:[{id:'j1',title:'Hawa Mahal',time:'09:00',location:'Pink City',cost:500,lat:26.9239,lng:75.8267,category:'History'},{id:'j2',title:'Johari Bazaar',time:'16:00',location:'Jaipur',cost:2200,lat:26.920,lng:75.826,category:'Shopping'}]},
      {day:2,date:'2026-07-06',activities:[{id:'j3',title:'Amber Fort',time:'09:30',location:'Amer',cost:1100,lat:26.9855,lng:75.8513,category:'History'}]},
      {day:3,date:'2026-07-07',activities:[{id:'j4',title:'City Palace',time:'10:00',location:'Jaipur',cost:1200,lat:26.9258,lng:75.8237,category:'Culture'}]},
      {day:4,date:'2026-07-08',activities:[{id:'j5',title:'Rajasthani lunch',time:'13:00',location:'C-Scheme',cost:1500,lat:26.906,lng:75.795,category:'Food'}]}
    ]
  }
];

export const plannerSuggestions = ['Bali','Goa','Jaipur','Tokyo','Singapore','London','Paris','Sydney'];
