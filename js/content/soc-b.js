/* SOC L1 track, part 2: investigations + shift practice and job prep */
ATLAS.section({
  id: 'soc3', track: 'soc', code: 'SOC 3', color: 'sky', title: 'Investigate like an analyst', short: 'SOC 3 · Investigate',
  blurb: 'Phishing, threat intel lookups, network alerts and malware: the four investigations an L1 does every single day.',
  lessons: [
    {
      id: 'soc-phish', title: 'Phishing triage and email headers', tag: 'SOC 3.1', level: 'Beginner', time: '18 min', mock: 'soc',
      chips: ['SPF / DKIM / DMARC', 'headers', 'message trace', 'purge'],
      blocks: [
        { type: 'lead', text: 'An email header is the **postmarks and stamps** on an envelope. The pretty "From" name is just what the sender wrote on the front. The headers show which post offices really handled it, and whether the sender\'s ID checks passed.' },
        { type: 'steps', title: 'Phishing playbook (user reported email)', items: [
          ['Collect', 'Get the original as an attachment (.eml / .msg), not a forward.'],
          ['Headers', 'SPF, DKIM, DMARC results, Return-Path, Reply-To, first Received hop.'],
          ['Content', 'Links and attachments: check reputation, open only in a sandbox.'],
          ['Scope', 'Message trace: who else got it? Who clicked? Who replied?'],
          ['Contain', 'Purge it from all mailboxes, block sender domain and URL.'],
          ['Clicked?', 'Check sign-ins for those users, reset password and revoke sessions if creds were typed.'],
          ['Close', 'Reply to the reporter (thank them!), document, update block lists.']
        ] },
        { type: 'widget', name: 'header' },
        { type: 'table', title: 'The three email ID checks', head: ['Check', 'Question it answers', 'Where it lives', 'Watch out'], rows: [
          ['SPF', 'Is this server allowed to send for the envelope domain?', 'DNS TXT on the domain: `v=spf1 include:_spf.google.com -all`', 'Checks the Return-Path domain, not the visible From'],
          ['DKIM', 'Was the message signed by the domain and not changed on the way?', '`DKIM-Signature: d=acme.com; s=sel1` → key at `sel1._domainkey.acme.com`', 'A pass for d=evil.com says nothing about acme.com'],
          ['DMARC', 'Does SPF or DKIM pass AND match the visible From domain? What to do if not?', '`_dmarc.acme.com`: `v=DMARC1; p=reject; rua=mailto:...`', '`p=none` only monitors: failing mail is still delivered']
        ] },
        { type: 'note', text: '**What\'s new:** since February 2024 Gmail and Yahoo require bulk senders (5,000+ emails a day) to have SPF, DKIM and DMARC, plus one-click unsubscribe. Outlook.com followed in May 2025. Result: more companies now publish DMARC, and DMARC failures on big brands are a stronger phishing signal.' },
        { type: 'term', title: 'Check a domain\'s email records yourself', host: 'analyst@lab: ~', lines: [
          ['dig +short TXT acme-retail.com | grep spf', '"v=spf1 include:spf.protection.outlook.com -all"', '-all = hard fail anything else. ~all = soft fail.'],
          ['dig +short TXT _dmarc.acme-retail.com', '"v=DMARC1; p=none; rua=mailto:dmarc@acme-retail.com"', 'p=none: they are only watching. Recommend moving to quarantine, then reject.'],
          ['whois micros0ft-support.com | grep -i creation', 'Creation Date: 2026-11-30T08:12:44Z', 'A domain created 2 days ago sending "Microsoft" mail = phishing.']
        ] },
        { type: 'tools', items: [
          ['Microsoft / Google header analyzers', 'Paste headers, get a readable hop-by-hop view.', 'MXToolbox Email Header Analyzer'],
          ['URLScan.io', 'Loads a URL in their browser and shows a screenshot and requests. You never visit it.', 'urlscan.io'],
          ['ANY.RUN / Joe Sandbox / Hybrid Analysis', 'Detonate an attachment in a sandbox and watch what it does.', ''],
          ['PhishTool', 'Purpose-built phishing analysis with a free community edition.', ''],
          ['Defender Threat Explorer / message trace', 'Find every copy of the email in the company and purge it.', '']
        ] },
        { type: 'list', title: 'Red flags in 10 seconds', items: ['Display name says "Microsoft 365" but the address is `security@micros0ft-support.com`.', 'Reply-To goes to a free mailbox (gmail, outlook) different from From.', 'Urgency: "expires today", "final notice", "CEO needs gift cards".', 'Link text says one domain, the real URL (hover) goes somewhere else.', 'Attachments: .html, .iso, .zip with password, .docm, .one, .svg.', 'QR code asking you to log in (quishing): the link escapes email URL scanners.'] },
        { type: 'story', title: 'Uber, 2022', text: 'An attacker bought a contractor\'s password, then spammed MFA push requests for an hour and messaged the contractor on WhatsApp pretending to be Uber IT: "accept it to make them stop". The contractor accepted. Lesson for analysts: many MFA pushes followed by one approval is an alert worth escalating, and number-matching MFA exists for a reason.' }
      ],
      quiz: [
        { q: 'DMARC passes when…', o: ['Any SPF record exists', 'SPF or DKIM passes AND its domain aligns with the visible From domain', 'The email has no attachments', 'The subject is short'], a: 1, why: 'Alignment is the key. SPF pass for evil.com does not protect acme.com.' },
        { q: 'A company\'s DMARC policy is p=none. What happens to spoofed mail that fails DMARC?', o: ['Rejected', 'Quarantined', 'Delivered, only reported', 'Deleted'], a: 2, why: 'p=none is monitor mode. Good first step, but it does not block.' },
        { q: 'A user clicked a phishing link and typed their password. Best next step?', o: ['Tell them to be careful', 'Reset the password, revoke sessions, review sign-ins and mailbox rules', 'Delete their account', 'Nothing, MFA is on'], a: 1, why: 'Assume compromise. Check for inbox forwarding rules and new MFA devices too.' }
      ]
    },
    {
      id: 'soc-intel', title: 'IOCs and threat intel lookups', tag: 'SOC 3.2', level: 'Beginner', time: '14 min',
      chips: ['IOC vs IOA', 'VirusTotal', 'AbuseIPDB', 'defanging', 'TLP'],
      blocks: [
        { type: 'lead', text: 'An **IOC** (indicator of compromise) is a fingerprint left at the crime scene: an IP, domain, URL or file hash. Threat intel lookups are calling the police database: "has anyone seen this fingerprint before?"' },
        { type: 'widget', name: 'ioc' },
        { type: 'table', title: 'Types of indicators', head: ['Indicator', 'Example', 'How long it stays useful'], rows: [
          ['File hash (SHA-256)', '`275a021bbfb6489e54d471899f7db9d1663fc695ec2fe2a2c4538aabf651fd0f`', 'Until the attacker changes one byte'],
          ['IP address', '`203.0.113.77`', 'Days. Attackers rent cheap VPS and move'],
          ['Domain', '`micros0ft-support.com`', 'Days to weeks'],
          ['URL', '`hxxps://login-micros0ft[.]com/owa`', 'Hours to days'],
          ['Email sender', '`security@micros0ft-support.com`', 'One campaign'],
          ['Behaviour (IOA)', 'Word spawns PowerShell that downloads a file', 'Long: behaviour is hard to change']
        ] },
        { type: 'vs', title: 'IOC vs IOA', a: { h: 'IOC: indicator of compromise', items: ['Evidence it already happened', 'Specific artefact: hash, IP, domain', 'Reactive, easy to share', 'Easy for attackers to change'] }, b: { h: 'IOA: indicator of attack', items: ['Behaviour showing an attack in progress', 'Pattern: macro → PowerShell → download', 'Proactive, catches new malware', 'Hard for attackers to avoid'] } },
        { type: 'tools', items: [
          ['VirusTotal', 'Hash, URL, domain and IP reputation from 70+ engines. Search hashes; think before uploading files.', 'virustotal.com'],
          ['AbuseIPDB', 'Community reports of abusive IPs: brute force, scanning, spam. Shows confidence %.', 'abuseipdb.com/check/<ip>'],
          ['GreyNoise', 'Tells you if an IP is just internet background noise (mass scanners) or targeted.', ''],
          ['Shodan / Censys', 'What is that IP running? Open ports, banners, certificates.', 'shodan.io/host/<ip>'],
          ['URLScan.io', 'Safe screenshot and behaviour of a URL.', ''],
          ['AlienVault OTX / MISP', 'Threat intel feeds and pulses with IOCs from campaigns.', ''],
          ['MalwareBazaar / ThreatFox', 'Free databases of malware samples and IOCs (abuse.ch).', ''],
          ['Cisco Talos Intelligence', 'IP and domain reputation, email sender reputation.', '']
        ] },
        { type: 'note', warn: true, text: 'Files you **upload** to VirusTotal can be downloaded by paid users and researchers. Never upload internal documents, customer data or anything confidential. Search by **hash** first. Clean lookups do not prove safety either: brand-new phishing domains have zero detections on day one.' },
        { type: 'table', title: 'TLP 2.0: who may I share this with?', head: ['Label', 'Meaning'], rows: [
          ['TLP:RED', 'Only the people in the room / on the call'],
          ['TLP:AMBER+STRICT', 'Only inside your organisation'],
          ['TLP:AMBER', 'Your organisation and its clients who need to know'],
          ['TLP:GREEN', 'Your community (for example other banks), not public'],
          ['TLP:CLEAR', 'Public, share freely']
        ] },
        { type: 'exam', title: 'Interview hooks', items: ['"An IP comes back clean on VirusTotal. Is it safe?" No: check AbuseIPDB, GreyNoise, who owns it (VPS? residential?), first-seen date and what it actually did in your logs.', '**Defang** before pasting into tickets or chat: `hxxp://evil[.]com`, `203.0.113[.]77`. Stops accidental clicks and auto-previews.'] }
      ],
      quiz: [
        { q: 'Which indicator is the easiest for an attacker to change?', o: ['File hash', 'TTPs', 'Tools', 'Network artefacts'], a: 0, why: 'Recompile or add a byte: brand-new hash.' },
        { q: 'Why defang URLs in tickets?', o: ['To make them shorter', 'So nobody clicks them and tools do not auto-open them', 'It is required by law', 'To encrypt them'], a: 1, why: 'hxxp and [.] break the link on purpose.' },
        { q: 'Intel marked TLP:AMBER+STRICT can be shared…', o: ['Publicly', 'Only inside your organisation', 'With anyone in your industry', 'Only with the attacker'], a: 1, why: 'AMBER+STRICT = your organisation only.' }
      ]
    },
    {
      id: 'soc-netalerts', title: 'Network alerts: IDS, beaconing and DNS', tag: 'SOC 3.3', level: 'Intermediate', time: '16 min',
      chips: ['Snort / Suricata', 'Zeek', 'beaconing', 'DNS tunnelling', 'Wireshark'],
      blocks: [
        { type: 'lead', text: 'Malware that has taken over a laptop needs to **phone home** for orders, like a spy checking a dead-drop every hour. People browse in random bursts. Machines call home on a timer. That rhythm is called **beaconing**, and it gives malware away.' },
        { type: 'widget', name: 'beacon' },
        { type: 'vs', title: 'IDS vs IPS', a: { h: 'IDS: intrusion detection', items: ['Watches a copy of traffic (SPAN / TAP)', 'Alerts only, never blocks', 'Cannot break the network', 'Example: Suricata or Snort in IDS mode, Zeek'] }, b: { h: 'IPS: intrusion prevention', items: ['Sits inline, traffic flows through it', 'Can drop packets / reset connections', 'A false positive can block real business', 'Example: Suricata inline, NGFW IPS modules'] } },
        { type: 'term', title: 'Anatomy of a Snort / Suricata rule', host: 'local.rules', lines: [
          ['alert tcp any any -> $HOME_NET 22 (msg:"Possible SSH brute force"; flags:S; detection_filter:track by_src, count 5, seconds 60; sid:1000001; rev:1;)', '', '**action** alert · **protocol** tcp · **source** any any · **direction** -> · **destination** our network port 22 · **options** in brackets. Fires when one source sends more than 5 new SSH connections in 60 seconds.']
        ] },
        { type: 'table', title: 'Wireshark filters an analyst actually uses', head: ['Filter', 'Shows'], rows: [
          ['`ip.addr == 10.0.0.15`', 'Everything to or from one host'],
          ['`tcp.flags.syn == 1 && tcp.flags.ack == 0`', 'Connection attempts (spot port scans)'],
          ['`dns.qry.name contains "xyz"`', 'DNS lookups for a domain'],
          ['`http.request.method == "POST"`', 'Uploads and form submissions'],
          ['`tls.handshake.extensions_server_name`', 'Which HTTPS sites were visited (SNI)'],
          ['`http.response.code >= 400`', 'Errors: scanning, brute forcing'],
          ['`!(arp or dns or icmp)`', 'Hide the noise']
        ] },
        { type: 'list', title: 'DNS signs of trouble', items: [
          '**Long random subdomains**: `a9f3k2...x7.data.evil.com`. Data hidden inside DNS (tunnelling, iodine, dnscat2).',
          '**Lots of TXT queries** from one host.',
          '**Newly registered domains** (days old) contacted by a laptop.',
          '**DGA** domains: hundreds of NXDOMAIN failures for random names. Malware hunting for its server.',
          'A laptop using its own DNS server (port 53 to the internet) instead of the company resolver.'
        ] },
        { type: 'tools', items: [['Zeek', 'Turns traffic into neat logs (conn.log, dns.log, http.log, ssl.log). Perfect for hunting.', 'zeek -r capture.pcap'], ['RITA', 'Reads Zeek logs and scores beacons, long connections and DNS tunnelling.', 'rita import && rita view'], ['Wireshark / tshark', 'Packet-level truth. You already know it.', 'tshark -r cap.pcap -Y dns -T fields -e dns.qry.name'], ['Suricata', 'Open-source IDS/IPS with the free ET Open ruleset.', 'suricata -r cap.pcap -l out/']] }
      ],
      quiz: [
        { q: 'A laptop connects to the same IP every 60 seconds (±3 s) all night. Most likely?', o: ['A user browsing', 'Malware beaconing to C2', 'Printer warming up', 'A DNS cache'], a: 1, why: 'Machine-regular timing at night is the classic beacon signal.' },
        { q: 'Main risk of an IPS compared with an IDS?', o: ['It cannot see traffic', 'A false positive can block legitimate traffic', 'It is slower to install', 'It needs Wi-Fi'], a: 1, why: 'Inline = it can break things.' },
        { q: 'Hundreds of DNS lookups for long random subdomains of one domain suggest…', o: ['DNS tunnelling / exfiltration', 'A slow website', 'An expired certificate', 'A DHCP problem'], a: 0, why: 'Data is being smuggled inside the query names.' }
      ]
    },
    {
      id: 'soc-malware', title: 'Malware and ransomware: first response', tag: 'SOC 3.4', level: 'Intermediate', time: '15 min', mock: 'soc',
      chips: ['ransomware timeline', 'isolate', 'hashes', 'patient zero'],
      blocks: [
        { type: 'lead', text: 'Ransomware is not one event. It is a **burglary that takes days**: break in, look around, steal keys, open every room, take valuables, then set the fire. Each step leaves logs. The earlier an L1 raises the alarm, the cheaper the fix.' },
        { type: 'widget', name: 'ransom' },
        { type: 'steps', title: 'L1 checklist for a malware alert', items: [
          ['Confirm', 'What did EDR/AV see? Blocked, or did it run?'],
          ['Process tree', 'How did it start: email, USB, browser download, another process?'],
          ['Network', 'Did it connect anywhere? Which IP/domain?'],
          ['Hash', 'Get the SHA-256, search VirusTotal / MalwareBazaar.'],
          ['Scope', 'Search the hash and domain across all hosts in EDR/SIEM.'],
          ['Contain', 'Isolate the host if it ran, per playbook.'],
          ['Escalate', 'With hash, host, user, timeline and what you already did.']
        ] },
        { type: 'table', title: 'Hashes in one minute', head: ['Algorithm', 'Length', 'Use today'], rows: [
          ['MD5', '32 hex chars', 'Still in threat feeds, but broken (collisions). Never for security decisions alone'],
          ['SHA-1', '40 hex chars', 'Legacy, also broken for collisions'],
          ['SHA-256', '64 hex chars', 'The standard for sharing malware IOCs']
        ] },
        { type: 'term', title: 'Get a file hash', host: 'analyst@lab: ~', lines: [
          ['sha256sum suspicious.exe', '275a021bbfb6489e54d471899f7db9d1663fc695ec2fe2a2c4538aabf651fd0f  suspicious.exe', 'This one is the harmless EICAR test file every antivirus flags on purpose.'],
          ['Get-FileHash .\\suspicious.exe -Algorithm SHA256', '', 'Same on Windows PowerShell.'],
          ['certutil -hashfile suspicious.exe SHA256', '', 'Old-school Windows built-in.']
        ] },
        { type: 'list', title: 'Ransomware warning signs (escalate as P1)', items: ['`vssadmin delete shadows`, `wbadmin delete catalog`, `bcdedit /set recoveryenabled no`', 'Many files renamed with a new extension in minutes; ransom note files (README.txt / .html) appearing', 'Mass SMB writes from one host to file servers', 'AV/EDR tampering, Defender real-time protection disabled (5001)', 'rclone, MEGAsync or WinSCP on a server you do not expect: data theft before encryption (double extortion)', 'Domain admin logons at odd hours on many machines'] },
        { type: 'story', title: 'WannaCry, 2017', text: 'WannaCry spread through the SMBv1 flaw EternalBlue (MS17-010), patched two months earlier, and hit over 200,000 machines including UK hospitals. A researcher, Marcus Hutchins, noticed the malware checked an unregistered domain and registered it; that "kill switch" stopped new infections. Lessons: patch fast, block SMB (445) from the internet, and read what the malware actually does.' },
        { type: 'story', title: 'Colonial Pipeline, 2021', text: 'The way in was one old VPN account without MFA, whose password had leaked. The company shut down fuel pipelines on the US east coast and paid about 4.4 million dollars. One alert on "VPN login to an inactive account" might have changed the story.' }
      ],
      quiz: [
        { q: 'Why isolate rather than shut down an infected laptop?', o: ['Shutting down is slower', 'Memory evidence is lost on shutdown, isolation stops spread and keeps it', 'Isolation deletes malware', 'Laws require it'], a: 1, why: 'RAM holds running malware, keys and connections. L2 may need it.' },
        { q: 'Which hash should you share as an IOC?', o: ['MD5', 'CRC32', 'SHA-256', 'Base64'], a: 2, why: 'SHA-256 is the standard; MD5 and SHA-1 have known collisions.' },
        { q: '`vssadmin delete shadows /all /quiet` on many hosts at 2 AM. Priority?', o: ['P4', 'P3', 'P1, ransomware is about to encrypt', 'Ignore, it is backup maintenance'], a: 2, why: 'Deleting restore points is a final step before encryption.' }
      ]
    }
  ]
});

