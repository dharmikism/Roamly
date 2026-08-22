# Roamly

Mobile-first hackathon MVP for **FS-06 Travel App** using Next.js, TypeScript, Tailwind CSS and Capacitor Android.

## What works

- Dedicated MapLibre vector map with touch navigation, photo markers and photo-led place browsing
- Search/filter a 22-destination catalogue, including seven additions from the local data files
- Search, filter, map and plan trips using the complete supplied India city dataset
- Accessibility Mode with demo percentages for mobility, vision, hearing and communication needs
- Venue-level accessibility evidence with clear supported, limited and unknown states
- Destination detail pages with cost, weather, seasons and **Smart Visit Window**
- Guided AI-style trip planner using chips, a typed budget, dates and preference controls
- Deterministic destination matching and generated day-wise itineraries (works without an API key)
- Trips, saved places, accessibility preferences and checklists persisted in an on-device IndexedDB database using Zustand
- Optional Supabase cloud backup with anonymous authentication and per-user row-level security
- Google sign-in, guest mode and logout with Android deep-link return handling
- Roamly AI travel chat through a server-side Supabase Edge Function (provider key never enters the web or APK bundle)
- Automatic one-time migration of existing `roamly-store-v1` local data into IndexedDB
- Add, edit, delete, reorder and move itinerary activities between days
- Activity time, location, notes, coordinates and estimated cost
- Day route map, estimated route distance/time and **Open Route in Google Maps**
- Per-trip budget dashboard with planned/actual/remaining spend
- Editable international-trip checklist for documents, money, connectivity, arrival and accessibility arrangements
- Cancel trips without deleting their itinerary or budget history
- Travel analytics and distributions
- Saved destinations and profile/travel preferences
- Skeleton and empty states
- Seeded upcoming, ongoing and completed trips for a strong demo

## Run on the web

### Windows
Double-click `RUN_WEB.bat` or run:

```bash
npm install
npm run dev
```

Then open `http://localhost:3000`.

The map and destination photos need an internet connection. Trips, saved places,
accessibility preferences and checklists remain available from the on-device database.

## Connect the Supabase backend

The app is fully usable offline without Supabase. To enable cloud backup and restore:

