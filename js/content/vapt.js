/* Junior VAPT track: how a pentest works, recon/scanning/VA, web & API testing, exploitation and reporting. */
ATLAS.section({
  id: 'vapt1', track: 'vapt', code: 'VAPT 1', color: 'blue', title: 'How a pentest works', short: 'VAPT 1 · How a pentest works',
  blurb: 'What VA and PT really mean, the permission slip that keeps you legal, and the method every test follows.',
  lessons: [
    {
      id: 'v-what', title: 'VA vs PT: what the job really is', tag: 'VAPT 1.1', level: 'Beginner', time: '12 min', mock: 'vapt',
      chips: ['VA vs PT', 'box types', 'a junior\'s week'],
      blocks: [
        { type: 'lead', text: 'A **vulnerability assessment** is a home inspector walking round your house listing every weak lock and cracked window. A **penetration test** is a locksmith you hired who actually tries to get in, proves how far they got, and tells you what to fix first. VAPT jobs do both.' },
        { type: 'vs', title: 'VA vs PT', a: { h: 'Vulnerability assessment (VA)', items: ['Wide: find as many weaknesses as possible', 'Mostly automated scanners (Nessus, OpenVAS, Qualys)', 'Output: a long list ranked by severity', 'Answers "what is weak?"', 'Often monthly or quarterly'] }, b: { h: 'Penetration test (PT)', items: ['Deep: exploit weaknesses to prove real impact', 'Manual skill + tools (Burp, Nmap, Metasploit)', 'Output: attack story with evidence', 'Answers "what could an attacker actually do?"', 'Usually yearly or before a big release'] } },
        { type: 'table', title: 'How much the tester knows: box types', head: ['Type', 'Tester gets', 'Like…'], rows: [
          ['Black box', 'Only a URL or company name', 'A stranger attacking from the internet'],
          ['Grey box', 'Normal user accounts, some docs', 'A customer or employee gone bad (most common)'],
          ['White box', 'Source code, architecture, admin access', 'A full audit: finds the most in the least time']
        ] },
        { type: 'cards', title: 'What gets tested', items: [
          ['🌐', 'Web application', 'Login, payments, user data. The most common VAPT project in India.'],
          ['🔌', 'API', 'Mobile apps and modern websites talk to APIs. Often weaker than the website.'],
          ['🏢', 'Internal network', 'Plug into the office LAN: Active Directory, file shares, old servers.'],
          ['🌍', 'External network', 'Everything the company exposes to the internet: VPN, mail, RDP.'],
          ['📱', 'Mobile app', 'APK/IPA analysis plus the API behind it.'],
          ['☁️', 'Cloud', 'IAM, storage, misconfigurations (see the Cloud line).'],
          ['📶', 'Wireless', 'Wi-Fi encryption, guest network separation, rogue APs.'],
          ['🎭', 'Social engineering', 'Phishing campaigns, phone pretexting: only when explicitly in scope.']
        ] },
        { type: 'steps', title: 'A junior pentester\'s typical week', items: [
          ['Mon', 'Kick-off call, read the scope, set up the project folder, run recon.'],
          ['Tue', 'Scans: Nmap + Nessus/OpenVAS. Verify which findings are real.'],
          ['Wed', 'Manual web testing in Burp: auth, access control, injection.'],
          ['Thu', 'Exploit what is approved, collect screenshots and proof.'],
          ['Fri', 'Write findings, peer review with a senior, send the draft report.'],
          ['Later', 'Retest after the client fixes things.']
        ] },
        { type: 'exam', title: 'Interview hooks', items: ['"VA finds and ranks, PT proves impact." Say both are needed.', 'Mention you have used **OpenVAS** (VA) and **Burp Suite** (PT). Concrete tools beat adjectives.', 'Know grey box is the most common engagement for web apps.'] }
      ],
      quiz: [
        { q: 'Which statement fits a penetration test best?', o: ['An automated list of missing patches', 'Exploiting weaknesses to prove what an attacker could really do', 'Installing antivirus', 'Writing company policy'], a: 1, why: 'PT goes deep and proves impact.' },
        { q: 'A tester gets two normal user accounts and the API docs. This is…', o: ['Black box', 'Grey box', 'White box', 'Red box'], a: 1, why: 'Partial knowledge = grey box.' },
        { q: 'Social engineering (phishing staff) is allowed when…', o: ['Always', 'It is explicitly in the scope and rules of engagement', 'The client is small', 'You use a VPN'], a: 1, why: 'Never assume. Written scope decides.' }
      ]
    },
    {
      id: 'v-roe', title: 'Scope, rules of engagement and staying legal', tag: 'VAPT 1.2', level: 'Beginner', time: '14 min', mock: 'vapt',
      chips: ['authorisation', 'RoE', 'IT Act 2000', 'stop button'],
      blocks: [
        { type: 'lead', text: 'The only difference between a pentester and a criminal is a **signed permission slip**. The scope says WHAT you may touch. The rules of engagement say HOW and WHEN. Step one centimetre outside and you are just an attacker.' },
        { type: 'list', title: 'What a rules of engagement (RoE) document contains', items: [
          '**Scope**: exact domains, IPs, apps, environments (production or staging?)',
          '**Out of scope**: third-party services (payment gateways, SaaS), other customers\' systems',
          '**Testing windows**: dates and hours, time zone',
          '**Allowed techniques**: no denial of service, password-attack limits, social engineering yes/no',
          '**Accounts provided** and test data rules',
          '**Contacts**: who to call, emergency stop procedure, escalation for critical findings',
          '**Data handling**: what evidence you may keep, how it is stored and destroyed',
          '**Signed authorisation** from someone who actually owns the systems'
        ] },
        { type: 'widget', name: 'scope' },
        { type: 'table', title: 'The law in India (in one table)', head: ['Law', 'What it says', 'Why you care'], rows: [
          ['IT Act 2000, Section 43', 'Accessing, downloading from or damaging a computer without the owner\'s permission → pay compensation', 'Scanning or logging in without written permission already counts'],
          ['IT Act 2000, Section 66', 'Doing a Section 43 act dishonestly or fraudulently → up to 3 years in prison and/or a fine up to ₹5 lakh', 'Good intentions are not a defence without authorisation'],
          ['IT Act 2000, Section 72', 'Disclosing information you accessed in confidence', 'Never share client data you saw during a test'],
          ['DPDP Act 2023', 'Personal data must be protected; breaches carry heavy penalties', 'Treat customer data you find as radioactive: prove access, do not collect it']
        ] },
        { type: 'story', title: 'Arrested during an authorised test, Iowa 2019', text: 'Two Coalfire pentesters were hired by the state court administration to test courthouse security, including physical break-ins. At one county courthouse the local sheriff did not accept that the state could authorise testing of a county building, and the testers spent a night in jail. Charges were dropped, but the lesson stuck: make sure whoever signs your authorisation actually owns (and controls) every target.' },
        { type: 'note', warn: true, text: 'Found a critical issue (like a database open to the internet) during a test? Stop, do not dig further, and call the emergency contact. The RoE should say how. Also stop immediately if you see signs that **someone else** is already inside.' }
      ],
      quiz: [
        { q: 'During a web test you find the site uses a third-party payment page. It is not listed in scope. You…', o: ['Test it anyway, it is part of the site', 'Leave it alone and mention it to the client', 'Run a DoS test on it', 'Phish its staff'], a: 1, why: 'Out of scope = do not touch. You can recommend the client asks the vendor for their pentest report.' },
        { q: 'Who must sign the authorisation?', o: ['Any employee', 'Someone with authority over the systems being tested', 'Your friend in IT', 'Nobody if it is a small test'], a: 1, why: 'The Iowa case: authority over the target matters.' },
        { q: 'Under India\'s IT Act, unauthorised access done dishonestly can bring…', o: ['Nothing', 'Up to 3 years in prison and/or a fine (Section 66)', 'Only a warning', 'A certificate'], a: 1, why: 'Section 66 builds on Section 43.' }
      ]
    },
    {
      id: 'v-method', title: 'Methodology and your practice lab', tag: 'VAPT 1.3', level: 'Beginner', time: '14 min',
      chips: ['PTES', 'OWASP WSTG', 'NIST 800-115', 'Juice Shop'],
      blocks: [
        { type: 'lead', text: 'A methodology is a **pilot\'s checklist**. Even experts follow it, because the one step you skip is the one that hides the critical bug. Clients also ask "which methodology do you follow?" Have an answer.' },
        { type: 'steps', title: 'The pentest flow (PTES style)', items: [
          ['Pre-engagement', 'Scope, RoE, accounts, contacts.'],
          ['Recon', 'Passive first (OSINT), then active.'],
          ['Scan & enumerate', 'Ports, services, versions, directories, users.'],
          ['Vulnerability analysis', 'Match findings to weaknesses, remove false positives.'],
          ['Exploitation', 'Prove impact safely, within the rules.'],
          ['Post-exploitation', 'Escalate privileges, show what data is reachable.'],
          ['Reporting', 'Executive summary + detailed findings + fixes.'],
          ['Retest', 'Confirm the fixes really work.']
        ] },
        { type: 'table', title: 'Frameworks you can name', head: ['Framework', 'Use it for'], rows: [
          ['PTES', 'The overall pentest process (the flow above)'],
          ['OWASP WSTG (v4.2)', 'Web app testing: 90+ test cases with IDs like WSTG-ATHZ-04 (IDOR)'],
          ['OWASP API Security Top 10 (2023)', 'APIs'],
          ['OWASP MASTG / MASVS', 'Mobile apps'],
          ['NIST SP 800-115', 'Technical security testing guide, popular with government/banks'],
          ['OSSTMM', 'Scientific, measurement-heavy methodology'],
          ['MITRE ATT&CK', 'Mapping red-team actions to real attacker techniques']
        ] },
        { type: 'term', title: 'Spin up legal targets in minutes (Docker on your Kali)', host: 'kali@lab: ~', lines: [
          ['docker run --rm -p 3000:3000 bkimminich/juice-shop', '', 'OWASP Juice Shop at http://localhost:3000: a modern shop with 100+ hidden vulnerabilities and a score board.'],
          ['docker run --rm -it -p 8080:80 vulnerables/web-dvwa', '', 'DVWA at http://localhost:8080: classic PHP bugs with Low/Medium/High difficulty.'],
          ['sudo apt install -y docker.io && sudo usermod -aG docker $USER', '', 'Install Docker on Kali first if needed, then log out and in.']
        ] },
        { type: 'table', title: 'Practice platforms', head: ['Platform', 'Best for'], rows: [
          ['PortSwigger Web Security Academy', 'Free, the best web labs anywhere. Made by the Burp team'],
          ['TryHackMe (Jr Penetration Tester path)', 'Guided beginner path'],
          ['Hack The Box (Academy + labs)', 'Harder boxes, CPTS path'],
          ['VulnHub / Metasploitable 2', 'Offline vulnerable VMs'],
          ['Your CTF practice site', 'Use it to warm up before each lab']
        ] }
      ],
      quiz: [
        { q: 'Which OWASP project gives web test case IDs like WSTG-ATHZ-04?', o: ['OWASP Top 10', 'OWASP Web Security Testing Guide', 'OWASP ZAP', 'OWASP SAMM'], a: 1, why: 'The WSTG is the detailed testing manual.' },
        { q: 'Why do passive recon before active scanning?', o: ['It is faster to type', 'It collects information without touching the target, so nothing is logged or broken', 'Active scans are illegal', 'Passive recon finds passwords'], a: 1, why: 'Learn as much as possible quietly first.' },
        { q: 'Best free place to practise web vulnerabilities?', o: ['Random websites', 'PortSwigger Web Security Academy', 'Your employer\'s site', 'Government portals'], a: 1, why: 'Legal, free, excellent labs.' }
      ]
    }
  ]
});

