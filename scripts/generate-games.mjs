// Generates the static Game Night app under public/games/ from src/data/games.json.
// Run after editing the game data, app.js or style.css:  node scripts/generate-games.mjs
// Outputs: games.js, index.html, <slug>/index.html, manifest.webmanifest, sw.js (cache version is a content hash).
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const out = join(root, 'public/games');
const SITE = 'https://ourvalenversary.com';
const BRAND = 'Game Night by Our Valenversary';
const TAGLINE = 'More games. Less math. More memories.';
const THEME = '#ee4c7c';
const games = JSON.parse(readFileSync(join(root, 'src/data/games.json'), 'utf8'));

const esc = (x) => String(x).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const write = (rel, body) => { const p = join(out, rel); mkdirSync(dirname(p), { recursive: true }); writeFileSync(p, body); };

const CATEGORIES = [
  ['card', 'Card games'],
  ['dice', 'Dice games'],
  ['tile', 'Dominoes & tile games'],
  ['any', 'Any game'],
];

function head({ title, description, path, jsonld }) {
  const url = SITE + path;
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<meta name="robots" content="index,follow">
<link rel="canonical" href="${url}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Our Valenversary">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${SITE}/games/icon-512.png">
<meta name="twitter:card" content="summary">
<meta name="theme-color" content="${THEME}">
<meta name="application-name" content="Game Night">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-title" content="Game Night">
<meta name="apple-mobile-web-app-status-bar-style" content="default">
<link rel="manifest" href="/games/manifest.webmanifest">
<link rel="icon" type="image/png" sizes="32x32" href="/games/favicon-32.png">
<link rel="apple-touch-icon" href="/games/apple-touch-icon.png">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,500;0,600;1,500;1,600&family=Jost:wght@400;500;600;700&display=swap">
<link rel="stylesheet" href="/games/style.css">
<script type="application/ld+json">${JSON.stringify(jsonld)}</script>
</head>`;
}

const topbar = (current) => `<header class="gn-top wrap">
    <a class="gn-logo" href="/">Valen<em>versary</em></a>
    <nav aria-label="Main">
      ${current === 'index' ? '' : '<a href="/games/">All games</a>'}
      <a href="/" class="hide-sm">Home</a>
      <a class="pill" href="/shop">Shop gifts</a>
    </nav>
  </header>`;

const footer = `<footer class="gn-footer">
  <div class="wrap">
    <div class="brand">Game Night <span class="accent">by Our Valen<em>versary</em></span></div>
    <p>${TAGLINE} Free forever, with no ads, no accounts and no tracking. Scores are saved on this device only.</p>
    <p id="offline-status" role="status"></p>
    <nav aria-label="Footer"><a href="/games/">All scorekeepers</a><a href="/">Our Valenversary</a><a href="/shop">Shop</a></nav>
    <p><small>Independent, unofficial scoring companions. Game names are used only to describe compatibility and belong to their respective owners.</small></p>
  </div>
</footer>
<script src="/games/games.js"></script>
<script src="/games/app.js"></script>
</body>
</html>
`;

const appLd = (extra) => ({
  '@type': 'WebApplication',
  applicationCategory: 'GameApplication',
  operatingSystem: 'Any',
  browserRequirements: 'Requires JavaScript. Works offline after first visit.',
  isAccessibleForFree: true,
  offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
  publisher: { '@type': 'Organization', name: 'Our Valenversary', url: SITE },
  ...extra,
});

function defaultsLine(g) {
  const parts = [g.min === g.max ? `${g.min} ${g.min === 2 && ['spades'].includes(g.slug) ? 'teams' : 'players'}` : `${g.min}–${g.max} players or teams`];
  parts.push(g.low ? 'lowest score wins' : 'highest score wins');
  if (g.target) parts.push(`plays to ${g.target.toLocaleString('en-US')}`);
  if (g.limit) parts.push(`${g.limit} ${g.slug === 'golf' ? 'holes' : g.slug === 'yahtzee' ? 'categories' : 'rounds'}`);
  return parts.join(' · ');
}

/* ---------- games.js ---------- */
const runtime = games.map(({ name, slug, min, max, def, target, low, limit, fields }) => ({ name, slug, min, max, def, target, low, limit, fields }));
write('games.js', `/* Generated from src/data/games.json by scripts/generate-games.mjs. Do not edit by hand. */\nconst G=${JSON.stringify(runtime)};\n`);

/* ---------- index ---------- */
const tile = (g) => `<a class="gn-tile${g.slug === 'custom' ? ' feature' : ''}" href="/games/${g.slug}/"><b>${esc(g.name)}</b><small>${esc(defaultsLine(g))}</small></a>`;
const indexTitle = `${BRAND} | Free Scorekeeper App for Card, Dice & Domino Games`;
const indexDesc = `Free, ad-free scorekeepers for ${games.length - 1} card, dice and domino games plus a custom scoreboard. Works offline, saves on your device, no account needed.`;
write('index.html', `${head({
  title: indexTitle,
  description: indexDesc,
  path: '/games/',
  jsonld: { '@context': 'https://schema.org', '@graph': [
    appLd({ name: BRAND, url: SITE + '/games/', description: indexDesc }),
    { '@type': 'ItemList', name: 'Game Night scorekeepers', itemListElement: games.map((g, i) => ({ '@type': 'ListItem', position: i + 1, url: `${SITE}/games/${g.slug}/`, name: `${g.name} scorekeeper` })) },
  ] },
})}
<body>
<div class="gn-hero">
  ${topbar('index')}
  <div class="gn-hero-inner wrap">
    <p class="eyebrow">Free · Ad-free · Works offline</p>
    <h1>Game Night <span class="accent">by Our Valenversary</span></h1>
    <p class="tagline">${TAGLINE}</p>
    <p class="lede">Simple scorekeepers for ${games.length - 1} favorite card, dice and domino games, plus a custom scoreboard for everything else. No sign-up, no ads, just play.</p>
    <div class="gn-actions">
      <a class="gn-btn white" href="#choose">Choose a game</a>
      <button type="button" class="gn-btn ghost" data-install>Install the free app</button>
    </div>
    <p id="install-help" class="gn-help" role="status" hidden></p>
  </div>
</div>
<main class="wrap">
  <section class="gn-card gn-play gn-features" aria-label="Why Game Night">
    <div><b>Always free</b><p>No subscriptions, no ads and no in-app purchases. Ever.</p></div>
    <div><b>Works offline</b><p>Open it once and it keeps working at the cabin, on the plane or wherever the Wi-Fi isn't.</p></div>
    <div><b>Saved on your device</b><p>Scores are kept in this browser, so you can pick up where you left off. No account needed.</p></div>
    <div><b>Less math</b><p>Bonuses, bags, moon shots and wild cards are tallied for you.</p></div>
  </section>
  <div id="choose">
  ${CATEGORIES.map(([cat, label]) => {
    const list = games.filter((g) => g.category === cat);
    return list.length ? `<section class="gn-section"><h2>${label}</h2><div class="gn-grid">${list.map(tile).join('')}</div></section>` : '';
  }).join('\n  ')}
  </div>
  <section class="gn-card gn-about" id="install">
    <h2>Install Game Night on your phone</h2>
    <ul>
      <li><b>Android (Chrome):</b> tap <i>Install the free app</i> above, or open the ⋮ menu and choose <i>Install app</i> or <i>Add to Home screen</i>.</li>
      <li><b>iPhone and iPad (Safari):</b> tap the Share button, then <i>Add to Home Screen</i>.</li>
      <li>Open the app once while online. After that, every scorekeeper works with no connection.</li>
    </ul>
    <p>Scores are saved in your browser on this device. Clearing your browser data removes them.</p>
  </section>
</main>
${footer}`);

/* ---------- game pages ---------- */
for (const g of games) {
  const isCustom = g.slug === 'custom';
  const title = isCustom ? `Free Custom Scoreboard for Any Game | ${BRAND}` : `Free ${g.name} Scorekeeper App | ${BRAND}`;
  const description = isCustom
    ? 'Free custom scoreboard for any game. Track rounds, set a target or round limit, and save scores offline on your device. No ads or account.'
    : `Free ${g.name} score sheet and scorekeeper. Track every round, total scores automatically and play offline. No ads or account. ${defaultsLine(g)}.`.slice(0, 300);
  const heading = isCustom ? 'Custom <span class="accent">scoreboard</span>' : `${esc(g.name)} <span class="accent">scorekeeper</span>`;
  const others = games.filter((x) => x.slug !== g.slug);
  write(`${g.slug}/index.html`, `${head({
    title,
    description,
    path: `/games/${g.slug}/`,
    jsonld: { '@context': 'https://schema.org', '@graph': [
      appLd({ name: isCustom ? 'Custom Scoreboard' : `${g.name} Scorekeeper`, url: `${SITE}/games/${g.slug}/`, description, isPartOf: { '@type': 'WebApplication', name: BRAND, url: SITE + '/games/' } }),
      { '@type': 'BreadcrumbList', itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Our Valenversary', item: SITE + '/' },
        { '@type': 'ListItem', position: 2, name: 'Game Night', item: SITE + '/games/' },
        { '@type': 'ListItem', position: 3, name: isCustom ? 'Custom Scoreboard' : `${g.name} Scorekeeper`, item: `${SITE}/games/${g.slug}/` },
      ] },
    ] },
  })}
