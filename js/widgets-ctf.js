/* CTF route widgets: platform picker, account set-up checklist, VPN/AttackBox troubleshooter,
   practice room (a pretend TryHackMe room that works offline), mini Jeopardy CTF with a decoder,
   and the "I'm stuck" helper. Progress for the checklist and the mini CTF is kept in localStorage
   ('ceh-atlas-ctf'). Flags here are for learning only; checking happens in the browser. */
(() => {
  const W = window.ATLAS.widgets;
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const ic = s => esc(s).replace(/`([^`]+)`/g, '<code>$1</code>').replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>')
    .replace(/\[([^\]]+)\]\((https:[^)\s]+)\)/g, '<a href="$2" target="_blank" rel="noopener">$1</a>').replace(/\[([^\]]+)\]\((#\/[^)\s]*)\)/g, '<a href="$2">$1</a>');
  const head = (t, k = 'try it') => `<div class="w-h"><b>${t}</b><span>${k}</span></div>`;
  const LS = 'ceh-atlas-ctf';
  const store = { get() { try { return JSON.parse(localStorage.getItem(LS)) || {}; } catch (e) { return {}; } }, set(o) { try { localStorage.setItem(LS, JSON.stringify(o)); } catch (e) {} } };
  const norm = s => String(s || '').trim().replace(/\s+/g, ' ');

  /* 1. Which platform should I start with? */
  W.ctfPicker = el => {
    el.classList.add('widget', 'ctf-w');
    const st = { goal: 'soc', time: 'mid', pay: 'free' };
    const PLAT = {
      thm1: ['TryHackMe: Pre Security', 'https://tryhackme.com', 'Networking, Linux and Windows basics in guided rooms. Free account is enough to start.'],
      thm2: ['TryHackMe: Cyber Security 101', 'https://tryhackme.com', 'The main beginner path: tools, web, defensive basics.'],
      soc1: ['TryHackMe: SOC Level 1', 'https://tryhackme.com', 'Phishing, Wireshark, Splunk, Windows logs: the SOC L1 job in rooms.'],
      jpt: ['TryHackMe: Jr Penetration Tester', 'https://tryhackme.com', 'Nmap, Burp Suite, web bugs and privilege escalation for VAPT.'],
      bandit: ['OverTheWire: Bandit', 'https://overthewire.org/wargames/bandit/', 'Linux command line as a game over SSH. 100% free.'],
      pico: ['picoCTF: picoGym', 'https://picoctf.org', 'Beginner Jeopardy puzzles, open all year. 100% free.'],
      ps: ['PortSwigger Web Security Academy', 'https://portswigger.net/web-security', 'Free web hacking labs. Start with SQL injection "Apprentice" labs.'],
      cd: ['CyberDefenders', 'https://cyberdefenders.org', 'Blue-team investigations: logs, traffic, memory. Easy labs first.'],
      btlo: ['Blue Team Labs Online', 'https://blueteamlabs.online', 'Investigations and incident response puzzles.'],
      htb: ['Hack The Box: Starting Point', 'https://www.hackthebox.com', 'Real-feeling machines with guidance. Do it after a month of TryHackMe.'],
      ctftime: ['CTFtime', 'https://ctftime.org', 'Calendar of live competitions. Join one beginner event a month.']
    };
    const plan = () => {
      const g = st.goal, t = st.time, paid = st.pay === 'paid';
      let ids = g === 'soc' ? ['thm1', 'thm2', 'soc1', 'cd'] : g === 'vapt' ? ['thm1', 'thm2', 'jpt', 'ps'] : ['thm1', 'bandit', 'thm2', 'pico'];
      if (t === 'high') ids = ids.concat(g === 'soc' ? ['btlo', 'ctftime'] : g === 'vapt' ? ['htb', 'ctftime'] : ['ctftime']);
      if (t === 'low') ids = ids.slice(0, 3);
      return ids;
    };
    const draw = () => {
      const ids = plan(), paid = st.pay === 'paid';
      el.innerHTML = head('Which platform should I start with?', 'picker') + `
        <div class="ctf-pick"><div><b>My goal</b><div class="w-row">${[['soc', 'SOC L1 analyst'], ['vapt', 'Junior VAPT / pentester'], ['unsure', 'Not sure yet']].map(([v, l]) => `<button class="w-btn ${st.goal === v ? 'on' : ''}" data-k="goal" data-v="${v}">${l}</button>`).join('')}</div></div>
        <div><b>Time per week</b><div class="w-row">${[['low', 'Under 3 hours'], ['mid', '3 to 7 hours'], ['high', 'More than 7 hours']].map(([v, l]) => `<button class="w-btn ${st.time === v ? 'on' : ''}" data-k="time" data-v="${v}">${l}</button>`).join('')}</div></div>
        <div><b>Budget</b><div class="w-row">${[['free', 'Free only'], ['paid', 'Can pay a little']].map(([v, l]) => `<button class="w-btn ${st.pay === v ? 'on' : ''}" data-k="pay" data-v="${v}">${l}</button>`).join('')}</div></div></div>
        <ol class="ctf-route">${ids.map(id => { const [n, u, d] = PLAT[id]; return `<li><a href="${u}" target="_blank" rel="noopener"><b>${esc(n)}</b></a><span>${esc(d)}</span></li>`; }).join('')}</ol>
        <p class="w-small">${paid ? 'Paying: TryHackMe Premium is the best value once you study 5+ hours a week (whole paths, unlimited AttackBox). Pick annual billing or a student discount if you can; prices differ by country.' : 'Free only: everything above works on free accounts. On TryHackMe, use the AttackBox for an hour a day, or your own Kali with the free VPN for unlimited time (lesson CTF 2.1).'} ${st.time === 'low' ? 'With little time, finish one platform before adding the next.' : ''}</p>`;
      el.querySelectorAll('[data-k]').forEach(b => b.onclick = () => { st[b.dataset.k] = b.dataset.v; draw(); });
    };
    draw();
  };

  /* 2. Account set-up checklist (saved) */
  W.ctfAccount = el => {
    el.classList.add('widget', 'ctf-w');
    const ITEMS = [
      ['email', 'Signed up with a personal email I will keep for years'],
      ['handle', 'Picked one professional username to use on every platform, GitHub and LinkedIn'],
      ['pwd', 'Used a long, unique password saved in a password manager'],
      ['mfa', 'Turned on two-factor authentication (authenticator app)'],
      ['free', 'Stayed on the free plan for the first month'],
      ['public', 'Made my profile public and added my LinkedIn or GitHub link'],
      ['notes', 'Created one notes folder for CTFs (one page per room)'],
      ['vpn', 'Know where my VPN file is, and will never share it'],
      ['first', 'Joined my first room (TryHackMe Pre Security or Cyber Security 101)']
    ];
    const draw = () => {
      const o = store.get(), done = o.acct || {}, n = ITEMS.filter(([k]) => done[k]).length;
      el.innerHTML = head('Account set-up checklist', 'saved on this device') + `<div class="ctf-bar"><i style="width:${Math.round(n / ITEMS.length * 100)}%"></i></div>
        <p class="w-small">${n === ITEMS.length ? '🎉 All set. Your accounts are ready for recruiters to see.' : `${n} of ${ITEMS.length} done.`}</p>
        <ul class="ctf-check">${ITEMS.map(([k, t]) => `<li><label><input type="checkbox" data-k="${k}"${done[k] ? ' checked' : ''}> <span>${esc(t)}</span></label></li>`).join('')}</ul>`;
      el.querySelectorAll('input[data-k]').forEach(c => c.onchange = () => { const s = store.get(); s.acct = s.acct || {}; if (c.checked) s.acct[c.dataset.k] = 1; else delete s.acct[c.dataset.k]; store.set(s); draw(); });
    };
    draw();
  };

  /* 3. Connection troubleshooter */
  W.ctfVpn = el => {
    el.classList.add('widget', 'ctf-w');
    const PROBS = [
      ['noping', 'The target IP does not answer', ['Wait 2 to 3 minutes after **Start Machine**; machines boot slowly.', 'Check you are connected: AttackBox open, or your OpenVPN window shows **Initialization Sequence Completed** and `ip a show tun0` shows an address.', 'Copy the **current** Target IP from the top of the room; it changes on every restart.', 'Many machines ignore ping on purpose. Scan anyway with `nmap -Pn <IP>`.']],
      ['tun', 'OpenVPN shows an error and stops', ['Run it with `sudo`: `sudo openvpn yourname.ovpn`.', 'Make sure only **one** VPN runs. Close other VPN apps (office VPN, free VPN apps) and any other OpenVPN windows: `sudo killall openvpn`.', 'Download a **fresh** config from the Access page; try another server region there.', 'On college or office Wi-Fi, VPNs are sometimes blocked. Try mobile hotspot.']],
      ['slow', 'Connected, but pages and scans are very slow', ['Switch to a closer VPN server on the Access page and download the new file.', 'Scan fewer ports first (`nmap -sV <IP>`), then all ports later.', 'Close video streaming and big downloads.', 'Or use the AttackBox, which sits inside the lab.']],
      ['attackbox', 'The AttackBox is black, frozen or stopped', ['Refresh the browser tab; give it a minute.', 'Free accounts get about **1 hour a day** of AttackBox on TryHackMe. When it runs out, use your own Kali with the VPN.', 'Use split view or full screen with the buttons on the AttackBox panel.', 'Anything saved on the AttackBox is wiped when it stops. Keep notes in your own notes app.']],
      ['closed', 'It worked, then everything stopped', ['Did you close the terminal running OpenVPN? That ends the tunnel. Start it again and leave the window open.', 'Did the machine timer run out? Start the machine again (new IP!) or press **Add 1 hour** next time.', 'Laptop went to sleep? Reconnect the VPN.']],
      ['windows', 'I only have Windows', ['Easiest: use the **AttackBox** in your browser.', 'For unlimited time: install **VirtualBox** and the ready-made **Kali** VM (steps in this lesson), then use the VPN inside Kali.', 'Windows can run the OpenVPN app, but room tools and commands expect Linux.']]
    ];
    let cur = PROBS[0][0];
    const draw = () => {
      const p = PROBS.find(x => x[0] === cur);
      el.innerHTML = head('Can\'t reach the machine? Fix it', 'troubleshooter') + `<div class="w-row ctf-probs">${PROBS.map(([k, t]) => `<button class="w-btn ${k === cur ? 'on' : ''}" data-p="${k}">${esc(t)}</button>`).join('')}</div>
        <ol class="ctf-fix">${p[2].map(x => `<li>${ic(x)}</li>`).join('')}</ol><p class="w-small">Still stuck after these? Ask in the platform's official Discord with what you tried, and never post your VPN file.</p>`;
      el.querySelectorAll('[data-p]').forEach(b => b.onclick = () => { cur = b.dataset.p; draw(); });
    };
    draw();
  };

  /* 4. Practice room: a pretend TryHackMe room, fully offline */
  W.ctfFlow = el => {
    el.classList.add('widget', 'ctf-w');
    const IP = '10.10.' + (20 + Math.floor(Math.random() * 200)) + '.' + (2 + Math.floor(Math.random() * 250));
    const st = { done: {}, machine: 0, box: false, src: false };
    const TASKS = [
      { id: 't1', h: 'Task 1 · Introduction', body: 'Welcome! In this room you scan a web server and find a hidden flag. Read, then mark this task complete.', q: 'I have read the introduction', none: true },
      { id: 't2', h: 'Task 2 · Start the machine', body: 'Press **Start Machine** and wait for the Target IP. Then press **Start AttackBox** (or connect your own VPN).', q: 'Machine and AttackBox started', machine: true },
      { id: 't3', h: 'Task 3 · Scan it', body: 'Run `nmap -sV <Target IP>` on the AttackBox (press the button to run it). **How many ports are open?**', q: 'How many ports are open?', ans: ['2'], fmt: '*', scan: true },
      { id: 't4', h: 'Task 4 · Know the service', body: 'Read the VERSION column of the scan. **Which web server software runs on port 80?**', q: 'Web server software on port 80', ans: ['apache', 'apache httpd'], fmt: '******' },
      { id: 't5', h: 'Task 5 · Find the flag', body: 'Open the website on port 80. The page looks empty, but developers leave notes in the page code. **View the page source** and submit the flag.', q: 'Flag', ans: ['THM{v13w_th3_s0urc3}'], fmt: 'THM{*****************}', exact: true, web: true }
    ];
    const unlocked = i => i === 0 || st.done[TASKS[i - 1].id];
    const draw = () => {
      const all = TASKS.every(t => st.done[t.id]);
      el.innerHTML = head('Practice room: "First Light"', 'offline room') + `
        <div class="ctf-room"><div class="ctf-top"><span class="ctf-ip">${st.machine === 2 ? `Target IP: <code>${IP}</code>` : st.machine === 1 ? 'Machine starting… <span class="cb-dots"><i></i><i></i><i></i></span>' : 'Machine not started'}</span>
          <span class="ctf-prog">${Object.keys(st.done).length}/${TASKS.length} tasks</span></div>
          ${TASKS.map((t, i) => {
            const open = unlocked(i), ok = st.done[t.id];
            return `<section class="ctf-task ${ok ? 'ok' : ''} ${open ? '' : 'locked'}"><h5>${ok ? '✓ ' : ''}${esc(t.h)}</h5>${open ? `<p>${ic(t.body)}</p>
              ${t.machine && !ok ? `<div class="w-row"><button class="btn small" data-act="start"${st.machine ? ' disabled' : ''}>▶ Start Machine</button><button class="btn small ghost" data-act="box"${st.machine < 2 || st.box ? ' disabled' : ''}>Start AttackBox</button></div>` : ''}
              ${t.scan ? `<div class="w-row"><button class="btn small ghost" data-act="scan"${st.scan ? ' disabled' : ''}>Run nmap on the AttackBox</button></div>${st.scan ? `<pre class="w-out">root@attackbox:~# nmap -sV ${IP}\nStarting Nmap\nPORT   STATE SERVICE VERSION\n22/tcp open  ssh     OpenSSH 8.9p1 Ubuntu\n80/tcp open  http    Apache httpd 2.4.52 ((Ubuntu))\nNmap done: 1 IP address (1 host up) scanned</pre>` : ''}` : ''}
              ${t.web ? `<div class="ctf-browser"><div class="ctf-url">http://${IP}/</div>${st.src ? `<pre class="w-out">&lt;html&gt;\n  &lt;head&gt;&lt;title&gt;Coming soon&lt;/title&gt;&lt;/head&gt;\n  &lt;body&gt;\n    &lt;h1&gt;Coming soon&lt;/h1&gt;\n    &lt;!-- note to self: remove before launch: ${esc('THM{v13w_th3_s0urc3}')} --&gt;\n  &lt;/body&gt;\n&lt;/html&gt;</pre>` : '<div class="ctf-page"><h4>Coming soon</h4></div>'}
                <div class="w-row"><button class="btn small ghost" data-act="src">${st.src ? 'Back to the page' : 'View page source (Ctrl+U)'}</button></div></div>` : ''}
              ${t.none && !ok ? `<div class="w-row"><span class="w-small">No answer needed</span><button class="btn small" data-act="ok" data-t="${t.id}">Complete</button></div>` : ''}
              ${t.ans && !ok ? `<div class="w-row ctf-ans"><input class="w-in" data-in="${t.id}" placeholder="Answer format: ${esc(t.fmt)}" aria-label="${esc(t.q)}" spellcheck="false" autocomplete="off"><button class="btn small" data-act="check" data-t="${t.id}">Submit</button><span class="w-small" data-msg="${t.id}"></span></div>` : ''}
              ${ok && t.ans ? `<p class="w-small ctf-good">Correct ✓</p>` : ''}` : '<p class="w-small">🔒 Finish the task above first.</p>'}</section>`;
          }).join('')}
          ${all ? '<div class="ctf-win">🎉 Room complete! On the real site this adds points and keeps your daily streak alive. Lesson learned: <b>always view the page source</b>.</div>' : ''}</div>`;
      el.querySelectorAll('[data-act]').forEach(b => b.onclick = () => {
        const a = b.dataset.act;
        if (a === 'ok') { st.done[b.dataset.t] = 1; draw(); }
        if (a === 'start') { st.machine = 1; draw(); setTimeout(() => { st.machine = 2; draw(); }, 1800); }
        if (a === 'box') { st.box = true; st.done.t2 = 1; draw(); }
        if (a === 'scan') { st.scan = true; draw(); }
        if (a === 'src') { st.src = !st.src; draw(); }
        if (a === 'check') {
          const t = TASKS.find(x => x.id === b.dataset.t), v = norm(el.querySelector(`[data-in="${t.id}"]`).value);
          const good = t.ans.some(x => (t.exact ? v === x : v.toLowerCase() === x.toLowerCase()));
          if (good) { st.done[t.id] = 1; draw(); return; }
          const m = el.querySelector(`[data-msg="${t.id}"]`);
          m.textContent = t.exact && v && v.toLowerCase() === t.ans[0].toLowerCase() ? 'Almost: flags are case-sensitive. Copy it exactly.' : t.exact && v && !/^THM\{.*\}$/.test(v) ? 'Submit the whole flag, including THM{ and }.' : 'Not quite. Look again at the output.';
        }
      });
      el.querySelectorAll('[data-in]').forEach(inp => inp.addEventListener('keydown', e => { if (e.key === 'Enter') el.querySelector(`[data-act="check"][data-t="${inp.dataset.in}"]`).click(); }));
    };
    draw();
  };

  /* 5. Mini Jeopardy CTF with a small decoder */
  W.ctfMini = el => {
    el.classList.add('widget', 'ctf-w');
    const CH = [
      { id: 'b64', cat: 'Crypto', pts: 10, t: 'Packed, not locked', q: 'Decode this: `Q1RGe2I0c2U2NF9pc19ub3RfZW5jcnlwdGlvbn0=`', flag: 'CTF{b4se64_is_not_encryption}', hint: 'Letters, digits and an `=` at the end. Try "From Base64" in the decoder below.', how: 'It is **Base64**. In Linux: `echo Q1RG... | base64 -d`. In CyberChef: From Base64.' },
      { id: 'rot', cat: 'Crypto', pts: 10, t: 'Shifted letters', q: 'Decode this: `PGS{ebg13_vf_whfg_n_fuvsg}`', flag: 'CTF{rot13_is_just_a_shift}', hint: 'The shape `XXX{...}` looks like a flag with every letter moved. Try ROT13.', how: '**ROT13** moves each letter 13 places. P→C, G→T, S→F gives CTF.' },
      { id: 'hex', cat: 'Crypto', pts: 15, t: 'Only 0-9 and a-f', q: 'Decode this: `4354467b6865785f69735f6a7573745f62797465737d`', flag: 'CTF{hex_is_just_bytes}', hint: 'Pairs of hex digits are bytes. `43` is the letter C.', how: '**Hex**: `echo 4354... | xxd -r -p`, or CyberChef From Hex.' },
      { id: 'magic', cat: 'Forensics', pts: 15, t: 'Wrong name', q: 'A file called `holiday.txt` won\'t open. Its first bytes are `89 50 4E 47 0D 0A 1A 0A`. What type of file is it really? (answer: the file extension, like `jpg`)', flag: 'png', loose: true, hint: 'Bytes 2 to 4 are hex for three letters. Decode `50 4E 47`.', how: 'Those are the **magic bytes** of a PNG image (`50 4E 47` = "PNG"). The `file` command reads them for you. Rename it to `.png` and look at the picture.' },
      { id: 'hash', cat: 'Crypto', pts: 20, t: 'A fingerprint', q: '`5f4dcc3b5aa765d61d8327deb882cf99` is the MD5 hash of a very common password. Which password?', flag: 'password', loose: true, hint: '32 hex characters = MD5. Hash databases (like CrackStation) know common passwords. Or guess the most common password in the world.', how: 'MD5 of `password`. Hashes can\'t be decoded, but weak passwords are already in giant lookup tables. That is why real systems need **salted, slow** hashes and strong passwords.' },
      { id: 'src', cat: 'Web', pts: 20, t: 'Nothing to see here', q: 'The page below looks empty. Find the flag.', flag: 'CTF{c0mm3nts_4r3_publ1c}', web: true, hint: 'Browsers hide HTML comments, but anyone can read the page source.', how: 'Press **Ctrl+U** (view source) on real sites. Developers sometimes leave notes, passwords or flags in comments.' }
    ];
    const solved = () => (store.get().mini || {});
    const decode = (op, s) => {
      try {
        if (op === 'b64') return decodeURIComponent(escape(atob(s.trim())));
        if (op === 'hex') { const h = s.replace(/[^0-9a-f]/gi, ''); let o = ''; for (let i = 0; i + 1 < h.length; i += 2) o += String.fromCharCode(parseInt(h.slice(i, i + 2), 16)); return o; }
        if (op === 'rot') return s.replace(/[a-z]/gi, c => { const b = c <= 'Z' ? 65 : 97; return String.fromCharCode((c.charCodeAt(0) - b + 13) % 26 + b); });
        if (op === 'enc64') return btoa(unescape(encodeURIComponent(s)));
      } catch (e) { return '⚠ That input does not decode this way. Try another operation.'; }
      return s;
    };
    let showSrc = false;
    const draw = () => {
      const sv = solved(), pts = CH.filter(c => sv[c.id]).reduce((a, c) => a + c.pts, 0), max = CH.reduce((a, c) => a + c.pts, 0);
      el.innerHTML = head('Mini CTF: six beginner puzzles', `${pts}/${max} points`) + `
        <div class="ctf-board">${CH.map(c => `<details class="ctf-ch ${sv[c.id] ? 'ok' : ''}"><summary><span class="chip">${esc(c.cat)}</span><b>${esc(c.t)}</b><span class="ctf-pts">${sv[c.id] ? '✓ ' : ''}${c.pts} pts</span></summary>
          <p>${ic(c.q)}</p>
          ${c.web ? `<div class="ctf-browser"><div class="ctf-url">http://shop.ctf.lab/</div>${showSrc ? `<pre class="w-out">&lt;body&gt;\n  &lt;h1&gt;Welcome&lt;/h1&gt;\n  &lt;!-- TODO remove: CTF{c0mm3nts_4r3_publ1c} --&gt;\n&lt;/body&gt;</pre>` : '<div class="ctf-page"><h4>Welcome</h4></div>'}<div class="w-row"><button class="btn small ghost" data-src>${showSrc ? 'Back to the page' : 'View page source (Ctrl+U)'}</button></div></div>` : ''}
          ${sv[c.id] ? `<p class="ctf-good">Solved ✓ ${ic(c.how)}</p>` : `<div class="w-row ctf-ans"><input class="w-in" data-in="${c.id}" placeholder="${c.loose ? 'Your answer' : 'CTF{...}'}" spellcheck="false" autocomplete="off" aria-label="Answer for ${esc(c.t)}"><button class="btn small" data-go="${c.id}">Submit</button><button class="btn small ghost" data-hint="${c.id}">Hint</button></div><p class="w-small" data-msg="${c.id}"></p>`}
        </details>`).join('')}</div>
        <div class="ctf-dec"><b>Decoder</b> <span class="w-small">(a tiny CyberChef: paste text, pick an operation)</span>
          <textarea class="w-in" id="ctfDecIn" rows="2" spellcheck="false" placeholder="Paste encoded text here"></textarea>
          <div class="w-row">${[['b64', 'From Base64'], ['hex', 'From Hex'], ['rot', 'ROT13'], ['enc64', 'To Base64']].map(([k, l]) => `<button class="w-btn" data-op="${k}">${l}</button>`).join('')}</div>
          <pre class="w-out" id="ctfDecOut">Output appears here.</pre></div>
        ${pts === max ? '<p class="ctf-win">🏆 Full score! Next: try the General Skills puzzles in the picoCTF picoGym.</p>' : ''}
        <div class="w-row"><button class="btn small ghost" data-reset>Reset my score</button></div>`;
      el.querySelectorAll('[data-go]').forEach(b => b.onclick = () => {
        const c = CH.find(x => x.id === b.dataset.go), v = norm(el.querySelector(`[data-in="${c.id}"]`).value);
        const ok = c.loose ? v.toLowerCase().replace(/^\./, '') === c.flag : v === c.flag;
        if (ok) { const s = store.get(); s.mini = s.mini || {}; s.mini[c.id] = 1; store.set(s); draw(); const d = [...el.querySelectorAll('.ctf-ch')][CH.indexOf(c)]; if (d) d.open = true; return; }
        el.querySelector(`[data-msg="${c.id}"]`).textContent = !c.loose && v && v.toLowerCase() === c.flag.toLowerCase() ? 'So close: flags are case-sensitive.' : !c.loose && v && !/^CTF\{.*\}$/.test(v) ? 'Submit the whole flag, CTF{ ... } included.' : 'Not yet. Try the hint or the decoder.';
      });
      el.querySelectorAll('[data-in]').forEach(inp => inp.addEventListener('keydown', e => { if (e.key === 'Enter') el.querySelector(`[data-go="${inp.dataset.in}"]`).click(); }));
      el.querySelectorAll('[data-hint]').forEach(b => b.onclick = () => { const c = CH.find(x => x.id === b.dataset.hint); el.querySelector(`[data-msg="${c.id}"]`).innerHTML = '💡 ' + ic(c.hint); });
      el.querySelectorAll('[data-src]').forEach(b => b.onclick = () => { showSrc = !showSrc; draw(); const d = [...el.querySelectorAll('.ctf-ch')][CH.length - 1]; if (d) d.open = true; });
      el.querySelectorAll('[data-op]').forEach(b => b.onclick = () => { el.querySelector('#ctfDecOut').textContent = decode(b.dataset.op, el.querySelector('#ctfDecIn').value) || '(empty)'; });
      el.querySelector('[data-reset]').onclick = () => { const s = store.get(); s.mini = {}; store.set(s); draw(); };
    };
    draw();
  };

  /* 6. I'm stuck: what to try next */
  W.ctfStuck = el => {
    el.classList.add('widget', 'ctf-w');
    const S = [
      ['reach', 'I can\'t reach the machine', ['Wait 2-3 minutes after Start Machine.', 'Check the VPN (`ip a show tun0`) or that the AttackBox is running.', 'Use the current Target IP; it changes on restart.', 'Scan with `nmap -Pn` in case ping is blocked.', 'More fixes: the troubleshooter in [Your hacking machine](#/l/ctf-machine).']],
      ['scan', 'My scan shows nothing useful', ['Scan **all** ports: `nmap -p- --min-rate 1000 <IP>`, then `-sC -sV` on what you find.', 'Look at versions: search "service version vulnerability".', 'Some rooms use UDP: `sudo nmap -sU --top-ports 50 <IP>`.', 'Re-read the room text: the story often hints at the service.']],
      ['web', 'I found a website, now what?', ['View source (Ctrl+U): comments, hidden links, script files.', 'Visit `/robots.txt` and `/sitemap.xml`.', 'Find hidden folders: `gobuster dir -u http://<IP> -w /usr/share/wordlists/dirb/common.txt`.', 'Open developer tools (F12): cookies, network requests, storage.', 'Note the software (WordPress, a CMS, a version in the footer) and search for known issues.']],
      ['login', 'I found a login page', ['Try the obvious defaults the room hints at (admin/admin) only inside the room.', 'Look for usernames elsewhere: page text, source, files you found.', 'Test for SQL injection carefully: `\' OR 1=1-- -` (lesson [SQL injection](#/l/m15)).', 'Check for "forgot password" or registration features that leak information.']],
      ['shell', 'I got a shell, now what?', ['Who am I and where: `id`, `whoami`, `hostname`, `pwd`.', 'Find the user flag: `find / -name user.txt 2>/dev/null`.', 'Look around: home folders, `/var/www`, config files with passwords.', 'Then start privilege escalation.']],
      ['root', 'I can\'t become root', ['`sudo -l`: what may this user run as root? Look each one up on GTFOBins.', 'SUID programs: `find / -perm -4000 -type f 2>/dev/null`.', 'Scheduled jobs: `cat /etc/crontab`.', 'Passwords reused: try passwords you found for other users (`su username`).', 'Run LinPEAS once you know the manual checks.']],
      ['crypto', 'Weird text or a code', ['Paste it into CyberChef and press **Magic**.', 'Check the shape: `=` at the end (Base64), only 0-9a-f (hex), scrambled words (ROT13 or Caesar).', 'It may be layered: decode, then decode the result again.', 'A 32-character hex string is likely an MD5 hash: crack, don\'t decode.']],
      ['file', 'A file to investigate', ['`file thing` for the real type, `strings thing | less` for readable text.', '`exiftool thing` for hidden details (metadata).', '`binwalk -e thing` to pull out files hidden inside.', 'Images: `steghide extract -sf image.jpg` (try an empty password).']],
      ['blue', 'A blue-team question I can\'t answer', ['Re-read the question: which time window, which host, which user?', 'Search one thing at a time and pivot: IP → user → host → file.', 'Make a timeline of what you know so far.', 'For Windows logs, check the event ID meanings in [Windows event IDs](#/l/soc-winlogs).']]
    ];
    let cur = 'scan';
    const draw = () => {
      const s = S.find(x => x[0] === cur);
      el.innerHTML = head('I\'m stuck: what do I try next?', 'helper') + `<div class="w-row ctf-probs">${S.map(([k, t]) => `<button class="w-btn ${k === cur ? 'on' : ''}" data-s="${k}">${esc(t)}</button>`).join('')}</div>
        <ol class="ctf-fix">${s[2].map(x => `<li>${ic(x)}</li>`).join('')}</ol>
        <p class="w-small">Tried everything for 30 to 45 minutes? Take the room's hint, then read a writeup <b>only up to the next step</b>, close it and carry on yourself.</p>`;
      el.querySelectorAll('[data-s]').forEach(b => b.onclick = () => { cur = b.dataset.s; draw(); });
    };
    draw();
  };
})();
