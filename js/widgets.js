/* Interactive widgets. Each takes a container element and draws itself. */
(() => {
  const W = window.ATLAS.widgets;
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const head = (t, k = 'try it') => `<div class="w-h"><b>${t}</b><span>${k}</span></div>`;

  /* 1. Five phases of hacking as a route */
  W.phases = el => {
    const P = [
      ['Recon', 'Footprinting', 'Collect public info: domains, staff, emails, tech used. Mostly silent.', 'M02', '#0d7a6a'],
      ['Scanning', 'Scan + enumerate', 'Knock on doors: which hosts are alive, which ports are open, which users and shares exist.', 'M03-M05', '#2856b8'],
      ['Gain access', 'Exploit', 'Use a weakness (bad password, unpatched bug, phishing) to get in.', 'M06-M15', '#c8402f'],
      ['Maintain', 'Persistence', 'Stay in: backdoors, new accounts, scheduled tasks. Testers prove it, then remove it.', 'M06-M07', '#6b3fb8'],
      ['Clear tracks', 'Cover up', 'Delete logs, hide files. Ethical hackers only document that it was possible.', 'M06', '#c26a00']
    ];
    el.classList.add('widget');
    el.innerHTML = `${head('The 5 phases of a hack', 'tap a stop')}
      <svg viewBox="0 0 520 170" role="img" aria-label="Five phases of hacking as a route">
        <path d="${P.map((p, i) => { const x = 50 + i * 105, y = i % 2 ? 50 : 120; if (!i) return `M${x} ${y}`; const px = 50 + (i - 1) * 105, py = (i - 1) % 2 ? 50 : 120, mx = (px + x) / 2; return `C${mx} ${py} ${mx} ${y} ${x} ${y}`; }).join(' ')}" fill="none" stroke="currentColor" stroke-opacity=".25" stroke-width="10" stroke-linecap="round"/>
        ${P.map((p, i) => { const x = 50 + i * 105, y = i % 2 ? 50 : 120; return `<g class="ph" data-i="${i}" style="cursor:pointer" tabindex="0" role="button" aria-label="${p[0]}"><circle cx="${x}" cy="${y}" r="17" fill="${p[4]}"/><text x="${x}" y="${y + 5}" text-anchor="middle" font-size="14" font-weight="700" fill="#fff" font-family="Fira Code">${i + 1}</text><text x="${x}" y="${i % 2 ? y - 28 : y + 38}" text-anchor="middle" font-size="14" font-weight="700" fill="currentColor" font-family="Bricolage Grotesque">${p[0]}</text></g>`; }).join('')}
      </svg><div class="osi-info" id="phInfo"></div>`;
    const info = el.querySelector('#phInfo');
    const show = i => { const p = P[i]; info.innerHTML = `<b style="color:${p[4]}">${i + 1}. ${p[0]}</b> · ${p[1]} <span class="chip">${p[3]}</span><br>${p[2]}`; };
    el.querySelectorAll('.ph').forEach(g => { g.onclick = () => show(+g.dataset.i); g.onkeydown = e => { if (e.key === 'Enter') show(+g.dataset.i); }; });
    show(0);
  };

  /* 2. OSI model */
  W.osi = el => {
    const L = [
      [7, 'Application', '#f2a541', 'What the user\'s apps speak.', 'HTTP, HTTPS, DNS, SMTP, FTP, SSH', 'Browser, email client', 'SQL injection, XSS, phishing pages'],
      [6, 'Presentation', '#f6c26b', 'Translate, compress, encrypt data so both sides understand it.', 'TLS/SSL, JPEG, ASCII, MP4', 'Encryption libraries', 'SSL stripping, weak ciphers'],
      [5, 'Session', '#f7d58f', 'Open, keep and close a conversation.', 'NetBIOS, RPC, SMB sessions', 'Login sessions', 'Session hijacking'],
      [4, 'Transport', '#57d3b5', 'Break data into segments, number them, deliver reliably (TCP) or fast (UDP). Ports live here.', 'TCP, UDP', 'Firewall rules by port', 'SYN flood, port scanning'],
      [3, 'Network', '#7ea4ff', 'Find the path between networks using IP addresses.', 'IP, ICMP, routing', 'Router', 'IP spoofing, ping flood'],
      [2, 'Data link', '#a7bfff', 'Move frames inside one local network using MAC addresses.', 'Ethernet, ARP, Wi-Fi (802.11)', 'Switch', 'ARP poisoning, MAC flooding'],
      [1, 'Physical', '#c9b6ff', 'Raw bits as electricity, light or radio.', 'Cables, fibre, radio waves', 'Hub, cable, antenna', 'Wire tapping, jamming']
    ];
    el.classList.add('widget');
    el.innerHTML = `${head('OSI model explorer', 'click a layer')}<p class="w-small">Memory trick (top to bottom): <b>A</b>ll <b>P</b>eople <b>S</b>eem <b>T</b>o <b>N</b>eed <b>D</b>ata <b>P</b>rocessing.</p>
      <div class="osi">${L.map((l, i) => `<button data-i="${i}" style="background:${l[2]}"><span>L${l[0]}</span><span>${l[1]}</span><small>${l[4].split(',')[0]}</small></button>`).join('')}</div><div class="osi-info"></div>`;
    const info = el.querySelector('.osi-info');
    const show = i => { const l = L[i]; info.innerHTML = `<b>Layer ${l[0]} · ${l[1]}</b><br>${l[3]}<br><b>Protocols:</b> ${l[4]}<br><b>Device / example:</b> ${l[5]}<br><b>Attacks here:</b> ${l[6]}`; };
    el.querySelectorAll('.osi button').forEach(b => b.onclick = () => show(+b.dataset.i)); show(0);
  };

  /* 3. TCP handshake & scan behaviour */
  W.handshake = el => {
    const S = {
      normal: { t: 'Normal connection (3-way handshake)', p: [['C', 'SYN'], ['S', 'SYN/ACK'], ['C', 'ACK'], ['C', 'data…']], n: 'Like a phone call: "Hello?" "Hello, I hear you!" "Great, let\'s talk."' },
      syn: { t: 'Nmap SYN scan (-sS), port OPEN', p: [['C', 'SYN'], ['S', 'SYN/ACK'], ['C', 'RST']], n: 'Nmap hangs up before finishing. Port is open, and many old apps never log it. Called a "half-open" or stealth scan.' },
      closed: { t: 'Scan hits a CLOSED port', p: [['C', 'SYN'], ['S', 'RST/ACK']], n: 'The server says "nobody lives here". Closed, but the host is alive.' },
      filtered: { t: 'Scan hits a FILTERED port', p: [['C', 'SYN'], ['X', '…no reply (firewall dropped it)']], n: 'Silence or an ICMP "unreachable" means a firewall is in the way. Nmap marks it filtered.' },
      flood: { t: 'SYN flood (DoS)', p: [['C', 'SYN (fake IP)'], ['S', 'SYN/ACK → nowhere'], ['C', 'SYN (fake IP)'], ['S', 'SYN/ACK → nowhere'], ['C', 'SYN ×10,000'], ['X', 'server table full: real users refused']], n: 'The attacker never sends the final ACK, so the server keeps waiting with half-open slots until it runs out. Fix: SYN cookies, rate limits.' }
    };
    el.classList.add('widget');
    el.innerHTML = `${head('TCP handshake playground', 'animate')}<div class="w-row">${Object.entries(S).map(([k, v], i) => `<button class="w-btn ${i ? '' : 'on'}" data-k="${k}">${v.t.split(' (')[0].replace('Nmap ', '')}</button>`).join('')}</div>
      <div class="hs"><svg viewBox="0 0 520 260"></svg></div><p class="w-small" id="hsN"></p>`;
    const svg = el.querySelector('svg'), note = el.querySelector('#hsN');
    let timers = [];
    const play = k => {
      timers.forEach(clearTimeout); timers = [];
      const s = S[k];
      svg.innerHTML = `<defs>${['2856b8', '0d7a6a'].map(c => `<marker id="ar${c}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z" fill="#${c}"/></marker>`).join('')}</defs>
        <rect x="10" y="10" width="90" height="34" rx="8" fill="#2856b8"/><text x="55" y="32" text-anchor="middle" fill="#fff" font-size="13" font-weight="700">You / Nmap</text>
        <rect x="420" y="10" width="90" height="34" rx="8" fill="#0d7a6a"/><text x="465" y="32" text-anchor="middle" fill="#fff" font-size="13" font-weight="700">Server</text>
        <line x1="55" y1="44" x2="55" y2="255" stroke="currentColor" stroke-opacity=".25" stroke-dasharray="4 4"/><line x1="465" y1="44" x2="465" y2="255" stroke="currentColor" stroke-opacity=".25" stroke-dasharray="4 4"/>`;
      s.p.forEach(([who, lab], i) => timers.push(setTimeout(() => {
        const y = 66 + i * 32, ns = 'http://www.w3.org/2000/svg';
        const g = document.createElementNS(ns, 'g'); g.setAttribute('class', 'fade');
        const fromX = who === 'S' ? 460 : 60, toX = who === 'S' ? 60 : 460;
        const col = who === 'X' ? '#c8402f' : who === 'S' ? '#0d7a6a' : '#2856b8';
        g.innerHTML = who === 'X' ? `<text x="260" y="${y + 4}" text-anchor="middle" font-size="13" fill="${col}" font-weight="700">${esc(lab)}</text>`
          : `<line x1="${fromX}" y1="${y}" x2="${toX}" y2="${y + 14}" stroke="${col}" stroke-width="2.5" marker-end="url(#ar${col.slice(1)})"/><text x="260" y="${y + 2}" text-anchor="middle" font-size="13" font-weight="700" fill="${col}" font-family="Fira Code">${esc(lab)}</text>`;
        svg.appendChild(g);
      }, 450 * i)));
      note.textContent = s.n;
    };
    el.querySelectorAll('[data-k]').forEach(b => b.onclick = () => { el.querySelectorAll('[data-k]').forEach(x => x.classList.toggle('on', x === b)); play(b.dataset.k); });
    play('normal');
  };

  /* 4. Nmap scan picker */
  W.nmap = el => {
    const T = [
      ['-sS', 'SYN (stealth)', 'SYN → SYN/ACK means open → you send RST', 'Default when you are root. Fast, quieter.', 'Medium', true],
      ['-sT', 'TCP connect', 'Full handshake', 'Default without root. Logged by the target.', 'High', false],
      ['-sU', 'UDP', 'Empty UDP packet. No reply = open|filtered; ICMP port unreachable = closed', 'Slow. Finds DNS 53, SNMP 161, DHCP 67.', 'Medium', true],
      ['-sX', 'Xmas', 'FIN+PSH+URG flags "lit up like a tree". No reply = open|filtered, RST = closed', 'Works on Linux/Unix, not Windows (Windows answers RST to all).', 'Low', true],
      ['-sN', 'NULL', 'No flags at all. Same logic as Xmas.', 'Firewall evasion trick.', 'Low', true],
      ['-sF', 'FIN', 'Only FIN flag. Same logic as Xmas.', 'Firewall evasion trick.', 'Low', true],
      ['-sA', 'ACK', 'ACK → RST back = unfiltered; nothing = filtered', 'Does NOT find open ports. Maps firewall rules.', 'Low', true],
      ['-sn', 'Ping sweep', 'ICMP echo + TCP 443/80 probes, no port scan', 'Who is alive on the network?', 'Low', false],
      ['-sV', 'Version detection', 'Talks to the service and reads its banner', 'Tells you "Apache 2.4.49", which you can search for CVEs.', 'High', false],
      ['-O', 'OS detection', 'Studies TTL, window size and TCP options', 'Needs root. Guesses Windows vs Linux etc.', 'Medium', true],
      ['-A', 'Aggressive', '-O + -sV + default scripts + traceroute', 'Lots of info, very noisy.', 'Very high', true],
      ['-sI', 'Idle / zombie', 'Uses a third "zombie" host\'s IP ID counter', 'Your IP never touches the target. Classic exam question.', 'Very low', true]
    ];
    el.classList.add('widget');
    el.innerHTML = `${head('Nmap scan picker', 'pick a flag')}<div class="w-row">${T.map((t, i) => `<button class="w-btn ${i ? '' : 'on'}" data-i="${i}">${t[0]}</button>`).join('')}</div><div class="w-out"></div>`;
    const out = el.querySelector('.w-out');
    const show = i => { const t = T[i]; out.textContent = `$ ${t[5] ? 'sudo ' : ''}nmap ${t[0]} 10.10.10.5\n\nName:      ${t[1]}\nHow:       ${t[2]}\nWhy use:   ${t[3]}\nNoise:     ${t[4]}\nNeeds root: ${t[5] ? 'yes' : 'no'}`; };
    el.querySelectorAll('[data-i]').forEach(b => b.onclick = () => { el.querySelectorAll('[data-i]').forEach(x => x.classList.toggle('on', x === b)); show(+b.dataset.i); });
    show(0);
  };

  /* 5. Subnet calculator */
  W.subnet = el => {
    el.classList.add('widget');
    el.innerHTML = `${head('Subnet calculator', 'type an IP/CIDR')}<div class="w-row"><input class="w-in" value="192.168.1.77/24" aria-label="IP address with CIDR" style="flex:1;max-width:260px"><span class="w-small">Try /24, /26, /30, /16</span></div><div class="w-out"></div>`;
    const inp = el.querySelector('input'), out = el.querySelector('.w-out');
    const toIp = n => [24, 16, 8, 0].map(s => (n >>> s) & 255).join('.');
    const calc = () => {
      const m = inp.value.trim().match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})\/(\d{1,2})$/);
      if (!m || m.slice(1, 5).some(x => +x > 255) || +m[5] > 32) { out.textContent = 'Format: 192.168.1.77/24'; return; }
      const ip = ((+m[1] << 24) | (+m[2] << 16) | (+m[3] << 8) | +m[4]) >>> 0, c = +m[5];
      const mask = c === 0 ? 0 : (0xFFFFFFFF << (32 - c)) >>> 0, net = (ip & mask) >>> 0, bc = (net | (~mask >>> 0)) >>> 0;
      const hosts = c >= 31 ? (c === 32 ? 1 : 2) : Math.pow(2, 32 - c) - 2;
      const priv = /^(10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/.test(toIp(ip));
      out.textContent = `Subnet mask : ${toIp(mask)}\nNetwork     : ${toIp(net)}\nFirst host  : ${toIp(c >= 31 ? net : net + 1)}\nLast host   : ${toIp(c >= 31 ? bc : bc - 1)}\nBroadcast   : ${toIp(bc)}\nUsable hosts: ${hosts.toLocaleString()}\nType        : ${priv ? 'Private (inside a home/office, not on the internet)' : 'Public / other'}\n\nNmap would scan this whole range with:  nmap -sn ${toIp(net)}/${c}`;
    };
    inp.oninput = calc; calc();
  };

  /* 6. Port lookup */
  W.ports = el => {
    const P = { 20: ['FTP data', 'TCP'], 21: ['FTP', 'TCP', 'Anonymous login, clear-text passwords'], 22: ['SSH', 'TCP', 'Brute force with Hydra'], 23: ['Telnet', 'TCP', 'Clear-text, sniffable'], 25: ['SMTP', 'TCP', 'User enumeration (VRFY), spoofed mail'], 53: ['DNS', 'TCP/UDP', 'Zone transfer, DNS tunnelling'], 67: ['DHCP', 'UDP', 'DHCP starvation, rogue DHCP'], 69: ['TFTP', 'UDP', 'No authentication'], 80: ['HTTP', 'TCP', 'Web attacks: SQLi, XSS'], 88: ['Kerberos', 'TCP/UDP', 'Kerberoasting, AS-REP roasting'], 110: ['POP3', 'TCP', 'Clear-text mail login'], 123: ['NTP', 'UDP', 'Amplification DDoS, enumeration'], 135: ['MS RPC', 'TCP', 'Windows enumeration'], 137: ['NetBIOS name', 'UDP', 'nbtstat enumeration'], 139: ['NetBIOS session', 'TCP', 'Shares, null sessions'], 143: ['IMAP', 'TCP', 'Mail login'], 161: ['SNMP', 'UDP', 'Default "public" community string'], 162: ['SNMP trap', 'UDP'], 389: ['LDAP', 'TCP/UDP', 'Active Directory enumeration'], 443: ['HTTPS', 'TCP', 'Web attacks over TLS, weak ciphers'], 445: ['SMB', 'TCP', 'EternalBlue (WannaCry), relay attacks'], 500: ['IKE / IPsec VPN', 'UDP'], 514: ['Syslog', 'UDP', 'Log injection'], 636: ['LDAPS', 'TCP'], 993: ['IMAPS', 'TCP'], 1433: ['MS SQL', 'TCP', 'Default sa password, SQLi pivot'], 1521: ['Oracle DB', 'TCP'], 2049: ['NFS', 'TCP', 'World-readable shares'], 3306: ['MySQL', 'TCP', 'Weak root password'], 3389: ['RDP', 'TCP', 'Brute force, BlueKeep'], 5432: ['PostgreSQL', 'TCP'], 5900: ['VNC', 'TCP', 'No/weak password'], 5985: ['WinRM', 'TCP', 'Remote PowerShell with stolen creds'], 6379: ['Redis', 'TCP', 'Often no password'], 8080: ['HTTP alt / proxy', 'TCP', 'Admin panels, Tomcat manager'], 27017: ['MongoDB', 'TCP', 'Open databases leaking data'] };
    el.classList.add('widget');
    el.innerHTML = `${head('Port lookup', 'type a number')}<div class="w-row"><input class="w-in" value="445" inputmode="numeric" aria-label="Port number" style="width:120px"><span class="w-small">Ports 0-1023 are "well known". Try 22, 53, 161, 3389.</span></div><div class="w-out"></div>`;
    const inp = el.querySelector('input'), out = el.querySelector('.w-out');
    const go = () => { const p = P[+inp.value]; out.textContent = p ? `Port ${inp.value}: ${p[0]}  (${p[1]})\nAttackers look for: ${p[2] || 'misconfiguration and old versions'}` : `Port ${inp.value || '?'}: not in the quick list. Run: nmap -sV -p ${inp.value || 'PORT'} <target> to ask the service itself.`; };
    inp.oninput = go; go();
  };

  /* 7. SQL injection simulator (runs only in your browser) */
  W.sqli = el => {
    el.classList.add('widget');
    el.innerHTML = `${head('SQL injection login simulator', 'safe sandbox')}<p class="w-small">A fake login page. Watch how your typing becomes part of the database question. Try the username <code>admin' -- </code> or <code>' OR '1'='1</code>.</p>
      <div class="w-row"><input class="w-in" id="su" placeholder="username" aria-label="username" value="sandeep"><input class="w-in" id="sp" placeholder="password" aria-label="password" value="hello123"></div>
      <div class="w-row"><button class="w-btn on" data-m="bad">Vulnerable code</button><button class="w-btn" data-m="good">Fixed code (parameterised)</button></div>
      <div class="w-out" id="sq"></div><div class="osi-info" id="sr"></div>`;
    let mode = 'bad';
    const u = el.querySelector('#su'), p = el.querySelector('#sp'), q = el.querySelector('#sq'), r = el.querySelector('#sr');
    const run = () => {
      const uv = u.value, pv = p.value;
      if (mode === 'good') {
        q.textContent = `query = "SELECT * FROM users WHERE user = ? AND pass = ?"\nparams = [${JSON.stringify(uv)}, ${JSON.stringify(pv)}]`;
        const ok = uv === 'sandeep' && pv === 'hello123';
        r.innerHTML = ok ? '✅ Logged in as <b>sandeep</b> (correct password).' : '🛡 Login failed. The database treats your input as plain text, so quotes and dashes have no power. This is the real fix.';
        return;
      }
      q.textContent = `SELECT * FROM users WHERE user = '${uv}' AND pass = '${pv}'`;
      const s = uv + "' AND pass = '" + pv;
      const comment = /'\s*(--|#)/.test(uv);
      const orTrue = /'\s*or\s*('?\s*(\w+)\s*'?\s*=\s*'?\s*\2|true|1\s*=\s*1|'1'='1)/i.test(uv) || /'\s*or\s*('?\s*(\w+)\s*'?\s*=\s*'?\s*\2|'1'='1|1=1)/i.test(pv);
      const broken = (s.split("'").length - 1) % 2 === 1 && !comment;
      if (comment) { const name = (uv.split("'")[0] || 'first user'); r.innerHTML = `🚨 <b>Bypassed!</b> Everything after <code>--</code> is a comment, so the password check is deleted. Logged in as <b>${esc(name)}</b> without a password.`; }
      else if (orTrue) r.innerHTML = '🚨 <b>Bypassed!</b> <code>OR \'1\'=\'1\'</code> is always true, so the database returns every row and the app logs you in as the first user (usually admin).';
      else if (broken) r.innerHTML = '⚠️ <b>Database error.</b> Your extra quote broke the query. Real attackers use exactly this error to confirm a site is injectable.';
      else r.innerHTML = uv === 'sandeep' && pv === 'hello123' ? '✅ Logged in normally.' : '❌ Wrong username or password.';
    };
    [u, p].forEach(x => x.oninput = run);
    el.querySelectorAll('[data-m]').forEach(b => b.onclick = () => { mode = b.dataset.m; el.querySelectorAll('[data-m]').forEach(x => x.classList.toggle('on', x === b)); run(); });
    run();
  };

  /* 8. Crypto lab: encoding vs encryption vs hashing */
  W.crypto = el => {
    el.classList.add('widget');
    el.innerHTML = `${head('Encode · Encrypt · Hash', 'type anything')}<div class="w-row"><input class="w-in" value="Attack at dawn" style="flex:1" aria-label="text"><label class="w-small">Caesar shift <input type="range" min="1" max="25" value="3" aria-label="Caesar shift"> <b class="sh">3</b></label></div>
      <div class="w-out"></div><p class="w-small">Change one letter and watch the SHA-256 hash change completely (the "avalanche effect"). Base64 is NOT security: anyone can decode it.</p>`;
    const inp = el.querySelector('input.w-in'), rng = el.querySelector('input[type=range]'), out = el.querySelector('.w-out'), sh = el.querySelector('.sh');
    const caesar = (t, k) => t.replace(/[a-z]/gi, c => { const b = c <= 'Z' ? 65 : 97; return String.fromCharCode((c.charCodeAt(0) - b + k) % 26 + b); });
    const go = async () => {
      const t = inp.value, k = +rng.value; sh.textContent = k;
      let b64 = ''; try { b64 = btoa(unescape(encodeURIComponent(t))); } catch (e) { b64 = '?'; }
      let hash = '(needs https, works once hosted on GitHub Pages)';
      if (window.crypto && crypto.subtle) { const d = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(t)); hash = [...new Uint8Array(d)].map(x => x.toString(16).padStart(2, '0')).join(''); }
      out.textContent = `Original    : ${t}\nCaesar (+${k}) : ${caesar(t, k)}      ← encryption: needs the key (${k}) to undo\nBase64      : ${b64}      ← encoding: no key, just a format\nSHA-256     : ${hash}\n              ← hashing: one-way fingerprint, cannot be reversed`;
    };
    inp.oninput = go; rng.oninput = go; go();
  };

  /* 9. Phishing spotter */
  W.phish = el => {
    const F = [
      ['From: "HDFC Bank Security" &lt;alerts@hdfc-secure-verify.co&gt;', 'Look-alike domain. The real bank never uses "secure-verify.co".'],
      ['URGENT: Your account will be blocked in 2 hours', 'Fake urgency. Pressure stops you from thinking.'],
      ['Dear Customer', 'Generic greeting. Your bank knows your name.'],
      ['https://hdfc.bank-kyc-update.in/login', 'Hover the link: the real domain is "bank-kyc-update.in", not your bank.'],
      ['enter your Debit card PIN and OTP', 'No real bank ever asks for PIN or OTP by email.'],
      ['KYC_Form.pdf.exe', 'Double extension. It is a program pretending to be a PDF.']
    ];
    el.classList.add('widget');
    el.innerHTML = `${head('Spot the phish', 'find 6 red flags')}
      <div class="mail"><button class="flag" data-i="0">${F[0][0]}</button><br>Subject: <button class="flag" data-i="1">${F[1][0]}</button><br><br><button class="flag" data-i="2">${F[2][0]}</button>,<br>We noticed unusual activity. To avoid suspension, verify now at <button class="flag" data-i="3">${F[3][0]}</button> and <button class="flag" data-i="4">${F[4][0]}</button> to confirm it is you.<br><br>Attachment: 📎 <button class="flag" data-i="5">${F[5][0]}</button><br><br>Regards,<br>Security Team</div>
      <p class="w-small"><b id="pc">0</b>/6 found. Click anything suspicious.</p><div class="osi-info" id="pi">Start clicking the parts of the email that feel wrong.</div>`;
    const found = new Set();
    el.querySelectorAll('.flag').forEach(b => b.onclick = () => { const i = +b.dataset.i; found.add(i); b.classList.add('found'); el.querySelector('#pc').textContent = found.size; el.querySelector('#pi').innerHTML = `🚩 ${F[i][1]}` + (found.size === 6 ? '<br><b>All 6 found! In a SOC you would now report it, block the domain and search who else received it.</b>' : ''); });
  };

  /* 10. Password strength */
  W.password = el => {
    const common = ['password', '123456', '12345678', 'qwerty', 'admin', 'welcome', 'iloveyou', 'password@123', 'admin@123', 'india@123', 'letmein', 'abc123', '111111', 'p@ssw0rd'];
    el.classList.add('widget');
    el.innerHTML = `${head('How fast can it be cracked?', 'type a fake password')}<input class="w-in" value="Sandeep@123" style="width:100%" aria-label="password to test"><div class="meter"><i></i></div><div class="w-out"></div><p class="w-small">Estimate for an offline attack on a fast hash (MD5/NTLM) with one modern GPU, about 100 billion guesses per second. Never type your real password into any website.</p>`;
    const inp = el.querySelector('input'), bar = el.querySelector('.meter i'), out = el.querySelector('.w-out');
    const fmt = s => s < 1 ? 'instantly' : s < 60 ? Math.round(s) + ' seconds' : s < 3600 ? Math.round(s / 60) + ' minutes' : s < 86400 ? Math.round(s / 3600) + ' hours' : s < 31536000 ? Math.round(s / 86400) + ' days' : s < 31536000 * 1e6 ? Math.round(s / 31536000).toLocaleString() + ' years' : 'longer than the universe will care';
    const go = () => {
      const p = inp.value; let set = 0;
      if (/[a-z]/.test(p)) set += 26; if (/[A-Z]/.test(p)) set += 26; if (/\d/.test(p)) set += 10; if (/[^a-zA-Z0-9]/.test(p)) set += 33;
      const bits = p.length * Math.log2(set || 1);
      const isCommon = common.includes(p.toLowerCase()) || /^[A-Z][a-z]+[@#!$][0-9]{2,4}$/.test(p);
      const secs = isCommon ? 0.001 : Math.pow(2, bits) / 2 / 1e11;
      const pct = isCommon ? 5 : Math.min(100, bits / 90 * 100);
      bar.style.width = pct + '%'; bar.style.background = pct < 40 ? '#c8402f' : pct < 70 ? '#c26a00' : '#0d7a6a';
      out.textContent = `Length: ${p.length}   Character pool: ${set}   Entropy: ~${Math.round(bits)} bits\nTime to crack: ${fmt(secs)}${isCommon ? '\n⚠ Matches a common pattern (Name@123 style or a top-list password). Wordlists like rockyou.txt and rules in Hashcat try these first.' : ''}\n\nTip: a long passphrase like "mango-river-kettle-91" beats "S@nd33p!"`;
    };
    inp.oninput = go; go();
  };

  /* 11. Cloud shared responsibility */
  W.shared = el => {
    const layers = ['Data & access', 'Application', 'Runtime / OS', 'Virtual network', 'Servers & storage', 'Physical datacenter'];
    const own = { 'On-prem': [1, 1, 1, 1, 1, 1], IaaS: [1, 1, 1, 1, 0, 0], PaaS: [1, 1, 0, 0, 0, 0], SaaS: [1, 0, 0, 0, 0, 0] };
    const ex = { 'On-prem': 'Your own server room', IaaS: 'AWS EC2, Azure VMs', PaaS: 'AWS Lambda, Azure App Service', SaaS: 'Gmail, Microsoft 365, Salesforce' };
    el.classList.add('widget');
    el.innerHTML = `${head('Who secures what?', 'shared responsibility')}<div class="share"><div class="h"></div>${Object.keys(own).map(k => `<div class="h">${k}</div>`).join('')}
      ${layers.map((l, i) => `<div class="lbl">${l}</div>${Object.keys(own).map(k => `<div class="${own[k][i] ? 'you' : 'cp'}">${own[k][i] ? 'You' : 'Cloud'}</div>`).join('')}`).join('')}</div>
      <p class="w-small" style="margin-top:10px">Examples: ${Object.entries(ex).map(([k, v]) => `<b>${k}</b> = ${v}`).join(' · ')}.<br>Notice the top row: <b>your data and who can access it is ALWAYS your job</b>. That is why most cloud breaches are customer misconfigurations, not AWS being hacked.</p>`;
  };

  /* 12. Wi-Fi security timeline */
  W.wifi = el => {
    const R = [['WEP', '1999', 'Broken. RC4 + 24-bit IV repeats. Cracked in minutes with aircrack-ng.', '#c8402f', 8], ['WPA', '2003', 'TKIP stop-gap. Deprecated.', '#c26a00', 30], ['WPA2-PSK', '2004', 'AES-CCMP. Safe if the passphrase is strong; weak ones fall to handshake capture + dictionary. KRACK (2017) needed patches.', '#c26a00', 65], ['WPA2-Enterprise', '2004', 'Each user logs in with their own account via RADIUS (802.1X). Used in offices.', '#0d7a6a', 80], ['WPA3', '2018', 'SAE "Dragonfly" handshake stops offline dictionary attacks. Use it when devices support it.', '#0d7a6a', 95]];
    el.classList.add('widget');
    el.innerHTML = `${head('Wi-Fi security, oldest to newest', 'timeline')}${R.map(r => `<div style="margin:8px 0"><b>${r[0]}</b> <span class="chip">${r[1]}</span><div class="meter"><i style="width:${r[4]}%;background:${r[3]}"></i></div><span class="w-small">${r[2]}</span></div>`).join('')}`;
  };
})();
