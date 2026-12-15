# Start Roamly

This is the short setup guide. For architecture, backend configuration, data sources, and security notes, see [README.md](README.md).

## 1. Run the frontend

Install [Node.js 20.9 or newer](https://nodejs.org/) and npm, then open PowerShell in the Roamly folder:

```powershell
npm install
npm run dev
```

Open `http://localhost:3000` and select **Continue as guest**. Supabase is not required for the core demo.

On Windows, you can instead double-click `RUN_WEB.bat`.

## 2. Open the frontend on your phone

Connect the computer and phone to the same Wi-Fi network. Start Next.js on the local network:

```powershell
npm run dev -- --hostname 0.0.0.0
```

Run `ipconfig`, find the computer's Wi-Fi **IPv4 Address**, and open this address on the phone:

```text
http://YOUR_COMPUTER_IP:3000
```

Example: `http://192.168.1.25:3000`. Allow Node.js through Windows Firewall if prompted. The microphone may be blocked on a plain HTTP network address; use the Android APK for the most reliable phone voice test.

## 3. Install the existing APK

1. Download `Roamly-debug.apk` from the [Releases page](../../releases) (or build it, see below) and copy it to the Android phone.
2. Open it on the phone.
3. If Android asks, allow that file manager or browser to **Install unknown apps**.
4. Install Roamly, open it, and choose **Continue as guest**.

The debug APK supports Android 7.0/API 24 or newer.

## 4. Build a fresh APK

Install Android Studio, Android SDK 36, and its bundled JDK. Then double-click:

```text
BUILD_APK.bat
```

After a successful build, the new APK is copied to:

```text
Roamly-debug.apk
```

Manual equivalent:

```powershell
npm install
npm run build
npx cap sync android
Set-Location android
.\gradlew.bat assembleDebug
```

Gradle also writes `android/app/build/outputs/apk/debug/app-debug.apk`.

## 5. Test voice planning

1. Open Roamly and continue as guest or sign in.
2. Tap the green microphone floating above the bottom navigation.
3. Allow microphone access.
4. After the spoken prompt, say **"Plan a trip to Bengaluru."**
5. When Roamly asks for confirmation, say **"Yes"** or tap **Yes**.
6. Confirm that the planner opens with Bengaluru selected.

Try Bangalore or Beguluru as alternate pronunciations/spellings. Each interaction listens once and stops; it is not an always-on microphone.

Google Assistant invocation is an experimental Android App Action. It requires separate Assistant/App Actions registration or testing and may not activate from a sideloaded debug APK. Use the in-app microphone for the demo.

## What works without setup?

| Feature | Extra setup |
| --- | --- |
| Guest mode, planner, trips, saved places, budget, checklist | None |
| Bundled destination search | None |
| Map tiles and destination photos | Internet |
| Voice planning | Microphone permission; speech service may need internet |
| Google sign-in and cloud backup | Supabase plus Google OAuth |
| AI chat | Supabase Edge Function and AI provider, or unsafe disposable direct-demo key |

## Optional environment configuration

Copy `.env.example` to `.env.local` only when you want Supabase features:

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_your_key
```

Do not commit `.env.local`. Do not put service-role keys or private AI keys in any `NEXT_PUBLIC_` variable because those values are included in the web bundle and APK.

## Quick fixes

- **`npm` is not recognized:** install Node.js, close PowerShell, and reopen it.
- **Port 3000 is busy:** run `npm run dev -- --port 3001` and open `http://localhost:3001`.
- **Phone cannot connect:** verify both devices use the same Wi-Fi, use the correct IPv4 address, and allow Node.js through the firewall.
- **Map is blank:** reconnect to the internet and reload; the catalogue still works locally.
- **Voice permission denied:** enable Microphone for Roamly in Android Settings, or for localhost in the browser site settings.
- **Voice says network error:** verify the device speech service and internet connection, then try again.
- **AI returns 401:** the provider key/model is invalid or unsupported; replace/rotate it and prefer the server-side Edge Function setup in [README.md](README.md#roamly-ai-chat).
- **Android SDK error:** open the `android/` folder once in Android Studio, let Gradle sync, and confirm the SDK location in `android/local.properties`.
