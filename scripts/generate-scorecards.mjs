// Generates ink-friendly, US Letter PDF score sheets for every Game Night game.
// Output: public/games/scorecards/<slug>-score-sheet.pdf
// Layouts and scoring references live in src/data/game-pages.mjs (the `sheet` key).
// Run with:  npm run scorecards   (also run by `npm run games`)
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { PDFDocument, StandardFonts, rgb, LineCapStyle } from 'pdf-lib';
import { encode } from 'uqr';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const out = join(root, 'public/games/scorecards');
const SITE = 'https://ourvalenversary.com';
const TAGLINE = 'More games. Less math. More memories.';
const games = JSON.parse(readFileSync(join(root, 'src/data/games.json'), 'utf8'));
const { default: PAGES } = await import('../src/data/game-pages.mjs');
const STAMP = new Date('2026-11-29T00:00:00Z'); // fixed so regenerated files only change when content does

const INK = rgb(0.13, 0.09, 0.1);
const SOFT = rgb(0.42, 0.36, 0.38);
const LINE = rgb(0.6, 0.56, 0.57);
const FAINT = rgb(0.8, 0.77, 0.78);
const PINK = rgb(0.85, 0.2, 0.41);
const M = 36;

mkdirSync(out, { recursive: true });

for (const g of games) {
  const c = PAGES[g.slug];
  const sh = c.sheet;
  const landscape = !!sh.landscape || sh.layout === 'roster';
  const [W, H] = landscape ? [792, 612] : [612, 792];
  const doc = await PDFDocument.create();
  const font = await doc.embedFont(StandardFonts.Helvetica);
  const bold = await doc.embedFont(StandardFonts.HelveticaBold);
  const page = doc.addPage([W, H]);
  const title = `${g.slug === 'custom' ? 'Custom' : g.slug === 'golf' ? 'Golf Card Game' : g.name} Score Sheet`;
  const url = `${SITE}/games/${g.slug}/`;

  doc.setTitle(title);
  doc.setAuthor('Our Valenversary');
  doc.setSubject(`Free printable ${g.name} score sheet from Game Night by Our Valenversary`);
  doc.setKeywords([g.name, 'score sheet', 'scorecard', 'printable', 'Game Night']);
  doc.setCreator('Game Night by Our Valenversary');
  doc.setProducer('Our Valenversary');
  doc.setCreationDate(STAMP);
  doc.setModificationDate(STAMP);

  /* ---------- drawing helpers (y is measured from the top of the page) ---------- */
  const Y = (y) => H - y;
  const fit = (text, f, size, max) => { while (size > 5 && f.widthOfTextAtSize(text, size) > max) size -= 0.25; return size; };
  function text(t, x, y, { f = font, size = 9, color = INK, max = 0, align = 'left' } = {}) {
    if (!t) return;
    const s = max ? fit(t, f, size, max) : size;
    const w = f.widthOfTextAtSize(t, s);
    const dx = align === 'center' ? -w / 2 : align === 'right' ? -w : 0;
    page.drawText(t, { x: x + dx, y: Y(y), size: s, font: f, color });
  }
  const line = (x1, y1, x2, y2, thickness = 0.5, color = LINE) =>
    page.drawLine({ start: { x: x1, y: Y(y1) }, end: { x: x2, y: Y(y2) }, thickness, color, lineCap: LineCapStyle.Butt });
  const box = (x, y, w, h, thickness = 0.5, color = LINE) =>
    page.drawRectangle({ x, y: Y(y + h), width: w, height: h, borderWidth: thickness, borderColor: color });
  const blank = (label, x, y, x2) => { text(label, x, y, { size: 8.5, color: SOFT }); const lw = font.widthOfTextAtSize(label, 8.5) + 4; line(x + lw, y + 1.5, x2, y + 1.5, 0.5, LINE); };

  /* ---------- header ---------- */
  text(title, M, M + 20, { f: bold, size: 22, max: W / 2 + 40 });
  text('Free printable score sheet  ·  Game Night by Our Valenversary', M, M + 35, { size: 8.5, color: SOFT });
  const fx = W - M - 230;
  if (sh.gameField) { blank('Game', fx, M + 8, W - M); blank('Date', fx, M + 26, fx + 112); blank('Place', fx + 120, M + 26, W - M); }
  else { blank('Date', fx, M + 14, fx + 112); blank('Place', fx + 120, M + 14, W - M); }
  line(M, M + 46, W - M, M + 46, 1.2, PINK);

  const top = M + 60;
  const footH = 112;
  const bottom = H - M - footH;

  /* ---------- table helpers ---------- */
  // Name box: a tall cell with a faint placeholder label.
  const nameCell = (x, y, w, h, label) => { box(x, y, w, h, 0.9, INK); text(label, x + 3, y + 7, { size: 5.5, color: SOFT, max: w - 6 }); };
  function grid({ x, y, cols, rows, rowH, labels, boldRows = [], groupEvery = 0, labelCols = 1 }) {
    // cols: array of widths. rows: count. labels: function(i) => string for first column.
    const w = cols.reduce((a, b) => a + b, 0);
    for (let i = 0; i <= rows; i++) {
      const yy = y + i * rowH;
      const heavy = boldRows.includes(i) || boldRows.includes(i - 1) || i === 0 || i === rows;
      line(x, yy, x + w, yy, heavy ? 0.9 : 0.4, heavy ? INK : LINE);
    }
    let xx = x;
    cols.forEach((cw, k) => {
      const heavy = k === 0 || (k >= labelCols && groupEvery && (k - labelCols) % groupEvery === 0);
      line(xx, y, xx, y + rows * rowH, heavy ? 0.9 : 0.4, heavy ? INK : LINE);
      xx += cw;
    });
    line(xx, y, xx, y + rows * rowH, 0.9, INK);
    for (let i = 0; i < rows; i++) {
      const t = labels(i);
      const b = boldRows.includes(i);
      text(t, x + 4, y + i * rowH + rowH / 2 + 3, { f: b ? bold : font, size: Math.min(9, rowH * 0.42), max: cols[0] - 7 });
    }
  }

  /* ---------- layouts ---------- */
  const tableW = W - 2 * M;
  const who = sh.playerLabel || 'Player';

  if (sh.layout === 'rounds') {
    const labelW = sh.labelWidth || 50;
    const cardsW = sh.cards ? 34 : 0;
    const subs = sh.sub;
    const groupW = (tableW - labelW - cardsW) / sh.players;
    const subW = groupW / subs.length;
    const totalRow = sh.totalRow ?? !subs.includes('Total');
    const rows = sh.rows + (totalRow ? 1 : 0);
    const nameH = 28, subH = subs.length > 1 ? 14 : 0;
    const rowH = Math.min(34, (bottom - top - nameH - subH) / rows);
    const gx = M + labelW + cardsW;
    // header cells
    text(sh.rowLabel, M + 4, top + nameH + subH - 5, { f: bold, size: 8, max: labelW - 6 });
    if (sh.cards) text('Cards', M + labelW + cardsW / 2, top + nameH + subH - 5, { f: bold, size: 7.5, align: 'center' });
    for (let p = 0; p < sh.players; p++) {
      nameCell(gx + p * groupW, top, groupW, nameH, `${who} ${p + 1}`);
      if (subH) subs.forEach((s, k) => text(s, gx + p * groupW + k * subW + subW / 2, top + nameH + 10, { f: bold, size: 7, align: 'center', max: subW - 3 }));
    }
    if (subH) line(gx, top + nameH + subH, M + tableW, top + nameH + subH, 0.4, LINE);
    if (subH) for (let p = 0; p < sh.players; p++) for (let k = 1; k < subs.length; k++) line(gx + p * groupW + k * subW, top + nameH, gx + p * groupW + k * subW, top + nameH + subH, 0.4, LINE);
    const cols = [labelW, ...(sh.cards ? [cardsW] : []), ...Array.from({ length: sh.players * subs.length }, () => subW)];
    const boldRows = [...(sh.totalRows || []), ...(totalRow ? [rows - 1] : [])];
    grid({ x: M, y: top + nameH + subH, cols, rows, rowH, boldRows, groupEvery: subs.length, labelCols: sh.cards ? 2 : 1,
      labels: (i) => (totalRow && i === rows - 1 ? 'Total' : sh.rowLabels ? sh.rowLabels(i) : String(i + 1)) });
  }

  if (sh.layout === 'yahtzee') {
    const R = [
      ['UPPER SECTION', '', 'section'], ['Ones', 'Add only 1s'], ['Twos', 'Add only 2s'], ['Threes', 'Add only 3s'], ['Fours', 'Add only 4s'], ['Fives', 'Add only 5s'], ['Sixes', 'Add only 6s'],
      ['Upper subtotal', 'Ones to Sixes', 'total'], ['Bonus', 'Score 35 if subtotal is 63+', 'total'], ['Upper total', 'Subtotal + bonus', 'total'],
      ['LOWER SECTION', '', 'section'], ['3 of a kind', 'Add all dice'], ['4 of a kind', 'Add all dice'], ['Full house', 'Score 25'], ['Small straight', 'Sequence of 4: score 30'], ['Large straight', 'Sequence of 5: score 40'],
      ['Yahtzee', '5 of a kind: score 50'], ['Chance', 'Add all dice'], ['Yahtzee bonus', '100 per extra Yahtzee'],
      ['Lower total', 'Lower section', 'total'], ['Upper total', 'From above', 'total'], ['GRAND TOTAL', 'Upper + lower', 'total'],
    ];
    const labelW = 104, howW = 122, nameH = 28;
    const pw = (tableW - labelW - howW) / sh.players;
    const rowH = Math.min(24, (bottom - top - nameH) / R.length);
    text('Category', M + 4, top + nameH - 6, { f: bold, size: 8 });
    text('How to score', M + labelW + 4, top + nameH - 6, { f: bold, size: 8 });
    for (let p = 0; p < sh.players; p++) nameCell(M + labelW + howW + p * pw, top, pw, nameH, `Player ${p + 1}`);
    const y0 = top + nameH;
    const cols = [labelW, howW, ...Array.from({ length: sh.players }, () => pw)];
    const boldRows = R.map((r, i) => (r[2] ? i : -1)).filter((i) => i >= 0);
    grid({ x: M, y: y0, cols, rows: R.length, rowH, boldRows, labels: (i) => R[i][0] });
    R.forEach((r, i) => {
      text(r[1], M + labelW + 4, y0 + i * rowH + rowH / 2 + 3, { size: 7.5, color: SOFT, max: howW - 8 });
    });
  }

  if (sh.layout === 'blocks') {
    // Team names across the top, then one small table per round.
    const nh = 18;
    const tw = tableW / sh.players;
    for (let p = 0; p < sh.players; p++) { text(`Team ${p + 1}`, M + p * tw, top + 8, { f: bold, size: 8 }); line(M + p * tw + 40, top + 9.5, M + (p + 1) * tw - 10, top + 9.5, 0.5, LINE); }
    const gap = 14, perRow = 2;
    const bw = (tableW - gap) / perRow;
    const rowsOfBlocks = Math.ceil(sh.blocks / perRow);
    const areaTop = top + nh + 8;
    const bh = (bottom - areaTop - gap * (rowsOfBlocks - 1)) / rowsOfBlocks;
    const labelW = 112;
    const teamW = (bw - labelW) / sh.players;
    for (let b = 0; b < sh.blocks; b++) {
      const bx = M + (b % perRow) * (bw + gap), by = areaTop + Math.floor(b / perRow) * (bh + gap);
      text(sh.blockLabel(b), bx, by + 10, { f: bold, size: 9.5, max: bw });
      const headH = 16, gy = by + 16;
      const rowH = (bh - 16 - headH) / sh.items.length;
      for (let p = 0; p < sh.players; p++) text(`Team ${p + 1}`, bx + labelW + p * teamW + teamW / 2, gy + 11, { f: bold, size: 7, align: 'center', max: teamW - 3 });
      grid({ x: bx, y: gy + headH, cols: [labelW, ...Array.from({ length: sh.players }, () => teamW)], rows: sh.items.length, rowH, boldRows: sh.totalItems, labels: (i) => sh.items[i] });
      line(bx, gy, bx + bw, gy, 0.9, INK);
      for (let p = 0; p <= sh.players; p++) line(bx + labelW + p * teamW, gy, bx + labelW + p * teamW, gy + headH, p === 0 || p === sh.players ? 0.9 : 0.4, p === 0 || p === sh.players ? INK : LINE);
    }
  }

  if (sh.layout === 'roster') {
    const nameW = 128, extraW = 40;
    const rw = (tableW - nameW - extraW * sh.extra.length) / sh.rounds;
    const h1 = 16, h2 = 14;
    const rowH = Math.min(32, (bottom - top - h1 - h2) / sh.players);
    const rx = M + nameW;
    for (let s = 0; s < sh.rounds / 6; s++) text(`Set ${s + 1}`, rx + (s * 6 + 3) * rw, top + 11, { f: bold, size: 8.5, align: 'center' });
    for (let r = 0; r < sh.rounds; r++) text(String((r % 6) + 1), rx + r * rw + rw / 2, top + h1 + 10, { f: bold, size: 7.5, align: 'center' });
    sh.extra.forEach((e, k) => text(e, rx + sh.rounds * rw + k * extraW + extraW / 2, top + h1 + 10, { f: bold, size: 7.5, align: 'center' }));
    text('Player', M + 4, top + h1 + 10, { f: bold, size: 8 });
    line(M, top, M + tableW, top, 0.9, INK);
    line(rx, top + h1, rx + sh.rounds * rw, top + h1, 0.4, LINE);
    const cols = [nameW, ...Array.from({ length: sh.rounds }, () => rw), ...sh.extra.map(() => extraW)];
    grid({ x: M, y: top + h1 + h2, cols, rows: sh.players, rowH, groupEvery: 6, labels: () => '' });
    for (let k = 0; k <= sh.rounds / 6; k++) line(rx + k * 6 * rw, top, rx + k * 6 * rw, top + h1 + h2, 0.9, INK);
    line(M, top, M, top + h1 + h2, 0.9, INK); line(M + tableW, top, M + tableW, top + h1 + h2, 0.9, INK);
    for (let k = 1; k < sh.extra.length; k++) line(rx + sh.rounds * rw + k * extraW, top + h1, rx + sh.rounds * rw + k * extraW, top + h1 + h2, 0.4, LINE);
    for (let r = 1; r < sh.rounds; r++) if (r % 6) line(rx + r * rw, top + h1, rx + r * rw, top + h1 + h2, 0.4, LINE);
  }

  /* ---------- footer: scoring reference, QR code, branding ---------- */
  const fy = H - M - footH + 12;
  const qr = encode(url, { ecc: 'M', border: 0 });
  const qs = 70, mod = qs / qr.size;
  const qx = W - M - qs, qy = fy + 4;
  for (let y = 0; y < qr.size; y++) for (let x = 0; x < qr.size; x++) {
    if (qr.data[y][x]) page.drawRectangle({ x: qx + x * mod, y: Y(qy + (y + 1) * mod), width: mod + 0.02, height: mod + 0.02, color: INK });
  }
  const capX = qx - 10;
  text('Scan to keep score', capX, qy + 12, { f: bold, size: 8.5, align: 'right' });
  text('on your phone, free', capX, qy + 23, { size: 8, align: 'right', color: SOFT });
  text(url.replace('https://', ''), capX, qy + 36, { size: 7.5, align: 'right', color: SOFT });
  text('Install the free Game Night app:', capX, qy + 52, { size: 7.5, align: 'right', color: SOFT });
  text('no ads, no sign-up, works offline.', capX, qy + 62, { size: 7.5, align: 'right', color: SOFT });

  const refMax = capX - 150 - M; // keep clear of the QR caption
  text(g.slug === 'custom' ? 'Notes' : 'Scoring reference', M, fy + 4, { f: bold, size: 8.5 });
  let ry = fy + 16;
  for (const r of sh.ref) {
    if (r) text(r, M, ry, { size: 7.6, color: INK, max: refMax });
    else line(M, ry + 1, M + refMax, ry + 1, 0.5, LINE);
    ry += 12;
  }
  if (g.slug !== 'custom') text('House rules vary. Agree on yours before you start.', M, ry, { size: 7, color: SOFT });

  const by = H - M - 10;
  line(M, by - 12, W - M, by - 12, 0.5, FAINT);
  text('Our Valenversary', M, by, { f: bold, size: 8, color: PINK });
  text(TAGLINE, M + bold.widthOfTextAtSize('Our Valenversary', 8) + 8, by, { size: 8, color: SOFT });
  text('Independent, unofficial score sheet. Not affiliated with or endorsed by any game publisher. Game names belong to their owners.', W - M, by, { size: 6, color: SOFT, align: 'right', max: W - 2 * M - 250 });

  writeFileSync(join(out, `${g.slug}-score-sheet.pdf`), await doc.save({ useObjectStreams: true }));
}
console.log(`Generated ${games.length} score sheets in public/games/scorecards/.`);