1. Create a project at [Supabase](https://supabase.com/dashboard).
2. In **Authentication → Providers**, enable **Anonymous Sign-Ins**.
3. Open **SQL Editor**. Run all files in `supabase/migrations/` in filename order, then run `supabase/seed.sql` and `supabase/india_places.seed.sql`.
4. Copy `.env.example` to `.env.local` and fill in the Project URL and **publishable** key from the Supabase **Connect** panel:

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_your_key
```

5. Restart `RUN_WEB.bat`, or rebuild the APK with `BUILD_APK.bat` so the public connection settings are embedded in the app.

Never put a Supabase secret/service-role key in this mobile app. The included SQL enables row-level security: destination seed rows are public-read, while each signed-in device can read and update only its own app-state row.

Anonymous accounts are convenient for a demo and persist on the same installation. Add email, phone, or social identity linking before expecting restore on a different phone or after the app’s storage is cleared.

### Enable Google login

1. In Google Auth Platform, configure the consent screen and create an OAuth client of type **Web application**.
2. Add your Supabase callback shown on **Authentication → Providers → Google** as a Google authorized redirect URI. It has this form:

```text
https://YOUR_PROJECT_REF.supabase.co/auth/v1/callback
```

3. Paste the Google Client ID and Client Secret into the Supabase Google provider and enable it.
4. In **Supabase → Authentication → URL Configuration → Redirect URLs**, add:

```text
com.roamly.travel://auth/callback
http://localhost:3000/profile/**
```

The Google Client Secret belongs only in the Supabase dashboard—never in `.env.local` or the APK. The Android manifest already registers the `com.roamly.travel` callback scheme. Guest login requires Supabase Anonymous Sign-Ins; without it, guest mode remains available locally but will not cloud-sync.

### Enable Roamly AI securely

The AI provider key must be stored as a **Supabase Edge Function secret**, not as a `NEXT_PUBLIC_` variable. Anything prefixed with `NEXT_PUBLIC_` is compiled into the web app and APK.

For a disposable demo key, the client also supports `NEXT_PUBLIC_AGENTROUTER_KEY`, `NEXT_PUBLIC_AGENTROUTER_BASE_URL`, and `NEXT_PUBLIC_AGENTROUTER_MODEL` in `.env.local`. When present, this direct mode takes priority and does not require the Edge Function. The key is embedded in the exported site and APK, so use this only when the key and its credits may be public.

1. Revoke any key that has been pasted into chat, source code, or a public environment variable, then create a replacement key.
2. Run `supabase/migrations/202608220004_ai_usage.sql` in the Supabase SQL Editor. This creates the server-only usage table used for the 30-request rolling daily limit.
3. Install/login to the Supabase CLI and link this folder to your project if needed:

```powershell
npx supabase login
npx supabase link --project-ref YOUR_PROJECT_REF
```

4. In **Supabase Dashboard → Edge Functions → Secrets**, add `AGENTROUTER_KEY` with the replacement key. Then set the non-secret provider settings below. Do not put the provider key in `.env.local`:

```powershell
npx supabase secrets set AGENTROUTER_BASE_URL=https://co.agentrouter.org AGENTROUTER_MODEL=claude-opus-4-8
```

5. Deploy the function. JWT verification is disabled at the gateway because this project uses Supabase's newer publishable key format; `roamly-ai` validates the signed-in user itself before making a provider request:

```powershell
npx supabase functions deploy roamly-ai --no-verify-jwt
```

Restart the web app or rebuild the APK, tap the floating sparkle button, and send a message. Google users and anonymous guest users both receive an authenticated Supabase session.

## Build Android APK with Capacitor

Prerequisites: Node.js 20+, Android Studio + Android SDK, and Java configured for Android Studio.

The easiest option on Windows is to double-click:

```text
BUILD_APK.bat
```

It will install dependencies, export the Next.js site, create/sync the Android project if needed, build a debug APK, and copy it to the project root as:

```text
Roamly-debug.apk
```

Manual commands:

```bash
npm install
npm run build
npx cap add android     # first time only
npx cap sync android
npx cap open android
```

From Android Studio, select your connected phone and press **Run**, or build the debug APK.

## Demo route

1. Home → open **Interactive map** → move around and tap a photo pin → open its destination details.
2. Show **Smart Visit Window** and season intelligence.
3. Open **Accessibility Mode**, select one or more access needs, then compare verified venue-level support.
4. Tap **Plan trip** → enter the origin country and an international destination → generate the itinerary.
5. Open the trip's **Checklist**, tick suggested tasks and add your own.
6. Edit an activity, reorder it, move it to another day, and open the day route in Google Maps.
7. Switch to **Budget** and edit actual spend, or cancel the trip from its overview.
8. Profile → **Travel analytics**.

## Architecture

- `app/` — Next.js App Router pages
- `components/` — reusable mobile UI, MapLibre visual map, route map and destination cards
- `lib/data.ts` — realistic seed destination/trip intelligence
- `lib/accessibility.ts` — official-source, venue-level accessibility evidence
- `lib/accessibilityScores.ts` — clearly labelled demo percentages for all destinations; Barcelona and Lisbon mobility scores use the local CSV
- `lib/indiaPlaces.generated.ts` — all normalized India place records used by search, planner and clustered map pins
- `lib/checklist.ts` — reusable international travel checklist template
- `lib/database.ts` — versioned IndexedDB stores for trips, saved places, preferences and persistence metadata
- `lib/store.ts` — Zustand app state and database-backed actions
- `lib/supabase/` — optional cloud client and conflict-aware state synchronization
- `lib/roamly-ai.ts` — authenticated client for the Roamly AI Edge Function
- `supabase/` — secure schema migration and repeatable destination seed data
- `supabase/functions/roamly-ai/` — server-side AgentRouter proxy, authentication, validation and rate limiting
- `Data/` — imported source datasets; `accessibility-latest.csv` supplies wheelchair-tagged venue rows and `India_Data/` supplies Indian place names/coordinates
- `scripts/generate-india-places.mjs` — rebuilds the app and SQL datasets from `Data/India_Data`
- `supabase/india_places.seed.sql` — repeatable Supabase import for the complete India place dataset

### Refresh or upload the India dataset

After changing the source CSV files, regenerate the normalized app and SQL data:

```bash
npm run data:generate-india
```

The safest upload method is to run `supabase/india_places.seed.sql` in the Supabase SQL Editor. An optional direct importer is also included. Set the service-role key only in the current terminal—never in `.env.local` or the APK—then run:

```powershell
$env:SUPABASE_SERVICE_ROLE_KEY="your-temporary-service-role-key"
npm run db:import-india
Remove-Item Env:SUPABASE_SERVICE_ROLE_KEY
```
- `lib/types.ts` — shared domain types
- `capacitor.config.ts` — Capacitor Android configuration, using `out/` static export

## Hackathon note

The “AI planner” is intentionally deterministic/offline for demo reliability. Replace `generate()` in `app/planner/page.tsx` with a server/API call later while keeping the same planner UI and trip schema.
