# Rap Vault

A dark, local-first lyric library for importing, organising, searching, previewing and exporting your writing.

## Project structure

- `index.html` — application shell and dialogs
- `src/style.css` — dark studio interface
- `src/main.js` — lyric library, import, search and export logic
- `package.json` — Vite and bundled ZIP dependency

## Run locally

Requirements: Node.js 18+

```bash
npm install
npm run dev
```

Build for static hosting:

```bash
npm run build
```

Vite outputs the deployable site to `dist/`.

## Features

- Local browser library; no account, backend, analytics or uploads
- Create, edit, preview, search and favourite lyrics
- Collections and tags
- Import TXT, Markdown, JSON, HTML, CSV and ZIP archives containing supported files
- Duplicate detection using title + normalized lyric content
- Export ZIP (individual TXT files, Markdown archive and JSON backup)
- Export standalone JSON and Markdown
- Responsive dark studio interface

## RapPad import

Rap Vault does not log in to RapPad, scrape pages, or bypass access controls. Use any official RapPad export or account-data export available to you, then import the downloaded files. RapPad-specific formats may need a sample export to map their fields correctly.

## Privacy and storage

Lyrics remain in browser localStorage. There is no analytics, backend or upload. Export regular backups before clearing browser data or moving to another browser/device.

## Cloudflare Pages

Build command: `npm run build`
Output directory: `dist`
