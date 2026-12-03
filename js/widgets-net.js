/* Networking widgets (CCNA basics). Each takes a container element and draws itself. */
(() => {
  const W = window.ATLAS.widgets;
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const head = (t, k = 'try it') => `<div class="w-h"><b>${t}</b><span>${k}</span></div>`;
  const ip2n = s => s.split('.').reduce((a, x) => (a * 256) + (+x), 0) >>> 0;
  const n2ip = n => [24, 16, 8, 0].map(s => (n >>> s) & 255).join('.');
  const maskN = c => c === 0 ? 0 : (0xFFFFFFFF << (32 - c)) >>> 0;
  const rnd = n => Math.floor(Math.random() * n);
  const pick = a => a[rnd(a.length)];

  /* 1. Clickable office network map */
  W.netmap = el => {
    const D = {
      net: [40, 140, '☁️', 'Internet', 'Millions of networks joined by routers. Everything outside your walls.', 'Layer 3', 'Attackers live here: scanners hit every public IP within minutes of it going online.'],
      fw: [150, 140, '🧱', 'Firewall', 'Checks every connection against rules: allow HTTPS to the web server, block everything else inbound.', 'Layer 3-7 (NGFW)', 'Exploits against firewall/VPN software are a top entry point. Patch it first, log everything.'],
      dmz: [150, 250, '🌐', 'DMZ web server', 'Public website kept in its own zone, so if it is hacked the attacker is still outside the internal LAN.', 'Zone', 'Web attacks (SQLi, RCE) land here first.'],
      rt: [260, 140, '🔀', 'Router', 'Joins networks and picks paths using IP addresses. Often also does NAT and DHCP.', 'Layer 3', 'Default passwords, exposed admin pages, rogue routes.'],
      sw: [380, 140, '🔌', 'Switch', 'Connects devices in the LAN. Learns which MAC address is on which port and delivers frames only there.', 'Layer 2', 'MAC flooding, ARP poisoning, VLAN hopping.'],
      ap: [380, 255, '📶', 'Wi-Fi access point', 'Lets wireless devices join the LAN (usually one VLAN for staff, one for guests).', 'Layer 2 (radio)', 'Evil twin APs, weak WPA2 passwords, rogue APs plugged in by staff.'],
      pc: [520, 50, '💻', 'Staff PC', 'Gets IP, gateway and DNS from DHCP. Talks to the internet through the switch → router → firewall.', 'End device', 'Phishing and malware usually start on a PC.'],
      pr: [520, 120, '🖨', 'Printer', 'Shared on the network, often forgotten and never patched.', 'End device', 'Old firmware, open admin pages, stored scans.'],
      srv: [520, 190, '🗄', 'File server', 'Holds shared files (SMB 445). Crown jewels for ransomware.', 'End device', 'Ransomware encrypts shares; open shares leak data.'],
      ph: [520, 260, '📱', 'Phone / laptop on Wi-Fi', 'Joins through the access point.', 'End device', 'Personal devices bring malware into the LAN.']
    };
    const links = [['net', 'fw'], ['fw', 'dmz'], ['fw', 'rt'], ['rt', 'sw'], ['sw', 'pc'], ['sw', 'pr'], ['sw', 'srv'], ['sw', 'ap'], ['ap', 'ph']];
    el.classList.add('widget');
    el.innerHTML = `${head('An office network, click any device', 'explore')}
      <svg viewBox="0 0 580 300" class="nm" role="img" aria-label="Office network diagram">
        ${links.map(([a, b]) => `<line x1="${D[a][0]}" y1="${D[a][1]}" x2="${D[b][0]}" y2="${D[b][1]}" stroke="currentColor" stroke-opacity=".3" stroke-width="3" data-l="${a}-${b}"/>`).join('')}
        ${Object.entries(D).map(([k, d]) => `<g class="nm-dev" data-k="${k}" tabindex="0" role="button" aria-label="${d[3]}" style="cursor:pointer"><circle cx="${d[0]}" cy="${d[1]}" r="24" fill="var(--surface2)" stroke="currentColor" stroke-opacity=".35" stroke-width="2"/><text x="${d[0]}" y="${d[1] + 7}" text-anchor="middle" font-size="20">${d[2]}</text><text x="${d[0]}" y="${d[1] + 40}" text-anchor="middle" font-size="11.5" font-weight="700" fill="currentColor">${d[3].split(' ')[0]}</text></g>`).join('')}
      </svg>
      <div class="w-row"><button class="w-btn" data-act="trace">▶ Trace a web request from the PC</button></div>
      <div class="osi-info" id="nmI">Tap a device to see what it does and how attackers target it.</div>`;
    const info = el.querySelector('#nmI');
    const show = k => { const d = D[k]; el.querySelectorAll('.nm-dev circle').forEach(c => c.setAttribute('stroke', 'currentColor')); el.querySelector(`[data-k="${k}"] circle`).setAttribute('stroke', '#c26a00'); info.innerHTML = `<b>${d[2]} ${d[3]}</b> <span class="chip">${d[5]}</span><br>${d[4]}<br><b>Attacker\'s view:</b> ${d[6]}`; };
    el.querySelectorAll('.nm-dev').forEach(g => { g.onclick = () => show(g.dataset.k); g.onkeydown = e => { if (e.key === 'Enter') show(g.dataset.k); }; });
    let t = [];
    el.querySelector('[data-act="trace"]').onclick = () => {
      t.forEach(clearTimeout); t = [];
      const path = [['pc', 'The PC builds a packet for 142.250.x.x:443 and sends the frame to the router\'s MAC (its default gateway).'], ['sw', 'The switch reads the destination MAC and forwards the frame only to the router\'s port.'], ['rt', 'The router reads the destination IP, sees it is not local, uses its default route, and swaps the private source IP for its public IP (NAT).'], ['fw', 'The firewall checks its rules: outbound HTTPS allowed, so it records the connection so the reply can come back.'], ['net', 'Routers across the internet pass it hop by hop to Google. The reply comes back the same way in reverse.']];
      path.forEach(([k, msg], i) => t.push(setTimeout(() => { show(k); info.innerHTML = `<b>Step ${i + 1}/5 · ${D[k][3]}</b><br>${msg}`; }, i * 1600)));
    };
  };

  /* 2. Encapsulation: wrap and unwrap */
  W.encap = el => {
    const S = [
      ['Data', 'L7-5', '#f2a541', 'GET /index.html', 'Your browser writes the request.'],
      ['Segment', 'L4', '#57d3b5', 'TCP · src port 51514 → dst port 443 · seq 1001', 'Transport adds ports (which app) and sequence numbers (put pieces back in order).'],
      ['Packet', 'L3', '#7ea4ff', 'IP · 192.168.1.10 → 142.250.183.14 · TTL 64', 'Network adds source and destination IP addresses so routers can deliver it.'],
      ['Frame', 'L2', '#c9b6ff', 'ETH · 08:00:27:aa:bb:cc → 3c:22:fb:9a:10:4e … FCS', 'Data link adds MAC addresses for the NEXT hop only (your router), plus a checksum trailer (FCS).'],
      ['Bits', 'L1', '#b7bcc6', '0100011101000101 0101010000100000 …', 'Physical turns it into electricity, light or radio waves.']
    ];
    let lvl = 0;
    el.classList.add('widget');
    el.innerHTML = `${head('Encapsulation: wrapping a request', 'step through')}<div class="enc"></div><div class="w-row"><button class="w-btn" data-d="-1">◀ Unwrap (receiver)</button><button class="w-btn on" data-d="1">Wrap (sender) ▶</button><span class="w-small" id="encL"></span></div><div class="osi-info" id="encI"></div>`;
    const box = el.querySelector('.enc'), info = el.querySelector('#encI'), lab = el.querySelector('#encL');
    const draw = () => {
      let html = `<div class="enc-l" style="--b:${S[0][2]}"><small>${S[0][0]}</small>${esc(S[0][3])}</div>`;
      for (let i = 1; i <= Math.min(lvl, 3); i++) html = `<div class="enc-l" style="--b:${S[i][2]}"><small>${S[i][0]} · ${S[i][1]} header</small><div class="enc-h">${esc(S[i][3])}</div>${html}</div>`;
      if (lvl === 4) html = `<div class="enc-bits">${'01'.repeat(90).split('').map(() => rnd(2)).join('')}</div>`;
      box.innerHTML = html;
      lab.textContent = `Now a ${S[lvl][0].toUpperCase()} (${S[lvl][1]})`;
      info.innerHTML = `<b>${S[lvl][0]}</b>: ${S[lvl][4]}`;
    };
    el.querySelectorAll('[data-d]').forEach(b => b.onclick = () => { lvl = Math.max(0, Math.min(4, lvl + +b.dataset.d)); draw(); });
    draw();
  };

  /* 3. Subnetting practice */
  W.subquiz = el => {
    let q = null, score = 0, n = 0;
    el.classList.add('widget');
    el.innerHTML = `${head('Subnetting practice', 'quiz yourself')}<div class="osi-info" id="sqQ"></div><div class="w-row"><input class="w-in" id="sqA" placeholder="your answer" aria-label="answer" style="flex:1;max-width:240px"><button class="w-btn on" id="sqC">Check</button><button class="w-btn" id="sqN">Next question</button><span class="w-small" id="sqS">0 / 0</span></div><div class="w-out" id="sqO">Tip: use the calculator above to check your working.</div>`;
    const Q = el.querySelector('#sqQ'), A = el.querySelector('#sqA'), O = el.querySelector('#sqO'), Sc = el.querySelector('#sqS');
    const gen = () => {
      const c = 24 + rnd(7), ip = `${pick([10, 172, 192])}.${pick([16, 168, 1, 20])}.${rnd(250) + 1}.${rnd(254) + 1}`;
      const net = (ip2n(ip) & maskN(c)) >>> 0, bc = (net | (~maskN(c) >>> 0)) >>> 0;
      const kinds = [
        { t: `How many <b>usable hosts</b> are in a <b>/${c}</b> network?`, a: String(Math.pow(2, 32 - c) - 2), w: `2^(32−${c}) − 2 = ${Math.pow(2, 32 - c) - 2}` },
        { t: `What is the <b>subnet mask</b> for <b>/${c}</b>?`, a: n2ip(maskN(c)), w: `${c} ones then zeros = ${n2ip(maskN(c))}` },
        { t: `What is the <b>network address</b> of <b>${ip}/${c}</b>?`, a: n2ip(net), w: `Block size ${Math.pow(2, 32 - c)}. The block containing .${ip.split('.')[3]} starts at ${n2ip(net)}.` },
        { t: `What is the <b>broadcast address</b> of <b>${ip}/${c}</b>?`, a: n2ip(bc), w: `Network ${n2ip(net)} + block size − 1 = ${n2ip(bc)}.` }
      ];
      q = pick(kinds); Q.innerHTML = q.t; A.value = ''; O.textContent = 'Type your answer and press Check.'; A.focus({ preventScroll: true });
    };
    const check = () => {
      if (!q || q.done) return; q.done = true; n++;
      const ok = A.value.trim().replace(/\s/g, '') === q.a; if (ok) score++;
      O.textContent = (ok ? '✅ Correct! ' : `❌ Not quite. Answer: ${q.a}. `) + q.w; Sc.textContent = `${score} / ${n}`;
    };
    el.querySelector('#sqC').onclick = check; el.querySelector('#sqN').onclick = gen;
    A.onkeydown = e => { if (e.key === 'Enter') { if (q && q.done) gen(); else check(); } };
    gen();
  };

  /* 4. Switch MAC learning + MAC flooding */
  W.macsw = el => {
    const H = { A: ['00:50:79:66:68:01', 'Fa0/1', 110, 60], B: ['00:50:79:66:68:02', 'Fa0/2', 470, 60], C: ['00:50:79:66:68:03', 'Fa0/3', 110, 220], D: ['00:50:79:66:68:04', 'Fa0/4', 470, 220] };
    const CAP = 12;
    let table = {}, full = false, portsec = false, errdis = false, t = [];
    el.classList.add('widget');
    el.innerHTML = `${head('Watch a switch learn', 'simulator')}
      <div class="w-row"><label class="w-small">From <select class="w-in" id="msF">${Object.keys(H).map(k => `<option>${k}</option>`).join('')}</select></label>
      <label class="w-small">To <select class="w-in" id="msT">${Object.keys(H).map((k, i) => `<option ${i === 2 ? 'selected' : ''}>${k}</option>`).join('')}<option value="FF">Broadcast</option></select></label>
      <button class="w-btn on" id="msS">Send frame</button><button class="w-btn" id="msR">Reboot switch</button></div>
      <svg viewBox="0 0 580 280" class="ms" role="img" aria-label="Switch with four PCs">
        ${Object.entries(H).map(([k, h]) => `<line id="ln${k}" x1="290" y1="140" x2="${h[2]}" y2="${h[3]}" stroke="currentColor" stroke-opacity=".25" stroke-width="5"/>`).join('')}
        <rect x="235" y="115" width="110" height="50" rx="10" fill="#0d7a6a"/><text x="290" y="146" text-anchor="middle" fill="#fff" font-weight="700" font-size="15">SWITCH</text>
        ${Object.entries(H).map(([k, h]) => `<g><rect x="${h[2] - 34}" y="${h[3] - 22}" width="68" height="44" rx="9" fill="var(--surface2)" stroke="currentColor" stroke-opacity=".4"/><text x="${h[2]}" y="${h[3] - 2}" text-anchor="middle" font-weight="700" font-size="14" fill="currentColor">PC ${k}</text><text x="${h[2]}" y="${h[3] + 14}" text-anchor="middle" font-size="10.5" fill="currentColor" opacity=".7">${h[1]}</text></g>`).join('')}
      </svg>
      <div class="w-out" id="msL">Send a frame from A to C. The table starts empty.</div>
      <div class="w-row"><b class="w-small">MAC address table</b><span class="w-small" id="msC"></span></div><div class="w-out" id="msTb"></div>
      <div class="w-row"><button class="w-btn" id="msA">😈 MAC flooding attack from D</button><label class="w-small"><input type="checkbox" id="msP"> Port security (max 1 MAC per port)</label></div>`;
    const L = el.querySelector('#msL'), Tb = el.querySelector('#msTb'), C = el.querySelector('#msC');
    const color = (k, c) => { const l = el.querySelector('#ln' + k); l.setAttribute('stroke', c || 'currentColor'); l.setAttribute('stroke-opacity', c ? 1 : .25); };
    const reset = () => Object.keys(H).forEach(k => color(k));
    const draw = () => {
      const rows = Object.entries(table);
      Tb.textContent = rows.length ? 'VLAN  MAC Address        Port\n' + rows.slice(0, 14).map(([m, p]) => `1     ${m}  ${p}`).join('\n') + (rows.length > 14 ? `\n… ${rows.length - 14} more` : '') : '(empty)';
      C.textContent = `${rows.length}/${CAP} entries${full ? ' · FULL' : ''}${errdis ? ' · Fa0/4 err-disabled' : ''}`;
    };
    const send = (f, to) => {
      t.forEach(clearTimeout); t = []; reset();
      if (errdis && f === 'D') { L.textContent = 'Fa0/4 is err-disabled by port security. Nothing from D gets through until an admin re-enables the port.'; return; }
      const src = H[f], lines = [];
      if (!table[src[0]] && !full) { table[src[0]] = src[1]; lines.push(`Learned: ${src[0]} (PC ${f}) is on ${src[1]}.`); }
      color(f, '#2856b8');
      const known = to !== 'FF' && table[H[to][0]] && !full;
      t.push(setTimeout(() => {
        if (to !== 'FF' && to === f) { L.textContent = 'Pick a different destination.'; return; }
        if (known) { color(to, '#0d7a6a'); lines.push(`Destination ${H[to][0]} is in the table on ${H[to][1]} → forwarded ONLY there. Other PCs never see it.`); }
        else {
          Object.keys(H).filter(k => k !== f).forEach(k => color(k, '#c26a00'));
          lines.push(to === 'FF' ? 'Broadcast (FF:FF:FF:FF:FF:FF) → flooded out every port except the one it came in on.' : full ? `Table is FULL, so even known MACs are flooded. PC D (the attacker) now receives a copy of A→${to} traffic. The switch is acting like a hub.` : `Destination ${H[to][0]} is unknown → flooded to all other ports. When PC ${to} replies, the switch learns where it lives.`);
        }
        L.textContent = lines.join('\n'); draw();
      }, 500));
      draw();
    };
    el.querySelector('#msS').onclick = () => send(el.querySelector('#msF').value, el.querySelector('#msT').value);
    el.querySelector('#msR').onclick = () => { table = {}; full = false; errdis = false; reset(); draw(); L.textContent = 'Switch rebooted: MAC table cleared.'; };
    el.querySelector('#msP').onchange = e => { portsec = e.target.checked; L.textContent = portsec ? 'Port security ON: each port may learn only 1 MAC. Violations shut the port (err-disable).' : 'Port security OFF.'; };
    el.querySelector('#msA').onclick = () => {
      reset(); color('D', '#c8402f');
      if (portsec) { errdis = true; L.textContent = 'macof on PC D sends thousands of frames with random source MACs…\n🛡 Port security saw a 2nd MAC on Fa0/4 and err-disabled the port. Attack stopped.'; draw(); return; }
      let i = 0; while (Object.keys(table).length < CAP) { const m = Array.from({ length: 6 }, () => rnd(256).toString(16).padStart(2, '0')).join(':'); table[m] = 'Fa0/4'; i++; }
      full = true; L.textContent = `macof on PC D sent random fake MACs; ${i} were enough to fill the table (real switches hold thousands, the tool sends ~150,000 per minute).\nNow the table is full, new MACs can't be learned and frames get flooded. Try sending A → C again.`; draw();
    };
    draw();
  };

  /* 5. Routing table lookup + TTL */
  W.route = el => {
    const R = [['C', '192.168.1.0', 24, 'directly connected, Gi0/0'], ['S', '10.0.0.0', 8, 'via 192.168.1.254'], ['S', '10.20.0.0', 16, 'via 192.168.1.253'], ['O', '172.16.5.0', 24, 'via 192.168.1.252 (learned by OSPF)'], ['S*', '0.0.0.0', 0, 'via 203.0.113.1 (default route to the internet)']];
    el.classList.add('widget');
    el.innerHTML = `${head('Router R1: which route wins?', 'type a destination')}<div class="w-row"><input class="w-in" id="rtI" value="10.20.5.9" aria-label="destination IP" style="max-width:200px"><span class="w-small">Try 192.168.1.50, 10.9.9.9, 172.16.5.4, 8.8.8.8</span></div>
      <div class="tbl-wrap"><table><thead><tr><th>Code</th><th>Network</th><th>Next hop</th><th>Match?</th></tr></thead><tbody id="rtB"></tbody></table></div><div class="w-out" id="rtO"></div>
      <div class="w-row" style="margin-top:12px"><b class="w-small">TTL along the path</b><button class="w-btn" data-ttl="64">Normal packet (TTL 64)</button><button class="w-btn" data-ttl="2">Traceroute probe (TTL 2)</button></div><div class="hops" id="rtH"></div>`;
    const I = el.querySelector('#rtI'), B = el.querySelector('#rtB'), O = el.querySelector('#rtO'), Hh = el.querySelector('#rtH');
    const go = () => {
      const v = I.value.trim();
      if (!/^\d{1,3}(\.\d{1,3}){3}$/.test(v) || v.split('.').some(x => +x > 255)) { O.textContent = 'Type an IPv4 address like 10.20.5.9'; return; }
      const d = ip2n(v); let best = null;
      const m = R.map(r => { const ok = ((d & maskN(r[2])) >>> 0) === ip2n(r[1]); if (ok && (!best || r[2] > best[2])) best = r; return ok; });
      B.innerHTML = R.map((r, i) => `<tr style="${r === best ? 'background:var(--teal-soft)' : ''}"><td>${r[0]}</td><td><code>${r[1]}/${r[2]}</code></td><td>${r[3]}</td><td>${r === best ? '✅ WINNER' : m[i] ? 'matches' : '—'}</td></tr>`).join('');
      const others = m.filter(Boolean).length - 1;
      O.textContent = `${v} → ${best[0]} ${best[1]}/${best[2]} ${best[3]}\n` + (others > 0 ? `${others} other route(s) also matched, but /${best[2]} is the longest (most specific) prefix, so it wins.` : best[2] === 0 ? 'Nothing more specific matched, so the default route (0.0.0.0/0) catches it.' : 'Only this route matched.');
    };
    const hops = ['Your PC', 'R1 home router', 'ISP router', 'Internet core', 'Google server'];
    const ttl = start => {
      let t = start; Hh.innerHTML = hops.map((h, i) => { if (i > 0) t--; const dead = t <= 0 && i < hops.length - 1; const html = `<div class="hop ${dead ? 'dead' : ''}"><b>${h}</b><span>TTL ${Math.max(t, 0)}</span>${dead ? '<small>Dropped! Sends back "ICMP Time Exceeded", revealing itself to traceroute.</small>' : ''}</div>`; if (dead) t = -99; return t < -50 && !dead ? `<div class="hop ghost"><b>${h}</b><span>never reached</span></div>` : html; }).join('<i>→</i>');
    };
    el.querySelectorAll('[data-ttl]').forEach(b => b.onclick = () => ttl(+b.dataset.ttl));
    I.oninput = go; go(); ttl(64);
  };

  /* 6. DHCP DORA, ARP, rogue DHCP */
  W.dora = el => {
    const F = {
      dhcp: { t: 'DHCP (D-O-R-A)', s: [
        ['Laptop', 'Everyone', 'DISCOVER', 'src 0.0.0.0 → dst 255.255.255.255 (broadcast)', '"I just joined. Is there a DHCP server? I need an IP!"'],
        ['DHCP server', 'Laptop', 'OFFER', 'src 192.168.1.1 → 192.168.1.15', '"You can have 192.168.1.15 for 24 hours. Gateway 192.168.1.1, DNS 192.168.1.1."'],
        ['Laptop', 'Everyone', 'REQUEST', 'broadcast', '"I\'d like 192.168.1.15 please." (Broadcast so other DHCP servers know it chose this offer.)'],
        ['DHCP server', 'Laptop', 'ACK', 'src 192.168.1.1 → 192.168.1.15', '"Confirmed. It\'s yours." The laptop configures its IP, mask, gateway and DNS.']] },
      arp: { t: 'ARP', s: [
        ['Laptop 192.168.1.15', 'Everyone', 'ARP REQUEST', 'dst MAC FF:FF:FF:FF:FF:FF (broadcast)', '"Who has 192.168.1.1? Tell 192.168.1.15." Needed because frames are delivered by MAC, not IP.'],
        ['Router 192.168.1.1', 'Laptop', 'ARP REPLY', 'unicast to 08:00:27:aa:bb:cc', '"192.168.1.1 is at 3c:22:fb:9a:10:4e." The laptop saves this in its ARP cache (`arp -a`).'],
        ['😈 Attacker', 'Laptop', 'FAKE ARP REPLY (poisoning)', 'unsolicited, repeated every second', '"192.168.1.1 is at de:ad:be:ef:00:01" (the attacker\'s MAC). ARP has no authentication, so the laptop believes it. Now all its internet traffic goes through the attacker: a man-in-the-middle. Defence: Dynamic ARP Inspection.']] },
      rogue: { t: 'Rogue DHCP attack', s: [
        ['Laptop', 'Everyone', 'DISCOVER', 'broadcast', '"I need an IP!"'],
        ['😈 Rogue server', 'Laptop', 'OFFER (arrives first)', 'from the attacker\'s laptop on the same LAN', '"Take 192.168.1.99. Gateway = 192.168.1.66 (me). DNS = 192.168.1.66 (me)."'],
        ['Laptop', 'Everyone', 'REQUEST + ACK', 'accepts the first offer', 'The victim now sends all traffic and DNS lookups to the attacker, who can redirect "bank.com" to a fake page.'],
        ['🛡 Switch with DHCP snooping', '—', 'BLOCKED', 'only the uplink port is "trusted" for DHCP offers', 'With DHCP snooping on, offers from normal user ports are dropped, so the rogue server never gets heard. Often combined with DHCP starvation (exhausting the real server first).']] }
    };
    let cur = 'dhcp', i = 0;
    el.classList.add('widget');
    el.innerHTML = `${head('The helpers in slow motion', 'step through')}<div class="w-row">${Object.entries(F).map(([k, v], j) => `<button class="w-btn ${j ? '' : 'on'}" data-k="${k}">${v.t}</button>`).join('')}</div><div class="msgs" id="doM"></div><div class="w-row"><button class="w-btn on" id="doN">Next message ▶</button><button class="w-btn" id="doR">Restart</button></div>`;
    const M = el.querySelector('#doM');
    const draw = () => {
      const s = F[cur].s;
      M.innerHTML = s.slice(0, i).map((m, j) => `<div class="msg-card fade ${/😈/.test(m[0]) ? 'bad' : /🛡/.test(m[0]) ? 'good' : ''}"><div class="msg-top"><b>${j + 1}. ${esc(m[2])}</b><span>${esc(m[0])} ➜ ${esc(m[1])}</span></div><code>${esc(m[3])}</code><p>${esc(m[4]).replace(/`([^`]+)`/g, '<code>$1</code>')}</p></div>`).join('') || '<p class="w-small">Press "Next message" to start.</p>';
      el.querySelector('#doN').disabled = i >= s.length;
    };
    el.querySelectorAll('[data-k]').forEach(b => b.onclick = () => { cur = b.dataset.k; i = 0; el.querySelectorAll('[data-k]').forEach(x => x.classList.toggle('on', x === b)); draw(); });
    el.querySelector('#doN').onclick = () => { i++; draw(); };
    el.querySelector('#doR').onclick = () => { i = 0; draw(); };
    draw();
  };

  /* 7. NAT / PAT table */
  W.nat = el => {
    const PCS = { A: '192.168.1.10', B: '192.168.1.11', C: '192.168.1.12' };
    const PUB = '203.0.113.5';
    let rows = [], next = 50001, fwd = false;
    el.classList.add('widget');
    el.innerHTML = `${head('Home router doing PAT', 'click the buttons')}
      <div class="w-row"><button class="w-btn" data-o="A|142.250.183.14:443|google.com">PC A opens google.com</button><button class="w-btn" data-o="B|142.250.183.14:443|google.com">PC B opens google.com</button><button class="w-btn" data-o="C|104.18.12.7:443|bank site">PC C opens a bank site</button></div>
      <div class="w-row"><button class="w-btn" id="natR">⬅ A reply comes back</button><button class="w-btn" id="natS">😈 Stranger connects to ${PUB}:3389</button><button class="w-btn" id="natF">Add port forward 3389 → PC C</button></div>
      <div class="tbl-wrap"><table><thead><tr><th>Inside (private)</th><th>Translated to (public)</th><th>Outside</th></tr></thead><tbody id="natB"></tbody></table></div><div class="w-out" id="natO">Every inside PC shares ONE public IP: ${PUB}. Click a button.</div>`;
    const B = el.querySelector('#natB'), O = el.querySelector('#natO');
    const draw = () => { B.innerHTML = rows.map(r => `<tr><td><code>${r[0]}</code></td><td><code>${r[1]}</code></td><td><code>${r[2]}</code></td></tr>`).join('') + (fwd ? `<tr style="background:var(--coral-soft)"><td><code>${PCS.C}:3389</code></td><td><code>${PUB}:3389</code> (static forward)</td><td>anyone</td></tr>` : '') || ''; if (!rows.length && !fwd) B.innerHTML = '<tr><td colspan="3">(empty: nothing has gone out yet)</td></tr>'; };
    el.querySelectorAll('[data-o]').forEach(b => b.onclick = () => {
      const [pc, dst, name] = b.dataset.o.split('|'); const sp = 40000 + rnd(20000), pp = next++;
      rows.push([`${PCS[pc]}:${sp}`, `${PUB}:${pp}`, dst]); draw();
      O.textContent = `PC ${pc} → ${name}\nBefore NAT: src ${PCS[pc]}:${sp} → ${dst}\nAfter NAT:  src ${PUB}:${pp} → ${dst}\nThe website only ever sees ${PUB}. The router remembers the mapping in its table.`;
    });
    el.querySelector('#natR').onclick = () => {
      if (!rows.length) { O.textContent = 'Nothing went out yet, so there is nothing to reply to.'; return; }
      const r = rows[rows.length - 1];
      O.textContent = `Reply arrives: ${r[2]} → ${r[1]}\nRouter looks up ${r[1]} in its table → rewrites destination to ${r[0]} and delivers it inside. ✅`;
    };
    el.querySelector('#natS').onclick = () => {
      O.textContent = fwd ? `😈 ${'198.51.100.23'} → ${PUB}:3389\nA port forward exists, so the router sends it straight to PC C's Remote Desktop.\n⚠️ The whole internet can now try passwords on PC C. Shodan will list it within hours. This is how a lot of ransomware gets in.` : `😈 198.51.100.23 → ${PUB}:3389\nNo table entry matches (nobody inside started this conversation) → dropped. 🛡\nThat's why NAT hides inside PCs, but it is not a real firewall: it doesn't inspect what goes out.`;
    };
    el.querySelector('#natF').onclick = e => { fwd = !fwd; e.target.textContent = fwd ? 'Remove the port forward' : 'Add port forward 3389 → PC C'; draw(); O.textContent = fwd ? 'Port forward added: anything hitting 203.0.113.5:3389 goes to PC C. Now try the stranger again.' : 'Port forward removed.'; };
    draw();
  };

  /* 8. Port grid grouped by purpose */
  W.portgrid = el => {
    const P = window.ATLAS.ports || [];
    const groups = [...new Set(P.map(p => p[3]))];
    let g = 'All';
    el.classList.add('widget');
    el.innerHTML = `${head('The port map', 'tap a port')}<div class="w-row" id="pgG"></div><div class="pg" id="pgP"></div><div class="osi-info" id="pgI">Tap a port to see what it is, how attackers use it and its secure replacement.</div>`;
    const G = el.querySelector('#pgG'), Pp = el.querySelector('#pgP'), I = el.querySelector('#pgI');
    const draw = () => {
      G.innerHTML = ['All', ...groups].map(x => `<button class="w-btn ${x === g ? 'on' : ''}" data-g="${x}">${x}</button>`).join('');
      G.querySelectorAll('button').forEach(b => b.onclick = () => { g = b.dataset.g; draw(); });
      const list = P.filter(p => g === 'All' || p[3] === g);
      Pp.innerHTML = list.map(p => `<button class="pg-chip ${/TCP\/UDP/.test(p[1]) ? 'both' : p[1] === 'UDP' ? 'udp' : 'tcp'}" data-p="${p[0]}"><b>${p[0]}</b><span>${esc(p[2])}</span></button>`).join('');
      Pp.querySelectorAll('button').forEach(b => b.onclick = () => { const p = P.find(x => x[0] === +b.dataset.p); I.innerHTML = `<b>${p[0]}/${p[1]} · ${esc(p[2])}</b> <span class="chip">${esc(p[3])}</span><br>${esc(p[4])}.${p[5] ? `<br><b>Attackers look for:</b> ${esc(p[5])}` : ''}${p[6] ? `<br><b>Safer option:</b> ${esc(p[6])}` : ''}`; });
    };
    draw();
    const lg = document.createElement('p'); lg.className = 'w-small'; lg.innerHTML = 'Colour key: <span class="pg-key tcp">TCP</span> <span class="pg-key udp">UDP</span> <span class="pg-key both">both</span>'; el.appendChild(lg);
  };

  /* 9. Port lookup (number or service name), replaces the round 1 version */
  W.ports = el => {
    const P = window.ATLAS.ports || [];
    el.classList.add('widget');
    el.innerHTML = `${head('Port lookup', 'number or name')}<div class="w-row"><input class="w-in" value="445" aria-label="Port number or service name" style="width:200px"><span class="w-small">Try 22, 3389, "dns", "rdp", "mysql"</span></div><div class="w-out"></div>`;
    const inp = el.querySelector('input'), out = el.querySelector('.w-out');
    const go = () => {
      const v = inp.value.trim().toLowerCase(); if (!v) { out.textContent = 'Type a port or a service.'; return; }
      const hits = /^\d+$/.test(v) ? P.filter(p => p[0] === +v) : P.filter(p => p[2].toLowerCase().includes(v) || p[4].toLowerCase().includes(v)).slice(0, 4);
      out.textContent = hits.length ? hits.map(p => `Port ${p[0]}/${p[1]}: ${p[2]}\n  ${p[4]}${p[5] ? `\n  Attackers look for: ${p[5]}` : ''}${p[6] ? `\n  Safer option: ${p[6]}` : ''}`).join('\n\n') : /^\d+$/.test(v) ? `Port ${v}: not in the list. Run: nmap -sV -p ${v} <target> to ask the service itself.` : 'No match. Try another name.';
    };
    inp.oninput = go; go();
  };

  /* 10. Port quiz game */
  W.portquiz = el => {
    const core = [21, 22, 23, 25, 53, 67, 69, 80, 88, 110, 123, 139, 143, 161, 389, 443, 445, 514, 636, 993, 995, 1433, 3306, 3389, 5432, 5900, 8080];
    const P = (window.ATLAS.ports || []).filter(p => core.includes(p[0]));
    let i = 0, score = 0, streak = 0, best = 0, cur = null;
    try { best = +localStorage.getItem('ceh-atlas-portbest') || 0; } catch (e) {}
    el.classList.add('widget');
    el.innerHTML = `${head('Port quiz: 10 rounds', 'game')}<div class="w-row"><span class="w-small" id="pqS"></span></div><div class="osi-info" id="pqQ"></div><div class="opts" id="pqO"></div><div class="w-row"><button class="w-btn on" id="pqN" hidden>Next ▶</button></div>`;
    const S = el.querySelector('#pqS'), Q = el.querySelector('#pqQ'), O = el.querySelector('#pqO'), N = el.querySelector('#pqN');
    const stat = () => S.textContent = `Round ${Math.min(i + 1, 10)}/10 · Score ${score} · Streak ${streak}🔥 · Best ${best}/10`;
    const ask = () => {
      if (i >= 10) {
        if (score > best) { best = score; try { localStorage.setItem('ceh-atlas-portbest', best); } catch (e) {} }
        Q.innerHTML = `<b>Finished: ${score}/10.</b> ${score >= 9 ? 'Interview-ready! 🏆' : score >= 6 ? 'Good. Play again to lock them in.' : 'Keep going, repetition wins here.'}`;
        O.innerHTML = ''; N.hidden = false; N.textContent = 'Play again'; stat(); return;
      }
      const p = pick(P), mode = rnd(2);
      const wrong = []; while (wrong.length < 3) { const w = pick(P); if (w !== p && !wrong.includes(w) && w[2] !== p[2]) wrong.push(w); }
      const opts = [p, ...wrong].sort(() => Math.random() - .5);
      cur = { p, mode };
      Q.innerHTML = mode ? `Which port does <b>${esc(p[2])}</b> use?` : `What normally runs on port <b>${p[0]}</b>?`;
      O.innerHTML = opts.map(o => `<button class="opt" data-v="${o[0]}">${mode ? `${o[0]}/${o[1]}` : esc(o[2])}</button>`).join('');
      O.querySelectorAll('.opt').forEach(b => b.onclick = () => {
        if (cur.done) return; cur.done = true;
        const ok = +b.dataset.v === p[0];
        O.querySelectorAll('.opt').forEach(x => { x.disabled = true; if (+x.dataset.v === p[0]) x.classList.add('right'); });
        if (ok) { score++; streak++; } else { b.classList.add('wrong'); streak = 0; }
        Q.innerHTML += `<br><span class="w-small">${ok ? '✅' : '❌'} ${p[0]}/${p[1]} = ${esc(p[2])}: ${esc(p[4])}</span>`;
        i++; N.hidden = false; N.textContent = i >= 10 ? 'See result' : 'Next ▶'; stat();
      });
      N.hidden = true; stat();
    };
    N.onclick = () => { if (i >= 10 && !O.innerHTML) { i = 0; score = 0; streak = 0; } ask(); };
    ask();
  };

  /* 11. ACL tester (first match wins + implicit deny) */
  W.acl = el => {
    const base = [
      { a: 'permit', p: 'tcp', s: 'any', d: '10.0.0.10', port: 443, note: 'HTTPS to the web server' },
      { a: 'permit', p: 'tcp', s: 'any', d: '10.0.0.10', port: 80, note: 'HTTP to the web server' },
      { a: 'permit', p: 'udp', s: 'any', d: '10.0.0.53', port: 53, note: 'DNS to the DNS server' },
      { a: 'deny', p: 'tcp', s: 'any', d: 'any', port: 23, note: 'no Telnet anywhere' },
      { a: 'deny', p: 'ip', s: '203.0.113.66', d: 'any', port: null, note: 'block a known attacker', bad: true },
      { a: 'permit', p: 'icmp', s: 'any', d: 'any', port: null, note: 'allow ping' }
    ];
    let rules = base.slice(), fixed = false, t = [];
    el.classList.add('widget');
    el.innerHTML = `${head('ACL 110 on the internet-facing interface', 'send packets')}
      <div class="w-row"><label class="w-small">From <select class="w-in" id="acS"><option value="198.51.100.7">198.51.100.7 (customer)</option><option value="203.0.113.66">203.0.113.66 (known attacker)</option></select></label>
      <label class="w-small">To <select class="w-in" id="acD"><option value="10.0.0.10">10.0.0.10 (web)</option><option value="10.0.0.53">10.0.0.53 (DNS)</option><option value="10.0.0.20">10.0.0.20 (file server)</option></select></label>
      <label class="w-small">Proto <select class="w-in" id="acP"><option>tcp</option><option>udp</option><option>icmp</option></select></label>
      <label class="w-small">Port <select class="w-in" id="acO"><option>443</option><option>80</option><option>53</option><option>22</option><option>23</option><option>445</option><option>3389</option></select></label>
      <button class="w-btn on" id="acGo">Send packet</button></div>
      <div class="acl" id="acL"></div><div class="w-out" id="acR">Pick a packet and send it. The router checks the lines from top to bottom.</div>
      <div class="w-row"><button class="w-btn" id="acF">Move the attacker deny to the top</button></div>`;
    const L = el.querySelector('#acL'), Rr = el.querySelector('#acR');
    const txt = r => `${r.a.padEnd(6)} ${r.p.padEnd(4)} ${r.s === 'any' ? 'any' : 'host ' + r.s} ${r.d === 'any' ? 'any' : 'host ' + r.d}${r.port ? ' eq ' + r.port : ''}`;
    const draw = (hl = -1, hit = -1) => {
      L.innerHTML = rules.map((r, i) => `<div class="acl-l ${i === hit ? (r.a === 'permit' ? 'hit-p' : 'hit-d') : i < hl ? 'seen' : i === hl ? 'now' : ''}"><span>${(i + 1) * 10}</span><code>${esc(txt(r))}</code><small>${esc(r.note)}</small></div>`).join('') + `<div class="acl-l implicit ${hit === rules.length ? 'hit-d' : ''}"><span>—</span><code>deny   ip   any any</code><small>implicit, invisible, always last</small></div>`;
    };
    const match = (r, k) => (r.p === 'ip' || r.p === k.p) && (r.s === 'any' || r.s === k.s) && (r.d === 'any' || r.d === k.d) && (r.port == null || (k.p !== 'icmp' && r.port === k.port));
    el.querySelector('#acGo').onclick = () => {
      t.forEach(clearTimeout); t = [];
      const k = { s: el.querySelector('#acS').value, d: el.querySelector('#acD').value, p: el.querySelector('#acP').value, port: +el.querySelector('#acO').value };
      let hit = rules.findIndex(r => match(r, k)); if (hit < 0) hit = rules.length;
      const steps = Math.min(hit, rules.length);
      for (let i = 0; i <= steps; i++) t.push(setTimeout(() => draw(i, i === steps ? hit : -1), i * 280));
      t.push(setTimeout(() => {
        const r = rules[hit], allowed = r && r.a === 'permit';
        Rr.textContent = `${k.p.toUpperCase()} ${k.s} → ${k.d}${k.p !== 'icmp' ? ':' + k.port : ''}\n${hit === rules.length ? 'No line matched → implicit deny. ❌ DROPPED' : `Line ${(hit + 1) * 10} matched first → ${allowed ? '✅ PERMITTED' : '❌ DENIED'} (${r.note}). Lines below it are never checked.`}` + (allowed && k.s === '203.0.113.66' ? '\n⚠️ The known attacker got through! The deny line exists, but a permit line above it matched first. Click "Move the attacker deny to the top".' : '');
      }, steps * 280 + 120));
    };
    el.querySelector('#acF').onclick = e => {
      fixed = !fixed;
      rules = fixed ? [base[4], ...base.filter((x, i) => i !== 4)] : base.slice();
      e.target.textContent = fixed ? 'Put it back (broken order)' : 'Move the attacker deny to the top';
      draw(); Rr.textContent = fixed ? 'Fixed: specific deny first, then the general permits. Send the attacker packet again.' : 'Back to the broken order.';
    };
    draw();
  };

  /* 12. Mini Cisco IOS simulator */
  W.ios = el => {
    const st = { host: 'R1', mode: 'user', iface: null, saved: false, secret: false, ints: { 'GigabitEthernet0/0': { ip: null, mask: null, up: false }, 'GigabitEthernet0/1': { ip: '10.0.0.1', mask: '255.255.255.252', up: true } }, done: {} };
    const tasks = [['priv', 'Enter privileged mode (`enable`)'], ['conf', 'Enter global config (`configure terminal`)'], ['int', 'Go into interface G0/0 (`interface g0/0`)'], ['ip', 'Give it 192.168.1.1 with mask 255.255.255.0'], ['up', 'Turn it on (`no shutdown`)'], ['verify', 'Check it with `show ip interface brief` (or `do show ip int brief`)'], ['save', 'Save the config (`copy running-config startup-config` or `wr`)']];
    el.classList.add('widget');
    el.innerHTML = `${head('Cisco router terminal', 'type commands')}<div class="ios-wrap"><div class="term ios"><div class="term-bar"><i></i><i></i><i></i><span>console · R1</span></div><div class="term-body" id="ioB"></div><div class="ios-in"><span id="ioP"></span><input id="ioI" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="IOS command"></div></div>
      <div class="ios-tasks"><b>Your mission</b><ol id="ioT"></ol><p class="w-small">Type <code>?</code> for help. Short forms work: <code>en</code>, <code>conf t</code>, <code>int g0/0</code>, <code>sh ip int br</code>, <code>no shut</code>.</p></div></div>`;
    const B = el.querySelector('#ioB'), Pr = el.querySelector('#ioP'), I = el.querySelector('#ioI'), T = el.querySelector('#ioT');
    const short = n => n.replace('GigabitEthernet', 'G');
    const prompt = () => st.host + (st.mode === 'user' ? '>' : st.mode === 'priv' ? '#' : st.mode === 'conf' ? '(config)#' : '(config-if)#');
    const out = (cmd, text) => { B.insertAdjacentHTML('beforeend', `<div class="t-line">${esc(prompt0)}${esc(cmd)}</div>${text ? `<div class="t-out">${esc(text)}</div>` : ''}`); B.scrollTop = B.scrollHeight; };
    let prompt0 = prompt();
    const tick = k => { if (!st.done[k]) { st.done[k] = true; drawTasks(); } };
    const drawTasks = () => { T.innerHTML = tasks.map(([k, d]) => `<li class="${st.done[k] ? 'ok' : ''}">${st.done[k] ? '✅ ' : ''}${d.replace(/`([^`]+)`/g, '<code>$1</code>')}</li>`).join('') + (tasks.every(([k]) => st.done[k]) ? '<li class="ok fin">🎉 Mission complete. That is a real CCNA lab task.</li>' : ''); };
    const ab = (tok, word, min = 1) => tok && tok.length >= min && word.startsWith(tok.toLowerCase());
    const brief = () => 'Interface              IP-Address      OK? Method Status                Protocol\n' + Object.entries(st.ints).map(([n, v]) => `${n.padEnd(23)}${(v.ip || 'unassigned').padEnd(16)}YES ${(v.ip ? 'manual' : 'unset').padEnd(7)}${(v.up ? 'up' : 'administratively down').padEnd(22)}${v.up ? 'up' : 'down'}`).join('\n');
    const run = () => {
      let conf = `!\nhostname ${st.host}\n!\n` + (st.secret ? 'enable secret 9 $9$mZ0xL...hashed\n!\n' : '');
      Object.entries(st.ints).forEach(([n, v]) => { conf += `interface ${n}\n${v.ip ? ` ip address ${v.ip} ${v.mask}\n` : ' no ip address\n'}${v.up ? '' : ' shutdown\n'}!\n`; });
      return 'Building configuration...\n\nCurrent configuration : 812 bytes\n' + conf + 'ip route 0.0.0.0 0.0.0.0 10.0.0.2\n!\nline vty 0 4\n transport input ssh\n!\nend';
    };
    const routes = () => {
      let r = 'Codes: L - local, C - connected, S - static, O - OSPF, * - candidate default\n\nGateway of last resort is 10.0.0.2 to network 0.0.0.0\n\nS*    0.0.0.0/0 [1/0] via 10.0.0.2\n';
      Object.entries(st.ints).forEach(([n, v]) => { if (v.ip && v.up) { const c = v.mask.split('.').reduce((a, x) => a + (+x).toString(2).split('1').length - 1, 0); const net = n2ip((ip2n(v.ip) & maskN(c)) >>> 0); r += `C     ${net}/${c} is directly connected, ${n}\nL     ${v.ip}/32 is directly connected, ${n}\n`; } });
      return r;
    };
    const help = { user: 'enable, ping, show, exit', priv: 'configure terminal, copy running-config startup-config, write, ping, show (ip interface brief | running-config | ip route | version), disable', conf: 'hostname, interface, enable secret, do <command>, exit, end', iface: 'ip address <ip> <mask>, no shutdown, shutdown, description, do <command>, exit, end' };
    const exec = (raw) => {
      prompt0 = prompt();
      let line = raw.trim(); if (!line) { out('', ''); return; }
      let tk = line.split(/\s+/), mode = st.mode;
      if (line === '?' || tk[tk.length - 1] === '?') return out(line, `Commands available here: ${help[mode]}`);
      if (ab(tk[0], 'do', 2) && (mode === 'conf' || mode === 'iface')) { tk = tk.slice(1); mode = 'priv'; }
      const t0 = tk[0].toLowerCase();
      const priv = mode !== 'user';
      // show commands
      if (ab(t0, 'show', 2)) {
        if (ab(tk[1], 'ip') && ab(tk[2], 'interface', 3) && ab(tk[3], 'brief', 2)) { if (st.ints['GigabitEthernet0/0'].ip === '192.168.1.1' && st.ints['GigabitEthernet0/0'].up) tick('verify'); return out(line, brief()); }
        if (ab(tk[1], 'running-config', 3) || ab(tk[1], 'run', 3)) return priv ? out(line, run()) : out(line, "% Invalid input detected at '^' marker. (Hint: show running-config needs privileged mode: enable)");
        if (ab(tk[1], 'ip') && ab(tk[2], 'route', 2)) return out(line, routes());
        if (ab(tk[1], 'version', 3)) return out(line, 'Cisco IOS XE Software, Version 17.9.4\nROM: IOS-XE ROMMON\nR1 uptime is 2 hours, 14 minutes\ncisco ISR4321/K9 (1RU) processor with 1795999K/6147K bytes of memory.\n2 Gigabit Ethernet interfaces');
        if (ab(tk[1], 'vlan', 2) || ab(tk[1], 'mac', 2)) return out(line, "% Invalid input detected at '^' marker. (That is a switch command. This lab device is a router.)");
        return out(line, "% Incomplete or invalid show command. Try: show ip interface brief");
      }
      if (ab(t0, 'ping', 2)) {
        const ip = tk[1] || ''; const g0 = st.ints['GigabitEthernet0/0'];
        const local = g0.ip && g0.up && ip.startsWith('192.168.1.') && ip !== g0.ip;
        const ok = local || ip === '10.0.0.2' || ip === '8.8.8.8';
        return out(line, `Type escape sequence to abort.\nSending 5, 100-byte ICMP Echos to ${ip}, timeout is 2 seconds:\n${ok ? '!!!!!\nSuccess rate is 100 percent (5/5), round-trip min/avg/max = 1/2/4 ms' : '.....\nSuccess rate is 0 percent (0/5)'}` + (!ok && ip.startsWith('192.168.1.') ? '\n(G0/0 has no IP or is shut down, so the router cannot reach 192.168.1.x yet.)' : ''));
      }
      const viaDo = mode !== st.mode;
      if (viaDo && (ab(t0, 'configure', 4) || ab(t0, 'disable', 4) || ab(t0, 'enable', 2))) return out(line, "% Invalid input detected at '^' marker. (Use do only for show, ping and write.)");
      if (mode === 'user') {
        if (ab(t0, 'enable', 2)) { st.mode = 'priv'; tick('priv'); return out(line, ''); }
        if (ab(t0, 'exit', 3)) return out(line, 'Press RETURN to get started. (Session closed in a real router.)');
        return out(line, "% Invalid input detected at '^' marker. (In user mode, type: enable)");
      }
      if (mode === 'priv') {
        if (ab(t0, 'exit', 3) && !viaDo) { st.mode = 'user'; return out(line, 'R1 con0 is now available. Press RETURN to get started. (You logged out; type enable again.)'); }
        if (ab(t0, 'configure', 4) && ab(tk[1], 'terminal', 1)) { st.mode = 'conf'; tick('conf'); return out(line, 'Enter configuration commands, one per line.  End with CNTL/Z.'); }
        if ((ab(t0, 'copy', 2) && ab(tk[1], 'running-config', 3) && ab(tk[2], 'startup-config', 3)) || ab(t0, 'write', 2)) { st.saved = true; tick('save'); return out(line, 'Destination filename [startup-config]?\nBuilding configuration...\n[OK]'); }
        if (ab(t0, 'disable', 4)) { st.mode = 'user'; return out(line, ''); }
        if (ab(t0, 'enable', 2)) return out(line, '');
        return out(line, "% Invalid input detected at '^' marker.");
      }
      // config modes
      if (ab(t0, 'exit', 3)) { st.mode = st.mode === 'iface' ? 'conf' : 'priv'; return out(line, ''); }
      if (ab(t0, 'end', 3)) { st.mode = 'priv'; return out(line, ''); }
      if (ab(t0, 'hostname', 4) && tk[1]) { st.host = tk[1].slice(0, 20); return out(line, ''); }
      if (ab(t0, 'enable', 2) && ab(tk[1], 'secret', 2) && tk[2]) { st.secret = true; return out(line, ''); }
      if (ab(t0, 'interface', 3) && tk[1]) {
        const m = tk.slice(1).join('').toLowerCase().match(/^(g|gi|gig|gigabitethernet)(0\/[01])$/);
        if (!m) return out(line, "% Invalid input detected at '^' marker. (This router has g0/0 and g0/1.)");
        st.iface = 'GigabitEthernet' + m[2]; st.mode = 'iface'; if (m[2] === '0/0') tick('int'); return out(line, '');
      }
      if (st.mode === 'iface') {
        const it = st.ints[st.iface];
        if (ab(t0, 'ip') && ab(tk[1], 'address', 2)) {
          const okIp = /^\d{1,3}(\.\d{1,3}){3}$/;
          if (!okIp.test(tk[2] || '') || !okIp.test(tk[3] || '')) return out(line, '% Incomplete command. Usage: ip address 192.168.1.1 255.255.255.0');
          it.ip = tk[2]; it.mask = tk[3];
          if (st.iface.endsWith('0/0') && tk[2] === '192.168.1.1' && tk[3] === '255.255.255.0') tick('ip');
          return out(line, '');
        }
        if (ab(t0, 'no') && ab(tk[1], 'shutdown', 4)) { const was = it.up; it.up = true; if (st.iface.endsWith('0/0')) tick('up'); return out(line, was ? '' : `%LINK-3-UPDOWN: Interface ${st.iface}, changed state to up\n%LINEPROTO-5-UPDOWN: Line protocol on Interface ${st.iface}, changed state to up`); }
        if (ab(t0, 'shutdown', 4)) { it.up = false; return out(line, `%LINK-5-CHANGED: Interface ${st.iface}, changed state to administratively down`); }
        if (ab(t0, 'description', 4)) return out(line, '');
      }
      return out(line, "% Invalid input detected at '^' marker. Type ? for help.");
    };
    const hist = []; let hp = 0;
    I.onkeydown = e => {
      if (e.key === 'Enter') { const v = I.value; if (v.trim()) { hist.push(v); hp = hist.length; } exec(v); I.value = ''; Pr.textContent = prompt(); }
      else if (e.key === 'ArrowUp' && hist.length) { hp = Math.max(0, hp - 1); I.value = hist[hp]; e.preventDefault(); }
      else if (e.key === 'ArrowDown' && hist.length) { hp = Math.min(hist.length, hp + 1); I.value = hist[hp] || ''; e.preventDefault(); }
    };
    B.innerHTML = '<div class="t-out">R1 con0 is now available\n\nPress RETURN to get started.\n</div>';
    Pr.textContent = prompt(); drawTasks();
    el.querySelector('.ios').onclick = () => I.focus({ preventScroll: true });
  };
})();
