# Placeholder Guard

A Chrome extension that catches unfinished placeholders like “insert link” before you send an email or chat message. It is designed for Gmail, Zoho Mail, and WhatsApp Web, with support for some other web forms.

## Install from source

1. On this repository, choose **Code → Download ZIP** and extract it.
2. In Chrome, open `chrome://extensions` and enable **Developer mode**.
3. Choose **Load unpacked** and select the extracted folder containing `manifest.json`.
4. Refresh the tab you want to use.

## Try it

Type “insert link” in a new draft and click **Send**. When the warning appears, choose **Edit** to fix the draft. **Send Anyway** is available when the wording is intentional. Use the extension options to add phrases or patterns you want it to catch.

## How it works

A content script checks supported message fields for common phrases, bracketed placeholders, and custom patterns. Matching runs in the browser. The manifest requests access across sites for generic form detection. Compatibility depends on how each page implements its compose field and send action.
