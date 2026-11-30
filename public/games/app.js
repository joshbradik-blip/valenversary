'use strict';
/* Game Night by Our Valenversary: offline scorekeepers.
 * Game definitions come from games.js (generated from src/data/games.json).
 * Scores are stored in localStorage only, one key per game. */
(function () {
  const $ = (id) => document.getElementById(id);
  const base = new URL('.', document.currentScript.src);
  const slug = document.body.dataset.game;

  /* ---------- analytics ----------
   * Sends anonymous events only when the site already loads Google Analytics 4
   * (window.gtag); otherwise every call is a no-op. Consent mode set by that tag
   * applies. Never send player names, scores or saved-game contents. */
  function track(event, params) {
    try { if (typeof window.gtag === 'function') window.gtag('event', event, Object.assign({ game_id: slug || 'directory' }, params || {})); } catch (_) {}
  }

  /* ---------- install + offline ---------- */
  const isStandalone = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  const isIOS = /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  let installEvent = null;
  const installButtons = () => document.querySelectorAll('[data-install]');
  const installHelp = $('install-help');
  function syncInstall() {
    const app = isStandalone();
    if (app) document.documentElement.classList.add('gn-app');
    installButtons().forEach((b) => { b.hidden = app; });
    if (app) { if (installHelp) installHelp.hidden = true; document.querySelectorAll('#install').forEach((e) => { e.hidden = true; }); }
  }
  window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); installEvent = e; });
  window.addEventListener('appinstalled', () => { installEvent = null; syncInstall(); track('app_installed'); });
  document.addEventListener('click', (e) => {
    const a = e.target.closest && e.target.closest('a[href]');
    if (!a) return;
    if (a.dataset.scorecard) return track('scorecard_downloaded', { game_id: a.dataset.scorecard });
    let u = null;
    try { u = new URL(a.href, location.href); } catch (_) { return; }
    if (u.origin === location.origin && /^\/(shop|product)(\/|$)/.test(u.pathname)) track('shop_link_clicked', { link_url: u.pathname });
  });
  document.addEventListener('click', async (e) => {
    const btn = e.target.closest && e.target.closest('[data-install]');
    if (!btn) return;
    track('install_button_clicked', { install_method: installEvent ? 'browser_prompt' : 'instructions' });
    if (installEvent) {
      installEvent.prompt();
      try { await installEvent.userChoice; } catch (_) {}
      installEvent = null;
      return;
    }
    const msg = isIOS
      ? 'On iPhone or iPad: open this page in Safari, tap the Share button, then choose “Add to Home Screen”.'
      : 'On Android: open the Chrome menu (⋮) and choose “Install app” or “Add to Home screen”. On desktop Chrome or Edge, use the install icon in the address bar.';
    if (installHelp) { installHelp.textContent = msg; installHelp.hidden = false; } else alert(msg);
  });
  syncInstall();

  const offlineEl = $('offline-status');
  function setOffline(text) { if (offlineEl) offlineEl.textContent = text; }
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register(new URL('sw.js', base), { scope: base.pathname }).catch(console.warn);
    navigator.serviceWorker.ready.then(() => setOffline(navigator.onLine ? 'Ready to use offline.' : 'Offline: your scores still save on this device.'));
  }
  window.addEventListener('offline', () => setOffline('Offline: your scores still save on this device.'));
  window.addEventListener('online', () => setOffline('Back online.'));

  /* ---------- app shell: favorites, recently played, back navigation ----------
   * Shell data lives in its own key and never touches the per-game score keys. */
  const APPKEY = 'ov-game-night-app-v1';
  const appMode = () => document.documentElement.classList.contains('gn-app') || isStandalone();
  function appStore() {
    let v = null;
    try { v = JSON.parse(localStorage.getItem(APPKEY)); } catch (_) {}
    if (!v || typeof v !== 'object') v = {};
    if (!Array.isArray(v.favorites)) v.favorites = [];
    if (!Array.isArray(v.recent)) v.recent = [];
    if (!v.meta || typeof v.meta !== 'object') v.meta = {};
    return v;
  }
  function appSave(v) { try { localStorage.setItem(APPKEY, JSON.stringify(v)); } catch (_) {} }
  function syncFavs() {
    const favs = appStore().favorites;
    document.querySelectorAll('[data-fav]').forEach((b) => {
      const on = favs.includes(b.dataset.fav);
      b.setAttribute('aria-pressed', String(on));
      const g = typeof G !== 'undefined' && G.find((x) => x.slug === b.dataset.fav);
      if (g) b.setAttribute('aria-label', (on ? 'Remove ' : 'Add ') + g.name + (on ? ' from favorites' : ' to favorites'));
    });
  }
  document.addEventListener('click', (e) => {
    const b = e.target.closest && e.target.closest('[data-fav]');
    if (!b) return;
    e.preventDefault();
    const v = appStore(), id = b.dataset.fav;
    v.favorites = v.favorites.includes(id) ? v.favorites.filter((x) => x !== id) : [id, ...v.favorites];
    appSave(v); syncFavs();
    if (navigator.vibrate) try { navigator.vibrate(8); } catch (_) {}
    document.dispatchEvent(new CustomEvent('gn:favorites'));
  });
  window.GN = { appStore, appSave, syncFavs, isStandalone, appMode, track, key: (id) => 'ov-game-night-v1:' + id };
  syncFavs();

  if (slug) {
    const v = appStore();
    v.recent = [{ slug, t: Date.now() }, ...v.recent.filter((r) => r && r.slug !== slug)].slice(0, 8);
    appSave(v);
  }
  if (slug && appMode()) {
    const home = new URL('/games/app/', location.href);
    const fromHome = (() => { try { return new URL(document.referrer).pathname === home.pathname; } catch (_) { return false; } })();
    // Back arrow: return to the dashboard already in history instead of stacking a new copy.
    document.querySelectorAll('[data-home]').forEach((a) => a.addEventListener('click', (e) => {
      if (fromHome && history.length > 1) { e.preventDefault(); history.back(); }
    }));
    // Opened straight into a game (home-screen shortcut): make the system back
    // gesture land on the dashboard instead of closing the app. The extra entry is
    // added on the first tap so browsers treat it as user-initiated.
    if (!fromHome && history.length <= 1) {
      const arm = () => {
        removeEventListener('pointerdown', arm, true); removeEventListener('keydown', arm, true);
        history.replaceState({ gnHome: 1 }, ''); history.pushState({ gnGame: 1 }, '');
      };
      addEventListener('pointerdown', arm, true); addEventListener('keydown', arm, true);
      addEventListener('popstate', (e) => { if (e.state && e.state.gnHome) location.replace(home.href); });
    }
  }

  if (!slug || !$('app')) return;

  /* ---------- game definition ---------- */
  const g = G.find((x) => x.slug === slug);
  if (!g) return;
  const { name, min, max } = g;
  track('game_opened', { display_mode: appMode() ? 'installed' : 'browser' });
  const key = 'ov-game-night-v1:' + slug;
  const CATS = ['Ones', 'Twos', 'Threes', 'Fours', 'Fives', 'Sixes', 'Three of a kind', 'Four of a kind', 'Full house', 'Small straight', 'Large straight', 'Yahtzee', 'Chance'];
  const WILDS = ['Threes', 'Fours', 'Fives', 'Sixes', 'Sevens', 'Eights', 'Nines', 'Tens', 'Jacks', 'Queens', 'Kings'];
  const fields = slug === 'yahtzee'
    ? [{ label: 'Score', kind: 'points' }, { label: 'Extra Yahtzees (count)', kind: 'count' }]
    : g.fields;

  const esc = (x) => String(x).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const fresh = (names) => ({
    names: names || Array.from({ length: g.def }, (_, i) => 'Player ' + (i + 1)),
    rounds: [], draft: {}, target: g.target, limit: g.limit, low: g.low, moon: 'subtract', archived: [],
  });

  let s = fresh();
  try {
    const v = JSON.parse(localStorage.getItem(key));
    if (v && Array.isArray(v.names) && Array.isArray(v.rounds)) s = { ...s, ...v };
    if (!Array.isArray(s.archived)) s.archived = [];
    if (!s.draft || typeof s.draft !== 'object') s.draft = {};
  } catch (_) {}
  if (slug === 'yahtzee') s.limit = 13;

  let editing = -1; // index of the round being edited, or -1
  let stash = null; // the new-round draft kept aside while editing

  // Summary for the dashboard (resume card); only bumps the time when the game changes.
  let lastSig = JSON.stringify([s.names, s.rounds, s.draft]);
  function saveMeta() {
    const sig = JSON.stringify([s.names, s.rounds, s.draft]);
    const v = appStore(), prev = v.meta[slug] || {};
    const st = status();
    v.meta[slug] = { t: sig !== lastSig ? Date.now() : (prev.t || 0), rounds: s.rounds.length, end: !!st.end, names: s.names.slice(0, 8),
      lead: s.rounds.length ? st.w.map((i) => s.names[i]).slice(0, 3) : [] };
    lastSig = sig;
    appSave(v);
  }
  function save() {
    let ok = true;
    try { localStorage.setItem(key, JSON.stringify(s)); } catch (_) { ok = false; }
    try { saveMeta(); } catch (_) {}
    if ($('saved')) $('saved').textContent = ok ? 'Saved on this device.' : 'Storage unavailable: scores may be lost when you close this page.';
  }
  function notice(msg) { const n = $('notice'); if (n) { n.textContent = msg; n.hidden = !msg; } }

  /* ---------- scoring ---------- */
  function bagsBefore(i, j) {
    let n = 0;
    for (let k = 0; k < j; k++) { const [bid, tricks] = s.rounds[k][i]; if (tricks >= bid) n += tricks - bid; }
    return n;
  }
  // Points for player i in round j given entry v.
  function score(v, i, j) {
    const [a = 0, b = 0, c = 0] = v;
    switch (slug) {
      case 'yahtzee': return a + 100 * b;
      case 'spades': {
        const bags = bagsBefore(i, j), extra = b >= a ? b - a : 0;
        const base = b >= a ? 10 * a + extra : -10 * a;
        return base + c - 100 * (Math.floor((bags + extra) / 10) - Math.floor(bags / 10));
      }
      case 'oh-hell': return b + (a === b ? 10 : 0);
      default: return fields.reduce((sum, f, k) => sum + (v[k] || 0) * (f.weight == null ? 1 : f.weight), 0);
    }
  }
  function roundScores(r, j) {
    let v = r.map((x, i) => score(x, i, j));
    if (slug === 'hearts') {
      const k = v.indexOf(26);
      if (k >= 0) v = v.map((_, i) => (s.moon === 'subtract' ? (i === k ? -26 : 0) : (i === k ? 0 : 26)));
    }
    return v;
  }
  const upperBonus = (i) => (s.rounds.slice(0, 6).reduce((n, r) => n + (r[i][0] || 0), 0) >= 63 ? 35 : 0);
  function totals() {
    const t = s.names.map(() => 0);
    s.rounds.forEach((r, j) => roundScores(r, j).forEach((x, i) => { t[i] += x; }));
    if (slug === 'yahtzee') t.forEach((_, i) => { t[i] += upperBonus(i); });
    return t;
  }
  const phase = (i) => s.rounds.reduce((n, r) => n + (r[i][1] || 0), 0);
  function status() {
    const t = totals();
    let eligible = s.names.map((_, i) => i);
    let end = (s.limit > 0 && s.rounds.length >= s.limit) || (s.target > 0 && Math.max(...t) >= s.target);
    if (slug === 'phase10') {
      const done = eligible.filter((i) => phase(i) >= 10);
      end = done.length > 0;
      if (end) eligible = done;
    }
    const best = (s.low ? Math.min : Math.max)(...eligible.map((i) => t[i]));
    const w = eligible.filter((i) => t[i] === best);
    if (slug === 'flip7' && w.length > 1) end = false;
    return { t, end, w };
  }

  /* ---------- validation: returns an error message or '' ---------- */
  function yahtzeeError(c, val, extra) {
    if (extra < 0) return 'Extra Yahtzees cannot be negative.';
    if (c < 6) { const f = c + 1; return val >= 0 && val <= 5 * f && val % f === 0 ? '' : CATS[c] + ' must be 0 or a multiple of ' + f + ' up to ' + 5 * f + '.'; }
    const fixed = { 8: 25, 9: 30, 10: 40, 11: 50 };
    if (fixed[c]) return val === 0 || val === fixed[c] ? '' : CATS[c] + ' must be 0 or ' + fixed[c] + '.';
    return val === 0 || (val >= 5 && val <= 30) ? '' : CATS[c] + ' must be 0 or between 5 and 30.';
  }
  function validate(r, j) {
    for (let i = 0; i < r.length; i++) {
      const who = s.names[i];
      for (let k = 0; k < r[i].length; k++) {
        const v = r[i][k], f = fields[k];
        if (!Number.isSafeInteger(v)) return who + ': ' + f.label + ' must be a whole number.';
        if (f.kind !== 'signed' && v < 0) return who + ': ' + f.label + ' cannot be negative.';
        if (f.kind === 'flag' && v !== 0 && v !== 1) return who + ': ' + f.label + ' must be 0 or 1.';
        if (f.max != null && v > f.max) return who + ': ' + f.label + ' cannot be more than ' + f.max + '.';
      }
      if (slug === 'yahtzee') { const e = yahtzeeError(j, r[i][0], r[i][1]); if (e) return who + ': ' + e; }
    }
    if (slug === 'hearts') {
      if (r.reduce((a, v) => a + v[0], 0) !== 13) return 'Hearts taken must add up to 13 across all players.';
      if (r.reduce((a, v) => a + v[1], 0) !== 1) return 'Exactly one player takes the Queen of Spades.';
    }
    if (slug === 'spades' && r.reduce((a, v) => a + v[1], 0) !== 13) return 'Tricks taken by both teams must add up to 13.';
    return '';
  }

  /* ---------- labels ---------- */
  function roundLabel(j) {
    const n = j + 1;
    if (slug === 'yahtzee') return CATS[j] || 'Score';
    if (slug === 'five-crowns') return 'Round ' + n + (WILDS[j] ? ' · ' + (n + 2) + ' cards · ' + WILDS[j] + ' wild' : '');
    if (slug === 'mexican-train') return 'Round ' + n + (n <= 13 ? ' · start on double ' + (13 - n === 0 ? 'blank' : 13 - n) : '');
    if (slug === 'golf') return 'Hole ' + n;
    return 'Round ' + n;
  }
  const HINTS = {
    yahtzee: 'Enter each category in order; the upper bonus is automatic. Enter joker points yourself.',
    spades: 'Use team totals. Enter nil results as signed numbers. Bags accumulate automatically.',
    phase10: 'Enter 1 if the player completed their phase this hand, otherwise 0.',
    hearts: 'Hearts must total 13 and exactly one player takes the queen.',
  };
  const hint = HINTS[slug] || 'Enter points or counts as labeled. Blank optional fields count as zero.';

  /* ---------- render ---------- */
  function snapshot(st) {
    return { names: s.names.slice(), rounds: s.rounds, draft: s.draft, target: s.target, limit: s.limit, low: s.low, moon: s.moon,
      date: new Date().toLocaleString(), winner: st.end ? st.w.map((i) => s.names[i]) : [] };
  }

  function render() {
    const st = status(), { t, end, w } = st, round = s.rounds.length;
    const isEdit = editing >= 0;
    const locked = end && !isEdit;
    const formRound = isEdit ? editing : round;
    const fl = slug === 'yahtzee' ? [{ label: CATS[formRound] || 'Score', kind: 'points' }, fields[1]] : fields;
    const options = Array.from({ length: max - min + 1 }, (_, i) => `<option ${s.names.length === i + min ? 'selected' : ''}>${i + min}</option>`).join('');
    const leader = (s.low ? Math.min : Math.max)(...t);
    const heading = isEdit ? 'Editing ' + roundLabel(editing)
      : end ? 'Game complete: ' + w.map((i) => esc(s.names[i])).join(' & ') + ' wins!'
      : roundLabel(round) + (s.limit > 0 && slug !== 'yahtzee' ? ' of ' + s.limit : slug === 'yahtzee' ? ' (' + (round + 1) + ' of 13)' : '');

    $('app').innerHTML = `
<section class="gn-card gn-play">
  <h2 class="gn-round">${heading}</h2>
  <form id="entry" novalidate>
    <div class="gn-players">${s.names.map((n, i) => `
      <div class="gn-player${round && t[i] === leader ? ' is-leading' : ''}">
        <input class="gn-name" aria-label="Player ${i + 1} name" data-name="${i}" value="${esc(n)}" maxlength="40">
        <div class="gn-score" aria-label="${esc(n)} total">${t[i]}</div>
        ${slug === 'phase10' ? `<small class="gn-phase">On phase ${Math.min(10, phase(i) + 1)}${phase(i) >= 10 ? ' · complete' : ''}</small>` : ''}
        ${fl.map((f, k) => `<label>${esc(f.label)}<input type="number" step="1" ${f.kind === 'signed' ? '' : 'inputmode="numeric" min="0"'} data-i="${i}" data-j="${k}" value="${esc(s.draft[i + ':' + k] ?? '')}" ${locked ? 'disabled' : ''}></label>`).join('')}
        ${slug === 'flip7' ? `<button type="button" class="gn-btn ghost small" data-bust="${i}" ${locked ? 'disabled' : ''}>Bust</button>` : ''}
      </div>`).join('')}
    </div>
    <p id="form-error" class="gn-error" role="alert"></p>
    <div class="gn-actions">
      <button class="gn-btn" ${locked ? 'disabled' : ''}>${isEdit ? 'Save changes' : 'Save round'}</button>
      ${isEdit ? '<button type="button" id="cancel-edit" class="gn-btn ghost">Cancel edit</button>'
        : `<button type="button" id="undo" class="gn-btn ghost" ${round ? '' : 'disabled'}>Undo last round</button>`}
    </div>
  </form>
  <small class="gn-hint">${hint}</small>
</section>

<section class="gn-card">
  <h2>Score history</h2>
  <div class="gn-scroll"><table>
    <thead><tr><th scope="col">${slug === 'yahtzee' ? 'Category' : slug === 'golf' ? 'Hole' : 'Round'}</th>${s.names.map((n) => `<th scope="col">${esc(n)}</th>`).join('')}<th><span class="sr">Edit</span></th></tr></thead>
    <tbody>
      ${s.rounds.map((r, j) => `<tr${j === editing ? ' class="is-editing"' : ''}><td>${slug === 'yahtzee' ? CATS[j] : j + 1}</td>${roundScores(r, j).map((v) => `<td>${v}</td>`).join('')}<td><button class="gn-link" data-edit="${j}">Edit</button></td></tr>`).join('')}
      ${slug === 'yahtzee' && round >= 6 ? `<tr class="gn-sub"><td>Upper bonus</td>${s.names.map((_, i) => `<td>${upperBonus(i)}</td>`).join('')}<td></td></tr>` : ''}
      <tr class="gn-total"><th scope="row">Total</th>${t.map((x) => `<th>${x}</th>`).join('')}<td></td></tr>
    </tbody>
  </table></div>
  <div class="gn-actions">
    <button id="share" class="gn-btn ghost">Share results</button>
    <button type="button" class="gn-btn ghost" onclick="window.print()">Print scores</button>
  </div>
  <p id="saved" class="gn-saved" role="status"></p>
</section>

<section class="gn-card gn-setup">
  <h2>Game setup</h2>
  <div class="gn-settings">
    <label>Players / teams<select id="count">${options}</select></label>
    <label>Winning threshold (0 = off)<input id="target" type="number" min="0" inputmode="numeric" value="${s.target}"></label>
    <label>Round limit (0 = off)<input id="limit" type="number" min="0" inputmode="numeric" value="${s.limit}" ${slug === 'yahtzee' ? 'disabled' : ''}></label>
    <label>Winner<select id="low"><option value="false" ${!s.low ? 'selected' : ''}>Highest score</option><option value="true" ${s.low ? 'selected' : ''}>Lowest score</option></select></label>
    ${slug === 'hearts' ? `<label>Shoot the moon<select id="moon"><option value="subtract" ${s.moon === 'subtract' ? 'selected' : ''}>Subtract 26 from shooter</option><option value="add" ${s.moon === 'add' ? 'selected' : ''}>Add 26 to opponents</option></select></label>` : ''}
  </div>
  <div class="gn-actions">
    <button id="reset" class="gn-btn">New game / rematch</button>
    <button id="random" class="gn-btn ghost">Pick starting player</button>
  </div>
  <p id="notice" class="gn-notice" role="status" hidden></p>
  <h3>Saved games</h3>
  ${s.archived.length ? `<ul class="gn-archive">${s.archived.map((a, i) => `<li><span><b>${esc(a.date)}</b> · ${a.names.map(esc).join(', ')}${a.winner && a.winner.length ? ' · Winner: ' + a.winner.map(esc).join(', ') : ''}</span><span><button class="gn-link" data-restore="${i}">Restore</button> <button class="gn-link" data-delete="${i}">Delete</button></span></li>`).join('')}</ul>`
    : '<p class="gn-muted">Finished games are saved here when you start a new game.</p>'}
</section>`;

    // setup
    $('count').onchange = () => {
      if (!confirm('Change the number of players and clear the current game?')) return render();
      s.names = Array.from({ length: +$('count').value }, (_, i) => s.names[i] || 'Player ' + (i + 1));
      s.rounds = []; s.draft = {}; editing = -1; stash = null; render();
    };
    for (const k of ['target', 'limit', 'low', 'moon']) if ($(k)) $(k).onchange = () => {
      s[k] = k === 'low' ? $('low').value === 'true' : k === 'moon' ? $('moon').value : Math.max(0, Math.floor(+$(k).value || 0));
      render();
    };
    document.querySelectorAll('[data-name]').forEach((e) => { e.onchange = () => { s.names[+e.dataset.name] = e.value.trim() || 'Player ' + (+e.dataset.name + 1); render(); }; });
    document.querySelectorAll('[data-i]').forEach((e) => { e.oninput = () => { s.draft[e.dataset.i + ':' + e.dataset.j] = e.value; save(); }; });
    document.querySelectorAll('[data-bust]').forEach((e) => { e.onclick = () => { const i = e.dataset.bust; fl.forEach((_, k) => { s.draft[i + ':' + k] = '0'; }); render(); }; });

    // entry
    $('entry').onsubmit = (e) => {
      e.preventDefault();
      if (locked) return;
      const r = s.names.map((_, i) => fl.map((_, k) => { const raw = String(s.draft[i + ':' + k] ?? '').trim(); return raw === '' ? 0 : Number(raw); }));
      const err = validate(r, formRound);
      if (err) { $('form-error').textContent = err; return; }
      if (isEdit) { s.rounds[editing] = r; editing = -1; s.draft = stash || {}; stash = null; }
      else { s.rounds.push(r); s.draft = {}; if (s.rounds.length === 1) track('game_started', { player_count: s.names.length }); }
      if (!end && status().end) track('game_completed', { player_count: s.names.length, rounds_played: s.rounds.length });
      render();
    };
    if ($('undo')) $('undo').onclick = () => {
      if (!confirm('Undo the last round? Its scores go back into the form.')) return;
      const r = s.rounds.pop(); s.draft = {};
      r.forEach((v, i) => v.forEach((x, k) => { s.draft[i + ':' + k] = String(x); }));
      render();
    };
    if ($('cancel-edit')) $('cancel-edit').onclick = () => { editing = -1; s.draft = stash || {}; stash = null; render(); };
    document.querySelectorAll('[data-edit]').forEach((e) => { e.onclick = () => {
      const j = +e.dataset.edit;
      if (!isEdit) stash = s.draft;
      editing = j; s.draft = {};
      s.rounds[j].forEach((v, i) => v.forEach((x, k) => { s.draft[i + ':' + k] = String(x); }));
      render();
      $('entry').scrollIntoView({ behavior: 'smooth', block: 'start' });
    }; });

    // game management
    $('reset').onclick = () => {
      if (!confirm('Start a new game with the same players? The current game is kept under Saved games.')) return;
      if (s.rounds.length) s.archived.unshift(snapshot(st));
      s.rounds = []; s.draft = {}; editing = -1; stash = null; render();
    };
    $('random').onclick = () => notice('🎲 ' + s.names[Math.floor(Math.random() * s.names.length)] + ' goes first!');
    document.querySelectorAll('[data-restore]').forEach((e) => { e.onclick = () => {
      const i = +e.dataset.restore;
      if (!confirm('Restore this game? Your current game is saved first.')) return;
      const a = s.archived.splice(i, 1)[0];
      if (s.rounds.length) s.archived.unshift(snapshot(st));
      Object.assign(s, { names: a.names, rounds: a.rounds, draft: a.draft || {}, target: a.target, limit: a.limit, low: a.low, moon: a.moon || 'subtract' });
      if (slug === 'yahtzee') s.limit = 13;
      editing = -1; stash = null; render();
    }; });
    document.querySelectorAll('[data-delete]').forEach((e) => { e.onclick = () => {
      if (!confirm('Delete this saved game?')) return;
      s.archived.splice(+e.dataset.delete, 1); render();
    }; });
    $('share').onclick = async () => {
      const text = name + ' · Game Night by Our Valenversary\n' + s.names.map((n, i) => n + ': ' + t[i]).join('\n') + (end ? '\nWinner: ' + w.map((i) => s.names[i]).join(' & ') : '') + '\n' + location.origin + location.pathname;
      try {
        if (navigator.share) { await navigator.share({ text }); track('results_shared', { method: 'share_sheet' }); }
        else { await navigator.clipboard.writeText(text); notice('Results copied to your clipboard.'); track('results_shared', { method: 'clipboard' }); }
      } catch (_) {}
    };
    save();
  }
  render();
})();
