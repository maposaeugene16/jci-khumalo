# JCI Khumalo Local Software Platform

Local chapter web portal, member hub, and back office operations platform for **JCI Khumalo (Bulawayo, Zimbabwe)**, built with **SvelteKit**, **Tailwind CSS v4**, **TypeScript**, and **SQLite (`node:sqlite`)** following **JCI Brand Guidelines v1.4 (18 Dec 2025)** and modeled on `jcicityzimbabwe.org` (with **Golf 2027** removed).

## Brand & Design Compliance
- **Palette (JCI Brand Guidelines v1.4)**: JCI Blue (`#0097D7`), JCI Black (`#130F2D`), JCI White (`#FFFFFF`), JCI Navy (`#1F4789`), JCI Teal (`#57BCBC`), JCI Yellow (`#EFC40F` sparing accent), plus official 25% ice/surface tints (`#E5F5FB`, `#F2FAFD`).
- **Typography**: `Plus Jakarta Sans` (primary) and `Arvo` (editorial quotes & JCI Creed).
- **Logo & Ripple**: Official JCI Khumalo local organization SVG lockup (`src/lib/components/JciLogo.svelte`) and geometric quarter-arc ripple motif (`src/lib/components/JciRipple.svelte`).

## Quick Start (Local Development & Production)
```bash
npm install
npm run dev      # Starts SvelteKit dev server (http://localhost:5173)
```

For production build, verification, and tests:
```bash
npm run check    # svelte-kit sync + svelte-check
npm run build    # Builds SvelteKit + @sveltejs/adapter-node into ./build
npm test         # Runs API, DB, auth, RBAC, and Golf-removal checks
npm start        # Runs production server (http://localhost:3000)
```

## Seeded Local Accounts
- **Board President (Admin Back Office)**: `president@jcikhumalo.org.zw` / `KhumaloAdmin2026!`
- **Active Member (Member Hub)**: `member@jcikhumalo.org.zw` / `KhumaloMember2026!`
