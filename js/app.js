/* CEH Atlas app: router, renderers, progress, search, mock interviews */
(() => {
  const A = window.ATLAS;
  const $ = (s, r = document) => r.querySelector(s);
  const main = $('#main');
  const KEY = 'ceh-atlas-v1';

  /* ---------- storage (safe) ---------- */
  const store = {
    load() { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } },
    save() { try { localStorage.setItem(KEY, JSON.stringify(P)); } catch (e) {} }
  };
  const P = Object.assign({ done: {}, quiz: {}, mock: {}, last: null, track: 'ceh', lastBy: {} }, store.load());
  if (!P.lastBy || typeof P.lastBy !== 'object') P.lastBy = {};
  let page = 'home';

  /* ---------- helpers ---------- */
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const md = s => esc(s)
    .replace(/`([^`]+)`/g, '<code>$1</code>')
    .replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>')
    .replace(/\[([^\]]+)\]\((https?:[^)\s]+)\)/g, '<a href="$2" target="_blank" rel="noopener">$1</a>')
    .replace(/\[([^\]]+)\]\((#\/[^)\s]*)\)/g, '<a href="$2">$1</a>')
    .replace(/\n/g, '<br>');
  const secOf = id => A.sections.find(s => s.id === id);
  const trackOf = id => { const l = A.lessons[id], s = l && secOf(l.section); return s ? s.track : 'ceh'; };
  const liveTracks = () => A.tracks.filter(t => A.sections.some(s => s.track === t.id));
  const curTrack = () => liveTracks().some(t => t.id === P.track) ? P.track : 'ceh';
  const tObj = id => A.tracks.find(t => t.id === id) || { id, tab: id, title: id, color: 'amber' };
  const orderOf = t => A.order.filter(id => trackOf(id) === t);
  const setTrack = t => { if (liveTracks().some(x => x.id === t)) { P.track = t; store.save(); ring(); } };
  const slug = s => String(s).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  const toast = msg => { const t = document.createElement('div'); t.className = 'toast'; t.textContent = msg; document.body.appendChild(t); setTimeout(() => t.remove(), 2200); };
  Object.assign(window.ATLAS, { md, esc, slug, trackOf, orderOf });

  /* ---------- theme ---------- */
  /* The cyber theme is dark by default; the button switches to a light version and back. */
  const setTheme = t => { document.documentElement.dataset.theme = t === 'light' ? 'light' : 'dark'; const m = document.querySelector('meta[name="theme-color"]'); if (m) m.content = t === 'light' ? '#edf4f6' : '#050d14'; };
  try { setTheme(localStorage.getItem('ceh-atlas-theme')); } catch (e) { setTheme('dark'); }
  $('#themeBtn').onclick = () => {
    const next = document.documentElement.dataset.theme === 'light' ? 'dark' : 'light';
    setTheme(next); try { localStorage.setItem('ceh-atlas-theme', next); } catch (e) {}
  };
  document.querySelectorAll('.topnav a[data-icon]').forEach(a => a.insertAdjacentHTML('afterbegin', A.icon(a.dataset.icon)));

  /* ---------- progress ring ---------- */
  function ring() {
    const t = curTrack(), ids = orderOf(t); const n = ids.filter(id => P.done[id]).length;
    const pct = ids.length ? Math.round(n / ids.length * 100) : 0;
    $('#ringFg').style.strokeDashoffset = 94.25 * (1 - pct / 100);
    $('#ringTxt').textContent = pct + '%';
    $('#ring').title = `${tObj(t).tab}: ${n} of ${ids.length} lessons done`;
  }

  /* ---------- sidebar ---------- */
  function sidebar(activeId, force) {
    const t = force || (activeId && A.lessons[activeId] ? trackOf(activeId) : curTrack());
    const tabs = `<div class="side-tracks">${liveTracks().map(x => `<button class="c-${x.color} ${x.id === t ? 'on' : ''}" aria-pressed="${x.id === t}" data-track="${x.id}">${esc(x.tab || x.title)}</button>`).join('')}</div>`;
    const pre = (tObj(t).prereq || []).filter(id => A.lessons[id]);
    const preHtml = pre.length ? `<div class="side-sec c-slate"><h4><i></i>Do these first</h4>${pre.map(id => `<a href="#/l/${id}" class="${P.done[id] ? 'done' : ''} ${id === activeId ? 'on' : ''}"><span class="dot"></span>${esc(A.lessons[id].title)}</a>`).join('')}</div>` : '';
    const html = A.sections.filter(s => s.track === t).map(s => `
      <div class="side-sec c-${s.color}"><h4><i></i>${esc(s.short || s.title)}</h4>
      ${s.lessons.map(l => `<a href="#/l/${l.id}" class="${P.done[l.id] ? 'done' : ''} ${l.id === activeId ? 'on' : ''}"><span class="dot"></span>${esc(l.title)}${l.tag ? `<small>${esc(l.tag)}</small>` : ''}</a>`).join('')}
      </div>`).join('');
    $('#sidebar').innerHTML = tabs + preHtml + html + `<div class="side-sec c-violet"><h4><i></i>Practice & reference</h4>
      <a href="#/attacks"><span class="dot"></span>Attack simulator (visual)</a>
      <a href="#/mock"><span class="dot"></span>Mock interviews (Gemini AI)</a>
      <a href="#/t/ctf"><span class="dot"></span>CTF practice route</a>
      <a href="#/tools"><span class="dot"></span>Tool tutorials</a>
      <a href="#/commands"><span class="dot"></span>Command library</a>
      <a href="#/owasp"><span class="dot"></span>OWASP lists (current)</a>
      <a href="#/news"><span class="dot"></span>News, events & trends</a>
      <a href="#/glossary"><span class="dot"></span>Glossary A-Z</a>
      <a href="#/tracks"><span class="dot"></span>Tracks & backup</a></div>`;
    $('#sidebar').querySelectorAll('[data-track]').forEach(b => b.onclick = () => { setTrack(b.dataset.track); sidebar(activeId, b.dataset.track); if (page === 'home') home(); });
    const on = $('#sidebar a.on'); if (on) on.scrollIntoView({ block: 'center' });
  }

  /* ---------- block renderers ---------- */
  const R = {
    lead: b => `<div class="lead"><b class="lab">${esc(b.label || 'Think of it like this')}</b>${md(b.text)}</div>`,
    text: b => `<div class="blk">${b.title ? `<h3>${esc(b.title)}</h3>` : ''}<p>${md(b.text)}</p></div>`,
    cards: b => `<div class="blk">${h3(b)}<div class="cards">${b.items.map(([ic, t, d]) => `<div class="card"><span class="ic">${ic}</span><h4>${md(t)}</h4><p>${md(d)}</p></div>`).join('')}</div></div>`,
    steps: b => `<div class="blk">${h3(b)}<ol class="steps">${b.items.map(([t, d]) => `<li><b>${md(t)}</b><span>${md(d)}</span></li>`).join('')}</ol></div>`,
    table: b => `<div class="blk">${h3(b)}<div class="tbl-wrap"><table><thead><tr>${b.head.map(x => `<th>${esc(x)}</th>`).join('')}</tr></thead><tbody>${b.rows.map(r => `<tr>${r.map(c => `<td>${md(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div></div>`,
    term: b => `<div class="blk">${h3(b)}<div class="term"><div class="term-bar"><i></i><i></i><i></i><span>${esc(b.host || 'kali@lab: ~')}</span><button class="copy" data-copy>copy commands</button></div><div class="term-body">${b.lines.map(([c, o, n]) => `<div class="t-line t-cmd">${esc(c)}</div>${o ? `<div class="t-out">${esc(o)}</div>` : ''}${n ? `<span class="t-note">${md(n)}</span>` : ''}`).join('')}</div></div></div>`,
    story: b => `<div class="blk story"><h4>${esc(b.title)}</h4><p>${md(b.text)}</p></div>`,
    tools: b => `<div class="blk"><h3>${esc(b.title || 'Tools you will meet')} <span class="k">toolbox</span></h3><div class="tools">${b.items.map(([n, d, c]) => `<div class="tool"><h4>${esc(n)}</h4><p>${md(d)}</p>${c ? `<code>${esc(c)}</code>` : ''}</div>`).join('')}</div></div>`,
    vs: b => `<div class="blk">${h3(b)}<div class="vs">${[b.a, b.b].map(s => `<div><h4>${esc(s.h)}</h4><ul>${s.items.map(i => `<li>${md(i)}</li>`).join('')}</ul></div>`).join('')}</div></div>`,
    list: b => `<div class="blk">${h3(b)}<div class="list"><ul>${b.items.map(i => `<li>${md(i)}</li>`).join('')}</ul></div></div>`,
    defend: b => `<div class="blk defend"><h3>🛡 ${esc(b.title || 'How defenders stop it')}</h3><ul>${b.items.map(i => `<li>${md(i)}</li>`).join('')}</ul></div>`,
    exam: b => `<div class="blk exam"><h3>🎯 ${esc(b.title || 'Exam traps & memory hooks')}</h3><ul>${b.items.map(i => `<li>${md(i)}</li>`).join('')}</ul></div>`,
    note: b => `<div class="blk note ${b.warn ? 'warn' : ''}">${md(b.text)}</div>`,
    deeper: b => `<details class="blk deeper"><summary>Go deeper <i>(optional)</i>${b.title ? ': ' + esc(b.title) : ''}</summary>${b.text ? `<p>${md(b.text)}</p>` : ''}${b.items ? `<ul>${b.items.map(i => `<li>${md(i)}</li>`).join('')}</ul>` : ''}</details>`,
    widget: b => `<div class="blk" data-widget="${esc(b.name)}"></div>`
  };
  function h3(b) { return b.title ? `<h3>${esc(b.title)}${b.k ? ` <span class="k">${esc(b.k)}</span>` : ''}</h3>` : ''; }

  function mountWidgets(root) {
    root.querySelectorAll('[data-widget]').forEach(el => {
      const w = A.widgets[el.dataset.widget];
      if (w) { try { w(el); } catch (e) { el.innerHTML = '<div class="note warn">This widget failed to load.</div>'; console.error(e); } }
    });
    root.querySelectorAll('[data-copy]').forEach(btn => btn.onclick = () => {
      const cmds = [...btn.closest('.term').querySelectorAll('.t-cmd')].map(x => x.textContent).join('\n');
      navigator.clipboard?.writeText(cmds).then(() => toast('Commands copied'), () => toast('Copy not allowed here'));
    });
  }

  /* ---------- home ---------- */
  function home() {
    document.title = 'CEH Atlas';
    const t = curTrack(), tr = tObj(t), ids = orderOf(t);
    const next = ids.find(id => !P.done[id]) || ids[0];
    const cont = P.lastBy[t] && A.lessons[P.lastBy[t]] ? P.lastBy[t] : next;
    const allDone = A.order.filter(id => P.done[id]).length;
    const tools = new Set(); A.order.forEach(id => (A.lessons[id].blocks || []).forEach(b => b.type === 'tools' && b.items.forEach(x => tools.add(x[0]))));
    const pre = (tr.prereq || []).filter(id => A.lessons[id]);
    main.innerHTML = `<div class="fade">
    <section class="hero">
      <div>
        <span class="eyebrow">Ethical hacking · SOC · VAPT · Cloud · AI · CTF</span>
        <h1>Learn security the way <span>a route map</span> teaches a city.</h1>
        <p>Pick a route. The <b>CEH path</b> starts with how networks work and rides through all 20 CEH modules. <b>SOC L1</b>, <b>Junior VAPT</b>, <b>Cloud</b> and <b>AI security</b> train you for real jobs, and the <b>CTF</b> route gets you practising on TryHackMe and friends. Every lesson is a station: plain English, real tools, pictures, quizzes.</p>
        <div class="btn-row">
          <a class="btn" href="#/l/${cont}">${P.lastBy[t] ? 'Continue' : 'Start'}: ${esc(tr.tab)} →</a>
          <a class="btn ghost" href="#/attacks">${A.icon('bolt')} Watch attacks happen</a>
          <a class="btn ghost" href="#/mock">${A.icon('mic')} Practise an interview</a>
        </div>
        <div class="stats"><div><b>${A.order.length}</b><span>stations</span></div><div><b>${tools.size}+</b><span>real tools</span></div><div><b>${A.mocks.length}</b><span>mock interviews</span></div><div><b>${allDone}</b><span>done by you</span></div></div>
      </div>
      <div class="hero-art">${A.art.core(heroNodes())}</div>
    </section>
    <div class="trk-tabs" aria-label="Choose a route">${liveTracks().map(x => { const xi = orderOf(x.id), xd = xi.filter(id => P.done[id]).length; return `<button class="trk c-${x.color} ${x.id === t ? 'on' : ''}" aria-pressed="${x.id === t}" data-track="${x.id}"><span class="t-top">${A.icon(x.icon || 'map')}<b>${esc(x.tab || x.title)}</b></span><small>${xi.length} stations · ${xd} done</small><i style="width:${xi.length ? Math.round(xd / xi.length * 100) : 0}%"></i></button>`; }).join('')}</div>
    <div class="trk-intro c-${tr.color}"><p><b>${esc(tr.title)}.</b> ${md(tr.blurb || '')}${tr.for ? ` <span class="w-small">For: ${esc(tr.for)}</span>` : ''}</p>${pre.length ? `<p class="w-small">Recommended first: ${pre.map(id => `<a href="#/l/${id}">${esc(A.lessons[id].title)}</a>${P.done[id] ? ' ✓' : ''}`).join(' · ')}</p>` : ''}</div>
    <div class="map">${A.sections.filter(s => s.track === t).map(lineCard).join('')}</div>
    </div>`;
    main.querySelectorAll('.trk-tabs [data-track]').forEach(b => b.onclick = () => { setTrack(b.dataset.track); home(); sidebar(); });
    mountWidgets(main);
  }
  function heroNodes() {
    return [
      { label: 'AI', icon: 'spark', x: 280, y: 26, href: '#/t/ai', title: 'AI security route' },
      { label: 'CEH', icon: 'book', x: 84, y: 84, href: '#/t/ceh', title: 'CEH path' },
      { label: 'SOC', icon: 'shield', x: 476, y: 84, href: '#/t/soc', title: 'SOC L1 route' },
      { label: 'VAPT', icon: 'target', x: 58, y: 235, href: '#/t/vapt', title: 'Junior VAPT route' },
      { label: 'CLOUD', icon: 'cloud', x: 494, y: 235, href: '#/t/cloud', title: 'Cloud security route' },
      { label: 'TOOLS', icon: 'terminal', x: 92, y: 388, href: '#/tools', title: 'Tool tutorials' },
      { label: 'NEWS', icon: 'news', x: 470, y: 388, href: '#/news', title: 'News, events and trends' },
      { label: 'OWASP', icon: 'list', x: 280, y: 446, href: '#/owasp', title: 'Current OWASP lists' }
    ];
  }
  function lineCard(s) {
    const d = s.lessons.filter(l => P.done[l.id]).length;
    return `<section class="line-card c-${s.color}"><div class="line-head"><span class="line-tag">${esc(s.code)}</span><h2>${esc(s.title)}</h2><span class="line-prog">${d}/${s.lessons.length}</span><p>${esc(s.blurb)}</p></div>
      <ol class="stations">${s.lessons.map((l, i) => `<li class="${P.done[l.id] ? 'done' : ''}"><a href="#/l/${l.id}"><span class="s-num">${esc(l.tag || String(i + 1).padStart(2, '0'))}</span><span class="s-t">${esc(l.title)}</span></a></li>`).join('')}</ol></section>`;
  }

  /* ---------- lesson ---------- */
  function lesson(id) {
    const l = A.lessons[id]; if (!l) return notFound();
    const s = secOf(l.section), t = s.track; P.last = id; P.lastBy[t] = id; P.track = t; store.save(); ring();
    document.title = l.title + ' · CEH Atlas';
    const ord = orderOf(t), i = ord.indexOf(id), prev = A.lessons[ord[i - 1]], next = A.lessons[ord[i + 1]];
    const quiz = l.quiz && l.quiz.length ? `<div class="blk quiz"><h3>Quick check</h3>${l.quiz.map((q, qi) => `<div class="q" data-q="${qi}"><p>${qi + 1}. ${md(q.q)}</p><div class="opts">${q.o.map((o, oi) => `<button class="opt" data-o="${oi}">${md(o)}</button>`).join('')}</div><div class="why">${md(q.why || '')}</div></div>`).join('')}<div class="w-small" id="qscore"></div></div>` : '';
    main.innerHTML = `<article class="lesson fade c-${s.color}">
      <div class="crumbs"><a href="#/">Map</a> / <a href="#/t/${t}">${esc(tObj(t).tab)}</a> / <span>${esc(s.title)}</span>${l.tag ? ` / <span>${esc(l.tag)}</span>` : ''}</div>
      <header class="l-head"><span class="l-ic">${A.icon(s.icon || tObj(t).icon || 'book')}</span><h1>${esc(l.title)}</h1>
      <div class="meta">${l.level ? `<span class="chip c">${esc(l.level)}</span>` : ''}${l.time ? `<span class="chip">⏱ ${esc(l.time)}</span>` : ''}${(l.chips || []).map(c => `<span class="chip">${esc(c)}</span>`).join('')}</div></header>
      ${A.simLinks ? A.simLinks(id) : ''}
      ${(l.blocks || []).map(b => (R[b.type] || (() => ''))(b)).join('')}
      ${quiz}
      ${l.mock ? `<div class="blk note">Ready to be grilled on this? <a href="#/mock/${l.mock}">Open the matching mock interview →</a></div>` : ''}
      <div class="done-bar"><b>${P.done[id] ? '✓ Station complete' : 'Finished reading?'}</b><span class="sp"></span>
        <button class="btn" id="doneBtn">${P.done[id] ? 'Mark as not done' : 'Mark complete'}</button>
        ${next ? `<a class="btn ghost" href="#/l/${next.id}">Next →</a>` : ''}</div>
      <nav class="pager">${prev ? `<a href="#/l/${prev.id}"><small>← previous</small>${esc(prev.title)}</a>` : ''}${next ? `<a class="nx" href="#/l/${next.id}"><small>next →</small>${esc(next.title)}</a>` : ''}</nav>
    </article>`;
    mountWidgets(main);
    // quiz
    const answers = {};
    main.querySelectorAll('.q').forEach(qe => {
      const q = l.quiz[+qe.dataset.q];
      qe.querySelectorAll('.opt').forEach(btn => btn.onclick = () => {
        if (qe.classList.contains('answered')) return;
        const pick = +btn.dataset.o; qe.classList.add('answered');
        qe.querySelectorAll('.opt').forEach((b, bi) => { b.disabled = true; if (bi === q.a) b.classList.add('right'); });
        if (pick !== q.a) btn.classList.add('wrong');
        answers[qe.dataset.q] = pick === q.a;
        const n = Object.keys(answers).length, ok = Object.values(answers).filter(Boolean).length;
        $('#qscore').textContent = `Score: ${ok}/${n}` + (n === l.quiz.length ? (ok === n ? ' · perfect, mark this station complete!' : ' · review the red ones, then move on.') : '');
        if (n === l.quiz.length) { P.quiz[id] = `${ok}/${n}`; store.save(); }
      });
    });
    $('#doneBtn').onclick = () => { if (P.done[id]) delete P.done[id]; else P.done[id] = Date.now(); store.save(); ring(); lesson(id); sidebar(id); if (P.done[id]) toast('Station complete ✓'); };
  }

  /* ---------- mock interviews ---------- */
  function mockHub() {
    document.title = 'Mock interviews · CEH Atlas';
    main.innerHTML = `<div class="fade"><div class="page-h"><span class="eyebrow">Practice out loud</span><h1>Chained mock interviews</h1>
      <p>Real interviewers don't read a list. They take a word from your answer and dig. Here, every strong answer has <b>highlighted points</b>. Click one and the interviewer follows up on it, just like a live panel. Say your answer out loud first (or type it), then compare.</p></div>
      <div class="mock-grid">${A.mocks.map(m => { const r = P.mock[m.id]; return `<a class="mock-card c-${m.color}" href="#/mock/${m.id}"><span class="chip c">${esc(m.role)}</span><h3>${esc(m.title)}</h3><p>${esc(m.blurb)}</p><span class="depth">${Object.keys(m.nodes).length} linked questions${r ? ` · last run: ${r.n} answered` : ''}</span></a>`; }).join('')}</div>
      <div class="blk note" style="margin-top:24px">How to use: 1) read the question, 2) answer out loud in 60-90 seconds, 3) reveal the strong answer, 4) rate yourself honestly, 5) click a highlighted point to go one level deeper. Aim to survive 5 levels.</div></div>`;
  }

  function mockRun(mid) {
    const m = A.mocks.find(x => x.id === mid); if (!m) return notFound();
    document.title = m.title + ' · Mock interview';
    const st = { asked: [], used: new Set(), ratings: {}, pending: [] , depth: 0, max: 0 };
    main.innerHTML = `<div class="fade c-${m.color}"><div class="crumbs"><a href="#/mock">Mock interviews</a> / <span>${esc(m.title)}</span></div>
      <div class="page-h"><h1>${esc(m.title)}</h1><p>${md(m.intro)}</p></div>
      <div class="chat" id="chat"></div></div>`;
    const chat = $('#chat');
    const add = html => { const d = document.createElement('div'); d.innerHTML = html; const el = d.firstElementChild; chat.appendChild(el); return el; };

    function ask(nid, bridge, depth) {
      const n = m.nodes[nid]; if (!n) return finish();
      st.asked.push(nid); st.depth = depth; st.max = Math.max(st.max, depth);
      add(`<div class="bub iv"><span class="who">${esc(m.interviewer || 'Interviewer')} · level ${depth}</span>${bridge ? `<span class="bridge">${esc(bridge)}</span>` : ''}<div class="qq">${md(n.q)}</div></div>`).scrollIntoView({ behavior: 'smooth', block: 'center' });
      const box = add(`<div class="answer-box"><textarea placeholder="Optional: type your answer (or say it out loud), then reveal the strong answer."></textarea>
        <div class="w-row"><button class="btn small" data-act="reveal">Reveal strong answer</button>${n.tip ? `<button class="btn small ghost" data-act="tip">Hint</button>` : ''}<span class="tipline" hidden>${md(n.tip || '')}</span></div></div>`);
      box.querySelector('[data-act="tip"]')?.addEventListener('click', e => { box.querySelector('.tipline').hidden = false; e.target.remove(); });
      box.querySelector('[data-act="reveal"]').onclick = () => {
        const mine = box.querySelector('textarea').value.trim(); box.remove();
        if (mine) add(`<div class="bub me">${esc(mine)}</div>`);
        const hooks = [];
        const ansHtml = esc(n.a).replace(/\[\[(.+?)\|(.+?)\]\]/g, (_, t, to) => { hooks.push({ t, to, from: nid }); return `<button class="hook" data-to="${to}" data-t="${t}">${t}</button>`; })
          .replace(/`([^`]+)`/g, '<code>$1</code>').replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>').replace(/\n/g, '<br>');
        hooks.forEach(h => { if (m.nodes[h.to] && !st.asked.includes(h.to)) st.pending.push({ ...h, depth: depth + 1 }); });
        const mb = add(`<div class="bub model"><span class="who">Strong answer</span>${ansHtml}${n.why ? `<div class="w-small" style="margin-top:8px">💡 ${md(n.why)}</div>` : ''}${n.lesson && A.lessons[n.lesson] ? `<div class="w-small">Revise: <a href="#/l/${n.lesson}">${esc(A.lessons[n.lesson].title)}</a></div>` : ''}</div>`);
        const ctl = add(`<div class="answer-box"><div class="rate"><b>How did you do?</b><button class="w-btn" data-r="nailed">✅ Nailed it</button><button class="w-btn" data-r="partial">🟡 Partly</button><button class="w-btn" data-r="missed">❌ Missed</button></div>
          <div class="w-row"><span class="tipline">${hooks.length ? 'Click a highlighted point in the answer to go deeper, or:' : 'This branch ends here. The interviewer can go back to something you said earlier:'}</span></div>
          <div class="w-row"><button class="btn small" data-act="pick">Interviewer picks next</button><button class="btn small ghost" data-act="end">End interview</button></div></div>`);
        ctl.querySelectorAll('[data-r]').forEach(b => b.onclick = () => { st.ratings[nid] = b.dataset.r; ctl.querySelectorAll('[data-r]').forEach(x => x.classList.toggle('on', x === b)); });
        const go = h => {
          if (!st.ratings[nid]) st.ratings[nid] = 'unrated';
          mb.querySelectorAll('.hook').forEach(x => x.disabled = true); ctl.remove();
          st.pending = st.pending.filter(p => p.to !== h.to); st.used.add(h.to);
          const back = h.from !== nid ? 'Let\'s go back to something you said earlier. ' : '';
          ask(h.to, `${back}You mentioned “${h.t}”.`, h.depth);
        };
        mb.querySelectorAll('.hook').forEach(b => {
          if (!m.nodes[b.dataset.to] || st.asked.includes(b.dataset.to)) { b.classList.add('used'); b.disabled = true; return; }
          b.onclick = () => go({ t: b.dataset.t, to: b.dataset.to, from: nid, depth: depth + 1 });
        });
        ctl.querySelector('[data-act="pick"]').onclick = () => {
          const live = st.pending.filter(p => !st.asked.includes(p.to));
          if (!live.length) return finish();
          const fresh = live.filter(p => p.from === nid);
          const pool = fresh.length ? fresh : live;
          go(pool[Math.floor(Math.random() * pool.length)]);
        };
        if (!st.pending.filter(p => !st.asked.includes(p.to)).length) ctl.querySelector('[data-act="pick"]').textContent = 'Finish & see report';
        ctl.querySelector('[data-act="end"]').onclick = () => { if (!st.ratings[nid]) st.ratings[nid] = 'unrated'; mb.querySelectorAll('.hook').forEach(x => x.disabled = true); ctl.remove(); finish(); };
        mb.scrollIntoView({ behavior: 'smooth', block: 'start' });
      };
    }
    function finish() {
      const r = Object.values(st.ratings);
      const c = k => r.filter(x => x === k).length;
      P.mock[mid] = { n: st.asked.length, at: Date.now() }; store.save();
      const weak = st.asked.filter(id => st.ratings[id] === 'missed' || st.ratings[id] === 'partial');
      add(`<div class="mock-sum"><h3>Interview report</h3>
        <p>You answered <b>${st.asked.length}</b> questions and went <b>${st.max} levels deep</b>. ✅ ${c('nailed')} nailed · 🟡 ${c('partial')} partly · ❌ ${c('missed')} missed.</p>
        ${weak.length ? `<p><b>Practise these again:</b></p><ul>${weak.map(id => { const n = m.nodes[id]; return `<li>${md(n.q)}${n.lesson && A.lessons[n.lesson] ? ` · <a href="#/l/${n.lesson}">revise</a>` : ''}</li>`; }).join('')}</ul>` : '<p>No weak spots marked. Run it again and pick different highlighted points; the chain changes every time.</p>'}
        <div class="w-row"><button class="btn small" id="again">Run again</button><a class="btn small ghost" href="#/mock">All interviews</a></div></div>`).scrollIntoView({ behavior: 'smooth', block: 'center' });
      $('#again').onclick = () => mockRun(mid);
    }
    ask(m.start, '', 1);
  }

  /* ---------- commands ---------- */
  function commands() {
    document.title = 'Command library · CEH Atlas';
    const groups = A.commands.groups;
    let tab = groups[0].id, q = '';
    main.innerHTML = `<div class="fade"><div class="page-h"><span class="eyebrow">Cheat sheet</span><h1>Command library</h1><p>Every command from your Kali and Windows notes, cleaned up. Gold borders mark the ones you will use daily. Type to filter.</p></div>
      <input class="w-in" id="cmdq" placeholder="Filter: grep, ip, netstat, hash…" style="width:min(420px,100%)">
      <div class="cmd-tabs" id="cmdtabs"></div><div id="cmdbody"></div></div>`;
    const draw = () => {
      $('#cmdtabs').innerHTML = groups.map(g => `<button class="w-btn ${g.id === tab ? 'on' : ''}" data-t="${g.id}">${esc(g.title)}</button>`).join('');
      $('#cmdtabs').querySelectorAll('button').forEach(b => b.onclick = () => { tab = b.dataset.t; draw(); });
      const g = groups.find(x => x.id === tab);
      let html = g.intro ? `<p class="w-small">${md(g.intro)}</p>` : '';
      if (g.tasks) html += g.tasks.map(t => R.term({ title: t.title, host: 'kali@lab: ~', lines: t.lines })).join('');
      if (g.items) {
        const items = g.items.filter(([c, d]) => !q || (c + ' ' + d).toLowerCase().includes(q));
        html += `<div class="cmd-list">${items.map(([c, d, star]) => `<div class="cmd ${star ? 'star' : ''}"><code>${esc(c)}</code><span>${esc(d)}</span></div>`).join('') || '<p>No match.</p>'}</div>`;
      }
      $('#cmdbody').innerHTML = html; mountWidgets($('#cmdbody'));
    };
    $('#cmdq').oninput = e => { q = e.target.value.toLowerCase().trim(); draw(); };
    draw();
  }

  /* ---------- tracks ---------- */
  function tracks() {
    document.title = 'Tracks · CEH Atlas';
    main.innerHTML = `<div class="fade"><div class="page-h"><span class="eyebrow">Where this goes next</span><h1>Tracks</h1><p>Six routes are live: the CEH path, SOC L1 analyst, Junior VAPT, Cloud security, AI security and CTF practice. The ideas below are the next role-based routes; each can be dropped in without touching the others.</p></div>
      <div class="track-grid">${A.tracks.map(t => `<div class="track c-${t.color}"><span class="chip c">${esc(t.status)}</span><h3>${esc(t.title)}</h3><p>${md(t.blurb)}</p>${t.items ? `<ul>${t.items.map(i => `<li>${md(i)}</li>`).join('')}</ul>` : ''}${t.status === 'Live' && A.sections.some(s => s.track === t.id) ? `<a class="btn small" style="margin-top:10px" href="#/t/${t.id}">Open this route →</a>` : ''}</div>`).join('')}</div>
      <div class="blk widget" style="margin-top:28px"><div class="w-h"><b>Back up your progress</b></div><p class="w-small">Progress lives in this browser only. Download a backup before clearing your browser or switching laptops. It includes lessons, quizzes, interviews and your attack simulator record.</p>
      <div class="backup"><button class="btn small" id="bk">Download backup</button><label class="btn small ghost">Restore from file<input type="file" id="rs" accept=".json" hidden></label><button class="btn small ghost" id="rst">Reset all progress</button></div></div></div>`;
    $('#bk').onclick = () => { const a = document.createElement('a'), data = Object.assign({}, P, A.simProgress ? { sims: A.simProgress.all() } : {}); a.href = URL.createObjectURL(new Blob([JSON.stringify(data, null, 1)], { type: 'application/json' })); a.download = 'ceh-atlas-progress.json'; a.click(); };
    $('#rs').onchange = e => { const f = e.target.files[0]; if (!f) return; f.text().then(t => { try { const d = JSON.parse(t); if (!d.done) throw 0; const sims = d.sims; delete d.sims; Object.assign(P, d); store.save(); if (sims && typeof sims === 'object') { try { localStorage.setItem('ceh-atlas-sims', JSON.stringify(sims)); } catch (e) {} } ring(); toast('Progress restored'); } catch (x) { toast('That file is not a CEH Atlas backup'); } }); };
    $('#rst').onclick = () => { const b = $('#rst'); if (b.dataset.sure) { P.done = {}; P.quiz = {}; P.mock = {}; P.last = null; store.save(); try { localStorage.removeItem('ceh-atlas-sims'); } catch (e) {} ring(); toast('Progress reset'); b.textContent = 'Reset all progress'; delete b.dataset.sure; } else { b.dataset.sure = 1; b.textContent = 'Click again to confirm'; } };
  }

  /* ---------- glossary ---------- */
  function glossary(focus) {
    document.title = 'Glossary · CEH Atlas';
    const G = (A.glossary || []).slice().sort((a, b) => a[0].localeCompare(b[0], 'en', { sensitivity: 'base' }));
    main.innerHTML = `<div class="fade"><div class="page-h"><span class="eyebrow">Plain-English dictionary</span><h1>Glossary A-Z</h1><p>${G.length} terms from the lessons, interviews and job ads, each in one or two lines. Type to filter, or ask the chat assistant (bottom right).</p></div>
      <input class="w-in" id="gq" placeholder="Filter: phishing, SIEM, IDOR…" style="width:min(420px,100%)" aria-label="Filter glossary">
      <div class="g-az" id="gaz"></div><dl class="gloss" id="gl"></dl></div>`;
    const letter = g => /[a-z]/i.test(g[0][0]) ? g[0][0].toUpperCase() : '#';
    const draw = q => {
      const list = G.filter(g => !q || (g[0] + ' ' + g[1] + ' ' + (g[3] || '')).toLowerCase().includes(q));
      const Ls = [...new Set(list.map(letter))];
      $('#gaz').innerHTML = Ls.map(L => `<button class="w-btn" data-l="${L}">${L}</button>`).join('');
      $('#gaz').querySelectorAll('[data-l]').forEach(b => b.onclick = () => document.getElementById('gl-' + b.dataset.l)?.scrollIntoView({ behavior: 'smooth', block: 'start' }));
      let last = '';
      $('#gl').innerHTML = list.map(g => { const L = letter(g), h = L !== last ? `<h2 class="g-l" id="gl-${L}">${L}</h2>` : ''; last = L; return `${h}<div class="g-t" id="g-${slug(g[0])}"><dt>${esc(g[0])}</dt><dd>${md(g[1])}${g[2] && A.lessons[g[2]] ? ` <a href="#/l/${g[2]}">Lesson: ${esc(A.lessons[g[2]].title)} →</a>` : ''}</dd></div>`; }).join('') || '<p>No match.</p>';
    };
    $('#gq').oninput = e => draw(e.target.value.toLowerCase().trim());
    draw('');
    if (focus) { const el = document.getElementById('g-' + focus); if (el) { el.classList.add('hl'); setTimeout(() => el.scrollIntoView({ block: 'center' }), 60); } }
  }

  function notFound() { main.innerHTML = `<div class="page-h"><h1>Lost on the map</h1><p><a href="#/">Back to the map</a></p></div>`; }

  /* ---------- search ---------- */
  const pop = $('#searchPop'), inp = $('#searchInput'), res = $('#searchResults');
  let idx = null, sel = 0;
  function buildIdx() {
    idx = A.order.map(id => { const l = A.lessons[id]; return { href: '#/l/' + id, t: l.title, s: tObj(trackOf(id)).tab + ' · ' + secOf(l.section).title + (l.tag ? ' · ' + l.tag : ''), txt: (l.title + ' ' + (l.tag || '') + ' ' + JSON.stringify(l.blocks || [])).toLowerCase() }; })
      .concat(A.mocks.map(m => ({ href: '#/mock/' + m.id, t: m.title, s: 'Mock interview', txt: (m.title + ' ' + JSON.stringify(m.nodes)).toLowerCase() })))
      .concat((A.glossary || []).map(g => ({ href: '#/glossary/' + slug(g[0]), t: g[0], s: 'Glossary', txt: (g[0] + ' ' + g[1]).toLowerCase() })))
      .concat((A.tools || []).map(x => ({ href: '#/tools/' + x.id, t: x.name, s: 'Tool tutorial · ' + ((A.toolCats || []).find(c => c.id === x.cat) || {}).title, txt: (x.name + ' ' + (x.also || '') + ' ' + x.what + ' ' + JSON.stringify(x.cmds || [])).toLowerCase() })))
      .concat((A.owasp || []).flatMap(L => L.items.map(i => ({ href: '#/owasp/' + L.id, t: i[0] + ' ' + i[1], s: L.title, txt: (i.join(' ') + ' ' + L.title).toLowerCase() }))))
      .concat((A.attacks || []).map(x => ({ href: '#/attacks/' + x.id, t: x.title, s: 'Attack simulation · ' + x.variants.map(v => v.name).join(', '), txt: (x.title + ' ' + x.short + ' ' + x.summary + ' ' + x.intro + ' ' + x.variants.map(v => v.name + ' ' + v.blurb).join(' ') + ' attack simulator simulation animation').toLowerCase() })));
  }
  function openSearch() { pop.hidden = false; inp.value = ''; doSearch(); inp.focus(); }
  function closeSearch() { pop.hidden = true; }
  function doSearch() {
    if (!idx) buildIdx();
    const q = inp.value.toLowerCase().trim();
    const hits = (q ? idx.map(x => ({ x, sc: (x.t.toLowerCase().includes(q) ? 10 : 0) + (x.txt.split(q).length - 1) })).filter(h => h.sc > 0).sort((a, b) => b.sc - a.sc).map(h => h.x) : idx).slice(0, 12);
    sel = 0;
    res.innerHTML = hits.map((h, i) => `<li><a href="${h.href}" class="${i === 0 ? 'sel' : ''}">${esc(h.t)}<small>${esc(h.s)}</small></a></li>`).join('') || '<li style="padding:12px">No results</li>';
  }
  $('#searchBtn').onclick = openSearch;
  inp.oninput = doSearch;
  pop.onclick = e => { if (e.target === pop || e.target.closest('a')) closeSearch(); };
  document.addEventListener('keydown', e => {
    if (e.key === '/' && pop.hidden && !/INPUT|TEXTAREA/.test(document.activeElement.tagName)) { e.preventDefault(); openSearch(); }
    else if (e.key === 'Escape') closeSearch();
    else if (!pop.hidden && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) { const a = res.querySelectorAll('a'); if (!a.length) return; e.preventDefault(); a[sel]?.classList.remove('sel'); sel = (sel + (e.key === 'ArrowDown' ? 1 : -1) + a.length) % a.length; a[sel].classList.add('sel'); a[sel].scrollIntoView({ block: 'nearest' }); }
    else if (!pop.hidden && e.key === 'Enter') { const a = res.querySelectorAll('a')[sel]; if (a) { location.hash = a.getAttribute('href'); closeSearch(); } }
  });

  /* ---------- mobile menu ---------- */
  $('#menuBtn').onclick = () => document.body.classList.toggle('nav-open');
  $('#scrim').onclick = () => document.body.classList.remove('nav-open');

  /* ---------- router ---------- */
  function route() {
    document.body.classList.remove('nav-open');
    const h = location.hash.replace(/^#\/?/, '').split('/');
    const shell = $('.shell');
    const navKey = h[0] === 'l' ? (A.lessons[h[1]] && trackOf(h[1]) === 'ctf' ? 'ctf' : '') : h[0] === 't' ? (h[1] === 'ctf' ? 'ctf' : 'home') : h[0] === 'commands' ? 'tools' : (h[0] || 'home');
    page = h[0] === 't' ? 'home' : (h[0] || 'home');
    document.querySelectorAll('.topnav a').forEach(a => a.classList.toggle('on', a.dataset.nav === navKey));
    shell.classList.toggle('wide', h[0] !== 'l');
    if (h[0] === 'l') { lesson(h[1]); sidebar(h[1]); }
    else if (A.pages[h[0]]) { try { A.pages[h[0]](h.slice(1)); } catch (e) { console.error(e); notFound(); } sidebar(); }
    else if (h[0] === 'mock' && h[1]) { mockRun(h[1]); sidebar(); }
    else if (h[0] === 'mock') { mockHub(); sidebar(); }
    else if (h[0] === 'commands') { commands(); sidebar(); }
    else if (h[0] === 'tracks') { tracks(); sidebar(); }
    else if (h[0] === 'glossary') { glossary(h[1]); sidebar(); }
    else if (h[0] === 't' && h[1]) { setTrack(h[1]); home(); sidebar(); }
    else { home(); sidebar(); }
    window.scrollTo(0, 0); main.focus({ preventScroll: true });
  }
  /* shared helpers for pages.js / interview.js (they render through the same block renderers) */
  Object.assign(A.ui, { R, h3, mountWidgets, main, P, store, toast, sidebar, ring, tObj, secOf, notFound, route });
  window.addEventListener('hashchange', route);
  ring(); route();
})();
