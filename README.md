# PREDIQ MACHINE — AI Predictive Maintenance Platform

<p align="center">
  <img src="prediq-logo.png" alt="PREDIQ MACHINE Logo" width="160" height="160" style="border-radius:24px; box-shadow: 0 4px 20px rgba(0,0,0,0.3);">
</p>

<p align="center">
  <strong>Next-Gen Industrial Asset Intelligence, Real-Time Sensor Abnormality Detection & Autonomous Diagnostics</strong>
</p>

<p align="center">
  <a href="#overview">Overview</a> •
  <a href="#key-features">Key Features</a> •
  <a href="#quick-start">Quick Start</a> •
  <a href="#mobile--apk-support">Mobile & APK</a> •
  <a href="#architecture">Architecture</a>
</p>

---

## ⚡ Overview

**PREDIQ MACHINE** is an industrial predictive maintenance system designed for smart factories, manufacturing plants, and heavy machinery operations. It provides real-time telemetry streaming, vibration harmonic analysis, thermal threshold anomaly detection, role-based workforce orchestration, and OSHA-compliant Lockout/Tagout (LOTO) verification workflows.

---

## 🌐 Live Web Application

The application is deployed live on GitHub Pages:
### 🔗 **[https://akshay-0713.github.io/PREDIQ-MAINTENANCE-/](https://akshay-0713.github.io/PREDIQ-MAINTENANCE-/)**

Click the link above to view and test the live application directly in your browser without running any local servers!

---
## 🚀 Key Features

### 1. 🚨 Danger Zone & Real-Time Abnormality Engine
- **Live Telemetry Loop**: Millisecond-accurate simulation of Temperature, Vibration (RMS mm/s), Pressure (bar), and RPM.
- **Threshold Detection**: Automatic trigger of Warning and Critical anomaly alerts based on configurable sensor thresholds.
- **Danger Zone Dashboard**: Prominent, glowing danger alerts on the primary dashboard with one-click LOTO safety sign-off and task assignment.

### 2. 📅 Work Calendar & Daily Task Execution Manifest
- **Interactive Calendar (Day-by-Day Agenda)**: Color-coded operational status dots for Emergency, In-Progress, Scheduled, and Completed tasks.
- **Manager Task Assignment**: Full workflow for assigning diagnostic missions, scheduling shifts, designating machines, and setting priority levels.
- **Worker Task Completion & Proof Upload**: Field technicians can upload execution notes, log replaced parts, record labor hours, and upload inspection photos / thermal scans with digital safety sign-off.
- **Manager Review & Sign-Off**: Verification and archival of completed maintenance logs.

### 3. ⚙️ Hardware Sensor-to-Machine Pairing
- Pair industrial sensors (Piezoelectric accelerometers, PT100 RTDs, Diaphragm pressure gauges, Optical tachometers) to specific fleet machines.
- Protocol support: MQTT TLS, Modbus TCP/IP, OPC-UA, and REST Webhooks.
- Live zero-point drift compensation and sensor calibration.

### 4. 🛡️ Role-Based Access Control (RBAC)
- **Plant Manager Mode**: Unrestricted access to system configuration, worker registry, admin leads, department analytics, and mission dispatch.
- **Field Worker Mode**: Streamlined view focusing on assigned machines, daily agenda, telemetry monitors, and work completion uploads.

### 5. 📱 Android APK & Mobile Ready
- **PWA / WebAPK**: Instant 1-tap installation directly from Chrome/Edge mobile with offline service worker.
- **Android Studio Project**: Included native Java/Android Studio project with hardware-accelerated WebView and camera/proof upload support.
- **Flutter Project**: Complete cross-platform Flutter application configured with `webview_flutter`.

---

## 💻 Quick Start

### Running Locally

1. Clone this repository:
   ```bash
   git clone https://github.com/AKSHAY-0713/PREDIQ-MAINTENANCE-.git
   cd PREDIQ-MAINTENANCE-
   ```

2. Start the local server:
   - **PowerShell (Windows)**:
     ```powershell
     powershell -ExecutionPolicy Bypass -File serve.ps1
     ```
   - **Python**:
     ```bash
     python -m http.server 8085
     ```

3. Open your browser:
   ```
   http://localhost:8085/
   ```

---

## 📱 Mobile & APK

- **Android Studio Project**: Located in [`android-app/`](./android-app)
- **Flutter Project**: Located in [`flutter-app/`](./flutter-app)

To build the APK via Flutter:
```bash
cd flutter-app
flutter pub get
flutter build apk --release
```

---

## 📄 License

Proprietary — Developed for Industrial Asset Intelligence & Predictive Maintenance Operations.
