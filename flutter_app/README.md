# AuraCare Flutter Android Project

Full native Flutter Android source code for **AuraCare** (`com.example.auracare`), including:
- Student onboarding (`CompleteProfileScreen`) & Profile editing
- Mood check-ins, Venting Box, Peer Support, Community, Insights & Journal
- Full Video Counselling Room, Notifications + FCM, and Razorpay Subscription Checkout

## Build an Installable Android `.apk`

1. Copy your Firebase `google-services.json` into `flutter_app/android/app/google-services.json`.
2. Build the release APK locally (or trigger `.github/workflows/build-apk.yml` on GitHub):

```bash
cd flutter_app
flutter create . --org com.example --project-name auracare
flutter pub get
flutter build apk --release \
  --dart-define=SUPABASE_URL=YOUR_SUPABASE_URL \
  --dart-define=SUPABASE_ANON_KEY=YOUR_SUPABASE_ANON_KEY \
  --dart-define=API_BASE_URL=YOUR_BACKEND_URL
```

Your installable APK will be generated at:
`build/app/outputs/flutter-apk/app-release.apk`
