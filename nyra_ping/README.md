# Nyra Ping

A small opt-in web-push notification app.

## How it works

1. The recipient opens the app on their phone.
2. They tap **Enable notifications** and grant notification permission.
3. Their browser creates a Web Push subscription. The server stores that subscription.
4. The sender opens the same app and presses **Send Ping**.
5. The server sends a push notification to the subscribed browser.

## Run locally

Install Node.js, then:

```bash
npm install
npm run generate-vapid
```

Set the two printed values as environment variables:

Windows PowerShell:
```powershell
$env:VAPID_PUBLIC_KEY="PASTE_PUBLIC_KEY"
$env:VAPID_PRIVATE_KEY="PASTE_PRIVATE_KEY"
npm start
```

Then open http://localhost:3000

## Important

Real phone push notifications require HTTPS when deployed publicly (localhost is the exception).

This starter intentionally has no login system, so it is only suitable for a private test deployment. For a real shared service, add authentication so random people cannot send pings to the subscription.
