/* News, events & trends (#/news).
   Sources, newest first:
   - data/news.json: headlines, exploited bugs and CTF dates collected twice a day by the GitHub
     Action in .github/workflows/update-news.yml (scripts/build-news.mjs). Read from
     raw.githubusercontent.com when the site runs on <user>.github.io, else from the same folder.
   - Live in the browser (all allow cross-origin requests): CISA KEV via its GitHub mirror,
     Hacker News search (Algolia) and GitHub's repository search. Cached in localStorage.
   - Curated recurring events from js/content/news.js.
   All third-party text is escaped and only http(s) links are used. */
(() => {
  const A = window.ATLAS;
  const LS = 'ceh-atlas-news';
  const TTL = { kev: 6 * 3600e3, gh: 6 * 3600e3, hn: 2 * 3600e3 };
  const KEV_URL = 'https://raw.githubusercontent.com/cisagov/kev-data/main/known_exploited_vulnerabilities.json';
  const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const load = () => { try { return JSON.parse(localStorage.getItem(LS)) || {}; } catch (e) { return {}; } };
  const save = c => { try { localStorage.setItem(LS, JSON.stringify(c)); } catch (e) {} };
  const okUrl = u => (typeof u === 'string' && /^https?:\/\/[^\s"'<>]+$/i.test(u) ? u : null);
  const rel = ts => (A.owaspLive ? A.owaspLive.rel(ts) : new Date(ts).toLocaleString());
  const num = n => (n >= 1000 ? (n / 1000).toFixed(n >= 10000 ? 0 : 1) + 'k' : String(n));
  const getJSON = async (url, ms = 12000) => {
    const ac = typeof AbortController === 'function' ? new AbortController() : null;
    const tm = ac && setTimeout(() => ac.abort(), ms);
    try { const r = await fetch(url, { cache: 'no-cache', signal: ac && ac.signal }); if (!r.ok) throw new Error('HTTP ' + r.status); return await r.json(); }
    finally { if (tm) clearTimeout(tm); }
  };
  const tagsOf = text => (A.newsTags || []).filter(([, re]) => re.test(text));

  /* ---------- data loaders ---------- */
  function feedUrls() {
    const urls = [], m = location.hostname.match(/^([a-z0-9-]+)\.github\.io$/i);
    if (m) {
      const seg = location.pathname.split('/').filter(Boolean)[0];
      const repo = seg && !/\.html?$/i.test(seg) ? seg : m[1] + '.github.io';
      urls.push(`https://raw.githubusercontent.com/${m[1]}/${repo}/HEAD/data/news.json`);
    }
    urls.push('data/news.json');
    return urls;
  }
  async function loadFeed() {
    const res = await Promise.all(feedUrls().map(u => getJSON(u, 9000).catch(() => null)));
    const good = res.filter(d => d && typeof d === 'object' && Array.isArray(d.items));
    good.sort((a, b) => (Date.parse(b.updated) || 0) - (Date.parse(a.updated) || 0));
    return good[0] || null;
  }
  async function kevLive(force) {
    const c = load();
    if (!force && c.kev && Date.now() - c.kev.at < TTL.kev) return c.kev;
    const d = await getJSON(KEV_URL, 25000);
    const items = (d.vulnerabilities || []).slice().sort((a, b) => String(b.dateAdded).localeCompare(String(a.dateAdded))).slice(0, 12)
      .map(v => ({ cve: v.cveID, v: v.vendorProject, p: v.product, n: v.vulnerabilityName, d: v.dateAdded, due: v.dueDate, r: v.knownRansomwareCampaignUse, desc: String(v.shortDescription || '').slice(0, 240) }));
    const out = { at: Date.now(), items, version: d.catalogVersion, count: d.count };
    const c2 = load(); c2.kev = out; save(c2); return out;
  }
  async function ghLive(force) {
    const c = load();
    if (!force && c.gh && Date.now() - c.gh.at < TTL.gh) return c.gh;
    const since = new Date(Date.now() - 30 * 864e5).toISOString().slice(0, 10);
    const qs = ['topic:cybersecurity', 'topic:security', 'topic:llm-security'];
    const res = await Promise.all(qs.map(q => getJSON(`https://api.github.com/search/repositories?q=${encodeURIComponent(q + ' created:>' + since)}&sort=stars&order=desc&per_page=10`).catch(() => null)));
    if (!res.some(Boolean)) throw new Error('GitHub not reachable');
    const seen = new Set(), items = [];
    res.filter(Boolean).flatMap(r => r.items || []).sort((a, b) => b.stargazers_count - a.stargazers_count).forEach(r => {
      if (seen.has(r.full_name) || !okUrl(r.html_url)) return; seen.add(r.full_name);
      items.push({ n: r.full_name, u: r.html_url, d: String(r.description || '').slice(0, 170), s: r.stargazers_count, l: r.language || '', c: r.created_at });
    });
    const out = { at: Date.now(), items: items.slice(0, 9) };
    const c2 = load(); c2.gh = out; save(c2); return out;
  }
  async function hnLive(force) {
    const c = load();
    if (!force && c.hn && Date.now() - c.hn.at < TTL.hn) return c.hn;
    const since = Math.floor(Date.now() / 1000) - 7 * 86400;
    const qs = ['security', 'vulnerability', 'breach', 'ransomware', 'exploit', 'malware'];
    const res = await Promise.all(qs.map(q => getJSON(`https://hn.algolia.com/api/v1/search?query=${q}&tags=story&numericFilters=created_at_i>${since},points>30&hitsPerPage=20`).catch(() => null)));
    if (!res.some(Boolean)) throw new Error('Hacker News not reachable');
    const seen = new Set(), items = [];
    res.filter(Boolean).flatMap(r => r.hits || []).sort((a, b) => (b.points || 0) - (a.points || 0)).forEach(h => {
      if (!h.title || seen.has(h.objectID)) return; seen.add(h.objectID);
      const hn = 'https://news.ycombinator.com/item?id=' + encodeURIComponent(h.objectID);
      items.push({ t: String(h.title).slice(0, 200), u: okUrl(h.url) || hn, hn, p: h.points || 0, c: h.num_comments || 0, d: h.created_at });
    });
    const out = { at: Date.now(), items: items.slice(0, 10) };
    const c2 = load(); c2.hn = out; save(c2); return out;
  }

  /* ---------- renderers ---------- */
  const { esc, md } = { esc: s => A.esc(s), md: s => A.md(s) };
  const timeAgo = iso => { const t = Date.parse(iso); return t ? rel(t) : ''; };
  const day = iso => { const t = new Date(iso); return isNaN(t) ? '' : t.toLocaleDateString(undefined, { day: 'numeric', month: 'short' }); };

  function headlineHtml(x) {
    const u = okUrl(x.u); if (!u) return '';
    const tg = tagsOf(x.t + ' ' + (x.x || ''));
    const lesson = tg.map(t => t[2]).find(id => A.lessons[id]);
    return `<article class="nw-item" data-tags="${esc(tg.map(t => t[0]).join('|'))}">
      <div class="nw-meta"><span class="nw-src">${esc(x.s || 'News')}</span>${x.d ? `<span>${esc(timeAgo(x.d))}</span>` : ''}</div>
      <a class="nw-t" href="${esc(u)}" target="_blank" rel="noopener noreferrer">${esc(x.t)}</a>
      ${x.x ? `<p>${esc(x.x)}</p>` : ''}
      <div class="nw-tags">${tg.slice(0, 3).map(t => `<span class="chip">${esc(t[0])}</span>`).join('')}${lesson ? `<a href="#/l/${lesson}">Background: ${esc(A.lessons[lesson].title)} →</a>` : ''}</div></article>`;
  }

  function radar(el, texts, onPick) {
    const counts = (A.newsTags || []).map(([label, re, lesson]) => ({ label, lesson, n: texts.filter(t => re.test(t)).length })).filter(x => x.n).sort((a, b) => b.n - a.n).slice(0, 8);
    if (!counts.length) { el.innerHTML = `<div class="w-h"><b>Topic radar</b><span>trending</span></div><p class="w-small">The radar fills in once headlines or Hacker News stories have loaded.</p>`; return; }
    const max = counts[0].n;
    el.innerHTML = `<div class="w-h"><b>Topic radar</b><span>trending</span></div><p class="w-small">What the latest ${texts.length} stories are about. Click a topic to filter the headlines.</p>
      <div class="nw-radar">${counts.map(c => `<button class="nw-bar" data-tag="${esc(c.label)}"><span class="nw-bl">${esc(c.label)}</span><span class="nw-bt"><i style="width:${Math.max(8, Math.round(c.n / max * 100))}%"></i></span><b>${c.n}</b></button>`).join('')}</div>`;
    el.querySelectorAll('[data-tag]').forEach(b => b.onclick = () => onPick(b.dataset.tag));
  }

  function kevHtml(k, source) {
    if (!k || !k.items || !k.items.length) return '<p class="w-small">Could not load the list right now. Open it directly at <a href="https://www.cisa.gov/known-exploited-vulnerabilities-catalog" target="_blank" rel="noopener">cisa.gov</a>.</p>';
    return `<ul class="nw-kev">${k.items.slice(0, 8).map(v => `<li><a href="https://nvd.nist.gov/vuln/detail/${encodeURIComponent(v.cve)}" target="_blank" rel="noopener noreferrer"><code>${esc(v.cve)}</code></a>
      <b>${esc(v.v)} ${esc(v.p)}</b><span>${esc(v.n || '')}</span>
      <small>Added ${esc(v.d || '')}${v.r === 'Known' ? ' · <em class="rw">used by ransomware</em>' : ''}${v.due ? ` · US agencies must patch by ${esc(v.due)}` : ''}</small></li>`).join('')}</ul>
      <p class="w-small">${esc(source)}. <a href="#/l/v-vuln">Why this list matters for prioritising patches →</a></p>`;
  }

  function eventsHtml() {
    const now = new Date(), cur = now.getMonth() + 1;
    const next = e => (e.m && e.m.length ? Math.min(...e.m.map(m => (m - cur + 12) % 12)) : 99);
    const list = A.events.slice().sort((a, b) => next(a) - next(b));
    return list.map(e => {
      const d = next(e), m = d === 99 ? null : ((cur - 1 + d) % 12);
      const badge = d === 0 ? 'This month' : d === 1 ? 'Next month' : d === 99 ? 'All year' : `In ${d} months`;
      const u = okUrl(e.url);
      return `<article class="ev c-${e.type === 'CTF' ? 'rose' : e.type === 'Learning' ? 'teal' : e.type === 'Awareness' ? 'amber' : 'violet'} ${d === 0 ? 'now' : ''}">
        <div class="ev-date"><b>${m === null ? '∞' : MON[m]}</b><small>${esc(badge)}</small></div>
        <div class="ev-body"><div class="ev-top"><span class="chip c">${esc(e.type)}</span><span class="chip">${esc(e.cost)}</span><span class="chip">${esc(e.level)}</span></div>
        <h4>${u ? `<a href="${esc(u)}" target="_blank" rel="noopener">${esc(e.name)}</a>` : esc(e.name)}</h4>
        <p class="ev-when">${A.icon('calendar')} ${esc(e.when)} · ${esc(e.where)}</p><p>${esc(e.why)}</p></div></article>`;
    }).join('');
  }

  function page() {
    const main = A.ui.main;
    document.title = 'News, events & trends · CEH Atlas';
    main.innerHTML = `<div class="fade nw">
      <div class="page-h"><span class="eyebrow">Stay current</span><h1>News, events &amp; trends</h1>
        <p>Security moves every day, and interviewers love "what did you read this week?". This page pulls the latest headlines, the bugs attackers are exploiting right now, what security people are discussing and new tools trending on GitHub, then links each story to the lesson that explains the background.</p></div>
      <div class="nw-fresh" id="nwFresh"></div>
      <div class="nw-cols">
        <div class="nw-main">
          <section class="nw-sec"><h2>${A.icon('news')} Latest headlines</h2><div class="w-row nw-filter" id="nwFilter"></div><div id="nwHead" class="nw-list"><p class="w-small">Loading headlines…</p></div></section>
          <section class="nw-sec"><h2>${A.icon('chat')} What security people are discussing <small>Hacker News, last 7 days</small></h2><div id="nwHN"><p class="w-small">Loading…</p></div></section>
        </div>
        <aside class="nw-side">
          <div class="widget" id="nwRadar"></div>
          <div class="widget"><div class="w-h"><b>Actively exploited right now</b><span>CISA KEV</span></div><p class="w-small">Bugs that attackers are using in real attacks. Patch teams fix these first.</p><div id="nwKev"><p class="w-small">Loading…</p></div></div>
          <div class="widget"><div class="w-h"><b>Upcoming CTFs</b><span>CTFtime</span></div><div id="nwCtf"><p class="w-small">Loading…</p></div></div>
          <div class="widget"><div class="w-h"><b>OWASP watch</b><span>live</span></div><div id="nwOwasp"><p class="w-small">Checking…</p></div></div>
        </aside>
      </div>
      <section class="nw-sec"><h2>${A.icon('calendar')} Events calendar <small>recurring events, next one first</small></h2><div class="ev-grid">${eventsHtml()}</div>
        <p class="w-small">Dates move a little every year, so check the official site before you plan. For every CTF happening this month see <a href="https://ctftime.org/event/list/upcoming" target="_blank" rel="noopener">CTFtime</a>.</p></section>
      <section class="nw-sec"><h2>${A.icon('trend')} Trending new security projects on GitHub <small>created in the last 30 days</small></h2><div id="nwGh" class="gh-grid"><p class="w-small">Loading…</p></div>
        <p class="w-small">Trending does not mean safe. Read the code and the issues before running any tool, and only in a lab.</p></section>
    </div>`;
    const $ = s => main.querySelector(s);
    const st = { feed: null, hn: null, kev: null, gh: null, tag: '', shown: 12, errs: {} };
    const alive = () => document.body.contains($('#nwFresh') || document.createElement('i'));

    const drawFresh = () => {
      const f = st.feed, chip = (ok, label, txt) => `<span class="nw-chip ${ok}"><i></i><b>${label}</b> ${esc(txt)}</span>`;
      const head = f && f.items.length ? chip('ok', 'Headlines', `updated ${timeAgo(f.updated)}`) : chip('wait', 'Headlines', f ? 'waiting for the first daily update' : 'feed not reachable');
      const fk = f && f.kev && f.kev.length;
      const kev = st.kev ? chip('ok', 'Exploited bugs', `live CISA list ${st.kev.version ? 'v' + st.kev.version : ''}`) : fk ? chip('ok', 'Exploited bugs', `CISA list${f.kevVersion ? ' v' + f.kevVersion : ''} (daily update)`) : chip(st.errs.kev ? 'bad' : 'wait', 'Exploited bugs', st.errs.kev ? 'offline' : 'loading');
      const hn = st.hn ? chip('ok', 'Hacker News', `checked ${rel(st.hn.at)}`) : chip(st.errs.hn ? 'bad' : 'wait', 'Hacker News', st.errs.hn ? 'offline' : 'loading');
      const gh = st.gh ? chip('ok', 'GitHub', `checked ${rel(st.gh.at)}`) : chip(st.errs.gh ? 'bad' : 'wait', 'GitHub', st.errs.gh ? 'offline or rate-limited' : 'loading');
      $('#nwFresh').innerHTML = `${head}${kev}${hn}${gh}<button class="btn small ghost" id="nwRefresh">${A.icon('refresh')} Refresh live data</button>`;
      $('#nwRefresh').onclick = () => refresh(true);
    };
    const drawHead = () => {
      const items = (st.feed && st.feed.items || []).filter(x => okUrl(x.u));
      if (!items.length) {
        $('#nwFilter').innerHTML = '';
        $('#nwHead').innerHTML = `<div class="nw-empty"><p><b>Headlines appear here after the daily news update runs.</b> Until then, these are the sources it reads:</p>
          <div class="nw-srcs">${(A.newsSources || []).map(([n, u]) => `<a href="${esc(u)}" target="_blank" rel="noopener">${esc(n)} ${A.icon('ext')}</a>`).join('')}</div>
          <p class="w-small">Site owner: switch it on once in GitHub (Actions → Update news → Run workflow). The README explains the two clicks.</p></div>`;
        return;
      }
      const present = (A.newsTags || []).filter(([l, re]) => items.some(x => re.test(x.t + ' ' + (x.x || ''))));
      $('#nwFilter').innerHTML = [`<button class="w-btn ${st.tag ? '' : 'on'}" data-t="">All (${items.length})</button>`].concat(present.map(([l]) => `<button class="w-btn ${st.tag === l ? 'on' : ''}" data-t="${esc(l)}">${esc(l)}</button>`)).join('');
      $('#nwFilter').querySelectorAll('[data-t]').forEach(b => b.onclick = () => { st.tag = b.dataset.t; st.shown = 12; drawHead(); });
      const re = st.tag && (A.newsTags.find(t => t[0] === st.tag) || [])[1];
      const list = re ? items.filter(x => re.test(x.t + ' ' + (x.x || ''))) : items;
      $('#nwHead').innerHTML = list.slice(0, st.shown).map(headlineHtml).join('') + (list.length > st.shown ? `<button class="btn small ghost nw-more" id="nwMore">Show more (${list.length - st.shown})</button>` : '');
      const more = $('#nwMore'); if (more) more.onclick = () => { st.shown += 12; drawHead(); };
    };
    const drawHN = () => {
      if (!st.hn) { $('#nwHN').innerHTML = `<p class="w-small">${st.errs.hn ? 'Hacker News could not be reached (offline?).' : 'Loading…'}</p>`; return; }
      $('#nwHN').innerHTML = st.hn.items.length ? `<ol class="nw-hn">${st.hn.items.map(h => { const tg = tagsOf(h.t); return `<li><a href="${esc(h.u)}" target="_blank" rel="noopener noreferrer">${esc(h.t)}</a>
        <small><span>▲ ${h.p} points</span><a href="${esc(h.hn)}" target="_blank" rel="noopener noreferrer">${h.c} comment${h.c === 1 ? '' : 's'}</a>${h.d ? `<span>${esc(timeAgo(h.d))}</span>` : ''}${tg.slice(0, 2).map(t => `<span class="chip">${esc(t[0])}</span>`).join('')}</small></li>`; }).join('')}</ol>` : '<p class="w-small">No big security stories this week.</p>';
    };
    const drawRadar = () => {
      const texts = (st.feed && st.feed.items || []).map(x => x.t + ' ' + (x.x || '')).concat((st.hn && st.hn.items || []).map(h => h.t));
      radar($('#nwRadar'), texts, tag => { st.tag = tag; st.shown = 12; drawHead(); $('#nwHead').scrollIntoView({ behavior: 'smooth', block: 'start' }); });
    };
    const drawKev = () => {
      const fk = st.feed && st.feed.kev && st.feed.kev.length ? { items: st.feed.kev, version: st.feed.kevVersion } : null;
      if (st.kev) $('#nwKev').innerHTML = kevHtml(st.kev, `Live from CISA's catalog (${num(st.kev.count || 0)} bugs in total)`);
      else if (fk) $('#nwKev').innerHTML = kevHtml(fk, `From the daily update${st.feed.kevVersion ? ', catalog version ' + st.feed.kevVersion : ''}`);
      else $('#nwKev').innerHTML = st.errs.kev ? kevHtml(null) : '<p class="w-small">Loading…</p>';
    };
    const drawCtf = () => {
      const now = Date.now(), list = (st.feed && st.feed.ctf || []).filter(c => okUrl(c.u) && Date.parse(c.end || c.start) > now).slice(0, 6);
      $('#nwCtf').innerHTML = list.length ? `<ul class="nw-ctf">${list.map(c => `<li><a href="${esc(c.u)}" target="_blank" rel="noopener noreferrer">${esc(c.t)}</a><small>${esc(day(c.start))}${c.end ? ' to ' + esc(day(c.end)) : ''} · ${c.on ? 'on-site' : 'online'}${c.fmt ? ' · ' + esc(c.fmt) : ''}</small></li>`).join('')}</ul>`
        : `<p class="w-small">Live CTF dates appear after the daily update runs. Meanwhile, browse <a href="https://ctftime.org/event/list/upcoming" target="_blank" rel="noopener">upcoming CTFs on CTFtime</a> or practise on <a href="https://picoctf.org/" target="_blank" rel="noopener">picoCTF</a>.</p>`;
    };
    const drawOwasp = s => {
      if (!A.owaspLive) { $('#nwOwasp').innerHTML = '<p class="w-small"><a href="#/owasp">Open the OWASP lists →</a></p>'; return; }
      $('#nwOwasp').innerHTML = `<ul class="ow-sl">${A.owaspLive.summary(s).map(x => `<li class="ow-s ${x.state}"><span class="ow-dot"></span><span>${esc(x.text)}</span></li>`).join('')}</ul><p class="w-small"><a href="#/owasp">Open the OWASP lists →</a></p>`;
    };

    const run = (key, fn) => fn().then(v => { if (!alive()) return; st[key] = v; delete st.errs[key]; }, () => { if (!alive()) return; st.errs[key] = 1; });
    function refresh(force) {
      if (force) { st.errs = {}; }
      drawFresh();
      const jobs = [
        loadFeed().then(f => { if (!alive()) return; st.feed = f; drawHead(); drawCtf(); drawKev(); drawRadar(); drawFresh(); }),
        run('hn', () => hnLive(force)).then(() => { if (alive()) { drawHN(); drawRadar(); drawFresh(); } }),
        run('gh', () => ghLive(force)).then(() => { if (!alive()) return; drawFresh();
          $('#nwGh').innerHTML = st.gh ? (st.gh.items.length ? st.gh.items.map(r => `<a class="gh" href="${esc(r.u)}" target="_blank" rel="noopener noreferrer"><b>${esc(r.n)}</b><p>${esc(r.d || 'No description')}</p><small><span>★ ${num(r.s)}</span>${r.l ? `<span>${esc(r.l)}</span>` : ''}<span>new ${esc(timeAgo(r.c))}</span></small></a>`).join('') : '<p class="w-small">Nothing new this month.</p>')
            : `<p class="w-small">GitHub could not be reached (offline, or too many requests from your network). See <a href="https://github.com/topics/cybersecurity" target="_blank" rel="noopener">github.com/topics/cybersecurity</a>.</p>`; })
      ];
      /* KEV is 2 MB, so only download it live when the daily file has none, or on Refresh */
      const kevJob = () => run('kev', () => kevLive(force)).then(() => { if (alive()) { drawKev(); drawFresh(); } });
      jobs[0].then(() => { const c = load(); if (force || (c.kev && Date.now() - c.kev.at < TTL.kev) || !(st.feed && st.feed.kev && st.feed.kev.length) || Date.now() - (Date.parse(st.feed.updated) || 0) > 36 * 3600e3) kevJob(); else drawKev(); });
      if (A.owaspLive) A.owaspLive.check(false).then(s => { if (alive()) drawOwasp(s); }); else drawOwasp();
      return Promise.all(jobs);
    }
    drawRadar();
    refresh(false);
  }

  A.pages.news = page;
})();
