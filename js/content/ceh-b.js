ATLAS.section({
  id: 'cehB', code: 'LINE 3', color: 'coral', title: 'People & network attacks', short: 'CEH 7-12 · People & networks',
  blurb: 'CEH modules 7-12: malware, sniffing, social engineering, DoS, session hijacking and slipping past defences.',
  lessons: [
  {
    id: 'm07', title: 'Malware threats', tag: 'M07', level: 'Core', time: '20 min', mock: 'soc',
    blocks: [
      { type: 'lead', text: 'Malware is **any program built to harm you**. Think of a house: a virus is a guest who copies your keys for friends, a worm walks door to door on its own, a trojan is a gift box with a thief inside, and ransomware locks every room and sells you the key.' },
      { type: 'cards', title: 'The malware family', items: [
        ['🦠', 'Virus', 'Attaches to files and needs a human to run it. Spreads when the file is shared.'],
        ['🐛', 'Worm', 'Spreads by itself across networks. WannaCry (2017) used SMB port 445.'],
        ['🐴', 'Trojan', 'Looks useful (cracked game, "invoice.pdf.exe") but hides a payload.'],
        ['🐀', 'RAT', 'Remote Access Trojan: full remote control (webcam, keylogging). e.g. njRAT, AsyncRAT.'],
        ['🔐', 'Ransomware', 'Encrypts files and demands crypto. Modern gangs also steal data first (double extortion).'],
        ['👻', 'Fileless', 'Lives only in memory, abuses PowerShell/WMI. No file for antivirus to scan.'],
        ['🕳', 'Rootkit', 'Hides deep in the OS or bootloader to stay invisible.'],
        ['⌨️', 'Keylogger / spyware', 'Records keystrokes, screenshots, passwords.'],
        ['🤖', 'Botnet', 'Thousands of infected devices controlled by one C2 server. Used for DDoS and spam.'],
        ['🍪', 'Infostealer', 'Steals saved browser passwords and session cookies (Lumma, RedLine). Huge in 2024-25.'],
        ['📄', 'Macro / document malware', 'Malicious Office macros or OneNote/ISO/LNK files sent by email.'],
        ['⛏', 'Cryptojacker', 'Secretly mines cryptocurrency on your CPU.']
      ] },
      { type: 'steps', title: 'How malware gets in', items: [
        ['Delivery', 'Phishing email, fake download, USB, malicious ad'], ['Dropper / loader', 'Small program fetches the real payload'], ['Execution', 'User clicks, macro runs, exploit fires'], ['Persistence', 'Run keys, scheduled tasks, services'], ['C2 call-home', 'Talks to the attacker server for orders'], ['Action', 'Encrypt, steal, spread']
      ] },
      { type: 'vs', title: 'Analysing malware', a: { h: 'Static analysis (don\'t run it)', items: ['Hash it and check VirusTotal', '`strings` for URLs, IPs, commands', 'Check PE headers, imports (PEStudio)', 'Look for packing (UPX)'] }, b: { h: 'Dynamic analysis (run it in a sandbox)', items: ['Run in an isolated VM or ANY.RUN', 'Watch processes (Process Monitor)', 'Watch network (Wireshark, FakeNet)', 'Registry and file changes (Regshot)'] } },
      { type: 'term', title: 'First-look triage a SOC analyst does', lines: [
        ['sha256sum invoice.exe', '4b1e...9c2f  invoice.exe', 'Fingerprint. Search this hash on VirusTotal instead of uploading private files.'],
        ['file invoice.exe', 'PE32 executable (GUI) Intel 80386, for MS Windows', 'Named invoice, but it\'s a Windows program.'],
        ['strings -n 8 invoice.exe | grep -Ei "http|\\.onion|powershell"', 'http://203.0.113.66/gate.php\npowershell -enc SQBFAFgA...', 'A C2 URL and encoded PowerShell = strong indicators of compromise (IOCs).']
      ] },
      { type: 'tools', items: [
        ['VirusTotal', 'Checks a file/hash/URL against 70+ antivirus engines.', ''],
        ['ANY.RUN / Hybrid Analysis', 'Online interactive sandboxes.', ''],
        ['PEStudio', 'Static analysis of Windows executables.', ''],
        ['Process Monitor / Process Explorer', 'Sysinternals tools to watch what a program does.', ''],
        ['YARA', 'Write rules that match malware patterns.', 'rule Evil { strings: $a = "gate.php" condition: $a }'],
        ['Ghidra', 'Free reverse engineering tool from the NSA.', '']
      ] },
      { type: 'story', title: 'WannaCry, May 2017', text: 'A worm used the leaked NSA exploit **EternalBlue** against SMBv1 (port 445) and encrypted 200,000+ computers in 150 countries, including UK hospitals. Microsoft had released the patch (MS17-010) two months earlier. Lesson: patching and blocking 445 from the internet would have stopped it.' },
      { type: 'defend', items: ['EDR/antivirus with behaviour detection, not just signatures.', 'Patch fast; disable macros from the internet; block ISO/LNK attachments.', 'Application allow-listing (AppLocker/WDAC).', '3-2-1 backups with one offline copy, tested restores.', 'Least privilege so malware can\'t become admin.'] },
      { type: 'exam', items: ['Virus needs a host file + user action; worm self-replicates.', 'Polymorphic malware changes its code each infection; metamorphic rewrites itself completely.', 'Crypter/packer hides malware from signature AV. Dropper delivers it.'] }
    ],
    quiz: [
      { q: 'Which spreads across networks without any user action?', o: ['Virus', 'Worm', 'Trojan', 'Adware'], a: 1, why: 'Worms self-replicate (WannaCry, Conficker).' },
      { q: 'Malware that runs only in memory using PowerShell is…', o: ['Fileless', 'Boot sector virus', 'Macro virus', 'Adware'], a: 0, why: 'No file on disk = harder for classic AV.' },
      { q: 'Safest first step with a suspicious file in a company?', o: ['Double-click to see', 'Upload it to VirusTotal', 'Check its hash on VirusTotal', 'Email it to friends'], a: 2, why: 'Searching the hash avoids leaking a possibly confidential file.' }
    ]
  },
  {
    id: 'm08', title: 'Sniffing', tag: 'M08', level: 'Core', time: '18 min', mock: 'core',
    blocks: [
      { type: 'lead', text: 'Sniffing is **listening to conversations on the network**, like someone standing in a busy office reading every postcard that passes by. Anything sent without encryption (HTTP, FTP, Telnet) can be read in plain text.' },
      { type: 'vs', title: 'Passive vs active sniffing', a: { h: 'Passive', items: ['Just listen', 'Works on hubs and open Wi-Fi', 'Undetectable'] }, b: { h: 'Active', items: ['Needed on switched networks', 'Trick the switch: ARP poisoning, MAC flooding', 'Detectable'] } },
      { type: 'cards', title: 'How attackers force traffic to them', items: [
        ['🧨', 'MAC flooding', 'Fill the switch\'s CAM table with fake MACs until it panics and acts like a hub, sending everything everywhere. Tool: `macof`.'],
        ['🎭', 'ARP poisoning', 'Tell everyone "I am the router" so their traffic flows through you (man-in-the-middle). Tools: Ettercap, Bettercap, arpspoof.'],
        ['🎟', 'DHCP starvation + rogue DHCP', 'Use up all IPs, then hand out your own settings making you the gateway.'],
        ['📖', 'DNS poisoning', 'Give victims a fake IP for a real site.'],
        ['🪪', 'MAC spoofing', 'Copy a trusted device\'s MAC to bypass port security.'],
        ['🔀', 'Switch port stealing / VLAN hopping', 'Jump between VLANs via double tagging or switch spoofing.']
      ] },
      { type: 'term', title: 'Wireshark display filters you will actually use', host: 'Wireshark filter bar', lines: [
        ['ip.addr == 192.168.1.20', '', 'Only traffic to/from one host.'],
        ['http.request.method == "POST"', '', 'Form submissions (logins!) over HTTP.'],
        ['tcp.flags.syn == 1 && tcp.flags.ack == 0', '', 'Connection attempts. Hundreds per second = scan or SYN flood.'],
        ['dns', '', 'All DNS lookups. Weird long subdomains = DNS tunnelling.'],
        ['arp.duplicate-address-detected', '', 'Two MACs claiming one IP: ARP poisoning alert.'],
        ['ftp || telnet', '', 'Clear-text protocols leaking passwords.']
      ] },
      { type: 'term', title: 'Command-line capture', lines: [
        ['sudo tcpdump -i eth0 port 80 -w web.pcap', 'listening on eth0 ...', 'Save packets to a file, open later in Wireshark.'],
        ['sudo bettercap -iface eth0', '» net.probe on; set arp.spoof.targets 192.168.56.103; arp.spoof on; net.sniff on', 'Lab-only ARP spoof + sniff in one tool.']
      ] },
      { type: 'tools', items: [
        ['Wireshark', 'GUI packet analyser. You know it already.', ''], ['tcpdump', 'CLI capture, on almost every server.', 'tcpdump -nn -i any'], ['Bettercap / Ettercap', 'MITM frameworks.', ''], ['Responder', 'Poisons LLMNR/NBT-NS on Windows networks to catch NTLM hashes. A pentest favourite.', 'responder -I eth0'], ['NetworkMiner', 'Pulls files, images and credentials out of pcaps.', '']
      ] },
      { type: 'defend', items: ['Encrypt everything: HTTPS, SSH, SFTP, VPN.', 'Switch port security (limit MACs per port), DHCP snooping, Dynamic ARP Inspection.', 'Disable LLMNR and NBT-NS on Windows.', 'Static ARP entries for critical servers; IDS alerts on ARP anomalies.'] },
      { type: 'exam', items: ['Promiscuous mode = NIC accepts all frames, not just its own. Needed for sniffing.', 'SPAN port / port mirroring = legitimate way to copy switch traffic to a monitor (used by IDS).', 'DHCP snooping stops rogue DHCP; DAI stops ARP poisoning.'] }
    ],
    quiz: [
      { q: 'Which attack makes a switch act like a hub?', o: ['ARP poisoning', 'MAC flooding', 'DNS poisoning', 'Phishing'], a: 1, why: 'Overflowing the CAM table makes it broadcast frames.' },
      { q: 'Best defence against sniffing passwords?', o: ['Longer cables', 'Encryption (HTTPS/SSH)', 'Bigger switch', 'Turning off Wi-Fi'], a: 1, why: 'Encrypted traffic is unreadable even if captured.' },
      { q: 'Which switch feature blocks ARP poisoning?', o: ['DHCP snooping', 'Dynamic ARP Inspection', 'Spanning tree', 'VLAN'], a: 1, why: 'DAI checks ARP replies against the DHCP snooping table.' }
    ]
  },
  {
    id: 'm09', title: 'Social engineering', tag: 'M09', level: 'Basic', time: '15 min', mock: 'soc',
    blocks: [
      { type: 'lead', text: 'Why pick a lock when you can **ask someone to open the door**? Social engineering hacks people, not computers. It works because humans want to help, trust authority, fear trouble and hurry under pressure.' },
      { type: 'widget', name: 'phish' },
      { type: 'cards', title: 'Types you must know', items: [
        ['🎣', 'Phishing', 'Mass fake emails.'], ['🎯', 'Spear phishing', 'Targeted at one person using their details.'], ['🐋', 'Whaling', 'Targets CEOs/CFOs.'], ['📞', 'Vishing', 'Voice calls ("I\'m from IT, give me your OTP").'], ['💬', 'Smishing', 'SMS/WhatsApp ("Your parcel is held, pay ₹25").'], ['🪪', 'Pretexting', 'A made-up story/role to get info.'], ['🚪', 'Tailgating / piggybacking', 'Following staff through a secure door.'], ['🍬', 'Baiting', 'Leaving infected USB drives labelled "Salaries 2025".'], ['💧', 'Watering hole', 'Infecting a site the victims often visit.'], ['🔔', 'MFA fatigue', 'Spamming push approvals until the tired victim taps "Approve".'], ['📷', 'Quishing', 'Phishing via QR codes in emails or posters.'], ['🤖', 'Deepfake voice/video', 'AI-cloned boss on a call asking for an urgent transfer.']
      ] },
      { type: 'story', title: 'The deepfake video call (Hong Kong, 2024)', text: 'An employee at engineering firm Arup joined a video call with what looked like the CFO and colleagues. All were AI deepfakes. They were convinced to transfer about US$25 million. Defence: a verification call-back on a known number, and payment rules that need two people.' },
      { type: 'steps', title: 'Phases of a social engineering attack', items: [['Research', 'OSINT on the company and staff'], ['Build trust', 'Pretext, rapport'], ['Exploit', 'Ask for the password, payment, click'], ['Exit', 'Leave without suspicion']] },
      { type: 'tools', items: [['GoPhish', 'Open-source phishing simulation for awareness training (with permission!).', ''], ['Social-Engineer Toolkit (SET)', 'Clone a login page, create payloads (lab only).', 'setoolkit'], ['Evilginx', 'Reverse-proxy phishing that steals session cookies and bypasses normal MFA. Know it exists; this is why phishing-resistant MFA matters.', '']] },
      { type: 'defend', items: ['Regular awareness training + simulated phishing.', 'Phishing-resistant MFA (FIDO2 security keys, passkeys); number-matching push.', 'SPF, DKIM and DMARC on email domains.', 'Verify payment or password requests on a second channel.', 'Badge access, no tailgating culture, clean-desk and shredding policy.'] },
      { type: 'exam', items: ['Insider threat and impersonation are social engineering too.', 'Identity theft (India IT Act Sec 66C) often starts with social engineering.', 'The most effective defence is **user awareness training**.'] }
    ],
    quiz: [
      { q: 'A phishing email aimed only at the company CFO is…', o: ['Vishing', 'Whaling', 'Baiting', 'Tailgating'], a: 1, why: 'Whaling targets "big fish" executives.' },
      { q: 'Which stops MFA fatigue best?', o: ['SMS OTP', 'Number matching / FIDO2 keys', 'Longer password', 'Antivirus'], a: 1, why: 'The user must type a shown number or use a physical key, so blind "approve" fails.' }
    ]
  },
  {
    id: 'm10', title: 'Denial of service (DoS/DDoS)', tag: 'M10', level: 'Core', time: '15 min', mock: 'core',
    blocks: [
      { type: 'lead', text: 'Imagine 10,000 fake customers **crowd a small restaurant**, take every table and order nothing. Real customers can\'t get in. DoS does this to a server. DDoS uses thousands of hijacked devices (a botnet) at once.' },
      { type: 'table', title: 'Three kinds of DoS', head: ['Category', 'Fills up', 'Measured in', 'Examples'], rows: [
        ['Volumetric', 'Internet bandwidth', 'bits per second (Gbps/Tbps)', 'UDP flood, ICMP flood, DNS/NTP/memcached amplification'],
        ['Protocol', 'Server/firewall connection tables', 'packets per second', 'SYN flood, Ping of Death, Smurf, fragmentation'],
        ['Application (Layer 7)', 'Web server or app resources', 'requests per second', 'HTTP GET/POST flood, Slowloris, HTTP/2 Rapid Reset']
      ] },
      { type: 'widget', name: 'handshake' },
      { type: 'cards', title: 'Famous techniques', items: [
        ['📢', 'Amplification', 'Send a tiny spoofed request to a public server (DNS, NTP, memcached) which sends a HUGE reply to the victim. Memcached: up to ~50,000× amplification.'],
        ['🐌', 'Slowloris', 'Open many connections and send headers very slowly so the server keeps waiting.'],
        ['💥', 'Smurf', 'Spoofed ping to a broadcast address; every host replies to the victim.'],
        ['☠️', 'Ping of death', 'Oversized/malformed ping crashed old systems.'],
        ['🔩', 'Permanent DoS (PDoS)', 'Bricks hardware via bad firmware ("phlashing").'],
        ['🔁', 'HTTP/2 Rapid Reset (2023)', 'Open and instantly cancel streams. Hit record of 398 million requests/sec on Google.']
      ] },
      { type: 'story', title: 'Mirai botnet, 2016', text: 'Malware logged in to cameras and routers using default passwords like admin/admin, building a botnet of hundreds of thousands of IoT devices. It knocked out DNS provider Dyn, taking down Twitter, Netflix and Reddit for hours. Cause: default passwords on cheap devices.' },
      { type: 'tools', items: [['hping3', 'Craft floods in a lab to test defences.', 'hping3 -S --flood -p 80 10.10.10.5'], ['LOIC / HOIC', 'Old GUI flooders (classic exam names). Easily traced.', ''], ['Cloudflare / AWS Shield / Akamai', 'DDoS protection services that absorb attacks.', '']] },
      { type: 'defend', items: ['DDoS protection / CDN scrubbing (Cloudflare, AWS Shield).', 'SYN cookies, rate limiting, connection timeouts.', 'Ingress/egress filtering (BCP 38) stops spoofed IPs.', 'Close open resolvers and disable unused UDP services.', 'Auto-scaling and an incident runbook.'] },
      { type: 'exam', items: ['DoS breaks **Availability**.', 'Botnet structure: bot herder → C2 server → zombies (bots).', 'Fraggle = Smurf using UDP instead of ICMP.', 'Teardrop = overlapping IP fragments.'] }
    ],
    quiz: [
      { q: 'An attacker sends small spoofed DNS queries that make huge replies hit the victim. This is…', o: ['Slowloris', 'Amplification/reflection', 'SYN flood', 'Ping of death'], a: 1, why: 'Reflection via a third party + bigger reply = amplification.' },
      { q: 'Slowloris targets which layer?', o: ['Layer 2', 'Layer 3', 'Layer 7 (application)', 'Physical'], a: 2, why: 'It exhausts web server connection slots with slow HTTP headers.' }
    ]
  },
  {
    id: 'm11', title: 'Session hijacking', tag: 'M11', level: 'Core', time: '15 min', mock: 'vapt',
    blocks: [
      { type: 'lead', text: 'After you log in, a website gives your browser a **wristband (session cookie)** like at a concert, so you don\'t show your ticket at every door. Steal the wristband and you walk in as that person, no password or OTP needed.' },
      { type: 'vs', title: 'Two levels', a: { h: 'Application level', items: ['Steal / guess the session cookie', 'XSS to read `document.cookie`', 'Session fixation (force a known ID)', 'Infostealer malware copying cookies', 'Adversary-in-the-middle phishing (Evilginx)'] }, b: { h: 'Network level', items: ['TCP hijacking with sequence number prediction', 'Man-in-the-middle (ARP spoofing)', 'UDP / RST hijacking', 'Blind hijacking'] } },
      { type: 'steps', title: 'Session fixation, step by step', items: [['Attacker gets an ID', 'Visits the site, gets `SESSID=abc123`'], ['Plants it', 'Sends victim a link `...?SESSID=abc123`'], ['Victim logs in', 'Site upgrades abc123 to logged-in, without changing it'], ['Attacker reuses abc123', 'Now logged in as the victim']] },
      { type: 'term', title: 'What a stolen cookie looks like (Burp Suite)', host: 'Burp · HTTP history', lines: [
        ['GET /account HTTP/1.1', 'Host: shop.lab\nCookie: session=eyJ1c2VyIjoic2FuZGVlcCJ9.Zk1x...', 'Paste this cookie into your own browser and you become that user.'],
        ['Set-Cookie: session=...; Secure; HttpOnly; SameSite=Lax', '', 'The three flags that protect cookies. Missing flags = a reportable finding.']
      ] },
      { type: 'tools', items: [['Burp Suite', 'Intercept and replay requests; Sequencer tests if session IDs are random.', ''], ['OWASP ZAP', 'Free alternative to Burp.', ''], ['Bettercap', 'Network MITM for session capture in labs.', '']] },
      { type: 'defend', items: ['HTTPS everywhere + HSTS.', 'Cookie flags: `Secure`, `HttpOnly`, `SameSite`.', 'Regenerate the session ID after login; short timeouts; log out invalidates server-side.', 'Bind sessions to device signals; detect impossible travel.', 'Phishing-resistant MFA (FIDO2) stops AiTM cookie theft.'] },
      { type: 'exam', items: ['Session hijacking happens **after** authentication, so it bypasses MFA.', 'Spoofing pretends to be someone to start a session; hijacking takes over an existing one.', 'HttpOnly stops JavaScript (XSS) from reading the cookie.'] }
    ],
    quiz: [
      { q: 'Which cookie flag stops JavaScript from reading it?', o: ['Secure', 'HttpOnly', 'SameSite', 'Path'], a: 1, why: 'HttpOnly hides the cookie from document.cookie.' },
      { q: 'Best fix for session fixation?', o: ['Longer passwords', 'Issue a new session ID after login', 'Disable cookies', 'Use HTTP'], a: 1, why: 'The attacker\'s planted ID becomes useless.' }
    ]
  },
  {
    id: 'm12', title: 'Evading IDS, firewalls & honeypots', tag: 'M12', level: 'Advanced', time: '18 min', mock: 'soc',
    blocks: [
      { type: 'lead', text: 'A **firewall** is the security guard checking IDs at the gate. An **IDS** is the CCTV room that raises alarms. An **IPS** is CCTV that can also lock doors. A **honeypot** is a fake vault full of fake gold, placed to catch and study thieves.' },
      { type: 'table', title: 'Firewall types', k: 'from your slides', head: ['Type', 'Checks', 'OSI layer'], rows: [
        ['Packet filtering', 'Source/destination IP, port, protocol', '3-4'], ['Circuit-level gateway', 'Whether the TCP handshake/session is legit', '5'], ['Stateful inspection', 'Tracks connection state: only replies to things you asked for', '3-4 (+5)'], ['Application proxy', 'Content of a specific app protocol', '7'], ['NGFW (next-gen)', 'Apps, users, IPS, TLS inspection, threat intel. e.g. Palo Alto, Fortinet', '3-7'], ['WAF', 'Web attacks: SQLi, XSS. e.g. Cloudflare WAF, ModSecurity', '7']
      ] },
      { type: 'cards', title: 'Network zones', items: [['🏰', 'Internal (trusted)', 'Staff and servers.'], ['🛡', 'DMZ', 'Buffer zone for public servers (web, mail). If hacked, the inside stays safe.'], ['🌐', 'External (untrusted)', 'The internet.'], ['🗼', 'Bastion host', 'A hardened server facing the internet, like a jump box.']] },
      { type: 'vs', title: 'How IDS detect', a: { h: 'Signature-based', items: ['Matches known patterns', 'Few false positives', 'Misses new (zero-day) attacks', 'Snort / Suricata rules'] }, b: { h: 'Anomaly / behaviour-based', items: ['Learns "normal", alerts on unusual', 'Can catch new attacks', 'More false positives', 'UEBA, ML in modern SIEM/EDR'] } },
      { type: 'term', title: 'A Snort/Suricata rule, decoded', host: 'local.rules', lines: [
        ['alert tcp any any -> $HOME_NET 22 (msg:"SSH brute force"; flags:S; threshold:type both, track by_src, count 5, seconds 60; sid:1000001; rev:1;)', '', 'Alert if one source sends 5+ SYNs to port 22 within 60 seconds.']
      ] },
      { type: 'cards', title: 'Evasion techniques (know them to detect them)', items: [
        ['🧩', 'Fragmentation', 'Split the attack into tiny packets the IDS can\'t reassemble. `nmap -f`'], ['🎭', 'Decoys & spoofing', 'Hide your IP among fake ones. `nmap -D RND:10`'], ['🔤', 'Obfuscation / encoding', 'URL-encode, Unicode or Base64 the payload.'], ['🔒', 'Encryption', 'IDS can\'t read HTTPS/SSH payloads without TLS inspection.'], ['🚇', 'Tunnelling', 'Hide traffic inside DNS, ICMP or HTTPS.'], ['🐢', 'Slow scans', '`-T0`/`-T1` stay under alert thresholds.'], ['🔁', 'Source port 53/80', 'Some lazy rules trust traffic from DNS/HTTP ports. `nmap -g 53`']
      ] },
      { type: 'cards', title: 'Honeypots', items: [['🍯', 'Low-interaction', 'Fakes a few services. Easy, safe. e.g. Honeyd, OpenCanary.'], ['🏺', 'High-interaction', 'Real systems to study attackers deeply. Riskier.'], ['🐦', 'Canary tokens', 'Fake files, AWS keys or links that alert when touched. Brilliant cheap tripwires.'], ['🕵', 'Detect a honeypot', 'Too-perfect services, odd latency, known default banners (e.g. Cowrie SSH).']] },
      { type: 'tools', items: [['Snort / Suricata', 'Open-source IDS/IPS.', 'suricata -c suricata.yaml -i eth0'], ['Zeek', 'Network security monitor that writes rich logs.', ''], ['pfSense / OPNsense', 'Free firewalls for your lab.', ''], ['T-Pot', 'All-in-one multi-honeypot platform.', ''], ['Wazuh', 'Host IDS + SIEM. You have used it!', '']] },
      { type: 'exam', items: ['False positive = alert on harmless traffic. False negative = missed attack (worst).', 'IDS is passive (out-of-band, alerts). IPS is inline (blocks).', 'NIDS watches network; HIDS watches one host (Wazuh agent, OSSEC).'] }
    ],
    quiz: [
      { q: 'Which detects zero-day attacks better?', o: ['Signature IDS', 'Anomaly-based IDS', 'Packet filter', 'Hub'], a: 1, why: 'No signature exists yet, so behaviour is the only clue.' },
      { q: 'Public web servers should be placed in the…', o: ['Internal LAN', 'DMZ', 'Home network', 'Same VLAN as HR'], a: 1, why: 'The DMZ isolates internet-facing servers.' },
      { q: 'An IPS differs from an IDS because it…', o: ['Only logs', 'Sits inline and can block', 'Is always cloud-based', 'Has no rules'], a: 1, why: 'Intrusion Prevention = inline blocking.' }
    ]
  }
  ]
});
