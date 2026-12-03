// Builds data/news.json for the CEH Atlas News page.
// Runs in GitHub Actions twice a day (.github/workflows/update-news.yml). Needs Node 20+, no packages.
// Reads public RSS/Atom feeds, the CISA Known Exploited Vulnerabilities catalog, CTFtime's
// public API and OWASP's GitHub. Keeps only titles, links, dates and a short snippet.
// Writes the file only when something changed, so the workflow commits only real updates.
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const UA = 'CEH-Atlas-news-bot/1.0 (static learning site; GitHub Actions)';
export const FEEDS = [
  ['The Hacker News', 'https://feeds.feedburner.com/TheHackersNews'],
  ['BleepingComputer', 'https://www.bleepingcomputer.com/feed/'],
  ['Krebs on Security', 'https://krebsonsecurity.com/feed/'],
  ['SecurityWeek', 'https://www.securityweek.com/feed/'],
  ['Dark Reading', 'https://www.darkreading.com/rss.xml'],
  ['The Record', 'https://therecord.media/feed/'],
  ['CISA', 'https://www.cisa.gov/cybersecurity-advisories/all.xml']
];
const KEV = ['https://www.cisa.gov/sites/default/files/feeds/known_exploited_vulnerabilities.json',
  'https://raw.githubusercontent.com/cisagov/kev-data/main/known_exploited_vulnerabilities.json'];
const MAX_ITEMS = 80, PER_FEED = 15, MAX_AGE_DAYS = 21;

const ENT = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', hellip: '…', mdash: '—', ndash: '–', rsquo: '’', lsquo: '‘', rdquo: '”', ldquo: '“' };
export const decode = s => String(s || '')
  .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
  .replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (m, e) => e[0] === '#' ? String.fromCodePoint(e[1].toLowerCase() === 'x' ? parseInt(e.slice(2), 16) : +e.slice(1)) : (ENT[e.toLowerCase()] ?? m));
export const strip = s => decode(decode(s).replace(/<[^>]*>/g, ' ')).replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
const short = (s, n = 220) => { s = strip(s); if (s.length <= n) return s; const cut = s.slice(0, n); return cut.slice(0, cut.lastIndexOf(' ') > 120 ? cut.lastIndexOf(' ') : n).replace(/[\s,;:.]+$/, '') + '…'; };
export const cleanUrl = u => {
  try {
    const x = new URL(decode(u).trim());
    if (!/^https?:$/.test(x.protocol)) return null;
    [...x.searchParams.keys()].filter(k => /^utm_|^(fbclid|gclid|mc_cid|mc_eid)$/i.test(k)).forEach(k => x.searchParams.delete(k));
    x.hash = '';
    return x.toString();
  } catch (e) { return null; }
};
const tag = (block, name) => { const m = block.match(new RegExp(`<${name}(?:\\s[^>]*)?>([\\s\\S]*?)</${name}>`, 'i')); return m ? m[1] : ''; };
const toIso = s => { const t = Date.parse(strip(s)); return isNaN(t) ? null : new Date(t).toISOString(); };

