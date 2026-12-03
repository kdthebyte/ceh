/* OWASP hub (#/owasp, #/owasp/<listId>).
   Lists live in js/content/owasp.js. When the visitor is online, the page reads OWASP's own
   GitHub repositories (raw.githubusercontent.com allows browser requests) to see whether a newer
   Web or LLM Top 10 has been released, and shows the new official list if so. Results are cached
   for 12 hours in localStorage. The news page reuses ATLAS.owaspLive for its "OWASP watch". */
(() => {
  const A = window.ATLAS;
  const LS = 'ceh-atlas-owasp', MAXAGE = 12 * 3600 * 1000;
  const SRC = {
    web: {
      name: 'Web Top 10', readme: 'https://raw.githubusercontent.com/OWASP/Top10/master/README.md',
      year: t => { const ys = [...t.matchAll(/OWASP Top 10:?\s*(\d{4})\s*[-–]\s*RELEASED/gi)].map(m => +m[1]); return ys.length ? Math.max(...ys) : null; },
      list: y => `https://raw.githubusercontent.com/OWASP/Top10/master/${y}/docs/en/index.md`,
      items: (t, y) => [...t.matchAll(new RegExp(`A(\\d{2}):${y}\\s*[-–]\\s*([^\\]\\n]+)`, 'g'))].map(m => ['A' + m[1], m[2].trim()]),
      page: y => `https://owasp.org/Top10/${y}/`
    },
    llm: {
      name: 'LLM Top 10', readme: 'https://raw.githubusercontent.com/GenAI-Security-Project/GenAI-LLM-Top10/main/README.md',
      year: t => { const m = t.match(/Current release:?\**\s*(\d{4})/i); return m ? +m[1] : null; },
      items: (t, y) => [...t.matchAll(new RegExp(`\\*\\*LLM(\\d{2}):${y}\\s+([^*\\n]+)\\*\\*`, 'g'))].map(m => ['LLM' + m[1], m[2].trim()]),
      page: () => 'https://genai.owasp.org/llm-top-10/'
    }
  };
  const load = () => { try { return JSON.parse(localStorage.getItem(LS)) || {}; } catch (e) { return {}; } };
  const save = s => { try { localStorage.setItem(LS, JSON.stringify(s)); } catch (e) {} };
  const rel = ts => { if (!ts) return 'never'; const s = Math.round((Date.now() - ts) / 1000); if (s < 60) return 'just now'; if (s < 3600) return Math.round(s / 60) + ' min ago'; if (s < 86400) return Math.round(s / 3600) + ' h ago'; const d = Math.round(s / 86400); return d === 1 ? '1 day ago' : d + ' days ago'; };
  const getText = async (url, ms = 9000) => {
    const ac = typeof AbortController === 'function' ? new AbortController() : null;
    const tm = ac && setTimeout(() => ac.abort(), ms);
    try { const r = await fetch(url, { cache: 'no-cache', signal: ac && ac.signal }); if (!r.ok) throw new Error('HTTP ' + r.status); return await r.text(); }
    finally { if (tm) clearTimeout(tm); }
  };
  const dedupe = items => { const seen = new Set(); return items.filter(([c]) => !seen.has(c) && seen.add(c)); };
  async function checkOne(id) {
    const s = SRC[id], t = await getText(s.readme), y = s.year(t);
    if (!y) throw new Error('format changed');
    let items = s.items(t, y);
    if (!items.length && s.list) { try { items = s.items(await getText(s.list(y)), y); } catch (e) { items = []; } }
    return { year: y, items: dedupe(items).slice(0, 12), page: s.page(y) };
  }
  let pending = null;
  async function check(force) {
    const st = load();
    if (!force && st.at && Date.now() - st.at < MAXAGE && st.web && st.llm) return st;
    if (typeof navigator !== 'undefined' && navigator.onLine === false) return Object.assign(st, { offline: true });
    if (pending) return pending;
    pending = (async () => {
      const out = { at: Date.now() };
      await Promise.all(Object.keys(SRC).map(async id => { try { out[id] = Object.assign({ ok: true }, await checkOne(id)); } catch (e) { out[id] = Object.assign({}, st[id] || {}, { ok: false, err: String(e.message || e) }); } }));
      if (!out.web.ok && !out.llm.ok) { out.at = st.at || 0; out.failed = Date.now(); }
      save(out); pending = null; return out;
    })();
    return pending;
  }
  const builtIn = id => +((A.owasp.find(l => l.live === id) || {}).version || 0);
  /* one line per live-checked list: {id, name, state: 'current'|'newer'|'unknown', year, text} */
  function summary(st) {
    return Object.keys(SRC).map(id => {
      const L = A.owasp.find(l => l.live === id), r = st[id] || {}, mine = builtIn(id);
      if (r.year && r.year > mine) return { id, list: L.id, name: SRC[id].name, state: 'newer', year: r.year, text: `${SRC[id].name} ${r.year} has been released. The official list is shown in the ${L.tab} tab.` };
      if (r.year) return { id, list: L.id, name: SRC[id].name, state: 'current', year: mine, text: `${SRC[id].name} ${mine} is still the latest release.` };
      return { id, list: L.id, name: SRC[id].name, state: 'unknown', year: mine, text: `${SRC[id].name}: showing the built-in ${mine} list (could not reach OWASP's GitHub).` };
    });
  }
  A.owaspLive = { check, summary, rel, load };

  function statusHtml(st, busy) {
    const { esc } = A;
    const rows = summary(st).map(x => `<li class="ow-s ${x.state}"><span class="ow-dot"></span><span>${esc(x.text)}</span>${x.state === 'newer' ? ` <a href="#/owasp/${x.list}">Open →</a>` : ''}</li>`).join('');
    const when = busy ? 'Checking OWASP\'s GitHub now…' : st.at ? `Last checked ${rel(st.at)}${st.failed ? ' (latest attempt failed, you may be offline)' : ''}.` : (st.offline ? 'You are offline: showing the built-in lists.' : st.failed ? 'Could not reach OWASP\'s GitHub just now (you may be offline).' : 'Not checked yet.');
    return `<div class="w-h"><b>Live update check</b><span>${busy ? 'checking' : 'auto'}</span></div><ul class="ow-sl">${rows}</ul>
      <div class="w-row"><span class="w-small">${when} Checked automatically every 12 hours while you are online.</span><button class="btn small ghost" id="owCheck" ${busy ? 'disabled' : ''}>${A.icon('refresh')} Check now</button></div>`;
  }

  function listHtml(L, st) {
    const { esc, md } = A;
    const live = L.live && st[L.live] && st[L.live].year > +L.version ? st[L.live] : null;
    const head = `<header class="ow-h"><span class="hex big">${A.icon(L.icon)}</span><div><span class="eyebrow">${esc(L.tab)} · version ${esc(L.version)}</span><h2>${esc(L.title)} ${esc(L.version)}</h2>
      <p>${md(L.note)}</p><p class="w-small"><b>Use it for:</b> ${esc(L.for)} <a href="${esc(L.url)}" target="_blank" rel="noopener">Official page ${A.icon('ext')}</a></p></div></header>`;
    const banner = live ? `<div class="ow-new"><b>${A.icon('bolt')} New release found: ${esc(L.title)} ${live.year}</b><p>OWASP has published a newer list than the one explained below. Here are the official ${live.year} categories, read live from OWASP's GitHub. The plain-English notes further down still describe ${esc(L.version)} until this site is updated.</p>
      ${live.items.length ? `<ol class="ow-live-list">${live.items.map(([c, n]) => `<li><code>${esc(c)}</code> ${esc(n)}</li>`).join('')}</ol>` : ''}<a class="btn small" href="${esc(live.page)}" target="_blank" rel="noopener">Read the ${live.year} list on owasp.org ${A.icon('ext')}</a></div>` : '';
    const items = `<ol class="ow-items">${L.items.map(([code, name, plain, ex, test, fix, lesson]) => `<li><details class="ow-it">
      <summary><span class="ow-code">${esc(code)}</span><span class="ow-t"><b>${esc(name)}</b><span>${md(plain)}</span></span></summary>
      <div class="ow-grid"><div class="ow-c ex"><h5>Real example</h5><p>${md(ex)}</p></div><div class="ow-c test"><h5>How testers check</h5><p>${md(test)}</p></div><div class="ow-c fix"><h5>How to fix it</h5><p>${md(fix)}</p></div></div>
      ${lesson && A.lessons[lesson] ? `<a class="ow-lesson" href="#/l/${lesson}">Learn more: ${esc(A.lessons[lesson].title)} →</a>` : ''}</details></li>`).join('')}</ol>`;
    const changes = L.changes ? `<div class="blk ow-changes"><h3>What changed since ${esc(L.prev)} <span class="k">rank moves</span></h3><div class="ow-moves">${L.changes.map(([code, kind, why, from]) => {
      const it = L.items.find(i => i[0] === code), rank = +code.replace(/\D/g, '');
      const badge = kind === 'new' ? (from ? `grew from #${from}` : 'new') : (kind === 'same' || from === rank) ? `still #${rank}` : `${kind === 'up' ? '▲' : '▼'} from #${from}`;
      return `<div class="ow-mv ${kind}"><span class="ow-code">${esc(code)}</span><b>${esc(it ? it[1] : code)}</b><span class="mv-b">${esc(badge)}</span><small>${esc(why)}</small></div>`; }).join('')}</div></div>` : '';
    return `<section class="ow-list c-${L.color}">${head}${banner}${items}${changes}</section>`;
  }

  function quiz(el) {
    const { esc } = A, Q = A.owaspQuiz || [];
    let order = Q.map((_, i) => i).sort(() => Math.random() - .5), at = 0, right = 0, done = 0;
    const draw = () => {
      if (at >= order.length) { order = order.sort(() => Math.random() - .5); at = 0; }
      const [sc, lid, code] = Q[order[at]], L = A.owasp.find(l => l.id === lid);
      const others = L.items.filter(i => i[0] !== code).sort(() => Math.random() - .5).slice(0, 3);
      const opts = [L.items.find(i => i[0] === code), ...others].sort(() => Math.random() - .5);
      el.innerHTML = `<div class="w-h"><b>Which category is it?</b><span>${esc(L.tab)} · ${right}/${done}</span></div><p class="ow-q">${esc(sc)}</p>
        <div class="ow-opts">${opts.map(o => `<button class="opt" data-c="${esc(o[0])}"><code>${esc(o[0])}</code> ${esc(o[1])}</button>`).join('')}</div><div class="ow-why" hidden></div>`;
      el.querySelectorAll('.opt').forEach(b => b.onclick = () => {
        if (el.querySelector('.opt.right')) return;
        const ok = b.dataset.c === code; done++; if (ok) right++;
        el.querySelectorAll('.opt').forEach(x => { x.disabled = true; if (x.dataset.c === code) x.classList.add('right'); });
        if (!ok) b.classList.add('wrong');
        const it = L.items.find(i => i[0] === code), w = el.querySelector('.ow-why'); w.hidden = false;
        w.innerHTML = `<p><b>${ok ? 'Correct.' : 'Not quite.'}</b> ${esc(it[0])} ${esc(it[1])}: ${esc(it[2])}</p><button class="btn small" data-next>Next scenario →</button>`;
        el.querySelector('.w-h span').textContent = `${L.tab} · ${right}/${done}`;
        w.querySelector('[data-next]').onclick = () => { at++; draw(); };
      });
    };
    draw();
  }

  function page(args) {
    const { esc } = A, main = A.ui.main;
    const lists = A.owasp; let cur = lists.find(l => l.id === args[0]) || lists[0];
    document.title = 'OWASP lists · CEH Atlas';
    let st = load();
    main.innerHTML = `<div class="fade ow">
      <div class="page-h"><span class="eyebrow">Always current</span><h1>OWASP Top 10 lists</h1>
        <p>Every OWASP list a junior pentester, SOC analyst or AI security learner is asked about, in plain English: what each risk means, a real example, how testers check for it and how to fix it. When you are online this page checks OWASP's official GitHub and shows a newer list as soon as OWASP publishes one.</p></div>
      <div class="widget ow-status" id="owStatus">${statusHtml(st, false)}</div>
      <div class="ow-tabs" role="tablist" aria-label="OWASP lists">${lists.map(l => `<button role="tab" class="ow-tab c-${l.color}" data-l="${l.id}" aria-selected="${l === cur}">${A.icon(l.icon)}<span><b>${esc(l.tab)}</b><small>${esc(l.version)}</small></span></button>`).join('')}</div>
      <div id="owBody"></div>
      <div class="ow-bottom"><div class="widget ow-quiz" id="owQuiz"></div>
      <div class="widget ow-which"><div class="w-h"><b>Which list do I need?</b><span>guide</span></div><ul>${[['A website or web app', 'web'], ['A REST or GraphQL API, or a mobile app back end', 'api'], ['A chatbot, AI assistant or RAG search', 'llm'], ['An AI agent that uses tools, memory or other agents', 'agentic'], ['An Android or iOS app', 'mobile'], ['A Kubernetes cluster', 'k8s'], ['A build pipeline (GitHub Actions, Jenkins)', 'cicd']].map(([t, id]) => { const l = lists.find(x => x.id === id); return `<li><span>${esc(t)}</span><button class="w-btn" data-l="${id}">${esc(l.tab)} ${esc(l.version)} →</button></li>`; }).join('')}</ul></div></div></div>`;
    const tabs = main.querySelectorAll('.ow-tab');
    const show = (id, scroll) => {
      cur = lists.find(l => l.id === id) || cur;
      const newer = summary(st).filter(x => x.state === 'newer').map(x => x.list);
      tabs.forEach(t => { const on = t.dataset.l === cur.id; t.setAttribute('aria-selected', on); t.classList.toggle('on', on); t.classList.toggle('has-new', newer.includes(t.dataset.l)); });
      main.querySelector('#owBody').innerHTML = listHtml(cur, st);
      if (scroll) main.querySelector('.ow-tabs').scrollIntoView({ behavior: 'smooth', block: 'start' });
      try { history.replaceState(null, '', '#/owasp/' + cur.id); } catch (e) {}
    };
    tabs.forEach(t => t.onclick = () => show(t.dataset.l));
    main.querySelectorAll('.ow-which [data-l]').forEach(b => b.onclick = () => show(b.dataset.l, true));
    show(cur.id);
    quiz(main.querySelector('#owQuiz'));
    const run = force => {
      const box = main.querySelector('#owStatus'); if (!box) return;
      box.innerHTML = statusHtml(st, true);
      check(force).then(s => { st = s; if (!document.body.contains(box)) return; box.innerHTML = statusHtml(st, false); bind(); show(cur.id); });
    };
    const bind = () => { const b = main.querySelector('#owCheck'); if (b) b.onclick = () => run(true); };
    bind();
    if (!st.at || Date.now() - st.at > MAXAGE) run(false);
  }

  A.pages.owasp = page;
})();
