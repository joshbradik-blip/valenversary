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
const { default: PAGES } = await import('../src/data/game-pages.mjs');
for (const g of games) if (!PAGES[g.slug]) throw new Error('Missing landing page copy for ' + g.slug);
const OG_IMAGE = { url: SITE + '/games/og-game-night.png', width: 1200, height: 630, alt: 'Game Night by Our Valenversary: free scorekeepers for card, dice and domino games' };
const FONTS_CSS = 'https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,500;0,600;1,500;1,600&family=Jost:wght@400;500;600;700&display=optional';
const sheetUrl = (slug) => `/games/scorecards/${slug}-score-sheet.pdf`;
const displayName = (g) => (g.slug === 'custom' ? 'Custom Scoreboard' : g.slug === 'golf' ? 'Golf (card game)' : g.name);

const esc = (x) => String(x).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const write = (rel, body) => { const p = join(out, rel); mkdirSync(dirname(p), { recursive: true }); writeFileSync(p, body); };

/* ---------- icons (24px line glyphs, currentColor; .bg fills use the tile colour) ---------- */
const svg = (inner, cls = 'gi') => `<svg class="${cls}" viewBox="0 0 24 24" aria-hidden="true" focusable="false">${inner}</svg>`;
const pip = (x, y, r = 1.15) => `<circle cx="${x}" cy="${y}" r="${r}" class="dot"/>`;
const card = (x, y, w = 11, h = 15, rot = 0) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="2.2" class="bg"${rot ? ` transform="rotate(${rot} ${x + w / 2} ${y + h / 2})"` : ''}/>`;
const domino = (x, y, w, h) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="2" class="bg"/>` + (w > h ? `<path d="M${x + w / 2} ${y + 1.5}v${h - 3}"/>` : `<path d="M${x + 1.5} ${y + h / 2}h${w - 3}"/>`);
const ICONS = {
  flip7: card(6.5, 3.5, 11, 17) + '<path d="M9.6 8.2h4.8l-3 8"/>',
  yahtzee: '<rect x="9" y="3.2" width="11" height="11" rx="2.4" class="bg" transform="rotate(14 14.5 8.7)"/>' + pip(12.3, 6.3) + pip(16.6, 11.1) + '<rect x="3.5" y="9.5" width="11" height="11" rx="2.4" class="bg"/>' + pip(6.6, 12.6) + pip(9, 15) + pip(11.4, 17.4),
  pinochle: card(3.5, 5, 10.5, 14.5, -14) + card(10, 4.5, 10.5, 14.5, 10) + '<path d="M15.3 9.2l-1.6 3.4h3.2l-1.6 3.4"/>',
  'gin-rummy': card(3, 6, 9.5, 13.5) + card(7.3, 5, 9.5, 13.5) + card(11.5, 4, 9.5, 13.5) + '<path d="M14.5 8h3.5M14.5 11h2"/>',
  hearts: '<path class="fill" d="M12 20.2s-7.6-4.6-7.6-10.4A4.2 4.2 0 0 1 12 7.2a4.2 4.2 0 0 1 7.6 2.6c0 5.8-7.6 10.4-7.6 10.4z"/>',
  spades: '<path class="fill" d="M12 3.2s-7.4 5.6-7.4 10.2a3.6 3.6 0 0 0 6.2 2.5L10 20.6h4l-.8-4.7a3.6 3.6 0 0 0 6.2-2.5C19.4 8.8 12 3.2 12 3.2z"/>',
  phase10: card(4, 4, 16, 16) + '<path d="M8.6 9.4l1.6-1.2v7.8"/><rect x="12.4" y="8.2" width="3.6" height="7.8" rx="1.8"/>',
  'five-crowns': '<path class="bg" d="M4.2 17.5L3 8.2l4.8 3.6L12 5l4.2 6.8L21 8.2l-1.2 9.3z"/><path d="M4.5 20.5h15"/>' + pip(12, 13.5, 1.3),
  canasta: card(5, 7, 11, 13.5) + card(6.5, 5.2, 11, 13.5) + card(8, 3.4, 11, 13.5) + '<path d="M13.5 7.5l1 2 2 .3-1.5 1.4.4 2-1.9-1-1.9 1 .4-2-1.5-1.4 2-.3z"/>',
  'hand-and-foot': card(3, 5, 8.5, 12) + card(4.2, 7, 8.5, 12) + card(12, 5, 8.5, 12) + card(13.2, 7, 8.5, 12),
  cribbage: '<rect x="2.5" y="7" width="19" height="10" rx="5" class="bg"/>' + [6, 9, 12, 15, 18].map((x) => pip(x, 10.3, .9) + pip(x, 13.7, .9)).join('') + '<path d="M15 13.7V4.5"/><circle cx="15" cy="4" r="1.4" class="dot"/>',
  uno: card(5.5, 3, 13, 18, 8) + '<ellipse cx="12" cy="12" rx="3.6" ry="6.2" transform="rotate(38 12 12)"/>',
  golf: '<path d="M8 20.5V3.5l9.5 3.8L8 11.2"/><ellipse cx="9" cy="20.5" rx="5.5" ry="1.4"/>' + pip(16.5, 18.6, 1.4),
  'oh-hell': '<circle cx="12" cy="12" r="8.5" class="bg"/><circle cx="12" cy="12" r="5"/>' + pip(12, 12, 1.7),
  farkle: '<rect x="4" y="4" width="16" height="16" rx="3.4" class="bg"/>' + pip(8.3, 8.3, 1.4) + pip(15.7, 8.3, 1.4) + pip(12, 12, 1.4) + pip(8.3, 15.7, 1.4) + pip(15.7, 15.7, 1.4),
  bunco: '<rect x="2.5" y="10.5" width="9" height="9" rx="2" class="bg"/><rect x="12.5" y="10.5" width="9" height="9" rx="2" class="bg"/><rect x="7.5" y="2.5" width="9" height="9" rx="2" class="bg"/>' + pip(12, 7) + pip(5, 13) + pip(9, 17) + pip(15, 13) + pip(19, 17) + pip(17, 15),
  'mexican-train': '<path class="bg" d="M3 16V8.5h7.5V6h5.5v10z"/><path d="M16 9.5h3.5l1.5 3.5V16H16"/><path d="M5.5 11h2.5"/><circle cx="6.5" cy="18" r="1.8" class="bg"/><circle cx="13" cy="18" r="1.8" class="bg"/><circle cx="18.5" cy="18" r="1.8" class="bg"/><path d="M7.5 6V3.5"/>',
  'all-fives': domino(7, 2.5, 10, 19) + pip(9.6, 5.1) + pip(14.4, 5.1) + pip(12, 7.25) + pip(9.6, 9.4) + pip(14.4, 9.4) + pip(12, 16.5, 1.4),
  'block-dominoes': domino(2.5, 4, 19, 8.5) + pip(6.2, 8.25) + pip(9.2, 6.6) + pip(16.5, 6.6) + pip(16.5, 9.9) + domino(7.5, 13.5, 14, 6.5) + pip(11, 16.75) + pip(18, 16.75),
  'draw-dominoes': domino(3, 8, 8, 13) + pip(7, 11.2) + pip(5.4, 17.5) + pip(8.6, 17.5) + domino(13, 3, 8, 13) + pip(15.2, 5.4) + pip(18.8, 7.6) + pip(17, 12.4),
  rummikub: '<rect x="2.5" y="4" width="6" height="9" rx="1.4" class="bg"/><rect x="9" y="4" width="6" height="9" rx="1.4" class="bg"/><rect x="15.5" y="4" width="6" height="9" rx="1.4" class="bg"/><path d="M5.5 7v3.5M11.2 7h1.6l-1.6 3.5h1.8M17.8 7h1.6l-1 1.6c1 0 1.2 1.9-.6 1.9"/><path class="bg" d="M2 15h20l-1.5 5h-17z"/>',
  custom: '<rect x="4.5" y="4" width="15" height="17" rx="2.4" class="bg"/><path d="M9 2.8h6v2.6H9zM8 10h8M8 13.5h8M8 17h4.5"/>',
};
const ICON_BACK = svg('<path d="M15 5l-7 7 7 7"/>', 'ui');
const ICON_STAR = svg('<path d="M12 3.6l2.6 5.3 5.8.8-4.2 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8-4.2-4.1 5.8-.8z"/>', 'ui');
const ICON_GEAR = svg('<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>', 'ui');
const ICON_SEARCH = svg('<circle cx="11" cy="11" r="6.5"/><path d="M20 20l-4.3-4.3"/>', 'ui');
for (const g of games) if (!ICONS[g.slug]) throw new Error('Missing icon for ' + g.slug);

