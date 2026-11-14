# MACHINA AI — Flutter Mobile App & APK Guide

This project transforms your **MACHINA AI Predictive Maintenance Web Application** into a high-performance cross-platform mobile app using **Flutter**.

---

## 🚀 Quick Start (Build APK in 3 Steps)

### Step 1: Install Flutter (if you don't have it yet)
1. Download Flutter SDK for Windows from [flutter.dev](https://docs.flutter.dev/get-started/install/windows).
2. Extract the zip file (e.g., to `C:\src\flutter`).
3. Add `C:\src\flutter\bin` to your Windows **PATH** environment variable.
4. Open PowerShell / Command Prompt and verify:
   ```powershell
   flutter --version
   ```

---

### Step 2: Open this Project & Install Dependencies
Open a terminal in this project folder:
```powershell
cd "C:\Users\91940\Desktop\DT PROJECT FILES\machina_flutter_app"
flutter pub get
```

---

### Step 3: Run & Build the APK

#### To test on your connected Android phone or emulator:
```powershell
flutter run
```

#### To generate the release APK:
```powershell
flutter build apk --release
```

#### Output Location:
Your compiled `.apk` will be saved at:
```
build/app/outputs/flutter-apk/app-release.apk
```
Transfer this file to any Android device and tap **Install**!

---

## 🛠️ How It Works

### 1. 100% Offline Embedded Mode (Default)
In `lib/main.dart`:
```dart
_controller.loadFlutterAsset('assets/index.html');
```
The entire 382 KB application (including all simulation engines, worker upload flows, calendar, and localStorage database) is bundled directly inside the APK. It runs **100% offline** with zero server requirement.

### 2. Live Localhost / Plant Network Mode (Optional)
If you prefer the app to connect to a live local server running on your computer or factory network, simply change that line in `lib/main.dart`:
```dart
_controller.loadRequest(Uri.parse('http://192.168.1.50:8085/'));
```
*(Replace `192.168.1.50` with your PC's local WiFi / LAN IP address).*

---

## 📁 Project Structure
```
machina_flutter_app/
├── assets/
│   └── index.html             # Full standalone MACHINA AI Web Application
├── lib/
│   └── main.dart              # Flutter App with WebViewController, PopScope, Dark Theme
├── android/
│   └── app/src/main/
│       └── AndroidManifest.xml # Camera, Storage, and Internet permissions
├── pubspec.yaml               # Dependencies (webview_flutter ^4.7.0)
└── README_FLUTTER.md          # This documentation
```
