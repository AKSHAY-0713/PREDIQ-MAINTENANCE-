# MACHINA AI — Android App & APK Package

This folder contains the complete native Android project for the **MACHINA AI Predictive Maintenance Platform**.

---

## 3 Quick Ways to Get & Run the APK

### Method 1: Build the APK with Android Studio (Recommended)
1. Download & open [Android Studio](https://developer.android.com/studio).
2. Click **Open** and select this folder (`machina-android-app`).
3. Android Studio will automatically sync Gradle and download the required Android SDK (API 34).
4. In the top menu, click **Build > Build Bundle(s) / APK(s) > Build APK(s)**.
5. In ~30 seconds, Android Studio will show a popup: **`APK(s) generated successfully`**. Click **Locate** to get your `app-debug.apk` file!
6. Transfer `app-debug.apk` to your Android device via USB, WhatsApp, or Google Drive, tap it, and tap **Install**.

---

### Method 2: Instant PWA WebAPK on Android (Zero Setup, No Computer Needed)
Since MACHINA AI includes full Progressive Web App (PWA) manifest and Service Worker support:
1. Open Google Chrome on your Android phone.
2. Open your MACHINA dashboard URL (e.g. `http://<your-computer-ip>:8085/` or host on Netlify / Vercel).
3. Tap the **Three Dots (⋮)** menu in Chrome.
4. Tap **"Install App"** or **"Add to Home Screen"**.
5. Android will automatically compile and install a native **WebAPK** onto your phone with an app icon in your app drawer, running in fullscreen with full offline storage!

---

### Method 3: 1-Click Free Cloud APK Generators
If you do not want to install Android Studio:
1. **PWABuilder (by Microsoft)**: Visit [https://www.pwabuilder.com/](https://www.pwabuilder.com/), enter your web app URL, click **Package for Android**, and download the signed `.apk` / `.aab` package ready for installation.
2. **Web2APK / AppsGeyser**: Upload your `index.html` file or enter `http://localhost:8085/` to get an instant `.apk` download.

---

## Technical Specifications
- **Package Name**: `ai.machina.predictive`
- **Target SDK**: Android 14 (API 34)
- **Minimum SDK**: Android 7.0 (API 24)
- **Features Included**:
  - Full hardware-accelerated WebView
  - Complete offline mode (assets bundled in `assets/index.html`)
  - HTML5 `localStorage` persistence (MachinaBackend database)
  - Native file & camera upload picker (`onShowFileChooser`) for worker maintenance proof
  - Dark status bar matching theme `#061326`
  - Android back button navigation