const CATEGORIES = [
  ['card', 'Card games'],
  ['dice', 'Dice games'],
  ['tile', 'Dominoes & tile games'],
  ['any', 'Any game'],
];

// Runs before first paint on every page. Marks installed (standalone) launches with
// html.gn-app so the app shell CSS applies, and sends installed launches of the
// marketing index (older installs still start at /games/) to the app dashboard.
const APP_MODE = `(function(){try{var d=document.documentElement,m=function(q){return window.matchMedia&&matchMedia(q).matches},a=m('(display-mode: standalone)')||m('(display-mode: fullscreen)')||window.navigator.standalone===true;if(!a)return;d.classList.add('gn-app');if(d.getAttribute('data-page')==='index'){d.style.visibility='hidden';location.replace('/games/app/'+location.search)}}catch(e){}})();`;

function head({ title, description, path, jsonld, robots = 'index,follow,max-image-preview:large', canonical = true, page = '' }) {
  const url = SITE + path;
  return `<!doctype html>
<html lang="en"${page ? ` data-page="${page}"` : ''}>
<head>
<meta charset="utf-8">
<script>${APP_MODE}</script>
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<meta name="robots" content="${robots}">
${canonical ? `<link rel="canonical" href="${url}">\n` : ''}<meta property="og:type" content="website">
<meta property="og:site_name" content="Our Valenversary">
<meta property="og:locale" content="en_US">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${OG_IMAGE.url}">
<meta property="og:image:width" content="${OG_IMAGE.width}">
<meta property="og:image:height" content="${OG_IMAGE.height}">
<meta property="og:image:alt" content="${esc(OG_IMAGE.alt)}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(title)}">
<meta name="twitter:description" content="${esc(description)}">
<meta name="twitter:image" content="${OG_IMAGE.url}">
<meta name="theme-color" content="${THEME}">
<meta name="application-name" content="Game Night">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-title" content="Game Night">
<meta name="apple-mobile-web-app-status-bar-style" content="default">
<link rel="manifest" href="/games/manifest.webmanifest">
<link rel="icon" type="image/png" sizes="32x32" href="/games/favicon-32.png">
<link rel="apple-touch-icon" href="/games/apple-touch-icon.png">
<link rel="stylesheet" href="/games/style.css">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="preload" as="style" href="${FONTS_CSS}">
<link rel="stylesheet" href="${FONTS_CSS}" media="print" onload="this.media='all'">
<noscript><link rel="stylesheet" href="${FONTS_CSS}"></noscript>
${jsonld ? `<script type="application/ld+json">${JSON.stringify(jsonld).replace(/</g, '\\u003c')}</script>\n` : ''}</head>`;
}

