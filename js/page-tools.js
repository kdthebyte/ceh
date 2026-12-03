/* Tools hub (#/tools) and one page per tool (#/tools/<id>).
   Data: js/content/tools.js (ATLAS.toolCats + ATLAS.tools). Rendered with the shared lesson
   block renderers (ATLAS.ui.R) so tool pages look like lessons. */
(() => {
  const A = window.ATLAS;
  const LANES = [
    { label: 'Attack path', sub: 'VAPT · red team', cats: ['recon', 'scan', 'vuln', 'web', 'exploit', 'pass', 'wifi', 'post'] },
    { label: 'Defence', sub: 'SOC · DFIR', cats: ['sniff', 'siem', 'dfir'] },
    { label: 'New ground', sub: 'Cloud · AI', cats: ['cloud', 'ai'] }
  ];
  const TASKS = [
    ['Find a company\'s subdomains and emails', ['subfinder', 'theharvester', 'dnswhois']],
    ['See which ports and services are open', ['nmap', 'netcat']],
    ['Find known vulnerabilities on servers', ['openvas', 'nessus', 'nuclei']],
    ['Test a web app or an API', ['burp', 'zap']],
    ['Find hidden pages on a website', ['ffuf', 'nikto']],
    ['Audit how strong passwords are', ['john', 'hashcat', 'hydra']],
    ['Read network traffic', ['wireshark', 'tcpdump', 'zeek']],
    ['Search logs and build alerts', ['wazuh', 'splunk', 'sentinel']],
    ['Check a suspicious file, hash or link', ['virustotal', 'yara', 'cyberchef']],
    ['Investigate a hacked computer', ['velociraptor', 'sysmon', 'volatility', 'autopsy']],
    ['Map Active Directory attack paths', ['bloodhound']],
    ['Audit a cloud account', ['prowler', 'scoutsuite']],
    ['Scan containers and Terraform before deploy', ['trivy', 'checkov']],
    ['Test my own chatbot or AI app', ['promptfoo', 'garak', 'pyrit']]
  ];
  const kindCls = k => /^defensive/i.test(k) ? 'def' : /^both/i.test(k) ? 'both' : 'off';
  const kindTxt = k => ({ def: 'Defensive', both: 'Red + blue', off: 'Offensive' })[kindCls(k)];
  const catOf = id => A.toolCats.find(c => c.id === id) || { id, title: id, icon: 'tool', color: 'cyan', how: [], roles: [] };
  const firstSentence = s => { const m = String(s).match(/^(.+?[.!?])(\s|$)/); return m ? m[1] : s; };

  function card(t) {
    const { esc } = A, c = catOf(t.cat), k = kindCls(t.kind);
    return `<a class="tcard c-${c.color}" href="#/tools/${t.id}" data-tool="${t.id}">
      <span class="tc-top"><span class="tc-ic">${A.icon(c.icon)}</span><b>${esc(t.name)}</b><span class="chip">${esc(t.level)}</span></span>
      <p>${esc(firstSentence(t.what))}</p>
      <span class="tc-foot"><span class="tc-kind k-${k}">${kindTxt(t.kind)}</span><span class="tc-lic">${esc(t.license)}</span></span></a>`;
  }

  function hub() {
    const { esc, md } = A, main = A.ui.main;
    document.title = 'Tool tutorials · CEH Atlas';
    const count = id => A.tools.filter(t => t.cat === id).length;
    const flow = LANES.map(L => `<div class="th-lane"><div class="th-lane-l"><b>${esc(L.label)}</b><small>${esc(L.sub)}</small></div>
      <ol class="th-chain">${L.cats.map(id => { const c = catOf(id); return `<li class="c-${c.color}"><a href="#cat-${id}" data-jump="${id}"><span class="hex">${A.icon(c.icon)}</span><b>${esc(c.title)}</b><small>${count(id)} tools</small></a></li>`; }).join('')}</ol></div>`).join('');
    main.innerHTML = `<div class="fade tools-hub">
      <div class="page-h"><span class="eyebrow">Tool tutorials</span><h1>Tools by stage</h1>
        <p>${A.tools.length} tools that SOC, VAPT, cloud and AI security jobs expect you to know, grouped by the stage of the work where you use them. Each tutorial explains what the tool does, how it works inside, where it fits in the job, how to practise it legally and what defenders see. Copy-paste commands live in the <a href="#/commands">command library</a>.</p></div>
      <div class="th-flow" aria-label="Stages of the work">${flow}</div>
      <div class="widget th-pick"><div class="w-h"><b>Which tool do I need?</b><span>chooser</span></div>
        <div class="w-row th-tasks">${TASKS.map(([t], i) => `<button class="w-btn" data-task="${i}">${esc(t)}</button>`).join('')}</div>
        <div class="th-answer" id="thAnswer"><p class="w-small">Pick a job above and the right tools appear here.</p></div></div>
      <div class="th-filter"><input class="w-in" id="thq" type="search" placeholder="Filter tools: proxy, logs, cloud, password…" aria-label="Filter tools">
        <div class="w-row" id="thkind">${[['all', 'All'], ['off', 'Offensive'], ['def', 'Defensive'], ['both', 'Red + blue'], ['Beginner', 'Beginner friendly']].map(([k, l], i) => `<button class="w-btn ${i ? '' : 'on'}" data-k="${k}">${l}</button>`).join('')}</div></div>
      <div id="thBody"></div>
      <div class="blk note warn" style="margin-top:26px">Offensive tools are legal only on systems you own or have <b>written permission</b> to test. Practise on your own lab VMs, TryHackMe, Hack The Box, PortSwigger Web Security Academy or OWASP Juice Shop. Scanning someone else's site "just to learn" can break the law (in India, the IT Act 2000, sections 43 and 66).</div></div>`;
    let q = '', kind = 'all';
    const draw = () => {
      const match = t => (kind === 'all' || (kind === 'Beginner' ? t.level === 'Beginner' : kindCls(t.kind) === kind)) &&
        (!q || (t.name + ' ' + (t.also || '') + ' ' + t.what + ' ' + t.use + ' ' + catOf(t.cat).title).toLowerCase().includes(q));
      const html = A.toolCats.map(c => {
        const ts = A.tools.filter(t => t.cat === c.id && match(t)); if (!ts.length) return '';
        return `<section class="th-cat c-${c.color}" id="cat-${c.id}">
          <header class="th-cat-h"><span class="hex big">${A.icon(c.icon)}</span><div><h2>${esc(c.title)}</h2><p>${md(c.blurb)}</p>
          <div class="th-roles">${(c.roles || []).map(r => `<span class="chip">${esc(r)}</span>`).join('')}</div></div></header>
          <ol class="th-how">${(c.how || []).map(([t, d]) => `<li><b>${esc(t)}</b><span>${esc(d)}</span></li>`).join('')}</ol>
          <div class="th-grid">${ts.map(card).join('')}</div></section>`;
      }).join('');
      A.ui.main.querySelector('#thBody').innerHTML = html || '<p class="w-small">No tool matches that filter.</p>';
    };
    main.querySelector('#thq').oninput = e => { q = e.target.value.toLowerCase().trim(); draw(); };
    main.querySelectorAll('#thkind [data-k]').forEach(b => b.onclick = () => { kind = b.dataset.k; main.querySelectorAll('#thkind .w-btn').forEach(x => x.classList.toggle('on', x === b)); draw(); });
    main.querySelectorAll('[data-task]').forEach(b => b.onclick = () => {
      main.querySelectorAll('[data-task]').forEach(x => x.classList.toggle('on', x === b));
      const ids = TASKS[+b.dataset.task][1].filter(id => A.tools.some(t => t.id === id));
      main.querySelector('#thAnswer').innerHTML = `<div class="th-grid">${ids.map(id => card(A.tools.find(t => t.id === id))).join('')}</div>`;
    });
    main.querySelectorAll('[data-jump]').forEach(a => a.onclick = e => {
      e.preventDefault();
      if (kind !== 'all' || q) { kind = 'all'; q = ''; main.querySelector('#thq').value = ''; main.querySelectorAll('#thkind .w-btn').forEach((x, i) => x.classList.toggle('on', !i)); draw(); }
      document.getElementById('cat-' + a.dataset.jump)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
    draw();
  }

  function page(id) {
    const { esc, md } = A, { R, main, mountWidgets, notFound } = A.ui;
    const t = A.tools.find(x => x.id === id); if (!t) return notFound();
    const c = catOf(t.cat), all = A.tools, i = all.indexOf(t), prev = all[i - 1], next = all[i + 1];
    document.title = t.name + ' · Tool tutorial · CEH Atlas';
    const lane = LANES.find(L => L.cats.includes(t.cat)) || LANES[0];
    const howItem = s => { const m = String(s).match(/^([^:]{3,42}):\s(.+)$/); return m ? `<b>${esc(m[1])}</b><span>${md(m[2].charAt(0).toUpperCase() + m[2].slice(1))}</span>` : `<span>${md(s)}</span>`; };
    const lessons = (t.lessons || []).filter(l => A.lessons[l]);
    const same = all.filter(x => x.cat === t.cat && x.id !== t.id);
    main.innerHTML = `<article class="lesson fade c-${c.color} toolpage">
      <div class="crumbs"><a href="#/tools">Tools</a> / <a href="#/tools" data-cat="${c.id}">${esc(c.title)}</a> / <span>${esc(t.name)}</span></div>
      <header class="l-head"><span class="l-ic">${A.icon(c.icon)}</span><h1>${esc(t.name)}</h1>
        <div class="meta"><span class="chip c">${esc(t.level)}</span><span class="chip tc-kind k-${kindCls(t.kind)}">${kindCls(t.kind) === 'off' ? 'Offensive · authorised use only' : kindTxt(t.kind)}</span><span class="chip">${esc(t.license)}</span>${t.also ? `<span class="chip">also: ${esc(t.also)}</span>` : ''}</div></header>
      ${R.lead({ label: 'Think of it like this', text: t.analogy })}
      <div class="blk"><h3>What it is</h3><p>${md(t.what)}</p></div>
      <div class="blk"><h3>How it works inside <span class="k">step by step</span></h3><ol class="tp-flow">${t.how.map(s => `<li>${howItem(s)}</li>`).join('')}</ol></div>
      <div class="blk"><h3>Where it fits in the job</h3>
        <div class="tp-lane">${lane.cats.map(cid => { const x = catOf(cid); return `<a class="c-${x.color} ${cid === t.cat ? 'on' : ''}" href="#/tools" data-cat="${cid}"><span class="hex">${A.icon(x.icon)}</span><small>${esc(x.title)}</small></a>`; }).join('<i></i>')}</div>
        <p>${md(t.use)}</p><div class="th-roles">${(c.roles || []).map(r => `<span class="chip">${esc(r)}</span>`).join('')}</div></div>
      ${t.try ? R.term({ title: 'Try it (safe, defensive examples)', k: 'hands-on', host: t.try.host, lines: t.try.lines }) : ''}
      ${R.list({ title: 'Practise it legally', items: t.learn })}
      ${R.defend({ title: kindCls(t.kind) === 'def' ? 'Good to know' : 'What defenders see, and how they stop it', items: t.see })}
      ${t.iq && t.iq.length ? `<div class="blk"><h3>Interview questions <span class="k">tap to reveal</span></h3><div class="iq-list">${t.iq.map(([q, a]) => `<details class="iq"><summary>${md(q)}</summary><p>${md(a)}</p></details>`).join('')}</div></div>` : ''}
      <div class="blk tp-links">${lessons.length ? `<h3>Learn the background</h3><div class="tp-lessons">${lessons.map(l => `<a href="#/l/${l}"><small>${esc(A.lessons[l].tag || 'lesson')}</small>${esc(A.lessons[l].title)} →</a>`).join('')}</div>` : ''}
        ${t.doc ? `<p style="margin-top:14px"><a class="btn small ghost" href="${esc(t.doc)}" target="_blank" rel="noopener">${A.icon('ext')} Official documentation</a></p>` : ''}</div>
      ${same.length ? `<div class="blk"><h3>Other ${esc(c.title.toLowerCase())} tools</h3><div class="th-grid">${same.map(card).join('')}</div></div>` : ''}
      <nav class="pager">${prev ? `<a href="#/tools/${prev.id}"><small>← previous tool</small>${esc(prev.name)}</a>` : ''}${next ? `<a class="nx" href="#/tools/${next.id}"><small>next tool →</small>${esc(next.name)}</a>` : ''}</nav>
    </article>`;
    main.querySelectorAll('[data-cat]').forEach(a => a.onclick = e => { e.preventDefault(); const cid = a.dataset.cat; location.hash = '#/tools'; setTimeout(() => document.getElementById('cat-' + cid)?.scrollIntoView({ block: 'start' }), 80); });
    mountWidgets(main);
  }

  A.pages.tools = args => (args[0] ? page(decodeURIComponent(args[0])) : hub());
})();