export function parseFeed(xml, source) {
  const out = [];
  const blocks = xml.match(/<item[\s>][\s\S]*?<\/item>/gi) || xml.match(/<entry[\s>][\s\S]*?<\/entry>/gi) || [];
  for (const b of blocks.slice(0, PER_FEED)) {
    const title = strip(tag(b, 'title'));
    let link = strip(tag(b, 'feedburner:origLink')) || strip(tag(b, 'link'));
    if (!link) { const m = b.match(/<link[^>]*rel=["']alternate["'][^>]*href=["']([^"']+)["']/i) || b.match(/<link[^>]*href=["']([^"']+)["']/i); link = m ? m[1] : ''; }
    const u = cleanUrl(link);
    const d = toIso(tag(b, 'pubDate') || tag(b, 'dc:date') || tag(b, 'published') || tag(b, 'updated'));
    const x = short(tag(b, 'description') || tag(b, 'summary') || tag(b, 'content:encoded') || tag(b, 'content'));
    if (title && u) out.push({ t: title.slice(0, 220), u, s: source, d, x });
  }
  return out;
}

const timeout = ms => (typeof AbortSignal !== 'undefined' && AbortSignal.timeout ? AbortSignal.timeout(ms) : undefined);
async function get(url, type = 'text', ms = 20000) {
  const r = await fetch(url, { headers: { 'User-Agent': UA, Accept: type === 'json' ? 'application/json' : 'application/rss+xml, application/atom+xml, application/xml, text/xml, */*' }, signal: timeout(ms), redirect: 'follow' });
  if (!r.ok) throw new Error(`HTTP ${r.status}`);
  return type === 'json' ? r.json() : r.text();
}

export async function fetchHeadlines(log) {
  const items = [], sources = [];
  await Promise.all(FEEDS.map(async ([name, url]) => {
    try { const got = parseFeed(await get(url), name); items.push(...got); sources.push({ n: name, ok: got.length > 0, count: got.length }); }
    catch (e) { sources.push({ n: name, ok: false, count: 0, err: String(e.message || e).slice(0, 80) }); log(`feed ${name}: ${e.message || e}`); }
  }));
  sources.sort((a, b) => a.n.localeCompare(b.n));
  return { items, sources };
}

export async function fetchKev(log) {
  for (const url of KEV) {
    try {
      const d = await get(url, 'json', 40000);
      const v = (d.vulnerabilities || []).slice().sort((a, b) => String(b.dateAdded).localeCompare(String(a.dateAdded))).slice(0, 15);
      return { version: d.catalogVersion || null, count: d.count || null, items: v.map(x => ({ cve: x.cveID, v: x.vendorProject, p: x.product, n: x.vulnerabilityName, d: x.dateAdded, due: x.dueDate, r: x.knownRansomwareCampaignUse, desc: short(x.shortDescription, 240) })) };
    } catch (e) { log(`kev ${url}: ${e.message || e}`); }
  }
  return null;
}

export async function fetchCtf(log) {
  try {
    const now = Math.floor(Date.now() / 1000), end = now + 45 * 86400;
    const list = await get(`https://ctftime.org/api/v1/events/?limit=25&start=${now}&finish=${end}`, 'json');
    return (Array.isArray(list) ? list : []).map(e => ({ t: strip(e.title).slice(0, 120), u: cleanUrl(e.url) || cleanUrl(e.ctftime_url), start: e.start, end: e.finish, fmt: strip(e.format || ''), on: !!e.onsite, w: e.weight || 0 }))
      .filter(e => e.t && e.u).sort((a, b) => Date.parse(a.start) - Date.parse(b.start)).slice(0, 12);
  } catch (e) { log(`ctftime: ${e.message || e}`); return null; }
}

export async function fetchOwasp(log) {
  const out = {};
  try { const t = await get('https://raw.githubusercontent.com/OWASP/Top10/master/README.md'); const ys = [...t.matchAll(/OWASP Top 10:?\s*(\d{4})\s*[-–]\s*RELEASED/gi)].map(m => +m[1]); if (ys.length) out.web = Math.max(...ys); } catch (e) { log(`owasp web: ${e.message || e}`); }
  try { const t = await get('https://raw.githubusercontent.com/GenAI-Security-Project/GenAI-LLM-Top10/main/README.md'); const m = t.match(/Current release:?\**\s*(\d{4})/i); if (m) out.llm = +m[1]; } catch (e) { log(`owasp llm: ${e.message || e}`); }
  return out;
}

const keyOf = x => (x.u || '').replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '').toLowerCase();
export function mergeItems(fresh, old) {
  const seen = new Set(), titles = new Set(), cutoff = Date.now() - MAX_AGE_DAYS * 864e5;
  return [...fresh, ...(old || [])]
    .filter(x => x && x.t && cleanUrl(x.u))
    .filter(x => !x.d || Date.parse(x.d) > cutoff)
    .sort((a, b) => (Date.parse(b.d) || 0) - (Date.parse(a.d) || 0))
    .filter(x => { const k = keyOf(x), tt = x.t.toLowerCase().replace(/\W+/g, ' ').trim(); if (seen.has(k) || titles.has(tt)) return false; seen.add(k); titles.add(tt); return true; })
    .slice(0, MAX_ITEMS);
}

export async function build(prev, log = () => {}) {
  const [h, kev, ctf, owasp] = await Promise.all([fetchHeadlines(log), fetchKev(log), fetchCtf(log), fetchOwasp(log)]);
  prev = prev || {};
  return {
    items: mergeItems(h.items, prev.items),
    kev: kev ? kev.items : (prev.kev || []),
    kevVersion: kev ? kev.version : (prev.kevVersion || null),
    ctf: ctf || (prev.ctf || []).filter(c => Date.parse(c.end || c.start) > Date.now()),
    owasp: Object.assign({}, prev.owasp || {}, owasp),
    sources: h.sources
  };
}

const content = d => JSON.stringify({ items: d.items, kev: d.kev, kevVersion: d.kevVersion, ctf: d.ctf, owasp: d.owasp });

async function main() {
  const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
  const file = path.join(root, 'data', 'news.json');
  let prev = null;
  try { prev = JSON.parse(await readFile(file, 'utf8')); } catch (e) { prev = null; }
  const logs = [];
  const next = await build(prev, m => { logs.push(m); console.log('warn:', m); });
  if (prev && content(prev) === content(next)) { console.log('No change in news data.'); return; }
  if (!next.items.length && !next.kev.length && prev) { console.log('All sources failed; keeping the previous file.'); return; }
  const out = Object.assign({ updated: new Date().toISOString() }, next, { about: 'Built by scripts/build-news.mjs for the CEH Atlas News page. Headlines link to the original publishers.' });
  await mkdir(path.dirname(file), { recursive: true });
  await writeFile(file, JSON.stringify(out, null, 1) + '\n');
  console.log(`Wrote ${file}: ${out.items.length} headlines, ${out.kev.length} KEV, ${out.ctf.length} CTFs, OWASP ${JSON.stringify(out.owasp)}. Warnings: ${logs.length}`);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main().catch(e => { console.error(e); process.exitCode = 1; });
}
