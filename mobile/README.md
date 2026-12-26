# Pockit Mobile (iOS)

Placeholder for the React Native + TypeScript (Expo Development Build) app, to be initialized in Phase 1.

## Planned approach

- **Expo (CNG / Development Build)** — not Expo Go, because Apple App Intents require native Swift metadata extracted at build time.
- **`expo-app-intents`** — inline Swift module under `app-intents/` compiled directly into the iOS target via Expo config plugin.
- **Siri & Shortcuts** — exposed via `AppShortcutsProvider` in Swift, calling the same backend `POST /api/expenses` endpoint as the React Native UI.
- **Back Tap** — configured by the user in iOS *Settings → Accessibility → Touch → Back Tap → Double Tap / Triple Tap* pointing to the Pockit Shortcut.
