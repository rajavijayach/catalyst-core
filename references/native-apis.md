# Catalyst Native APIs

Universal apps have access to native device functionality through standard React hooks provided by `catalyst-core/hooks`.

## Camera API
Capture photos directly from the device.
```javascript
import { useCamera } from "catalyst-core/hooks";

const { data, execute } = useCamera();
// data contains: fileName, size, fileSrc
```

## File Management API
Pick files or open URLs in external applications.
```javascript
import { useFilePicker, useIntent } from "catalyst-core/hooks";

const { data, execute: pickFile } = useFilePicker();
const { execute: openIntent } = useIntent();

// Usage
pickFile('application/pdf');
openIntent('https://example.com/file.pdf', 'application/pdf');
```

## Haptic Feedback API
Trigger physical feedback on the device.
```javascript
import { useHapticFeedback } from "catalyst-core/hooks";

const { execute, isSupported } = useHapticFeedback();
execute('success'); // 'light', 'medium', 'heavy', 'success', 'warning', 'error'
```

## Device Information API
Retrieve hardware and screen specifications.
```javascript
// Access via window.WebBridge
const { getDeviceInfo } = window.WebBridge;
const info = await getDeviceInfo();
// Returns: model, manufacturer, platform, screenWidth, screenHeight, screenDensity
```

## Storage APIs
Universal apps support standard web storage:
- `localStorage`
- `sessionStorage`
- `document.cookie`
