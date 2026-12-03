# Rap Vault

A dark, local-first lyric library for importing, organising, searching, previewing and exporting your writing.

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

## Current capabilities

- Local browser library with no account or server
- Create, edit, preview, search and favourite lyrics
- Collections and tags
- Import TXT, Markdown, JSON, HTML, CSV and ZIP archives containing those formats
- Duplicate detection based on title + normalized lyric content
- Export complete ZIP (individual TXT files, Markdown archive and JSON backup)
- Export standalone JSON and Markdown
- Responsive dark studio UI

## RapPad import notes

Rap Vault does **not** log in to RapPad, scrape pages, or bypass access controls. First use any official RapPad export or account-data export available to you, then import the downloaded files here. The importer accepts common text/archive formats. RapPad-specific formats may need a sample export to map their fields correctly.

## Privacy and storage

Lyrics remain in browser `localStorage`; there is no analytics, backend, or upload. This is intentionally simple for the first release. Export a backup before clearing browser data or moving to another browser/device. Browser storage is not a substitute for a separate backup.

## Deployment

This is a Vite static app and can be deployed to Cloudflare Pages:
- Build command: `npm run build`
- Output directory: `dist`
