# Device Diagnostics — Browser & System Fingerprint Inspector

A client-side web tool that extracts and displays metadata from your browser and device environment. Built with Next.js (static export) and designed to educate about **browser fingerprinting** — what signals your browser exposes, why they matter, and how to protect your privacy.

Click any data card to see a plain-English description of the signal and a concrete privacy tip.

---

## Features

**System** — OS, browser, platform, mobile/desktop detection  
**Hardware** — CPU cores, RAM, GPU model (WebGL), GPU capabilities, battery status  
**Display** — Screen resolution, orientation, color depth, gamut, touch/pointer support, dark mode, motion preferences  
**Network** — Connection type, WebRTC availability, **public IP**, ISP, approximate location, timezone  
**Language & Privacy** — Primary language, accepted languages, cookies, Do Not Track, WebDriver status  
**API Availability** — 10+ feature flags (WebGL2, WebGPU, Bluetooth, USB, Serial, and more)  
**Fingerprint** — Canvas fingerprint hash, combined device hash, uniqueness score  

All data is collected **entirely client-side**. Nothing is sent to any server except the public IP lookup (ipinfo.io).

---

## Why this exists

Browser fingerprinting is how tracking scripts identify your device without cookies. By combining dozens of browser signals — screen resolution, installed fonts, GPU model, canvas rendering quirks, timezone, language preferences — they can construct a unique identifier that persists across incognito sessions, cookie clearing, and VPNs.

This tool demystifies that process. Every card shows you exactly what a fingerprinting script would see, and the popover explains how to mitigate each signal.

---

## Tech Stack

- **[Next.js 16](https://nextjs.org/)** (App Router) — static HTML export
- **[TypeScript](https://www.typescriptlang.org/)** — strict mode
- **[Tailwind CSS v4](https://tailwindcss.com/)** — utility-first styling
- **[pnpm](https://pnpm.io/)** — fast, disk-efficient package manager
- **[Lucide React](https://lucide.dev/)** — icons
- **[JetBrains Mono](https://fonts.google.com/specimen/JetBrains+Mono)** — monospace font via `next/font/google`

### Data sources

Browser signals are collected via standard Web APIs:

- `navigator.userAgent` / `navigator.userAgentData` — browser & OS
- `navigator.hardwareConcurrency` — CPU cores
- `navigator.deviceMemory` — RAM (Chrome only)
- `WebGLRenderingContext` + `WEBGL_debug_renderer_info` — GPU
- `navigator.connection` — network type & speed (Chromium only)
- `navigator.getBattery()` — battery level (Chrome only)
- `window.matchMedia()` — dark mode, motion, pointer, color gamut
- `Intl.DateTimeFormat` — timezone
- `screen` object — resolution, color depth, orientation
- `<canvas>` rendering — canvas fingerprint
- `RTCPeerConnection` — WebRTC detection
- [`ipinfo.io`](https://ipinfo.io/) JSON API — public IP, ISP, location (async, fetched client-side)

---

## Getting Started

### Prerequisites

- Node.js 18+
- pnpm (recommended) or npm

### Install & run

```bash
pnpm install
pnpm dev        # development server at http://localhost:3000
```

### Build (static export)

```bash
pnpm build      # outputs static files to out/
```

The `out/` directory is a fully self-contained static site. Serve it with any static file server or deploy to Netlify, Vercel (static), Cloudflare Pages, GitHub Pages, etc.

---

## Project Structure

```
src/
├── app/
│   ├── layout.tsx              # Root layout (JetBrains Mono font, metadata)
│   ├── page.tsx                # Server component — renders Dashboard
│   └── globals.css             # Base styles + Tailwind v4 setup
├── components/
│   ├── DetectiveDashboard.tsx   # Main grid layout, wires everything together
│   ├── DataCard.tsx            # Clickable card with info popover
│   ├── ThreatMeter.tsx         # Uniqueness score meter with popover
│   └── ErrorBoundary.tsx       # Catches and displays browser API errors
├── hooks/
│   └── useBrowserDetective.ts  # Core hook — all browser API queries
└── lib/
    ├── types.ts                # TypeScript interfaces
    ├── utils.ts                # Detection helpers, leak score algorithm
    └── info.ts                 # Descriptions + privacy tips for every data point
```

---

## Privacy

- **All data collection happens in your browser.** No data is transmitted to any server except:
  - JetBrains Mono font — downloaded at build time via `next/font/google`
  - `ipinfo.io/json` — your public IP, fetched once on page load (see [ipinfo.io privacy policy](https://ipinfo.io/privacy))
- The app has **no backend, no database, no analytics, and no cookies**.
- You can run it fully offline after the initial page load (the IP lookup will fail gracefully, but everything else works).

---

## Deployment

Since this is a static export, any static host works:

```bash
pnpm build
# deploy out/ to your host of choice
```

**Vercel** — framework preset: Next.js, output directory: `out`  
**Netlify** — publish directory: `out`  
**GitHub Pages** — push `out/` to `gh-pages` branch or use a GitHub Action

---

## License

MIT