ATLAS.section({
  id: 'vapt2', track: 'vapt', code: 'VAPT 2', color: 'teal', title: 'Recon, scanning & vulnerability assessment', short: 'VAPT 2 · Recon & VA',
  blurb: 'Map the target, scan it properly, and turn scanner output into a ranked list a client can act on.',
  lessons: [
    {
      id: 'v-recon', title: 'Recon and enumeration', tag: 'VAPT 2.1', level: 'Beginner', time: '18 min', mock: 'vapt',
      chips: ['OSINT', 'subdomains', 'ffuf / gobuster', 'SMB / SNMP'],
      blocks: [
        { type: 'lead', text: 'Recon is **walking around the building before the heist**: every door, window, delivery entrance and the guard\'s lunch break. Most real findings come from something the client forgot existed: an old subdomain, a backup file, a test page.' },
        { type: 'vs', title: 'Passive vs active', a: { h: 'Passive (no contact)', items: ['Certificate transparency (crt.sh) for subdomains', 'Search engines (Google dorks), Wayback Machine', 'Shodan / Censys for exposed services', 'GitHub for leaked keys and code', 'LinkedIn for staff and tech stack'] }, b: { h: 'Active (touches the target)', items: ['DNS brute force of subdomains', 'Port scans (Nmap)', 'Directory brute force (ffuf, gobuster)', 'Service enumeration (SMB, SNMP, LDAP)', 'Needs to be in scope and in the window'] } },
        { type: 'term', title: 'Recon commands (on in-scope targets only)', host: 'kali@lab: ~', lines: [
          ['subfinder -d example.com -silent | tee subs.txt', '', 'Passive subdomain discovery from many sources.'],
          ['curl -s "https://crt.sh/?q=%25.example.com&output=json" | jq -r ".[].name_value" | sort -u', '', 'Every certificate ever issued for the domain: old and forgotten hosts appear here.'],
          ['cat subs.txt | httpx -silent -title -tech-detect', '', 'Which subdomains are alive and what they run.'],
          ['whatweb http://10.10.10.5', '', 'Fingerprint the web stack (server, CMS, frameworks).'],
          ['ffuf -u http://10.10.10.5/FUZZ -w /usr/share/seclists/Discovery/Web-Content/raft-medium-directories.txt -mc 200,204,301,302,401,403', '', 'Directory brute force. Hide 404s, keep the interesting status codes.'],
          ['enum4linux-ng -A 10.10.10.5', '', 'SMB: shares, users, password policy, null sessions.'],
          ['snmpwalk -v2c -c public 10.10.10.5', '', 'SNMP with the default "public" community leaks processes, users, routes.']
        ] },
        { type: 'widget', name: 'dirbust' },
        { type: 'table', title: 'Found a port? Enumerate it like this', head: ['Port', 'Check first'], rows: [
          ['21 FTP', 'Anonymous login (`ftp 10.10.10.5`, user anonymous), version (vsftpd 2.3.4 backdoor in labs)'],
          ['22 SSH', 'Version, auth methods, default creds only if allowed'],
          ['80 / 443 HTTP(S)', 'Tech stack, directories, virtual hosts, robots.txt, login pages, TLS config'],
          ['139 / 445 SMB', 'Null session, readable shares, SMB signing, old SMBv1'],
          ['161 UDP SNMP', 'Community strings public/private'],
          ['389 LDAP', 'Anonymous bind, naming contexts, users'],
          ['3306 / 1433 / 5432 DB', 'Exposed to the network at all? Default or weak creds'],
          ['3389 RDP', 'NLA enabled? Exposed to the internet?']
        ] },
        { type: 'list', title: 'Google dorks that find forgotten things (on your target domain)', items: ['`site:example.com filetype:pdf` (documents with metadata and names)', '`site:example.com inurl:admin` (admin panels)', '`site:example.com ext:log | ext:bak | ext:sql` (backups and logs)', '`site:*.example.com -www` (subdomains other than www)', '`"example.com" password filetype:txt` (leaks)'] }
      ],
      quiz: [
        { q: 'Which source lists subdomains from issued TLS certificates?', o: ['robots.txt', 'crt.sh (certificate transparency)', 'Nmap', 'Wireshark'], a: 1, why: 'Certificate transparency logs are public and passive.' },
        { q: 'ffuf finds /backup.zip with status 200. Why is that serious?', o: ['It is not', 'It may contain source code and passwords, downloadable by anyone', 'It slows the site', 'Zip files are always malware'], a: 1, why: 'Backups often hold config files with DB credentials.' },
        { q: 'SNMP with community string "public" is a problem because…', o: ['It encrypts too much', 'Anyone can read device information like users, processes and routes', 'It blocks pings', 'It is a web server'], a: 1, why: 'Default community strings are effectively passwords everyone knows.' }
      ]
    },
    {
      id: 'v-scan', title: 'Scanning with Nmap, Nessus and OpenVAS', tag: 'VAPT 2.2', level: 'Intermediate', time: '16 min', mock: 'vapt',
      chips: ['Nmap workflow', 'authenticated scans', 'false positives'],
      blocks: [
        { type: 'lead', text: 'Nmap tells you **which doors exist and what is behind them**. Vulnerability scanners (Nessus, OpenVAS) then rattle every handle and compare the locks against a catalogue of known-broken locks. Both are fast and both lie sometimes. Your value is checking.' },
        { type: 'term', title: 'A pentester\'s Nmap workflow', host: 'kali@lab: ~', lines: [
          ['sudo nmap -sn 10.10.10.0/24 -oA scans/alive', '', 'Who is alive? (ping sweep, no port scan)'],
          ['sudo nmap -p- --min-rate 1000 -T4 10.10.10.5 -oA scans/allports', '', 'All 65,535 TCP ports quickly.'],
          ['sudo nmap -sC -sV -p 21,22,80,445 10.10.10.5 -oA scans/detail', '', 'Default scripts + versions on the open ports only.'],
          ['sudo nmap -sU --top-ports 100 10.10.10.5', '', 'UDP is slow; top 100 catches DNS, SNMP, TFTP.'],
          ['nmap --script vuln -p 445 10.10.10.5', '', 'NSE vuln scripts (check RoE: some are intrusive).']
        ] },
        { type: 'widget', name: 'nmap' },
        { type: 'vs', title: 'Unauthenticated vs authenticated scans', a: { h: 'Unauthenticated', items: ['Scanner sees only what an outsider sees', 'Guesses versions from banners', 'More false positives and misses', 'Good for "internet view"'] }, b: { h: 'Authenticated (credentialed)', items: ['Scanner logs in (SSH / SMB / WinRM)', 'Reads exact installed patch levels', 'Far more accurate', 'What mature VA programmes use'] } },
        { type: 'steps', title: 'Validating a scanner finding (killing false positives)', items: [
          ['Read the evidence', 'What exactly did the plugin see? A banner? A response?'],
          ['Check the version', 'Backported patches (Red Hat, Ubuntu) keep old version numbers but are fixed.'],
          ['Reproduce manually', 'curl, Nmap NSE, or a safe PoC.'],
          ['Check compensating controls', 'Is the port even reachable? WAF in front?'],
          ['Decide', 'Confirmed, false positive, or "potential" with reasoning.']
        ] },
        { type: 'tools', items: [
          ['Nessus Essentials', 'Free for up to 16 IPs. Industry-standard VA scanner.', 'https://localhost:8834'],
          ['OpenVAS / Greenbone', 'Open source. You have used it: say so in interviews.', 'sudo gvm-setup && sudo gvm-start'],
          ['Nuclei', 'Fast template-based scanner from ProjectDiscovery; huge community template library.', 'nuclei -u https://target.lab -severity high,critical'],
          ['Nikto', 'Old-school web server scanner: noisy but quick wins.', 'nikto -h http://10.10.10.5']
        ] },
        { type: 'exam', title: 'Interview hooks', items: ['"Your scanner says Apache 2.4.29 is vulnerable. Is it?" Check for backported fixes and test manually before reporting.', '"Why authenticated scans?" Exact patch data, fewer false positives.', 'Never run aggressive or DoS-prone scripts on production without approval.'] }
      ],
      quiz: [
        { q: 'Why scan all 65,535 ports instead of the default top 1,000?', o: ['It is required by law', 'Services on unusual high ports are missed otherwise', 'It is quieter', 'It finds passwords'], a: 1, why: 'Admins love port 8443, 10000, 50000…' },
        { q: 'A scanner flags an old OpenSSH version on Ubuntu, but the package changelog shows the CVE was patched. This is…', o: ['A confirmed vulnerability', 'A false positive caused by backporting', 'A zero-day', 'A firewall issue'], a: 1, why: 'Distros backport fixes without changing the upstream version number.' },
        { q: 'Authenticated scans are better because they…', o: ['Are illegal', 'Read real installed patch levels', 'Are always faster', 'Skip Windows'], a: 1, why: 'Login = exact data, fewer guesses.' }
      ]
    },
    {
      id: 'v-vuln', title: 'From scan results to real risk: CVE, CVSS, EPSS, KEV', tag: 'VAPT 2.3', level: 'Intermediate', time: '16 min', mock: 'vapt',
      chips: ['CVE / CWE', 'CVSS 3.1 & 4.0', 'EPSS', 'CISA KEV'],
      blocks: [
        { type: 'lead', text: 'A scan can return 3,000 findings. Nobody can fix 3,000 things. Risk ranking is **hospital triage**: the bleeding patient (an internet-facing bug attackers are already exploiting) goes first, the paper cut (a low-risk header) waits.' },
        { type: 'table', title: 'The alphabet soup', head: ['Term', 'What it is', 'Example'], rows: [
          ['CVE', 'A unique ID for one specific vulnerability', 'CVE-2021-44228 (Log4Shell)'],
          ['CWE', 'The TYPE of weakness behind it', 'CWE-89 SQL injection, CWE-79 XSS'],
          ['CVSS', 'Severity score 0-10 from the bug\'s properties', 'Log4Shell: 10.0'],
          ['EPSS', 'Probability (0-100%) it will be exploited in the next 30 days', 'Helps rank thousands of "highs"'],
          ['CISA KEV', 'Catalogue of vulnerabilities KNOWN to be exploited in the wild', 'If it is on KEV, patch first']
        ] },
        { type: 'widget', name: 'cvss' },
        { type: 'table', title: 'CVSS severity bands', head: ['Score', 'Severity'], rows: [['0.0', 'None'], ['0.1 - 3.9', 'Low'], ['4.0 - 6.9', 'Medium'], ['7.0 - 8.9', 'High'], ['9.0 - 10.0', 'Critical']] },
        { type: 'note', text: '**What\'s new:** CVSS **4.0** was released by FIRST in November 2023 (new metrics like Attack Requirements, and separate scores for the vulnerable system and other affected systems). Most reports and job interviews still use **3.1**, which the calculator above uses. Learn 3.1 well; mention 4.0.' },
        { type: 'list', title: 'How to prioritise like a professional', items: ['1. **On CISA KEV** and reachable from the internet → fix now', '2. **High EPSS** (attackers likely to use it soon) → this week', '3. **CVSS critical/high** on important assets → this sprint', '4. Everything else by asset value and exposure', 'Always add context: an internal test server with no data is not the same as the payment API'] },
        { type: 'story', title: 'Equifax, 2017', text: 'A patch for Apache Struts (CVE-2017-5638) was released in March 2017. Equifax\'s dispute portal was not patched, attackers got in about two months later, and data on roughly 147 million people was stolen. The vulnerability was known, scored critical and exploited publicly. The failure was prioritisation and asset tracking, not detection.' }
      ],
      quiz: [
        { q: 'CWE-89 describes…', o: ['One specific bug in one product', 'The weakness type SQL injection', 'A severity score', 'A threat actor'], a: 1, why: 'CWE = category of weakness. CVE = specific instance.' },
        { q: 'Two CVSS 9.8 findings. One is on CISA KEV. Which first?', o: ['The other one', 'The one on KEV: it is known to be exploited', 'Neither', 'Toss a coin'], a: 1, why: 'Known exploitation beats theoretical severity.' },
        { q: 'A CVSS score of 7.5 is…', o: ['Medium', 'High', 'Critical', 'Low'], a: 1, why: '7.0-8.9 = High.' }
      ]
    }
  ]
});

