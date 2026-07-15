# Tharoorify

A frictionless, serverless Chrome extension that acts as an on-demand dictionary and a personal vocabulary logger. Built to keep users in their flow state while effortlessly expanding their vocabulary.

## Features

- **Context-Aware Lookups:** Highlight any word, right-click, and instantly see its pronunciation and definition injected directly into the current webpage via a sleek modal.
- **Serverless Architecture:** Completely free and highly secure backend powered by Google Workspace (Google Drive and Google Sheets APIs). Users retain 100% ownership of their data.
- **Cache-Aside Syncing:** Utilizes a hidden master configuration file in Google Drive to automatically sync the user's Google Sheet ID across multiple devices.
- **Audio-Samples** You can hear to complex pronounciations and seamingly improve your diction.
- **Google Auth and More** After signingin you can evwn log your words to your own Google Sheet and track your vocabulary progress.

## How It Works

1. **Trigger:** The user highlights a word and accesses the Right-Click Context Menu, waking up the Background Service Worker.
2. **Fetch:** The Service Worker fetches the meaning and pronunciation asynchronously from the Free Dictionary API.
3. **Display:** The Service Worker messages the Content Script to inject a UI Modal into the active webpage.
4. **Log:** If the user elects to log the word, a message is sent back to the Service Worker.
5. **Sync:** The Service Worker verifies its local cache for the Google Sheet ID, authenticates silently via Chrome Identity, and appends the data to the user's Google Sheet.

## Tech Stack

- **Frontend:** React and Tailwind CSS v4, compiled via Vite.
- **Framework:** Chrome Extension Manifest V3 (Background Service Workers & Content Scripts).
- **Authentication & Storage:** Google OAuth2 (`chrome.identity`), Google Drive API, Google Sheets API, and `chrome.storage.sync`.

## Development Setup

1. Clone the repository.
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the build watcher:
   ```bash
   npm run build -- --watch
   ```
4. Open Chrome and navigate to `chrome://extensions/`.
5. Enable "Developer mode" in the top right.
6. Click "Load unpacked" and select the `dist` directory in this project.

## Permissions Required

- `contextMenus`: To add the lookup option to the right-click menu.
- `identity`: To authenticate the user via Google OAuth2.
- `storage`: To cache the active Google Sheet ID locally.
- **Google OAuth Scopes:**
  - `drive.file`: To create and read the master configuration file for multi-device syncing.
  - `spreadsheets`: To create the vocabulary sheet and append new words.

## License

MIT
