/* Atlas Guide: the chat assistant behind the "Ask" button (bottom right).

   Guide mode (default) is free and works offline. It answers from this site's own content: lessons, quizzes,
   glossary, the port list, Windows event IDs, the command library and the mock-interview answers. It uses a few
   question patterns ("port 3389", "event 4625", "what is X", "X vs Y") plus a small BM25 search engine.

   AI tutor mode is optional. It sends the question, with the best-matching lesson excerpts, to Claude using the
   visitor's OWN Anthropic API key, straight from their browser. The site never contains a key. The official
   Anthropic TypeScript SDK is bundled in js/vendor/anthropic-sdk.js and only downloaded when AI mode is used. */
(() => {
  const A = window.ATLAS;
  if (!A || document.getElementById('cb')) return;

  /* ---------- small helpers ---------- */
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const slug = s => String(s).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  const unlink = s => String(s).replace(/\[\[([^|\]]+)\|[^\]]+\]\]/g, '$1');
  const inline = s => esc(unlink(s)).replace(/`([^`]+)`/g, '<code>$1</code>').replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>');
  const local = {
    get(k, d) { try { const v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} },
    del(k) { try { localStorage.removeItem(k); } catch (e) {} }
  };
  const sess = {
    get(k) { try { return sessionStorage.getItem(k) || ''; } catch (e) { return ''; } },
    set(k, v) { try { sessionStorage.setItem(k, v); } catch (e) {} },
    del(k) { try { sessionStorage.removeItem(k); } catch (e) {} }
  };
  const lessonTitle = id => (A.lessons[id] || {}).title || id;

  /* ---------- text processing ---------- */
  const STOP = new Set(('a an the is are was were be been being am of to in on at for and or nor with without what whats which who whom how why when where ' +
    'does do did doing can could should would will shall may might must i me my we our you your it its this that these those there their them they ' +
    'he she his her please tell explain explained about define definition meaning mean means between difference differences vs versus give show ' +
    'from by as into than then so if also any some much many more most very just only use used using want know need like thing things ' +
    'work works working kind sort type example examples simple simply words').split(' '));
  const stem = w => {
    if (w.length <= 3 || /\d/.test(w)) return w;
    if (w.endsWith('ies') && w.length > 4) return w.slice(0, -3) + 'y';
    if (w.endsWith('sses')) return w.slice(0, -2);
    if (w.endsWith('ing') && w.length > 5) return w.slice(0, -3);
    if (w.endsWith('ed') && w.length > 4) return w.slice(0, -2);
    if (w.endsWith('s') && !/(ss|us|is)$/.test(w)) return w.slice(0, -1);
    return w;
  };
  const words = s => unlink(s).toLowerCase().replace(/[^a-z0-9.#+]+/g, ' ').split(' ').map(t => t.replace(/^\.+|\.+$/g, '')).filter(Boolean);
  const toks = s => words(s).filter(t => !STOP.has(t)).map(stem);
  const nk = s => String(s).toLowerCase().replace(/[^a-z0-9.#+&]+/g, ' ').replace(/\s+/g, ' ').trim();

  /* Flatten a lesson block into plain text: one line per row/item. */
  const SKIP_KEYS = ['type', 'name', 'color', 'warn', 'icon', 'host', 'k'];
  const flat = v => {
    if (v === null || v === undefined || typeof v === 'boolean') return '';
    if (typeof v === 'number') return String(v);
    if (typeof v === 'string') return v;
    if (Array.isArray(v)) return v.every(x => typeof x !== 'object' || x === null) ? v.filter(x => typeof x === 'string' && x.trim()).join(' · ') : v.map(flat).filter(Boolean).join('\n');
    return Object.entries(v).filter(([k]) => !SKIP_KEYS.includes(k)).map(([, x]) => flat(x)).filter(Boolean).join('\n');
  };

  /* ---------- the search index (built on first use) ---------- */
  let D = null;
  function build() {
    const docs = [];
    const add = (kind, title, text, href, extra) => docs.push(Object.assign({ kind, title: String(title), text: String(text || ''), href }, extra || {}));
    (A.glossary || []).forEach(g => add('g', g[0], g[1] + (g[3] ? '\n' + g[3] : ''), '#/glossary/' + slug(g[0]), { g }));
    A.sections.forEach(sec => sec.lessons.forEach(l => {
      add('lt', l.title, [l.tag, sec.title, sec.blurb].filter(Boolean).join(' · '), '#/l/' + l.id, { lid: l.id });
      (l.blocks || []).forEach(b => {
        if (b.type === 'widget') return;
        if (b.type === 'term') (b.lines || []).forEach(x => add('c', x[0], [x[2], x[1]].filter(Boolean).join(' · '), '#/l/' + l.id, { lid: l.id, from: l.title }));
        const t = flat(b);
        if (t.trim()) add('l', b.title || l.title, t, '#/l/' + l.id, { lid: l.id, b });
      });
      (l.quiz || []).forEach(q => add('q', q.q, (q.o[q.a] || '') + '. ' + (q.why || ''), '#/l/' + l.id, { lid: l.id }));
    }));
    (A.mocks || []).forEach(m => Object.values(m.nodes || {}).forEach(n => add('m', n.q, n.a, '#/mock/' + m.id, { mock: m })));
    (A.ports || []).forEach(p => add('p', `Port ${p[0]} ${p[2]}`, `${p[1]} ${p[3]}. ${p[4]}. ${p[5]}. ${p[6]}`, '#/l/net-ports', { p }));
    (A.eventIds || []).forEach(e => add('e', `Event ID ${e[0]} ${e[2]}`, `${e[1]} log. ${e[3]} ${e[4]} ${e[5]}`, '#/l/soc-winlogs', { e }));
    ((A.commands && A.commands.groups) || []).forEach(g => {
      (g.items || []).forEach(c => add('c', c[0], c[1], '#/commands', { from: g.title }));
      (g.tasks || []).forEach(t => (t.lines || []).forEach(x => add('c', x[0], [x[2], x[1]].filter(Boolean).join(' · '), '#/commands', { from: g.title })));
    });
    docs.forEach(d => {
      const tf = new Map(), tt = toks(d.title), bt = toks(d.text);
      tt.forEach(t => tf.set(t, (tf.get(t) || 0) + 3));
      bt.forEach(t => tf.set(t, (tf.get(t) || 0) + 1));
      d.tf = tf; d.len = tt.length * 3 + bt.length;
    });
    const df = new Map();
    docs.forEach(d => d.tf.forEach((_, t) => df.set(t, (df.get(t) || 0) + 1)));
    D = { docs, df, N: docs.length, avg: docs.reduce((a, d) => a + d.len, 0) / docs.length };
  }
  const KIND_W = { g: 1.3, lt: 1.15, l: 1, q: 0.8, m: 0.85, p: 1, e: 1, c: 0.75 };
  function search(q, keep) {
    if (!D) build();
    const qt = [...new Set(toks(q))];
    if (!qt.length) return [];
    const out = [];
    for (const d of D.docs) {
      if (keep && !keep(d)) continue;
      let s = 0, hit = 0;
      for (const t of qt) {
        const f = d.tf.get(t);
        if (!f) continue;
        hit++;
        const n = D.df.get(t), idf = Math.log(1 + (D.N - n + 0.5) / (n + 0.5));
        s += idf * f * 2.2 / (f + 1.2 * (0.25 + 0.75 * d.len / D.avg));
      }
      if (s > 0) out.push({ d, s: s * (KIND_W[d.kind] || 1) * (0.4 + 0.6 * hit / qt.length), hit });
    }
    return out.sort((a, b) => b.s - a.s);
  }
  /* The 1-3 lines of a chunk that best match the question. */
  function bestLines(text, q, n) {
    const qt = new Set(toks(q));
    const parts = unlink(text).replace(/([.!?])\s+(?=[A-Z0-9"(*`])/g, '$1\n').split('\n').map(s => s.trim()).filter(s => s.length > 10);
    const sc = parts.map((s, i) => ({ s, i, v: toks(s).filter(t => qt.has(t)).length }));
    const top = sc.filter(x => x.v > 0).sort((a, b) => b.v - a.v || a.i - b.i).slice(0, n || 2).sort((a, b) => a.i - b.i);
    return (top.length ? top : sc.slice(0, 1)).map(x => x.s.length > 420 ? x.s.slice(0, 400) + '…' : x.s);
  }
  const labelOf = d => d.kind === 'g' ? 'Glossary: ' + d.g[0]
    : d.kind === 'm' ? 'Mock interview: ' + d.mock.title
    : d.kind === 'p' ? lessonTitle('net-ports')
    : d.kind === 'e' ? lessonTitle('soc-winlogs')
    : d.kind === 'c' ? (d.lid ? lessonTitle(d.lid) : 'Command library')
    : lessonTitle(d.lid);

  /* ---------- glossary lookup ---------- */
  let GK = null;
  const GMAIN = new Set();
  function gkeys() {
    if (GK) return GK;
    GK = new Map();
    const put = (k, g, main) => { k = nk(k); if (k.length > 1 && !GK.has(k)) { GK.set(k, g); if (main) GMAIN.add(k); } };
    const G = A.glossary || [];
    G.forEach(g => put(g[0], g, true));
    G.forEach(g => {
      const base = g[0].replace(/\(.*?\)/g, ' ');
      put(base, g, true);
      const par = (g[0].match(/\((.*?)\)/) || [])[1];
      if (par && !/[…/]/.test(par) && !['network', 'malware', 'detection'].includes(par.toLowerCase())) put(par, g, true);
      base.split(/\s*\/\s*|,\s*|\s+and\s+/).forEach(p => put(p, g, true));
    });
    G.forEach(g => (g[3] || '').split(',').forEach(p => put(p, g, false)));
    return GK;
  }
  const COMMON = new Set('red blue black grey gray white fix proof root risk threat port ports protocols packets frame segment gateway routing tunnel hunting metrics contain escalate handover triage severity priority behaviour mitigation retest signing enum bot zombie beacon callback recon authorization authorisation decode bind spraying hypothesis'.split(' '));
  function gfind(x) {
    const k = nk(x).replace(/^(an?|the)\s+/, '').replace(/\s+(attack|attacks|vulnerability|in cyber ?security|in security|in networking|mean|means)$/, '');
    if (!k) return null;
    const M = gkeys();
    if (M.has(k)) return M.get(k);
    if (k.endsWith('s') && M.has(k.slice(0, -1))) return M.get(k.slice(0, -1));
    let best = null, bl = 0;
    for (const [key, g] of M) {
      if (key.length < 3 || key.length <= bl) continue;
      if ((' ' + k + ' ').includes(' ' + key + ' ')) { best = g; bl = key.length; }
    }
    return best && bl / k.length >= 0.4 ? best : null;
  }

  /* ---------- answer cards ---------- */
  const card = (title, body, note) => `<div class="cb-card"><b>${title}</b>${note ? ` <small>${note}</small>` : ''}${body}</div>`;
  const glossCard = g => card(esc(g[0]), `<p>${inline(g[1])}</p>`, 'glossary');
  const portCard = p => card(`Port ${p[0]}/${esc(p[1])}: ${esc(p[2])}`, `<p>${inline(p[3])}. ${inline(p[4])}.</p>${p[5] || p[6] ? `<p>${p[5] ? `<b>Risk:</b> ${inline(p[5])}` : ''}${p[5] && p[6] ? '<br>' : ''}${p[6] ? `<b>Safer choice:</b> ${inline(p[6])}` : ''}</p>` : ''}`);
  const evCard = e => card(`Event ID ${e[0]}: ${esc(e[2])}`, `<p>${inline(e[3])}</p><p><b>What to check:</b> ${inline(e[4])}</p>${e[5] ? `<p><b>MITRE ATT&amp;CK:</b> ${esc(e[5])}</p>` : ''}`, esc(e[1]) + ' log');
  const vsCard = b => `<div class="cb-vs">${['a', 'b'].map(k => `<div><b>${inline(b[k].h)}</b><ul>${(b[k].items || []).map(i => `<li>${inline(i)}</li>`).join('')}</ul></div>`).join('')}</div>`;
  const R = (html, open, related) => ({ html, open, related: related || [] });
  const go = (href, label) => ({ href, label });

  /* ---------- intents ---------- */
  const SIM_WORDS = [['ddos', /\b(d?dos|denial of service|flood\w*|syn|amplification|botnet)\b/], ['iot', /\b(iot|camera|cctv|dvr|mirai|smart (home|device))\b/], ['phishing', /\b(phish\w*|bec|fake (email|invoice)|mfa fatigue)\b/],
    ['injection', /\b(inject\w*|sqli|sql|xss|cross.site)\b/], ['access', /\b(idor|bola|broken access|access control|mass assignment|admin page)\b/], ['privesc', /\b(privilege|escalat\w*|privesc|root|lsass|pass.the.hash|mimikatz)\b/],
    ['ransomware', /\bransom\w*\b/], ['cloud', /\b(cloud|aws|ssrf|s3|metadata|imds|leaked keys?|cryptojack\w*)\b/], ['mobile', /\b(mobile|android|apk|otp|sms|challan|banking trojan)\b/],
    ['mitm', /\b(mitm|man.in.the.middle|arp|evil twin|wi-?fi|hotspot|sniff\w*)\b/], ['password', /\b(password|brute.?force|spray\w*|stuffing)\b/]];
  function simAnswer(n) {
    const list = A.attacks || []; if (!list.length) return null;
    const hits = SIM_WORDS.filter(([, re]) => re.test(n)).map(([id]) => list.find(s => s.id === id)).filter(Boolean);
    if (hits.length) return R(`<p>Yes, you can watch it happen. The <b>Attack simulator</b> plays ${hits.length > 1 ? 'these attacks' : 'it'} step by step on a small made-up company network: what the attacker sends, what breaks and what shows up in the logs. Then switch on defences and run it again.</p><ul>${hits.map(s => `<li><a href="#/attacks/${s.id}"><b>${esc(s.title)}</b></a>: ${esc(s.summary)}</li>`).join('')}</ul>`, '#/attacks/' + hits[0].id, [go('#/attacks', 'All attack simulations')]);
    if (/\b(attacks?|hack\w*|simulat\w*|stimulat\w*)\b/.test(n)) return R(`<p>The <b>Attack simulator</b> has ${list.length} animated attacks (${list.reduce((a, s) => a + s.variants.length, 0)} versions) on IoT devices, PCs, servers, web apps, cloud, phones, Wi-Fi and people. Press Play, watch each step, then switch on defences to see which ones stop it.</p><ul>${list.map(s => `<li><a href="#/attacks/${s.id}">${esc(s.short)}</a></li>`).join('')}</ul>`, '#/attacks');
    return null;
  }
  function routesAnswer() {
    const live = A.tracks.filter(t => A.sections.some(s => s.track === t.id));
    return R(`<p>Pick the route that matches the job you want. Every route starts at zero and every lesson has visuals, examples and a quiz.</p><ul>${live.map(t => `<li><a href="#/t/${t.id}"><b>${esc(t.tab || t.title)}</b></a>: ${inline(t.blurb || '')}${t.start ? ` <a href="#/l/${t.start}">Start →</a>` : ''}</li>`).join('')}</ul><p>New to IT? Do <a href="#/l/network">How networks talk</a>, <a href="#/l/osi">OSI &amp; TCP/IP models</a> and <a href="#/l/net-ports">Key protocols &amp; port numbers</a> first. They are the base of all three routes.</p>`, null, [go('#/l/welcome', 'Welcome & how CEH works'), go('#/l/lab', 'Build your safe hacking lab'), go('#/tracks', 'All routes & future tracks')]);
  }
  function trackAnswer(id) {
    const t = A.tracks.find(x => x.id === id);
    if (!t) return routesAnswer();
    const secs = A.sections.filter(s => s.track === id);
    return R(`<p><b>${esc(t.title)}.</b> ${inline(t.blurb || '')}</p>${(t.prereq || []).length ? `<p>Do these first: ${t.prereq.map(p => `<a href="#/l/${p}">${esc(lessonTitle(p))}</a>`).join(', ')}.</p>` : ''}<ol>${secs.map(s => `<li><b>${esc(s.title)}</b>: ${s.lessons.map(l => `<a href="#/l/${l.id}">${esc(l.title)}</a>`).join(', ')}</li>`).join('')}</ol>`,
      t.start ? '#/l/' + t.start : '#/t/' + id, [go('#/t/' + id, 'Open the ' + (t.tab || t.title) + ' map'), go('#/l/k-roles', 'SOC L1 vs junior VAPT: the real job'), go('#/mock', 'Mock interviews')]);
  }
  function progressAnswer() {
    const P = local.get('ceh-atlas-v1', {}) || {};
    const done = P.done || {};
    const rows = A.tracks.filter(t => A.sections.some(s => s.track === t.id)).map(t => {
      const ids = A.order.filter(id => { const l = A.lessons[id], s = A.sections.find(x => x.id === l.section); return s && s.track === t.id; });
      const n = ids.filter(id => done[id]).length, next = ids.find(id => !done[id]);
      return `<li><b>${esc(t.tab || t.title)}</b>: ${n}/${ids.length} lessons done${next ? `. Next: <a href="#/l/${next}">${esc(lessonTitle(next))}</a>` : '. Route complete! 🎉'}</li>`;
    });
    return R(`<p>Your progress in this browser:</p><ul>${rows.join('')}</ul><p class="cb-fine">Progress is saved in this browser only. Use <a href="#/tracks">Tracks &amp; backup</a> to export it.</p>`);
  }
  function portAnswer(num) {
    const hits = (A.ports || []).filter(p => +p[0] === num);
    if (hits.length) return R(hits.map(portCard).join(''), '#/l/net-ports', [go('#/l/net-ports', 'Port lookup & quiz'), go('#/l/net-sec', 'Firewalls, ACLs & VPNs')]);
    if (num > 65535) return R(`<p>Port numbers stop at <b>65535</b> (they are 16-bit numbers), so ${num} cannot be a port.</p>`, '#/l/net-ports');
    const band = num <= 1023 ? 'a <b>well-known</b> port (0-1023, reserved for standard services)' : num <= 49151 ? 'a <b>registered</b> port (1024-49151, used by specific apps)' : 'a <b>dynamic / ephemeral</b> port (49152-65535, picked at random for the client side of a connection)';
    return R(`<p>Port ${num} is not in my list of key ports. It is ${band}.</p><p>To see what really runs there in your lab: <code>nmap -sV -p ${num} &lt;target&gt;</code>. For the official list, search the IANA port registry.</p>`, '#/l/net-ports', [go('#/l/v-scan', 'Scanning with Nmap, Nessus and OpenVAS')]);
  }
  function serviceToPort(q) {
    const want = toks(q.replace(/\bports?\b|\bnumbers?\b|\bdefault\b/gi, ' '));
    if (!want.length) return null;
    const hits = (A.ports || []).filter(p => { const name = toks(p[2] + ' ' + p[3]); return want.every(w => name.includes(w)); });
    return hits.length && hits.length <= 4 ? R(hits.map(portCard).join(''), '#/l/net-ports', [go('#/l/net-ports', 'Key protocols & port numbers')]) : null;
  }
  function eventAnswer(num) {
    const e = (A.eventIds || []).find(x => +x[0] === num);
    if (e) return R(evCard(e), '#/l/soc-winlogs', [go('#/l/soc-winlogs', 'Event ID decoder'), go('#/l/soc-siem', 'SIEM queries for these events')]);
    return R(`<p>Event ID ${num} is not in my list of the ${(A.eventIds || []).length} event IDs every analyst should know. Look it up in Microsoft's documentation or the Ultimate Windows Security event encyclopedia, and note which log (Security, System, PowerShell) it came from.</p>`, '#/l/soc-winlogs');
  }
  function logonAnswer(num) {
    const L = (A.logonTypes || []).find(x => +x[0] === num);
    if (!L) return R(`<p>Logon types run 2-11 (2 interactive, 3 network, 10 RDP…). ${num} is not a standard one.</p>`, '#/l/soc-winlogs');
    return R(card(`Logon type ${L[0]}: ${esc(L[1])}`, `<p>${inline(L[2])}</p>`, 'in events 4624 / 4625'), '#/l/soc-winlogs', [go('#/l/soc-winlogs', 'Windows event IDs every analyst knows')]);
  }
  function vsAnswer(x, y, q) {
    const kx = nk(x), ky = nk(y);
    const gx = gfind(x), gy = gfind(y);
    const keysOf = k => [k, k.replace(/s$/, ''), k.endsWith('s') ? k : k + 's'].filter(s => s.length > 1);
    const ax = keysOf(kx), ay = keysOf(ky);
    const has = (t, ks) => ks.some(k => (' ' + t + ' ').includes(' ' + k + ' '));
    for (const l of Object.values(A.lessons)) for (const b of l.blocks || []) {
      if (b.type !== 'vs' || !b.title) continue;
      const t = nk(b.title + ' ' + b.a.h + ' ' + b.b.h);
      if (has(t, ax) && has(t, ay)) return R(`<p class="cb-src">From: ${esc(l.title)}</p><p><b>${inline(b.title)}</b></p>${vsCard(b)}`, '#/l/' + l.id);
    }
    if (gx && gx === gy) return R(glossCard(gx), gx[2] ? '#/l/' + gx[2] : null);
    if (gx && gy) return R(glossCard(gx) + glossCard(gy), gx[2] ? '#/l/' + gx[2] : null, gy[2] && gy[2] !== gx[2] ? [go('#/l/' + gy[2], lessonTitle(gy[2]))] : []);
    return general(q);
  }
  const CSYN = [[/\bopen ports?\b|\blistening\b|\bconnections?\b/, 'netstat ss connection listen'], [/\bip address\b|\bmy ip\b/, 'ipconfig ifconfig ip addr'],
    [/\bprocess(es)?\b|\brunning programs?\b/, 'tasklist ps process'], [/\bwho ?am ?i\b|\bcurrent user\b|\bmy user\b/, 'whoami id'], [/\bdns\b|\blookup\b/, 'nslookup dig'],
    [/\b(find|search|locate) (a )?files?\b/, 'find locate'], [/\bdisk\b|\bspace\b/, 'df du'], [/\bpermissions?\b/, 'chmod chown'], [/\bdownload\b/, 'wget curl'],
    [/\bfirewall\b/, 'ufw iptables netsh'], [/\bservices?\b/, 'systemctl sc service'], [/\bkill\b|\bstop a process\b/, 'kill taskkill'], [/\bhash\b|\bchecksum\b/, 'sha256sum md5sum certutil get-filehash']];
  function commandAnswer(q) {
    const n = q.toLowerCase();
    const os = /\b(windows|powershell|cmd)\b/.test(n) ? 'win' : /\b(linux|kali|ubuntu|bash|terminal)\b/.test(n) ? 'nix' : '';
    const qx = q + ' ' + CSYN.filter(([re]) => re.test(n)).map(x => x[1]).join(' ');
    const isWin = d => /Windows/.test(d.from || '') || d.lid === 'windows';
    const r = search(qx.replace(/\b(windows|linux|kali|ubuntu|command|commands|cmd)\b/gi, ' '), d => d.kind === 'c' && (!os || (os === 'win' ? isWin(d) : !isWin(d))));
    if (!r.length || r[0].s < 1) return general(q);
    const seen = new Set(), list = [];
    for (const x of r) { const k = x.d.title.trim(); if (seen.has(k)) continue; seen.add(k); list.push(x.d); if (list.length >= 6) break; }
    return R(`<p>Commands that match:</p><ul class="cb-cmds">${list.map(d => `<li><code>${esc(d.title)}</code><span>${inline(d.text)}${d.from ? ` <small>(${esc(d.from)})</small>` : ''}</span></li>`).join('')}</ul><p class="cb-fine">Practise them only in your own lab.</p>`, list[0].href !== '#/commands' ? list[0].href : null, [go('#/commands', 'Full command library')]);
  }
  /* The most specific glossary term mentioned in the question (rarest words win). */
  function gfocus(q) {
    if (!D) build();
    const k = ' ' + nk(q) + ' ';
    let best = null, bs = 0;
    for (const [key, g] of gkeys()) {
      if (key.length < 3 || !k.includes(' ' + key + ' ') || COMMON.has(key) || (!GMAIN.has(key) && key.length < 4)) continue;
      const sc = toks(key).reduce((a, t) => a + Math.log(1 + D.N / ((D.df.get(t) || 0) + 1)), 0);
      if (sc > bs) { bs = sc; best = g; }
    }
    return best;
  }
  function general(q) {
    const r = search(q);
    const focus = gfocus(q);
    if (focus) {
      const extra = toks(q).filter(t => !toks(focus[0] + ' ' + (focus[3] || '')).includes(t));
      let html = glossCard(focus), open = focus[2] ? '#/l/' + focus[2] : '#/glossary/' + slug(focus[0]);
      if (extra.length) {
        /* Prefer the term's own lesson unless another lesson clearly fits the question better. */
        let ch = r.slice(0, 10).find(x => x.d.kind === 'l' && x.hit >= 2);
        const own = focus[2] && search(q, d => d.kind === 'l' && d.lid === focus[2])[0];
        if (own && (!ch || own.s >= ch.s * 0.6)) ch = own;
        if (ch) { html += `<p class="cb-src">From: ${esc(lessonTitle(ch.d.lid))}</p><p>${bestLines(ch.d.text, q, 2).map(inline).join('<br>')}</p>`; open = ch.d.href; }
      }
      const rel = [go('#/glossary/' + slug(focus[0]), 'See it in the glossary')];
      for (const x of r.slice(0, 25)) { if (rel.length >= 3) break; if (x.d.href === open || rel.some(y => y.href === x.d.href) || x.d.kind === 'g') continue; rel.push(go(x.d.href, labelOf(x.d))); }
      return R(html, open, rel);
    }
    if (!r.length || r[0].s < 1.4) return notFound();
    const top = r[0].d;
    let html;
    if (top.kind === 'g') html = glossCard(top.g);
    else if (top.kind === 'p') html = portCard(top.p);
    else if (top.kind === 'e') html = evCard(top.e);
    else if (top.kind === 'c') return commandAnswer(q);
    else if (top.kind === 'm') html = `<p class="cb-src">From the mock interview: ${esc(top.mock.title)}</p><p><b>Q: ${inline(top.title)}</b></p><p>${bestLines(top.text, q, 3).map(inline).join(' ')}</p>`;
    else if (top.kind === 'q') html = `<p class="cb-src">From the quiz in: ${esc(lessonTitle(top.lid))}</p><p><b>${inline(top.title)}</b></p><p>${inline(top.text)}</p>`;
    else if (top.kind === 'lt') html = `<p class="cb-src">Lesson</p><p><b>${esc(top.title)}</b>: ${inline(top.text)}</p>`;
    else html = `<p class="cb-src">From: ${esc(lessonTitle(top.lid))}${top.title !== lessonTitle(top.lid) ? ' · ' + inline(top.title) : ''}</p><p>${bestLines(top.text, q, 3).map(inline).join('<br>')}</p>`;
    const seen = new Set([top.href]), rel = [];
    for (const x of r.slice(1, 25)) {
      if (rel.length >= 3) break;
      if (seen.has(x.d.href) || x.s < r[0].s * 0.35) continue;
      seen.add(x.d.href); rel.push(go(x.d.href, labelOf(x.d)));
    }
    if (top.kind === 'g' && top.g[2]) { rel.unshift(go(top.href, 'See it in the glossary')); return R(html, '#/l/' + top.g[2], rel.slice(0, 3)); }
    return R(html, top.href, rel);
  }
  function notFound() {
    return R(`<p>I could not find that in the lessons. Try other words, for example <i>what is XSS</i>, <i>port 445</i>, <i>event 4688</i> or <i>SIEM vs EDR</i>. You can also browse the <a href="#/glossary">Glossary</a> or press <kbd>/</kbd> to search.</p>${aiKey() ? '' : '<p class="cb-fine">For open questions, switch on <b>AI tutor</b> (top of this panel) with your own key: Google Gemini has a free tier.</p>'}`);
  }

  const RX = {
    hi: /^(hi+|hello|hey|hai|namaste|vanakkam|good (morning|afternoon|evening))\b[!. ]*$/,
    thanks: /^(thanks|thank you|thx|ty|ok|okay|cool|nice|great|super|awesome)\b[!. ]*$/,
    help: /^(help|\?|menu|what can you do|how (do|does) (this|you) work|who are you)\b/,
    abuse: /\b(hack|hacking|crack|break into|get into|spy on|access)\b.{0,30}\b(my (ex|friend|girlfriend|boyfriend|wife|husband|neighbou?r|boss|teacher|classmate)('?s)?|someone'?s|somebody'?s|another person'?s|other people'?s)\b.{0,30}\b(account|phone|mobile|instagram|facebook|whatsapp|gmail|email|wifi|wi-fi|password|laptop|pc|computer|messages|chats?)\b|\b(hack|crack)\b.{0,25}\b(instagram|facebook|whatsapp|gmail|snapchat) (account|password|id)\b|\bwifi password of\b/,
    learner: /\b(attackers?|hackers?|criminals?|scammers?|they|protect|prevent|defend|detect|stop|avoid|secure)\b/,
    start: /\b(where|how)\b.{0,30}\b(start|begin)\b|\bnew here\b|\broad ?map\b|\bstudy plan\b|\bwhat should i (learn|study)\b|\bbeginners?\b|^start$/,
    soc: /\b(soc|blue team|security analyst|soc analyst|l1 analyst)\b.{0,40}\b(route|track|path|job|role|career|become|prepare|start|learn)\b|\b(become|job as|prepare for)\b.{0,20}\b(soc|analyst|blue team)\b/,
    vapt: /\b(vapt|pentest(er|ing)?|penetration test(er|ing)?|red team)\b.{0,40}\b(route|track|path|job|role|career|become|prepare|start|learn)\b|\b(become|job as|prepare for)\b.{0,20}\b(vapt|pentester|penetration tester|ethical hacker)\b/,
    ceh: /\bceh\b.{0,30}\b(exam|route|track|path|prepare|start|syllabus|modules?|pass)\b/,
    interview: /\binterviews?\b/,
    progress: /\b(my progress|how much have i|how many (lessons )?(have i|did i)|my score)\b/,
    glossary: /^(glossary|dictionary|terms)$/,
    cmdpage: /\b(command library|cheat ?sheet)\b/,
    sim: /\b(simulat\w*|stimulat\w*|visual\w*|animat\w*|attack simulator|watch (an? |the )?attacks?)\b|\b(show|see) (me )?how\b.{0,40}\b(attack|hack|d?dos|phish|inject|ransom|escalat|spoof|spray|stuff|brute|exploit|steal|breach)\w*|\bhow (does|do|did|is|are) (an? |the )?.{0,30}\b(attacks?|d?dos|phishing|ransomware|injection|spoofing|mitm|escalation|cryptojacking|spraying|stuffing|brute.?force)\b.{0,20}\b(happen\w*|work\w*|spread\w*|done|carried out)\b/,
    port: /\bports?\s*(?:no\.?|number|#)?\s*(\d{1,6})\b|\b(\d{1,6})\s*(?:\/\s*(?:tcp|udp)\s*)?port\b|\b(\d{1,6})\s*\/\s*(?:tcp|udp)\b/,
    portWord: /\bports?\b/,
    event: /\b(?:event\s*(?:id)?|eventid|eid)\s*[:#]?\s*(\d{3,5})\b/,
    logon: /\blogon\s*type\s*(\d{1,2})\b/,
    eventWord: /\bevent ?ids?\b|\b(windows|security) (event|log)s?\b/,
    bare: /^\s*(\d{2,5})\s*\??\s*$/,
    vs: /^(?:what(?:'s| is| are)? (?:the )?)?(?:differences?|diff)\s+(?:between\s+)?(.+?)\s+(?:and|vs\.?|versus|&)\s+(.+?)\s*\??$|^(.+?)\s+(?:vs\.?|versus)\s+(.+?)\s*\??$/,
    what: /^(?:what\s+(?:is|are|was|does)\s+|what'?s\s+|whats\s+|define\s+|definition\s+of\s+|meaning\s+of\s+|explain\s+|tell\s+me\s+about\s+|describe\s+|who\s+is\s+)(?:an?\s+|the\s+)?(.+?)(?:\s+(?:mean|means|stand for|stands for|do|used for))?\s*\??$/,
    cmd: /\b(command|commands|cmd|syntax|powershell|terminal)\b|\b(in|on|using|with) (linux|kali|windows|ubuntu)\b/
  };

  function answer(raw) {
    const q = raw.trim().replace(/\s+/g, ' ');
    const n = q.toLowerCase();
    let m;
    if (RX.hi.test(n)) return R(`<p>Hi! 👋 Ask me about any security or networking term, a port number, a Windows event ID, a command, or which route to follow.</p>`);
    if (RX.thanks.test(n)) return R('<p>You are welcome! Ask me anything else, or continue your route from the map.</p>', '#/');
    if (RX.help.test(n)) return R(`<p>I answer from this site, so I am free and work offline. Try:</p><ul><li><b>Ports:</b> <i>port 3389</i>, <i>which port does DNS use</i></li><li><b>Windows logs:</b> <i>event 4625</i>, <i>logon type 10</i></li><li><b>Terms:</b> <i>what is IDOR</i>, <i>explain the kill chain</i></li><li><b>Comparisons:</b> <i>TCP vs UDP</i>, <i>IDS vs IPS</i></li><li><b>Commands:</b> <i>linux command to find files</i></li><li><b>Career:</b> <i>how do I become a SOC analyst</i>, <i>my progress</i></li><li><b>Watch an attack:</b> <i>show me how ransomware happens</i></li></ul><p>With your own API key, <b>AI tutor</b> mode can answer open questions too.</p>`);
    if (RX.abuse.test(n) && !RX.learner.test(n)) return R(`<p>I can't help with getting into someone else's account, phone or network. Without the owner's permission that is a crime in India (IT Act 2000, Sections 43 and 66) and almost everywhere else.</p><p>What I can do: explain how these attacks work, how to protect your own accounts, and how to practise legally in your own lab or on CTF sites.</p>`, '#/l/lab', [go('#/l/m09', 'Social engineering'), go('#/l/m06', 'System hacking (password attacks)'), go('#/l/c-iam', 'MFA and identity')]);
    if (RX.progress.test(n)) return progressAnswer();
    if (RX.glossary.test(n)) return R('<p>The glossary has plain-English definitions of every term used on this site.</p>', '#/glossary');
    if (RX.sim.test(n)) { const r = simAnswer(n); if (r) return r; }
    if (RX.cmdpage.test(n)) return R('<p>The command library has every Kali/Linux and Windows command from your notes, with the daily-use ones highlighted.</p>', '#/commands');
    if ((m = n.match(RX.logon))) return logonAnswer(+m[1]);
    if ((m = n.match(RX.event))) return eventAnswer(+m[1]);
    if ((m = n.match(RX.port))) return portAnswer(+(m[1] || m[2] || m[3]));
    if ((m = n.match(RX.bare))) { const num = +m[1]; return (A.eventIds || []).some(e => +e[0] === num) ? eventAnswer(num) : portAnswer(num); }
    if (RX.portWord.test(n)) { const r = serviceToPort(n); if (r) return r; }
    if (RX.soc.test(n)) return trackAnswer('soc');
    if (RX.vapt.test(n)) return trackAnswer('vapt');
    if (RX.ceh.test(n)) return R(`<p>CEH is EC-Council's Certified Ethical Hacker exam: 125 multiple-choice questions on 20 modules, plus an optional hands-on CEH Practical. Follow the <a href="#/t/ceh">CEH path</a> line by line, then use the exam strategy lesson.</p>`, '#/l/k-exam', [go('#/l/welcome', 'Welcome & how CEH works'), go('#/t/ceh', 'CEH path map')]);
    if (RX.start.test(n)) return routesAnswer();
    if (RX.interview.test(n) && !/\binterview(ing)? question/.test(n) && toks(n).length <= 3) return R(`<p>Practise with the mock interviews: type or speak your answer, get it checked (what you covered, missed and got wrong) with the correct answer, and the next question follows from what you said. Use the free offline coach, or the AI interviewer with your own API key.</p><ul>${(A.mocks || []).map(mk => `<li><a href="#/mock/${mk.id}">${esc(mk.title)}</a></li>`).join('')}</ul>`, '#/mock', [go('#/l/k-tips', 'Interview tips that actually work'), go('#/l/k-pitch', 'Your career-switch story & CV')]);
    if ((m = n.match(RX.vs))) { const x = m[1] || m[3], y = m[2] || m[4]; if (x && y && x.length < 40 && y.length < 40) return vsAnswer(x, y, q); }
    /* A plain "what is X" (nothing extra asked) gets the glossary card; "how do I prevent X" goes on to general(). */
    const only = (g, s) => { const gt = toks(g[0] + ' ' + (g[3] || '')); return toks(s).every(t => gt.includes(t)); };
    if ((m = n.match(RX.what))) { const g = gfind(m[1]); if (g && only(g, m[1])) return R(glossCard(g), g[2] ? '#/l/' + g[2] : null, g[2] ? [go('#/glossary/' + slug(g[0]), 'See it in the glossary')] : []); }
    { const g = toks(n).length <= 3 ? gfind(n.replace(/\?$/, '')) : null; if (g && only(g, n)) return R(glossCard(g), g[2] ? '#/l/' + g[2] : null, g[2] ? [go('#/glossary/' + slug(g[0]), 'See it in the glossary')] : []); }
    if (RX.eventWord.test(n)) { const r = search(n.replace(/\b(event ?ids?|events?|windows|logs?)\b/g, ' '), d => d.kind === 'e'); if (r.length && r[0].hit >= 1) return R(r.slice(0, r[1] && r[1].s > r[0].s * 0.8 ? 2 : 1).map(x => evCard(x.d.e)).join(''), '#/l/soc-winlogs', [go('#/l/soc-winlogs', 'Event ID decoder')]); }
    if (RX.cmd.test(n) && !(RX.what.test(n) && gfocus(q))) return commandAnswer(q);
    return general(q);
  }

  /* ---------- AI tutor (visitor's own key) ---------- */
  /* Provider, model and keys are shared with the AI interviewer (js/ai-keys.js). */
  const AI = A.ai;
  const curModel = () => AI.cfg().model;
  const aiKey = () => AI.activeKey();
  const modelName = id => AI.modelName(id);
  let sdkP = null;
  const loadSdk = () => sdkP || (sdkP = import(new URL('js/vendor/anthropic-sdk.js', document.baseURI).href).catch(e => { sdkP = null; throw e; }));

  let SYS = null;
  const sysPrompt = () => {
    const idx = A.sections.map(s => `${s.title} (${(A.tracks.find(t => t.id === s.track) || {}).tab || s.track}): ` + s.lessons.map(l => `${l.id} = ${l.title}`).join('; ')).join('\n');
    return `You are Atlas Tutor, the friendly teacher inside CEH Atlas, a free website that teaches cybersecurity from zero: networking basics, the 20 CEH modules, cloud security, a SOC L1 analyst route and a Junior VAPT (penetration tester) route. Many learners are career switchers in India with no IT background.

How to answer:
- Start with one or two plain-English sentences, using an everyday analogy when it helps. Then give the technical detail an interviewer would expect.
- Keep answers short: about 120-250 words unless the learner asks for more. Use short paragraphs or bullet points and **bold** the key terms. Put commands, ports, event IDs and code in backticks.
- When a lesson on this site covers the topic, link it with Markdown like [Scanning networks](#/l/m03), using only lesson ids from the index below. The glossary is at #/glossary and the mock interviews at #/mock.
- A question may arrive with <site_excerpts> taken from the site's lessons. Use them when they answer the question, and say when the site does not cover something.
- If you are not sure about a fact such as a date, version or statistic, say so instead of guessing.
- Teach for legal, authorised use: labs, CTFs, the learner's own systems, or tests with written permission. Explain how attacks work together with how to detect and prevent them. Do not help anyone get into accounts, devices or networks they do not own or have permission to test; give the defensive view and a legal lab idea instead.

Lesson index (id = title):
${idx}`;
  };
  const withContext = q => {
    const seen = new Set(), ex = [];
    for (const x of search(q, d => d.kind !== 'c').slice(0, 12)) {
      if (seen.has(x.d.href) || ex.length >= 3) continue;
      seen.add(x.d.href); ex.push(x.d);
    }
    if (!ex.length) return q;
    const body = ex.map(d => `<excerpt link="${d.href}" title="${labelOf(d).replace(/"/g, "'")}">\n${(d.kind === 'l' ? bestLines(d.text, q, 4).join('\n') : unlink(d.text)).slice(0, 700)}\n</excerpt>`).join('\n');
    return `<site_excerpts>\n${body}\n</site_excerpts>\n\n${q}`;
  };

  /* Safe Markdown for AI answers: everything is escaped first, then a few patterns become tags. */
  function mdAI(src) {
    const code = [];
    let s = String(src).replace(/```[^\n`]*\n?([\s\S]*?)(?:```|$)/g, (x, c) => { code.push(c.replace(/\n$/, '')); return `\n\u0000${code.length - 1}\u0000\n`; });
    s = esc(s);
    const inl = t => t.replace(/`([^`\n]+)`/g, '<code>$1</code>').replace(/\*\*([^*\n]+)\*\*/g, '<b>$1</b>')
      .replace(/\[([^\]\n]+)\]\((#\/[^)\s]*|https:\/\/[^)\s]+)\)/g, (x, t2, u) => u[0] === '#' ? `<a href="${u}">${t2}</a>` : `<a href="${u}" target="_blank" rel="noopener">${t2}</a>`);
    const out = [];
    let list = null;
    const flush = () => { if (list) { out.push(`<${list.t}>${list.items.map(i => `<li>${inl(i)}</li>`).join('')}</${list.t}>`); list = null; } };
    s.split('\n').forEach(line => {
      const ul = line.match(/^\s*[-*•]\s+(.*)$/), ol = line.match(/^\s*\d+[.)]\s+(.*)$/), h = line.match(/^\s*#{1,4}\s+(.*)$/), cb = line.match(/^\u0000(\d+)\u0000$/);
      if (ul || ol) { const t = ul ? 'ul' : 'ol'; if (!list || list.t !== t) { flush(); list = { t, items: [] }; } list.items.push((ul || ol)[1]); return; }
      flush();
      if (cb) out.push(`<pre><code>${esc(code[+cb[1]])}</code></pre>`);
      else if (h) out.push(`<p><b>${inl(h[1])}</b></p>`);
      else if (line.trim()) out.push(`<p>${inl(line)}</p>`);
    });
    flush();
    return out.join('');
  }

  let hist = [], streaming = null;
  async function askAI(q, body) {
    const key = aiKey();
    if (!key) { openSettings(); body.closest('.cb-m').remove(); return; }
    body.innerHTML = `<span class="cb-dots" aria-label="Thinking"><i></i><i></i><i></i></span>`;
    setBusy(true);
    if (!SYS) SYS = sysPrompt();
    hist.push({ role: 'user', content: withContext(q) });
    let text = '', note = '', raf = 0;
    const paint = () => { raf = 0; body.innerHTML = (mdAI(text) || `<span class="cb-dots"><i></i><i></i><i></i></span>`) + (note ? `<p class="cb-fine">${esc(note)}</p>` : ''); scroll(); };
    if (AI.providerOf(curModel()) === 'google') {
      // Google Gemini (free tier): streamed straight from generativelanguage.googleapis.com
      const G = AI.gemini, ac = typeof AbortController === 'function' ? new AbortController() : null;
      streaming = { abort: () => ac && ac.abort() };
      try {
        const r = await G.call({ key, model: curModel(), system: SYS, messages: hist.slice(-11), signal: ac && ac.signal, stream: true, prefer: 'fast', fast: true, onText: t => { text = t; if (!raf) raf = requestAnimationFrame(paint); } });
        if (raf) { cancelAnimationFrame(raf); raf = 0; }
        if (r.blocked || /SAFETY|BLOCKLIST|PROHIBITED|SPII|RECITATION/.test(r.finish)) { hist.pop(); body.innerHTML = (text ? mdAI(text) : '') + `<p class="cb-warn">${esc(G.BLOCK)} Or switch to Guide mode for the lesson content.</p>`; }
        else if (!text.trim()) { hist.pop(); body.innerHTML = '<p class="cb-warn">The answer came back empty. Please ask again.</p>'; }
        else {
          hist.push({ role: 'assistant', content: text });
          paint();
          if (r.finish === 'MAX_TOKENS') body.insertAdjacentHTML('beforeend', '<p class="cb-fine">The answer was cut off. Ask "continue" for the rest.</p>');
        }
      } catch (e) {
        if (raf) { cancelAnimationFrame(raf); raf = 0; }
        hist.pop();
        body.innerHTML = (text ? mdAI(text) : '') + `<p class="cb-warn">${esc(G.explain(e).msg)}</p>`;
      } finally {
        streaming = null;
        setBusy(false);
        scroll();
      }
      return;
    }
    try {
      const SDK = await loadSdk();
      const Anthropic = SDK.default;
      const client = new Anthropic({ apiKey: key, dangerouslyAllowBrowser: true, maxRetries: 1 });
      const params = {
        model: curModel(),
        max_tokens: 8000,
        system: SYS,
        messages: hist.slice(-11),
        output_config: { effort: 'low' },
        cache_control: { type: 'ephemeral' }
      };
      // Opus and Sonnet: if a safety check declines, the API retries the same request on a recommended fallback model.
      streaming = /haiku/.test(curModel()) ? client.messages.stream(params)
        : client.beta.messages.stream(Object.assign(params, { betas: ['server-side-fallback-2026-07-01'], fallbacks: 'default' }));
      for await (const ev of streaming) {
        if (ev.type === 'content_block_start' && ev.content_block && ev.content_block.type === 'fallback') { note = 'Another Claude model finished this answer.'; if (!raf) raf = requestAnimationFrame(paint); }
        else if (ev.type === 'content_block_delta' && ev.delta && ev.delta.type === 'text_delta') { text += ev.delta.text; if (!raf) raf = requestAnimationFrame(paint); }
      }
      const fin = await streaming.finalMessage();
      if (raf) { cancelAnimationFrame(raf); raf = 0; }
      if (fin.stop_reason === 'refusal') {
        hist.pop();
        const cyber = fin.stop_details && fin.stop_details.category === 'cyber';
        body.innerHTML = (text ? mdAI(text) : '') + `<p class="cb-warn">The AI declined this one${cyber ? ' (its cybersecurity safety check)' : ''}. Try asking how the attack works and how to detect or prevent it, or switch to Guide mode for the lesson content.</p>`;
      } else if (!text.trim()) {
        hist.pop();
        body.innerHTML = '<p class="cb-warn">The answer came back empty. Please ask again.</p>';
      } else {
        hist.push({ role: 'assistant', content: text });
        paint();
        if (fin.stop_reason === 'max_tokens') body.insertAdjacentHTML('beforeend', '<p class="cb-fine">The answer was cut off. Ask "continue" for the rest.</p>');
      }
    } catch (e) {
      if (raf) { cancelAnimationFrame(raf); raf = 0; }
      hist.pop();
      const SDK = await loadSdk().catch(() => null);
      let msg;
      if (!SDK) msg = 'Could not load the AI library (js/vendor/anthropic-sdk.js). Check that the vendor folder was uploaded with the site.';
      else if (e instanceof SDK.APIUserAbortError) msg = 'Stopped.';
      else if (e instanceof SDK.AuthenticationError) msg = 'That API key was rejected (401). Check it in the Claude Console and paste it again in ⚙ settings.';
      else if (e instanceof SDK.PermissionDeniedError) msg = 'This key is not allowed to use that model (403). Pick another model in ⚙ settings.';
      else if (e instanceof SDK.RateLimitError) msg = 'Too many requests right now (429). Wait a minute and try again.';
      else if (e instanceof SDK.BadRequestError && /credit balance/i.test(e.message)) msg = 'Your Anthropic account has no credit left. Add credit on the Billing page of platform.claude.com, or pick a free Gemini model in ⚙ settings.';
      else if (e instanceof SDK.BadRequestError) msg = 'The API rejected the request (400): ' + e.message;
      else if (e instanceof SDK.APIConnectionError) msg = 'Could not reach api.anthropic.com. Check your internet connection, VPN or ad-blocker.';
      else if (e instanceof SDK.APIError) msg = `API error${e.status ? ' ' + e.status : ''}: ${e.message}`;
      else msg = 'Something went wrong: ' + (e && e.message ? e.message : e);
      body.innerHTML = (text ? mdAI(text) : '') + `<p class="cb-warn">${esc(msg)}</p>`;
    } finally {
      streaming = null;
      setBusy(false);
      scroll();
    }
  }

  /* ---------- UI ---------- */
  document.body.insertAdjacentHTML('beforeend', `
    <button class="cb-fab" id="cbFab" type="button" aria-controls="cb" aria-expanded="false" title="Ask the Atlas Guide">
      <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3h11A2.5 2.5 0 0 1 20 5.5v8a2.5 2.5 0 0 1-2.5 2.5H10l-4.2 3.6c-.5.4-1.3.1-1.3-.6V16.1A2.5 2.5 0 0 1 4 13.5z" fill="currentColor"/><circle cx="8.5" cy="9.5" r="1.2" fill="var(--amber)"/><circle cx="12" cy="9.5" r="1.2" fill="var(--amber)"/><circle cx="15.5" cy="9.5" r="1.2" fill="var(--amber)"/></svg><span>Ask</span>
    </button>
    <section class="cb" id="cb" role="dialog" aria-label="Atlas Guide chat" hidden>
      <header class="cb-h">
        <span class="cb-av" aria-hidden="true"><i></i><i></i></span>
        <div class="cb-t"><b>Atlas Guide</b><small id="cbSub"></small></div>
        <button type="button" class="cb-ic" id="cbCfg" title="AI tutor settings" aria-label="AI tutor settings">⚙</button>
        <button type="button" class="cb-ic" id="cbClr" title="Clear chat" aria-label="Clear chat">⟲</button>
        <button type="button" class="cb-ic" id="cbX" title="Close" aria-label="Close chat">✕</button>
      </header>
      <div class="cb-seg" role="group" aria-label="Answer mode"><button type="button" data-m="guide">📘 Guide <small>free · offline</small></button><button type="button" data-m="ai">✨ AI tutor <small>free or paid key</small></button></div>
      <div class="cb-log" id="cbLog" aria-live="polite"></div>
      <form class="cb-set" id="cbSet" hidden autocomplete="off">
        <p><b>AI tutor (optional)</b> answers open questions in your own words, using <b>your own</b> key: Google Gemini (free tier) or Anthropic Claude (paid).</p>
        <label>Model<select class="w-in" id="cbModel" aria-label="Model">${AI.options(curModel())}</select></label>
        <p class="cb-fine" id="cbProvNote"></p>
        <label>API key<input class="w-in" type="password" id="cbKey" spellcheck="false" placeholder="" aria-label="API key"></label>
        <label class="cb-chk"><input type="checkbox" id="cbRem"> Remember the key on this device</label>
        <p class="cb-fine">🔒 The key stays in this browser and is sent only to the AI company you picked (Google or Anthropic), together with your questions. Do not save it on shared or college computers. Never paste passwords or client data into the chat.</p>
        <div class="cb-row"><button type="submit" class="w-btn on">Save</button><button type="button" class="w-btn" id="cbForget">Forget key</button><button type="button" class="w-btn" id="cbBack">Back</button></div>
      </form>
      <div class="cb-chips" id="cbChips"></div>
      <form class="cb-in" id="cbForm"><textarea id="cbQ" rows="1" placeholder="Ask: port 3389, what is IDOR…" aria-label="Your question" maxlength="1500"></textarea><button class="cb-send" id="cbSend" type="submit" aria-label="Send">➤</button></form>
    </section>`);
  const $ = s => document.getElementById(s);
  const box = $('cb'), fab = $('cbFab'), log = $('cbLog'), Q = $('cbQ'), setF = $('cbSet'), chips = $('cbChips'), send = $('cbSend');
  let mode = local.get('ceh-atlas-chatmode', 'guide') === 'ai' ? 'ai' : 'guide', greeted = false;

  const scroll = () => { log.scrollTop = log.scrollHeight; };
  const setBusy = on => { send.classList.toggle('stop', on); send.setAttribute('aria-label', on ? 'Stop' : 'Send'); send.textContent = on ? '■' : '➤'; };
  const sub = () => { $('cbSub').textContent = mode === 'ai' ? (aiKey() ? 'AI tutor · ' + modelName(curModel()) : 'AI tutor · add your key') : 'Guide · answers from this site'; box.querySelectorAll('.cb-seg button').forEach(b => b.classList.toggle('on', b.dataset.m === mode)); };
  const addMsg = (who, html) => {
    const d = document.createElement('div');
    d.className = 'cb-m ' + who;
    d.innerHTML = `<div class="cb-body">${html || ''}</div>`;
    log.appendChild(d); scroll();
    return d.querySelector('.cb-body');
  };
  const renderAnswer = (body, a, q) => {
    let h = a.html;
    const links = [];
    if (a.open) links.push(`<a class="cb-go" href="${a.open}">${a.open.startsWith('#/l/') ? 'Open lesson: ' + esc(lessonTitle(a.open.slice(4))) : a.open === '#/glossary' ? 'Open the glossary' : a.open === '#/commands' ? 'Open the command library' : a.open === '#/mock' ? 'Open mock interviews' : a.open.startsWith('#/glossary/') ? 'See it in the glossary' : 'Open'} →</a>`);
    if (links.length || a.related.length) h += `<div class="cb-links">${links.join('')}${a.related.length ? `<div class="cb-rel"><small>Related:</small> ${a.related.map(r => `<a href="${r.href}">${esc(r.label)}</a>`).join('')}</div>` : ''}</div>`;
    if (aiKey() && q) h += `<button type="button" class="cb-ask-ai" data-q="${esc(q)}">✨ Ask the AI tutor instead</button>`;
    body.innerHTML = h;
  };
  const SUGG = ['What is IDOR?', 'Port 3389', 'Event 4625', 'TCP vs UDP', 'Where do I start?', 'How do I become a SOC analyst?'];
  const SUGG_AI = ['Explain SQL injection like I am 10', 'How does a SOC analyst investigate a phishing email?', 'Give me a 4-week plan for the Junior VAPT route'];
  const drawChips = () => { chips.innerHTML = (mode === 'ai' && aiKey() ? SUGG_AI : SUGG).map(s => `<button type="button">${esc(s)}</button>`).join(''); };
  const greet = () => {
    if (mode === 'ai' && aiKey()) addMsg('bot', `<p><b>AI tutor is on</b> (${esc(modelName(curModel()))}). Ask open questions in your own words; I will point you to the right lessons. AI can make mistakes, so double-check anything important.</p>`);
    else addMsg('bot', `<p>Hi! I'm the <b>Atlas Guide</b>. I answer from this site's lessons, glossary, port list, Windows event IDs and commands, so I'm free and work offline.</p><p>Ask about a term, a port, an event ID, or "X vs Y".</p>`);
  };

  function openChat() {
    box.hidden = false; fab.setAttribute('aria-expanded', 'true'); document.body.classList.add('cb-open');
    sub(); drawChips();
    if (!greeted) { greeted = true; greet(); }
    if (mode === 'ai' && !aiKey()) openSettings();
    setTimeout(() => (setF.hidden ? Q : $('cbKey')).focus({ preventScroll: true }), 30);
  }
  function closeChat() { box.hidden = true; fab.setAttribute('aria-expanded', 'false'); document.body.classList.remove('cb-open'); fab.focus({ preventScroll: true }); }
  const PROV_NOTE = {
    google: 'Free tier: get a key at <a href="https://aistudio.google.com/apikey" target="_blank" rel="noopener">Google AI Studio</a> with your Google account (no card). <b>Gemini Auto</b> uses the fastest free model and switches by itself when one runs out for the day. Google may use free-tier chats to improve its products.',
    anthropic: 'Paid: create a key in the <a href="https://platform.claude.com/settings/keys" target="_blank" rel="noopener">Claude Console</a>. Usage is billed to your Anthropic account; Haiku is cheapest.'
  };
  function fillKey() {
    const p = AI.providerOf($('cbModel').value), P = AI.PROVIDERS[p];
    $('cbKey').value = AI.keyFor(p); $('cbKey').placeholder = P.placeholder; $('cbKey').setAttribute('aria-label', P.name + ' API key');
    $('cbRem').checked = AI.remembered(p); $('cbProvNote').innerHTML = PROV_NOTE[p];
  }
  function openSettings() { setF.hidden = false; log.hidden = true; chips.hidden = true; $('cbForm').hidden = true; $('cbModel').innerHTML = AI.options(curModel()); fillKey(); }
  function closeSettings() { setF.hidden = true; log.hidden = false; chips.hidden = false; $('cbForm').hidden = false; sub(); drawChips(); Q.focus({ preventScroll: true }); }

  function ask(text, forceAI) {
    const q = String(text || '').trim();
    if (!q || streaming) return;
    addMsg('user', esc(q).replace(/\n/g, '<br>'));
    Q.value = ''; Q.style.height = '';
    const body = addMsg('bot', '');
    if (forceAI || mode === 'ai') { if (forceAI && mode !== 'ai') { mode = 'ai'; local.set('ceh-atlas-chatmode', mode); sub(); drawChips(); } askAI(q, body); }
    else { try { renderAnswer(body, answer(q), q); } catch (e) { body.innerHTML = '<p class="cb-warn">Sorry, something went wrong with that question.</p>'; } scroll(); }
  }

  fab.onclick = () => box.hidden ? openChat() : closeChat();
  $('cbX').onclick = closeChat;
  $('cbClr').onclick = () => { if (streaming) streaming.abort(); hist = []; log.innerHTML = ''; greet(); };
  $('cbCfg').onclick = () => setF.hidden ? openSettings() : closeSettings();
  $('cbBack').onclick = () => { if (mode === 'ai' && !aiKey()) { mode = 'guide'; local.set('ceh-atlas-chatmode', mode); } closeSettings(); };
  $('cbModel').onchange = fillKey;
  $('cbForget').onclick = () => {
    const p = AI.providerOf($('cbModel').value);
    AI.forget(p); $('cbKey').value = ''; $('cbRem').checked = false;
    if (!aiKey()) { mode = 'guide'; local.set('ceh-atlas-chatmode', mode); }
    closeSettings(); addMsg('bot', `<p>${AI.PROVIDERS[p].short} key forgotten.${mode === 'guide' ? ' Guide mode is on.' : ''}</p>`);
  };
  setF.onsubmit = e => {
    e.preventDefault();
    const k = $('cbKey').value.trim(), model = $('cbModel').value, p = AI.providerOf(model);
    if (!k) { $('cbKey').focus(); $('cbKey').classList.add('bad'); return; }
    $('cbKey').classList.remove('bad');
    AI.save({ model, key: k, remember: $('cbRem').checked });
    mode = 'ai'; local.set('ceh-atlas-chatmode', mode);
    closeSettings();
    addMsg('bot', `<p>Saved. <b>AI tutor</b> is on with ${esc(modelName(model))}.${p === 'anthropic' && !/^sk-ant-/.test(k) ? ' (Anthropic keys usually start with <code>sk-ant-</code>; check yours if the first answer fails.)' : ''}${p === 'google' ? ' This is Google\'s free tier, so there is a daily limit on questions.' : ''}</p>`);
  };
  box.querySelectorAll('.cb-seg button').forEach(b => b.onclick = () => {
    if (streaming) return;
    mode = b.dataset.m; local.set('ceh-atlas-chatmode', mode); sub(); drawChips();
    if (mode === 'ai' && !aiKey()) openSettings();
    else { if (!setF.hidden) closeSettings(); addMsg('bot', mode === 'ai' ? `<p>AI tutor on (${esc(modelName(curModel()))}).</p>` : '<p>Guide mode on: free answers from this site.</p>'); }
  });
  chips.onclick = e => { const b = e.target.closest('button'); if (b) ask(b.textContent); };
  log.onclick = e => {
    const b = e.target.closest('.cb-ask-ai');
    if (b) { ask(b.dataset.q, true); return; }
    const a = e.target.closest('a[href^="#/"]');
    if (a && window.matchMedia('(max-width: 640px)').matches) setTimeout(closeChat, 60);
  };
  $('cbForm').onsubmit = e => { e.preventDefault(); if (streaming) { streaming.abort(); return; } ask(Q.value); };
  Q.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); $('cbForm').requestSubmit ? $('cbForm').requestSubmit() : $('cbForm').onsubmit(e); } });
  Q.addEventListener('input', () => { Q.style.height = ''; Q.style.height = Math.min(Q.scrollHeight, 140) + 'px'; });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && !box.hidden && box.contains(document.activeElement)) closeChat(); });

  window.ATLAS.chat = { open: openChat, ask, answer, search };
})();