const crumbs = (items) => `<nav class="gn-crumbs" aria-label="Breadcrumb"><ol>${items.map(([name, href], i) =>
  i === items.length - 1 ? `<li aria-current="page">${esc(name)}</li>` : `<li><a href="${href}">${esc(name)}</a></li>`).join('')}</ol></nav>`;
const crumbLd = (items) => ({ '@type': 'BreadcrumbList', itemListElement: items.map(([name, href], i) => ({ '@type': 'ListItem', position: i + 1, name, item: SITE + href })) });

const topbar = (current) => `<header class="gn-top wrap">
    <a class="gn-logo" href="/">Valen<em>versary</em></a>
    <nav aria-label="Main">
      ${current === 'index' ? '' : '<a href="/games/">All games</a>'}
      <a href="/" class="hide-sm">Home</a>
      <a class="pill" href="/shop">Shop gifts</a>
    </nav>
  </header>`;

const scripts = `<script src="/games/games.js" defer></script>
<script src="/games/app.js" defer></script>`;
const footer = `<footer class="gn-footer">
  <div class="wrap">
    <div class="brand">Game Night <span class="accent">by Our Valen<em>versary</em></span></div>
    <p>${TAGLINE} Free forever, with no ads and no accounts. Scores are saved on this device only and are never sent to us.</p>
    <p id="offline-status" role="status"></p>
    <nav aria-label="Footer"><a href="/games/">All scorekeepers</a><a href="/games/#score-sheets">Printable score sheets</a><a href="/">Our Valenversary</a><a href="/shop">Shop gifts</a></nav>
    <p><small>Independent, unofficial scoring companions. Not affiliated with, endorsed by or sponsored by any game publisher. Game names are used only to describe compatibility and belong to their respective owners.</small></p>
  </div>
</footer>
${scripts}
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
const runtime = games.map(({ name, slug, category, min, max, def, target, low, limit, fields }) => ({ name, slug, category, min, max, def, target, low, limit, fields }));
write('games.js', `/* Generated from src/data/games.json by scripts/generate-games.mjs. Do not edit by hand. */\nconst G=${JSON.stringify(runtime)};\nconst GI=${JSON.stringify(Object.fromEntries(games.map((g) => [g.slug, svg(ICONS[g.slug])])))};\n`);

/* ---------- index ---------- */
const tile = (g) => `<a class="gn-tile${g.slug === 'custom' ? ' feature' : ''}" href="/games/${g.slug}/"><span class="gn-tile-icon">${svg(ICONS[g.slug])}</span><b>${esc(PAGES[g.slug].crumb)}</b><small>${esc(defaultsLine(g))}</small></a>`;
const indexTitle = 'Game Night: Free Scorekeepers & Score Sheets | Our Valenversary';
const indexDesc = `Free, ad-free digital scorekeepers and printable score sheets for ${games.length - 1} card, dice and domino games plus a custom scoreboard. Works offline, no sign-up.`;
const indexCrumbs = [['Home', '/'], ['Game Night', '/games/']];
write('index.html', `${head({
  title: indexTitle,
  description: indexDesc,
  path: '/games/',
  page: 'index',
  jsonld: { '@context': 'https://schema.org', '@graph': [
    appLd({ '@id': SITE + '/games/#app', name: BRAND, url: SITE + '/games/', description: indexDesc }),
    crumbLd(indexCrumbs),
    { '@type': 'ItemList', name: 'Game Night scorekeepers', itemListElement: games.map((g, i) => ({ '@type': 'ListItem', position: i + 1, url: `${SITE}/games/${g.slug}/`, name: PAGES[g.slug].crumb })) },
  ] },
})}
<body>
<div class="gn-hero">
  ${topbar('index')}
  <div class="gn-hero-inner wrap">
    ${crumbs(indexCrumbs)}
    <p class="eyebrow">Free · Ad-free · Works offline</p>
    <h1>Game Night <span class="accent">by Our Valenversary</span></h1>
    <p class="tagline">${TAGLINE}</p>
    <p class="lede">Free digital scorekeepers and printable score sheets for ${games.length - 1} favorite card, dice and domino games, plus a custom scoreboard for everything else. No sign-up, no ads, just play.</p>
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
    return list.length ? `<section class="gn-section"><h2>${cat === 'any' ? 'Custom scoreboard' : label + ' scorekeepers'}</h2><div class="gn-grid">${list.map(tile).join('')}</div></section>` : '';
  }).join('\n  ')}
  </div>
  <section class="gn-card gn-about gn-sheets" id="score-sheets">
    <h2>Printable score sheets</h2>
    <p>Prefer pen and paper? Every scorekeeper has a free, ink-friendly score sheet sized for US Letter paper, with player name boxes, the right scoring columns and a quick scoring reference. Each sheet has a QR code that opens the matching digital scorekeeper.</p>
    <ul class="gn-sheet-list">${games.map((g) => `<li><a href="${sheetUrl(g.slug)}" download data-scorecard="${g.slug}">${esc(displayName(g))} score sheet <small>PDF</small></a></li>`).join('')}</ul>
  </section>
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
const plural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;
const listJoin = (a) => (a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1]);
function unitOf(g) {
  const c = PAGES[g.slug].sheet;
  if (g.slug === 'yahtzee') return 'turn';
  return (c.rowLabel || 'round').toLowerCase();
}
function useSteps(g) {
  const c = PAGES[g.slug], unit = unitOf(g), who = c.sheet.playerLabel === 'Team' ? 'team' : 'player';
  const range = g.min === g.max ? '' : `${g.min} to ${g.max} ${g.slug === 'pinochle' || g.slug === 'hand-and-foot' || g.slug === 'canasta' ? 'players or teams' : 'players'}`;
  const steps = [];
  steps.push(range
    ? `Pick the number of ${who === 'team' ? 'players or teams' : 'players'} (${range}) under <b>Game setup</b>, then tap each name at the top of the scoreboard to rename it.`
    : `Tap each name at the top of the scoreboard to rename the ${plural(g.min, who)}.`);
  if (g.slug === 'yahtzee') steps.push('After each turn, enter the score for the category shown in the heading (Ones first, Chance last) and any extra Yahtzees, then tap <b>Save round</b>.');
  else {
    const labels = g.fields.map((f) => `<i>${esc(f.label.replace(/\s*\(.*?\)\s*/g, ' ').trim())}</i>`);
    steps.push(`At the end of each ${unit}, enter ${listJoin(labels)} for every ${who}, then tap <b>Save round</b>. Blank boxes count as zero.`);
  }
  if (g.slug === 'flip7') steps.push('Tap <b>Bust</b> under a player\'s name if they flipped a duplicate number; their round is set to zero.');
  steps.push('Totals update as soon as you save, and the leader is highlighted. Use <b>Edit</b> in the score history to fix an earlier entry, or <b>Undo last round</b> to reopen the latest one.');
  const end = g.slug === 'phase10' ? 'When someone completes phase 10'
    : g.target && g.limit ? `When someone reaches ${g.target.toLocaleString('en-US')} or after ${plural(g.limit, unit)}`
    : g.target ? `When someone reaches ${g.target.toLocaleString('en-US')}`
    : g.limit ? `After ${plural(g.limit, g.slug === 'yahtzee' ? 'category' : unit).replace('categorys', 'categories')}` : 'When the game ends';
  steps.push(`${end}, the winner is announced. Tap <b>New game / rematch</b> to play again; the finished game is kept under <i>Saved games</i>.`);
  steps.push('Scores are saved on this device as you go, so you can close the page and pick up later, even offline. <b>Share results</b> sends the final standings to the group.');
  return steps;
}