ATLAS.section({
  id: 'vapt3', track: 'vapt', code: 'VAPT 3', color: 'violet', title: 'Web & API testing', short: 'VAPT 3 · Web & API',
  blurb: 'The bread and butter of junior VAPT jobs: Burp Suite, the OWASP Top 10 tested by hand, APIs and JWTs.',
  lessons: [
    {
      id: 'v-burp', title: 'Burp Suite workflow', tag: 'VAPT 3.1', level: 'Intermediate', time: '18 min', mock: 'vapt',
      chips: ['Proxy', 'Repeater', 'Intruder', 'extensions'],
      blocks: [
        { type: 'lead', text: 'Burp is a **customs checkpoint** between your browser and the website. Every parcel (request) stops there. You can open it, change what is inside, and send it on. Websites trust the browser far too much, and Burp is how you prove it.' },
        { type: 'steps', title: 'Setting up (10 minutes, once)', items: [
          ['Start Burp', 'Community is free; Pro adds the scanner and unthrottled Intruder.'],
          ['Browser', 'Use Burp\'s built-in Chromium, or Firefox + FoxyProxy → 127.0.0.1:8080.'],
          ['CA certificate', 'Install Burp\'s certificate so HTTPS works without warnings.'],
          ['Scope', 'Target → Scope: add only the in-scope hosts. Filter the rest out.'],
          ['Browse', 'Click through every feature as each user role. Burp builds the site map.']
        ] },
        { type: 'table', title: 'The tools you will use daily', head: ['Tool', 'What it does', 'Typical use'], rows: [
          ['Proxy', 'Intercepts and logs every request', 'See hidden parameters, change a value before it is sent'],
          ['Repeater', 'Edit and resend one request again and again', 'IDOR, SQLi, access-control tests by hand'],
          ['Intruder', 'Sends many variations automatically', 'Fuzzing parameters, enumerating IDs (with rate limits!)'],
          ['Decoder', 'Base64, URL, HTML, hex encode/decode', 'Reading tokens and encoded parameters'],
          ['Comparer', 'Diff two responses', 'Spot subtle differences (user exists vs not)'],
          ['Logger', 'Every request from every tool', 'Evidence for the report'],
          ['Scanner (Pro)', 'Automated active/passive scanning', 'Catch the obvious; still verify by hand']
        ] },
        { type: 'widget', name: 'tamper' },
        { type: 'tools', items: [
          ['Autorize', 'Replays every request with a low-privilege user\'s cookie: finds broken access control at scale.', 'BApp Store'],
          ['JWT Editor', 'Decode, edit and re-sign JSON Web Tokens inside Burp.', 'BApp Store'],
          ['Param Miner', 'Finds hidden parameters and headers the app secretly accepts.', 'BApp Store'],
          ['Logger++', 'Searchable, filterable request log.', 'BApp Store'],
          ['OWASP ZAP', 'Free, open-source alternative proxy and scanner (now maintained with Checkmarx).', 'zaproxy'],
          ['Caido', 'Newer lightweight proxy many bug hunters use.', '']
        ] },
        { type: 'exam', title: 'Interview hooks', items: ['"Which Burp tools do you use?" Proxy to map, Repeater to test by hand, Intruder carefully for fuzzing, Decoder for tokens, Logger for evidence.', 'Say you always set **scope** first so you never send traffic to out-of-scope hosts.', 'Community Intruder is throttled: mention ffuf or Turbo Intruder as alternatives.'] }
      ],
      quiz: [
        { q: 'Which Burp tool is best for manually changing one parameter and resending?', o: ['Decoder', 'Repeater', 'Comparer', 'Extender'], a: 1, why: 'Repeater is the pentester\'s workbench.' },
        { q: 'Why install Burp\'s CA certificate in the browser?', o: ['To speed up the internet', 'So Burp can decrypt and show HTTPS traffic without errors', 'To bypass the firewall', 'It is not needed'], a: 1, why: 'Burp acts as a trusted man-in-the-middle for your own browser.' },
        { q: 'The Autorize extension helps find…', o: ['XSS', 'Broken access control', 'Weak TLS', 'Open ports'], a: 1, why: 'It replays requests with another user\'s session to see what should have been blocked.' }
      ]
    },
    {
      id: 'v-web', title: 'Testing the OWASP Top 10 by hand', tag: 'VAPT 3.2', level: 'Intermediate', time: '22 min', mock: 'vapt',
      chips: ['IDOR', 'XSS', 'SQLi', 'SSRF', 'file upload'],
      blocks: [
        { type: 'lead', text: 'Knowing the OWASP list is the exam. **Testing** each item is the job. For every category: what you try, what a vulnerable response looks like, and what fix you recommend.' },
        { type: 'table', title: 'How to test the big ones', head: ['Risk', 'Try this', 'Vulnerable if…', 'Fix to recommend'], rows: [
          ['Broken access control / IDOR', 'Change `/api/orders/1002` to `1001`; replay admin URLs with a user cookie', 'You see someone else\'s data or admin pages', 'Server-side ownership checks on every object'],
          ['Injection (SQL)', '`\'`, `\' OR 1=1-- `, time-based `\' AND SLEEP(5)-- `', 'DB error, different results, or a 5 s delay', 'Parameterised queries, least-privilege DB user'],
          ['Cross-site scripting', '`<script>alert(1)</script>`, `"><img src=x onerror=alert(1)>`', 'Your script runs in the page', 'Context-aware output encoding, CSP, HttpOnly cookies'],
          ['Authentication failures', 'Weak passwords allowed? Lockout? Username enumeration via different errors? MFA bypass?', 'Unlimited guesses or "user not found" vs "wrong password"', 'Rate limiting, MFA, generic errors'],
          ['Security misconfiguration', 'Default creds, directory listing, verbose errors, missing headers, open admin consoles', 'Stack traces, /phpinfo.php, admin:admin works', 'Hardening baseline, remove defaults'],
          ['SSRF', 'Point a URL parameter at `http://169.254.169.254/latest/meta-data/` or `http://127.0.0.1:8080`', 'Server fetches internal resources', 'Allow-list destinations, block metadata IPs, IMDSv2'],
          ['Vulnerable components', 'Check versions (Wappalyzer, retire.js, response headers)', 'Old jQuery / Struts / WordPress plugins with known CVEs', 'Patch, SCA tooling, SBOM'],
          ['File upload', 'Upload `shell.php`, `shell.php.jpg`, change Content-Type, SVG with script', 'Your file executes or is served as HTML', 'Allow-list types, rename, store outside web root'],
          ['CSRF', 'Replay a state-changing request from another site without the token', 'Action succeeds without a valid token', 'Anti-CSRF tokens, SameSite cookies'],
          ['Business logic', 'Negative quantities, change price, skip steps, reuse coupons', 'The app accepts nonsense', 'Server-side validation of every value']
        ] },
        { type: 'note', text: 'The **OWASP Top 10:2025** reshuffles the list (Security Misconfiguration climbs to #2, Software Supply Chain Failures and Mishandling of Exceptional Conditions arrive). The tests above still apply. See [What\'s new: OWASP 2025](#/l/n-owasp) for the full comparison.' },
        { type: 'widget', name: 'checklist' },
        { type: 'list', title: 'Proving impact safely', items: ['IDOR: show ONE other record (ideally a test account you created), not the whole database.', 'SQLi: show the DB version or row count, not customer data.', 'XSS: `alert(document.domain)` proves the origin; no real cookie theft.', 'File upload: a harmless file that prints a marker string, then delete it.', 'Write down timestamps of everything you did, for the client\'s logs.'] }
      ],
      quiz: [
        { q: 'You change order ID 1002 to 1001 and see another customer\'s address. Which risk?', o: ['XSS', 'Broken access control (IDOR)', 'SSRF', 'CSRF'], a: 1, why: 'The server never checked the order belongs to you.' },
        { q: 'A time-based SQLi test (SLEEP 5) makes the response take 5 seconds. This suggests…', o: ['A slow network', 'The input reaches the database query: likely injectable', 'The server is down', 'XSS'], a: 1, why: 'Time delays are a classic blind SQLi signal.' },
        { q: 'Safest way to prove an IDOR?', o: ['Download all customer records', 'Access a test account\'s record you control (or one record) and stop', 'Delete another user', 'Post it on social media'], a: 1, why: 'Minimum data needed to prove impact.' }
      ]
    },
    {
      id: 'v-api', title: 'API and JWT testing', tag: 'VAPT 3.3', level: 'Intermediate', time: '18 min', mock: 'vapt',
      chips: ['OWASP API Top 10', 'BOLA', 'JWT attacks', 'Postman'],
      blocks: [
        { type: 'lead', text: 'An API is a **restaurant\'s kitchen window**: no menu decorations, just orders in and food out. Developers often protect the dining room (website) and forget the kitchen window. Mobile apps and modern sites all talk to APIs, so that is where the bugs are.' },
        { type: 'table', title: 'OWASP API Security Top 10 (2023) in plain English', head: ['ID', 'Name', 'Plain English'], rows: [
          ['API1', 'Broken Object Level Authorization (BOLA)', 'Change an ID, get someone else\'s object (IDOR for APIs)'],
          ['API2', 'Broken Authentication', 'Weak tokens, no rate limit on login, tokens that never expire'],
          ['API3', 'Broken Object Property Level Authorization', 'You can read or write fields you should not (like `role` or `isAdmin`)'],
          ['API4', 'Unrestricted Resource Consumption', 'No limits: huge page sizes, unlimited SMS/OTP sends'],
          ['API5', 'Broken Function Level Authorization', 'A normal user can call admin endpoints'],
          ['API6', 'Unrestricted Access to Sensitive Business Flows', 'Bots can buy all the stock or spam referrals'],
          ['API7', 'Server Side Request Forgery', 'The API fetches URLs you control, including internal ones'],
          ['API8', 'Security Misconfiguration', 'Verbose errors, open CORS, debug endpoints'],
          ['API9', 'Improper Inventory Management', 'Old /v1/ endpoints still live without the new security'],
          ['API10', 'Unsafe Consumption of APIs', 'Blindly trusting data from third-party APIs']
        ] },
        { type: 'widget', name: 'jwt' },
        { type: 'list', title: 'JWT weaknesses to test', items: ['**alg: none** accepted (signature not checked at all)', '**Weak HMAC secret**: crack it offline (`hashcat -m 16500 token.txt wordlist.txt`) and forge tokens', '**Algorithm confusion**: RS256 token re-signed as HS256 using the public key', '**kid / jku header injection**: point the server at a key you control', 'Long or missing `exp`, tokens still valid after logout', 'Sensitive data inside the payload (it is only Base64, anyone can read it)'] },
        { type: 'term', title: 'API recon', host: 'kali@lab: ~', lines: [
          ['ffuf -u https://api.target.lab/FUZZ -w /usr/share/seclists/Discovery/Web-Content/api/api-endpoints.txt -mc 200,401,403', '', 'Find endpoints. 401/403 mean "exists but protected": interesting.'],
          ['curl -s https://api.target.lab/swagger.json | jq ".paths | keys"', '', 'Public API docs list every endpoint for you.'],
          ['curl -s -H "Authorization: Bearer $TOKEN" https://api.target.lab/v1/users/1001', '', 'Old versions (v1) sometimes skip new checks.']
        ] },
        { type: 'tools', items: [['Postman', 'Organise and replay API requests; import Swagger/OpenAPI files.', ''], ['Burp + JWT Editor', 'Intercept mobile/API traffic, edit tokens.', ''], ['jwt_tool', 'Scan and attack JWTs: none alg, key confusion, cracking.', 'python3 jwt_tool.py <token> -M at'], ['Kiterunner', 'API-aware content discovery.', 'kr scan https://api.target.lab -w routes-large.kite']] }
      ],
      quiz: [
        { q: 'BOLA (API1) is basically…', o: ['XSS in APIs', 'IDOR in APIs: accessing objects by changing their ID', 'A slow API', 'Missing HTTPS'], a: 1, why: 'Object-level authorisation missing.' },
        { q: 'Anyone can read a JWT\'s payload because…', o: ['It is encrypted with a public key', 'It is only Base64url encoded, not encrypted', 'Browsers decrypt it', 'It is stored in the URL'], a: 1, why: 'Signed ≠ encrypted. Never put secrets in a JWT payload.' },
        { q: 'A server accepts a JWT with "alg":"none" and an empty signature. Impact?', o: ['None', 'Anyone can forge tokens, for example become admin', 'Only slower logins', 'It breaks HTTPS'], a: 1, why: 'Signature never verified = trust anything.' }
      ]
    }
  ]
});

