# Install AlpiScenic on your Android phone

1. **Set up your PC.** Install [Android Studio](https://developer.android.com/studio). In **SDK Manager**, install **Android 15 (API 35)**. Use **JDK 21** as the Gradle JDK (the bundled JDK works if it is version 21).
2. **Open the app project.** With Node.js 24 installed, run these commands from the AlpiScenic project folder. They copy the latest guide into the Android app and open Android Studio:
   ```sh
   npm ci
   npm run android:open
   ```
3. **Build the APK.** Wait for Gradle sync to finish. Choose **Build > Generate App Bundles or APKs > Generate APKs**. Click **Locate** in the build notification to find `app-debug.apk`.
4. **Install on your phone.** Copy `app-debug.apk` to your phone and tap it. If prompted, allow installs from that file manager, then turn the permission off after installation.

## Optional: Mapbox driving navigation

1. In your [Mapbox account](https://account.mapbox.com/access-tokens/), get a public `pk.` token and create a separate **secret** token with `Downloads:Read`. Review Mapbox Navigation and map usage pricing. For the hosted website, add the public token as an Actions secret named `VITE_MAPBOX_PUBLIC_TOKEN` in **GitHub repository → Settings → Secrets and variables → Actions**. A public Mapbox token is expected in the client bundle; add allowed-URL restrictions in your Mapbox account.
2. Before building, add these entries to **your user Gradle file** (`%USERPROFILE%\.gradle\gradle.properties`), not to the project:
   ```properties
   MAPBOX_NAVIGATION=true
   MAPBOX_PUBLIC_TOKEN=your-public-pk-token
   MAPBOX_DOWNLOADS_TOKEN=your-secret-downloads-token
   ```
   To enable the Mapbox GL JS planning map too, set `VITE_MAPBOX_PUBLIC_TOKEN` to a public token in the project’s `.env.local` before building. Never use the secret downloads token here. Without the atlas token, the planner shows the local illustrated map with selectable pins.
3. Rebuild and install. On the phone, enable **Parking**, select a lot, then tap **Preview drive with Mapbox**. Allow **precise location while using the app**. Confirm that the endpoint is the correct road entrance, preview the route, then start guidance. The native SDK uses GPS, spoken manoeuvres and off-route recalculation; this is driving guidance, not hiking navigation. Internet and a usable GPS signal are required for initial online routing.

**Device check before travel:** confirm the GPS fixes to your position (not the atlas origin), check voice volume and mute controls, and test rerouting as a passenger. Keep the offline guide as a fallback. Builds without the Gradle flag omit the navigation SDK and do not request GPS.
