# CLIENTORA — Smart Client & Business Manager

> **Manage Clients. Grow Business.**

CLIENTORA is a compact, polished, browser-local CRM web application built with Next.js, TypeScript, Tailwind CSS, React, and Lucide icons. It runs entirely in the browser using `localStorage`—no database, external APIs, cloud credentials, or user accounts required.

---

## Pages Included

| Route | Purpose |
| --- | --- |
| `/` | Executive SaaS landing page with navigation, original CRM illustration, features, how it works, CTA, FAQ, and footer |
| `/dashboard` | Live KPI metrics (total/active clients, total/new leads, completed projects, upcoming/overdue follow-ups), pipeline breakdown, quick follow-up checklist, and recent activity feed |
| `/clients` | Full CRUD client directory with view details modal, linked follow-ups, search, status/origin filters, validation, and confirmation dialogs |
| `/leads` | Lead pipeline tracker (`New`, `Contacted`, `Interested`, `Converted`, `Lost`), inline status updates, deal value summaries, and lossless 1-click lead-to-client conversion |
| `/follow-ups` | Due-date schedule with `All`, `Overdue`, `Upcoming`, and `Completed` views, priority tags, client/lead links, and one-click completion toggle |
| `/settings` | Business and profile display names, Light/Dark mode toggle, local storage overview, JSON backup export/import with schema validation, and Reset Demo Data |

---

## Brand & Original Local Assets

All branding graphics and illustrations are original local SVGs stored inside the repository:

- `public/brand/clientora-icon.svg` — Square application icon (navy & emerald minimalist C symbol)
- `public/brand/clientora-logo-horizontal.svg` — Horizontal logo (light backgrounds)
- `public/brand/clientora-logo-horizontal-dark.svg` — Horizontal logo (dark backgrounds)
- `public/favicon.svg` & `src/app/icon.svg` — Browser favicon
- `public/illustrations/hero-crm.svg` — Landing page hero CRM workspace illustration
- `public/illustrations/dashboard-accent.svg` — Dashboard welcome banner accent motif
- `public/illustrations/cta-pattern.svg` — Landing page CTA banner orbital curve graphic
- `public/illustrations/empty-state.svg` — Empty search/list state graphic

---

## Local Persistence & Privacy Notes

- All records (`clients`, `leads`, `followUps`, `activities`, and `settings`) are stored under the `clientora_crm_v1` key in your browser's `localStorage`.
- Data persists across page refreshes and browser restarts **inside the same browser and device**, but is **not cloud-synchronized**.
- Use **Settings → Export Records as JSON** to download a portable backup (`clientora-backup-YYYY-MM-DD.json`), and **Import JSON Backup** to restore on another browser or device.
- CLIENTORA tracks follow-up dates and priorities inside the interface only—it does **not** send real email, SMS, or phone notifications.
- Realistic pre-loaded records are clearly marked with a `Sample` badge and can be edited, deleted, or restored anytime via **Settings → Reset Demo Data**.

---

## Local Setup

### Prerequisites

- Node.js 20+ (tested on Node.js 22)
- npm 10+

### Install & Run

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Quality Checks & Production Build

```bash
npx tsc --noEmit
npm run lint
npm run build
npm run start
```

---

## Deploying with GitHub

### 1. Push to a GitHub Repository

```bash
git init
git add .
git commit -m "Initial commit: CLIENTORA CRM"
git branch -M main
git remote add origin https://github.com/<your-username>/<your-repo>.git
git push -u origin main
```

### 2. Deploy on Vercel (Recommended for Next.js)

1. Sign in to [Vercel](https://vercel.com) and click **Add New → Project**.
2. Import your GitHub repository.
3. Vercel automatically detects Next.js with default build settings:
   - **Install Command:** `npm install`
   - **Build Command:** `npm run build`
   - **Output Directory:** `.next` (default)
4. No environment variables are required.
5. Click **Deploy**.

### Alternative Static-Friendly Build

Because CLIENTORA uses client-side `localStorage` with zero server API routes, you can also deploy to any Node.js host or enable static export by adding `output: "export"` to `next.config.ts` (note: remove `cacheComponents: true` if switching to static export).

---

## Tech Stack

- **Framework:** Next.js 16 (App Router)
- **Language:** TypeScript 5
- **Styling:** Tailwind CSS 4
- **UI Library:** React 19
- **Icons:** Lucide React
- **Fonts:** Plus Jakarta Sans & Inter (via `next/font/google`)
- **Persistence:** Browser `localStorage` + JSON Export/Import
