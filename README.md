# Rap Vault

<div align="center">

### [▶ Open the live app](https://main.rap-vault.pages.dev/)

<img src="docs/screenshots/library.png" alt="Rap Vault lyric library" width="900">


<img src="docs/screenshots/new-lyric.png" alt="Writing a new lyric" width="900">

</div>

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
- Dedicated RapPad migration flow using RapPad's own export, with a review step and duplicate detection
- Duplicate detection using title + normalized lyric content
- Export ZIP (individual TXT files, Markdown archive and JSON backup)
- Export standalone JSON and Markdown
- Responsive dark studio interface

## RapPad import

Rap Vault does not log in to RapPad, scrape pages, or bypass access controls. Use RapPad's official account export, then choose the downloaded file from **Import & backup → RapPad Migration**. Rap Vault previews detected lyrics and duplicates before importing. It accepts supported TXT, Markdown, JSON, HTML, CSV and ZIP files. RapPad's public site advertises one-click lyric export, but its exact archive schema is not publicly documented; metadata mapping is therefore best-effort until verified against a real export sample. Rap Vault never asks for RapPad credentials or scrapes the site.

## Privacy and storage

Lyrics remain in browser localStorage. There is no analytics, backend or upload. Export regular backups before clearing browser data or moving to another browser/device.

## Cloudflare Pages

Build command: `npm run build`
Output directory: `dist`