ATLAS.section({
  id: 'vapt4', track: 'vapt', code: 'VAPT 4', color: 'coral', title: 'Exploit, escalate, report', short: 'VAPT 4 · Exploit & report',
  blurb: 'Exploitation basics, privilege escalation on Linux and Windows, and the report that is the real product of every test.',
  lessons: [
    {
      id: 'v-exploit', title: 'Exploitation basics and shells', tag: 'VAPT 4.1', level: 'Intermediate', time: '18 min', mock: 'vapt',
      chips: ['searchsploit', 'Metasploit', 'reverse vs bind', 'safe exploitation'],
      blocks: [
        { type: 'lead', text: 'Exploitation is **turning a key you found** in the lock. A vulnerability says "this lock is weak". An exploit is the tool that opens it. A shell is you standing inside the room, typing commands on their machine.' },
        { type: 'widget', name: 'shells' },
        { type: 'term', title: 'Classic lab exploitation (Metasploitable 2 on your own network)', host: 'kali@lab: ~', lines: [
          ['searchsploit vsftpd 2.3.4', 'vsftpd 2.3.4 - Backdoor Command Execution (Metasploit) | unix/remote/17491.rb', 'Exploit-DB offline search: version → known exploits.'],
          ['msfconsole -q', '', 'Start Metasploit.'],
          ['use exploit/unix/ftp/vsftpd_234_backdoor', '', 'Select the module.'],
          ['set RHOSTS 192.168.56.101', '', 'Target (your lab VM).'],
          ['run', '[*] Command shell session 1 opened', 'Shell as root on the lab box. This backdoor was planted in the real vsftpd download in 2011.'],
          ['nc -lvnp 4444', 'listening on [any] 4444 ...', 'A manual listener waiting for a reverse shell.'],
          ['python3 -c \'import pty; pty.spawn("/bin/bash")\'', '', 'Upgrade a dumb shell to a proper terminal (then Ctrl+Z, `stty raw -echo; fg`).']
        ] },
        { type: 'cards', title: 'Exploit sources', items: [
          ['📚', 'Exploit-DB / searchsploit', 'Public exploits, searchable offline on Kali.'],
          ['🧰', 'Metasploit', 'Framework with 2,000+ exploits and payloads, plus handlers.'],
          ['🐙', 'GitHub PoCs', 'New CVE proof-of-concepts appear here first. Read the code before running it: some are traps.'],
          ['🏷', 'Nuclei templates', 'Safe detection checks for thousands of CVEs.']
        ] },
        { type: 'list', title: 'Safe exploitation rules', items: ['Get explicit approval for anything that could crash a service (buffer overflows, kernel exploits).', 'Never run a PoC you have not read: public "exploits" sometimes contain malware aimed at pentesters.', 'Prefer read-only proof: `id`, `hostname`, a marker file. No changes to data.', 'Clean up: remove uploaded files, accounts and shells; list everything in the report.', 'Take a screenshot with the date/time and your IP for every proof.'] }
      ],
      quiz: [
        { q: 'Why do pentesters usually prefer reverse shells?', o: ['They are encrypted', 'Outbound connections from the victim usually pass the firewall; inbound ones get blocked', 'They are faster', 'They need no listener'], a: 1, why: 'Firewalls are strict inbound and often relaxed outbound.' },
        { q: 'You find a GitHub PoC for a new CVE. Before running it you should…', o: ['Run it on production quickly', 'Read the code and test it in your lab', 'Share it on social media', 'Disable antivirus everywhere'], a: 1, why: 'Fake PoCs with backdoors are a real thing.' },
        { q: 'What does `searchsploit vsftpd 2.3.4` do?', o: ['Attacks the server', 'Searches the local Exploit-DB copy for known exploits', 'Scans ports', 'Cracks passwords'], a: 1, why: 'It is an offline search, no traffic sent.' }
      ]
    },
    {
      id: 'v-privesc', title: 'Privilege escalation 101: Linux and Windows', tag: 'VAPT 4.2', level: 'Intermediate', time: '20 min', mock: 'vapt',
      chips: ['sudo -l', 'SUID', 'cron', 'GTFOBins', 'SeImpersonate'],
      blocks: [
        { type: 'lead', text: 'Getting a shell as a low user is entering the building as a visitor. **Privilege escalation** is finding the master key: a cleaner\'s cupboard left open, a guard who lets anyone in uniform through. On computers those are misconfigurations, not magic.' },
        { type: 'widget', name: 'privesc' },
        { type: 'table', title: 'Linux checks (in this order)', head: ['Command', 'Looking for'], rows: [
          ['`id; sudo -l`', 'Groups (docker, lxd = instant root) and commands you may run as root'],
          ['`find / -perm -4000 -type f 2>/dev/null`', 'SUID programs that run as their owner (root). Check each on GTFOBins'],
          ['`cat /etc/crontab; ls -la /etc/cron.*`', 'Root jobs running scripts you can edit'],
          ['`getcap -r / 2>/dev/null`', 'Capabilities like cap_setuid on python'],
          ['`ls -la /etc/passwd /etc/shadow`', 'Writable passwd = add your own root user'],
          ['`uname -a`', 'Very old kernels (last resort: kernel exploits can crash the box)'],
          ['`./linpeas.sh`', 'Automates all of the above and colours the juicy bits']
        ] },
        { type: 'table', title: 'Windows checks', head: ['Command', 'Looking for'], rows: [
          ['`whoami /priv`', '**SeImpersonatePrivilege** (common for service accounts) → Potato-style exploits to SYSTEM'],
          ['`whoami /groups`', 'Local admin already? High integrity?'],
          ['`wmic service get name,pathname,startmode`', 'Unquoted service paths with spaces you can write into'],
          ['`reg query HKLM\\SOFTWARE\\Policies\\Microsoft\\Windows\\Installer`', 'AlwaysInstallElevated = any MSI installs as SYSTEM'],
          ['`cmdkey /list`', 'Saved credentials you can reuse with runas'],
          ['`winPEASx64.exe`', 'Automated checks, like linPEAS']
        ] },
        { type: 'defend', items: ['Give sudo rights to exact commands with exact arguments, never editors, find, or interpreters.', 'Audit SUID binaries; remove the bit where not needed.', 'Root cron scripts must be owned and writable only by root.', 'Service accounts with SeImpersonate should be isolated; patch and monitor.', 'This is also what SOC analysts hunt for: see SOC 2.4 on process trees.'] }
      ],
      quiz: [
        { q: '`sudo -l` shows `(root) NOPASSWD: /usr/bin/find`. Why is that dangerous?', o: ['It is not', 'find can run commands (-exec), so you can start a root shell', 'find deletes files', 'It slows the system'], a: 1, why: 'GTFOBins: sudo find . -exec /bin/sh \\; -quit' },
        { q: 'A root cron job runs /opt/scripts/backup.sh, which is world-writable. You…', o: ['Ignore it', 'Add a command to it, wait for cron to run it as root', 'Delete cron', 'Reboot'], a: 1, why: 'Whatever you write runs as root next time.' },
        { q: 'On Windows, SeImpersonatePrivilege for your service account usually means…', o: ['Nothing useful', 'You can likely escalate to SYSTEM with a Potato-style exploit', 'You are already domain admin', 'The firewall is off'], a: 1, why: 'Classic for IIS/MSSQL service accounts.' }
      ]
    },
    {
      id: 'v-report', title: 'Writing the report (and getting hired)', tag: 'VAPT 4.3', level: 'Career', time: '20 min', mock: 'vapt',
      chips: ['report structure', 'finding template', 'certs', 'portfolio'],
      blocks: [
        { type: 'lead', text: 'The client never sees your terminal. They see **the report**. A brilliant hack with a confusing write-up is worth less than a simple finding explained so clearly that the developer fixes it the same day. The report is the product.' },
        { type: 'steps', title: 'Report structure', items: [
          ['Executive summary', 'One page for managers: overall risk, top 3 issues, business impact, no jargon.'],
          ['Scope & method', 'What was tested, when, how (grey box, WSTG), limitations.'],
          ['Findings summary', 'Table: ID, title, severity, status.'],
          ['Detailed findings', 'One section per issue (template below).'],
          ['Appendix', 'Tools, accounts used, cleanup done, raw scan output.']
        ] },
        { type: 'widget', name: 'finding' },
        { type: 'vs', title: 'Weak vs strong finding', a: { h: 'Weak', items: ['"XSS found on site. Critical."', 'No steps to reproduce', 'Screenshot of an alert box only', 'Fix: "sanitize input"'] }, b: { h: 'Strong', items: ['"Stored XSS in product review lets any user run script in admins\' browsers" (CVSS 3.1 5.4, Medium)', 'Numbered steps with the exact request', 'Evidence: request/response + screenshot with timestamp', 'Fix: context-aware output encoding in the review template, CSP, HttpOnly cookies; link to the OWASP cheat sheet'] } },
        { type: 'table', title: 'Certifications for junior VAPT (roughly in order)', head: ['Cert', 'Why'], rows: [
          ['CEH (in progress)', 'Widely requested by Indian employers and HR filters'],
          ['eJPT (INE)', 'Practical, beginner-friendly network pentest exam'],
          ['PNPT (TCM Security)', 'Practical exam with a real report and debrief'],
          ['BSCP (PortSwigger)', 'Proves strong web skills with Burp'],
          ['HTB CPTS', 'Deep, very practical, respected'],
          ['OSCP (OSCP+)', 'The famous hands-on cert; aim for it once comfortable']
        ] },
        { type: 'list', title: 'Portfolio that gets interviews', items: ['Write-ups of retired HTB / TryHackMe boxes on a blog or GitHub (never active ones).', 'A sample pentest report on DVWA or Juice Shop, using the template above.', 'Your CTF practice site and this learning site: you built them, show them.', 'Bug bounty (HackerOne, Bugcrowd, Intigriti, YesWeHack): even one valid low finding is a talking point.', 'Then practise the [Junior VAPT mock interview](#/mock/vapt).'] }
      ],
      quiz: [
        { q: 'Who is the executive summary for?', o: ['Developers', 'Managers and leadership: risk and impact without jargon', 'Other pentesters', 'The attacker'], a: 1, why: 'Decision makers read one page.' },
        { q: 'What makes a finding reproducible?', o: ['A dramatic title', 'Exact numbered steps with the request, plus evidence', 'Using capital letters', 'A long CVSS explanation only'], a: 1, why: 'The developer must be able to see it themselves.' },
        { q: 'Which is safe to publish in a portfolio?', o: ['A client\'s report', 'Write-ups of retired lab machines', 'Active HTB box solutions', 'Your employer\'s scan results'], a: 1, why: 'Retired, public labs only.' }
      ]
    }
  ]
});