<body data-game="${g.slug}">
<div class="gn-hero">
  ${topbar('game')}
  <div class="gn-hero-inner wrap">
    <p class="gn-crumbs"><a href="/games/">Game Night</a> / ${esc(g.name)}</p>
    <h1>${heading}</h1>
    <p class="lede">${esc(g.intro)}</p>
    <p class="gn-actions"><button type="button" class="gn-btn ghost" data-install>Install Game Night</button></p>
    <p id="install-help" class="gn-help" role="status" hidden></p>
  </div>
</div>
<main class="wrap">
  <div id="app"><section class="gn-card gn-play"><noscript>This scorekeeper needs JavaScript turned on.</noscript><p class="gn-muted">Loading scorekeeper…</p></section></div>
  <section class="gn-card gn-about">
    <h2>How scoring works</h2>
    <ul>${g.how.map((h) => `<li>${esc(h)}</li>`).join('')}</ul>
    <p>Defaults: ${esc(defaultsLine(g))}. Every default can be changed under Game setup to match your house rules.</p>
    <h3>More free scorekeepers</h3>
    <nav class="gn-more" aria-label="Other games">${others.map((x) => `<a href="/games/${x.slug}/">${esc(x.name)}</a>`).join('')}</nav>
  </section>
</main>
${footer}`);
}

/* ---------- manifest ---------- */
write('manifest.webmanifest', JSON.stringify({
  id: '/games/',
  name: BRAND,
  short_name: 'Game Night',
  description: `${TAGLINE} Free, ad-free scorekeepers that work offline.`,
  start_url: '/games/',
  scope: '/games/',
  display: 'standalone',
  orientation: 'any',
  background_color: '#ffffff',
  theme_color: THEME,
  categories: ['games', 'entertainment', 'utilities'],
  icons: [
    { src: '/games/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
    { src: '/games/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
    { src: '/games/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'maskable' },
    { src: '/games/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
  ],
  shortcuts: ['yahtzee', 'hearts', 'phase10', 'custom'].map((s) => {
    const g = games.find((x) => x.slug === s);
    return { name: g.name, url: `/games/${s}/`, icons: [{ src: '/games/icon-192.png', sizes: '192x192' }] };
  }),
}, null, 2) + '\n');

/* ---------- service worker ---------- */
const assets = ['/games/', ...games.map((g) => `/games/${g.slug}/`), '/games/style.css', '/games/games.js', '/games/app.js', '/games/manifest.webmanifest',
  '/games/icon-192.png', '/games/icon-512.png', '/games/apple-touch-icon.png', '/games/favicon-32.png'];
const hash = createHash('sha256');
for (const a of assets) {
  const rel = a.replace(/^\/games\//, '') || 'index.html';
  hash.update(readFileSync(join(out, rel.endsWith('/') ? rel + 'index.html' : rel)));
}
const version = hash.digest('hex').slice(0, 10);
write('sw.js', `/* Generated by scripts/generate-games.mjs. Do not edit by hand. */
'use strict';
const VERSION = 'valenversary-games-${version}';
const FONTS = 'valenversary-games-fonts';
const ASSETS = ${JSON.stringify(assets, null, 2)};

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(VERSION).then((c) => c.addAll(ASSETS.map((u) => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys()
    .then((keys) => Promise.all(keys.filter((k) => k.startsWith('valenversary-games-') && k !== VERSION && k !== FONTS).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});

// Network first (with a short timeout) so updates arrive quickly; cached copy when offline.
async function networkFirst(req) {
  const cache = await caches.open(VERSION);
  const isNav = req.mode === 'navigate';
  try {
    const res = await Promise.race([
      fetch(req),
      new Promise((_, reject) => setTimeout(() => reject(new Error('timeout')), 4000)),
    ]);
    if (res && res.ok && res.type === 'basic') cache.put(req, res.clone());
    return res;
  } catch (err) {
    const hit = await cache.match(req, { ignoreSearch: isNav });
    if (hit) return hit;
    if (isNav) {
      const path = new URL(req.url).pathname;
      const withSlash = path.endsWith('/') ? path : path + '/';
      return (await cache.match(withSlash)) || (await cache.match('/games/'));
    }
    return Response.error();
  }
}

// Brand fonts: cache first, so the app keeps its look offline.
async function cacheFirst(req) {
  const cache = await caches.open(FONTS);
  const hit = await cache.match(req);
  if (hit) return hit;
  try {
    const res = await fetch(req);
    if (res && (res.ok || res.type === 'opaque')) cache.put(req, res.clone());
    return res;
  } catch (err) {
    return Response.error();
  }
}

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com') return e.respondWith(cacheFirst(req));
  if (!req.url.startsWith(self.registration.scope)) return;
  e.respondWith(networkFirst(req));
});
`);

console.log(`Generated ${games.length} game pages, index, manifest and sw.js (${version}).`);
