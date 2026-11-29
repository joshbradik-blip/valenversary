# Valenversary

Storefront for ourvalenversary.com: Astro (server-rendered) on Netlify, Printful for products and fulfilment, Stripe Checkout for payments.

## How it works

- `/shop`, `/product/:id`: products are read live from the Printful API (cached for 5 minutes at the CDN).
- `/cart`: cart lives in the browser. The customer enters country, state and ZIP; `/api/shipping` returns live Printful shipping rates. At checkout the browser sends only variant ids, quantities, destination and the chosen rate id to `/api/checkout`, which re-prices every line and re-quotes shipping from Printful before creating a Stripe Checkout session.
- `/api/webhook`: on `checkout.session.completed` it creates the matching Printful order. Orders are drafts unless `PRINTFUL_AUTO_CONFIRM=true`.
- Moments (home page): customers upload a photo with their names, an optional caption and an optional private email. The browser re-encodes it to a JPEG of at most 2000px, which also strips location data. `/api/moments` saves the file to Firebase Storage (`moments/<id>.jpg`) and a Firestore doc in `moments` with `approved: false`. To publish a photo, set `approved` to `true` on its doc in the Firebase console; the home page gallery shows the newest 8 approved photos, served through `/api/moments/<id>`, so pending photos are never reachable. Without the `FIREBASE_*` variables the upload button reads "coming soon". When `RESEND_API_KEY` is set, each upload also emails `MOMENTS_NOTIFY_EMAIL` (default josh@bradikenterprises.com) with the photo attached and a link to the Firestore record; a failed email is logged and never fails the upload.

## Setup

```sh
npm install
cp .env.example .env   # fill in the values
npm run dev
```

On Netlify, set the same variables under Site configuration → Environment variables.
In Stripe, add a webhook endpoint `https://ourvalenversary.com/api/webhook` for `checkout.session.completed` and put its signing secret in `STRIPE_WEBHOOK_SECRET`.

Test locally with `stripe listen --forward-to localhost:4321/api/webhook`.

## Game Night (`/games/`)

Game Night by Our Valenversary is a free, ad-free, offline scorekeeper app made of static files in `public/games/`. Netlify serves them directly, ahead of the Astro server. It has no backend and no accounts. Scores are stored in the browser's localStorage, using one key per game.

- `src/data/games.json` is the source of truth for every game: player limits, defaults, score fields and weights, and the page copy. The sitemap reads it, as does the home page.
- `src/data/game-pages.mjs` holds the public landing-page copy for each game (title, meta description, H1, about text, FAQs, related games) and the printable score sheet layout and scoring reference.
- `scripts/generate-scorecards.mjs` builds the US Letter PDF score sheets in `public/games/scorecards/<slug>-score-sheet.pdf` (pdf-lib + uqr for the QR code, dev dependencies only). `npm run games` runs it first.
- **Analytics.** `app.js` has a `track()` helper that sends `game_opened`, `game_started`, `game_completed`, `install_button_clicked`, `app_installed`, `scorecard_downloaded`, `shop_link_clicked` and `results_shared` only if a GA4 `gtag` is already on the page; otherwise it does nothing. Events carry a `game_id` and never include names, scores or saved games. The site does not load GA4 today.
- Common alternate game URLs (for example `/games/phase-10/`) 301 to the canonical page; see `netlify.toml`.
- `public/games/app.js` and `public/games/style.css` hold the scorekeeper logic and the brand styling. They are edited by hand.
- Run `npm run games` after changing any of the above. It regenerates `games.js`, the index, the 22 game pages, `manifest.webmanifest` and `sw.js`. The service worker cache version is a content hash, so returning visitors pick up updates automatically. Do not edit generated files by hand.
- The manifest and service worker are scoped to `/games/`, so the PWA never intercepts the store.
- **Website vs installed app.** `/games/` and the game pages are the public, indexed website. When Game Night runs as an installed app (`display-mode: standalone`, or `navigator.standalone` on iOS), a tiny inline script adds `html.gn-app` before first paint. On game pages that hides the hero, website nav, footer and install buttons and shows a compact app bar with a back button to the dashboard. Installed launches of `/games/` (older installs) are sent to the dashboard.
- **App dashboard (`/games/app/`).** The manifest `start_url` points here; the manifest `id` stays `/games/` so existing installs are not duplicated. It has resume, recently played, favorites, search, category filters and a settings sheet (with the Shop gifts link). It is `noindex` (meta tag and `X-Robots-Tag`) and is not in the sitemap. Logic lives in `public/games/dashboard.js` (hand-edited).
- **Storage.** Score keys (`ov-game-night-v1:<slug>`) are unchanged. Favorites, recently played and a small per-game summary for the resume card live in a separate key, `ov-game-night-app-v1`.
- `/sitemap.xml` lists the home page, the shop, live Printful products and every Game Night page. `/robots.txt` points to it.
