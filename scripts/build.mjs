#!/usr/bin/env node
// Builds dist/ from the YAML under data/ and the templates in src/. No external services; deterministic output.
// Each entry in PAGES is one page: a data directory with the same file layout, rendered through the one template.
import fs from 'node:fs';
import path from 'node:path';
import { parse } from 'yaml';
import { execSync } from 'node:child_process';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const read = p => fs.readFileSync(path.join(root, p), 'utf8');
const PAGES = [
  { dir: 'data/home', out: '' },                             // landing page (static: cards linking to each map)
  { dir: 'data/web3', out: 'web3' },                         // Web3: three generations of the web
  { dir: 'data/taxonomy', out: 'taxonomy' },                 // Digital Asset Taxonomy
  { dir: 'data/networks', out: 'networks' },                 // Digital Asset Networks
  { dir: 'data/scenarios', out: 'scenarios' },               // scenario index (filterable list)
  { dir: 'data/scenarios/dvp-deposit-token-tmmf', out: 'scenarios/dvp-deposit-token-tmmf' }, // first scenario
  { dir: 'data/scenarios/event-contract-rate-decision', out: 'scenarios/event-contract-rate-decision' },
  { dir: 'data/scenarios/repo-deposit-token-bond', out: 'scenarios/repo-deposit-token-bond' },
  { dir: 'data/scenarios/agent-payments-x402', out: 'scenarios/agent-payments-x402' },
  { dir: 'data/scenarios/treasury-tmmf-sweep', out: 'scenarios/treasury-tmmf-sweep' },
  { dir: 'data/scenarios/payments-tokenized-currency', out: 'scenarios/payments-tokenized-currency' },
  { dir: 'data/scenarios/fx-pvp-tokenized-currencies', out: 'scenarios/fx-pvp-tokenized-currencies' },
  { dir: 'data/scenarios/securities-lending-tokenized', out: 'scenarios/securities-lending-tokenized' },
  { dir: 'data/scenarios/collateral-mobility-margin', out: 'scenarios/collateral-mobility-margin' },
  { dir: 'data/scenarios/fund-dealing-tokenized', out: 'scenarios/fund-dealing-tokenized' },
  { dir: 'data/scenarios/corporate-actions-tokenized', out: 'scenarios/corporate-actions-tokenized' },
  { dir: 'data/scenarios/stake-eth', out: 'scenarios/stake-eth' },
  { dir: 'data/scenarios/structured-note-autocallable', out: 'scenarios/structured-note-autocallable' },
  { dir: 'data/architecture', out: 'architecture' },         // Architecture: components of a digital asset team
  { dir: 'data/adoption', out: 'adoption' },                 // Adoption: eleven decentralization dials (was /decentralization/)
  { dir: 'data/privacy', out: 'privacy' },
  { dir: 'data/identity', out: 'identity' },
  { dir: 'data/interoperability', out: 'interoperability' },
  { dir: 'data/quantum', out: 'quantum' },
  { dir: 'data/quantum/algorithms', out: 'quantum/algorithms' },
  { dir: 'data/quantum/ledger', out: 'quantum/ledger' },
  { dir: 'data/quantum/roadmap', out: 'quantum/roadmap' },
  { dir: 'data/quantum/institution', out: 'quantum/institution' },
];
const NAV = parse(read('data/nav.yaml')).pages; // shared navigation; links are made relative per page
// Due diligence pages: every data/architecture/systems/<id>/system.yaml becomes a page at architecture/<id>.
// Contributors add a folder; there is no list to edit here.
const SYS_DIR = 'data/architecture/systems';
const SYSTEMS = fs.existsSync(path.join(root, SYS_DIR)) ? fs.readdirSync(path.join(root, SYS_DIR))
  .filter(d => fs.existsSync(path.join(root, SYS_DIR, d, 'system.yaml')))
  .map(d => Object.assign(parse(read(`${SYS_DIR}/${d}/system.yaml`)) || {}, { id: d, dir: `${SYS_DIR}/${d}`, out: `architecture/${d}` }))
  .sort((a, b) => (a.order ?? 999) - (b.order ?? 999) || a.id.localeCompare(b.id)) : [];
for (const s of SYSTEMS) PAGES.push({ dir: s.dir, out: s.out, sys: s });
const blurb = t => { const s = String(t).split(/(?<=\.) /)[0]; if (s.length <= 130) return s; const c = s.slice(0, 128); return c.slice(0, c.lastIndexOf(' ')).replace(/[,:;]$/, '') + '…'; };
const ARCH_SITE = (() => { let m; return () => m || (m = parse(read('data/architecture/site.yaml'))); })();
function ddqListHtml(out, except) {
  const G = ARCH_SITE().ddq?.groups || {};
  return `<div class="ei-ddq">${Object.entries(G).map(([g, label]) => { const list = SYSTEMS.filter(x => x.group === g && x.id !== except);
    return list.length ? `<section><h3>${esc(label)}</h3><ul>${list.map(x => `<li><a href="${relHref(out, x.out)}"><b>${esc(x.title)}</b><span>${esc(x.tagline || '')}</span><em>${qCount(x)}</em></a></li>`).join('')}</ul></section>` : ''; }).join('')}</div>`;
}
const ARCH = (() => { let m; return () => m || (m = parse(read('data/architecture/architecture.yaml'))); })();
const qCount = s => (s.sections || []).reduce((n, sec) => n + (sec.questions || []).length, 0);

// ---------- grid pages (kind: grid; owner, 25 November 2026, D59) ----------
// A grid of columns (left to right) and rows (top to bottom) in grid.yaml; each badge in badges.yaml names its `col`
// and `row` instead of x and y. A badge whose model each deployment chooses lists `span: [{ col, text }]`: on a wide
// screen a dashed bar runs across those columns, on a phone a dashed pill repeats the route in each one. Positions are
// computed here, so routes sit alphabetically within each cell; `short` names a route in its dashed pills on a phone. The result is handed to the Venn renderer as
// rectangular regions (outer box, row bands, column headers), so the panel, Focus on, legend and sections work as on
// every other Venn page. On a phone the grid is transposed: rows become two side-by-side strips, columns stacked bands.
const GRID_PILL = (name, k) => Math.round((String(name).length * 5.6 + 16) * k);
function loadGrid(dir, site, yml) {
  const G = yml('grid.yaml'), raw = yml('badges.yaml'), errors = [], where = f => `${dir}/${f}`;
  const cols = G.columns || [], rows = G.rows || [], K = site.pill_scale || 1;
  const ci = Object.fromEntries(cols.map((c, i) => [c.id, i])), ri = Object.fromEntries(rows.map((r, i) => [r.id, i]));
  const label = x => [].concat(x.label || []).join(' ');
  const lc = s => s.charAt(0).toLowerCase() + s.slice(1);
  const list = (raw.badges || []).map(b => Object.assign({ ticker: b.id }, b)).sort((a, b) => String(a.name).localeCompare(String(b.name), 'en', { sensitivity: 'base' }));
  for (const b of list) {
    if (!(b.col in ci)) errors.push(`${where('badges.yaml')}: "${b.id}" col "${b.col}" is not a column in grid.yaml`);
    if (!(b.row in ri)) errors.push(`${where('badges.yaml')}: "${b.id}" row "${b.row}" is not a row in grid.yaml`);
    if (b.x !== undefined || b.y !== undefined || b.circle) errors.push(`${where('badges.yaml')}: "${b.id}" is on a grid page: use col and row, not circle, x or y`);
    for (const s of b.span || []) if (!(s.col in ci) || s.col === b.col || !s.text) errors.push(`${where('badges.yaml')}: "${b.id}" span entries need another column and a text`);
  }
  const ok = list.filter(b => b.col in ci && b.row in ri);
  const palette = Object.assign({ outer: ['#f8f6f2', '#cfc9bd'], head: ['#ffffff', '#d8d2c6'] }, G.palette || {});
  const outerId = G.outer?.id || 'outer';
  const circles = { palette, containers: [outerId], children: { [outerId]: [...rows.map(r => r.id), ...cols.map(c => c.id)] }, inherit_status: {},
    circles: [Object.assign({ family: 'outer', path: '' }, G.outer, { id: outerId }),
      ...rows.map((r, i) => Object.assign({ family: r.family || (i ? 'row2' : 'row1'), path: G.rows_path || '' }, r)),
      ...cols.map(c => Object.assign({ family: 'head', path: G.columns_path || '' }, c))] };
  for (const f of ['row1', 'row2']) if (!palette[f]) palette[f] = f === 'row1' ? ['#efe9df', '#d6cfc2'] : ['#e2e8ea', '#9fb2ba'];
  // ---- wide geometry: a label column, then the columns; a row grows to fit its fullest cell plus one line per bar ----
  const W = 900, X0 = G.label_width || 180, CW = (W - 20 - X0) / cols.length, cx = i => X0 + CW * (i + 0.5);
  const wide = { canvas: { width: W }, circles: {}, annotations: [] }, narrow = { canvas: { width: 440 }, circles: {}, annotations: [] };
  wide.circles[outerId] = { t: 'rect', x: 10, y: 10, w: W - 20, r: 28, lx: W / 2, ly: 46, fs: 20, fw: 700 };
  cols.forEach((c, i) => { wide.circles[c.id] = { t: 'rect', x: X0 + CW * i + 6, y: 64, w: CW - 12, h: 84, r: 14, lx: cx(i), ly: 94, fs: 18, fw: 700, suby: 136 }; });
  if (G.arrow) wide.annotations.push({ kind: 'line', path: `M${X0 + 6} 164 L${W - 26} 164 M${W - 33} 160 L${W - 26} 164 L${W - 33} 168`, color: '#b9b2a5',
    labels: [{ x: W - 30, y: 158, text: G.arrow, anchor: 'end', size: 10.5, color: '#615f5a' }] });
  const pos = {}, posN = {};
  let y = 176;
  rows.forEach((r, j) => {
    const inRow = ok.filter(b => b.row === r.id), plain = inRow.filter(b => !b.span), bars = inRow.filter(b => b.span);
    const n = Math.max(0, ...cols.map(c => plain.filter(b => b.col === c.id).length));
    const h = Math.max(120, 30 + n * 40 + bars.length * 44 + 12);
    wide.circles[r.id] = { t: 'rect', x: 20, y, w: W - 40, h, r: 14, lx: 20 + (X0 - 20) / 2, ly: y + 32, fs: 17, fw: 700, suby: y + 32 + 2 * 17 * 1.15 + 4 };
    cols.forEach((c, i) => plain.filter(b => b.col === c.id).forEach((b, k) => { pos[b.id] = { x: Math.round(cx(i) - (b.family ? 6 : 0)), y: y + 34 + k * 40 }; }));
    bars.forEach((b, k) => { const yy = y + 34 + n * 40 + k * 44 + 4;
      pos[b.id] = { x: Math.round(cx(ci[b.col])), y: yy, span: b.span.map(s => ({ x: Math.round(cx(ci[s.col])), y: yy, text: s.text })) }; });
    y += h + 10;
  });
  const top = 176, bottom = y - 10;
  for (let i = 0; i <= cols.length - 1; i++) wide.annotations.push({ kind: 'line', path: `M${X0 + CW * i} ${top + 8} L${X0 + CW * i} ${bottom - 8}`, color: '#d8d2c6', dash: '4 4' });
  wide.canvas.height = bottom + 20; wide.circles[outerId].h = bottom + 10 - 10;
  // ---- phone geometry: rows side by side as strips, columns as stacked bands; a bar becomes a dashed pill per column ----
  const NW = 440, SW = (NW - 24 - 6 * (rows.length - 1)) / rows.length, sx = j => 12 + j * (SW + 6) + SW / 2;
  narrow.circles[outerId] = { t: 'rect', x: 6, y: 6, w: NW - 12, r: 22, lx: NW / 2, ly: 36, fs: 18, fw: 700 };
  let ny = 130; const ghosts = {};
  ok.filter(b => b.span).forEach(b => b.span.forEach(s => { (ghosts[`${s.col}|${b.row}`] = ghosts[`${s.col}|${b.row}`] || []).push({ b, s }); }));
  cols.forEach((c, i) => {
    narrow.circles[c.id] = { t: 'rect', x: 12, y: ny, w: NW - 24, h: 68, r: 12, lx: NW / 2, ly: ny + 24, fs: 15, fw: 700, suby: ny + 58 };
    let most = 0;
    rows.forEach((r, j) => {
      const here = ok.filter(b => b.col === c.id && b.row === r.id), gh = ghosts[`${c.id}|${r.id}`] || [];
      here.forEach((b, k) => { posN[b.id] = Object.assign(posN[b.id] || {}, { x: Math.round(sx(j) - (b.family ? 6 : 0)), y: ny + 68 + 26 + k * 38 }); });
      gh.forEach(({ b, s }, k) => { (posN[b.id] = posN[b.id] || {}).span = (posN[b.id].span || []).concat([{ x: Math.round(sx(j)), y: ny + 68 + 26 + (here.length + k) * 38, text: `${b.short || b.name}, ${s.text}` }]); });
      most = Math.max(most, here.length + gh.length);
    });
    ny += 68 + 16 + Math.max(1, most) * 38 + 10;
  });
  rows.forEach((r, j) => { narrow.circles[r.id] = { t: 'rect', x: 12 + j * (SW + 6), y: 54, w: SW, h: ny - 54, r: 14, lx: sx(j), ly: 80, fs: 15, fw: 700, suby: 116 }; });
  narrow.canvas.height = ny + 12; narrow.circles[outerId].h = ny + 6 - 6;
  // ---- badges: the row is the region a badge sits in; `where` names its cell for the panel ----
  const tokens = { tokens: ok.map(b => {
    const p = pos[b.id], c = cols[ci[b.col]], r = rows[ri[b.row]];
    const also = (b.span || []).map(s => lc(label(cols[ci[s.col]])));
    return Object.assign({}, b, { circle: b.row, x: p.x, y: p.y, span: p.span || null,
      column: { x: posN[b.id].x, y: posN[b.id].y, span: posN[b.id].span || null },
      where: `${label(c)}${also.length ? ` (configurable: also ${also.join(' or ')})` : ''}; ${lc(label(r))}` }); }) };
  return { dir, site, circles, layout: wide, alt: narrow, tokens, lenses: [], grid: true, gridErrors: errors };
}

// ---------- load ----------
function load(dir) {
  const yml = p => parse(read(path.join(dir, p)));
  const site = yml('site.yaml');
  if (site.kind === 'grid') return loadGrid(dir, site, yml);
  if (site.kind === 'static') return { dir, site, static: true };
  // index pages list scenarios with filters; scenario pages hold one scenario (actors, steps, tokens, standards)
  if (site.kind === 'index') return { dir, site, index: true };
  if (site.kind === 'architecture') return { dir, site, arch: true, map: yml('architecture.yaml'), layout: yml('layout.yaml'), overview: yml('overview.yaml') };
  // the public mirror's Architecture page: the areas only, each linking to ethereuminstitutional.org (scripts/public-trim.mjs)
  if (site.kind === 'architecture-overview') return { dir, site, archOverview: true };
  if (site.kind === 'scenario') return { dir, site, scenario: true, sc: yml('scenario.yaml') };
  // radial pages: concentric rings (rings.yaml) cut into theme wedges (themes.yaml) around a hub; geometry in layout.yaml
  // gauges pages use the radial data files (rings = levels, themes = properties, lenses) with a dial per property
  if (site.kind === 'radial' || site.kind === 'gauges') {
    const lensDir = path.join(root, dir, 'lenses');
    const lenses = fs.existsSync(lensDir) ? fs.readdirSync(lensDir).filter(f => f.endsWith('.yaml')).sort().map(f => parse(fs.readFileSync(path.join(lensDir, f), 'utf8'))) : [];
    const layout = fs.existsSync(path.join(root, dir, 'layout.yaml')) ? yml('layout.yaml') : null;
    return { dir, site, radial: true, gauges: site.kind === 'gauges', rings: yml('rings.yaml'), themes: yml('themes.yaml'), layout, lenses };
  }
  const circles = yml('circles.yaml'), layout = yml('layout.yaml');
  // a second geometry for narrow screens (the Taxonomy column): same circles, badges and lenses, other positions
  const alt = fs.existsSync(path.join(root, dir, 'layout-column.yaml')) ? yml('layout-column.yaml') : null;
  // badges: tokens.yaml (ticker chips) or networks.yaml (named pills); either way each badge has a `ticker` key
  const badgeFile = ['tokens.yaml', 'networks.yaml', 'badges.yaml'].find(f => fs.existsSync(path.join(root, dir, f)));
  const raw = badgeFile ? yml(badgeFile) : {};
  const tokens = { tokens: (raw.tokens || raw.networks || raw.badges || []).map(t => Object.assign({ ticker: t.ticker || t.id }, t)) };
  const lensDir = path.join(root, dir, 'lenses');
  const lenses = fs.existsSync(lensDir) ? fs.readdirSync(lensDir).filter(f => f.endsWith('.yaml')).sort()
    .map(f => parse(fs.readFileSync(path.join(lensDir, f), 'utf8'))) : [];
  return { dir, circles, layout, alt, tokens, site, lenses };
}

// ---------- validation ----------
// glance: the fact rows of a network's At a glance chart; keys must be listed in site.yaml `glance_facts`, and an
// `ethbeat` link must also be one of the entry's own sources (cite only what was fetched)
function checkGlance(entries, site, where, errors) {
  const keys = new Set((site.glance_facts || []).map(f => f.key).concat(['ethbeat']));
  for (const e of entries) {
    if (!e.glance) continue;
    for (const k of Object.keys(e.glance)) if (!keys.has(k)) errors.push(`${where} ${e.id}: glance key "${k}" is not in site.yaml glance_facts`);
    if (e.glance.ethbeat && !(e.sources || []).some(x => x.url === e.glance.ethbeat)) errors.push(`${where} ${e.id}: glance.ethbeat must also be one of its sources`);
    if (e.glance.ethbeat && !e.glance.stage) errors.push(`${where} ${e.id}: glance.ethbeat needs glance.stage`);
  }
}
// lens colors: red, amber and green are reserved for meaning (negative, caution, positive) and must use the exact
// tokens below; every other color must be a neutral hue. Colors within one lens must stay distinguishable.
const SEMANTIC = { '#c81e1e': 'red', '#d97706': 'amber', '#15803d': 'green' };
const MIN_DE = 20;
const hsl = h => { const [r, g, b] = [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255), mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn;
  const hue = d === 0 ? 0 : mx === r ? 60 * (((g - b) / d) % 6) : mx === g ? 60 * ((b - r) / d + 2) : 60 * ((r - g) / d + 4);
  return [(hue + 360) % 360, d === 0 ? 0 : d / (1 - Math.abs(mx + mn - 1))]; };
const isSignal = h => { const [hue, sat] = hsl(h); return sat > 0.25 && (hue < 65 || hue > 330 || (hue >= 65 && hue < 178)); };
const lab = h => {
  const [r, g, b] = [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255).map(c => c > 0.04045 ? ((c + 0.055) / 1.055) ** 2.4 : c / 12.92);
  const f = t => t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116;
  const [x, y, z] = [(r * 0.4124 + g * 0.3576 + b * 0.1805) / 0.95047, r * 0.2126 + g * 0.7152 + b * 0.0722, (r * 0.0193 + g * 0.1192 + b * 0.9505) / 1.08883].map(f);
  return [116 * y - 16, 500 * (x - y), 200 * (y - z)];
};
const deltaE = (h1, h2) => { // CIEDE2000
  const [L1, a1, b1] = lab(h1), [L2, a2, b2] = lab(h2), rad = Math.PI / 180;
  const Cb = (Math.hypot(a1, b1) + Math.hypot(a2, b2)) / 2, G = 0.5 * (1 - Math.sqrt(Cb ** 7 / (Cb ** 7 + 25 ** 7)));
  const A1 = a1 * (1 + G), A2 = a2 * (1 + G), C1 = Math.hypot(A1, b1), C2 = Math.hypot(A2, b2);
  const H1 = (Math.atan2(b1, A1) / rad + 360) % 360, H2 = (Math.atan2(b2, A2) / rad + 360) % 360;
  let dh = H2 - H1; if (Math.abs(dh) > 180) dh -= Math.sign(dh) * 360;
  const dH = 2 * Math.sqrt(C1 * C2) * Math.sin(dh * rad / 2), Lb = (L1 + L2) / 2, Cp = (C1 + C2) / 2;
  let hb = (H1 + H2) / 2; if (Math.abs(H1 - H2) > 180) hb += 180;
  const T = 1 - 0.17 * Math.cos((hb - 30) * rad) + 0.24 * Math.cos(2 * hb * rad) + 0.32 * Math.cos((3 * hb + 6) * rad) - 0.2 * Math.cos((4 * hb - 63) * rad);
  const SL = 1 + 0.015 * (Lb - 50) ** 2 / Math.sqrt(20 + (Lb - 50) ** 2), SC = 1 + 0.045 * Cp, SH = 1 + 0.015 * Cp * T;
  const RT = -2 * Math.sqrt(Cp ** 7 / (Cp ** 7 + 25 ** 7)) * Math.sin(60 * Math.exp(-(((hb - 275) / 25) ** 2)) * rad);
  return Math.sqrt(((L2 - L1) / SL) ** 2 + ((C2 - C1) / SC) ** 2 + (dH / SH) ** 2 + RT * ((C2 - C1) / SC) * (dH / SH));
};

