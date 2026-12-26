# Apple Shortcuts, Siri & Back Tap Setup

Pockit exposes a native Swift `AppIntent` (`AddExpenseIntent`) compiled into the iOS app target via `expo-app-intents`. It calls `POST /api/expenses` directly via `URLSession`, so recording an expense works **even when the Pockit app is closed**.

> **Note:** App Intents require a native development build (`npx expo run:ios` or EAS Build). Expo Go cannot register App Intents.

## 1. Point the app at your API URL

Set `PockitAPIBaseURL` in `mobile/app.json` → `expo.ios.infoPlist` (for the Swift intent) and `EXPO_PUBLIC_API_BASE_URL` in `mobile/.env` (for the React Native app):

- **iOS Simulator:** `http://localhost:3000`
- **Physical iPhone (local Wi-Fi):** `http://<YOUR_MAC_LAN_IP>:3000`
- **Production:** `https://<YOUR_HOSTED_API_DOMAIN>`

Rebuild the iOS app after changing `app.json` or any file inside `mobile/app-intents/`.

## 2. Siri

Registered phrases (`PockitShortcuts`):

- *"Hey Siri, add an expense in Pockit"*
- *"Hey Siri, log spending in Pockit"*
- *"Hey Siri, add a Food expense in Pockit"* (works for any of the 8 categories)

Siri prompts for any missing required parameter (**Amount** and **Category**), posts to `POST /api/expenses`, and confirms *"Added ₹250 to Food."* only after the server returns `2xx`.

## 3. Apple Shortcuts

1. Open the **Shortcuts** app on your iPhone.
2. Tap **+** to create a new shortcut.
3. Search for **Pockit** → select **Add Expense**.
4. Leave **Amount** and **Category** set to *"Ask Each Time"* (for fast interactive entry) or prefill them for one-tap expenses.
5. Rename the shortcut to **Add Expense** and tap **Done**.

## 4. iPhone Back Tap

iOS does not allow apps to enable Back Tap programmatically.

1. Open **Settings → Accessibility → Touch → Back Tap**.
2. Choose **Double Tap** or **Triple Tap**.
3. Scroll down to **Shortcuts** and select **Add Expense**.

Now double- or triple-tapping the back of your iPhone launches the Shortcut, calls the exact same `AddExpenseIntent`, and saves straight to PostgreSQL.

## 5. On-device checklist

- [ ] App open → Shortcut adds expense and dashboard reflects it on refresh
- [ ] App backgrounded → Shortcut succeeds
- [ ] App terminated → Siri / Back Tap succeeds
- [ ] Invalid amount (`0` or negative) → rejected with *"Amount must be greater than zero."*
- [ ] Airplane mode / API offline → fails with *"Couldn't save expense. Please try again."*