ATLAS.section({
  id: 'soc4', track: 'soc', code: 'SOC 4', color: 'teal', title: 'Shift practice & getting hired', short: 'SOC 4 · Practice & hire',
  blurb: 'Playbooks for the top use cases, a full alert-queue simulator, ticket writing, and a home lab that gets you interviews.',
  lessons: [
    {
      id: 'soc-usecases', title: 'Top detection use cases with playbooks', tag: 'SOC 4.1', level: 'Intermediate', time: '18 min', mock: 'soc',
      chips: ['brute force', 'impossible travel', 'MFA fatigue', 'exfiltration'],
      blocks: [
        { type: 'lead', text: 'A **use case** is one specific "bad thing we want to catch" plus the rule that catches it. A **playbook** is the recipe card an analyst follows when it fires. Most L1 work is the same dozen recipes, done well.' },
        { type: 'table', title: 'The dozen you will see every week', head: ['Use case', 'Check', 'Typical L1 action'], rows: [
          ['Brute force', 'Count of 4625 / SSH failures per IP, any success after?', 'Block IP; if success → escalate, reset account'],
          ['Password spraying', 'Few failures across many users from one IP', 'Block IP, check which users later succeeded'],
          ['Impossible travel', 'Two logins far apart too quickly. VPN? Same device? MFA?', 'FP if corporate VPN/proxy; else revoke sessions + escalate'],
          ['MFA fatigue', 'Many MFA push denials then an approval', 'Escalate, revoke sessions, call the user on a known number'],
          ['New admin / group change', '4720 / 4728 / 4732 with or without a change ticket', 'No ticket → escalate'],
          ['Suspicious PowerShell', 'Encoded command, download cradle, parent process', 'Isolate if it ran and called out; escalate'],
          ['Malware detected', 'Blocked or executed? Process tree, hash, spread', 'Isolate if executed; scope the hash'],
          ['Phishing reported', 'Headers, URL, who else received / clicked', 'Purge, block, reset clickers'],
          ['Data exfiltration', 'Large uploads, cloud storage, odd hours, leaver list', 'Escalate quietly with evidence; do not alert the user'],
          ['Internal port scan', 'Source host: scanner, admin, or infected laptop?', 'Benign if approved scanner; else isolate + escalate'],
          ['Log cleared / audit off', '1102, 104, 4719 on servers', 'Escalate as high'],
          ['Newly registered domain', 'Domain age, who visited it, what was downloaded', 'Block domain, check hosts that resolved it']
        ] },
        { type: 'steps', title: 'Sample playbook: password spraying (Microsoft 365)', items: [
          ['Confirm pattern', 'Sign-in logs: 1-2 failures for many accounts from one IP / ASN.'],
          ['Enrich IP', 'AbuseIPDB, GreyNoise, hosting provider, country.'],
          ['Any success?', 'Filter the same IP for successful sign-ins (ResultType 0).'],
          ['If success', 'Revoke sessions, reset password, check MFA methods and inbox rules. Escalate.'],
          ['Block', 'Add IP / range to Conditional Access named locations or firewall block list.'],
          ['Document', 'Users targeted, IPs, results, actions, tuning ideas.']
        ] },
        { type: 'term', title: 'KQL for that playbook (Microsoft Sentinel)', host: 'Sentinel › Logs', lines: [
          ['SigninLogs | where TimeGenerated > ago(1h) | where ResultType == "50126" | summarize Users = dcount(UserPrincipalName), Tries = count() by IPAddress | where Users > 10 | order by Users desc', '', 'Error 50126 = invalid username or password. Many different users from one IP = spraying.'],
          ['SigninLogs | where IPAddress == "203.0.113.77" and ResultType == "0" | project TimeGenerated, UserPrincipalName, AppDisplayName, Location', '', 'Did any of them succeed?']
        ] },
        { type: 'story', title: 'MGM Resorts, 2023', text: 'Attackers found an employee on LinkedIn, called the IT help desk pretending to be them, and got the account reset. The ransomware outage cost MGM around 100 million dollars. Use cases that would have helped: "help-desk password reset + new MFA device registered + sign-in from a new location within an hour".' }
      ],
      quiz: [
        { q: 'Password spraying looks like…', o: ['Many failures for one user', 'One or two failures each across many users from one source', 'One success at 9 AM', 'A new service installed'], a: 1, why: 'Spraying avoids lockouts by trying one password per account.' },
        { q: 'Impossible travel alert, but both logins came through the company VPN gateway in Frankfurt. Verdict?', o: ['True positive, escalate', 'False positive; suggest excluding VPN egress IPs', 'Benign true positive', 'Ignore without notes'], a: 1, why: 'Nobody travelled; the rule misread the VPN exit.' },
        { q: 'A user who resigned last week uploads 4 GB of HR files to personal cloud storage at midnight. What should L1 avoid?', o: ['Collecting evidence', 'Escalating to L2', 'Messaging the user to ask about it', 'Noting the timeline'], a: 2, why: 'Never tip off a suspected insider; HR and legal lead that conversation.' }
      ]
    },
    {
      id: 'soc-shift', title: 'Shift simulator: work a real alert queue', tag: 'SOC 4.2', level: 'Practice', time: '25 min', mock: 'soc',
      chips: ['9 alerts', 'evidence', 'verdicts', 'report card'],
      blocks: [
        { type: 'lead', label: 'How this works', text: 'It is 09:00 and you are on shift at **Acme Retail**. Nine alerts are waiting. For each one: open it, click the evidence buttons you would really check (each costs shift time), then decide: close as false positive, close as benign, or escalate. Escalations also ask for your first action. At the end you get a report card like a real SOC lead would give.' },
        { type: 'widget', name: 'shift' },
        { type: 'list', title: 'What the scoring rewards', items: ['**Never missing a true positive.** Closing a real attack as FP costs the most.', 'Checking evidence before deciding (at least two sources).', 'Not escalating noise: over-escalation wastes L2 time.', 'Picking the right first action for real incidents.', 'Speed matters, but it is the last thing that counts.'] },
        { type: 'note', text: 'All names, IPs and domains here are made up (IPs use documentation ranges like 203.0.113.x). The patterns are real: each alert is modelled on something SOC teams see weekly.' }
      ],
      quiz: [
        { q: 'Which mistake is worst in a SOC queue?', o: ['Escalating a benign alert', 'Closing a real attack as a false positive', 'Taking 5 extra minutes', 'Writing long notes'], a: 1, why: 'A missed true positive lets the attacker continue unseen.' },
        { q: 'Before closing an alert as benign because "the user said it was them", you should…', o: ['Close it', 'Verify with an independent source (ticket, manager, asset owner, logs)', 'Escalate to the CEO', 'Delete the alert'], a: 1, why: 'Attackers can answer the user\'s chat too. Verify independently.' }
      ]
    },
    {
      id: 'soc-ticket', title: 'Writing tickets, escalations and handovers', tag: 'SOC 4.3', level: 'Beginner', time: '12 min',
      chips: ['ticket template', 'escalation', 'handover'],
      blocks: [
        { type: 'lead', text: 'Your ticket is a **relay baton**. If L2 has to redo your work because the notes say "checked, looks bad", you dropped it. A good ticket lets someone who has never seen the alert understand it in 60 seconds.' },
        { type: 'table', title: 'The escalation template', head: ['Section', 'Example'], rows: [
          ['Summary (1 line)', 'Successful RDP login to FIN-SRV-02 from 203.0.113.77 after 412 failures; new local admin created.'],
          ['Verdict + severity', 'True positive, P1'],
          ['Who / what / where / when', 'Account svc_backup · host FIN-SRV-02 · source 203.0.113.77 (VPS, NL) · 02:14-02:31 UTC'],
          ['Evidence', '4625 ×412 (0xC000006A) → 4624 type 10 → 4720 "helpdesk2" → 4732 Administrators. AbuseIPDB 100% confidence.'],
          ['Actions taken', 'Host isolated via EDR at 02:40 UTC. IP blocked on firewall.'],
          ['Ask for L2', 'Confirm scope on other servers, disable svc_backup, decide on password reset for service.'],
          ['IOCs (defanged)', '203.0.113[.]77 · account helpdesk2']
        ] },
        { type: 'vs', title: 'Weak vs strong notes', a: { h: 'Weak', items: ['"FP"', '"User says OK, closing"', '"Suspicious login, pls check"', '"Escalating."'] }, b: { h: 'Strong', items: ['"FP: source is corporate VPN egress 198.51.100.10 (see VPN asset list). Suggest exclusion."', '"Benign: confirmed with ticket CHG-4471 and manager R. Iyer on Teams at 10:12."', '"Login from new country + new MFA device + inbox rule to external address. TP, P2."', '"Escalated to L2 (A. Khan) at 10:20 with host isolated."'] } },
        { type: 'widget', name: 'ticket' },
        { type: 'list', title: 'Shift handover checklist', items: ['Open incidents and who owns them', 'Anything you are waiting on (user reply, L2 decision, vendor)', 'Noisy rules today and any temporary suppression', 'Systems down or log sources missing', 'Anything odd that did not become a ticket yet'] }
      ],
      quiz: [
        { q: 'What makes an escalation useful to L2?', o: ['Length', 'Clear summary, evidence, actions already taken and a specific ask', 'Using capital letters', 'Attaching every log'], a: 1, why: 'L2 should not have to redo your triage.' },
        { q: 'Why defang IOCs in a ticket?', o: ['Saves space', 'Prevents accidental clicks and auto-previews', 'Required by Splunk', 'Encrypts them'], a: 1, why: 'hxxp and [.] keep links dead.' }
      ]
    },
    {
      id: 'soc-lab', title: 'Build your SOC home lab and get hired', tag: 'SOC 4.4', level: 'Career', time: '20 min', mock: 'soc',
      chips: ['Wazuh lab', 'Sysmon', 'practice platforms', 'certs', 'CV lines'],
      blocks: [
        { type: 'lead', text: 'Recruiters for SOC L1 roles have hundreds of CVs saying "passionate about cyber security". What makes yours different is **proof**: "I built this, attacked it, caught myself, and wrote it up." A free home lab gives you exactly that.' },
        { type: 'steps', title: 'A weekend Wazuh lab (all free)', items: [
          ['Hypervisor', 'VirtualBox or VMware Workstation Pro (free for personal use). 16 GB RAM is comfortable.'],
          ['Wazuh server', 'Ubuntu VM + the Wazuh all-in-one install script (from the official Quickstart).'],
          ['Windows victim', 'Windows 10/11 evaluation VM + Wazuh agent + Sysmon with a community config.'],
          ['Linux victim', 'Ubuntu server with SSH + Wazuh agent.'],
          ['Attacker', 'Kali VM on the same host-only network.'],
          ['Attack yourself', 'Hydra SSH brute force, encoded PowerShell, Atomic Red Team tests.'],
          ['Detect + write up', 'Screenshot the alerts, write a ticket for each, publish on GitHub / LinkedIn.']
        ] },
        { type: 'term', title: 'Lab commands (on YOUR lab machines only)', host: 'kali@lab: ~', lines: [
          ['curl -sO https://packages.wazuh.com/<version>/wazuh-install.sh && sudo bash ./wazuh-install.sh -a', '', 'On the Ubuntu server. Take the exact version from the Wazuh Quickstart page.'],
          ['hydra -l labuser -P top100.txt ssh://192.168.56.20 -t 4', '', 'Simulate an SSH brute force against your own Linux VM. Watch the alerts appear in Wazuh.'],
          ['nmap -sS -p- 192.168.56.0/24', '', 'Generate scan traffic for IDS practice.'],
          ['powershell -nop -enc VwByAGkAdABlAC0ASABvAHMAdAAgACIAbABhAGIAIgA=', '', 'Harmless encoded command (Write-Host "lab"). Triggers PowerShell logging and Sysmon rules on the Windows VM.']
        ] },
        { type: 'table', title: 'Practice platforms', head: ['Platform', 'Best for'], rows: [
          ['TryHackMe SOC Level 1 path', 'Guided rooms: Splunk, Wireshark, phishing, Wazuh basics'],
          ['LetsDefend', 'Realistic SOC simulator with an alert queue and playbooks'],
          ['Blue Team Labs Online', 'Investigation challenges (phishing, logs, PCAPs)'],
          ['CyberDefenders', 'Blue-team CTF labs with real datasets'],
          ['Splunk Boss of the SOC (BOTS)', 'Free datasets to practise SPL hunts'],
          ['Hack The Box Sherlocks', 'Defensive investigation scenarios']
        ] },
        { type: 'table', title: 'Certifications that help for SOC L1 (in a sensible order)', head: ['Cert', 'Why'], rows: [
          ['ISC2 CC ✅', 'You have it. Shows fundamentals'],
          ['CEH (in progress)', 'Attacker mindset; asked for by many Indian employers'],
          ['CompTIA Security+', 'Most recognised entry-level cert worldwide'],
          ['Microsoft SC-200', 'Sentinel + Defender XDR, very practical for MSSP jobs'],
          ['Splunk Core Certified User', 'Cheap, proves SPL basics'],
          ['BTL1 or CyberDefenders CCD', 'Hands-on blue-team practical exams'],
          ['CompTIA CySA+', 'Analyst-level, good for the L1 → L2 step']
        ] },
        { type: 'list', title: 'CV lines you can honestly write after the lab', items: [
          'Deployed **Wazuh SIEM** with Windows (Sysmon) and Linux agents in a home lab; built custom rules for SSH brute force and encoded PowerShell.',
          'Simulated attacks with Hydra, Nmap and Atomic Red Team; triaged 20+ resulting alerts and documented verdicts in ticket format.',
          'Ran **OpenVAS** vulnerability scans and prioritised findings by CVSS and exploitability.',
          'Analysed packet captures in **Wireshark** to identify port scans and beaconing.'
        ] },
        { type: 'note', text: 'Ready to test yourself? The SOC L1 mock interview follows your answers the way a real panel does: [start it here](#/mock/soc).' }
      ],
      quiz: [
        { q: 'What makes a home lab valuable on a CV?', o: ['Expensive hardware', 'Proof you built, attacked and detected, with write-ups', 'Using only paid tools', 'Many VMs'], a: 1, why: 'Evidence of hands-on work beats adjectives.' },
        { q: 'Which cert focuses on Microsoft Sentinel and Defender XDR?', o: ['SC-200', 'OSCP', 'CCNA', 'PMP'], a: 0, why: 'SC-200 = Microsoft Security Operations Analyst.' }
      ]
    }
  ]
});
