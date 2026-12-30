# A Little World Made Just for You — Setup & Deployment Guide

This is a pure static React + TypeScript + Vite application with zero backend, database, or login required.

## 1. Where to Put Your Original Assets

Place your real media files inside these exact folders:

| Asset | Exact Folder Path | Notes |
| --- | --- | --- |
| **Hero Video** | `public/assets/hero/hero-video.mp4` | Original frames and full duration preserved. Supports MP4. |
| **Hero Poster** (optional) | `public/assets/hero/poster.jpg` | Shown briefly before the video buffers. |
| **Background Music** | `public/assets/music/background-music.mp3` | Starts with smooth fade-in after clicking *ENTER MY LOVE*. |
| **Eye Photo** | `public/assets/gift/eye.jpg` | Used inside the cinematic iris reveal. Section stays hidden if omitted. |
| **Surprise Gift Photo** (optional) | `public/assets/gift/surprise.jpg` | Fallback revealed inside the gift box; by default it uses `WhatsApp Image 2026-12-27 at 9.53.21 PM.jpeg` from the gallery. |
| **Gallery Photos** | `src/assets/gallery/*.jpg` | Auto-discovered (`jpg`, `jpeg`, `png`, `webp`). Adding or removing photos requires zero code edits! |

> Add or replace files directly in these folders. Restart the dev server if you add a new gallery photo so Vite can discover it. There are no upload controls in the website UI.

## 2. How to Edit Your Personal Messages

Open `src/config/personalization.ts` and customize:

- `girlfriendName` — her name or nickname (optional)
- `senderName` — your name (optional)
- `loveMessage` — full letter revealed with the typewriter effect inside the envelope
- `signature` — closing signature at the bottom of the letter
- `surpriseMessage` — message revealed by the 3D Gift Box
- `heartbeatNotes` — nickname-and-note pairs revealed one by one when the Heartbeat Surprise heart is tapped; each tap also advances to a gallery photo
- `photoCaptions` — array of captions matched in alphabetical filename order with `src/assets/gallery/`
- `timeline` — array of `{ date, title, description, image }` entries (hides automatically in production when empty)
- `constellationMessages` — up to 8 short notes revealed as each star in the heart constellation is clicked
- `constellationFinalMessage` — closing line once all stars connect
- The constellation uses up to 30 gallery photos to fill the heart; each star tap highlights a photo and shows its note, including after completion
- `heroVideoFit` — `"cover"` (default; fills the screen and may crop edges), `"contain"` (shows the full frame), or `"smart"`
- `heroVideoRotation` — currently `-90` to rotate the hero video 90° left; use `0` to keep its original orientation

## 3. Deploying to Vercel

1. Push this project folder to a GitHub, GitLab, or Bitbucket repository (with your real media files inside `public/assets/` and `src/assets/gallery/`).
2. Sign in to [vercel.com](https://vercel.com) and click **Add New → Project**.
3. Import your repository — Vercel automatically detects Vite using `vercel.json`.
4. Confirm:
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
5. Click **Deploy** and share the private URL!
