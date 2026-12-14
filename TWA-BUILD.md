# Build a TWA (Trusted Web Activity) for Myket

This project is a web app. For Myket you need an Android package (APK/AAB).
This wrapper uses Bubblewrap to turn the deployed web URL into an Android app.

## Prerequisites (on your machine)
- Node.js 18+
- Java 11+ (JDK) and Android SDK (command line tools)
- Bubblewrap CLI: `npm i -g @bubblewrap/cli`

## 1. Create a signing keystore
```bash
keytool -genkeypair -v -keystore twa/android.keystore -alias android -keyalg RSA -keysize 2048 -validity 10000
```
Get the SHA-256 fingerprint:
```bash
keytool -list -v -keystore twa/android.keystore -alias android
```

## 2. Update assetlinks.json
Edit `public/.well-known/assetlinks.json` and replace `REPLACE_WITH_YOUR_KEYSTORE_SHA256_FINGERPRINT`
with the SHA-256 fingerprint from step 1.
Then rebuild and redeploy the web app so the file is live at:
`https://<your-domain>/.well-known/assetlinks.json`

## 3. Update twa/twa-manifest.json
- Set `host` to your deployed domain.
- Update `iconUrl` and `webManifestUrl` if the domain changed.
- Keep `packageId` as `com.purrfect.ballsort` (or change it, but then update assetlinks too).

## 4. Build the Android package
```bash
cd twa
bubblewrap init --manifest ../twa/twa-manifest.json
bubblewrap build
```
Output: `app-release-bundle.aab` and/or `app-release-signed.apk`.

## 5. Upload to Myket
Upload the AAB/APK in the Myket developer panel.
Set version code/name as in `twa-manifest.json`.

## Notes
- The web app must be reachable over HTTPS.
- TWA shows the site full-screen in Chrome. Internet is required.
- For an offline bundle instead, use Capacitor and run `npx cap add android`.
