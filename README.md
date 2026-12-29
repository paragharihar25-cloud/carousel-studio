# Carousel Studio — Personal AI Carousel Builder (PWA)

All-in-one, watermark-free, client-side Progressive Web App for creating, styling, previewing, and exporting carousels for **LinkedIn**, **Instagram**, **TikTok**, **X (Twitter)**, and **Threads**.

Zero login walls, zero pricing pages, zero watermarks, and 100% browser-side persistence.

## Features
- **Multi-Source Create / Import Hub:** Idea/Topic, Notes/Draft, Outline, Article/URL (with CORS paste fallback), YouTube URL + transcript, client-side PDF text extraction (`pdfjs-dist`), and Markdown/JSON import.
- **BYOK Gemini AI + Instant Demo Mode:** Bring your own free Google Gemini API key (saved strictly in `localStorage`), or test every feature immediately in Demo Mode.
- **Live Visual Slide Studio:** 3-column desktop editor + mobile sticky bottom navigation (`Create`, `Canvas`, `Theme`, `Preview`, `Tools`), direct click-to-edit text, Undo/Redo, Drag-to-Reorder, overflow detection with AI auto-shorten.
- **32 Slide Layouts & 22+ Global Themes:** Plus unlimited custom themes, unlimited Brand Kits, and **19 built-in AI Ghostwriter personas** + Custom Ghostwriter Trainer.
- **Platform Sizing, Safe Zones & Preview:** Dynamic reflow across LinkedIn, IG, TikTok, X, and Threads with safe-zone overlays (excluded from exports), live feed preview with `…more` truncation, and Ready-to-Post checker.
- **Watermark-Free 2160px Exports:** Multi-page PDF, all PNGs (ZIP), single-slide PNG, and formatted caption copy.
- **6 Built-in Free Utilities:** Unicode Formatter, Standalone Post Generator, Instagram 3-Column Feed Grid Planner, Scan to PDF Studio (camera capture, filters, rotation, Gemini Vision OCR, Send to Carousel Creator), PDF Compressor/Converter, and Social Safe-Zone Checker.
- **IndexedDB + 1-Click JSON Backup:** Export/import all projects, Brand Kits, writers, themes, and feed grids between laptop and phone.

## Run Locally
```bash
npm install
npm run dev
```

## Production Build
```bash
npm run build
npm run preview
```

## Deploy to a Live HTTPS URL (for Mobile PWA Install)
- **Vercel / Netlify / Cloudflare Pages:** Connect this repo and use:
  - Build command: `npm run build`
  - Output directory: `dist`
- Open the deployed `https://` URL on Android Chrome or iOS Safari and tap **Add to Home Screen**.
- *(For GitHub Pages on a `/repo-name/` subpath, set `base: '/carousel-studio/'` in `vite.config.ts` and `start_url`/`scope` in the PWA manifest accordingly.)*
