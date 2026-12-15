# Roamly

**Accessible, voice-enabled travel planning for web and Android.**

Roamly is a mobile-first hackathon app that helps people discover destinations, compare accessibility support, create practical itineraries, and manage trips. Its core planner and trip database work locally; maps, cloud sync, Google sign-in, and AI can be enabled with online services.

> New here? Follow [START.md](START.md) for the fastest way to run the web app, open it on a phone, install the APK, and test voice commands.

## Highlights

### Explore and plan

- Browse a curated destination catalogue plus the normalized supplied India place data.
- Search a movable 2D MapLibre map and open photo-led destination details.
- Generate deterministic day-by-day itineraries without depending on an AI API.
- Enter a budget directly, choose dates and travelers, and filter by interests.
- View smart visit windows, seasons, estimated costs, routes, and Google Maps links.

### Accessibility first

- Filter for mobility, vision, hearing, and communication needs.
- Compare source-linked venue evidence and clearly marked supported, limited, or unknown states.
- Review demo accessibility percentages across the wider generated catalogue.
- Use screen-reader labels, large touch targets, visible focus states, and an accessible map guide.

Accessibility information can change. Generated percentages are prototype estimates, and venue-level support should always be confirmed directly before travel.

### Voice trip planning

- Tap the floating microphone from anywhere in the app.
- Say a command such as **"Plan a trip to Bengaluru."**
- Hear the matched destination and answer **Yes** or **No** by voice or with the visible buttons.
- Open the planner with the destination already selected.
- Match common aliases and spelling variations such as Bangalore and Beguluru.

The microphone runs one short recognition session and then stops; Roamly does not listen continuously. Android uses native speech recognition and text-to-speech. Supported browsers use the Web Speech API as a fallback.

The Android project also contains an experimental Google Assistant App Action and a planner deep link. Assistant phrases require App Actions testing or Play distribution and are not guaranteed for a sideloaded debug APK. The in-app microphone works independently.

### Trips and storage

- Save, edit, reorder, and move activities between itinerary days.
- Track planned and actual spending.
- Cancel a trip without deleting its itinerary or budget history.
- Use an editable international checklist for documents, money exchange, connectivity, arrival, and accessibility arrangements.
- Save destinations, preferences, analytics, and seeded demo trips.
- Continue as a local guest or optionally use Supabase authentication and cloud backup.

## Current service requirements

| Capability | Works locally? | What else it needs |
| --- | --- | --- |
| Planner, trips, saved places, checklists | Yes | Nothing after the app is installed |
| Destination catalogue | Yes | The catalogue is bundled with the app |
| Map tiles and remote photos | No | Internet connection |
| In-app voice commands | Partly | Microphone permission; many speech engines also require internet |
| Guest mode | Yes | Supabase is optional for anonymous cloud sync |
| Google sign-in and cloud restore | No | Configured Supabase and Google OAuth |
| Roamly AI chat | No | A configured AI provider, preferably through the Supabase Edge Function |
| Google Assistant App Action | No | External Assistant/App Actions registration and testing |

## Quick start

Requirements: Node.js 20.9 or newer and npm.

```powershell
npm install
npm run dev
```

Open `http://localhost:3000`, choose **Continue as guest**, and start exploring. On Windows, `RUN_WEB.bat` performs the same setup. See [START.md](START.md) for phone access and troubleshooting.

## Tech stack

| Layer | Technology |
| --- | --- |
| Web application | Next.js 16 App Router, React 19, TypeScript |
| Styling and icons | Tailwind CSS 4, Lucide React |
| Map | MapLibre GL JS |
| Local state and data | Zustand, IndexedDB, generated TypeScript datasets |
| Optional backend | Supabase Auth, Postgres, Row Level Security, Edge Functions |
| Android | Capacitor 8, native Java plugins, Gradle |
| Voice | Android SpeechRecognizer/TextToSpeech, browser Web Speech API |

## Architecture

```mermaid
flowchart LR
    User[Traveler] --> UI[Next.js mobile UI]
    UI --> Store[Zustand store]
    Store --> Local[(IndexedDB)]
    Store -. optional sync .-> Supabase[(Supabase Auth + Postgres)]
    UI --> Data[Bundled destination and accessibility data]
    UI --> Map[MapLibre + online tiles/photos]
    UI --> Voice[Web or Android voice adapter]
    UI -. optional AI .-> Edge[Supabase Edge Function]
    Edge --> Provider[AI provider]
    Capacitor[Capacitor Android shell] --> UI
    Capacitor --> Voice
```

Roamly is exported as a static web application into `out/`, then packaged inside the Capacitor Android shell. IndexedDB is the primary runtime database. Supabase is an optional authenticated backup rather than the source used to render the bundled destination catalogue.

### Important folders

