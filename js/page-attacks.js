/* Attack simulator: #/attacks (gallery) and #/attacks/<sim>[/<variant>] (one simulation).
   Content lives in js/content/attacks.js and attacks-2.js (ATLAS.attacks, ATLAS.attackWhere, ATLAS.attackAbbr).

   A variant is a tiny made-up network drawn in SVG:
     nodes  { id: { x, y, g (glyph), label, sub, st, hide, def, meter, m:[x,y] portrait override } }
     zones  [{ x, y, w, h, label }]       links [['a','b']]
     steps  [{ t, say, why, flows:[['a>b>c', label, kind, n, {p, b, x, d}]], pre, set, log, panel, need, skipIf }]
     defs   [{ id, name, what, node, tag, fx:[{ s: step number (1-based, authored order), do, at, say, set, log, flows, panel }] }]
   Flow kinds: ok, bad, big, cmd, data, key, mail, scan, dim.  p = start with the previous flow, b = bend, x = dropped.
   Defence effects: stop (ends the run at that step), detect (alert lines), slow (softens the result), none (doesn't help).
   Landscape stage 960x540. On narrow screens the same scene is turned on its side (x <-> y) so text stays readable. */
(() => {
  const A = window.ATLAS;
  A.attacks = A.attacks || [];
  const LS = 'ceh-atlas-sims';
  const LW = 960, LH = 540, PW = 420, PH = 700, R = 28, CIRC = +(2 * Math.PI * (R + 6)).toFixed(1);
  const SPEED = { slow: 1.7, normal: 1, fast: 0.45 };
  const NS = 'http://www.w3.org/2000/svg';
  let speed = 'normal', live = null, hubFilter = 'all';
  const esc = s => A.esc(s == null ? '' : String(s));
  const md = s => A.md(s == null ? '' : String(s));
  const reduced = () => !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  const kill = () => { if (live) { try { live.destroy(); } catch (e) { /* page already gone */ } live = null; } };

  /* ---------- glyphs (24x24 line drawings) ---------- */
  const G = {
    attacker: 'M5 15.5V10a7 7 0 0 1 14 0v5.5 M8.5 11h7 M3.5 21c.9-3.2 4.1-5.2 8.5-5.2s7.6 2 8.5 5.2 M9.5 15.5c.8.5 1.6.7 2.5.7s1.7-.2 2.5-.7',
    user: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8z M4.5 21c.9-3.9 3.8-6 7.5-6s6.6 2.1 7.5 6',
    users: 'M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7z M2.5 20c.7-3.3 3.1-5.2 6.5-5.2s5.8 1.9 6.5 5.2 M16 4.3a3.3 3.3 0 0 1 0 6.4 M18 14.9c2 .6 3.2 2.3 3.6 5.1',
    laptop: 'M5 5h14v10H5z M3 19h18 M5 15l-2 4 M19 15l2 4',
    pc: 'M3.5 4.5h17v11h-17z M9 20h6 M12 15.5V20',
    server: 'M4.5 3.5h15v7h-15z M4.5 13.5h15v7h-15z M8 7h.01 M8 17h.01 M11.5 7h5 M11.5 17h5',
    db: 'M5 6c0-1.7 3.1-3 7-3s7 1.3 7 3-3.1 3-7 3-7-1.3-7-3z M5 6v12c0 1.7 3.1 3 7 3s7-1.3 7-3V6 M5 12c0 1.7 3.1 3 7 3s7-1.3 7-3',
    cloud: 'M7 18.5h10.5a4 4 0 0 0 .6-8 6 6 0 0 0-11.6 1.6A3.2 3.2 0 0 0 7 18.5z',
    bucket: 'M4 6.5c0-1.4 3.6-2.5 8-2.5s8 1.1 8 2.5-3.6 2.5-8 2.5-8-1.1-8-2.5z M4 6.5l2 12c.3 1.4 2.9 2.5 6 2.5s5.7-1.1 6-2.5l2-12',
    router: 'M3.5 13h17v6.5h-17z M7 16.2h.01 M10.5 16.2h.01 M14 16.2h3.5 M7.5 13V6.5 M16.5 13V6.5',
    switch: 'M3 8.5h18v7H3z M6.5 12h.01 M9.5 12h.01 M12.5 12h.01 M15.5 12h.01 M18 12h.01',
    camera: 'M3.5 8.5l12.5-3.3 1.6 5.6-12.5 3.3z M17.4 8.2l3.1-.8.9 3.2-3.1.8 M9 12.8l1 3.7H5.5 M5.5 16.5V21 M3 21h5',
    phone: 'M8 2.5h8a1.5 1.5 0 0 1 1.5 1.5v16a1.5 1.5 0 0 1-1.5 1.5H8A1.5 1.5 0 0 1 6.5 20V4A1.5 1.5 0 0 1 8 2.5z M11 18.5h2',
    mail: 'M3.5 5.5h17v13h-17z M3.5 6l8.5 7 8.5-7',
    web: 'M3 4.5h18v15H3z M3 8.5h18 M6 6.5h.01 M8.5 6.5h.01 M7 13h10 M7 16h6',
    firewall: 'M3 5h18v14H3z M3 9.7h18 M3 14.3h18 M9 5v4.7 M15 5v4.7 M6 9.7v4.6 M12 9.7v4.6 M18 9.7v4.6 M9 14.3V19 M15 14.3V19',
    shield: 'M12 3l7.5 3v5.5c0 4.6-3.1 8.4-7.5 9.9-4.4-1.5-7.5-5.3-7.5-9.9V6z M8.8 12l2.2 2.2 4.4-4.6',
    globe: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z M3 12h18 M12 3c2.5 2.5 3.8 5.5 3.8 9s-1.3 6.5-3.8 9c-2.5-2.5-3.8-5.5-3.8-9S9.5 5.5 12 3z',
    botnet: 'M6 4a2 2 0 1 0 0 4 2 2 0 0 0 0-4z M18 4a2 2 0 1 0 0 4 2 2 0 0 0 0-4z M12 10.8a2.2 2.2 0 1 0 0 4.4 2.2 2.2 0 0 0 0-4.4z M5 17a2 2 0 1 0 0 4 2 2 0 0 0 0-4z M19 17a2 2 0 1 0 0 4 2 2 0 0 0 0-4z M7.5 7.5l3 3.8 M16.5 7.5l-3 3.8 M10.2 14.5L6.5 17.6 M13.8 14.5l3.7 3.1',
    c2: 'M12 10v11 M8 21h8 M12 7.5a1.6 1.6 0 1 0 0 3.2 1.6 1.6 0 0 0 0-3.2z M8 5a6 6 0 0 0 0 8.4 M16 5a6 6 0 0 1 0 8.4 M5.2 2.5a9.6 9.6 0 0 0 0 13.4 M18.8 2.5a9.6 9.6 0 0 1 0 13.4',
    key: 'M8 15.5a4.5 4.5 0 1 0 0-9 4.5 4.5 0 0 0 0 9z M12.5 11H21 M18 11v3.5 M15.5 11v2.5',
    bank: 'M3 9.5L12 4l9 5.5 M4.5 9.5h15 M6 10v7 M10 10v7 M14 10v7 M18 10v7 M3.5 20h17',
    siem: 'M3 4h18v12H3z M8 20h8 M12 16v4 M6 12l3-3 2.5 2 3.5-4.5L18 9',
    wifi: 'M2.5 9a14 14 0 0 1 19 0 M5.5 12.5a9.5 9.5 0 0 1 13 0 M8.7 15.8a5 5 0 0 1 6.6 0 M12 19.5h.01',
    api: 'M8 4.5c-2 0-3 1-3 3v2.5c0 1.2-.8 2-2 2 1.2 0 2 .8 2 2v2.5c0 2 1 3 3 3 M16 4.5c2 0 3 1 3 3v2.5c0 1.2.8 2 2 2-1.2 0-2 .8-2 2v2.5c0 2-1 3-3 3',
    doc: 'M6 2.8h8l4 4V21H6z M14 2.8v4h4 M9 12h6 M9 15.5h6',
    lock: 'M5.5 10.5h13v10h-13z M8 10.5V7.5a4 4 0 0 1 8 0v3 M12 14.5v2.5',
    bug: 'M8.5 8.5h7a1.5 1.5 0 0 1 1.5 1.5v4a5 5 0 0 1-10 0v-4a1.5 1.5 0 0 1 1.5-1.5z M9.5 8.5V7a2.5 2.5 0 0 1 5 0v1.5 M12 12v7 M3.5 12H7 M17 12h3.5 M4.5 6.5l3 2.5 M19.5 6.5l-3 2.5 M4.5 18.5L7.5 16 M19.5 18.5l-3-2.5',
    crown: 'M4.5 17.5L3 7l5.3 4L12 4.5 15.7 11 21 7l-1.5 10.5z M4.5 20.5h15',
    building: 'M4 21V4h10v17 M14 9h6v12 M2.5 21h19 M7 7.5h1 M10.5 7.5h1 M7 11h1 M10.5 11h1 M7 14.5h1 M10.5 14.5h1 M17 12.5h.01 M17 16h.01',
    backup: 'M4 6.5c0-1.4 3.6-2.5 8-2.5s8 1.1 8 2.5v11c0 1.4-3.6 2.5-8 2.5s-8-1.1-8-2.5z M4 6.5c0 1.4 3.6 2.5 8 2.5s8-1.1 8-2.5 M9 14l3 3 3-3 M12 10.5V17',
    terminal: 'M3 4.5h18v15H3z M7 9.5l3 2.5-3 2.5 M12.5 15h4.5',
    git: 'M6 3.5v11 M6 15.5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5z M18 3.5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5z M18 8.5c0 5-4 6-11.5 7.5',
    chip: 'M7 7h10v10H7z M10 10h4v4h-4z M9.5 3.5V7 M14.5 3.5V7 M9.5 17v3.5 M14.5 17v3.5 M3.5 9.5H7 M3.5 14.5H7 M17 9.5h3.5 M17 14.5h3.5',
    bulb: 'M9 17.5h6 M10 20.5h4 M12 3a6 6 0 0 0-3.5 10.9c.6.5.9 1.1.9 1.8v1.8h5.2v-1.8c0-.7.3-1.3.9-1.8A6 6 0 0 0 12 3z',
    money: 'M6.5 4.5h11 M6.5 8.5h11 M6.5 4.5H10a4 4 0 0 1 0 8H6.5l7.5 7.5',
    app: 'M12 2.8l8 4.4v9.6l-8 4.4-8-4.4V7.2z M4 7.2l8 4.4 8-4.4 M12 11.6v9.6',
    chat: 'M4 5h16v11H9l-5 4z M8 9.5h8 M8 12.5h5',
    eye: 'M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z',
    search: 'M10.5 3.5a7 7 0 1 0 0 14 7 7 0 0 0 0-14z M15.5 15.5l5 5',
    tv: 'M3 6.5h18v11H3z M8 3.5l4 3 4-3 M7 20.5h10',
    cart: 'M3 4h2.5l2.2 10.5h10.6L20.5 7H7 M9.5 19.5h.01 M17 19.5h.01',
    skull: 'M12 3a7.5 7.5 0 0 0-4.5 13.5V20h9v-3.5A7.5 7.5 0 0 0 12 3z M9.5 11.5h.01 M14.5 11.5h.01 M10.5 20v-2 M13.5 20v-2',
    gear: 'M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z M12 2.5v3 M12 18.5v3 M2.5 12h3 M18.5 12h3 M5.3 5.3l2.1 2.1 M16.6 16.6l2.1 2.1 M5.3 18.7l2.1-2.1 M16.6 7.4l2.1-2.1',
    clock: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z M12 7v5l3.5 2',
    idcard: 'M3 5.5h18v13H3z M8.5 8a2 2 0 1 0 0 4 2 2 0 0 0 0-4z M5.5 16c.5-1.5 1.6-2.3 3-2.3s2.5.8 3 2.3 M14 9h4.5 M14 12.5h4.5',
    warn: 'M12 3.5L21.5 20h-19z M12 9.5v5 M12 17.5h.01',
    play: 'M7 4.5l12 7.5-12 7.5z',
    ban: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z M5.6 5.6l12.8 12.8'
  };
  const gsvg = (n, cls) => `<svg class="as-gi${cls ? ' ' + cls : ''}" viewBox="0 0 24 24" aria-hidden="true"><path d="${G[n] || G.web}"/></svg>`;
  const gpath = (n, s) => `<g class="gl" transform="translate(${(-12 * s).toFixed(1)} ${(-12 * s).toFixed(1)}) scale(${s})"><path d="${G[n] || G.web}"/></g>`;
  const svgEl = (tag, at) => { const e = document.createElementNS(NS, tag); Object.entries(at || {}).forEach(([k, v]) => e.setAttribute(k, v)); return e; };

  /* ---------- short forms: first use in each text block gets a tap-to-explain underline ---------- */
  let abRe = null;
  function abReg() {
    if (abRe !== null) return abRe;
    const keys = Object.keys(A.attackAbbr || {}).sort((a, b) => b.length - a.length).map(k => k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
    abRe = keys.length ? new RegExp('(^|[^A-Za-z0-9_-])(' + keys.join('|') + ')(s?)(?![A-Za-z0-9_])', 'g') : false;
    return abRe;
  }
  function ab(html, seen) {
    const re = abReg(); if (!re) return html;
    seen = seen || new Set();
    let skip = 0;
    return String(html).split(/(<[^>]+>)/).map(tok => {
      if (tok.charAt(0) === '<') {
        if (/^<(code|a|abbr|mark|button)\b/i.test(tok)) skip++;
        else if (/^<\/(code|a|abbr|mark|button)>/i.test(tok)) skip = Math.max(0, skip - 1);
        return tok;
      }
      if (skip || !tok) return tok;
      return tok.replace(re, (m, pre, k, s) => {
        if (seen.has(k)) return m;
        seen.add(k);
        return `${pre}<abbr class="ab" tabindex="0" data-ab="${esc(k)}" title="${esc(A.attackAbbr[k][0])}">${k}</abbr>${s}`;
      });
    }).join('');
  }
  function wireAbbr(root) {
    let pop = null;
    const hide = () => { if (pop) { pop.remove(); pop = null; } };
    root.addEventListener('click', e => {
      const a = e.target.closest('.ab');
      if (!a) { if (!e.target.closest('.ab-pop')) hide(); return; }
      e.preventDefault(); e.stopPropagation();
      const k = a.dataset.ab, d = (A.attackAbbr || {})[k]; if (!d) return;
      hide();
      pop = document.createElement('div'); pop.className = 'ab-pop'; pop.setAttribute('role', 'note');
      pop.innerHTML = `<b>${esc(k)}</b> = ${esc(d[0])}${d[1] ? `<span>${md(d[1])}</span>` : ''}`;
      root.appendChild(pop);
      const r = a.getBoundingClientRect(), rr = root.getBoundingClientRect();
      pop.style.top = (r.bottom - rr.top + 6) + 'px';
      pop.style.left = Math.max(0, Math.min(r.left - rr.left - 10, rr.width - pop.offsetWidth)) + 'px';
    });
    root.addEventListener('keydown', e => {
      if (e.key === 'Enter' && e.target.classList && e.target.classList.contains('ab')) e.target.click();
      else if (e.key === 'Escape') hide();
    });
  }

  /* ---------- progress (this browser only) ---------- */
  const prog = {
    all() { try { return JSON.parse(localStorage.getItem(LS)) || {}; } catch (e) { return {}; } },
    rec(sim, vid, res) {
      const p = this.all(), s = p[sim] = p[sim] || {}, r = s[vid] = s[vid] || {};
      r.n = (r.n || 0) + 1; if (res === 'stop') r.stop = (r.stop || 0) + 1; if (res === 'detect') r.det = (r.det || 0) + 1; r.at = Date.now();
      try { localStorage.setItem(LS, JSON.stringify(p)); } catch (e) { /* storage full or blocked */ }
    },
    stat(sim) { const p = this.all()[sim.id] || {}; return { stopped: sim.variants.filter(v => p[v.id] && p[v.id].stop).length, run: sim.variants.filter(v => p[v.id]).length, total: sim.variants.length }; }
  };
  A.simProgress = prog;

  /* ---------- layout helpers ---------- */
  const tf = port => port ? (x, y) => [Math.round(20 + y / LH * (PW - 40)), Math.round(34 + x / LW * (PH - 68))] : (x, y) => [x, y];
  function wrapLabel(s, max) {
    s = String(s || ''); if (s.length <= max) return [s];
    const out = [''];
    s.split(' ').forEach(w => { const c = out[out.length - 1]; if (c && (c + ' ' + w).length > max && out.length < 2) out.push(w); else out[out.length - 1] = c ? c + ' ' + w : w; });
    return out;
  }
  const mk = s => esc(s).replace(/\[\[(.+?)\]\]/g, '<mark class="pu">$1</mark>').replace(/\{\{(.+?)\}\}/g, '<mark class="pd">$1</mark>').replace(/\(\((.+?)\)\)/g, '<mark class="po">$1</mark>');
  function flagify(s) {
    let out = '', last = 0, m; const re = /<<(.+?)\|(.+?)>>/g; s = String(s || '');
    while ((m = re.exec(s))) { out += esc(s.slice(last, m.index)) + `<button class="rf" type="button" data-why="${esc(m[2])}">${esc(m[1])}</button>`; last = re.lastIndex; }
    return out + esc(s.slice(last));
  }

  /* ---------- close-up panels ---------- */
  function panelBody(p) {
    switch (p.type) {
      case 'code': return `<pre class="as-code">${(p.lines || []).map(mk).join('\n')}</pre>`;
      case 'http': return `<div class="as-http">${p.req ? `<div><small>Request</small><pre>${p.req.map(mk).join('\n')}</pre></div>` : ''}${p.res ? `<div><small>Response</small><pre>${p.res.map(mk).join('\n')}</pre></div>` : ''}</div>`;
      case 'term': return `<div class="as-term"><div class="as-term-h">${esc(p.host || 'server')}</div><pre>${(p.lines || []).map(([c, o]) => `<span class="tc">$ ${mk(c)}</span>${o ? '\n' + mk(o) : ''}`).join('\n')}</pre></div>`;
      case 'kv': return `<table class="as-kv"><tbody>${(p.rows || []).map(([k, v, f]) => `<tr class="${f ? 'f-' + f : ''}"><th>${esc(k)}</th><td>${mk(v)}</td></tr>`).join('')}</tbody></table>`;
      case 'list': return `<ul class="as-check">${(p.items || []).map(([s, t]) => `<li class="ck-${{ '✓': 'ok', '✗': 'bad', '!': 'warn' }[s] || 'q'}"><span>${esc(s)}</span><div>${ab(md(t))}</div></li>`).join('')}</ul>`;
      case 'email': {
        const n = [p.from, p.addr, p.subject].concat(p.body || []).join(' ').split('<<').length - 1;
        return `<div class="as-mail"><div class="am-h"><div><small>From</small><b>${flagify(p.from)}</b> <span>&lt;${flagify(p.addr)}&gt;</span></div><div><small>Subject</small><b>${flagify(p.subject)}</b></div>${p.auth ? `<div class="am-auth">${esc(p.auth)}</div>` : ''}</div>
          <div class="am-b">${(p.body || []).map(x => `<p>${flagify(x)}</p>`).join('')}</div>
          ${n ? `<div class="am-f"><span>Tap the suspicious parts: <b class="rf-n">0</b>/${n} red flags found</span><p class="rf-why"></p></div>` : ''}</div>`;
      }
      case 'browser': return `<div class="as-br"><div class="ab-bar"><span class="ab-lock" aria-hidden="true">${p.lock === false ? '⚠' : '🔒'}</span><span class="ab-url">${mk(p.url)}</span></div>
        <div class="ab-page"><span class="ab-stamp">SIMULATION · NOT A REAL PAGE</span><b class="ab-t">${esc(p.head || '')}</b>${(p.fields || []).map(f => `<div class="ab-in"><small>${esc(f[0])}</small><span>${mk(f[1] || '')}</span></div>`).join('')}${p.button ? `<div class="ab-btn">${esc(p.button)}</div>` : ''}${p.note ? `<p class="ab-n">${mk(p.note)}</p>` : ''}</div></div>`;
      case 'phone': return `<div class="as-ph"><div class="ap-top"><b>${esc(p.app || '')}</b><small>${esc(p.who || '')}</small></div><div class="ap-body">
        ${(p.msgs || []).map(([w, t]) => w === 'file' ? `<div class="ap-file">${gsvg('app')}<span>${esc(t)}</span></div>` : `<div class="ap-msg${w === 'me' ? ' me' : ''}">${mk(t)}</div>`).join('')}
        ${p.dialog ? `<div class="ap-dlg"><b>${esc(p.dialog.title)}</b><p>${mk(p.dialog.text)}</p><div>${(p.dialog.buttons || []).map((b, i) => `<span class="${i === p.dialog.pick ? 'pick' : ''}">${esc(b)}</span>`).join('')}</div></div>` : ''}
        ${p.perms ? `<ul class="ap-perm">${p.perms.map(x => `<li>${mk(x)}</li>`).join('')}</ul>` : ''}</div></div>`;
      default: return '';
    }
  }

  /* ---------- the engine ---------- */
  function engine(root, sim, v) {
    const q = s => root.querySelector(s);
    const box = q('.as-svgbox'), cap = q('.as-cap'), over = q('.as-over'), narr = q('.as-narr'), pan = q('.as-panel'),
      logEl = q('.as-log-b'), logNote = q('.as-log-n'), dotsEl = q('.as-dots'), outEl = q('.as-out'), defsEl = q('.as-defs-l');
    const defs = v.defs || [];
    const E = { on: new Set(), plan: [], k: -1, busy: false, playing: false, ended: false, tok: 0, port: null, pos: {}, st: {}, raf: 0, timer: 0, finish: null, lastPanel: null, revealed: new Set() };
    const alive = () => root.isConnected;
    const hasDetect = () => defs.some(d => E.on.has(d.id) && (d.fx || []).some(f => f.do === 'detect'));

    /* scene */
    function build() {
      const port = box.clientWidth > 0 && box.clientWidth < 560, t = tf(port), W = port ? PW : LW, H = port ? PH : LH;
      E.port = port; E.pos = {};
      Object.entries(v.nodes).forEach(([id, n]) => { E.pos[id] = port && n.m ? n.m : t(n.x, n.y); });
      const zones = (v.zones || []).map(z => {
        const a = t(z.x, z.y), b = t(z.x + z.w, z.y + z.h), x = Math.min(a[0], b[0]), y = Math.min(a[1], b[1]);
        return `<g class="zn${z.c ? ' z-' + z.c : ''}"><rect class="zn-r" x="${x}" y="${y}" width="${Math.abs(b[0] - a[0])}" height="${Math.abs(b[1] - a[1])}" rx="18"/><g class="zn-t" transform="translate(${x + 16} ${y})"><rect class="zn-tb" y="-11" height="22" rx="11"/><text x="9" y="4.5">${esc(z.label)}</text></g></g>`;
      }).join('');
      const links = (v.links || []).map(([a, b, d]) => { const p = E.pos[a], r = E.pos[b]; return p && r ? `<line class="lk${d ? ' lk-d' : ''}" data-a="${a}" data-b="${b}" x1="${p[0]}" y1="${p[1]}" x2="${r[0]}" y2="${r[1]}"/>` : ''; }).join('');
      const nodes = Object.entries(v.nodes).map(([id, n]) => {
        const lines = wrapLabel(n.label, port ? 13 : 20), p = E.pos[id], ly = R + 20, sy = ly + lines.length * 17;
        return `<g class="sn" data-n="${id}" transform="translate(${p[0]} ${p[1]})"><title>${esc(n.label)}</title>
          <circle class="sn-halo" r="${R + 12}"/><circle class="sn-ring" r="${R + 6}" transform="rotate(-90)" stroke-dasharray="${CIRC}" stroke-dashoffset="${CIRC}"/>
          <circle class="sn-body" r="${R}"/>${gpath(n.g, 1.2)}
          <text class="sn-l" y="${ly}">${lines.map((l, i) => `<tspan x="0" dy="${i ? 17 : 0}">${esc(l)}</tspan>`).join('')}</text>
          <text class="sn-s" y="${sy}"></text><g class="sn-m"></g>
          <g class="sn-b" transform="translate(0 ${-R - 18})"><rect y="-10.5" height="21" rx="10.5"/><text y="4.2"></text></g></g>`;
      }).join('');
      box.innerHTML = `<svg class="as-svg${port ? ' portrait' : ''}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(v.name)}: animated network diagram"><g class="zones">${zones}</g><g class="links">${links}</g><g class="flows"></g><g class="nodes">${nodes}</g><g class="fx"></g></svg>`;
      E.svg = box.firstChild; E.flowsG = E.svg.querySelector('.flows'); E.fxG = E.svg.querySelector('.fx');
      fitZones();
      Object.keys(v.nodes).forEach(paint); paintLinks();
    }
    /* the longest sub line and badge each node shows during the run, so zones and labels leave room for them */
    const worst = (() => {
      const sub = {}, badge = {};
      const note = (id, o) => { if (!o) return; if (o.sub && (sub[id] || '').length < o.sub.length) sub[id] = o.sub; if (o.badge && (badge[id] || '').length < o.badge.length) badge[id] = o.badge; };
      Object.entries(v.nodes).forEach(([id, n]) => { note(id, n); if (n.def) note(id, { sub: 'switched off' }); });
      v.steps.forEach(st => ['set', 'pre'].forEach(k => Object.entries(st[k] || {}).forEach(([id, o]) => note(id, o))));
      defs.forEach(d => (d.fx || []).forEach(f => { Object.entries(f.set || {}).forEach(([id, o]) => note(id, o)); if (!f.set && f.at && f.do !== 'slow') note(f.at, { badge: f.do === 'stop' ? 'BLOCKED' : 'ALERT' }); }));
      return { sub, badge };
    })();
    /* boxes each node can cover during a run: circle, name, longest sub line, widest badge */
    const subBox = (id, t) => { const p = E.pos[id], sy = p[1] + R + 20 + wrapLabel(v.nodes[id].label, E.port ? 13 : 20).length * 17, sw = t.length * 7.25; return { x1: p[0] - sw / 2 - 2, x2: p[0] + sw / 2 + 2, y1: sy - 11, y2: sy + 4 }; };
    const badgeBox = (id, t) => { const p = E.pos[id], bw = t.length * 7.3 + 18; return { x1: p[0] - bw / 2, x2: p[0] + bw / 2, y1: p[1] - R - 29, y2: p[1] - R - 7 }; };
    function partsOf(id) {
      const p = E.pos[id], n = v.nodes[id], lines = wrapLabel(n.label, E.port ? 13 : 20), g = E.svg.querySelector(`[data-n="${id}"] .sn-l`);
      let lb = null;
      try { const b = g.getBBox(); if (b.width) lb = { x1: p[0] + b.x - 2, x2: p[0] + b.x + b.width + 2, y1: p[1] + b.y, y2: p[1] + b.y + b.height + 1 }; } catch (e) { /* not rendered yet */ }
      if (!lb) { const lw = Math.max.apply(null, lines.map(l => l.length)) * 8.4; lb = { x1: p[0] - lw / 2, x2: p[0] + lw / 2, y1: p[1] + R + 8, y2: p[1] + R + 25 + (lines.length - 1) * 17 }; }
      const sub = worst.sub[id] || '', bd = worst.badge[id] || '';
      const P = { circ: { x1: p[0] - R - 6, x2: p[0] + R + 6, y1: p[1] - R - 6, y2: p[1] + R + 6 }, lab: lb };
      if (sub) P.sub = subBox(id, sub);
      if (bd) P.badge = badgeBox(id, bd);
      return P;
    }
    function extentOf(id) {
      const P = E.parts[id];
      return [P.circ, P.lab, P.sub, P.badge].filter(Boolean).reduce((a, b) => ({ x1: Math.min(a.x1, b.x1), x2: Math.max(a.x2, b.x2), y1: Math.min(a.y1, b.y1), y2: Math.max(a.y2, b.y2) }));
    }
    function fitZones() {
      const W = E.port ? PW : LW, H = E.port ? PH : LH, ids = Object.keys(v.nodes), ext = {};
      E.parts = {};
      ids.forEach(id => { E.parts[id] = partsOf(id); });
      ids.forEach(id => { ext[id] = extentOf(id); });
      E.ext = ext; E.tags = [];
      const ov = (a, b) => a.x1 < b.x2 && a.x2 > b.x1 && a.y1 < b.y2 && a.y2 > b.y1;
      E.svg.querySelectorAll('.zn').forEach(zg => {
        const r = zg.querySelector('.zn-r');
        let x1 = +r.getAttribute('x'), y1 = +r.getAttribute('y'), x2 = x1 + +r.getAttribute('width'), y2 = y1 + +r.getAttribute('height');
        const inn = ids.filter(id => { const p = E.pos[id]; return p[0] > x1 && p[0] < x2 && p[1] > y1 && p[1] < y2; });
        const lim = { x1: Infinity, x2: -Infinity, y1: Infinity, y2: -Infinity };
        inn.forEach(id => { const e = ext[id]; lim.x1 = Math.min(lim.x1, e.x1 - 10); lim.x2 = Math.max(lim.x2, e.x2 + 10); lim.y1 = Math.min(lim.y1, e.y1 - 16); lim.y2 = Math.max(lim.y2, e.y2 + 8); });
        x1 = Math.min(x1, lim.x1); x2 = Math.max(x2, lim.x2); y1 = Math.min(y1, lim.y1); y2 = Math.max(y2, lim.y2);
        ids.filter(id => inn.indexOf(id) < 0).forEach(id => {
          const e = ext[id], hx = e.x1 < x2 && e.x2 > x1, hy = e.y1 < y2 && e.y2 > y1;
          if (hx && e.y1 < y1 && e.y2 > y1 && e.y2 + 6 <= lim.y1) y1 = e.y2 + 6;
          if (hx && e.y1 < y2 && e.y2 > y2 && e.y1 - 6 >= lim.y2) y2 = e.y1 - 6;
          if (hy && e.x1 < x1 && e.x2 > x1 && e.x2 + 6 <= lim.x1) x1 = e.x2 + 6;
          if (hy && e.x1 < x2 && e.x2 > x2 && e.x1 - 6 >= lim.x2) x2 = e.x1 - 6;
        });
        x1 = Math.max(3, x1); y1 = Math.max(3, y1); x2 = Math.min(W - 3, x2); y2 = Math.min(H - 3, y2);
        /* the zone's name sits on its border: find a free spot along the top, then the bottom; if none, move that border closer to the nodes inside */
        const tg = zg.querySelector('.zn-t'), tx = tg.querySelector('text');
        let tw = 0; try { tw = tx.getComputedTextLength(); } catch (e) { /* not rendered yet */ }
        const bw = (tw || tx.textContent.length * 8.3) + 18, bh = 22;
        const hits = b => ids.filter(id => ov(ext[id], b)).length + E.tags.filter(o => ov(o, b)).length;
        const scan = y => {
          const yy = Math.max(bh / 2 + 3, Math.min(H - bh / 2 - 3, y)); let best = null;
          for (let x = x1 + 16; x <= Math.max(x1 + 16, x2 - 16 - bw); x += 8) {
            const bx = Math.max(4, Math.min(W - 4 - bw, x)), b = { x1: bx - 3, x2: bx + bw + 3, y1: yy - bh / 2 - 3, y2: yy + bh / 2 + 3 }, h = hits(b);
            if (!best || h < best.h) best = { x: bx, y: yy, b, h };
            if (!h) break;
          }
          return best;
        };
        let pick = scan(y1);
        if (pick.h) { const b = scan(y2); if (b.h < pick.h) pick = b; }
        if (pick.h && isFinite(lim.y1) && lim.y1 > y1 + 1) { const b = scan(lim.y1); if (b.h < pick.h) { pick = b; y1 = lim.y1; } }
        if (pick.h && isFinite(lim.y2) && lim.y2 < y2 - 1) { const b = scan(lim.y2); if (b.h < pick.h) { pick = b; y2 = lim.y2; } }
        r.setAttribute('x', x1.toFixed(1)); r.setAttribute('y', y1.toFixed(1)); r.setAttribute('width', (x2 - x1).toFixed(1)); r.setAttribute('height', (y2 - y1).toFixed(1));
        tg.querySelector('.zn-tb').setAttribute('width', bw.toFixed(1));
        tg.setAttribute('transform', `translate(${pick.x.toFixed(1)} ${pick.y.toFixed(1)})`);
        E.tags.push(pick.b);
      });
    }
    function paint(id) {
      const g = E.svg && E.svg.querySelector(`[data-n="${id}"]`), s = E.st[id]; if (!g || !s) return;
      const n = v.nodes[id], off = n.def && !E.on.has(n.def);
      g.setAttribute('class', `sn st-${off ? 'off' : s.st}${s.hide ? ' hid' : ''}${off ? ' def-off' : ''}${n.def ? ' is-def' : ''}`);
      g.querySelector('.sn-s').textContent = off ? 'switched off' : (s.sub || '');
      const ring = g.querySelector('.sn-ring');
      ring.style.display = s.meter == null ? 'none' : '';
      ring.style.strokeDashoffset = s.meter == null ? CIRC : (CIRC * (1 - Math.max(0, Math.min(100, s.meter)) / 100)).toFixed(1);
      const b = g.querySelector('.sn-b');
      if (s.badge && !off) { const w = Math.round(s.badge.length * 7.3 + 18); b.querySelector('text').textContent = s.badge; const rc = b.querySelector('rect'); rc.setAttribute('width', w); rc.setAttribute('x', -w / 2); b.style.display = ''; }
      else b.style.display = 'none';
      const ms = defs.filter(d => d.node === id && E.on.has(d.id));
      g.querySelector('.sn-m').innerHTML = ms.map((d, i) => `<g class="dm" transform="translate(${R * 0.82 + i * 19} ${R * 0.55})"><title>${esc(d.name)}: on</title><circle r="10.5"/>${gpath('shield', 0.66)}</g>`).join('');
    }
    function paintLinks() {
      if (!E.svg) return;
      E.svg.querySelectorAll('.lk').forEach(l => { const a = E.st[l.dataset.a], b = E.st[l.dataset.b]; l.classList.toggle('hid', !!((a && a.hide) || (b && b.hide))); });
    }
    function initState() {
      E.st = {};
      Object.entries(v.nodes).forEach(([id, n]) => { E.st[id] = { st: n.st || 'ok', sub: n.sub || '', badge: n.badge || '', meter: n.meter == null ? null : n.meter, hide: !!n.hide }; });
    }
    function setMany(obj) {
      if (!obj) return;
      Object.entries(obj).forEach(([id, s]) => {
        const cur = E.st[id]; if (!cur) return;
        Object.entries(s).forEach(([k, val]) => { if (k === 'show') cur.hide = !val; else if (k === 'hide') cur.hide = !!val; else cur[k] = val; });
        paint(id);
      });
      paintLinks();
    }

    /* plan: which steps run with the chosen defences, and where a defence steps in */
    const ATK = k => k !== 'ok' && k !== 'dim';
    const norm = list => (list || []).map(f => Array.isArray(f) ? Object.assign({ route: String(f[0]).split('>'), label: f[1] || '', kind: f[2] || 'bad', n: f[3] || 1 }, f[4] || {}) : f);
    function cut(flows, fx) {
      const at = fx.at, out = [];
      for (const f of flows) {
        const i = f.route.indexOf(at);
        if (ATK(f.kind) && i >= 0) {
          out.push(i === 0 ? Object.assign({}, f, { blkSrc: 1, blockAt: at }) : Object.assign({}, f, { route: f.route.slice(0, i + 1), blk: 1, blockAt: at }));
          return out.concat(norm(fx.flows));
        }
        out.push(f);
      }
      return out.filter(f => !ATK(f.kind)).concat([{ burst: at }], norm(fx.flows));
    }
    function plan() {
      const out = []; let stopped = false;
      v.steps.forEach((s, i) => {
        if (stopped) return;
        if (s.need && !s.need.every(d => E.on.has(d))) return;
        if (s.skipIf && s.skipIf.some(d => E.on.has(d))) return;
        const fx = [];
        defs.forEach(d => { if (E.on.has(d.id)) (d.fx || []).forEach(f => { if (f.s === i + 1) fx.push(Object.assign({ def: d }, f)); }); });
        const order = { stop: 0, detect: 1, slow: 2, none: 3 }; fx.sort((a, b) => order[a.do] - order[b.do]);
        const stop = fx.find(f => f.do === 'stop') || null, flows = norm(s.flows);
        out.push(Object.assign({}, s, { num: i + 1, fx, stop, F: stop ? cut(flows, stop) : flows }));
        if (stop) stopped = true;
      });
      return out;
    }

    /* text areas */
    function caption(after) {
      const N = E.plan.length, p = E.plan[E.k];
      cap.innerHTML = E.k < 0 ? `<b>READY</b><span>${N} steps</span>` : `<b>STEP ${E.k + 1}/${N}</b><span>${esc(after && p.stop ? 'Blocked by ' + p.stop.def.name : p.t)}</span>`;
    }
    function intro(changed) {
      const on = defs.filter(d => E.on.has(d.id));
      narr.innerHTML = `<div class="as-n-h"><span class="as-n-k">${changed ? 'Defences changed' : 'Before you start'}</span><h3>${esc(v.name)}</h3></div>
        <p>${on.length ? `Defences on: ${on.map(d => `<b>${esc(d.name)}</b>`).join(', ')}. Press <b>▶ Play</b> to see if they hold.` : `All defences are off, so you'll watch the attack succeed first. Press <b>▶ Play</b> to watch, or <b>Next step</b> to go at your own pace. Then switch on defences (below) and run it again.`}</p>
        <p class="w-small">Tap any underlined short form to see what it stands for.</p>`;
    }
    function notes(p, seen) {
      const ic = { stop: '🛡', detect: '🔔', slow: '🐢', none: '✗' };
      const lab = f => f.do === 'stop' ? 'Blocked by' : f.do === 'detect' ? 'Spotted by' : f.do === 'slow' ? (f.def.tag || 'Helps a bit') + ':' : 'Doesn\'t help:';
      return p.fx.map(f => `<div class="as-note n-${f.do}"><span class="as-ni" aria-hidden="true">${ic[f.do]}</span><div><b>${esc(lab(f))} ${esc(f.def.name)}</b><p>${ab(md(f.say || ''), seen)}</p></div></div>`).join('');
    }
    function narrate(p, after) {
      const seen = new Set(), blocked = after && p.stop;
      narr.innerHTML = `<div class="as-n-h"><span class="as-n-k">Step ${E.k + 1} of ${E.plan.length}</span><h3>${esc(blocked ? 'Blocked: ' + p.t.charAt(0).toLowerCase() + p.t.slice(1) : p.t)}</h3></div>
        ${blocked ? `<p class="w-small">The attacker tried this:</p><p class="as-tried">${ab(md(p.say), seen)}</p>` : `<p>${ab(md(p.say), seen)}</p>`}
        ${p.why && !blocked ? `<details class="as-why"><summary>Why does this work?</summary><p>${ab(md(p.why), seen)}</p></details>` : ''}
        ${after ? notes(p, seen) : ''}<div class="as-timer"><i></i></div>`;
    }
    function timerBar(ms) {
      const i = narr.querySelector('.as-timer i'); if (!i) return;
      i.style.transition = 'none'; i.style.width = '0';
      if (ms > 0 && !reduced()) { void i.offsetWidth; i.style.transition = `width ${ms}ms linear`; i.style.width = '100%'; }
    }
    function panelShow(p) {
      if (p) E.lastPanel = p;
      const cur = E.lastPanel;
      if (!cur) { pan.innerHTML = `<div class="as-p-h"><span>Close-up</span></div><p class="w-small as-p-empty">Emails, code, requests and screens from the attack appear here as it runs.</p>`; return; }
      pan.innerHTML = `<div class="as-p-h"><span>Close-up</span><b>${esc(cur.title || '')}</b></div><div class="as-p-b">${panelBody(cur)}</div>${cur.cap ? `<p class="as-p-c">${ab(md(cur.cap))}</p>` : ''}`;
      const found = new Set();
      pan.querySelectorAll('.rf').forEach((b, i) => b.onclick = () => {
        b.classList.add('found'); found.add(i);
        const n = pan.querySelector('.rf-n'), w = pan.querySelector('.rf-why');
        if (n) n.textContent = found.size;
        if (w) w.innerHTML = `<b>${esc(b.textContent)}</b>: ${esc(b.dataset.why)}`;
      });
    }
    const LV = { info: 'INFO', warn: 'WARN', alert: 'ALERT', ok: 'OK', block: 'BLOCKED' };
    function addLogs(lines, lvl) {
      (lines || []).forEach(L => {
        const [t, src, lv, ...m] = String(L).split('|'), level = lvl || lv || 'info';
        const d = document.createElement('div'); d.className = 'lg lv-' + level;
        d.innerHTML = `<time>${esc(t)}</time><span class="lg-s">${esc(src)}</span><span class="lg-l">${esc(LV[level] || level)}</span><span class="lg-m">${esc(m.join('|'))}</span>`;
        logEl.appendChild(d);
      });
      logEl.scrollTop = logEl.scrollHeight;
    }
    function dots() {
      dotsEl.innerHTML = E.plan.map((p, i) => {
        const past = i < E.k || (i === E.k && !E.busy);
        return `<button class="as-dot${i === E.k ? ' cur' : ''}${past ? ' done' : ''}${past && p.stop ? ' blocked' : ''}${past && p.fx.some(f => f.do === 'detect') ? ' det' : ''}" data-i="${i}" aria-label="Go to step ${i + 1}: ${esc(p.t)}" title="Step ${i + 1}: ${esc(p.t)}">${i + 1}</button>`;
      }).join('');
    }
    function ctrl() {
      const pb = q('[data-a="play"]');
      pb.innerHTML = E.playing ? '❚❚ Pause' : E.ended ? '↺ Play again' : (E.k < 0 ? '▶ Play' : '▶ Resume');
      pb.classList.toggle('on', E.playing);
      q('[data-a="back"]').disabled = E.k < 0;
      q('[data-a="next"]').disabled = E.ended;
      q('[data-a="end"]').disabled = E.ended;
    }

    /* flows */
    function pathD(route, bend) {
      const pts = route.map(id => E.pos[id]).filter(Boolean); if (pts.length < 2) return null;
      const trim = (a, b, d) => { const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1; return [a[0] + dx / L * d, a[1] + dy / L * d]; };
      const s = trim(pts[0], pts[1], R + 4), e = trim(pts[pts.length - 1], pts[pts.length - 2], R + 7);
      if (pts.length === 2 && bend) {
        const dx = e[0] - s[0], dy = e[1] - s[1], L = Math.hypot(dx, dy) || 1, mx = (s[0] + e[0]) / 2 - dy / L * bend, my = (s[1] + e[1]) / 2 + dx / L * bend;
        return `M${s[0].toFixed(1)} ${s[1].toFixed(1)}Q${mx.toFixed(1)} ${my.toFixed(1)} ${e[0].toFixed(1)} ${e[1].toFixed(1)}`;
      }
      return 'M' + [s].concat(pts.slice(1, -1), [e]).map(p => p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join('L');
    }
    function packet(kind) {
      const g = svgEl('g', { class: 'pk k-' + kind });
      g.innerHTML = kind === 'mail' ? '<rect x="-10" y="-7" width="20" height="14" rx="2.5"/><path d="M-10 -6l10 7 10-7"/>'
        : kind === 'data' ? '<rect x="-7" y="-8.5" width="14" height="17" rx="2.5"/><path d="M-3.5 -3.5h7M-3.5 .5h7M-3.5 4.5h4"/>'
        : kind === 'key' ? '<circle cx="-4.5" r="5"/><path d="M.5 0h9M7 0v4"/>'
        : kind === 'cmd' ? '<path d="M0 -8.5L8.5 0 0 8.5-8.5 0z"/>'
        : kind === 'big' ? '<circle r="8.5"/>' : kind === 'scan' ? '<circle r="7"/>' : '<circle r="6"/>';
      return g;
    }
    /* flow labels: try many spots along (and beside) the arrow, score each by what it would cover, keep the best */
    function labelAt(path, L, text, kind, placed, route) {
      const W = E.port ? PW : LW, H = E.port ? PH : LH, w = text.length * 7.3 + 16, h = 22, obs = [];
      Object.keys(E.parts || {}).forEach(id => {
        const st = E.st[id]; if (!st || st.hide) return;
        const P = E.parts[id], up = (E.upcoming || {})[id] || {}, n = v.nodes[id];
        const bNow = up.badge || st.badge, sNow = (up.sub != null ? up.sub : st.sub) || (n.def && !E.on.has(n.def) ? 'switched off' : '');
        obs.push([P.circ, 100], [P.lab, 60]);
        if (bNow) obs.push([badgeBox(id, bNow), 60]); else if (P.badge) obs.push([P.badge, 12]);
        if (sNow) obs.push([subBox(id, sNow), 40]); if (P.sub) obs.push([P.sub, 12]);
      });
      (E.tags || []).forEach(t => obs.push([t, 50]));
      placed.forEach(o => obs.push([{ x1: o.x - o.w / 2 - 4, x2: o.x + o.w / 2 + 4, y1: o.y - h / 2 - 3, y2: o.y + h / 2 + 3 }, 150]));
      const pts = route.map(id => E.pos[id]).filter(Boolean);
      let pref = 0.5;
      if (pts.length > 2) {
        const seg = []; for (let i = 1; i < pts.length; i++) seg.push(Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
        const tot = seg.reduce((a, b) => a + b, 0) || 1; let acc = 0, top = -1;
        seg.forEach(sl => { if (sl > top) { top = sl; pref = (acc + sl / 2) / tot; } acc += sl; });
      }
      const offs = [[0, -17, 0], [0, 0, 0.6], [0, 17, 1], [0, -40, 2], [0, 40, 2.2], [-(w / 2 + 12), 0, 1.6], [w / 2 + 12, 0, 1.6], [0, -64, 3], [0, 64, 3.2], [0, -88, 4], [0, 88, 4.2], [-(w / 2 + 12), -30, 3.5], [w / 2 + 12, -30, 3.5], [-(w / 2 + 12), 30, 3.7], [w / 2 + 12, 30, 3.7]];
      let best = null;
      for (let f = 0.06; f <= 0.941; f += 0.04) {
        const c = path.getPointAtLength(L * f);
        for (const [dx, dy, pen] of offs) {
          const x = Math.max(w / 2 + 4, Math.min(W - w / 2 - 4, c.x + dx)), y = Math.max(h / 2 + 4, Math.min(H - h / 2 - 4, c.y + dy));
          const bx = { x1: x - w / 2, x2: x + w / 2, y1: y - h / 2, y2: y + h / 2 };
          let sc = Math.abs(f - pref) * 8 + pen;
          for (const [o, wt] of obs) {
            const ix = Math.min(bx.x2, o.x2) - Math.max(bx.x1, o.x1), iy = Math.min(bx.y2, o.y2) - Math.max(bx.y1, o.y1);
            if (ix > 0 && iy > 0) sc += wt * (0.3 + ix * iy / (w * h));
          }
          if (!best || sc < best.sc) best = { x, y, sc };
        }
      }
      placed.push({ x: best.x, y: best.y, w });
      const g = svgEl('g', { class: 'fl-lab k-' + kind, transform: `translate(${best.x.toFixed(1)} ${best.y.toFixed(1)})` });
      g.innerHTML = `<rect x="${(-w / 2).toFixed(1)}" y="-11" width="${w.toFixed(1)}" height="22" rx="7"/><text y="4">${esc(text)}</text>`;
      E.flowsG.appendChild(g);
      return g;
    }
    function shieldPop(id) {
      const p = E.pos[id]; if (!p || !E.fxG) return;
      const g = svgEl('g', { class: 'spop', transform: `translate(${p[0]} ${p[1]})` });
      g.innerHTML = `<circle class="sp-r" r="${R + 8}"/><g class="sp-s">${gpath('shield', 1.5)}</g>`;
      E.fxG.appendChild(g);
      setTimeout(() => g.remove(), 1700);
    }
    function mark(pt, cls) {
      const g = svgEl('g', { class: 'xmark ' + cls, transform: `translate(${pt.x.toFixed(1)} ${pt.y.toFixed(1)})` });
      g.innerHTML = '<circle r="11"/><path d="M-4.5 -4.5l9 9M4.5 -4.5l-9 9"/>';
      E.fxG.appendChild(g);
      setTimeout(() => g.remove(), 1600);
    }
    const lastHit = {};
    function hit(id) {
      const now = Date.now(); if (lastHit[id] && now - lastHit[id] < 260) return; lastHit[id] = now;
      const g = E.svg.querySelector(`[data-n="${id}"]`); if (!g) return;
      g.classList.remove('hit'); void g.getBBox(); g.classList.add('hit');
      setTimeout(() => g.classList.remove('hit'), 360);
    }
    function animate(F, tok, done) {
      const mult = SPEED[speed], seq = !reduced(), placed = [];
      E.flowsG.innerHTML = '';
      const items = []; let t = 0, prevStart = 0;
      F.forEach(f => {
        if (f.burst) { const st = f.p ? prevStart : t; prevStart = st; items.push({ burst: f.burst, t0: st }); t = Math.max(t, st + 650 * mult); return; }
        f.route.forEach(id => { if (E.st[id] && E.st[id].hide) setMany({ [id]: { show: 1 } }); });
        const d = pathD(f.route, f.b); if (!d) return;
        const el = svgEl('path', { class: 'fl k-' + f.kind, d }); if (seq) el.style.opacity = 0; E.flowsG.appendChild(el);
        const L = el.getTotalLength(), n = Math.max(1, f.n | 0);
        const dur = (f.d || Math.min(2300, Math.max(750, L * 1.3))) * mult;
        const gap = n > 1 ? Math.min(170, (n > 8 ? 1300 : 750) / n) * mult : 0;
        const st = f.p ? prevStart : t; prevStart = st;
        const lab = f.label ? labelAt(el, L, f.label, f.kind, placed, f.route) : null; if (lab && seq) lab.style.opacity = 0;
        const pk = [];
        for (let j = 0; j < n; j++) { const e = packet(f.kind); e.style.opacity = 0; E.flowsG.appendChild(e); pk.push({ e, t0: st + j * gap }); }
        const lim = f.blk ? 0.9 : f.blkSrc ? 0.14 : f.x ? 0.62 : 1;
        items.push({ f, el, L, dur, pk, lim, t0: st, lab });
        t = Math.max(t, st + dur * lim + gap * (n - 1));
      });
      const total = t + 140, fired = new Set();
      const fire = (it, ii) => {
        if (fired.has(ii)) return; fired.add(ii);
        if (it.burst) return shieldPop(it.burst);
        if (it.lim < 1) mark(it.el.getPointAtLength(it.lim * it.L), it.f.x ? 'drop' : 'block');
        if (it.f.blk || it.f.blkSrc) shieldPop(it.f.blockAt);
      };
      const reveal = it => { if (it.shown || it.burst) return; it.shown = 1; it.el.style.opacity = ''; if (it.lab) it.lab.style.opacity = ''; };
      const fin = () => {
        cancelAnimationFrame(E.raf); E.finish = null;
        items.forEach(reveal);
        items.forEach((it, ii) => { if (it.burst || it.lim < 1) fire(it, ii); });
        E.flowsG.querySelectorAll('.pk').forEach(e => e.remove());
        done();
      };
      E.finish = fin;
      if (reduced()) { E.timer = setTimeout(() => { if (tok === E.tok) fin(); }, 500); return; }
      const start = performance.now();
      const tick = now => {
        if (tok !== E.tok || !alive()) return;
        const el = now - start;
        items.forEach((it, ii) => {
          if (it.burst) { if (el >= it.t0) fire(it, ii); return; }
          if (el >= it.t0) reveal(it);
          it.pk.forEach((p, j) => {
            if (p.gone) return;
            const raw = (el - p.t0) / it.dur; if (raw < 0) return;
            if (raw >= it.lim) {
              p.gone = 1; p.e.style.opacity = 0;
              if (it.lim < 1) { if (j === 0) fire(it, ii); } else if (ATK(it.f.kind)) hit(it.f.route[it.f.route.length - 1]);
              return;
            }
            const pt = it.el.getPointAtLength(raw * it.L);
            p.e.setAttribute('transform', `translate(${pt.x.toFixed(1)} ${pt.y.toFixed(1)})`); p.e.style.opacity = 1;
          });
        });
        if (el < total) E.raf = requestAnimationFrame(tick); else fin();
      };
      E.raf = requestAnimationFrame(tick);
    }

    /* running */
    function applyPost(p) {
      if (!p.stop) { setMany(p.set); addLogs(p.log); if (p.after) panelShow(p.after); }
      p.fx.forEach(f => {
        if (f.do === 'stop') { setMany(f.set || { [f.at]: { st: 'safe', badge: 'BLOCKED' } }); addLogs(f.log, 'block'); if (f.panel) panelShow(f.panel); }
        else if (f.do === 'detect') { setMany(f.set || (f.at ? { [f.at]: { st: 'warn', badge: 'ALERT' } } : null)); addLogs(f.log, 'alert'); }
        else if (f.do === 'slow') { setMany(f.set); addLogs(f.log); if (f.panel) panelShow(f.panel); }
        else E.revealed.add(f.def.id);
      });
    }
    function startStep(i) {
      const tok = E.tok, p = E.plan[i], up = {};
      const add = o => Object.entries(o || {}).forEach(([id, x]) => { up[id] = Object.assign(up[id] || {}, x); });
      if (!p.stop) add(p.set);
      p.fx.forEach(f => add(f.set || (f.do === 'stop' ? { [f.at]: { badge: 'BLOCKED' } } : f.do === 'detect' && f.at ? { [f.at]: { badge: 'ALERT' } } : null)));
      E.upcoming = up;
      E.k = i; E.busy = true; over.hidden = true;
      caption(false); narrate(p, false); if (p.panel) panelShow(p.panel); dots(); ctrl();
      setMany(p.pre);
      animate(p.F, tok, () => finishStep(i, tok));
    }
    function finishStep(i, tok) {
      if (tok !== E.tok || !alive()) return;
      const p = E.plan[i];
      applyPost(p);
      E.busy = false;
      caption(true); narrate(p, true); dots(); ctrl();
      if (p.stop || i === E.plan.length - 1) return endRun();
      if (E.playing) schedule(i);
    }
    function schedule(i) {
      const p = E.plan[i], len = String(p.say || '').length + p.fx.reduce((a, f) => a + String(f.say || '').length, 0);
      const ms = Math.min(15000, Math.max(3500, 1500 + len * 45)) * SPEED[speed], tok = E.tok;
      timerBar(ms);
      clearTimeout(E.timer);
      E.timer = setTimeout(() => { if (tok === E.tok && E.playing && alive()) startStep(i + 1); }, ms);
    }
    function halt() { E.tok++; clearTimeout(E.timer); cancelAnimationFrame(E.raf); E.finish = null; }
    function reset(changed) {
      halt();
      E.k = -1; E.busy = false; E.ended = false; E.playing = false; E.lastPanel = null;
      E.plan = plan(); initState(); build();
      logEl.innerHTML = '';
      logNote.innerHTML = hasDetect() ? 'Alert rules are on: <b>red lines</b> would ping the SOC team.' : 'No alert rules are switched on, so these lines just sit in log files that nobody is reading.';
      over.hidden = true; outEl.hidden = true;
      caption(); intro(changed); panelShow(null); dots(); ctrl();
    }
    function replayTo(k) {
      halt(); initState(); build(); logEl.innerHTML = ''; E.lastPanel = null;
      for (let j = 0; j < k; j++) { const p = E.plan[j]; setMany(p.pre); if (p.panel) panelShow(p.panel); applyPost(p); }
      E.k = k - 1; E.busy = false; E.ended = false; over.hidden = true; outEl.hidden = true;
    }
    function jump(i) { E.playing = false; replayTo(i); startStep(i); }
    function next() {
      if (E.busy) { if (E.finish) E.finish(); return; }
      if (E.ended) return;
      if (E.k + 1 < E.plan.length) startStep(E.k + 1); else endRun();
    }
    function back() {
      if (E.k <= 0) return reset();
      jump(E.busy ? E.k - 1 : E.k - 1);
    }
    function play() {
      if (E.ended) reset();
      E.playing = true; ctrl();
      if (!E.busy) next();
    }
    function pause() { E.playing = false; clearTimeout(E.timer); timerBar(0); ctrl(); }
    function skipEnd() {
      E.playing = false;
      const N = E.plan.length;
      replayTo(N - 1);
      const p = E.plan[N - 1]; E.k = N - 1;
      setMany(p.pre); if (p.panel) panelShow(p.panel); applyPost(p);
      caption(true); narrate(p, true); dots();
      endRun();
    }
    function endRun() {
      E.ended = true; E.playing = false; E.busy = false; clearTimeout(E.timer); timerBar(0);
      const N = E.plan.length, stopP = E.plan.find(p => p.stop), dets = [], helps = [], nope = [];
      E.plan.forEach(p => p.fx.forEach(f => { (f.do === 'detect' ? dets : f.do === 'slow' ? helps : f.do === 'none' ? nope : []).push([p, f]); }));
      const res = stopP ? 'stop' : dets.length ? 'detect' : 'win';
      prog.rec(sim.id, v.id, res);
      const end = v.end || {};
      const cand = defs.filter(d => !E.on.has(d.id) && (d.fx || []).some(f => f.do === 'stop'));
      const sug = cand.length ? cand[Math.floor(Math.random() * cand.length)] : null;
      const head = res === 'stop' ? ['shield', 'Attack stopped', `At step ${E.plan.indexOf(stopP) + 1} of ${N}, by <b>${esc(stopP.stop.def.name)}</b>.`]
        : res === 'detect' ? ['eye', 'It worked, but you saw it', `${esc(end.det || 'The alert gives the SOC team a head start: they can cut the attacker off and limit the damage.')}`]
        : ['skull', 'The attack worked', esc(end.win || 'Nobody noticed.')];
      over.className = 'as-over ov-' + res;
      over.innerHTML = `<span class="ov-i">${gsvg(head[0])}</span><div class="ov-t"><b>${head[1]}</b><p>${head[2]}</p></div>
        <div class="ov-b">${res === 'stop' ? `<button class="as-b" data-a="nodefs">Run with no defences</button>` : sug ? `<button class="as-b on" data-a="try:${sug.id}">Try: ${esc(sug.name)}</button>` : ''}<button class="as-b" data-a="defs">Choose defences</button></div>
        <button class="ov-x" aria-label="Hide this message">×</button>`;
      over.hidden = false;
      const li = (ic, txt) => `<li><span aria-hidden="true">${ic}</span><div>${txt}</div></li>`;
      const rows = [];
      if (stopP) rows.push(li('🛡', `<b>Stopped at step ${E.plan.indexOf(stopP) + 1} (${esc(stopP.t)})</b> by ${esc(stopP.stop.def.name)}.`));
      else rows.push(li(res === 'detect' ? '⚠' : '✗', `<b>Not stopped.</b> ${esc(end.win || '')}`));
      dets.forEach(([p, f]) => rows.push(li('🔔', `<b>Spotted at step ${E.plan.indexOf(p) + 1}</b> by ${esc(f.def.name)}.`)));
      helps.forEach(([p, f]) => rows.push(li('🐢', `<b>${esc(f.def.tag || 'Helped a bit')}:</b> ${esc(f.def.name)} (step ${E.plan.indexOf(p) + 1}).`)));
      nope.forEach(([, f]) => rows.push(li('✗', `<b>Didn't help:</b> ${esc(f.def.name)}.`)));
      if (!E.on.size) rows.push(li('💡', 'No defences were on. Switch some on below and press Play again.'));
      const r = (prog.all()[sim.id] || {})[v.id] || {};
      outEl.innerHTML = `<h3>Result of this run</h3><ul class="as-res">${rows.join('')}</ul><p class="w-small">Your record for this version: watched ${r.n || 0} time${r.n === 1 ? '' : 's'}${r.stop ? `, stopped ${r.stop} time${r.stop === 1 ? '' : 's'}` : ''}.</p>`;
      outEl.hidden = false;
      drawDefs(); dots(); ctrl();
    }

    /* defences list */
    function tagOf(d) {
      const ks = new Set((d.fx || []).map(f => f.do));
      if (d.tag) return [d.tag, 'k-' + (ks.has('stop') ? 'stop' : 'slow')];
      if (ks.has('stop') && ks.has('detect')) return ['Spots + blocks', 'k-stop'];
      if (ks.has('stop')) return ['Blocks it', 'k-stop'];
      if (ks.has('detect')) return ['Spots it', 'k-detect'];
      if (ks.has('slow')) return ['Helps a bit', 'k-slow'];
      return [E.revealed.has(d.id) ? 'Doesn\'t help here' : 'Myth check', 'k-none'];
    }
    function drawDefs() {
      defsEl.innerHTML = defs.map(d => { const [t, k] = tagOf(d); return `<label class="as-def ${k}${E.on.has(d.id) ? ' on' : ''}"><input type="checkbox" data-def="${d.id}"${E.on.has(d.id) ? ' checked' : ''}><span class="as-sw" aria-hidden="true"></span><span class="as-dt"><b>${esc(d.name)}</b><small>${md(d.what)}</small></span><em class="as-tag">${esc(t)}</em></label>`; }).join('');
      defsEl.querySelectorAll('[data-def]').forEach(cb => cb.onchange = () => {
        if (cb.checked) E.on.add(cb.dataset.def); else E.on.delete(cb.dataset.def);
        cb.closest('.as-def').classList.toggle('on', cb.checked);
        reset(true);
      });
    }

    function act(a) {
      if (a === 'play') { if (E.playing) pause(); else play(); }
      else if (a === 'next') { E.playing = false; clearTimeout(E.timer); timerBar(0); next(); }
      else if (a === 'back') back();
      else if (a === 'end') skipEnd();
      else if (a === 'restart') reset();
      else if (a === 'nodefs') { E.on.clear(); drawDefs(); reset(true); play(); }
      else if (a === 'defs') { const d = root.querySelector('.as-defs'); d.scrollIntoView({ behavior: reduced() ? 'auto' : 'smooth', block: 'start' }); d.classList.add('flash'); setTimeout(() => d.classList.remove('flash'), 1200); }
      else if (a.indexOf('try:') === 0) { E.on.add(a.slice(4)); drawDefs(); reset(true); play(); }
      ctrl();
    }
    root.querySelector('.as-ctrl').addEventListener('click', e => {
      const b = e.target.closest('[data-a]'); if (b) return act(b.dataset.a);
      const s = e.target.closest('[data-sp]');
      if (s) { speed = s.dataset.sp; root.querySelectorAll('[data-sp]').forEach(x => { x.classList.toggle('on', x === s); x.setAttribute('aria-pressed', x === s); }); }
    });
    over.addEventListener('click', e => { if (e.target.closest('.ov-x')) { over.hidden = true; return; } const b = e.target.closest('[data-a]'); if (b) act(b.dataset.a); });
    dotsEl.addEventListener('click', e => { const b = e.target.closest('[data-i]'); if (b) jump(+b.dataset.i); });
    root.querySelectorAll('[data-all]').forEach(b => b.onclick = () => { E.on = new Set(b.dataset.all === '1' ? defs.map(d => d.id) : []); drawDefs(); reset(true); });

    let ro = null;
    if (window.ResizeObserver) {
      ro = new ResizeObserver(() => {
        if (!alive()) { ro.disconnect(); return; }
        const port = box.clientWidth > 0 && box.clientWidth < 560;
        if (port !== E.port) { if (E.busy && E.finish) E.finish(); build(); }
      });
      ro.observe(box);
    }
    drawDefs(); reset();
    return { destroy() { halt(); if (ro) ro.disconnect(); }, act };
  }

  /* ---------- simulation page ---------- */
  function runHTML(v) {
    return `<p class="as-vb"><b>${esc(v.name)}.</b> ${ab(md(v.blurb))}</p>
    <div class="as-grid">
      <div class="as-left">
        <div class="as-stage"><div class="as-svgbox"></div><div class="as-cap" aria-hidden="true"></div><div class="as-over" hidden></div></div>
        <div class="as-ctrl" role="group" aria-label="Simulation controls">
          <button class="as-b as-play" data-a="play">▶ Play</button>
          <button class="as-b" data-a="back">⏮ Back</button>
          <button class="as-b" data-a="next">Next step ⏭</button>
          <button class="as-b" data-a="end">Skip to end</button>
          <button class="as-b" data-a="restart" aria-label="Restart">↺ Restart</button>
          <span class="as-speed" role="group" aria-label="Speed">${['slow', 'normal', 'fast'].map(s => `<button data-sp="${s}" class="${s === speed ? 'on' : ''}" aria-pressed="${s === speed}">${s.charAt(0).toUpperCase() + s.slice(1)}</button>`).join('')}</span>
        </div>
        <div class="as-dots" aria-label="Steps"></div>
      </div>
      <div class="as-right"><div class="as-narr" aria-live="polite"></div><div class="as-panel"></div></div>
    </div>
    <div class="as-grid2">
      <div class="as-defs"><div class="as-dh"><b>${gsvg('shield')} Defences</b><span>Switch some on, then press Play again.</span></div><div class="as-defs-l"></div>
        <div class="w-row"><button class="w-btn" data-all="1">All on</button><button class="w-btn" data-all="0">All off</button></div></div>
      <div class="as-log"><div class="as-dh"><b>${gsvg('siem')} What defenders see</b><span>logs and alerts</span></div><div class="as-log-b" role="log" aria-label="Log lines"></div><p class="as-log-n w-small"></p></div>
    </div>
    <div class="as-out" hidden></div>`;
  }

  function simPage(id, vid) {
    kill();
    const main = A.ui.main, sim = A.attacks.find(s => s.id === id);
    if (!sim) return A.ui.notFound();
    let v = sim.variants.find(x => x.id === vid) || sim.variants[0];
    const W = A.attackWhere || [], all = A.attacks, i = all.indexOf(sim), prev = all[i - 1], next = all[i + 1];
    const wh = w => W.find(x => x.id === w) || { id: w, name: w, g: 'web' };
    document.title = (sim.short || sim.title) + ' simulation · CEH Atlas';
    const lessons = (sim.lessons || []).filter(l => A.lessons[l]);
    const tools = (sim.tools || []).map(t => (A.tools || []).find(x => x.id === t)).filter(Boolean);
    const gl = (sim.glossary || []).map(s => (A.glossary || []).find(g => A.slug(g[0]) === s)).filter(Boolean);
    const abbrs = (sim.abbr || []).filter(k => (A.attackAbbr || {})[k]);
    const seen = new Set();
    const mitre = (sim.mitre || []).map(([t, n]) => `<a class="chip as-mitre" href="https://attack.mitre.org/techniques/${t.replace('.', '/')}/" target="_blank" rel="noopener"><b>${esc(t)}</b> ${esc(n)}</a>`).join('');
    const owasp = (sim.owasp || []).map(([c, n, l]) => `<a class="chip as-owasp" href="#/owasp/${l || 'web'}"><b>${esc(c)}</b> ${esc(n)}</a>`).join('');
    main.innerHTML = `<article class="atk fade c-${sim.color || 'coral'}">
      <div class="crumbs"><a href="#/attacks">Attack simulator</a> / <span>${esc(sim.short || sim.title)}</span></div>
      <header class="l-head as-head"><span class="l-ic">${gsvg(sim.glyph)}</span><h1>${esc(sim.title)}</h1>
        <div class="meta">${sim.where.map(w => `<a class="chip" href="#/attacks" data-where="${w}">${esc(wh(w).name)}</a>`).join('')}<span class="chip c">Simulation · made-up company</span></div></header>
      <div class="lead"><b class="lab">Think of it like this</b>${ab(md(sim.intro), seen)}</div>
      ${sim.variants.length > 1 ? `<div class="as-vtabs" role="tablist" aria-label="Versions of this attack">${sim.variants.map(x => `<button role="tab" class="as-vt${x === v ? ' on' : ''}" aria-selected="${x === v}" data-v="${x.id}"><b>${esc(x.name)}</b>${x.tagline ? `<small>${esc(x.tagline)}</small>` : ''}</button>`).join('')}</div>` : ''}
      <section class="as-run" aria-label="Simulation"></section>
      <section class="as-lcards" aria-label="What to learn">
        <div class="as-lc lc-spot"><h3>${gsvg('eye')} How defenders spot it</h3><ul>${(sim.spot || []).map(x => `<li>${ab(md(x), seen)}</li>`).join('')}</ul></div>
        <div class="as-lc lc-stop"><h3>${gsvg('shield')} How to stop it</h3><ul>${(sim.stop || []).map(x => `<li>${ab(md(x), seen)}</li>`).join('')}</ul></div>
        <div class="as-lc lc-iv"><h3>${gsvg('chat')} Say it in an interview</h3><p>${ab(md(sim.interview || ''), seen)}</p></div>
      </section>
      ${abbrs.length ? `<div class="blk"><h3>Short forms used here <span class="k">decoder</span></h3><dl class="as-abbr">${abbrs.map(k => { const d = A.attackAbbr[k]; return `<div><dt>${esc(k)}</dt><dd><b>${esc(d[0])}</b>${d[1] ? '. ' + md(d[1]) : ''}</dd></div>`; }).join('')}</dl></div>` : ''}
      ${(sim.real || []).length ? `<div class="blk"><h3>Real attacks like this <span class="k">it happened</span></h3><ul class="as-real">${sim.real.map(([t, d]) => `<li><b>${esc(t)}</b><span>${ab(md(d), seen)}</span></li>`).join('')}</ul></div>` : ''}
      ${sim.deeper ? `<details class="blk deeper"><summary>Go deeper <i>(optional)</i>${sim.deeper.title ? ': ' + esc(sim.deeper.title) : ''}</summary>${sim.deeper.text ? `<p>${ab(md(sim.deeper.text), seen)}</p>` : ''}${sim.deeper.items ? `<ul>${sim.deeper.items.map(x => `<li>${ab(md(x), seen)}</li>`).join('')}</ul>` : ''}</details>` : ''}
      ${mitre || owasp ? `<div class="blk"><h3>Labels you'll see at work <span class="k">MITRE ATT&amp;CK · OWASP</span></h3><p class="w-small">SOC tickets and pentest reports name attacks with these IDs. MITRE ATT&amp;CK links open the official pages.</p><div class="as-tags">${mitre}${owasp}</div></div>` : ''}
      ${lessons.length || tools.length || gl.length ? `<div class="blk as-more"><h3>Learn more on CEH Atlas</h3>
        ${lessons.length ? `<div class="tp-lessons">${lessons.map(l => `<a href="#/l/${l}"><small>${esc(A.lessons[l].tag || 'lesson')}</small>${esc(A.lessons[l].title)} →</a>`).join('')}</div>` : ''}
        ${tools.length ? `<p class="as-mline"><b>Tools:</b> ${tools.map(t => `<a href="#/tools/${t.id}">${esc(t.name)}</a>`).join(' · ')}</p>` : ''}
        ${gl.length ? `<p class="as-mline"><b>Glossary:</b> ${gl.map(g => `<a href="#/glossary/${A.slug(g[0])}">${esc(g[0])}</a>`).join(' · ')}</p>` : ''}</div>` : ''}
      <div class="blk note warn">Everything here is a <b>simulation</b> with a made-up company and reserved example addresses. Test real systems only with <b>written permission</b>. In India, unauthorised access and damage are offences under the IT Act 2000 (sections 43 and 66).</div>
      <nav class="pager">${prev ? `<a href="#/attacks/${prev.id}"><small>← previous attack</small>${esc(prev.short || prev.title)}</a>` : `<a href="#/attacks"><small>← back</small>All attacks</a>`}${next ? `<a class="nx" href="#/attacks/${next.id}"><small>next attack →</small>${esc(next.short || next.title)}</a>` : `<a class="nx" href="#/attacks"><small>done →</small>All attacks</a>`}</nav>
    </article>`;
    const art = main.querySelector('.atk'), run = main.querySelector('.as-run');
    const mount = () => { kill(); run.innerHTML = runHTML(v); live = engine(run, sim, v); };
    mount();
    main.querySelectorAll('[data-v]').forEach(b => b.onclick = () => {
      v = sim.variants.find(x => x.id === b.dataset.v) || v;
      main.querySelectorAll('[data-v]').forEach(x => { x.classList.toggle('on', x === b); x.setAttribute('aria-selected', x === b); });
      try { history.replaceState(null, '', '#/attacks/' + sim.id + '/' + v.id); } catch (e) { /* file:// */ }
      mount();
    });
    main.querySelectorAll('[data-where]').forEach(a => a.onclick = () => { hubFilter = a.dataset.where; });
    wireAbbr(art);
  }

  /* ---------- gallery with the attack-surface map ---------- */
  function gallery() {
    kill();
    const main = A.ui.main, W = A.attackWhere || [];
    document.title = 'Attack simulator · CEH Atlas';
    const shielded = w => { const ss = A.attacks.filter(s => s.where.includes(w.id)); return ss.length > 0 && ss.every(s => prog.stat(s).stopped > 0); };
    const nShield = W.filter(shielded).length;
    const totalV = A.attacks.reduce((a, s) => a + s.variants.length, 0);
    main.innerHTML = `<div class="fade as-hub">
      <div class="page-h"><span class="eyebrow">Attack simulator</span><h1>Watch attacks happen. Then stop them.</h1>
        <p>Each simulation is a small, made-up company network. Press <b>Play</b> and watch the attack move step by step: what the attacker sends, what breaks, and what shows up in the defenders' logs. Then switch on defences and run it again to see which ones <b>stop</b> it, which only <b>spot</b> it, and which popular ideas <b>don't help</b> at all.</p></div>
      <ol class="as-howto">
        <li><b>Pick an attack</b><span>${A.attacks.length} attacks, ${totalV} versions</span></li>
        <li><b>Press Play</b><span>or step through at your pace</span></li>
        <li><b>Switch on defences</b><span>and run it again</span></li>
        <li><b>Learn the job side</b><span>logs, alerts, interview answer</span></li>
      </ol>
      <div class="as-mapcard"><div class="as-dh"><b>${gsvg('target' in G ? 'target' : 'globe')} Where attacks land</b><span>Tap a target to filter. Stop every attack on a target once to shield it: <b>${nShield}/${W.length}</b> shielded.</span></div><div class="as-map"></div></div>
      <div class="w-row as-filter" role="group" aria-label="Filter by target"></div>
      <div class="as-cards"></div>
      <div class="blk note warn" style="margin-top:26px">These are <b>simulations</b> with a made-up company (Kestrel Logistics) and reserved example addresses, so nothing here touches a real system. Practise real attacks only in legal labs (TryHackMe, Hack The Box, PortSwigger Academy, your own VMs) or with <b>written permission</b>. In India, unauthorised access is an offence under the IT Act 2000 (sections 43 and 66).</div></div>`;
    const mapEl = main.querySelector('.as-map'), filtEl = main.querySelector('.as-filter'), cardsEl = main.querySelector('.as-cards');
    let filter = W.some(w => w.id === hubFilter) ? hubFilter : 'all';
    const card = s => {
      const st = prog.stat(s), wn = s.where.map(w => (W.find(x => x.id === w) || { name: w }).name);
      return `<a class="as-card c-${s.color || 'coral'}" href="#/attacks/${s.id}">
        <span class="as-c-top"><span class="hex">${gsvg(s.glyph)}</span><b>${esc(s.title)}</b></span>
        <p>${esc(s.summary)}</p>
        <span class="as-c-where">${wn.map(n => `<i>${esc(n)}</i>`).join('')}</span>
        <span class="as-c-foot"><span>${s.variants.length > 1 ? `${s.variants.length} versions: ${s.variants.map(v => esc(v.name)).join(', ')}` : '1 version'}</span><span class="as-c-prog${st.stopped ? ' ok' : ''}">${st.stopped ? `🛡 stopped ${st.stopped}/${st.total}` : st.run ? 'watched' : 'new'}</span></span></a>`;
    };
    const draw = () => {
      filtEl.innerHTML = [['all', 'All targets']].concat(W.map(w => [w.id, w.name])).map(([id, n]) => `<button class="w-btn${id === filter ? ' on' : ''}" data-f="${id}" aria-pressed="${id === filter}">${esc(n)}</button>`).join('');
      const list = A.attacks.filter(s => filter === 'all' || s.where.includes(filter));
      const w = W.find(x => x.id === filter);
      cardsEl.innerHTML = (w ? `<p class="as-f-note">${gsvg(w.g)}<span><b>${esc(w.name)}.</b> ${esc(w.d)}</span></p>` : '') + `<div class="as-grid-c">${list.map(card).join('')}</div>`;
      mapEl.querySelectorAll('[data-t]').forEach(t => t.classList.toggle('on', t.dataset.t === filter));
      hubFilter = filter;
    };
    filtEl.addEventListener('click', e => { const b = e.target.closest('[data-f]'); if (b) { filter = b.dataset.f; draw(); } });
    const map = surfaceMap(mapEl, W, shielded, id => { filter = filter === id ? 'all' : id; draw(); cardsEl.scrollIntoView({ behavior: reduced() ? 'auto' : 'smooth', block: 'start' }); });
    draw();
    live = map;
  }

  function surfaceMap(el, W, shielded, pick) {
    let raf = 0, timer = 0, port = null, nodes = {}, svg = null, routes = {};
    const counts = id => A.attacks.filter(s => s.where.includes(id)).length;
    function build() {
      port = el.clientWidth > 0 && el.clientWidth < 620;
      const VW = port ? 420 : 960, VH = port ? 640 : 360;
      const att = port ? [210, 62] : [92, 180], net = port ? [210, 176] : [300, 180];
      const tw = port ? 168 : 112, th = port ? 84 : 120;
      nodes = {};
      W.forEach((w, i) => {
        const c = port ? i % 2 : i % 4, r = port ? Math.floor(i / 2) : Math.floor(i / 4);
        nodes[w.id] = port ? [118 + c * 184, 292 + r * 94] : [478 + c * 130, 104 + r * 152];
      });
      routes = {};
      const tiles = W.map(w => {
        const [x, y] = nodes[w.id], sh = shielded(w);
        const ex = port ? x : x - tw / 2 - 2, ey = port ? y - th / 2 - 2 : y;
        routes[w.id] = `M${att[0]} ${att[1]}L${net[0]} ${net[1]}Q${port ? (net[0] + ex) / 2 : (net[0] + ex) / 2} ${port ? (net[1] + ey) / 2 : net[1]} ${ex} ${ey}`;
        return `<g class="mt${sh ? ' shielded' : ''}" data-t="${w.id}" tabindex="0" role="button" aria-label="${esc(w.name)}: ${counts(w.id)} attacks${sh ? ', shielded' : ''}" transform="translate(${x} ${y})">
          <rect x="${-tw / 2}" y="${-th / 2}" width="${tw}" height="${th}" rx="14"/>${gpath(w.g, port ? 1.15 : 1.35)}${port ? '' : ''}
          <text class="mt-n" y="${port ? 30 : 42}">${esc(w.name)}</text><text class="mt-c" y="${port ? -24 : -38}">${counts(w.id)} attack${counts(w.id) === 1 ? '' : 's'}${sh ? ' · 🛡' : ''}</text></g>`;
      }).join('');
      const wires = W.map(w => `<path class="mw" d="${routes[w.id].replace(/^M[^L]+L/, 'M')}"/>`).join('');
      el.innerHTML = `<svg viewBox="0 0 ${VW} ${VH}" class="as-mapsvg${port ? ' portrait' : ''}" role="group" aria-label="Attack surface map">
        <path class="mw mw-main" d="M${att[0]} ${att[1]}L${net[0]} ${net[1]}"/>${wires}
        <g class="mn mn-att" transform="translate(${att[0]} ${att[1]})"><circle r="34"/>${gpath('attacker', 1.4)}<text y="54">Attackers</text></g>
        <g class="mn mn-net" transform="translate(${net[0]} ${net[1]})"><circle r="34"/>${gpath('globe', 1.4)}<text y="54">Internet</text></g>
        <g class="tiles">${tiles}</g><g class="mpk"></g></svg>`;
      svg = el.firstChild;
      svg.querySelectorAll('[data-t]').forEach(t => {
        t.addEventListener('click', () => pick(t.dataset.t));
        t.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(t.dataset.t); } });
      });
    }
    const pks = [];
    function spawn() {
      if (!svg || !el.isConnected) return;
      const w = W[Math.floor(Math.random() * W.length)], p = svgEl('path', { d: routes[w.id], class: 'mp-r' });
      svg.querySelector('.mpk').appendChild(p);
      const c = svgEl('circle', { r: 5.5, class: 'mp' }); svg.querySelector('.mpk').appendChild(c);
      pks.push({ p, c, L: p.getTotalLength(), t0: performance.now(), w });
    }
    function tick(now) {
      if (!el.isConnected) return stop();
      for (let i = pks.length - 1; i >= 0; i--) {
        const k = pks[i], pr = (now - k.t0) / 2600;
        if (pr >= 1) {
          const tile = svg && svg.querySelector(`[data-t="${k.w.id}"]`);
          if (tile) { const cls = shielded(k.w) ? 'blocked' : 'hit'; tile.classList.remove('hit', 'blocked'); void tile.getBBox(); tile.classList.add(cls); setTimeout(() => tile.classList.remove(cls), 600); }
          k.p.remove(); k.c.remove(); pks.splice(i, 1); continue;
        }
        const pt = k.p.getPointAtLength(pr * k.L); k.c.setAttribute('cx', pt.x.toFixed(1)); k.c.setAttribute('cy', pt.y.toFixed(1));
      }
      raf = requestAnimationFrame(tick);
    }
    function stop() { cancelAnimationFrame(raf); clearInterval(timer); if (ro) ro.disconnect(); }
    build();
    let ro = null;
    if (window.ResizeObserver) { ro = new ResizeObserver(() => { if (!el.isConnected) return stop(); const p = el.clientWidth > 0 && el.clientWidth < 620; if (p !== port) { pks.length = 0; build(); } }); ro.observe(el); }
    if (!reduced()) { timer = setInterval(spawn, 750); raf = requestAnimationFrame(tick); }
    return { destroy: stop };
  }

  /* ---------- hooks used by other pages ---------- */
  A.simLinks = lessonId => {
    const ss = A.attacks.filter(s => (s.lessons || []).includes(lessonId));
    if (!ss.length) return '';
    return `<div class="as-ll"><span class="as-ll-l">${gsvg('play')} Watch it happen</span>${ss.map(s => `<a href="#/attacks/${s.id}">${esc(s.short || s.title)} simulation →</a>`).join('')}</div>`;
  };
  A.pages.attacks = args => (args[0] ? simPage(decodeURIComponent(args[0]), args[1] && decodeURIComponent(args[1])) : gallery());
})();