function validateStatic({ dir, site }) {
  const errors = [], where = f => `${dir}/${f}`;
  for (const k of ['title', 'eyebrow', 'intro', 'footnote']) if (!site[k]) errors.push(`${where('site.yaml')}: missing "${k}"`);
  if (!site.heading?.text) errors.push(`${where('site.yaml')}: missing heading.text`);
  for (const c of [...(site.cards || []), ...(site.groups || []).flatMap(g => g.cards || [])]) {
    if (!NAV.some(n => n.path === c.path) && !PAGES.some(p => p.out === c.path)) errors.push(`${where('site.yaml')}: card path "${c.path}" is not a page`);
    if (!c.title || !c.text) errors.push(`${where('site.yaml')}: every card needs a title and text`);
    if (c.icon && !GLYPHS[c.icon]) errors.push(`${where('site.yaml')}: card "${c.title}" names unknown icon "${c.icon}"`);
  }
  if (site.contribute && !/^https:\/\/github\.com\/[\w.-]+\/[\w.-]+$/.test(site.contribute.repo || '')) errors.push(`${where('site.yaml')}: contribute.repo must be a https://github.com/<owner>/<repo> URL`);
  for (const sec of site.sections || []) { if (!sec.title) errors.push(`${where('site.yaml')}: every section needs a title`);
    for (const it of sec.items || []) { if (!it.title || !it.text) errors.push(`${where('site.yaml')}: section "${sec.title}" items need title and text`);
      if (it.more && !/^https?:\/\//.test(it.more.url || '')) errors.push(`${where('site.yaml')}: "more" on "${it.title}" needs a URL`);
      if (it.figure && (!FIGURES[it.figure.svg] || !it.figure.alt)) errors.push(`${where('site.yaml')}: figure on "${it.title}" needs an svg in a figures/ folder and alt text`);
      for (const x of it.sources || []) if (!x.title || !/^https?:\/\//.test(x.url || '')) errors.push(`${where('site.yaml')}: source on "${it.title}" needs a title and a URL`); } }
  return errors;
}
const LEGEND_KINDS = ['pill', 'mark', 'rings', 'expand', 'span', 'family'];
function validateRadial({ dir, site, rings, themes, layout, lenses, gauges }) {
  const errors = [], where = f => `${dir}/${f}`;
  for (const k of ['title', 'eyebrow', 'intro', 'footnote']) if (!site[k]) errors.push(`${where('site.yaml')}: missing "${k}"`);
  if (!site.heading?.text) errors.push(`${where('site.yaml')}: missing heading.text`);
  if (site.contribute && !/^https:\/\/github\.com\/[\w.-]+\/[\w.-]+$/.test(site.contribute.repo || '')) errors.push(`${where('site.yaml')}: contribute.repo must be a https://github.com/<owner>/<repo> URL`);
  for (const l of site.legend || []) if (!LEGEND_KINDS.includes(l.kind) || !l.text) errors.push(`${where('site.yaml')}: legend items need kind (${LEGEND_KINDS.join(' | ')}) and text`);
  const R = rings.rings || [], T = themes.themes || [];
  if (R.length < 2) errors.push(`${where('rings.yaml')}: needs at least two rings (inner to outer)`);
  if (!T.length) errors.push(`${where('themes.yaml')}: needs at least one theme`);
  const ringIds = new Set(R.map(r => r.id));
  if (ringIds.size !== R.length) errors.push(`${where('rings.yaml')}: duplicate ring ids`);
  for (const r of R) for (const k of ['id', 'label', 'sub', 'desc', 'fill', 'stroke']) if (!r[k]) errors.push(`${where('rings.yaml')}: ring "${r.id || '?'}" needs "${k}"`);
  if (!gauges) {
    for (const r of R) if (typeof layout.rings?.[r.id]?.r !== 'number') errors.push(`${where('layout.yaml')}: rings.${r.id}.r (outer radius) must be a number`);
  for (const id of Object.keys(layout.rings || {})) if (!ringIds.has(id)) errors.push(`${where('layout.yaml')}: geometry for unknown ring "${id}"`);
  const radii = R.map(r => layout.rings?.[r.id]?.r).filter(v => typeof v === 'number');
  if (radii.some((v, i) => i ? v <= radii[i - 1] : v <= (layout.hub || 0))) errors.push(`${where('layout.yaml')}: ring radii must increase from the hub outwards`);
  for (const k of ['cx', 'cy', 'hub']) if (typeof layout[k] !== 'number') errors.push(`${where('layout.yaml')}: "${k}" must be a number`);
  if (!layout.canvas?.width || !layout.canvas?.height) errors.push(`${where('layout.yaml')}: canvas needs width and height`);
  }
  if (site.default_lens && !(lenses || []).some(L => L.id === site.default_lens)) errors.push(`${where('site.yaml')}: default_lens "${site.default_lens}" is not a lens id`);
  for (const st of site.stats?.items || []) { if (!st.label || !st.value || !st.text) errors.push(`${where('site.yaml')}: every stats item needs label, value and text`);
    for (const x of st.sources || []) if (!x.title || !/^https?:\/\//.test(x.url || '')) errors.push(`${where('site.yaml')}: source on stat "${st.label}" needs a title and a URL`); }
  const themeIds = new Set(T.map(t => t.id));
  if (themeIds.size !== T.length) errors.push(`${where('themes.yaml')}: duplicate theme ids`);
  for (const t of T) {
    for (const k of ['id', 'label', 'desc']) if (!t[k]) errors.push(`${where('themes.yaml')}: theme "${t.id || '?'}" needs "${k}"`);
    if (t.weight !== undefined && !(typeof t.weight === 'number' && t.weight >= 0)) errors.push(`${where('themes.yaml')}: theme "${t.id}" weight must be a non-negative number`);
    for (const r of R) {
      const c = t.cells?.[r.id];
      if (!c) { errors.push(`${where('themes.yaml')}: theme "${t.id}" has no cell for ring "${r.id}"`); continue; }
      if (!c.name || !c.desc) errors.push(`${where('themes.yaml')}: cell ${t.id}.${r.id} needs a name and a desc`);
      for (const k of Object.keys(c)) if (!['name', 'sub', 'lines', 'sub_lines', 'desc', 'mark', 'sources'].includes(k)) errors.push(`${where('themes.yaml')}: cell ${t.id}.${r.id} has unknown key "${k}" (a comma inside an unquoted flow value?)`);
      if (c.mark && !/^[A-Z]{2,4}$/.test(c.mark)) errors.push(`${where('themes.yaml')}: cell ${t.id}.${r.id} mark must be 2 to 4 capital letters`);
    }
    for (const id of Object.keys(t.cells || {})) if (!ringIds.has(id)) errors.push(`${where('themes.yaml')}: theme "${t.id}" has a cell for unknown ring "${id}"`);
  }
  // lenses on a radial page: `cells` maps every theme to the ring where the lens lands; `notes` keyed by theme
  for (const L of lenses || []) {
    const lw = where(`lenses/${L.id || '?'}.yaml`);
    for (const k of ['id', 'name', 'color', 'intro']) if (!L[k]) errors.push(`${lw}: missing "${k}"`);
    if (L.order !== undefined && typeof L.order !== 'number') errors.push(`${lw}: order must be a number`);
    for (const [t, r] of Object.entries(L.cells || {})) {
      if (!themeIds.has(t)) errors.push(`${lw}: cells names unknown theme "${t}"`);
      if (!ringIds.has(r)) errors.push(`${lw}: cells.${t} names unknown ring "${r}"`);
    }
    for (const t of T) if (!(L.cells || {})[t.id]) errors.push(`${lw}: no cell for theme "${t.id}"`);
    for (const t of Object.keys(L.notes || {})) if (!themeIds.has(t)) errors.push(`${lw}: note for unknown theme "${t}"`);
    for (const t of Object.keys(L.readings || {})) if (!themeIds.has(t)) errors.push(`${lw}: reading for unknown theme "${t}"`);
    for (const t of Object.keys(L.verdicts || {})) if (!themeIds.has(t)) errors.push(`${lw}: verdict for unknown theme "${t}"`);
    if (/^#[0-9a-f]{6}$/i.test(L.color || '') && isSignal(L.color) && !SEMANTIC[L.color.toLowerCase()]) errors.push(`${lw}: colour ${L.color} reads as red, amber or green; use a neutral hue`);
    for (const s of L.sources || []) if (!s.title || !/^https?:\/\//.test(s.url || '')) errors.push(`${lw}: every source needs a title and a URL`);
  }
  for (const sec of site.sections || []) {
    if (!sec.title) errors.push(`${where('site.yaml')}: every section needs a title`);
    for (const it of sec.items || []) { if (!it.title || !it.text) errors.push(`${where('site.yaml')}: section "${sec.title}" items need title and text`);
      for (const s of it.sources || []) if (!s.title || !/^https?:\/\//.test(s.url || '')) errors.push(`${where('site.yaml')}: source on "${it.title}" needs a title and a URL`); }
  }
  const sourced = [...R, ...T.flatMap(t => Object.entries(t.cells || {}).map(([k, c]) => Object.assign({ id: `${t.id}.${k}` }, c)))];
  for (const x of sourced) for (const s of x.sources || []) if (!s.title || !/^https?:\/\//.test(s.url || '')) errors.push(`${where('data')}: source on "${x.id}" needs a title and a URL`);
  return errors;
}
const SRC_OK = (errors, where, owner, srcs) => { for (const x of srcs || []) if (!x.title || !/^https?:\/\//.test(x.url || '')) errors.push(`${where}: source on "${owner}" needs a title and a URL`); };
// Pictograms for scenarios: one family, ink strokes on paper, 96x56 viewBox. A disc is a token (plain = money, with a
// rising line = a yielding asset); a loop with a padlock is one atomic transaction; a box is a fund, vault or account.
const PART = {
  disc: (x, y, r, yieldLine) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#f8f6f2" stroke="#14130f" stroke-width="2"/>` + (yieldLine ? `<path d="M${x - r * 0.55} ${y + r * 0.35}L${x - r * 0.1} ${y - r * 0.05}L${x + r * 0.15} ${y + r * 0.2}L${x + r * 0.55} ${y - r * 0.4}" fill="none" stroke="#14130f" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>` : `<path d="M${x - r * 0.45} ${y}H${x + r * 0.45}" stroke="#14130f" stroke-width="2" stroke-linecap="round"/>`),
  lock: (x, y) => `<rect x="${x - 6}" y="${y - 3}" width="12" height="10" rx="2" fill="#14130f"/><path d="M${x - 3.5} ${y - 3}V${y - 6}a3.5 3.5 0 0 1 7 0V${y - 3}" fill="none" stroke="#14130f" stroke-width="2"/>`,
  arrow: (x1, y1, x2, y2, dashed) => `<path d="M${x1} ${y1}L${x2} ${y2}" stroke="#14130f" stroke-width="2" fill="none"${dashed ? ' stroke-dasharray="4 3"' : ''} marker-end="url(#ia)"/>`,
  loop: dashedBack => `<path d="M36 20C44 8 52 8 60 20" fill="none" stroke="#14130f" stroke-width="2" marker-end="url(#ia)"/><path d="M60 36C52 48 44 48 36 36" fill="none" stroke="#14130f" stroke-width="2"${dashedBack ? ' stroke-dasharray="4 3"' : ''} marker-end="url(#ia)"/>`,
};
const ICON_DEFS = '<defs><marker id="ia" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="#14130f"/></marker></defs>';
const GLYPHS = {
  // Identity group headings (owner, 16 November 2026): a check reaching the ledger; where identity comes from; privacy
  // with liquidity; compliance
  onledger: () => `<rect x="8" y="14" width="32" height="26" rx="4" fill="#f8f6f2" stroke="#14130f" stroke-width="2"/><circle cx="17" cy="24" r="4" fill="#f8f6f2" stroke="#14130f" stroke-width="2"/><path d="M11 35C12 31 22 31 23 35" fill="none" stroke="#14130f" stroke-width="2" stroke-linecap="round"/><path d="M28 22H35M28 29H35" stroke="#14130f" stroke-width="2" stroke-linecap="round"/><path d="M44 27H56" stroke="#14130f" stroke-width="2" marker-end="url(#ia)"/><rect x="61" y="8" width="28" height="11" rx="3" fill="#f8f6f2" stroke="#14130f" stroke-width="2"/><rect x="61" y="22" width="28" height="11" rx="3" fill="#14130f" stroke="#14130f" stroke-width="2"/><rect x="61" y="36" width="28" height="11" rx="3" fill="#f8f6f2" stroke="#14130f" stroke-width="2"/><path d="M69 27.5L73 31L81 24" fill="none" stroke="#f8f6f2" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>`,
  sources: () => `<path d="M8 20L19 12L30 20Z" fill="#f8f6f2" stroke="#14130f" stroke-width="2" stroke-linejoin="round"/><rect x="10" y="20" width="18" height="14" fill="#f8f6f2" stroke="#14130f" stroke-width="2"/><path d="M15 24V30M19 24V30M23 24V30" stroke="#14130f" stroke-width="2"/><rect x="39" y="8" width="18" height="24" rx="3" fill="#f8f6f2" stroke="#14130f" stroke-width="2"/><circle cx="48" cy="17" r="4" fill="#f8f6f2" stroke="#14130f" stroke-width="2"/><path d="M43 26H53" stroke="#14130f" stroke-width="2" stroke-linecap="round"/><circle cx="72" cy="18" r="6" fill="#f8f6f2" stroke="#14130f" stroke-width="2"/><path d="M78 18H90M86 18V23" stroke="#14130f" stroke-width="2" stroke-linecap="round"/><path d="M20 36L44 46M48 34V44M72 26L52 46" stroke="#14130f" stroke-width="2" stroke-linecap="round"/><circle cx="48" cy="48" r="5" fill="#14130f"/>`,
  privliq: () => `<rect x="10" y="24" width="28" height="22" rx="4" fill="#f8f6f2" stroke="#14130f" stroke-width="2"/><path d="M16 24V18C16 9 32 9 32 18V24" fill="none" stroke="#14130f" stroke-width="2"/><circle cx="24" cy="33" r="3" fill="#14130f"/><path d="M24 35V40" stroke="#14130f" stroke-width="2" stroke-linecap="round"/><path d="M48 18V42C48 46 51 49 55 49H81C85 49 88 46 88 42V18" fill="none" stroke="#14130f" stroke-width="2" stroke-linecap="round"/><path d="M52 28C56 25 60 25 64 28S72 31 76 28S82 25 84 27M52 37C56 34 60 34 64 37S72 40 76 37S82 34 84 36" fill="none" stroke="#14130f" stroke-width="2" stroke-linecap="round"/>`,
  compliance: () => `<rect x="30" y="8" width="36" height="44" rx="4" fill="#f8f6f2" stroke="#14130f" stroke-width="2"/><rect x="40" y="4" width="16" height="8" rx="2" fill="#14130f"/><path d="M36 22L40 26L46 19M36 36L40 40L46 33" fill="none" stroke="#14130f" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path d="M51 23H60M51 37H60" stroke="#14130f" stroke-width="2" stroke-linecap="round"/>`,
  dvp: () => PART.disc(22, 28, 14) + PART.disc(74, 28, 14, true) + PART.loop() + PART.lock(48, 29),
  pvp: () => PART.disc(22, 28, 14) + PART.disc(74, 28, 14) + PART.loop() + PART.lock(48, 29),
  // event contract (owner, 25 November 2026): cash in, a card with the two outcomes, one paid and one not
  event: () => PART.disc(20, 28, 13) + PART.arrow(36, 28, 52, 28) + `<rect x="56" y="10" width="34" height="36" rx="5" fill="#f8f6f2" stroke="#14130f" stroke-width="2"/><path d="M62 22L66 26L72 18" fill="none" stroke="#14130f" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path d="M62 32L70 40M70 32L62 40" stroke="#14130f" stroke-width="2" stroke-linecap="round"/><path d="M76 22H84M76 36H84" stroke="#14130f" stroke-width="2" stroke-linecap="round"/>`,
  pay: () => PART.disc(22, 28, 14) + PART.arrow(40, 28, 68, 28) + `<rect x="72" y="16" width="20" height="24" rx="4" fill="#f8f6f2" stroke="#14130f" stroke-width="2"/>`,
  treasury: () => PART.disc(22, 28, 14) + PART.arrow(40, 22, 58, 22) + PART.arrow(58, 34, 40, 34) + PART.disc(74, 28, 14, true),
  repo: () => PART.disc(22, 28, 14) + PART.disc(74, 28, 14, true) + PART.loop(true) + `<circle cx="48" cy="28" r="7" fill="#f8f6f2" stroke="#14130f" stroke-width="2"/><path d="M48 24V28H51" fill="none" stroke="#14130f" stroke-width="2" stroke-linecap="round"/>`,
  collateral: () => `<path d="M48 6L70 14V28C70 40 60 48 48 52C36 48 26 40 26 28V14Z" fill="#f8f6f2" stroke="#14130f" stroke-width="2" stroke-linejoin="round"/>` + PART.disc(48, 29, 11, true),
  lending: () => PART.disc(22, 28, 14, true) + PART.arrow(40, 22, 70, 22) + PART.arrow(70, 34, 40, 34, true) + `<rect x="74" y="16" width="18" height="24" rx="4" fill="#f8f6f2" stroke="#14130f" stroke-width="2"/>`,
  subscribe: () => PART.disc(20, 28, 13) + PART.arrow(36, 28, 52, 28) + `<rect x="56" y="12" width="34" height="32" rx="5" fill="#f8f6f2" stroke="#14130f" stroke-width="2"/><path d="M63 20H83M63 28H83M63 36H77" stroke="#14130f" stroke-width="2" stroke-linecap="round"/>`,
  // structured note (owner, 13 December 2026): cash in, a term sheet with a payoff that is flat above a dashed barrier
  // and falls below it
  note: () => PART.disc(20, 28, 13) + PART.arrow(36, 28, 52, 28) + `<rect x="56" y="10" width="34" height="36" rx="5" fill="#f8f6f2" stroke="#14130f" stroke-width="2"/><path d="M60 30H86" stroke="#14130f" stroke-width="1.5" stroke-dasharray="3 2"/><path d="M62 40L70 30L72 20H84" fill="none" stroke="#14130f" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>`,
  corporate: () => `<rect x="30" y="8" width="36" height="22" rx="4" fill="#f8f6f2" stroke="#14130f" stroke-width="2"/><path d="M38 15H58M38 22H52" stroke="#14130f" stroke-width="2" stroke-linecap="round"/>` + PART.arrow(40, 32, 26, 46) + PART.arrow(48, 32, 48, 46) + PART.arrow(56, 32, 70, 46),
  // landing-page tiles
  web3: () => `<circle cx="48" cy="30" r="24" fill="#f8f6f2" stroke="#14130f" stroke-width="2"/><circle cx="48" cy="33" r="16" fill="#f8f6f2" stroke="#14130f" stroke-width="2"/><circle cx="48" cy="36" r="8" fill="#14130f"/>`,
  taxonomy: () => `<circle cx="36" cy="24" r="16" fill="#f8f6f2" fill-opacity=".7" stroke="#14130f" stroke-width="2"/><circle cx="60" cy="24" r="16" fill="#f8f6f2" fill-opacity=".7" stroke="#14130f" stroke-width="2"/><circle cx="48" cy="38" r="16" fill="#f8f6f2" fill-opacity=".7" stroke="#14130f" stroke-width="2"/>`,
  networks: () => `<path d="M24 40L48 14L72 40M24 40H72M48 14V40" stroke="#14130f" stroke-width="2" fill="none"/><circle cx="24" cy="40" r="7" fill="#f8f6f2" stroke="#14130f" stroke-width="2"/><circle cx="72" cy="40" r="7" fill="#f8f6f2" stroke="#14130f" stroke-width="2"/><circle cx="48" cy="14" r="7" fill="#14130f"/><circle cx="48" cy="40" r="7" fill="#f8f6f2" stroke="#14130f" stroke-width="2"/>`,
  decentralization: () => `<path d="M18 44A30 30 0 0 1 78 44" fill="none" stroke="#14130f" stroke-width="6" stroke-linecap="round"/><path d="M48 44L66 22" stroke="#14130f" stroke-width="3" stroke-linecap="round"/><circle cx="48" cy="44" r="5" fill="#14130f"/>`,
  scenarios: () => PART.disc(20, 28, 12) + PART.arrow(34, 28, 50, 28) + PART.disc(64, 28, 12, true) + `<path d="M12 46H88" stroke="#14130f" stroke-width="2" stroke-dasharray="4 4"/>`,
  privacy: () => `<path d="M48 6L70 14V28C70 40 60 48 48 52C36 48 26 40 26 28V14Z" fill="#f8f6f2" stroke="#14130f" stroke-width="2" stroke-linejoin="round"/><path d="M36 29C40 23 56 23 60 29C56 35 40 35 36 29Z" fill="none" stroke="#14130f" stroke-width="2"/><circle cx="48" cy="29" r="3" fill="#14130f"/><path d="M38 38L58 20" stroke="#14130f" stroke-width="2" stroke-linecap="round"/>`,
  identity: () => `<rect x="18" y="12" width="60" height="34" rx="6" fill="#f8f6f2" stroke="#14130f" stroke-width="2"/><circle cx="34" cy="26" r="6" fill="#f8f6f2" stroke="#14130f" stroke-width="2"/><path d="M26 40C28 34 40 34 42 40" fill="none" stroke="#14130f" stroke-width="2" stroke-linecap="round"/><path d="M50 22H70M50 30H70M50 38H62" stroke="#14130f" stroke-width="2" stroke-linecap="round"/>`,
  interoperability: () => `<rect x="8" y="16" width="26" height="24" rx="4" fill="#f8f6f2" stroke="#14130f" stroke-width="2"/><rect x="62" y="16" width="26" height="24" rx="4" fill="#f8f6f2" stroke="#14130f" stroke-width="2"/><path d="M34 28C42 14 54 14 62 28" fill="none" stroke="#14130f" stroke-width="2" stroke-linecap="round"/><path d="M34 28C42 42 54 42 62 28" fill="none" stroke="#14130f" stroke-width="2" stroke-dasharray="3 3" stroke-linecap="round"/><circle cx="21" cy="28" r="4" fill="#14130f"/><circle cx="75" cy="28" r="4" fill="#14130f"/>`,
  quantum: () => `<ellipse cx="48" cy="28" rx="30" ry="11" fill="none" stroke="#14130f" stroke-width="2"/><ellipse cx="48" cy="28" rx="30" ry="11" fill="none" stroke="#14130f" stroke-width="2" transform="rotate(60 48 28)"/><ellipse cx="48" cy="28" rx="30" ry="11" fill="none" stroke="#14130f" stroke-width="2" transform="rotate(-60 48 28)"/><circle cx="48" cy="28" r="5" fill="#14130f"/>`,
  key: () => `<circle cx="30" cy="28" r="12" fill="#f8f6f2" stroke="#14130f" stroke-width="2"/><circle cx="30" cy="28" r="4" fill="#14130f"/><path d="M42 28H84M72 28V38M80 28V36" stroke="#14130f" stroke-width="2" stroke-linecap="round"/>`,
  milestones: () => `<path d="M12 28H78" stroke="#14130f" stroke-width="2" marker-end="url(#ia)"/><circle cx="26" cy="28" r="6" fill="#14130f"/><circle cx="48" cy="28" r="6" fill="#f8f6f2" stroke="#14130f" stroke-width="2"/><circle cx="68" cy="28" r="6" fill="#f8f6f2" stroke="#14130f" stroke-width="2" stroke-dasharray="3 2"/>`,
  architecture: () => `<rect x="10" y="8" width="56" height="10" rx="3" fill="#f8f6f2" stroke="#14130f" stroke-width="2"/><rect x="10" y="23" width="56" height="10" rx="3" fill="#f8f6f2" stroke="#14130f" stroke-width="2"/><rect x="10" y="38" width="56" height="10" rx="3" fill="#14130f"/><rect x="72" y="8" width="14" height="40" rx="3" fill="#f8f6f2" stroke="#14130f" stroke-width="2" stroke-dasharray="4 3"/>`,
  stake: () => `<rect x="30" y="36" width="36" height="10" rx="3" fill="#14130f"/><rect x="30" y="23" width="36" height="10" rx="3" fill="#f8f6f2" stroke="#14130f" stroke-width="2"/><rect x="30" y="10" width="36" height="10" rx="3" fill="#f8f6f2" stroke="#14130f" stroke-width="2"/>` + PART.lock(78, 29),
  // a record with a check mark (an attested score) lent against, not an asset
  credit: () => `<rect x="8" y="10" width="30" height="36" rx="4" fill="#f8f6f2" stroke="#14130f" stroke-width="2"/><path d="M14 19H32M14 26H27" stroke="#14130f" stroke-width="2" stroke-linecap="round"/><path d="M15 36L20 40L30 31" fill="none" stroke="#14130f" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>` + PART.arrow(42, 28, 58, 28) + PART.disc(74, 28, 13),
  // an invoice (folded corner) financed for cash, paid back at maturity (dashed)
  receivables: () => `<path d="M8 10H30L38 18V46H8Z" fill="#f8f6f2" stroke="#14130f" stroke-width="2" stroke-linejoin="round"/><path d="M30 10V18H38" fill="none" stroke="#14130f" stroke-width="2" stroke-linejoin="round"/><path d="M14 26H32M14 33H32M14 40H25" stroke="#14130f" stroke-width="2" stroke-linecap="round"/>` + PART.arrow(42, 22, 58, 22) + PART.arrow(58, 36, 42, 36, true) + PART.disc(74, 28, 13),
  agent: () => `<rect x="10" y="14" width="26" height="24" rx="5" fill="#f8f6f2" stroke="#14130f" stroke-width="2"/><circle cx="19" cy="25" r="2.5" fill="#14130f"/><circle cx="27" cy="25" r="2.5" fill="#14130f"/><path d="M23 14V8" stroke="#14130f" stroke-width="2"/>` + PART.arrow(40, 28, 58, 28) + PART.disc(74, 28, 13),
};
const iconSvg = (id, cls) => GLYPHS[id] ? `<svg class="${cls || 'ei-icon'}" viewBox="0 0 96 56" aria-hidden="true">${ICON_DEFS}${GLYPHS[id]()}</svg>` : '';
function validateIndex({ dir, site }) {
  const errors = validateStatic({ dir, site }), where = `${dir}/site.yaml`;
  const roles = new Set((site.filters?.roles || []).map(r => r.id));
  const moves = new Set([...(site.filters?.moves || []).map(m => m.id), ...(site.map?.circles || []).map(c => c.id), ...(site.bands || []).flatMap(b => b.moves || [])]);
  for (const sc of site.scenarios || []) if (sc.icon && !GLYPHS[sc.icon]) errors.push(`${where}: scenario "${sc.title}" names unknown icon "${sc.icon}"`);
  for (const sc of site.scenarios || []) {
    if (!sc.title || !sc.text) errors.push(`${where}: every scenario needs a title and text`);
    if (sc.path && !site.public_link && !PAGES.some(p => p.out === sc.path)) errors.push(`${where}: scenario path "${sc.path}" is not a page in PAGES`);
    for (const r of sc.roles || []) if (!roles.has(r)) errors.push(`${where}: scenario "${sc.title}" names unknown role "${r}"`);
    for (const m of sc.moves || []) if (!moves.has(m)) errors.push(`${where}: scenario "${sc.title}" names unknown move "${m}"`);
  }
  return errors;
}
function validateScenario({ dir, site, sc }) {
  const errors = validateStatic({ dir, site }), where = `${dir}/scenario.yaml`;
  const ids = new Set((sc.actors || []).map(a => a.id));
  if ((sc.actors || []).length < 2) errors.push(`${where}: needs at least two actors`);
  for (const a of sc.actors || []) { if (!a.id || !a.name || !a.role) errors.push(`${where}: every actor needs id, name and role`);
    if (a.kind && !['institution', 'ledger', 'contract', 'observer'].includes(a.kind)) errors.push(`${where}: actor "${a.id}" kind must be institution, ledger, contract or observer`); }
  (sc.steps || []).forEach((st, i) => { st.n = i + 1;
    if (!st.title || !st.text) errors.push(`${where}: step ${i + 1} needs a title and text`);
    if (!['offchain', 'onchain', 'atomic'].includes(st.kind || 'offchain')) errors.push(`${where}: step ${i + 1} kind must be offchain, onchain or atomic`);
    for (const id of [st.from, st.to, ...(st.lanes || [])]) if (id && !ids.has(id)) errors.push(`${where}: step ${i + 1} names unknown actor "${id}"`);
    if (!st.lanes && (!st.from || !st.to)) errors.push(`${where}: step ${i + 1} needs from and to (or lanes)`); });
  for (const t of sc.tokens || []) { if (!t.name || !t.role) errors.push(`${where}: every token needs a name and a role`); SRC_OK(errors, where, t.name, t.sources); }
  for (const x of sc.standards || []) if (!x.id || !x.title || !x.status || !x.role || !/^https?:\/\//.test(x.url || '')) errors.push(`${where}: standard "${x.id || '?'}" needs id, title, status, role and url`);
  for (const sec of sc.sections || []) { if (!sec.title) errors.push(`${where}: every section needs a title`);
    for (const it of sec.items || []) { if (!it.title || !it.text) errors.push(`${where}: section "${sec.title}" items need title and text`); SRC_OK(errors, where, it.title, it.sources); } }
  SRC_OK(errors, where, 'scenario', sc.sources);
  return errors;
}
function validate(page) {
  if (page.system) return validateSystem(page);
  if (page.static) return validateStatic(page);
  if (page.index) return validateIndex(page);
  if (page.archOverview) return validateArchOverview(page);
  if (page.scenario) return validateScenario(page);
  if (page.arch) return validateArchitecture(page);
  if (page.radial) return validateRadial(page);
  const { dir, circles, layout, alt, tokens, site, lenses } = page;
  const errors = [...(page.gridErrors || [])];
  if (site.theme && !['studio'].includes(site.theme)) errors.push(`${where('site.yaml')}: theme must be studio or absent`);
  for (const [i, s] of (site.tour || []).entries()) {
    if (!circles.circles.some(c => c.id === s.circle)) errors.push(`${where('site.yaml')}: tour step ${i + 1} names unknown circle "${s.circle}"`);
    if (s.lens && !lenses.some(L => L.id === s.lens)) errors.push(`${where('site.yaml')}: tour step ${i + 1} names unknown lens "${s.lens}"`);
    if (s.open && !circles.circles.some(c => c.id === s.circle && c.expand)) errors.push(`${where('site.yaml')}: tour step ${i + 1} opens "${s.circle}", which does not expand`);
    const tb = s.badge && (tokens.tokens || []).find(t => t.ticker === s.badge);
    if (s.badge && !tb) errors.push(`${where('site.yaml')}: tour step ${i + 1} names unknown badge "${s.badge}"`);
    if (tb && tb.only_under && !tb.only_under.includes(s.lens)) errors.push(`${where('site.yaml')}: tour step ${i + 1} rings "${s.badge}", which is drawn only under ${tb.only_under.join(', ')}`);
    if (!s.title || !s.text) errors.push(`${where('site.yaml')}: tour step ${i + 1} needs a title and a text`);
  }
  const where = f => `${dir}/${f}`;
  checkGlance(circles.circles, site, where('circles.yaml'), errors); checkGlance(tokens.tokens, site, where('badges'), errors);
  const ids = new Set(circles.circles.map(c => c.id));
  const layouts = [[layout, 'layout.yaml'], ...(alt ? [[alt, 'layout-column.yaml']] : [])]; // every geometry check runs on each
  for (const c of circles.circles) {
    for (const [lay, lf] of layouts) if (!lay.circles[c.id]) errors.push(`${where(lf)}: no geometry for circle "${c.id}"`);
    if (!c.desc) errors.push(`${where('circles.yaml')}: "${c.id}" has no definition (desc)`);
    if (c.family && !circles.palette[c.family]) errors.push(`${where('circles.yaml')}: "${c.id}" uses unknown palette family "${c.family}"`);
    // small text inside a circle must clear its border (owner, 29 October 2026): estimate each sub-label's width
    // (about 0.52 of the font size per character) and check it against the circle's chord at that height, 4 units in
    for (const [lay, lf] of layouts) {
    const g = lay.circles[c.id];
    if (g && g.t !== 'rect' && g.rx) {
      const lh = (g.fs || 12) * 1.15, nLab = [].concat(c.label || []).length;
      const rows = [];
      // the main label lines too (owner, 6 November 2026: labels kept touching the circles on every Venn map)
      [].concat(c.label || []).forEach((t, i) => rows.push([t, g.ly + i * lh, g.fs || 12]));
      if (c.sub) rows.push([c.sub, g.suby || (g.ly + nLab * lh), 10]);
      if (c.sub2 && g.sy) rows.push([c.sub2, g.sy, 12]);
      if (c.sub3 && g.s3y) rows.push([c.sub3, g.s3y, 10]);
      (c.lines || []).forEach((t, i) => rows.push([t, g.liney + i * 15, 11]));
      (c.lines2 || []).forEach((t, i) => rows.push([t, g.l2y + i * 12, 9.5]));
      for (const [t, y, fs] of rows) {
        const half = String(t).length * fs * 0.52 / 2, off = Math.abs((g.lx ?? g.cx) - g.cx);
        const worst = Math.max(Math.abs(y - fs * 0.75 - g.cy), Math.abs(y + fs * 0.25 - g.cy));
        const chord = worst >= g.ry ? 0 : g.rx * Math.sqrt(1 - (worst / g.ry) ** 2);
        if (half + off + 4 > chord) errors.push(`${where('circles.yaml')}: "${c.id}" text "${t}" touches the circle's border in ${lf} (about ${Math.round(2 * half)} wide, ${Math.round(2 * Math.max(0, chord - off - 4))} available at that height)`);
      }
    }
    // a rounded box (`t: rect`) gets the same check: its width, less what a rounded corner takes at that height
    if (g && g.t === 'rect' && g.h && c.id !== circles.circles[0].id) {
      const lh = (g.fs || 12) * 1.15, rows = [];
      [].concat(c.label || []).forEach((t, i) => rows.push([t, g.ly + i * lh, g.fs || 12]));
      if (c.sub) rows.push([c.sub, g.suby || (g.ly + [].concat(c.label || []).length * lh), 10]);
      (c.lines || []).forEach((t, i) => rows.push([t, g.liney + i * 15, 11]));
      for (const [t, y, fs] of rows) {
        const half = String(t).length * fs * 0.52 / 2, off = Math.abs((g.lx ?? g.x + g.w / 2) - (g.x + g.w / 2)), r = g.r || 0;
        const dy = Math.min(y - fs * 0.75 - g.y, g.y + g.h - y - fs * 0.25), inset = dy >= r ? 0 : r - Math.sqrt(Math.max(0, r * r - (r - Math.max(0, dy)) ** 2));
        if (half + off + 4 > g.w / 2 - inset) errors.push(`${where('circles.yaml')}: "${c.id}" text "${t}" touches the box's border in ${lf} (about ${Math.round(2 * half)} wide, ${Math.round(2 * Math.max(0, g.w / 2 - inset - off - 4))} available at that height)`);
      }
    }
    }
    if (c.clip && !ids.has(c.clip)) errors.push(`${where('circles.yaml')}: "${c.id}" clips to unknown circle "${c.clip}"`);
  }
  for (const [lay, lf] of layouts) for (const id of Object.keys(lay.circles)) if (!ids.has(id)) errors.push(`${where(lf)}: geometry for unknown circle "${id}"`);
  for (const c of circles.circles) if (c.zoom && !(Array.isArray(c.zoom) && c.zoom.length === 2 && c.zoom.every(v => typeof v === 'number'))) errors.push(`${where('circles.yaml')}: "${c.id}" zoom must be [x0, x1]`);
  for (const c of circles.circles) if (c.expand) {
    if (!['collapsed', 'expanded'].includes(c.expand)) errors.push(`${where('circles.yaml')}: "${c.id}" expand must be collapsed or expanded`);
    const g = layout.circles[c.id]?.collapsed;
    if (!g || ['cx', 'cy', 'rx', 'ry', 'lx', 'ly'].some(k => typeof g[k] !== 'number')) errors.push(`${where('layout.yaml')}: expandable circle "${c.id}" needs collapsed: {cx, cy, rx, ry, lx, ly}`);
  }
  for (const id of circles.containers || []) if (!ids.has(id)) errors.push(`${where('circles.yaml')}: containers lists unknown circle "${id}"`);
  for (const [p, ks] of Object.entries(circles.children || {})) {
    if (!ids.has(p)) errors.push(`${where('circles.yaml')}: children of unknown circle "${p}"`);
    for (const k of ks) if (!ids.has(k)) errors.push(`${where('circles.yaml')}: "${p}" lists unknown child "${k}"`);
  }
  for (const [lay, lf] of layouts) for (const a of lay.annotations || []) {
    if (!['caption', 'connector', 'line'].includes(a.kind)) errors.push(`${where(lf)}: annotation kind "${a.kind}" must be caption, connector or line`);
    if (a.circle && !ids.has(a.circle)) errors.push(`${where(lf)}: annotation for unknown circle "${a.circle}"`);
    if (a.on && !ids.has(a.on)) errors.push(`${where(lf)}: connector shown "on" unknown circle "${a.on}"`);
  }
  // a badge's center sits inside its circle, and inside each circle `also_in` names, in every layout (owner, 9 November 2026)
  const inEll = (x, y, g) => g && (g.t === 'rect' ? x >= g.x && x <= g.x + g.w && y >= g.y && y <= g.y + g.h : ((x - g.cx) / g.rx) ** 2 + ((y - g.cy) / g.ry) ** 2 <= 1);
  for (const t of tokens.tokens) for (const [lay, lf] of layouts) {
    const p = lay === layout ? t : t.column;
    if (!p || typeof p.x !== 'number' || typeof p.y !== 'number') { if (lay !== layout) errors.push(`${where('badges')}: "${t.ticker}" needs column: { x, y } for ${lf}`); continue; }
    for (const cid of [t.circle, ...(t.also_in || [])]) if (ids.has(cid) && !inEll(p.x, p.y, lay.circles[cid])) errors.push(`${where('badges')}: "${t.ticker}" at (${p.x}, ${p.y}) is not inside "${cid}" in ${lf}`);
  }
  const tickers = new Set(tokens.tokens.map(t => t.ticker));
  if (tickers.size !== tokens.tokens.length) errors.push(`${where('badges')}: duplicate badge ids: ${tokens.tokens.map(t => t.ticker).filter((t, i, a) => a.indexOf(t) !== i).join(', ')}`);
  for (const t of tokens.tokens) {
    if (!ids.has(t.circle)) errors.push(`${where('badges')}: "${t.ticker}" placed in unknown circle "${t.circle}"`);
    if (!t.name || !t.desc) errors.push(`${where('badges')}: "${t.ticker}" needs a name and a desc`);
    if (t.summary && (!Array.isArray(t.summary) || t.summary.some(r => !r.k || !r.v))) errors.push(`${where('badges')}: "${t.ticker}" summary must be a list of { k, v } lines`);
  }
  const groupIds = (site.lens_groups || []).map(g => g.id);
  if (lenses.length && !groupIds.length) errors.push(`${where('site.yaml')}: lens_groups must list the dropdowns (id, label)`);
  const seen = new Set();
  for (const L of lenses) {
    const lw = where(`lenses/${L.id}.yaml`);
    if (seen.has(L.id)) errors.push(`${lw}: duplicate lens id`); seen.add(L.id);
    for (const k of ['id','group','menu','name','short','color','intro']) if (!L[k]) errors.push(`${lw}: missing "${k}"`);
    // `chart_only` lenses feed a network's At a glance chart and stay out of the menus (owner, 13 November 2026)
    if (!L.chart_only && !groupIds.includes(L.group)) errors.push(`${lw}: group must be one of ${groupIds.join(', ')}`);
    if (L.chart && !(Number.isFinite(L.chart.order) && L.chart.label && L.chart.values)) errors.push(`${lw}: chart needs order, label and values`);
    if (L.chart && L.chart.scale && !(Array.isArray(L.chart.scale) && L.chart.scale.length === 3 && ['in','part','out'].every(k => L.chart.scale.includes(k)))) errors.push(`${lw}: chart.scale must list in, part and out once each, left to right`);
    if (L.scope && L.scope !== 'networks') errors.push(`${lw}: scope must be omitted or "networks"`);
    for (const [id, st] of Object.entries(L.status || {})) {
      if (!ids.has(id)) errors.push(`${lw}: status for unknown circle "${id}"`);
      if (!['in','part','out'].includes(st)) errors.push(`${lw}: status "${st}" for "${id}" must be in | part | out`);
    }
    for (const id of Object.keys(L.notes || {})) if (!ids.has(id) && !tickers.has(id)) errors.push(`${lw}: note for unknown circle or badge "${id}"`);
    for (const G of L.groups || []) {
      for (const id of G.circles || []) if (!ids.has(id)) errors.push(`${lw}: group "${G.id}" lists unknown circle "${id}"`);
      for (const tk of G.tokens || []) if (!tickers.has(tk)) errors.push(`${lw}: group "${G.id}" lists unknown badge "${tk}"`);
    }
    // networks-scope lenses highlight badges rather than circles: `networks` lists the badges to keep, each a known id
    const netCircles = new Set(circles.circles.filter(c => c.pill).map(c => c.id));
    for (const [tk, st] of Object.entries(L.networks || {})) {
      if (!tickers.has(tk) && !netCircles.has(tk)) errors.push(`${lw}: networks lists unknown badge or network circle "${tk}"`);
      // `na` (the right does not exist on that network) is allowed only on chart rows, which show it with no reading filled
      if (!(['in','part'].includes(st) || (st === 'na' && L.chart_only))) errors.push(`${lw}: networks status "${st}" for "${tk}" must be in | part${L.chart_only ? ' | na' : ''}`);
    }
    if (L.scope === 'networks' && !L.networks) errors.push(`${lw}: a networks-scope lens needs a "networks" map`);
    const cols = [['lens color', L.color], ...(L.groups || []).map(G => [`group "${G.id}"`, G.color])].filter(([, c]) => /^#[0-9a-f]{6}$/i.test(c || ''));
    for (const [what, c] of cols) if (isSignal(c) && !SEMANTIC[c.toLowerCase()])
      errors.push(`${lw}: ${what} ${c} reads as red, amber or green; use a neutral hue, or ${Object.entries(SEMANTIC).map(([k, v]) => `${v} ${k}`).join(', ')} only for that meaning`);
    for (let i = 0; i < cols.length; i++) for (let j = i + 1; j < cols.length; j++) {
      const d = deltaE(cols[i][1], cols[j][1]);
      if (d < MIN_DE) errors.push(`${lw}: ${cols[i][0]} ${cols[i][1]} and ${cols[j][0]} ${cols[j][1]} are too similar (ΔE ${d.toFixed(1)} < ${MIN_DE})`);
    }
  }
  // lens-only circles: a lens may mention (status, notes or groups) at most one of those that share a position
  const lensOnly = circles.circles.filter(c => c.lens_only).map(c => c.id);
  const mentions = L => new Set([...Object.keys(L.status || {}), ...Object.keys(L.notes || {}), ...(L.groups || []).flatMap(G => G.circles || [])]);
  const lensById = Object.fromEntries(lenses.map(L => [L.id, L]));
  for (const L of lenses) {
    const shown = lensOnly.filter(id => mentions(L).has(id));
    for (const [lay] of layouts) for (const a of shown) for (const b of shown) {
      const ga = lay.circles[a], gb = lay.circles[b];
      if (a < b && ga && gb && ga.cx === gb.cx && ga.cy === gb.cy) errors.push(`${where(`lenses/${L.id}.yaml`)}: mentions both "${a}" and "${b}", which share a position; pick one`);
    }
  }
  // tokens licensed under a lens join the lens-only circle it shows
  for (const t of tokens.tokens) for (const lid of t.only_under || []) if (!lenses.some(L => L.id === lid)) errors.push(`${where('tokens.yaml')}: "${t.ticker}" only_under names unknown lens "${lid}"`);
  for (const t of tokens.tokens) for (const lid of t.licensed_under || []) {
    if (!lensById[lid]) errors.push(`${where('badges')}: "${t.ticker}" is licensed under unknown lens "${lid}"`);
    else if (!lensOnly.some(id => mentions(lensById[lid]).has(id))) errors.push(`${where('badges')}: "${t.ticker}" is licensed under "${lid}", but that lens shows no licensed or recognized circle (${lensOnly.join(', ')})`);
  }
  // bridges: waypoints that join a lens group's perimeter into one continuous outline, keyed "<lens>.<group>"
  for (const [lay, lf] of layouts) for (const [key, paths] of Object.entries(lay.bridges || {})) {
    const [lid, gid] = key.split('.');
    if (!(lensById[lid]?.groups || []).some(G => G.id === gid)) errors.push(`${where(lf)}: bridge "${key}" names an unknown lens group`);
    for (const pts of Array.isArray(paths) ? paths : [null])
      if (!Array.isArray(pts) || pts.length < 2 || pts.some(p => !Array.isArray(p) || p.length !== 2)) errors.push(`${where(lf)}: each corridor in bridge "${key}" needs two or more [x, y] points`);
  }
  for (const k of ['title', 'eyebrow', 'intro', 'footnote', ...((site.lens_groups || []).length ? ['lens_help'] : [])]) if (!site[k]) errors.push(`${where('site.yaml')}: missing "${k}"`);
  if (!site.heading?.text) errors.push(`${where('site.yaml')}: missing heading.text`);
  if (site.badge && !['disc', 'pill'].includes(site.badge)) errors.push(`${where('site.yaml')}: badge must be disc or pill`);
  if (site.contribute && !/^https:\/\/github\.com\/[\w.-]+\/[\w.-]+$/.test(site.contribute.repo || '')) errors.push(`${where('site.yaml')}: contribute.repo must be a https://github.com/<owner>/<repo> URL`);
  for (const n of site.nav || []) if (!n.label) errors.push(`${where('site.yaml')}: every nav item needs a label`);
  for (const l of site.legend || []) if (!LEGEND_KINDS.includes(l.kind) || !l.text) errors.push(`${where('site.yaml')}: legend items need kind (${LEGEND_KINDS.join(' | ')}) and text`);
  for (const t of tokens.tokens) if (t.mark && !/^[A-Z]{2,4}$/.test(t.mark)) errors.push(`${where('badges')}: "${t.ticker}" mark must be 2 to 4 capital letters`);
  for (const t of tokens.tokens) if (t.kind && !['network', 'participant', 'element'].includes(t.kind)) errors.push(`${where('badges')}: "${t.ticker}" kind must be network, participant or element`);
  for (const x of [...circles.circles, ...tokens.tokens]) for (const s of x.sources || [])
    if (!s.title || !/^https?:\/\//.test(s.url || '')) errors.push(`${where('data')}: source on "${x.id || x.ticker}" needs a title and a URL`);
  // facets (the "Focus on" sidebar): every value a badge gives must be defined; `na` and `unknown` are always allowed
  if (site.facets) {
    const F = Object.fromEntries(site.facets.map(f => [f.id, f])), groups = new Set((site.facet_groups || []).map(g => g.id));
    if (Object.keys(F).length !== site.facets.length) errors.push(`${where('site.yaml')}: duplicate facet ids`);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(site.facts_as_of || '')) errors.push(`${where('site.yaml')}: facts_as_of (YYYY-MM-DD) is needed with facets`);
    for (const f of site.facets) {
      if (!f.label || !(f.values || []).length) errors.push(`${where('site.yaml')}: facet "${f.id}" needs a label and values`);
      if (!groups.has(f.group)) errors.push(`${where('site.yaml')}: facet "${f.id}" names unknown group "${f.group}"`);
      if (f.from && !['status', 'since', 'pse'].includes(f.from)) errors.push(`${where('site.yaml')}: facet "${f.id}" from must be status, since or pse`);
      if (f.filter !== undefined && typeof f.filter !== 'boolean') errors.push(`${where('site.yaml')}: facet "${f.id}" filter must be true or false`);
      if (f.key !== undefined && typeof f.key !== 'boolean') errors.push(`${where('site.yaml')}: facet "${f.id}" key must be true or false`);
      if (f.neutral !== undefined && typeof f.neutral !== 'boolean') errors.push(`${where('site.yaml')}: facet "${f.id}" neutral must be true or false`);
      if (f.match && !['any', 'all'].includes(f.match)) errors.push(`${where('site.yaml')}: facet "${f.id}" match must be any or all`);
    }
    for (const pr of site.facet_presets || []) {
      if (!pr.id || !pr.label || !pr.text) errors.push(`${where('site.yaml')}: every facet preset needs id, label and text`);
      for (const r of pr.require || []) if (!(pr.picks || {})[r]) errors.push(`${where('site.yaml')}: preset "${pr.id}" requires "${r}", which it does not pick`);
      for (const [fid, vs] of Object.entries(pr.picks || {})) {
        if (!F[fid]) { errors.push(`${where('site.yaml')}: preset "${pr.id}" picks unknown facet "${fid}"`); continue; }
        for (const v of [].concat(vs)) if (!F[fid].values.some(x => String(x.id) === String(v))) errors.push(`${where('site.yaml')}: preset "${pr.id}" picks unknown value "${v}" of "${fid}"`);
      }
    }
    for (const t of tokens.tokens) {
      if (t.status && !['mainnet', 'testnet'].includes(t.status)) errors.push(`${where('badges')}: "${t.ticker}" status must be mainnet or testnet`);
      if (t.since && !/^\d{4}-\d{2}-\d{2}$/.test(String(t.since))) errors.push(`${where('badges')}: "${t.ticker}" since must be YYYY-MM-DD`);
      for (const id of [].concat(t.pse || [])) if (!/^[a-z0-9-]+$/.test(String(id))) errors.push(`${where('badges')}: "${t.ticker}" pse must be PSE evaluation ids (lower-case, hyphens)`);
      for (const [fid, raw] of Object.entries(t.facts || {})) {
        const f = F[fid], v = fact(raw);
        if (!f) { errors.push(`${where('badges')}: "${t.ticker}" gives unknown facet "${fid}"`); continue; }
        if (f.from) { errors.push(`${where('badges')}: "${t.ticker}" facet "${fid}" is filled from "${f.from}"; set that on the badge`); continue; }
        const ok = new Set([...f.values.map(x => String(x.id)), 'na', 'unknown']);
        for (const x of [...v.in, ...v.part]) if (!ok.has(x)) errors.push(`${where('badges')}: "${t.ticker}" facet "${fid}" has unknown value "${x}"`);
        for (const s of v.sources) if (!s.title || !/^https?:\/\//.test(s.url || '')) errors.push(`${where('badges')}: source on "${t.ticker}" facet "${fid}" needs a title and a URL`);
      }
    }
  }
  return errors;
}
// a badge's facet value: a string, a list, or { in, part, note, sources }
const fact = raw => { const o = typeof raw === 'string' || Array.isArray(raw) ? { in: [].concat(raw) } : (raw || {});
  return { in: [].concat(o.in ?? []).map(String), part: [].concat(o.part ?? []).map(String), note: o.note || '', sources: o.sources || [] }; };
// facets filled by the build: status (default mainnet), years since `since` (banded as the `since` facet's values), and
// `pse`: a pointer to the design's evaluations in the PSE private transfers benchmark, which measures what we do not
const PSE_EVAL = 'https://github.com/ethereum/private-transfers-benchmarks/blob/main/project-evaluations/src/data/evaluations/';
function facts(t, site) {
  if (!t.facts) return null; // a badge without facts (context only) is left out of the sidebar and its counts
  const out = Object.fromEntries(Object.entries(t.facts || {}).map(([k, v]) => [k, fact(v)]));
  for (const f of site.facets || []) {
    if (f.from === 'status') out[f.id] = { in: [t.status || 'mainnet'], part: [], note: t.status_note || '', sources: [] };
    if (f.from === 'pse' && t.pse) out[f.id] = { in: [String(f.values[0].id)], part: [], note: f.note || '',
      sources: [].concat(t.pse).map(id => ({ title: `PSE evaluation, ${id}`, url: `${PSE_EVAL}${id}.json` })) };
    if (f.from === 'since') {
      if (!t.since) { out[f.id] = { in: ['unknown'], part: [], note: '', sources: [] }; continue; }
      const y = (Date.parse(site.facts_as_of) - Date.parse(String(t.since))) / (365.25 * 864e5);
      out[f.id] = { in: [y < 1 ? 'lt1' : y < 3 ? 'y1to3' : y < 5 ? 'y3to5' : 'y5plus'], part: [], sources: [],
        note: `${t.status === 'testnet' ? 'Public testnet' : 'Live'} since ${new Date(String(t.since)).toLocaleDateString('en-US', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })}.` };
    }
  }
  return out;
}

// ---------- version ----------
let version = process.env.TAXONOMY_VERSION || '';
if (!version) { try { version = execSync('git describe --tags --always --dirty', { cwd: root, stdio: ['ignore','pipe','ignore'] }).toString().trim(); } catch { version = 'dev'; } }
const stamp = new Date().toISOString().slice(0, 10);
const esc = s => String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;');

// ---------- assemble ----------
const TAG = '<span class="ei-tag">in progress</span>';
const relHref = (from, to) => { const up = '../'.repeat(from ? from.split('/').length : 0); return to ? `${up}${to}/` : (up || './'); };
// Breadcrumb: on a sub-page whose parent path is also a page (Quantum, Scenarios), the eyebrow's last part links back to
// that parent (owner, 14 November 2026: to get back to the Quantum overview easily).
const eyebrowHtml = (site, out) => {
  const parts = String(site.eyebrow).split(' · ').map(esc), parent = out && out.includes('/') ? out.slice(0, out.lastIndexOf('/')) : '';
  if (parent && PAGES.some(p => p.out === parent)) parts[parts.length - 1] = `<a href="${relHref(out, parent)}">${parts[parts.length - 1]}</a>`;
  return parts.join(' · ');
};
// On a phone the page list folds behind a menu button that names the current page (owner, 10 November 2026: ten
// pages wrapped to two lines); on a desktop the button is hidden and the links flow in a row as before.
const navHtml = out => { const cur = NAV.find(n => n.path === out || (n.path && out.startsWith(n.path + '/')));
  return `<nav class="ei-nav" aria-label="Pages"><button type="button" class="ei-nav-btn" aria-expanded="false" aria-controls="ei-nav-list" onclick="const o=this.parentElement.classList.toggle('open');this.setAttribute('aria-expanded',o)"><span class="bars" aria-hidden="true"></span>${esc(cur ? cur.label : 'Menu')}</button><div class="ei-nav-list" id="ei-nav-list">${NAV.map((n, i) => (i && n.group !== NAV[i - 1].group ? '<span class="ei-nav-sep" aria-hidden="true">|</span>' : '') + ((n.path === out || (n.path && out.startsWith(n.path + '/')))
  ? `<span class="cur" aria-current="page">${esc(n.label)}${n.wip ? TAG : ''}</span>`
  : `<a href="${relHref(out, n.path)}">${esc(n.label)}${n.wip ? TAG : ''}</a>`)).join('')}</div></nav><script>document.addEventListener('click',e=>{const n=document.querySelector('.ei-nav.open');if(n&&!n.contains(e.target)){n.classList.remove('open');n.querySelector('.ei-nav-btn').setAttribute('aria-expanded','false')}});document.addEventListener('keydown',e=>{if(e.key!=='Escape')return;const n=document.querySelector('.ei-nav.open');if(n){n.classList.remove('open');const b=n.querySelector('.ei-nav-btn');b.setAttribute('aria-expanded','false');b.focus()}})</script>`; };
const shared = site => ({
  heading: site.heading.italic ? esc(site.heading.text).replace(esc(site.heading.italic), `<em>${esc(site.heading.italic)}</em>`) : esc(site.heading.text),
  notice: site.notice ? `<div class="ei-notice" role="note"><b>${esc(site.notice.title)}</b> ${esc(site.notice.text)}</div>` : '',
  contribute: site.contribute ? `<div class="ei-contrib"><p><b>${esc(site.contribute.title)}</b> ${esc(site.contribute.text)}</p>`
    + `<p class="links"><a href="${site.contribute.repo}/issues/new/choose">Open an issue</a><a href="${site.contribute.repo}/pulls">Pull requests</a><a href="${site.contribute.repo}">View on GitHub</a></p></div>` : '',
});
// The public mirror (owner, 16 November 2026): Architecture and Scenarios show only their high level in
// ei-digitalassets, and every click goes to ethereuminstitutional.org. scripts/public-trim.mjs writes the trimmed data
// from data/public.yaml; a `public_link` in a page's site.yaml sends its scenarios or areas there.
const outLink = (site, inner, cls, label) => `<a class="${cls}" href="${esc(site.public_link)}" target="_blank" rel="noopener"${label ? ` aria-label="${esc(label)}"` : ''}>${inner}</a>`;
const publicCta = site => site.public_link && site.public_cta ? `<div class="ei-contrib ei-public"><p><b>${esc(site.public_cta.title)}</b> ${esc(site.public_cta.text)}</p><p class="links"><a href="${esc(site.public_link)}" target="_blank" rel="noopener">${esc(site.public_cta.link || 'ethereuminstitutional.org')} →</a></p></div>` : '';
function validateArchOverview({ dir, site }) {
  const errors = validateStatic({ dir, site }), where = `${dir}/site.yaml`;
  if (!/^https:\/\//.test(site.public_link || '')) errors.push(`${where}: public_link must be an https URL`);
  if (!(site.areas || []).length) errors.push(`${where}: needs areas`);
  const ids = new Set((site.areas || []).map(a => a.id));
  for (const a of site.areas || []) {
    if (!a.id || !a.name || !a.text) errors.push(`${where}: every area needs an id, a name and a text`);
    if (a.beside && !ids.has(a.beside)) errors.push(`${where}: area "${a.id}" is beside unknown area "${a.beside}"`);
  }
  return errors;
}
// the areas in reading order down the page, the areas beside custody in a row under it, the ledger as a column on the
// right that custody submits to; each card links out
function renderArchOverview({ site, out }) {
  const tpl = read('src/template.html'), style = tpl.slice(tpl.indexOf('<style>'), tpl.indexOf('</style>') + 8);
  const sh = shared(site), A = site.areas || [];
  const card = a => outLink(site, `<h2>${esc(a.name)}</h2>${a.sub ? `<p class="sub">${esc(a.sub)}</p>` : ''}<p>${esc(a.text)}</p>`
    + ((a.parts || []).length ? `<ol class="parts">${a.parts.map(p => `<li>${esc(p)}</li>`).join('')}</ol>` : '')
    + (a.from ? `<p class="from">${esc(a.from)}</p>` : '') + `<span class="go">Read more →</span>`, 'ei-area' + (a.column ? ' col' : ''), `${a.name}: read more at ethereuminstitutional.org`);
  // the column (the ledger) sits beside the area with steps (the custody platform) and the areas beside it
  const main = A.filter(a => !a.beside && !a.column), col = A.filter(a => a.column), hostIdx = Math.max(0, main.findIndex(a => (a.parts || []).length));
  const block = a => { const side = A.filter(b => b.beside === a.id);
    return `<div class="row">${card(a)}</div>` + (side.length ? `<div class="row side">${side.map(card).join('')}</div>` : ''); };
  const down = '<div class="down" aria-hidden="true"></div>';
  const top = main.slice(0, hostIdx).map(block).join(down), rest = main.slice(hostIdx).map(block).join(down);
  const body = `<div class="ei-arch-o">${top}${top ? down : ''}<div class="split"><div class="main">${rest}</div>`
    + (col.length ? `<div class="to" aria-hidden="true"><span>${esc(site.column_label || 'submits to')}</span></div><div class="colw">${col.map(card).join('')}</div>` : '') + `</div></div>`
    + `<div class="ei-legend"><span>${esc(site.legend || 'Click an area to read more on ethereuminstitutional.org')}</span></div>` + publicCta(site) + relatedHtml(site, out);
  return read('src/static.html')
    .replace('__STYLE__', style + `<style>
  .ei-arch-o{display:flex;flex-direction:column}
  .ei-arch-o .split{display:grid;grid-template-columns:minmax(0,1fr) 80px minmax(200px,260px);align-items:stretch}
  .ei-arch-o .main{display:flex;flex-direction:column}
  .ei-arch-o .row{display:flex;gap:12px}
  .ei-arch-o .row.side{margin-top:12px}
  .ei-arch-o .row>.ei-area{flex:1}
  .ei-arch-o .down{height:26px;position:relative}
  .ei-arch-o .down::before{content:'';position:absolute;left:50%;top:3px;bottom:7px;border-left:2px solid #4b4740}
  .ei-arch-o .down::after{content:'';position:absolute;left:calc(50% - 5px);bottom:2px;border:6px solid transparent;border-top:7px solid #4b4740;border-bottom:0}
  .ei-arch-o .to{display:flex;align-items:center;justify-content:center;position:relative}
  .ei-arch-o .to::before{content:'';position:absolute;left:6px;right:12px;top:50%;border-top:2px solid #4b4740}
  .ei-arch-o .to::after{content:'';position:absolute;right:4px;top:calc(50% - 6px);border:6px solid transparent;border-left:8px solid #4b4740;border-right:0}
  .ei-arch-o .to span{position:relative;top:-14px;font-size:11px;color:var(--muted);background:var(--paper);padding:0 3px}
  .ei-arch-o .colw{display:flex}
  .ei-area{display:flex;flex-direction:column;gap:6px;padding:16px 18px;border:1px solid var(--rule);border-radius:14px;background:var(--card);color:var(--ink);text-decoration:none;transition:border-color .15s}
  .ei-area:hover,.ei-area:focus{border-color:var(--ink)}
  .ei-area h2{margin:0;font-family:var(--serif);font-weight:400;font-size:20px;letter-spacing:-.02em}
  .ei-area p{margin:0;font-size:14px;line-height:1.5;color:var(--muted)}
  .ei-area p.sub{font-size:12px;font-weight:600;color:var(--ink)}
  .ei-area p.from{font-size:12px}
  .ei-area .parts{display:flex;flex-wrap:wrap;gap:6px;margin:4px 0 0;padding:0;list-style:none;counter-reset:p}
  .ei-area .parts li{counter-increment:p;font-size:12px;font-weight:600;padding:3px 10px;border:1px solid #14130f;border-radius:10px;background:#fff}
  .ei-area .parts li::before{content:counter(p) '. ';color:var(--muted)}
  .ei-area .go{margin-top:auto;font-size:13px;color:var(--ink)}
  .ei-area.col{flex:1;justify-content:center;background:#e1e3f2;border-color:#312e81}
  .ei-public{margin-top:18px}
  @media (max-width:760px){ .ei-arch-o .split{grid-template-columns:1fr} .ei-arch-o .row.side{flex-direction:column} .ei-arch-o .to{height:34px} .ei-arch-o .to::before{left:50%;right:auto;top:3px;bottom:7px;border-top:0;border-left:2px solid #4b4740} .ei-arch-o .to::after{right:auto;left:calc(50% - 5px);top:auto;bottom:2px;border:6px solid transparent;border-top:7px solid #4b4740;border-bottom:0} .ei-arch-o .to span{top:0;left:40px} }
</style>`).replace('__TITLE__', esc(site.title)).replace('__EYEBROW__', eyebrowHtml(site, out)).replace('__HEADING__', sh.heading)
    .replace('__INTRO__', esc(site.intro)).replace('__NAV__', navHtml(out)).replace('__BODY__', body).replace('__NOTICE__', sh.notice)
    .replace('__CONTRIBUTE__', sh.contribute).replace('__FOOTNOTE__', esc(site.footnote)).replace('__VERSION__', `Version ${esc(version)} · built ${stamp}`);
}
function renderIndex({ site, out }) {
  const tpl = read('src/template.html'), style = tpl.slice(tpl.indexOf('<style>'), tpl.indexOf('</style>') + 8);
  const sh = shared(site), F = site.filters || {};
  const pub = !!site.public_link; // public mirror: every scenario opens on ethereuminstitutional.org
  const chips = (name, items) => `<div class="ei-filter" data-filter="${name}"><span class="rl">${esc(F[name + '_label'] || name)}</span>${items.map(i => `<button type="button" data-v="${esc(i.id)}" aria-pressed="false">${esc(i.label)}</button>`).join('')}</div>`;
  const M = site.map || {}, circles = M.circles || [];
  const pillW = t => Math.round(t.length * 6.2) + 18;
  const venn = circles.length ? `<div class="ei-wrap venn"><svg viewBox="0 0 ${M.width || 700} ${M.height || 520}" role="img" aria-label="${esc(M.label || 'Map of scenarios by what moves')}">`
    + circles.map(c => `<circle cx="${c.cx}" cy="${c.cy}" r="${c.r}" fill="${esc(c.fill)}" fill-opacity=".55" stroke="${esc(c.stroke)}" stroke-width="2"/>`).join('')
    + circles.map(c => `<text x="${c.lx}" y="${c.ly}" text-anchor="middle" class="serif" font-size="20" font-weight="700" fill="#14130f">${esc(c.label)}</text>`).join('')
    + (site.scenarios || []).filter(sc => sc.map).map(sc => { const w = pillW(sc.short || sc.title), live = !!sc.path, x = sc.map.x - w / 2;
        const pill = `<g class="pill${live ? ' live' : ''}"><title>${esc(sc.title)}${live ? '' : ' (in progress)'}</title><rect x="${x}" y="${sc.map.y - 11}" width="${w}" height="22" rx="11" fill="${live ? '#14130f' : '#b8b3a8'}" stroke="#f8f6f2" stroke-width="1.5"/><text x="${sc.map.x}" y="${sc.map.y + 4}" text-anchor="middle" font-size="11" font-weight="600" fill="#f2efe9">${esc(sc.short || sc.title)}</text></g>`;
        return !live ? pill : pub ? `<a href="${esc(site.public_link)}" target="_blank" rel="noopener" aria-label="${esc(sc.title)}: read it on ethereuminstitutional.org">${pill}</a>` : `<a href="${relHref(out, sc.path)}" aria-label="${esc(sc.title)}">${pill}</a>`; }).join('')
    + `</svg></div><div class="ei-legend"><span><svg width="30" height="14" aria-hidden="true"><rect x="1" y="1" width="28" height="12" rx="6" fill="#14130f"/></svg> ${pub ? 'Click a scenario to read it on ethereuminstitutional.org' : 'Click a scenario to open it'}</span></div>` : '';
  const bands = site.bands || [];
  const tile = sc => { const live = !!sc.path;
    const href = pub ? `${esc(site.public_link)}" target="_blank" rel="noopener` : relHref(out, sc.path);
    return `<${live ? `a class="ei-card tile" href="${href}"` : 'div class="ei-card tile planned"'} data-roles="${(sc.roles || []).join(' ')}">${iconSvg(sc.icon)}<h2>${esc(sc.title)}${live ? '' : ' ' + TAG}</h2><p>${esc(sc.text)}</p>`
      + `<p class="tags">${(sc.roles || []).map(r => { const x = (F.roles || []).find(y => y.id === r); return `<span>${esc(x?.short || x?.label || r)}</span>`; }).join('')}</p>` + (live ? `<span class="go">${pub ? 'Read it on ethereuminstitutional.org →' : 'Open the scenario →'}</span>` : '') + `</${live ? 'a' : 'div'}>`; };
  const bandOf = sc => bands.find(b => (b.moves || []).length === (sc.moves || []).length && (b.moves || []).every(m => (sc.moves || []).includes(m)))?.id;
  const cards = bands.map(b => { const list = (site.scenarios || []).filter(sc => bandOf(sc) === b.id).sort((a, c) => (!!c.path) - (!!a.path));
    return list.length ? `<div class="ei-band" data-band="${esc(b.id)}"><div class="ei-h"><b>${esc(b.label)}</b><span>${esc(b.text || '')}</span></div><div class="ei-cards">${list.map(tile).join('')}</div></div>` : ''; }).join('');
  const body = venn + `<div class="ei-filters">${F.roles ? chips('roles', F.roles) : ''}<button type="button" class="clear" hidden>Show all</button></div><div id="ei-cards">${cards}</div>${publicCta(site)}${relatedHtml(site, out)}
<script>(function(){ const on={roles:null}; const cards=[...document.querySelectorAll('#ei-cards .ei-card')], clear=document.querySelector('.ei-filters .clear');
  const apply=()=>{ cards.forEach(c=>{ c.hidden=!(!on.roles||c.dataset.roles.split(' ').includes(on.roles)); }); clear.hidden=!on.roles;
    document.querySelectorAll('.ei-band').forEach(b=>{ b.hidden=![...b.querySelectorAll('.ei-card')].some(c=>!c.hidden); });
    document.querySelectorAll('.ei-filter').forEach(f=>f.querySelectorAll('button').forEach(b=>{ const a=on[f.dataset.filter]===b.dataset.v; b.classList.toggle('on',a); b.setAttribute('aria-pressed',String(a)); })); };
  document.querySelectorAll('.ei-filter').forEach(f=>f.querySelectorAll('button').forEach(b=>b.addEventListener('click',()=>{ on[f.dataset.filter]=on[f.dataset.filter]===b.dataset.v?null:b.dataset.v; apply(); })));
  clear.addEventListener('click',()=>{ on.roles=null; apply(); }); })();</script>`;
  return read('src/static.html')
    .replace('__STYLE__', style + `<style>
  .ei-filters{display:flex;flex-direction:column;gap:8px;padding:14px 18px;border:1px solid var(--rule);border-radius:16px;background:var(--card)}
  .ei-filter{display:flex;flex-wrap:wrap;gap:6px;align-items:center}
  .ei-filter .rl{font-size:12px;color:var(--muted);min-width:150px}
  .ei-filter button,.ei-filters .clear{font:inherit;font-size:13px;padding:5px 11px;border-radius:10px;border:1px solid var(--rule);background:#fff;color:var(--ink);cursor:pointer}
  .ei-filter button:hover{border-color:var(--ink)}
  .ei-filter button.on{background:var(--ink);color:var(--paper);border-color:var(--ink)}
  .ei-filters .clear{align-self:flex-start;border:none;background:none;color:var(--muted);text-decoration:underline;text-underline-offset:3px;padding:2px 4px}
  .ei-card .tags{display:flex;flex-wrap:wrap;gap:5px;margin-top:4px}
  .ei-card .tags span{font-size:10px;font-weight:600;letter-spacing:.02em;text-transform:uppercase;padding:1px 7px;border-radius:8px;border:1px solid var(--rule);background:#fff;color:var(--muted)}
  .ei-card .tags span.m{border-color:#312e81;color:#312e81}
  .ei-card.planned{cursor:default;opacity:.85}
  .ei-card[hidden],.ei-band[hidden]{display:none}
  .ei-wrap.venn svg{max-width:760px;min-width:520px;margin:0 auto}
  @media (max-width:600px){ .ei-wrap.venn svg{min-width:0} }
  .ei-wrap.venn svg a rect{cursor:pointer}
  .ei-wrap.venn svg a:hover rect,.ei-wrap.venn svg a:focus rect{stroke:#14130f;stroke-width:3}
  .ei-wrap.venn svg text{pointer-events:none;font-family:var(--sans)}
  .ei-wrap.venn svg text.serif{font-family:var(--serif);letter-spacing:-.02em}
  #ei-cards{display:flex;flex-direction:column;gap:22px}
  .ei-band{display:flex;flex-direction:column;gap:12px}
  .ei-h{display:flex;flex-direction:column;gap:4px}
  .ei-h b{font-family:var(--serif);font-weight:400;font-size:22px;letter-spacing:-.02em}
  .ei-h span{font-size:14px;color:var(--muted);line-height:1.5;max-width:90ch}
  .ei-card.tile svg.ei-icon{width:96px;height:56px;display:block;margin-bottom:2px}
</style>`).replace('__TITLE__', esc(site.title)).replace('__EYEBROW__', eyebrowHtml(site, out)).replace('__HEADING__', sh.heading)
    .replace('__INTRO__', esc(site.intro)).replace('__NAV__', navHtml(out)).replace('__BODY__', body).replace('__NOTICE__', sh.notice)
    .replace('__CONTRIBUTE__', sh.contribute).replace('__FOOTNOTE__', esc(site.footnote)).replace('__VERSION__', `Version ${esc(version)} · built ${stamp}`);
}
const srcHtmlC = src => !(src || []).length ? '' : `<details class="src"><summary>Sources (${src.length})</summary><p class="src">${srcList(src)}</p></details>`;
const moreHtml = m => m && m.url ? `<p class="more"><a href="${m.url}" target="_blank" rel="noopener">${esc(m.title || 'Read more')} →</a></p>` : '';
// Long blocks (owner, 15 November 2026): a section or item may split its text into a short lead (`text`) and the rest
// (`detail`), shown behind a closed "More", so a reader sees one or two sentences first.
const detailHtml = d => d ? `<details class="ei-more-d"><summary>More</summary><p>${esc(d)}</p></details>` : '';
// `sections_collapsed: true` in a page's site.yaml folds every item behind its title (owner, 10 November 2026: the
// Identity and Privacy tiles were too long to read; a reader opens the items they care about).
// Cross-links between the maps (owner, 16 November 2026: the Identity, Privacy, Architecture and Scenarios maps read as
// silos): `see: [path, ...]` on a section or item links to another page of the site; `related` on a page lists the maps
// read alongside it, each with one line. Paths are page paths (`privacy`, `identity`), checked by the build.
const PAGE_NAME = p => (NAV.find(n => n.path === p)?.label || p) + (['identity', 'privacy', 'taxonomy', 'networks', 'web3'].includes(p) ? ' map' : ' page');
const seeHtml = (see, out) => (see || []).length ? `<p class="more see">See also ${see.map(p => `<a href="${relHref(out, p)}">${esc(PAGE_NAME(p))} →</a>`).join(' ')}</p>` : '';
const relatedHtml = (site, out) => (site.related || []).length ? `<div class="ei-related"><h2>${esc(site.related_title || 'Read alongside')}</h2><div class="ei-related-l">${site.related.map(r => `<a href="${relHref(out, r.path)}"><b>${esc(NAV.find(n => n.path === r.path)?.label || r.path)}</b><span>${esc(r.text)}</span></a>`).join('')}</div></div>` : '';
const RELATED_CSS = `<style>.ei-related{margin-top:18px;padding:16px 20px;border:1px solid var(--rule);border-radius:16px;background:var(--card)}.ei-related h2{margin:0 0 10px;font-family:var(--serif);font-weight:400;font-size:20px;letter-spacing:-.02em}.ei-related-l{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:10px}.ei-related-l a{display:flex;flex-direction:column;gap:3px;padding:10px 12px;border:1px solid var(--rule);border-radius:12px;background:#fff;color:var(--ink);text-decoration:none}.ei-related-l a:hover{border-color:var(--ink)}.ei-related-l b{font-weight:600;font-size:14px}.ei-related-l span{font-size:13px;line-height:1.45;color:var(--muted)}p.more.see a{margin-right:10px}</style>`;
// Figures (owner, 20 November 2026: the Quantum pages take three diagrams from Ethereum Institutional's own deck): an
// item may carry `figure: { svg, alt, caption }`, naming an SVG in a `figures/` folder under data/; it is drawn under the
// item's text, with the alt text as its accessible name (AGENTS.md §5: diagrams need alternative text). On a narrow
// screen the figure scrolls sideways inside its frame, never the page.
const FIGURES = (() => { const m = {}; for (const d of fs.readdirSync(path.join(root, 'data'))) { const f = path.join(root, 'data', d, 'figures');
  if (fs.existsSync(f)) for (const n of fs.readdirSync(f)) if (n.endsWith('.svg')) m[n.slice(0, -4)] = fs.readFileSync(path.join(f, n), 'utf8').replace(/<\?xml[^>]*>\s*/, '').replace('<svg ', '<svg aria-hidden="true" focusable="false" '); } return m; })();
const figureHtml = f => f ? `<figure class="ei-fig" role="img" aria-label="${esc(f.alt)}">${FIGURES[f.svg] || ''}${f.caption ? `<figcaption>${esc(f.caption)}</figcaption>` : ''}</figure>` : '';
const FIG_CSS = `<style>.ei-fig{margin:12px 0 14px;padding:14px;border:1px solid var(--rule);border-radius:12px;background:#fff;overflow-x:auto}.ei-fig svg{display:block;width:100%;min-width:560px;height:auto}.ei-fig figcaption{margin-top:8px;font-size:13px;line-height:1.45;color:var(--muted)}</style>`;
const itemHtmlC = (it, fold, out) => fold ? `<details class="ei-item"><summary>${esc(it.title)}</summary><p>${esc(it.text)}</p>${figureHtml(it.figure)}${detailHtml(it.detail)}${moreHtml(it.more)}${seeHtml(it.see, out)}${srcHtmlC(it.sources)}</details>`
  : `<h3>${esc(it.title)}</h3><p>${esc(it.text)}</p>` + figureHtml(it.figure) + detailHtml(it.detail) + moreHtml(it.more) + seeHtml(it.see, out) + srcHtmlC(it.sources);
const sectionsHtmlC = (site, out) => sectionsInner(site, out) + relatedHtml(site, out);
// A categorized list (owner, 16 November 2026: the many tiles under the Identity map were too much): `section_groups`
// in site.yaml ({ id, title }) and a `group` on each section draw the narrative as a list under a few headings, every
// section closed until opened, its items folded inside it as before.
const sectionListHtml = (site, out) => `<div class="ei-seclist">${site.section_groups.map(g => { const list = site.sections.filter(sec => sec.group === g.id);
  return list.length ? `<section class="ei-secgroup"><h2>${g.icon ? iconSvg(g.icon, 'ei-icon grp') : ''}<span>${esc(g.title)}</span></h2>${list.map(sec => `<details class="ei-sec"><summary><b>${esc(sec.title)}</b>${sec.text ? `<span>${esc(sec.text)}</span>` : ''}</summary><div class="ei-sec-body">${detailHtml(sec.detail)}${seeHtml(sec.see, out)}`
    + (sec.items || []).map(it => itemHtmlC(it, true, out)).join('') + '</div></details>').join('')}</section>` : ''; }).join('')}</div>`;
const SECLIST_CSS = `<style>.ei-secgroup>h2 svg.ei-icon.grp{width:84px;height:49px;flex:0 0 auto}.ei-seclist{display:flex;flex-direction:column;gap:22px;margin-top:18px}.ei-secgroup>h2{display:flex;align-items:center;gap:12px;margin:0 0 8px;font-family:var(--serif);font-weight:400;font-size:22px;letter-spacing:-.02em}.ei-secgroup{padding:4px 0}details.ei-sec{border-top:1px solid var(--rule);background:transparent}.ei-secgroup details.ei-sec:last-child{border-bottom:1px solid var(--rule)}details.ei-sec>summary{list-style:none;cursor:pointer;display:grid;grid-template-columns:18px 1fr;column-gap:8px;padding:12px 4px}details.ei-sec>summary::-webkit-details-marker{display:none}details.ei-sec>summary::before{content:'';grid-row:1/3;margin-top:7px;width:7px;height:7px;border-right:1.6px solid var(--ink);border-bottom:1.6px solid var(--ink);transform:rotate(-45deg);transition:transform .15s}details.ei-sec[open]>summary::before{transform:rotate(45deg)}details.ei-sec>summary b{font-size:16px;font-weight:600;line-height:1.4}details.ei-sec>summary span{grid-column:2;font-size:14px;line-height:1.5;color:var(--muted);max-width:95ch}details.ei-sec>summary:hover b{text-decoration:underline;text-underline-offset:3px}.ei-sec-body{padding:0 4px 14px 30px;max-width:95ch}.ei-sec-body details.ei-item{border-top:1px solid var(--rule);padding:9px 0}.ei-sec-body details.ei-item summary{cursor:pointer;font-size:14px;font-weight:600;line-height:1.4}.ei-sec-body details.ei-item[open] summary{margin-bottom:6px}.ei-sec-body p{margin:0 0 6px;font-size:14px;line-height:1.55}</style>`;
const sectionsInner = (site, out) => (site.section_groups || []).length && (site.sections || []).length ? sectionListHtml(site, out) : (site.sections || []).length ? `<div class="ei-sections${site.sections_collapsed ? ' folded' : ''}">${site.sections.map(sec => `<div class="ei-section"><h2>${esc(sec.title)}${sec.wip ? '<span class="wip">in progress</span>' : ''}</h2>${sec.text ? `<p>${esc(sec.text)}</p>` : ''}${detailHtml(sec.detail)}${seeHtml(sec.see, out)}`
  + (sec.items || []).map(it => itemHtmlC(it, site.sections_collapsed, out)).join('') + '</div>').join('')}</div>` : '';
// A scenario page: an at-a-glance strip, the actors, the swimlane with its panel, the steps as a numbered list, then
// collapsible blocks (owner, 7 November 2026: the pages were busy); every block starts closed, the argument too.
const MONEY_CIRCLES = new Set(['dt', 'td', 'sc', 'wcbdc', 'rcbdc', 'cbdc', 'fmi', 'lsc', 'nat', 'btc', 'eth']);
const STEP_KIND = { offchain: 'off-ledger', onchain: 'on the ledger', atomic: 'one transaction' };
const blockHtml = (title, help, inner, open) => `<details class="ei-block"${open ? ' open' : ''}><summary><b>${esc(title)}</b>${help ? `<span>${esc(help)}</span>` : ''}</summary><div class="ei-block-body">${inner}</div></details>`;
function renderScenario({ site, sc, out }) {
  const tpl = read('src/template.html'), style = tpl.slice(tpl.indexOf('<style>'), tpl.indexOf('</style>') + 8);
  const lead = (sc.sections || []).filter(x => x.lead), rest = (sc.sections || []).filter(x => !x.lead);
  const data = { actors: sc.actors, steps: sc.steps, kind: 'scenario', version,
    panel: site.panel_default || { title: site.heading.text, text: 'Hover over a step in the diagram to read what happens; click to pin it.' } };
  const tags = (sc.tags || []).length ? `<div class="ei-tags">${sc.tags.map(t => `<span class="${t.kind === 'move' ? 'm' : ''}">${esc(t.label)}</span>`).join('')}</div>` : '';
  // at a glance: what moves, who is in it, the atomic transactions, the money and the asset, when it was checked
  const moves = (sc.tags || []).filter(t => t.kind === 'move').map(t => t.label);
  const who = sc.actors.filter(a => a.kind !== 'observer' && a.kind !== 'ledger').map(a => a.name);
  const atomic = sc.steps.filter(s => s.kind === 'atomic').map(s => s.title);
  const money = (sc.tokens || []).filter(t => MONEY_CIRCLES.has(t.circle)).map(t => t.name), asset = (sc.tokens || []).filter(t => t.circle && !MONEY_CIRCLES.has(t.circle)).map(t => t.name);
  const dates = [...(sc.sources || []), ...(sc.tokens || []).flatMap(t => t.sources || [])].map(x => String(x.checked || '')).filter(Boolean).sort();
  const checked = dates.length ? new Date(dates[dates.length - 1]).toLocaleDateString('en-US', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }) : '';
  const glanceRows = [['What moves', moves.join(', ')], ['Who is in it', who.join(', ')], [`In one transaction (${atomic.length})`, atomic.join('; ')], ['The money', money.join(', ')], ['The asset', asset.join(', ')], ['Checked', checked]].filter(r => r[1]);
  const glance = `<dl class="ei-glance">${glanceRows.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>`;
  const actorsHtml = `<div class="ei-actors">${sc.actors.map(a => `<div class="ei-actor"><h3><i class="${esc(a.kind || 'institution')}"></i>${esc(a.name)}</h3><p>${esc(a.role)}</p></div>`).join('')}</div>`;
  const stepsHtml = `<ol class="ei-steps">${sc.steps.map(s => `<li class="${esc(s.kind || 'offchain')}"><details data-step="${s.n}"><summary><span class="n">${s.n}</span>${esc(s.title)}<span class="kind">${STEP_KIND[s.kind] || STEP_KIND.offchain}</span></summary><div class="body"><p>${esc(s.text)}</p>${(s.standards || []).length ? `<p class="src">Standards: ${s.standards.map(esc).join(', ')}</p>` : ''}</div></details></li>`).join('')}</ol>`;
  const tokensHtml = blockHtml('Tokens from the taxonomy', `${(sc.tokens || []).length} tokens, with live examples and sources.`, `<div class="ei-cards2">${(sc.tokens || []).map(t => `<div class="ei-card2"><h3>${t.circle ? `<a href="${relHref(out, 'taxonomy')}">${esc(t.name)}</a>` : esc(t.name)}</h3>${t.place ? `<p class="sub">${esc(t.place)}</p>` : ''}<p>${esc(t.role)}</p>${t.example ? `<p class="sub" style="margin-top:6px">${esc(t.example)}</p>` : ''}${srcHtmlC(t.sources)}</div>`).join('')}</div>`, false);
  const stdHtml = blockHtml('EVM token standards to consider', sc.standards_help || '', `<table class="ei-std"><thead><tr><th>Standard</th><th>Status</th><th>Role in this scenario</th></tr></thead><tbody>${(sc.standards || []).map(x => `<tr><td><a href="${x.url}" target="_blank" rel="noopener">${esc(x.id)}</a><br><span style="color:var(--muted);font-size:12px">${esc(x.title)}</span></td><td><span class="st">${esc(x.status)}</span></td><td>${esc(x.role)}</td></tr>`).join('')}</tbody></table>`, false);
  const sectionBlock = (sec, open) => blockHtml(sec.title, sec.text || `${(sec.items || []).length} items.`, sectionsHtmlC({ sections: [Object.assign({}, sec, { text: '' })] }, out), open);
  const sourcesBlock = (sc.sources || []).length ? blockHtml('Sources', `${sc.sources.length} sources, each with the date checked.`, `<p class="src" style="font-size:12px;color:var(--muted)">${srcList(sc.sources)}</p>`, false) : '';
  return fillCommon(read('src/scenario.html').replace('__STYLE__', style), { site, out, data })
    .replace('__ICON__', iconSvg(sc.icon, 'ei-icon hero')).replace('__TAGS__', tags).replace('__GLANCE__', glance).replace('__ACTORS__', actorsHtml).replace('__STEPS__', stepsHtml).replace('__TOKENS__', tokensHtml).replace('__STANDARDS__', stdHtml)
    .replace('__FLOW_HELP__', esc(sc.flow_help || 'Each column is an actor; each row is a step. Dashed arrows are off-ledger, solid arrows are on the ledger, and a band across several columns is one transaction that either completes in full or not at all. The numbered list below opens each step.'))
    .replace('__LEAD__', lead.map(sec => sectionBlock(sec, false)).join(''))
    .replace('__SECTIONS__', rest.map(sec => sectionBlock(sec, false)).join('') + sourcesBlock);
}
// Article layout (owner, 20 November 2026: the Quantum pages read as jumbled): `layout: article` in a static page's
// site.yaml draws its sections as a readable column (about 720px of text, figures a little wider), each item a serif
// heading with its More, link and Sources on one line; an "On this page" list beside it on desktop, folded on a phone;
// and, when the parent page lists its sub-pages as cards, a numbered strip of the series at the top and previous and
// next links at the bottom. The page heading is not repeated as a section title.
const plainText = t => String(t || '').replace(/\[\[\/?hl\]\]/g, '');
const slugId = t => plainText(t).toLowerCase().replace(/[’']/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const seriesOf = out => { const parent = out.split('/').slice(0, -1).join('/'); const pg = parent && PAGES.find(x => x.out === parent);
  if (!pg) return null; const cards = parse(read(path.join(pg.dir, 'site.yaml'))).cards || []; const i = cards.findIndex(c => c.path === out);
  return i < 0 ? null : { parent, cards, i }; };
function articleHtml(site, out) {
  const ser = seriesOf(out), items = (site.sections || []).flatMap(sec => [{ sec }, ...(sec.items || []).map(it => ({ it }))]);
  const strip = ser ? `<nav class="ei-series" aria-label="Pages in this series">${ser.cards.map((c, k) => `<a href="${relHref(out, c.path)}"${k === ser.i ? ' aria-current="page"' : ''}><span class="n">${k + 1}</span><span>${esc(c.title)}</span></a>`).join('')}</nav>` : '';
  const toc = items.filter(x => x.it).map(({ it }) => `<li><a href="#${slugId(it.title)}">${esc(it.title)}</a></li>`).join('');
  const foot = it => { const parts = [detailHtml(it.detail), it.more?.url ? `<a class="lnk" href="${it.more.url}" target="_blank" rel="noopener">${esc(it.more.title || 'Read more')} →</a>` : '', seeHtml(it.see, out), srcHtmlC(it.sources)].filter(Boolean);
    return parts.length ? `<div class="ei-art-foot">${parts.join('')}</div>` : ''; };
  const body = (site.sections || []).map(sec => (plainText(sec.title) !== plainText(site.heading?.text) ? `<h2 class="ei-art-sec">${esc(sec.title)}</h2>` : '') + (sec.text ? `<p>${esc(sec.text)}</p>` : '')
    + (sec.items || []).map(it => `<article class="ei-art-item" id="${slugId(it.title)}"><h3>${esc(it.title)}</h3><p>${esc(it.text)}</p>${figureHtml(it.figure)}${foot(it)}</article>`).join('')).join('');
  const pn = ser ? `<nav class="ei-pn" aria-label="Previous and next">${ser.i > 0 ? `<a class="prev" href="${relHref(out, ser.cards[ser.i - 1].path)}"><span>← Previous</span><b>${esc(ser.cards[ser.i - 1].title)}</b></a>` : `<a class="prev" href="${relHref(out, ser.parent)}"><span>← Overview</span><b>${esc(NAV.find(n => n.path === ser.parent)?.label || 'Overview')}</b></a>`}${ser.i < ser.cards.length - 1 ? `<a class="next" href="${relHref(out, ser.cards[ser.i + 1].path)}"><span>Next →</span><b>${esc(ser.cards[ser.i + 1].title)}</b></a>` : ''}</nav>` : '';
  return `${strip}<div class="ei-art"><aside class="ei-toc"><details open><summary>On this page</summary><ol>${toc}</ol></details><script>if(matchMedia('(max-width:960px)').matches)document.currentScript.previousElementSibling.open=false</script></aside><div class="ei-art-main">${body}${pn}</div></div>`;
}
const ARTICLE_CSS = `<style>
.ei-series{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px;margin:4px 0 22px}
.ei-series a{display:flex;gap:10px;align-items:center;padding:10px 12px;border:1px solid var(--rule);border-radius:12px;background:var(--card);color:var(--ink);text-decoration:none;font-size:14px;line-height:1.3}
.ei-series a:hover{border-color:var(--ink)}
.ei-series a[aria-current]{border-color:var(--ink);background:#fff;font-weight:600}
.ei-series .n{flex:none;display:inline-grid;place-items:center;width:24px;height:24px;border-radius:50%;border:1px solid var(--ink);font-size:12px;font-weight:600}
.ei-series a[aria-current] .n{background:var(--ink);color:#fff}
.ei-art{display:grid;grid-template-columns:200px minmax(0,780px);gap:44px;justify-content:center;align-items:start}
.ei-toc{position:sticky;top:20px;font-size:13px}
.ei-toc summary{font-weight:600;cursor:pointer;margin-bottom:8px;list-style:none}
@media (max-width:960px){.ei-toc summary{list-style:revert;padding:8px 12px;border:1px solid var(--rule);border-radius:10px;background:var(--card);margin-bottom:6px}}
.ei-toc summary::-webkit-details-marker{display:none}
.ei-toc ol{margin:0;padding:0;list-style:none;border-left:1px solid var(--rule)}
.ei-toc li a{display:block;padding:5px 0 5px 12px;color:var(--muted);text-decoration:none;line-height:1.35}
.ei-toc li a:hover{color:var(--ink)}
.ei-art-main{min-width:0}
.ei-art-sec{font-family:var(--serif);font-weight:400;font-size:24px;letter-spacing:-.02em;margin:8px 0 4px}
.ei-art-item{padding:22px 0;border-top:1px solid var(--rule);scroll-margin-top:16px}
.ei-art-item:first-child{border-top:0;padding-top:4px}
.ei-art-item h3{font-family:var(--serif);font-weight:400;font-size:23px;line-height:1.25;letter-spacing:-.015em;margin:0 0 8px}
.ei-art-item>p{max-width:700px;margin:0;font-size:16.5px;line-height:1.62;color:var(--ink)}
.ei-art-item .ei-fig{margin:16px 0 4px}
.ei-art-foot{display:flex;flex-wrap:wrap;align-items:baseline;gap:6px 18px;margin-top:12px;font-size:13px;color:var(--muted)}
.ei-art-foot a{color:var(--ink)}
.ei-art-foot details{margin:0}
.ei-art-foot details>summary{cursor:pointer;color:var(--ink);font-weight:600;font-size:13px}
.ei-art-foot details[open]{flex-basis:100%}
.ei-art-foot details[open]>p{max-width:700px;font-size:15px;line-height:1.6;margin:6px 0 2px;color:var(--ink)}
.ei-art-foot details.src[open]>p{font-size:12px;line-height:1.55;color:var(--muted)}
.ei-art-foot details.ei-more-d>summary,.ei-art-foot details.ei-more-d[open]>summary{display:inline;font-size:0;text-decoration:none}
.ei-art-foot details.ei-more-d>summary::after{content:'More';font-size:13px;font-weight:600;text-decoration:underline;text-underline-offset:3px}
.ei-art-foot details.ei-more-d[open]>summary::after{content:'Less'}
.ei-art-foot details.ei-more-d[open]>p{font-size:15.5px;line-height:1.62;color:var(--ink)}
.ei-art-foot p.more{margin:0}
.ei-pn{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:26px;padding-top:18px;border-top:1px solid var(--rule)}
.ei-pn a{display:flex;flex-direction:column;gap:2px;padding:12px 14px;border:1px solid var(--rule);border-radius:12px;background:var(--card);color:var(--ink);text-decoration:none}
.ei-pn a:hover{border-color:var(--ink)}
.ei-pn a span{font-size:12px;color:var(--muted)}
.ei-pn a b{font-family:var(--serif);font-weight:400;font-size:18px}
.ei-pn .next{grid-column:2;text-align:right}
@media (max-width:960px){.ei-art{grid-template-columns:minmax(0,1fr);gap:8px}.ei-toc{position:static}.ei-toc details:not([open])+*{display:none}}
@media (max-width:700px){.ei-series{grid-template-columns:1fr 1fr}.ei-series a{font-size:13px;padding:8px 10px}.ei-art-item h3{font-size:20px}.ei-art-item>p{font-size:16px}.ei-pn{grid-template-columns:1fr}.ei-pn .next{grid-column:1}}
</style>`;
const CARDN_CSS = `<style>.ei-card-n{display:inline-grid;place-items:center;width:24px;height:24px;margin-right:10px;border-radius:50%;background:var(--ink);color:#fff;font-family:var(--sans);font-size:12px;font-weight:600;vertical-align:4px}</style>`;
function renderStatic({ site, out }) {
  const tpl = read('src/template.html'), style = tpl.slice(tpl.indexOf('<style>'), tpl.indexOf('</style>') + 8);
  const sh = shared(site);
  const cardsHtml = cards => `<div class="ei-cards">${cards.map((c, k) => { const n = NAV.find(x => x.path === c.path);
        return `<a class="ei-card" href="${relHref(out, c.path)}">${iconSvg(c.icon)}<h2>${site.numbered ? `<span class="ei-card-n">${k + 1}</span>` : ''}${esc(c.title)}${n?.wip ? ' ' + TAG : ''}</h2><p>${esc(c.text)}</p><span class="go">Open →</span></a>`; }).join('')}</div>`;
  // home page (owner, 15 November 2026): the cards under three questions, in the menu's order; no reading path, so each
  // reader goes as they see fit
  const body = site.groups
    ? site.groups.map(g => `<section class="ei-group"><h2 class="ei-group-h">${esc(g.title)}</h2>${cardsHtml(g.cards)}</section>`).join('')
    : site.cards
    ? cardsHtml(site.cards)
    : site.layout === 'article' && (site.sections || []).length ? articleHtml(site, out)
    : (site.sections || []).length ? sectionsHtmlC({ sections: site.sections, related: site.related }, out) : `<div class="ei-wip">This page is being drafted and will appear here. Follow progress, or suggest what it should cover, on GitHub.</div>`;
  return read('src/static.html')
    .replace('__STYLE__', style).replace('__TITLE__', esc(site.title)).replace('__EYEBROW__', eyebrowHtml(site, out)).replace('__HEADING__', sh.heading)
    .replace('__INTRO__', esc(site.intro)).replace('__NAV__', navHtml(out)).replace('__BODY__', body).replace('__NOTICE__', sh.notice)
    .replace('__CONTRIBUTE__', sh.contribute).replace('__FOOTNOTE__', esc(site.footnote)).replace('__VERSION__', `Version ${esc(version)} · built ${stamp}`);
}
const swatch = l => l.kind === 'pill'
    ? (l.hollow ? `<svg width="30" height="14" aria-hidden="true"><rect x="1" y="1" width="28" height="12" rx="6" fill="#fff" stroke="${esc(l.color || '#14130f')}" stroke-width="1.5"/></svg>`
      : `<svg width="30" height="14" aria-hidden="true"><rect x="1" y="1" width="28" height="12" rx="6" fill="${esc(l.color || '#14130f')}"/></svg>`)
    : l.kind === 'span'
    ? `<svg width="46" height="14" aria-hidden="true"><rect x="1" y="1" width="44" height="12" rx="6" fill="none" stroke="${esc(l.color || '#6b6760')}" stroke-width="1.3" stroke-dasharray="3 2"/><rect x="1" y="1" width="20" height="12" rx="6" fill="${esc(l.color || '#6b6760')}"/></svg>`
    : l.kind === 'family'
    ? `<svg width="14" height="14" aria-hidden="true"><path d="M7 1 L13 7 L7 13 L1 7 Z" fill="${esc(l.color || '#14130f')}"/></svg>`
    : l.kind === 'expand'
    ? `<svg width="40" height="18" aria-hidden="true"><ellipse cx="17" cy="9" rx="15" ry="7" fill="#e3e7ea" stroke="${esc(l.color || '#14130f')}" stroke-width="1.5"/><text x="36" y="13" text-anchor="middle" font-size="12" font-weight="600" fill="#615f5a">+</text></svg>`
    : l.kind === 'mark'
    ? `<svg width="40" height="18" aria-hidden="true"><rect x="1" y="4" width="28" height="12" rx="6" fill="${esc(l.pill || '#6b6760')}"/><circle cx="30" cy="8" r="7.5" fill="${esc(l.color || '#14130f')}" stroke="#f8f6f2" stroke-width="1.5"/><text x="30" y="10" text-anchor="middle" font-size="5" font-weight="700" fill="#f2efe9">ETH</text></svg>`
    : `<svg width="22" height="18" aria-hidden="true"><ellipse cx="11" cy="9" rx="10" ry="8" fill="none" stroke="${esc(l.color || '#14130f')}" stroke-width="1.5"/><ellipse cx="11" cy="9" rx="6" ry="4.8" fill="none" stroke="${esc(l.color || '#14130f')}" stroke-width="1.5"/><circle cx="11" cy="9" r="2" fill="${esc(l.color || '#14130f')}"/></svg>`;
const legendHtml = site => (site.legend || []).length ? `<div class="ei-legend">${site.legend.map(l => `<span>${swatch(l)} ${esc(l.text)}</span>`).join('')}</div>` : '';
// placeholders common to every page that carries a diagram (map and radial templates)
function fillCommon(html, { site, out, data }) {
  const sh = shared(site);
  return html
    .replace('__DATA__', JSON.stringify(data).replace(/<\/script/gi, '<\\/script'))
    .replace('__TITLE__', esc(site.title)).replace('__EYEBROW__', eyebrowHtml(site, out)).replace('__HEADING__', sh.heading)
    .replace('__INTRO__', esc(site.intro) + (site.intro_more ? ` <button type="button" class="ei-more" aria-expanded="false" aria-controls="ei-intro-more" data-more="${esc(site.intro_more_label || 'More')}" data-less="${esc(site.intro_less_label || 'Less')}">${esc(site.intro_more_label || 'More')}</button>` : ''))
    // `intro_more_link: {label, path}`: a `{link}` in intro_more becomes a link to that map, relative like the navigation
    .replace('__INTRO_MORE__', site.intro_more ? `<p class="sub more" id="ei-intro-more" hidden>${esc(site.intro_more).replace('{link}', site.intro_more_link ? `<a href="${relHref(out, site.intro_more_link.path)}">${esc(site.intro_more_link.label)}</a>` : '')}</p>` : '')
    .replace('__FOOTNOTE__', esc(site.footnote)).replace('__SVG_LABEL__', esc(site.svg_label || `Diagram: ${site.title}`))
    .replace('__PANEL_TITLE__', esc(data.panel.title)).replace('__PANEL_TEXT__', esc(data.panel.text))
    .replace('__NAV__', navHtml(out)).replace('__LEGEND__', legendHtml(site))
    .replace('__NOTICE__', sh.notice).replace('__CONTRIBUTE__', sh.contribute)
    .replace('__VERSION__', `Version ${esc(version)} · built ${stamp}`);
}
function render({ circles, layout, alt, tokens, site, lenses, out }) {
  const data = {
    palette: circles.palette, containers: circles.containers || [], children: circles.children || {}, inherit_status: circles.inherit_status || {},
    circles: circles.circles.map(c => Object.assign({}, c, layout.circles[c.id])),
    tokens: site.facets ? tokens.tokens.map(t => Object.assign({}, t, { facts: facts(t, site) })) : tokens.tokens,
    lenses, version, bridges: layout.bridges || {}, annotations: layout.annotations || [], canvas: layout.canvas,
    // the narrow-screen geometry (layout-column.yaml and the badges' `column` places); the page swaps to it under 900px
    alt: alt ? { canvas: alt.canvas, circles: alt.circles, tokens: Object.fromEntries(tokens.tokens.filter(t => t.column).map(t => [t.ticker, t.column])), bridges: alt.bridges || {}, annotations: alt.annotations || [] } : null,
    facets: site.facets ? { title: site.facets_title || 'Focus on', help: site.facets_help || '', groups: site.facet_groups || [], list: site.facets, presets: site.facet_presets || [],
      as_of: new Date(site.facts_as_of).toLocaleDateString('en-US', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }) } : null,
    lens_groups: site.lens_groups || [], badge: site.badge || 'disc', pill_scale: site.pill_scale || 1, facets_noun: site.facets_noun || 'design',
    panel: site.panel_default || { title: site.heading.text, text: 'Hover over a circle to preview how Ethereum Institutional defines it; click to pin the definition here.' },
    panel_click: !!site.panel_click,   // click-only panel (owner, 12 November 2026)
    glance_facts: site.glance_facts || [],   // fact rows at the top of each network's At a glance chart (owner, 13 November 2026)
    // `theme: studio` (owner, 25 November 2026, a proposal): the website designer's look on our own layout: monochrome
    // brand-teal circles with light fills, chip labels for the top-level groups, sans labels and soft cards
    theme: site.theme || null,
    lens_menu: site.lens_menu || 'Regime',
    fit: !!site.fit,
    text_scale: site.text_scale || 1,         // wide layout only: every map text grows by this factor (template TS)                          // studio theme: cap the wide map at the screen's height
    map_title: site.map_title !== false,     // false hides the map's own title (the outer box's label)   // studio theme: the label of the lens menu above the map
    tour: site.tour || [],   // guided tour steps (studio theme): circle, optional lens, open, badge, pin, title, text
    // grid pages name a badge by the sidebar noun ("Route") and say what a hollow pill means on that page
    what: site.kind === 'grid' ? (n => n.charAt(0).toUpperCase() + n.slice(1))(site.facets_noun || 'design') : null,
    hollow_label: site.hollow_label || null,
  };
  return fillCommon(read('src/template.html'), { site, out, data })
    .replace('__LENS_TITLE__', esc(site.lens_title || 'Regulatory lenses')).replace('__LENS_HELP__', esc(site.lens_help))
    .replace('__CANVAS_W__', layout.canvas.width).replace('__CANVAS_H__', layout.canvas.height).replace('__TALL__', layout.canvas.height > layout.canvas.width ? ' tall' : '')
    .replace('__SECTIONS__', sectionsHtmlC(site, out)); // narrative under the map (sources collapsed, optional `more` links)
}
// sources: inline when three or fewer, otherwise collapsed behind a "Sources (n)" toggle
const srcList = src => src.map(s => `<a href="${s.url}" target="_blank" rel="noopener">${esc(s.title)}</a>${s.checked ? ` (checked ${esc(s.checked)})` : ''}`).join('; ');
const srcHtml = src => !(src || []).length ? '' : src.length <= 3 ? `<p class="src">Sources: ${srcList(src)}</p>` : `<details class="src"><summary>Sources (${src.length})</summary><p class="src">${srcList(src)}</p></details>`;
const sectionsHtml = site => (site.sections || []).length ? `<div class="ei-sections">${site.sections.map(sec => `<div class="ei-section"><h2>${esc(sec.title)}${sec.wip ? '<span class="wip">in progress</span>' : ''}</h2>${sec.text ? `<p>${esc(sec.text)}</p>` : ''}${sec.fold_items ? '' : detailHtml(sec.detail)}`
  // `fold_items: true` puts the section's detail and items behind its one "More" (owner, 15 November 2026: Adoption's evidence)
  + ((items => sec.fold_items ? `<details class="ei-more-d"><summary>More</summary>${sec.detail ? `<p>${esc(sec.detail)}</p>` : ''}${items}</details>` : items)(
    (sec.items || []).map(it => `<h3>${esc(it.title)}</h3><p>${esc(it.text)}</p>` + detailHtml(it.detail) + srcHtml(it.sources)).join(''))) + '</div>').join('')}</div>` : '';
const radialLensHtml = (site, lenses) => lenses.length ? `<div class="ei-lens radial" id="ei-lens"><div class="ei-lens-head"><b>${esc(site.lens_title || 'Compare')}</b><span>${esc(site.lens_help || '')}</span></div><div class="row">`
  + lenses.map(L => `<button type="button" data-lens="${esc(L.id)}" aria-pressed="false" style="--c:${esc(L.color)}"><span class="sw"></span>${esc(L.menu || L.name)}</button>`).join('') + '</div></div>' : '';
const statsHtml = site => site.stats ? `<div class="ei-stats-head"><b>${esc(site.stats.title)}</b>${site.stats.text ? `<span>${esc(site.stats.text)}</span>` : ''}</div><div class="ei-stats">${(site.stats.items || []).map(st => `<div class="ei-stat"><p class="n">${esc(st.value)}</p><p class="l">${esc(st.label)}</p><p>${esc(st.text)}</p>`
  + srcHtml(st.sources) + '</div>').join('')}</div>` : '';
function renderRadial({ site, rings, themes, layout, lenses, out, gauges }) {
  const tpl = read('src/template.html'), style = tpl.slice(tpl.indexOf('<style>'), tpl.indexOf('</style>') + 8);
  const sorted = [...(lenses || [])].sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
  const data = {
    rings: rings.rings.map(r => Object.assign({ fs: 20 }, r, layout ? layout.rings[r.id] : {})), themes: themes.themes, version, kind: gauges ? 'gauges' : 'radial',
    default_lens: site.default_lens, scale: site.scale,
    lenses: sorted.map(L => ({ id: L.id, name: L.name, short: L.short, color: L.color, intro: L.intro, cells: L.cells, notes: L.notes || {}, readings: L.readings || {}, verdicts: L.verdicts || {}, sources: L.sources || [] })),
    glossary: site.glossary || {},
    layout: layout ? { canvas: layout.canvas, cx: layout.cx, cy: layout.cy, hub: layout.hub, hub_label: layout.hub_label, hub_fs: layout.hub_fs, cell_fs: layout.cell_fs } : null,
    panel: site.panel_default || { title: site.heading.text, text: 'Hover over a cell to preview how Ethereum Institutional describes it; click to pin the description here.' },
  };
  return fillCommon(read(gauges ? 'src/gauges.html' : 'src/radial.html').replace('__STYLE__', style), { site, out, data })
    .replace('__LENSES__', radialLensHtml(site, sorted)).replace('__SECTIONS__', sectionsHtml(site)).replace('__STATS__', statsHtml(site)).replace('__SCORE__', site.score ? `<div class="ei-score" id="ei-score"><b class="t">${esc(site.score.title)}</b><span class="n">0</span><span class="of"></span><span class="bar"><i></i></span><button type="button" class="adjust" aria-expanded="false" aria-controls="ei-sliders">Adjust weights</button></div>` : '').replace('__SCORE_TEXT__', esc(site.score?.text || ''));
}

// ---------- architecture page ----------
// kind: architecture, a blueprint. architecture.yaml holds client_context, domains (each with components), connections
// (from, to, kind, label), flows and meta; overview.yaml groups every drawn component (one with a type) into the areas
// the page draws and lays out itself; layout.yaml lists the two rails (components without a type, listed under it).
const ARCH_STATUS = ['existing', 'extend', 'new', 'evaluate'];
const ARCH_SOURCE = ['brief', 'suggested'];
const ARCH_TYPES = ['system', 'process', 'technology', 'control', 'key'];
const ARCH_KINDS = ['instruction', 'data', 'control'];
const ARCH_FIELDS = new Set(['id', 'name', 'short', 'status', 'source', 'maps_to', 'notes', 'domain', 'type', 'sources']);
const human = k => String(k).replace(/_/g, ' ').replace(/^./, c => c.toUpperCase());
const refLabel = k => human(String(k).replace(/_map$/, ''));
const refAbbr = k => String(k).replace(/_map$/, '').split('_').map(w => w[0].toUpperCase()).join('');
const archComponents = map => (map.domains || []).flatMap(d => (d.components || []).map(c => Object.assign({ source: d.source || 'brief' }, c, { domain: d.id })));
const archClients = map => (map.client_context?.segments || []).map(s => ({ id: `CL.${s.id}`, name: s.name, states: s.states || [] }));
function validateArchitecture({ dir, site, map, layout, overview }) {
  const errors = validateStatic({ dir, site }), w = f => `${dir}/${f}`;
  const doms = map.domains || [], dIds = new Set(doms.map(d => d.id));
  if (dIds.size !== doms.length) errors.push(`${w('architecture.yaml')}: duplicate domain ids`);
  const comps = archComponents(map), cIds = new Set(comps.map(c => c.id));
  if (cIds.size !== comps.length) errors.push(`${w('architecture.yaml')}: duplicate component ids: ${comps.map(c => c.id).filter((x, i, a) => a.indexOf(x) !== i).join(', ')}`);
  const nodeIds = new Set([...cIds, ...archClients(map).map(c => c.id)]);
  const refs = new Set(Object.keys(map.meta?.reference_maps || {}));
  for (const k of ARCH_STATUS) if (!map.meta?.status_legend?.[k]) errors.push(`${w('architecture.yaml')}: meta.status_legend needs "${k}"`);
  for (const d of doms) {
    if (!d.id || !d.name) errors.push(`${w('architecture.yaml')}: every domain needs an id and a name`);
    if (!(d.components || []).length) errors.push(`${w('architecture.yaml')}: domain "${d.id}" has no components`);
  }
  for (const c of comps) {
    if (!c.id || !c.name) errors.push(`${w('architecture.yaml')}: every component needs an id and a name (in ${c.domain})`);
    if (c.id && !String(c.id).startsWith(c.domain + '.')) errors.push(`${w('architecture.yaml')}: component "${c.id}" should be numbered under its domain ${c.domain}`);
    if (!ARCH_STATUS.includes(c.status)) errors.push(`${w('architecture.yaml')}: component "${c.id}" status must be ${ARCH_STATUS.join(' | ')}`);
    if (!ARCH_SOURCE.includes(c.source)) errors.push(`${w('architecture.yaml')}: component "${c.id}" source must be ${ARCH_SOURCE.join(' or ')}`);
    if (c.type && !ARCH_TYPES.includes(c.type)) errors.push(`${w('architecture.yaml')}: component "${c.id}" type must be ${ARCH_TYPES.join(' | ')}`);
    for (const r of c.maps_to || []) if (!refs.has(r)) errors.push(`${w('architecture.yaml')}: component "${c.id}" maps to unknown reference map "${r}"`);
    for (const x of c.sources || []) if (!x.title || !/^https?:\/\//.test(x.url || '') || !/^\d{4}-\d{2}-\d{2}$/.test(String(x.checked || ''))) errors.push(`${w('architecture.yaml')}: source on component "${c.id}" needs a title, a URL and checked (YYYY-MM-DD)`);
  }
  // placement: a component with a type is drawn in an area (overview.yaml, checked below); one without sits in a rail
  const asRail = (layout.rails || []).flatMap(r => r.items || []);
  for (const id of asRail) { const c = comps.find(x => x.id === id); if (!c) errors.push(`${w('layout.yaml')}: rail lists unknown component "${id}"`); else if (c.type) errors.push(`${w('layout.yaml')}: "${id}" has a type, so it is drawn in an area, not listed in a rail`); }
  for (const c of comps.filter(x => !x.type)) { const n = asRail.filter(x => x === c.id).length; if (n !== 1) errors.push(`${w('layout.yaml')}: "${c.id}" (no type) is in the rails ${n} times (must be once)`); }
  for (const r of layout.rails || []) if (!r.id || !r.label || !(r.items || []).length) errors.push(`${w('layout.yaml')}: every rail needs an id, a label and items`);
  for (const e of map.connections || []) {
    for (const k of ['from', 'to']) if (!nodeIds.has(e[k])) errors.push(`${w('architecture.yaml')}: connection ${e.from} to ${e.to} names unknown "${e[k]}"`);
    for (const k of ['from', 'to']) if (asRail.includes(e[k])) errors.push(`${w('architecture.yaml')}: connection ${e.from} to ${e.to}: "${e[k]}" sits in a rail; only nodes connect`);
    if (e.kind && !ARCH_KINDS.includes(e.kind)) errors.push(`${w('architecture.yaml')}: connection ${e.from} to ${e.to} kind must be ${ARCH_KINDS.join(' | ')}`);
    if (e.sides && !(Array.isArray(e.sides) && e.sides.length === 2 && e.sides.every(x => ['t', 'b', 'l', 'r'].includes(x)))) errors.push(`${w('architecture.yaml')}: connection ${e.from} to ${e.to} sides must be [from, to], each t, b, l or r`);
  }
  for (const f of map.flows || []) {
    if (!f.id || !f.name || !(f.path || []).length) errors.push(`${w('architecture.yaml')}: every flow needs an id, a name and a path`);
    if (!(map.meta?.flow_groups || {})[f.group]) errors.push(`${w('architecture.yaml')}: flow "${f.id}" group must be one of meta.flow_groups`);
    for (const n of f.path || []) if (!nodeIds.has(n)) errors.push(`${w('architecture.yaml')}: flow "${f.id}" names unknown component "${n}"`);
    // a flow is traced in the diagram, so every step must be drawn there: a client or a component with a type, not a rail item
    for (const n of f.path || []) { const c = comps.find(x => x.id === n); if (c && !c.type) errors.push(`${w('architecture.yaml')}: flow "${f.id}" step "${n}" sits in a rail, which the diagram does not draw; a flow runs through the diagram only`); }
  }
  // overview: the simple view. Every drawn component (one with a type) sits in exactly one area, part or optional tag
  const areas = overview?.areas || [], aIds = new Set(areas.map(a => a.id)), wo = w('overview.yaml');
  if (!areas.length) errors.push(`${wo}: needs areas`);
  if (aIds.size !== areas.length) errors.push(`${wo}: duplicate area ids`);
  const inOverview = areas.flatMap(a => [...(a.components || []), ...(a.parts || []).flatMap(p => p.components || []), ...(a.optional || []).flatMap(o => o.components || [])]);
  for (const a of areas) {
    if (!a.id || !a.name || !a.text) errors.push(`${wo}: every area needs an id, a name and a text`);
    if (a.beside && !aIds.has(a.beside)) errors.push(`${wo}: area "${a.id}" is beside unknown area "${a.beside}"`);
    for (const p of a.parts || []) {
      if (!p.id || !p.name || !(p.components || []).length) errors.push(`${wo}: every part of "${a.id}" needs an id, a name and components`);
      if (p.callout && !areas.some(b => b.id === p.callout && b.beside === a.id)) errors.push(`${wo}: part "${p.id}" calls out to "${p.callout}", which must be an area beside "${a.id}"`);
    }
    for (const o of a.optional || []) if (!o.name || !(o.components || []).length) errors.push(`${wo}: every optional tag in "${a.id}" needs a name and components`);
  }
  for (const id of inOverview) { const c = comps.find(x => x.id === id); if (!c) errors.push(`${wo}: names unknown component "${id}"`); else if (!c.type) errors.push(`${wo}: "${id}" sits in a rail, not in an area`); }
  for (const c of comps.filter(x => x.type)) { const n = inOverview.filter(x => x === c.id).length; if (n !== 1) errors.push(`${wo}: "${c.id}" appears ${n} times across the areas (must be once)`); }
  for (const [k, p] of Object.entries(site.reference_links || {})) {
    if (!refs.has(k)) errors.push(`${w('site.yaml')}: reference_links names unknown reference map "${k}"`);
    if (!PAGES.some(x => x.out === p)) errors.push(`${w('site.yaml')}: reference_links.${k} "${p}" is not a page`);
  }
  for (const f of site.features || []) {
    const c = comps.find(x => x.id === f.component);
    if (!['timeline', 'matrix'].includes(f.kind)) errors.push(`${w('site.yaml')}: feature kind must be timeline or matrix`);
    if (!c) { errors.push(`${w('site.yaml')}: feature names unknown component "${f.component}"`); continue; }
    for (const k of f.kind === 'timeline' ? ['field'] : ['rows', 'cols']) if (!Array.isArray(c[f[k]])) errors.push(`${w('site.yaml')}: feature on ${c.id}: "${f[k]}" is not a list on that component`);
  }
  return errors;
}
function renderArchitecture({ site, map, layout, overview, out }) {
  const tpl = read('src/template.html'), style = tpl.slice(tpl.indexOf('<style>'), tpl.indexOf('</style>') + 8);
  const comps = archComponents(map), byId = Object.fromEntries(comps.map(c => [c.id, c]));
  const doms = Object.fromEntries((map.domains || []).map(d => [d.id, d]));
  const refs = map.meta?.reference_maps || {}, legendTxt = map.meta?.status_legend || {}, flows = map.flows || [];
  const count = f => comps.filter(f).length;
  const cx = map.client_context || {};
  const clients = archClients(map);
  const sw = st => `<i class="sw st-${st}"></i>`;
  const FG = map.meta?.flow_groups || {};
  const controls = `<div class="ei-flowbar"><label for="ei-flow-sel">Trace a key flow</label><div class="sel"><select id="ei-flow-sel"><option value="">None</option>`
    + Object.entries(FG).map(([g, label]) => `<optgroup label="${esc(label)}">${flows.filter(f => f.group === g).map(f => `<option value="${esc(f.id)}">${esc(f.name)}</option>`).join('')}</optgroup>`).join('')
    + `</select></div><span class="hint">Numbered steps show the path; press Esc to clear.</span></div>`;
  const shape = t => ({ system: '<svg width="26" height="18"><rect x="5" y="2" width="16" height="14" rx="1" fill="#fff" stroke="#14130f" stroke-width="1.3"/><path d="M5 5H21" stroke="#14130f" stroke-width="1.3"/><path d="M9 2V16" stroke="#14130f" stroke-width="1"/></svg>',
    process: '<svg width="26" height="18"><rect x="1" y="3" width="24" height="12" rx="6" fill="#fff" stroke="#14130f" stroke-width="1.3"/></svg>',
    technology: '<svg width="26" height="18"><rect x="1" y="3" width="24" height="12" rx="1" fill="#fff" stroke="#14130f" stroke-width="1.3"/><path d="M4 6V12" stroke="#14130f" stroke-width="2"/></svg>',
    control: '<svg width="26" height="18"><path d="M5 3H21L25 9L21 15H5L1 9Z" fill="#fff" stroke="#14130f" stroke-width="1.3"/></svg>',
    key: '<svg width="26" height="18"><rect x="1" y="2" width="24" height="14" rx="4" fill="#14130f"/><circle cx="8" cy="9" r="3" fill="none" stroke="#f8f6f2" stroke-width="1.4"/><path d="M11 9H20M17 9V12" stroke="#f8f6f2" stroke-width="1.4"/></svg>' })[t];
  const legend = `<details class="ei-legend-box"><summary>Legend</summary><div class="ei-legend bottom"><span class="lt">Shapes</span>`
    + ['system', 'process', 'technology', 'control', 'key'].map(t => `<span>${shape(t)} ${({ system: 'System of record', process: 'Process', technology: 'Technology or platform', control: 'Control, limit or gate', key: 'Key material' })[t]}</span>`).join('')
    + `<span class="lt">Lines</span><span><svg width="34" height="10"><path d="M1 5H31" stroke="#4b4740" stroke-width="2"/></svg> The flow between areas</span><span><svg width="34" height="10"><path d="M1 5H33" stroke="#0ea5e9" stroke-width="3"/></svg> A traced key flow</span>`
    + `<span class="lt">Areas</span><span><svg width="34" height="16"><rect x="1" y="1" width="32" height="14" rx="4" fill="none" stroke="#14130f" stroke-width="1.2" stroke-dasharray="4 3"/></svg> Optional</span><span><svg width="34" height="10"><path d="M1 5H33" stroke="#4338ca" stroke-width="2" stroke-dasharray="1.5 4" stroke-linecap="round"/></svg> Calls out to</span>`
    + `<span class="lt">Tags</span><span><svg width="30" height="14"><rect x="1" y="1" width="28" height="12" rx="3" fill="#0369a1"/><text x="15" y="10" text-anchor="middle" font-size="8" font-weight="700" fill="#fff" font-family="Archivo, sans-serif">DDQ</text></svg> Due diligence questions on their own page</span></div></details>`;
  const features = featuresHtml(site.features, byId);
  const D = site.ddq || {};
  const systems = SYSTEMS.length ? `<div class="ei-h ddq"><b>${esc(D.title || 'Due diligence questions')}</b>${D.text ? `<span>${esc(D.text)}</span>` : ''}</div>${ddqListHtml(out)}` : '';
  const ddq = {}; for (const sy of SYSTEMS) for (const id of sy.components || []) (ddq[id] = ddq[id] || []).push({ id: sy.id, title: sy.title, href: relHref(out, sy.out), n: qCount(sy) });
  const data = { kind: 'architecture', version, flows, status_legend: legendTxt,
    rails: (layout.rails || []).map(r => Object.assign({}, r, { items: r.items.map(id => ({ id, name: byId[id].short || byId[id].name, status: byId[id].status, source: byId[id].source, domain: byId[id].domain })) })),
    context: { lines: [['Accessing from', (cx.access_origin || []).map(human).join(' · ')], ['Nationality', (cx.nationality || []).map(human).join(' · ')]], rule: cx.routing_rule || '' },
    edges: (map.connections || []).map(e => ({ from: e.from, to: e.to, kind: e.kind || 'instruction', label: e.label || '', sides: e.sides || null })), ddq,
    clients: Object.fromEntries(clients.map(c => [c.id, Object.assign({}, c, { sub: c.states.map(human).join(' · ') })])),
    refs: Object.fromEntries(Object.keys(refs).map(r => [r, { label: refLabel(r), abbr: refAbbr(r), text: refs[r], href: site.reference_links?.[r] ? relHref(out, site.reference_links[r]) : null }])),
    domains: Object.fromEntries(Object.values(doms).map(d => [d.id, { name: d.name }])),
    components: Object.fromEntries(comps.map(c => [c.id, Object.assign({}, c, { lists: Object.entries(c).filter(([k, v]) => !ARCH_FIELDS.has(k) && Array.isArray(v)).map(([k, v]) => [human(k), v.map(x => human(x))]) })])),
    panel: site.panel_default || { title: site.heading.text, text: 'Hover over a component to see what it covers and how it connects; click to pin it.' },
    overview: overview.areas.map(a => Object.assign({}, a, { components: a.components || [], parts: a.parts || [], optional: a.optional || [] })) };
  return fillCommon(read('src/architecture.html').replace('__STYLE__', style), { site, out, data })
    .replace('__CONTROLS__', controls).replace('__ARCH_LEGEND__', legend).replace('__FEATURES__', features).replace('__SYSTEMS__', () => systems)
    .replace('__SECTIONS__', sectionsHtmlC(site, out));
}

// timeline and matrix panels drawn from one component's lists (screening lifecycle, tolerance matrix)
function featuresHtml(list, byId) {
  return (list || []).map(f => { const c = byId[f.component];
    const head = `<div class="ei-tier-h"><b>${esc(f.title || c.name)}</b>${f.text ? `<span>${esc(f.text)}</span>` : ''}</div>`;
    if (f.kind === 'timeline') return `<div class="ei-feature">${head}<ol class="ei-tl">${c[f.field].map((k, i) => { const L = (f.labels || {})[k] || {};
      return `<li><span class="num">${i + 1}</span><b>${esc(L.title || human(k))}</b>${L.text ? `<p>${esc(L.text)}</p>` : ''}</li>`; }).join('')}</ol><p class="from">From ${esc(c.id)}, ${esc(c.name)}</p></div>`;
    return `<div class="ei-feature">${head}<div class="ei-mx"><table class="ei-std"><thead><tr><th></th>${c[f.cols].map(x => `<th>${esc(human(x))}</th>`).join('')}</tr></thead><tbody>`
      + c[f.rows].map(r => `<tr><th>${esc(human(r))} exposure</th>${c[f.cols].map(() => `<td><span class="cell">Action per category</span></td>`).join('')}</tr>`).join('') + `</tbody></table>`
      + (f.list && c[f.list] ? `<div class="cats"><span class="rl">${esc(human(f.list))}</span>${c[f.list].map(x => `<span>${esc(x)}</span>`).join('')}</div>` : '') + `</div><p class="from">From ${esc(c.id)}, ${esc(c.name)}</p></div>`; }).join('');
}

// ---------- due diligence pages (data/architecture/systems/<id>/system.yaml) ----------
const SYS_KEYS = ['title', 'short', 'group', 'tagline', 'order', 'summary', 'components', 'last_reviewed', 'models', 'models_title', 'guidance', 'curriculum', 'features', 'sections', 'sources', 'id', 'dir', 'out'];
function validateSystem({ dir, sys }) {
  const errors = [], w = `${dir}/system.yaml`, comps = archComponents(ARCH()), byId = Object.fromEntries(comps.map(c => [c.id, c]));
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(sys.id)) errors.push(`${w}: the folder name must be lowercase letters, digits and hyphens`);
  for (const k of ['title', 'short', 'tagline', 'summary']) if (!sys[k]) errors.push(`${w}: missing "${k}"`);
  const groups = ARCH_SITE().ddq?.groups || {};
  if (!groups[sys.group]) errors.push(`${w}: group must be one of ${Object.keys(groups).join(', ')} (ddq.groups in data/architecture/site.yaml)`);
  for (const k of Object.keys(sys)) if (!SYS_KEYS.includes(k)) errors.push(`${w}: unknown key "${k}"`);
  if (typeof sys.order !== 'number') errors.push(`${w}: order must be a number`);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(String(sys.last_reviewed || ''))) errors.push(`${w}: last_reviewed must be YYYY-MM-DD`);
  if (!(sys.components || []).length) errors.push(`${w}: components must list at least one blueprint component`);
  for (const id of sys.components || []) if (!byId[id]) errors.push(`${w}: unknown component "${id}" (see data/architecture/architecture.yaml)`);
  for (const m of sys.models || []) {
    if (!m.name || !m.text) errors.push(`${w}: every model needs a name and a text`);
    if (m.link && !SYSTEMS.some(x => x.id === m.link)) errors.push(`${w}: model "${m.name}" links to unknown system "${m.link}"`);
  }
  for (const g of [...(sys.guidance || []), ...(sys.curriculum || [])]) if (!g.title || !g.text) errors.push(`${w}: every guidance and curriculum entry needs a title and a text`);
  if (!(sys.sections || []).length) errors.push(`${w}: needs at least one section of questions`);
  for (const sec of sys.sections || []) {
    if (!sec.title || !(sec.questions || []).length) errors.push(`${w}: every section needs a title and questions`);
    for (const q of sec.questions || []) {
      if (!q.q) errors.push(`${w}: a question in "${sec.title}" has no "q"`);
      for (const k of Object.keys(q)) if (!['q', 'why', 'must'].includes(k)) errors.push(`${w}: a question in "${sec.title}" has unknown key "${k}" (a comma or colon inside an unquoted value?)`);
      if (q.must !== undefined && typeof q.must !== 'boolean') errors.push(`${w}: "must" must be true or false`);
    }
  }
  for (const f of sys.features || []) {
    const c = byId[f.component];
    if (!['timeline', 'matrix'].includes(f.kind)) errors.push(`${w}: feature kind must be timeline or matrix`);
    if (!c) { errors.push(`${w}: feature names unknown component "${f.component}"`); continue; }
    for (const k of f.kind === 'timeline' ? ['field'] : ['rows', 'cols']) if (!Array.isArray(c[f[k]])) errors.push(`${w}: feature on ${c.id}: "${f[k]}" is not a list on that component`);
  }
  SRC_OK(errors, w, sys.title, sys.sources);
  return errors;
}
function renderSystem({ sys, out }) {
  const tpl = read('src/template.html'), style = tpl.slice(tpl.indexOf('<style>'), tpl.indexOf('</style>') + 8);
  const archSite = parse(read('data/architecture/site.yaml')), D = archSite.ddq || {}, repo = archSite.contribute?.repo || '';
  const comps = archComponents(ARCH()), byId = Object.fromEntries(comps.map(c => [c.id, c]));
  const archHref = relHref(out, 'architecture');
  const chips = (sys.components || []).map(id => `<a class="chip" href="${archHref}#${esc(id)}"><span class="cid">${esc(id)}</span>${esc(byId[id].short || byId[id].name)}</a>`).join('');
  const models = (sys.models || []).length ? `<div class="ei-h"><b>${esc(sys.models_title || 'Ways to buy or run it')}</b></div><div class="ei-models">${sys.models.map(m => `<div class="ei-model"><h3>${esc(m.name)}</h3><p>${esc(m.text)}</p>`
    + ((m.examples || []).length ? `<p class="ex"><span>Examples</span>${m.examples.map(x => `<i>${esc(x)}</i>`).join('')}</p>` : '')
    + (m.link ? `<p class="more"><a href="${relHref(out, `architecture/${m.link}`)}">${esc(SYSTEMS.find(x => x.id === m.link).title)} questions →</a></p>` : '') + '</div>').join('')}</div>` : '';
  const guidance = (sys.guidance || []).length ? `<div class="ei-guides">${sys.guidance.map(g => `<div class="ei-guide"><h3>${esc(g.title)}</h3><p>${esc(g.text)}</p></div>`).join('')}</div>` : '';
  const curriculum = (sys.curriculum || []).length ? `<div class="ei-h"><b>Curriculum</b><span>The minimum to cover, for everyone who handles digital assets or the clients who hold them.</span></div><ol class="ei-curr">${sys.curriculum.map(c => `<li><b>${esc(c.title)}</b><p>${esc(c.text)}</p></li>`).join('')}</ol>` : '';
  const features = (sys.features || []).length ? `<div class="ei-features">${featuresHtml(sys.features, byId)}</div>` : '';
  const questions = sys.sections.map((sec, i) => `<section class="ei-qs"><h2><span class="n">${i + 1}</span>${esc(sec.title)}</h2><ol>`
    + sec.questions.map((q, j) => `<li id="q${i + 1}-${j + 1}"><span class="qn">${i + 1}.${j + 1}</span><div><p class="q">${esc(q.q)}${q.must ? ' <span class="must">Can rule a provider out</span>' : ''}</p>${q.why ? `<p class="why">${esc(q.why)}</p>` : ''}</div></li>`).join('') + '</ol></section>').join('');
  const text = [`${sys.title}: due diligence questions`, `Source: Ethereum Institutional, ${sys.dir}/system.yaml (reviewed ${sys.last_reviewed})`, '',
    ...sys.sections.flatMap((sec, i) => [`${i + 1}. ${sec.title}`, ...sec.questions.map((q, j) => `${i + 1}.${j + 1} ${q.q}${q.must ? ' [can rule a provider out]' : ''}`), ''])].join('\n');
  // the same questions as a spreadsheet: one row per question, for a reader's own questionnaire
  const cell = v => `"${String(v ?? '').replace(/"/g, '""')}"`;
  const csv = '\ufeff' + [['Number', 'Section', 'Question', 'Can rule a provider out', 'What a good answer shows'],
    ...sys.sections.flatMap((sec, i) => sec.questions.map((q, j) => [`${i + 1}.${j + 1}`, sec.title, q.q, q.must ? 'Yes' : '', q.why || '']))]
    .map(r => r.map(cell).join(',')).join('\r\n');
  const csvLink = `<a class="btn" download="${esc(sys.id)}-due-diligence-questions.csv" href="data:text/csv;charset=utf-8,${encodeURIComponent(csv)}">Download CSV</a>`;
  const sources = (sys.sources || []).length ? `<div class="ei-section"><h2>Sources</h2>${srcHtmlC(sys.sources)}</div>` : '';
  const contrib = repo ? `<div class="ei-contrib"><p><b>${esc(D.contribute?.title || 'Suggest a question.')}</b> ${esc(D.contribute?.text || '')}</p><p class="links"><a href="${repo}/edit/main/${sys.dir}/system.yaml">Edit this page's YAML</a><a href="${repo}/issues/new?title=${encodeURIComponent(`DDQ: ${sys.title}`)}">Open an issue</a><a href="${repo}/tree/main/${sys.dir}">View on GitHub</a></p></div>` : '';
  const others = ddqListHtml(out, sys.id);
  const notice = D.notice ? `<div class="ei-notice" role="note"><b>${esc(D.notice.title)}</b> ${esc(D.notice.text)}</div>` : '';
  const musts = sys.sections.reduce((n, sec) => n + sec.questions.filter(q => q.must).length, 0);
  return read('src/system.html').replace('__STYLE__', () => style)
    .replace(/__TITLE__/g, () => esc(sys.title)).replace('__NAV__', () => navHtml(out)).replace('__ARCH_HREF__', () => archHref).replace('__INTRO__', () => esc(sys.summary)).replace('__NOTICE__', () => notice)
    .replace('__CHIPS__', () => chips).replace('__MODELS__', () => models).replace('__GUIDANCE__', () => guidance).replace('__CURRICULUM__', () => curriculum).replace('__FEATURES__', () => features)
    .replace('__QCOUNT__', () => `${qCount(sys)} questions in ${sys.sections.length} sections${musts ? `; ${musts} can rule a provider out` : ''}. Reviewed ${esc(String(sys.last_reviewed))}.`)
    .replace('__QUESTIONS__', () => questions).replace('__CSV__', () => csvLink).replace('__COPYTEXT__', () => JSON.stringify(text).replace(/<\//g, '<\\/'))
    .replace('__SOURCES__', () => sources).replace('__CONTRIB__', () => contrib).replace('__OTHERS__', () => others)
    .replace('__FOOTNOTE__', () => esc(archSite.footnote || '')).replace('__VERSION__', () => `Version ${esc(version)} · built ${stamp}`);
}

// the Ethereum Institutional favicon (src/icons, taken from ethereuminstitutional.org), inlined in every page's head so
// it works on nested pages, in the downloadable release HTML and in the fragment variant alike
const ICONS = (() => { const b64 = f => fs.readFileSync(path.join(root, 'src/icons', f)).toString('base64');
  return `\n<link rel="icon" href="data:image/svg+xml;base64,${b64('favicon.svg')}" type="image/svg+xml">`
    + `\n<link rel="icon" href="data:image/png;base64,${b64('favicon-32.png')}" type="image/png" sizes="32x32">`
    + `\n<link rel="apple-touch-icon" href="data:image/png;base64,${b64('apple-touch-icon.png')}" sizes="180x180">`; })();
// Review markers (owner, 13 November 2026): text wrapped in [[hl]]...[[/hl]] in the data renders highlighted in yellow when
// built with EI_REVIEW=1, so the owner can review a batch on the local pages; an ordinary build (CI, publishing) stops
// while any marker remains, so a highlighted change cannot be committed by accident. Remove the markers once reviewed.
const REVIEW = process.env.EI_REVIEW === '1';
const REVIEW_CSS = '<style>mark.ei-review{background:#fff1a8;color:inherit;padding:0 2px;border-radius:3px;box-shadow:0 0 0 1px #f0d75a}</style>';
const reviewMarks = html => {
  if (!html.includes('[[hl]]') && !html.includes('[[/hl]]')) return html;
  if (!REVIEW) throw new Error('review markers [[hl]] remain in the data: build with EI_REVIEW=1 to review them, and remove them before committing');
  return html.replace('</head>', REVIEW_CSS + '</head>').split('[[hl]]').join('<mark class=ei-review>').split('[[/hl]]').join('</mark>');
};
const withIcons = html => reviewMarks(html.replace('</title>', '</title>' + ICONS).replace('</head>', (html.includes('ei-related') || html.includes('class="more see"') ? RELATED_CSS : '') + (html.includes('class="ei-seclist"') ? SECLIST_CSS : '') + (html.includes('class="ei-fig"') ? FIG_CSS : '') + (html.includes('class="ei-art"') ? ARTICLE_CSS : '') + (html.includes('class="ei-card-n"') ? CARDN_CSS : '') + '</head>'));

const pages = PAGES.filter(p => p.sys || fs.existsSync(path.join(root, p.dir, 'site.yaml'))).map(p => Object.assign(p, p.sys ? { system: true } : load(p.dir)));
const errors = pages.flatMap(validate);
// categorized section lists: every section names a known group
for (const p of pages) { const s = p.site || {}; if (!(s.section_groups || []).length) continue; const ids = new Set(s.section_groups.map(g => g.id));
  for (const g of s.section_groups) if (g.icon && !GLYPHS[g.icon]) errors.push(`${p.dir}/site.yaml: group "${g.id}" names unknown icon "${g.icon}"`);
  for (const sec of s.sections || []) if (!ids.has(sec.group)) errors.push(`${p.dir}/site.yaml: section "${sec.title}" needs a group from section_groups`); }
// cross-links: every `see` and `related` path must be a page of this site
for (const p of pages) { const s = p.site || {}, w = `${p.dir}/site.yaml`, ok = x => PAGES.some(q => q.out === x) && pages.some(q => q.out === x);
  for (const r of s.related || []) { if (!ok(r.path)) errors.push(`${w}: related path "${r.path}" is not a page`); if (!r.text) errors.push(`${w}: related "${r.path}" needs a text`); }
  for (const sec of [...(s.sections || []), ...(p.sc?.sections || [])]) for (const x of [sec, ...(sec.items || [])]) for (const q of x.see || []) if (!ok(q)) errors.push(`${w}: see "${q}" on "${x.title}" is not a page`); }
// pages that moved: the old path keeps working as a redirect to the new one
const REDIRECTS = [{ from: 'decentralization', to: 'adoption', title: 'Adoption' }];
if (errors.length) { console.error('Validation failed:\n  ' + errors.join('\n  ')); process.exit(1); }

for (const r of REDIRECTS) {
  const d = path.join(root, 'dist', r.from); fs.mkdirSync(d, { recursive: true });
  fs.writeFileSync(path.join(d, 'index.html'), withIcons(`<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>${r.title}</title><meta http-equiv="refresh" content="0; url=../${r.to}/"><link rel="canonical" href="../${r.to}/"></head><body><p>This page has moved to <a href="../${r.to}/">${r.title}</a>.</p></body></html>`));
  console.log(`Built ${path.join('dist', r.from, 'index.html')} (redirect to /${r.to}/)`);
}
for (const p of pages) {
  const outDir = path.join(root, 'dist', p.out);
  fs.mkdirSync(outDir, { recursive: true });
  if (p.system) { fs.writeFileSync(path.join(outDir, 'index.html'), withIcons(renderSystem(p))); console.log(`Built ${path.join('dist', p.out, 'index.html')} (due diligence, ${qCount(p.sys)} questions)`); continue; }
  if (p.static) { fs.writeFileSync(path.join(outDir, 'index.html'), withIcons(renderStatic(p))); console.log(`Built ${path.join('dist', p.out, 'index.html')} (static page)`); continue; }
  if (p.archOverview) { fs.writeFileSync(path.join(outDir, 'index.html'), withIcons(renderArchOverview(p))); console.log(`Built ${path.join('dist', p.out, 'index.html')} (architecture overview, ${p.site.areas.length} areas, public)`); continue; }
  if (p.index) { fs.writeFileSync(path.join(outDir, 'index.html'), withIcons(renderIndex(p))); console.log(`Built ${path.join('dist', p.out, 'index.html')} (index, ${(p.site.scenarios || []).length} scenarios)`); continue; }
  const page = withIcons(p.scenario ? renderScenario(p) : p.arch ? renderArchitecture(p) : p.radial ? renderRadial(p) : render(p)), slug = p.site.slug || 'digital-asset-taxonomy';
  fs.writeFileSync(path.join(root, 'dist', `${slug}.html`), page);
  // Artifact variant: same page without the document skeleton (for hosts that wrap the fragment themselves)
  const head = page.slice(page.indexOf('<title>'), page.indexOf('</style>') + 8);
  const body = page.slice(page.indexOf('<body>') + 6, page.lastIndexOf('</body>'));
  fs.writeFileSync(path.join(root, 'dist', `${slug}.fragment.html`), head + '\n' + body);
  fs.writeFileSync(path.join(outDir, 'index.html'), page);
  console.log(p.arch ? `Built ${path.join('dist', p.out, 'index.html')} (architecture, ${archComponents(p.map).length} components, ${(p.map.connections || []).length} connections, ${(p.map.flows || []).length} flows)` : p.scenario ? `Built ${path.join('dist', p.out, 'index.html')} (scenario, ${p.sc.actors.length} actors, ${p.sc.steps.length} steps)` : p.radial
    ? `Built ${path.join('dist', p.out, 'index.html')} (${p.rings.rings.length} ${p.gauges ? 'levels' : 'rings'}, ${p.themes.themes.length} ${p.gauges ? 'gauges' : 'themes'}, ${(p.lenses || []).length} lenses), version ${version}`
    : `Built ${path.join('dist', p.out, 'index.html')} (${p.circles.circles.length} circles, ${p.lenses.length} lenses, ${p.tokens.tokens.length} badges), version ${version}`);
}
