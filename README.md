# ChoirApp

Simple app to list choir songs, play audio from Google Drive, and display lyrics fetched from Google Docs — all on the same page. Users authenticate with their Google accounts.

**Overview**

- Lists songs with basic details (e.g., title, teacher).
- Streams audio files directly from Google Drive.
- Fetches and renders lyrics from Google Docs.
- Requires Google Sign-In; access is gated by authentication.

**Key Files**

- [app/song-details.js](app/song-details.js): Displays song details, streams audio (`expo-av`), and loads lyrics via Google Docs API.
- [services/firebaseService.js](services/firebaseService.js): Provides song metadata (IDs, names, links).
- [app/context/AuthContext.js](app/context/AuthContext.js): Manages Google authentication state and access token.

**Requirements**

- Node.js and npm.
- Expo CLI and an emulator/device.
- Google Cloud project with OAuth client; enable Docs API and Drive API.
- Firebase project configured (for song metadata).

**Setup**

1. Install dependencies:
   ```bash
   npm install
   ```
2. Configure Firebase and auth:
   - Add your Firebase config in [services/firebaseService.js](services/firebaseService.js).
   - Ensure Google Sign-In is set up in [app/context/AuthContext.js](app/context/AuthContext.js).
   - Place Android `google-services.json` under the Android app directory if required.

**Run**

```bash
npx expo start
```

**Usage**

- Sign in with your Google account.
- Browse the songs list and open a song.
- Play/pause the audio while reading the lyrics on the same page.

That’s it — kept intentionally simple for quick setup and use.
