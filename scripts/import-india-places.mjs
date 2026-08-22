import fs from 'node:fs';
import path from 'node:path';
import { createClient } from '@supabase/supabase-js';

const root = process.cwd();
const envText = fs.readFileSync(path.join(root, '.env.local'), 'utf8');
const env = Object.fromEntries(
  envText
    .split(/\r?\n/)
    .filter((line) => line.trim() && !line.trim().startsWith('#') && line.includes('='))
    .map((line) => {
      const separator = line.indexOf('=');
      return [line.slice(0, separator).trim(), line.slice(separator + 1).trim().replace(/^['"]|['"]$/g, '')];
    }),
);

const url = env.NEXT_PUBLIC_SUPABASE_URL;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!url) throw new Error('NEXT_PUBLIC_SUPABASE_URL is missing from .env.local.');
if (!serviceRoleKey) {
  throw new Error('Set SUPABASE_SERVICE_ROLE_KEY only in this terminal session before running the importer. Do not place it in the mobile app or commit it.');
}

const places = JSON.parse(
  fs.readFileSync(path.join(root, 'Data', 'india-places.generated.json'), 'utf8'),
);
const supabase = createClient(url, serviceRoleKey, { auth: { persistSession: false } });

for (let index = 0; index < places.length; index += 200) {
  const rows = places.slice(index, index + 200).map((place) => ({
    id: place.id,
    name: place.name,
    city: place.city,
    city_slug: place.citySlug,
    latitude: place.latitude,
    longitude: place.longitude,
    characteristics: place.characteristics,
    mobility_score: place.accessibility.mobility,
    vision_score: place.accessibility.vision,
    hearing_score: place.accessibility.hearing,
    communication_score: place.accessibility.communication,
  }));
  const { error } = await supabase.from('india_places').upsert(rows, { onConflict: 'id' });
  if (error) throw error;
  console.log(`Uploaded ${Math.min(index + rows.length, places.length)} / ${places.length}`);
}

console.log(`Supabase import complete: ${places.length} India places.`);
