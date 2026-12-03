ATLAS.section({
  id: 'career', code: 'LINE 7', color: 'rose', title: 'Interview & career', short: 'Interview & career',
  blurb: 'How to pass the CEH exam, tell your career-switch story, and walk into SOC L1 and junior VAPT interviews ready.',
  lessons: [
  {
    id: 'k-tips', title: 'Interview tips that actually work', tag: 'JOB 1', level: 'Basic', time: '12 min', mock: 'hr',
    blocks: [
      { type: 'lead', text: 'An interview is not an exam with one right answer. It is the panel asking: **"Can this person think, learn and explain?"** A clear "I don\'t know X, but here is how I would find out" beats a confident wrong answer every time.' },
      { type: 'steps', title: 'The answer formula for technical questions', items: [['Define', 'One plain sentence: "ARP poisoning is…"'], ['Example', 'A real or lab example: "In my lab I used Bettercap to…"'], ['Detect / defend', 'How a SOC spots it, how you fix it'], ['Stop', 'Leave a hook they can ask about. Don\'t ramble.']] },
      { type: 'vs', title: 'Do & don\'t', a: { h: 'Don\'t', items: ['Recite textbook definitions only', 'Claim tools you have only seen on YouTube', 'Say "I hacked a website" (sounds illegal)', 'Bad-mouth your old job', 'Guess wildly'] }, b: { h: 'Do', items: ['Use your lab and TryHackMe/HTB rooms as examples', 'Say "familiar with" vs "hands-on" honestly', 'Think out loud on scenario questions', 'Ask a clarifying question when a scenario is vague', 'End with a smart question for them'] } },
      { type: 'cards', title: 'The STAR method (for "tell me about a time…")', items: [['📍', 'Situation', 'Set the scene in one line.'], ['🎯', 'Task', 'What you had to do.'], ['🛠', 'Action', 'What YOU did, step by step. Biggest part.'], ['🏁', 'Result', 'Outcome with a number if possible.']] },
      { type: 'list', title: 'Questions to ask THEM at the end', items: ['"What does a typical shift look like for an L1 analyst here?"', '"Which SIEM and EDR do you use?"', '"How do L1 analysts grow into L2 or threat hunting here?"', '"What does success look like in the first 90 days?"', '"Do you support certifications or lab time?"'] },
      { type: 'list', title: 'The day before', items: ['Re-read the job description; map each tool they list to something you\'ve done.', 'Prepare 3 stories: a lab project, a time you learned fast, a time you handled pressure (your video deadlines count!).', 'Revise ports, OSI, CIA, TCP handshake, Event IDs, OWASP Top 10. They come up in almost every first round.', 'Read one recent incident (see "Threat trends") so you can discuss it.', 'Test your camera, mic and internet for online rounds.'] },
      { type: 'note', text: 'Practise out loud in the **[mock interviews](#/mock)**. Each answer has highlighted points the interviewer can drill into, the same way real panels do.' }
    ],
    quiz: [
      { q: 'You don\'t know an answer. Best response?', o: ['Make something up confidently', 'Stay silent', 'Say what you do know and how you would find the rest', 'Change the topic'], a: 2, why: 'Honesty + a method shows how you will work on the job.' }
    ]
  },
  {
    id: 'k-pitch', title: 'Your career-switch story & CV', tag: 'JOB 2', level: 'Basic', time: '10 min', mock: 'hr',
    blocks: [
      { type: 'lead', text: 'Switching from a non-IT field is a **strength if you frame it right**. Video editors, for example, already do frame-by-frame attention to detail, work under deadlines, handle large files and learn complex software. That is what a SOC analyst does with logs.' },
      { type: 'term', title: '"Tell me about yourself", 60-second template', host: 'say it out loud', lines: [
        ['Past (15 sec)', '"I worked as a video editor for X years, where I learned to spot tiny details across hours of footage and deliver under tight deadlines."', ''],
        ['Pivot (15 sec)', '"I got curious about how systems get attacked, completed ISC2 CC, and I\'m now finishing CEH."', ''],
        ['Proof (20 sec)', '"I built a home lab with Kali, Wazuh and OpenVAS. For example, I detected a simulated SSH brute force in Wazuh and wrote it up."', ''],
        ['Future (10 sec)', '"I\'m looking for a SOC L1 role where I can grow into incident response."', '']
      ] },
      { type: 'cards', title: 'Translate your past skills', items: [['🎞', 'Frame-by-frame review', '→ Careful log and alert review, spotting anomalies.'], ['⏰', 'Client deadlines', '→ SLA-driven ticket handling in a 24×7 SOC.'], ['🧰', 'Learning complex software', '→ Learning SIEM, EDR and new tools fast.'], ['🗂', 'Organising large projects', '→ Documentation, case notes, reports.'], ['🗣', 'Explaining to clients', '→ Writing incident summaries for non-technical managers.']] },
      { type: 'list', title: 'CV rules for cyber roles', items: ['Top: a 2-line summary with target role (SOC L1 / junior VAPT).', 'Skills split into **Hands-on** (Wazuh, Burp, Nmap, Wireshark, OpenVAS) and **Familiar** (Snort, Nessus, Metasploit). Honest and still impressive.', '**Projects section** with outcomes: "Deployed Wazuh on 3 VMs, wrote 5 custom rules, detected brute force and FIM changes."', 'Link a GitHub or blog with lab write-ups (this kind of site counts!).', 'Certs: ISC2 CC, CEH (in progress / with date).', 'One page if under 3 years in the field. ATS-friendly: plain layout, no tables or images for text.'] },
      { type: 'note', text: 'Building small public projects (a learning site, CTF write-ups, a Wazuh detection guide) is one of the strongest signals a career switcher can give.' }
    ],
    quiz: [
      { q: 'Best way to list a tool you only tried once?', o: ['Expert', 'Leave it out entirely', 'Under "Familiar with"', 'Lie and practise later'], a: 2, why: 'Honest, and still shows exposure.' }
    ]
  },
  {
    id: 'k-roles', title: 'SOC L1 vs junior VAPT: the real job', tag: 'JOB 3', level: 'Basic', time: '10 min', mock: 'soc',
    blocks: [
      { type: 'lead', text: 'A **SOC analyst** is the **security guard watching CCTV** 24×7, deciding which alarms are real. A **VAPT tester** is the **inspector hired to try breaking in** and write a report on every weak lock. Both are great entry points; they suit different personalities.' },
      { type: 'vs', title: 'Side by side', a: { h: 'SOC L1 (blue team)', items: ['Monitor SIEM alerts, triage true vs false positive', 'Follow playbooks, escalate to L2', 'Tools: Splunk/Sentinel/QRadar/Wazuh, EDR, ticketing', 'Shifts (often 24×7 rotation)', 'Asked about: logs, Event IDs, phishing analysis, MITRE ATT&CK, incident response'] }, b: { h: 'Junior VAPT (red team)', items: ['Scan and test apps/networks within a scope', 'Verify findings, remove false positives', 'Tools: Burp, Nmap, Nessus, Metasploit, sqlmap', 'Mostly day shifts, project deadlines', 'Asked about: OWASP Top 10, Burp workflow, Nmap flags, report writing'] } },
      { type: 'steps', title: 'A SOC L1 alert, start to finish', items: [['Alert fires', '"Multiple failed logins then success: user ravi"'], ['Gather context', 'Source IP, geo, time, device, user\'s normal behaviour'], ['Check intel', 'IP on AbuseIPDB / VirusTotal'], ['Decide', 'True positive? False positive? Need more info?'], ['Act / escalate', 'Disable account, block IP, ticket to L2 with notes'], ['Document', 'Clear timeline so anyone can follow']] },
      { type: 'steps', title: 'A VAPT engagement, start to finish', items: [['Scope & permission', 'Signed rules of engagement'], ['Recon & scanning', 'Nmap, Nessus, Burp crawl'], ['Exploit & verify', 'Prove impact safely'], ['Report', 'Findings, CVSS, evidence, fixes'], ['Retest', 'Confirm the fixes work']] },
      { type: 'cards', title: 'Next skills to add after CEH', items: [['🔎', 'For SOC', 'A SIEM query language (SPL or KQL), Sysmon, incident response basics, BTL1 or Security+ / CySA+.'], ['🗡', 'For VAPT', 'PortSwigger labs, HTB machines, report writing, eJPT → PNPT/OSCP later.']] }
    ],
    quiz: [
      { q: 'A SOC L1 analyst\'s main job is…', o: ['Writing exploits', 'Triaging alerts and escalating real incidents', 'Selling firewalls', 'Designing networks'], a: 1, why: 'Monitor, triage, escalate, document.' }
    ]
  },
  {
    id: 'k-exam', title: 'CEH exam strategy & study plan', tag: 'JOB 4', level: 'Basic', time: '8 min',
    blocks: [
      { type: 'lead', text: 'CEH is wide, not deep: **20 modules, lots of names**. Treat it like learning a city map: know every district by name and what it is famous for, then visit the important ones in your lab.' },
      { type: 'table', title: 'A 6-week plan using this site', head: ['Week', 'Stations', 'Lab work'], rows: [
        ['1', 'Foundations + M01-M02', 'Set up lab, practise Linux tasks, OSINT on a test domain'],
        ['2', 'M03-M05', 'Nmap every scan type on Metasploitable; run OpenVAS'],
        ['3', 'M06-M08', 'Hydra/John/Hashcat; Wireshark filters; a malware triage on a known sample hash'],
        ['4', 'M09-M12', 'GoPhish demo, hping3 in lab, write one Snort rule'],
        ['5', 'M13-M16', 'DVWA (all low levels), sqlmap, Burp; Wi-Fi on your own router'],
        ['6', 'M17-M20 + cloud + mock tests', 'flaws.cloud, CyberChef, two timed 125-question practice tests']
      ] },
      { type: 'list', title: 'Exam-day tactics', items: ['4 hours for 125 questions ≈ under 2 minutes each. Flag and move on.', 'Read the LAST line of the question first: "Which tool…", "What is the BEST…".', 'Eliminate two answers, then choose. Watch for "NOT" and "EXCEPT".', 'Tool-identification questions are common: know what each famous tool does.', 'Many questions are scenarios: map them to a phase (recon, scanning, etc.) first.'] },
      { type: 'exam', title: 'High-frequency topics', items: ['Nmap flags and scan types', 'Port numbers', 'Password attack types, hash types and tools', 'OWASP Top 10, SQLi types, XSS types', 'Wireless encryption (WEP/WPA/WPA2/WPA3)', 'Crypto: symmetric vs asymmetric, hashing, PKI, which key signs/encrypts', 'Cloud models and shared responsibility', 'Laws and frameworks'] }
    ],
    quiz: [
      { q: 'A question ends with "…which is NOT a passive technique?" Your first move?', o: ['Pick the first passive answer', 'Note the NOT, find the active one', 'Skip it', 'Pick the longest answer'], a: 1, why: 'Negative wording is the #1 trap.' }
    ]
  }
  ]
});