- `app/` - Next.js routes for home, discover, map, planner, trips, profile, analytics, saved places, accessibility, and AI chat.
- `components/` - reusable mobile UI, maps, destination cards, authentication, cloud sync, and voice planner.
- `lib/data.ts` - curated destination and trip seed data.
- `lib/indiaPlaces.generated.ts` - normalized records generated from `Data/India_Data/`.
- `lib/accessibility.ts` and `lib/accessibilityScores.ts` - source-linked evidence and clearly labeled demo estimates.
- `lib/database.ts` and `lib/store.ts` - IndexedDB persistence and Zustand actions.
- `lib/voice-commands.ts` and `lib/voice-destinations.ts` - speech adapters, parsing, aliases, and destination matching.
- `lib/supabase/` - optional authentication and conflict-aware cloud synchronization.
- `supabase/` - database migrations, seed SQL, and the optional `roamly-ai` Edge Function.
- `android/` - Capacitor Android project and native voice/App Actions integration.
- `scripts/` - dataset generation/import and map-worker build helpers.

## Optional Supabase backend

The app can be demonstrated as a local guest without Supabase. To enable anonymous backup, Google login, and AI proxying:

1. Create a project in the [Supabase dashboard](https://supabase.com/dashboard).
2. Enable **Anonymous Sign-Ins** under Authentication providers.
3. Run the files in `supabase/migrations/` in filename order, followed by `supabase/seed.sql` and `supabase/india_places.seed.sql`.
4. Copy `.env.example` to `.env.local` and add only the public project values:

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_your_key
```

5. Restart the development server or rebuild the APK.

Never place a Supabase secret or service-role key in `.env.local`. Any `NEXT_PUBLIC_` value is compiled into the web app and APK. The supplied schema allows public reads for destination seeds and restricts app-state rows to their authenticated owner.

### Google login

Create a Google OAuth **Web application** client, add the Supabase callback URL to Google, and enable the Google provider in Supabase. Add these redirect URLs in **Supabase > Authentication > URL Configuration**:

```text
com.roamly.travel://auth/callback
http://localhost:3000/profile/**
```

Keep the Google Client Secret only in the Supabase dashboard.

### Roamly AI chat

The deterministic planner does not need AI. The separate chat page does.

The recommended setup stores `AGENTROUTER_KEY` as a Supabase Edge Function secret and deploys `supabase/functions/roamly-ai/`. Run migration `202608220004_ai_usage.sql` first, then configure and deploy with the Supabase CLI:

```powershell
npx supabase login
npx supabase link --project-ref YOUR_PROJECT_REF
npx supabase secrets set AGENTROUTER_KEY=YOUR_NEW_PRIVATE_KEY
npx supabase secrets set AGENTROUTER_BASE_URL=https://co.agentrouter.org AGENTROUTER_MODEL=YOUR_SUPPORTED_MODEL
npx supabase functions deploy roamly-ai --no-verify-jwt
```

The client also supports a disposable `NEXT_PUBLIC_AGENTROUTER_KEY` for direct demos, but that value is embedded in the exported web files and APK. Do not use direct mode with a private or paid key. Rotate any key that has been pasted into chat or committed previously.

## Android APK

To just try the app, download `Roamly-debug.apk` from the [Releases page](../../releases).

To build it yourself:

Requirements: Android Studio with Android SDK 36 and a compatible JDK (the bundled Android Studio JDK is recommended).

On Windows, run:

```text
BUILD_APK.bat
```

The script installs dependencies when needed, exports the Next.js site, synchronizes Capacitor, builds a debug APK, and copies it to `Roamly-debug.apk` in the repository root. That file is ignored by git; publish it through a GitHub release instead of committing it.

Manual build:

```powershell
npm install
npm run build
npx cap sync android
Set-Location android
.\gradlew.bat assembleDebug
```

The Gradle output is `android/app/build/outputs/apk/debug/app-debug.apk`. The minimum supported Android API level is 24.

## Refresh the India dataset

After changing files under `Data/India_Data/`, regenerate the bundled catalogue and SQL seed:

```powershell
npm run data:generate-india
```

To upload it, run `supabase/india_places.seed.sql` in the Supabase SQL Editor. A direct importer is also available with `npm run db:import-india`; provide its service-role key only in the current terminal and remove it immediately afterward.

## Suggested demo flow

1. Continue as guest and open **Interactive map**.
2. Move the map, select a photo pin, and open destination details.
3. Enable **Accessibility Mode** and compare needs and venue evidence.
4. Tap the microphone, say **"Plan a trip to Bengaluru,"** and answer **Yes**.
5. Add dates, travelers, a typed budget, and preferences; generate the itinerary.
6. Edit or move an activity, open a day route, and review spending.
7. Show the international checklist, then cancel a trip without deleting it.
8. Open saved places, analytics, and profile preferences.

## Verification

The current voice-enabled release has been checked with:

```powershell
npm run build
npx tsc --noEmit
npx cap sync android
Set-Location android
.\gradlew.bat assembleDebug
```

This is a hackathon prototype. Confirm live prices, opening hours, travel rules, routes, and accessibility arrangements with authoritative providers before relying on them.
