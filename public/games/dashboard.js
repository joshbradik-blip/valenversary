'use strict';
/* Game Night installed-app dashboard (/games/app/).
 * Reads saved games (read-only) from the per-game keys used by app.js, and keeps
 * favorites / recently played in the separate app-shell key via window.GN. */
(function () {
  if (!window.GN || typeof G === 'undefined') return;
  const $ = (id) => document.getElementById(id);
  const esc = (x) => String(x).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const bySlug = Object.fromEntries(G.map((g) => [g.slug, g]));
  const title = (g) => (g.slug === 'custom' ? 'Custom scoreboard' : g.name);
  const ARROW = '<svg class="ui" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg>';
  const CAT_WORDS = { card: 'card cards', dice: 'dice die', tile: 'domino dominoes tile tiles', any: 'custom any other own' };
  const norm = (x) => String(x).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();

  const grid = $('grid');
  const tiles = Array.from(grid.children);
  const tileFor = (slug) => tiles.find((t) => t.dataset.slug === slug);
  let cat = 'all';

  /* ---------- in-progress games (read-only scan of saved score keys) ---------- */
  function inProgress(store) {
    const list = [];
    for (const g of G) {
      let d = null;
      try { d = JSON.parse(localStorage.getItem(GN.key(g.slug))); } catch (_) {}
      if (!d || !Array.isArray(d.rounds) || !Array.isArray(d.names)) continue;
      const typed = d.draft && typeof d.draft === 'object' && Object.values(d.draft).some((x) => String(x ?? '').trim() !== '');
      if (!d.rounds.length && !typed) continue;
      const m = store.meta[g.slug];
      const fresh = m && m.rounds === d.rounds.length;
      const ended = fresh ? m.end : (d.limit > 0 && d.rounds.length >= d.limit);
      if (ended) continue;
      const opened = (store.recent.find((r) => r && r.slug === g.slug) || {}).t || 0;
      list.push({ g, rounds: d.rounds.length, names: d.names, lead: fresh ? m.lead || [] : [], t: Math.max((m && m.t) || 0, opened) });
    }
    return list.sort((a, b) => b.t - a.t);
  }

  const names = (n) => (n.length > 3 ? n.slice(0, 2).join(', ') + ' +' + (n.length - 2) : n.join(', '));
  const roundsText = (p) => (p.rounds ? p.rounds + (p.rounds === 1 ? ' round' : ' rounds') + ' played' : 'Just started');

  function renderResume(list) {
    const el = $('resume');
    if (!list.length) { el.hidden = true; el.innerHTML = ''; return; }
    const [top, ...rest] = list;
    const lead = top.lead.length && top.rounds ? ' · ' + top.lead.map(esc).join(' & ') + (top.lead.length > 1 ? ' tied' : ' leads') : '';
    el.innerHTML = `
      <a class="gn-resume c-${top.g.category}" href="/games/${top.g.slug}/">
        <span class="gn-dicon">${GI[top.g.slug]}</span>
        <span class="gn-resume-text"><small>Resume game</small><b>${esc(title(top.g))}</b><span>${roundsText(top)} · ${esc(names(top.names))}${lead}</span></span>
        <span class="gn-resume-go" aria-hidden="true">${ARROW}</span>
      </a>
      ${rest.length ? `<p class="gn-also-label">Also in progress</p><ul class="gn-also" role="list">${rest.slice(0, 4).map((p) => `
        <li><a href="/games/${p.g.slug}/" class="c-${p.g.category}"><span class="gn-dicon sm">${GI[p.g.slug]}</span><span><b>${esc(title(p.g))}</b><small>${roundsText(p)}</small></span>${ARROW}</a></li>`).join('')}</ul>` : ''}`;
    el.hidden = false;
  }

  function renderRecent(store) {
    const el = $('recent');
    const items = store.recent.filter((r) => r && bySlug[r.slug]).slice(0, 8);
    el.hidden = !items.length;
    el.querySelector('ul').innerHTML = items.map((r) => {
      const g = bySlug[r.slug];
      return `<li><a href="/games/${g.slug}/" class="c-${g.category}"><span class="gn-dicon sm">${GI[g.slug]}</span><span>${esc(title(g))}</span></a></li>`;
    }).join('');
  }

  function renderFavs(store) {
    const el = $('favs');
    const favs = store.favorites.filter((s) => bySlug[s]);
    const list = el.querySelector('ul');
    list.innerHTML = '';
    favs.forEach((s, i) => {
      const c = tileFor(s).cloneNode(true);
      c.hidden = false; c.style.setProperty('--i', i); c.classList.remove('is-wide');
      list.appendChild(c);
    });
    el.dataset.has = favs.length ? '1' : '';
  }

  /* ---------- search + category filter ---------- */
  function filter() {
    const q = norm($('q').value);
    const searching = !!q;
    let shown = 0;
    for (const t of tiles) {
      const g = bySlug[t.dataset.slug];
      const hay = norm(title(g) + ' ' + g.name + ' ' + g.slug + ' ' + CAT_WORDS[g.category]);
      const ok = (cat === 'all' || g.category === cat || (cat !== 'all' && g.slug === 'custom' && !searching)) && (!q || q.split(' ').every((w) => hay.includes(w)));
      t.hidden = !ok;
      if (ok) shown++;
    }
    document.body.classList.toggle('is-searching', searching);
    $('favs').hidden = searching || !$('favs').dataset.has;
    $('resume').classList.toggle('is-off', searching);
    $('recent').classList.toggle('is-off', searching);
    $('count').textContent = searching || cat !== 'all' ? shown + (shown === 1 ? ' game' : ' games') : G.length + ' games';
    $('empty').hidden = shown > 0;
    $('empty-q').textContent = $('q').value.trim();
  }

  function render() {
    const store = GN.appStore();
    const list = inProgress(store);
    renderResume(list);
    renderRecent(store);
    renderFavs(store);
    GN.syncFavs();
    $('set-progress').textContent = String(list.length);
    filter();
  }

  $('q').addEventListener('input', filter);
  $('q').addEventListener('keydown', (e) => { if (e.key === 'Escape') { $('q').value = ''; filter(); $('q').blur(); } });
  document.querySelectorAll('.gn-chips [data-cat]').forEach((b) => b.addEventListener('click', () => {
    cat = b.dataset.cat;
    document.querySelectorAll('.gn-chips [data-cat]').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    filter();
  }));
  document.addEventListener('gn:favorites', () => { renderFavs(GN.appStore()); GN.syncFavs(); filter(); });
  // Returning via back (bfcache) or another tab saving scores: refresh the summary.
  window.addEventListener('pageshow', (e) => { if (e.persisted) render(); });
  window.addEventListener('storage', render);
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') render(); });

  /* ---------- settings sheet ---------- */
  const sheet = $('settings');
  const panel = sheet.querySelector('.gn-sheet-panel');
  let opener = null;
  function openSheet() {
    opener = document.activeElement;
    sheet.hidden = false;
    requestAnimationFrame(() => requestAnimationFrame(() => sheet.classList.add('is-open')));
    document.documentElement.classList.add('gn-lock');
    panel.focus({ preventScroll: true });
    // A history entry lets the Android back gesture close the sheet instead of the app.
    history.pushState({ gnSheet: 1 }, '');
  }
  function hideSheet() {
    if (sheet.hidden) return;
    sheet.classList.remove('is-open');
    document.documentElement.classList.remove('gn-lock');
    setTimeout(() => { if (!sheet.classList.contains('is-open')) sheet.hidden = true; }, 260);
    if (opener && opener.focus) opener.focus({ preventScroll: true });
  }
  function closeSheet() {
    if (history.state && history.state.gnSheet) history.back(); else hideSheet();
  }
  $('open-settings').addEventListener('click', openSheet);
  sheet.addEventListener('click', (e) => { if (e.target.closest('[data-close]')) closeSheet(); });
  sheet.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') return closeSheet();
    if (e.key !== 'Tab') return;
    const f = panel.querySelectorAll('a[href], button:not([disabled])');
    const first = f[0], last = f[f.length - 1];
    if (e.shiftKey && (document.activeElement === first || document.activeElement === panel)) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  });
  window.addEventListener('popstate', () => { if (!(history.state && history.state.gnSheet)) hideSheet(); });
  if (history.state && history.state.gnSheet) history.replaceState(null, '');
  $('clear-recent').addEventListener('click', () => {
    if (!confirm('Clear your recently played list? Saved scores are not affected.')) return;
    const v = GN.appStore(); v.recent = []; GN.appSave(v); render();
  });
  $('clear-favs').addEventListener('click', () => {
    if (!confirm('Remove all favorites? Saved scores are not affected.')) return;
    const v = GN.appStore(); v.favorites = []; GN.appSave(v); render();
  });

  const status = $('offline-status');
  if (!('serviceWorker' in navigator)) status.textContent = 'Not supported';
  else if (!navigator.serviceWorker.controller) status.textContent = navigator.onLine ? 'Preparing…' : 'Offline';

  render();
  // Entrance animation plays once; filtering afterwards is instant.
  setTimeout(() => document.body.classList.add('gn-ready'), 900);
})();
