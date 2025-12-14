# Placeholder Guard

**Placeholder Guard** is a Chrome extension that automatically detects placeholder text in emails and chats before you send them, preventing embarrassing mistakes.

## Features

- **Smart Detection**: Automatically finds common placeholder phrases like:
  - "insert your name"
  - "replace with..."
  - "add details here"
  - "TODO"
  - And many more...
- **Case Insensitive**: Detects placeholders regardless of capitalization (e.g., "INSERT LINK" vs "insert link").
- **Regex Support**: Catches patterns like `[Date]`, `{Name}`, `<Insert Here>`.
- **Custom Patterns**: Add your own specific phrases or codes to watch for in the Options page.
- **Privacy First**: All processing happens locally on your device. No data is sent to any server.

## Supported Platforms

The extension is optimized for:
- Gmail (`mail.google.com`)
- Zoho Mail (`mail.zoho.com`)
- WhatsApp Web (`web.whatsapp.com`)
- Works on generic web forms as well.

## Installation

1. Clone or download this repository.
2. Open Chrome and navigate to `chrome://extensions/`.
3. Enable **Developer mode** in the top right corner.
4. Click **Load unpacked**.
5. Select the `Copy Paste Warning` folder (the root directory where `manifest.json` is located).

## Usage

1. **Type**: Compose your email or message as usual.
2. **Detect**: If you accidentally leave a placeholder like "insert link", the extension will intercept your attempt to send.
3. **Warn**: A warning popup will appear listing the detected placeholders.
4. **Action**:
   - Click **"Edit"** (or "Cancel") to go back and fix the text.
   - Click **"Send Anyway"** if the text is intentional.

## Configuration

To add custom phrases:
1. Right-click the extension icon in the toolbar.
2. Select **Options**.
3. Enter your custom phrases (one per line).
4. Click **Save Settings**.

## Permissions

- `activeTab` & `scripting`: To detect text on the current page.
- `storage`: To save your custom phrase settings.
