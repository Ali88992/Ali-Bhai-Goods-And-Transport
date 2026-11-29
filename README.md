# Truck Hisab

Truck Hisab is a mobile-first truck bookkeeping application for **ALI BHAI GOODS & TRANSPORT**.

## Run locally

```powershell
npm install
npm run dev
```

Open the local URL shown by Vite.

## Test and build

```powershell
npm test
npm run build
npm run preview
```

## Android build

```powershell
npx cap add android
npm run build
npx cap sync android
cd android
.\gradlew assembleDebug
```

The debug APK is written to `android/app/build/outputs/apk/debug/app-debug.apk` after a successful Gradle build.

## Requirements

- Node.js 20 or newer
- Java JDK 21 or 25
- Android Studio with Android SDK Platform 35 and Build Tools