for (const g of games) {
  const c = PAGES[g.slug];
  const isCustom = g.slug === 'custom';
  const path = `/games/${g.slug}/`;
  const name = displayName(g);
  const trail = [['Home', '/'], ['Game Night', '/games/'], [c.crumb, path]];
  const related = c.related.map((s) => games.find((x) => x.slug === s));
  if (related.some((x) => !x)) throw new Error('Bad related slug in ' + g.slug);
  const faq = [...c.faq,
    isCustom
      ? ['Is the custom scoreboard really free?', 'Yes. Every Game Night scorekeeper is free, with no ads, subscriptions or registration. Scores stay on your device.']
      : [`Is this an official ${g.name} app?`, `No. This is an independent, unofficial scoring companion made by Our Valenversary. It is not affiliated with, endorsed by or sponsored by the publisher of ${g.name}. You need your own copy of the game to play.`],
  ];
  write(`${g.slug}/index.html`, `${head({
    title: c.title,
    description: c.description,
    path,
    jsonld: { '@context': 'https://schema.org', '@graph': [
      appLd({ name: c.crumb, url: SITE + path, description: c.description, image: OG_IMAGE.url, inLanguage: 'en-US',
        featureList: ['Automatic running totals', 'Saves games on your device', 'Works offline after the first visit', 'Edit and undo rounds', 'Printable PDF score sheet'],
        isPartOf: { '@id': SITE + '/games/#app' } }),
      crumbLd(trail),
    ] },
  })}
<body data-game="${g.slug}">
<header class="gn-appbar gn-appbar-game">
  <a class="gn-appbar-back" href="/games/app/" data-home aria-label="Back to all games">${ICON_BACK}<span>Games</span></a>
  <p class="gn-appbar-title">${esc(isCustom ? 'Custom scoreboard' : g.name)}</p>
  <button type="button" class="gn-icon-btn" data-fav="${g.slug}" aria-pressed="false" aria-label="Add ${esc(g.name)} to favorites">${ICON_STAR}</button>
</header>
<div class="gn-hero gn-hero-game">
  ${topbar('game')}
  <div class="gn-hero-inner wrap">
    ${crumbs(trail)}
    <h1>${esc(c.h1[0])} <span class="accent">${esc(c.h1[1])}</span></h1>
    <p class="lede">${esc(g.intro)}</p>
    <p class="gn-actions"><a class="gn-btn white" href="#app">Start keeping score</a><a class="gn-btn ghost" href="${sheetUrl(g.slug)}" download data-scorecard="${g.slug}">Printable score sheet (PDF)</a></p>
  </div>
</div>
<main class="wrap">
  <div id="app" class="gn-app-slot"><section class="gn-card gn-play"><noscript><p>This scorekeeper needs JavaScript. You can still <a href="${sheetUrl(g.slug)}">download the printable ${esc(name)} score sheet</a>.</p></noscript><p class="gn-muted">Loading scorekeeper…</p></section></div>
  <div class="gn-columns">
  <section class="gn-card gn-about gn-web" aria-labelledby="about-h">
    <h2 id="about-h">${isCustom ? 'A score sheet for any game' : `Keeping score in ${esc(name)}`}</h2>
    ${c.about.map((p) => `<p>${esc(p)}</p>`).join('\n    ')}
  </section>
  <section class="gn-card gn-about gn-web" aria-labelledby="use-h">
    <h2 id="use-h">How to use the ${esc(isCustom ? 'custom scoreboard' : name + ' scorekeeper')}</h2>
    <ol class="gn-steps">${useSteps(g).map((x) => `<li>${x}</li>`).join('')}</ol>
    ${c.useNote ? `<p>${esc(c.useNote)}</p>` : ''}
  </section>
  </div>
  <section class="gn-card gn-about" aria-labelledby="how-h">
    <h2 id="how-h">${isCustom ? 'How the custom scoreboard works' : `How ${esc(name)} scoring works`}</h2>
    <ul>${g.how.map((h) => `<li>${esc(h)}</li>`).join('')}</ul>
    <p>Defaults: ${esc(defaultsLine(g))}. Every default can be changed under Game setup to match your house rules.</p>
  </section>
  <section class="gn-card gn-about gn-web gn-print-cta" aria-labelledby="print-h">
    <div>
      <h2 id="print-h">Printable ${esc(name)} score sheet</h2>
      <p>Playing somewhere without your phone? Download a free, ink-friendly ${esc(name)} score sheet for US Letter paper, with player name boxes, ${esc(c.sheet.layout === 'yahtzee' ? 'every scoring category' : 'columns for each ' + unitOf(g))} and a short scoring reference. Its QR code brings you back to this scorekeeper.</p>
    </div>
    <a class="gn-btn" href="${sheetUrl(g.slug)}" download data-scorecard="${g.slug}">Download the PDF</a>
  </section>
  <section class="gn-card gn-about gn-web gn-faq" aria-labelledby="faq-h">
    <h2 id="faq-h">Frequently asked questions</h2>
    ${faq.map(([q, a]) => `<h3>${esc(q)}</h3>\n    <p>${esc(a)}</p>`).join('\n    ')}
  </section>
  <section class="gn-about gn-web gn-related" aria-labelledby="rel-h">
    <h2 id="rel-h">Related scorekeepers</h2>
    <div class="gn-grid">${related.map(tile).join('')}</div>
    <p><a href="/games/#choose">See all ${games.length} free scorekeepers</a></p>
  </section>
  <section class="gn-card gn-web gn-invite" aria-labelledby="inv-h">
    <h2 id="inv-h">Take Game Night with you</h2>
    <p>Install the free Game Night app to keep all ${games.length} scorekeepers one tap away. It opens like a regular app, works offline and keeps your saved games on your phone. No ads, no subscriptions and no sign-up.</p>
    <p class="gn-actions"><button type="button" class="gn-btn" data-install>Install the free app</button><a class="gn-btn ghost" href="/shop">Browse Our Valenversary gifts</a></p>
    <p id="install-help" class="gn-help gn-help-dark" role="status" hidden></p>
  </section>
  <p class="gn-disclaimer gn-web">${isCustom ? 'Game Night scorekeepers are independent, unofficial scoring companions.' : `This ${esc(name)} scorekeeper is an independent, unofficial scoring companion. It is not affiliated with, endorsed by or sponsored by the game's publisher; ${esc(g.name)} is a trademark of its respective owner.`}</p>
</main>
${footer}`);
}

/* ---------- installed-app dashboard (/games/app/, not indexed) ---------- */
const shortLine = (g) => g.min === g.max ? `${g.min} ${g.slug === 'spades' ? 'teams' : 'players'}` : `${g.min}–${g.max} players`;
const CHIP_CATS = [['all', 'All'], ['card', 'Cards'], ['dice', 'Dice'], ['tile', 'Tiles']];
const dtile = (g, i) => `<li class="gn-dtile c-${g.category}${g.slug === 'custom' ? ' is-wide' : ''}" data-slug="${g.slug}" data-cat="${g.category}" style="--i:${i}">
      <a href="/games/${g.slug}/"><span class="gn-dicon">${svg(ICONS[g.slug])}</span><span class="gn-dtext"><b>${esc(g.slug === 'custom' ? 'Custom scoreboard' : g.name)}</b><small>${esc(g.slug === 'custom' ? 'Any game, your rules' : shortLine(g))}</small></span></a>
      <button type="button" class="gn-star" data-fav="${g.slug}" aria-pressed="false" aria-label="Favorite ${esc(g.name)}">${ICON_STAR}</button>
    </li>`;
const ordered = [...games.filter((g) => g.slug !== 'custom').sort((a, b) => a.name.localeCompare(b.name)), ...games.filter((g) => g.slug === 'custom')];
write('app/index.html', `${head({
  title: 'Game Night | Our Valenversary',
  description: 'Your Game Night scorekeepers: resume games, favorites and every scoreboard in one place.',
  path: '/games/app/',
  robots: 'noindex,follow',
  canonical: false,
  jsonld: null,
})}
<body class="gn-dash">
<header class="gn-appbar gn-appbar-dash">
  <div class="gn-appbar-row">
    <a class="gn-brand" href="/games/app/" aria-label="Game Night by Our Valenversary, home">
      <img src="/games/icon-192.png" alt="" width="34" height="34">
      <span><b>Game Night</b><span class="accent">by Our Valenversary</span></span>
    </a>
    <button type="button" class="gn-icon-btn" id="open-settings" aria-haspopup="dialog" aria-controls="settings" aria-label="Settings">${ICON_GEAR}</button>
  </div>
  <form class="gn-search" role="search" onsubmit="return false">
    ${ICON_SEARCH}
    <label class="sr" for="q">Search games</label>
    <input id="q" type="search" placeholder="Search ${games.length} scoreboards" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="search">
  </form>
</header>
<main class="gn-dash-main">
  <section id="resume" class="gn-dsec" aria-label="Resume game" hidden></section>
  <section id="recent" class="gn-dsec" aria-labelledby="recent-h" hidden>
    <div class="gn-dhead"><h2 id="recent-h">Recently played</h2></div>
    <ul class="gn-recent" role="list"></ul>
  </section>
  <section id="favs" class="gn-dsec" aria-labelledby="favs-h" hidden>
    <div class="gn-dhead"><h2 id="favs-h">Favorites</h2></div>
    <ul class="gn-dgrid" role="list"></ul>
  </section>
  <section id="all" class="gn-dsec" aria-labelledby="all-h">
    <div class="gn-dhead"><h2 id="all-h">All games</h2><span class="gn-count" id="count" aria-live="polite"></span></div>
    <div class="gn-chips" role="group" aria-label="Filter by type">${CHIP_CATS.map(([k, l], i) => `<button type="button" data-cat="${k}" aria-pressed="${i === 0}">${l}</button>`).join('')}</div>
    <ul class="gn-dgrid" id="grid" role="list">
    ${ordered.map(dtile).join('\n    ')}
    </ul>
    <div id="empty" class="gn-empty" hidden>
      ${svg(ICONS.custom)}
      <p><b>No game called “<span id="empty-q"></span>”</b>The custom scoreboard works for any game, with your own rules.</p>
      <a class="gn-btn" href="/games/custom/">Open custom scoreboard</a>
    </div>
  </section>
  <p class="gn-dfoot">Free · No ads · Scores stay on this device</p>
</main>
<div id="settings" class="gn-sheet" hidden>
  <div class="gn-sheet-scrim" data-close></div>
  <div class="gn-sheet-panel" role="dialog" aria-modal="true" aria-labelledby="settings-h" tabindex="-1">
    <div class="gn-sheet-grab" aria-hidden="true"></div>
    <div class="gn-sheet-head"><h2 id="settings-h">Settings</h2><button type="button" class="gn-link-btn" data-close>Done</button></div>
    <p class="gn-group-label">Your games</p>
    <ul class="gn-list" role="list">
      <li><span>Offline play</span><span class="gn-val" id="offline-status">Checking…</span></li>
      <li><span>Games in progress</span><span class="gn-val" id="set-progress">0</span></li>
      <li><button type="button" id="clear-recent">Clear recently played</button></li>
      <li><button type="button" id="clear-favs">Clear favorites</button></li>
    </ul>
    <p class="gn-group-label">Our Valenversary</p>
    <ul class="gn-list" role="list">
      <li><a href="/shop" target="_blank" rel="noopener">Shop gifts<small>Opens in your browser</small></a></li>
      <li><a href="/" target="_blank" rel="noopener">Visit ourvalenversary.com<small>Opens in your browser</small></a></li>
    </ul>
    <p class="gn-about-app">${TAGLINE} Game Night is free forever, with no ads and no accounts. Scores are saved on this device only and are never sent to us. Clearing your browser data removes them.</p>
    <p class="gn-about-app"><small>Independent, unofficial scoring companions. Game names are used only to describe compatibility and belong to their respective owners.</small></p>
  </div>
</div>
<script src="/games/games.js" defer></script>
<script src="/games/app.js" defer></script>
<script src="/games/dashboard.js" defer></script>
</body>
</html>
`);

/* ---------- manifest ---------- */
write('manifest.webmanifest', JSON.stringify({
  id: '/games/',
  name: BRAND,
  short_name: 'Game Night',
  description: `${TAGLINE} Free, ad-free scorekeepers that work offline.`,
  // id stays '/games/' so existing installs keep their identity; new launches open the dashboard.
  start_url: '/games/app/',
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
const assets = ['/games/', '/games/app/', ...games.map((g) => `/games/${g.slug}/`), '/games/style.css', '/games/games.js', '/games/app.js', '/games/dashboard.js', '/games/manifest.webmanifest',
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
