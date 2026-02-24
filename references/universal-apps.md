# Catalyst Universal Apps

Catalyst supports building native iOS and Android applications using a WebView-based approach (available in canary versions).

## Setup and Development

### Installation
```bash
npx create-catalyst-app@0.0.3-canary.10
```

### Running the App
1. Start dev server: `npm run start`
2. Build for native: `npm run buildApp:android` or `npm run buildApp:ios`

### Simulators
- Android: `npm run setupEmulator:android` (Requires Android Studio and SDK)
- iOS: `npm run setupEmulator:ios` (Requires Xcode and CLI tools)

## Configuration (config.json)

```json
{
  "WEBVIEW_CONFIG": {
    "android": {
      "appName": "My App",
      "buildOptimisation": true,
      "cachePattern": "*.png,*.jpg,*.css,*.js",
      "buildType": "release"
    },
    "accessControl": {
      "enabled": true,
      "allowedUrls": ["*.example.com"]
    },
    "useHttps": true
  },
  "splashScreen": {
    "duration": 1000,
    "backgroundColor": "#ffffff"
  }
}
```

### Key Features
- **Build Optimization**: Preloads assets from device storage (90% faster load).
- **Whitelisting**: `allowedUrls` control network access and navigation.
- **Custom Branding**: App icons (`public/icon.jpg`) and Splashscreens (`public/splashscreen.jpg`).
- **Cache Management**: Two-level caching (Memory + Disk) with Stale-While-Revalidate pattern.
