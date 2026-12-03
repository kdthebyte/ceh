/* News page data: recurring events, topic tags for headlines, and where the news comes from.
   Event timing says "usually" because dates move each year; always check the official link.
   Headlines, exploited bugs and CTF dates are live (see js/page-news.js and scripts/build-news.mjs). */
ATLAS.events.push(
  { name: 'Advent of Cyber (TryHackMe)', m: [12], type: 'Learning', where: 'Online', cost: 'Free', level: 'Beginner',
    when: 'Every December, one new challenge a day', url: 'https://tryhackme.com/adventofcyber26',
    why: 'Short daily tasks with videos covering SOC, forensics, web and cloud basics. Perfect for building a daily habit and a LinkedIn streak.', lessons: ['soc-day'] },
  { name: 'SANS Holiday Hack Challenge', m: [11, 12, 1], type: 'CTF', where: 'Online', cost: 'Free', level: 'All levels',
    when: 'Usually opens in November and runs into January', url: 'https://www.sans.org/cyber-ranges/holiday-hack-challenge',
    why: 'A story-based hacking game from SANS with beginner and expert tracks, plus free talks. Write-ups make great portfolio pieces.' },
  { name: 'nullcon Goa', m: [2, 3], type: 'Conference', where: 'Goa, India', cost: 'Paid (student passes)', level: 'All levels',
    when: 'Usually late February or early March', url: 'https://nullcon.net/',
    why: 'India\'s best-known hacking conference: talks, trainings, villages and a big community. Great for meeting people who hire.' },
  { name: 'picoCTF', m: [3], type: 'CTF', where: 'Online', cost: 'Free', level: 'Beginner',
    when: 'Main competition usually in March; practice gym open all year', url: 'https://picoctf.org/',
    why: 'Carnegie Mellon\'s beginner CTF. The practice gym is the gentlest way into forensics, crypto, web and reversing.', lessons: ['lab'] },
  { name: 'Cyber Apocalypse CTF (Hack The Box)', m: [3], type: 'CTF', where: 'Online', cost: 'Free', level: 'Very easy to insane',
    when: 'Usually March', url: 'https://www.hackthebox.com/events/cyber-apocalypse',
    why: 'Hack The Box\'s big yearly team CTF with "very easy" challenges in every category. Join with friends and write up what you solve.' },
  { name: 'RSAC Conference', m: [4, 5], type: 'Conference', where: 'San Francisco, USA', cost: 'Paid (keynotes streamed)', level: 'Industry',
    when: 'Usually April or May', url: 'https://www.rsaconference.com/',
    why: 'Where many security vendors announce products. Follow the keynotes to know the buzzwords interviewers will use that year.' },
  { name: 'OWASP Global AppSec', m: [5, 6, 10, 11], type: 'Conference', where: 'Europe and USA', cost: 'Paid (talks free on YouTube)', level: 'All levels',
    when: 'Usually Europe in May/June and USA in October/November', url: 'https://owasp.org/events/',
    why: 'OWASP\'s own conferences. Talks on the Top 10, API and AI security appear free on the OWASP YouTube channel.', lessons: ['n-owasp'] },
  { name: 'Google CTF', m: [6], type: 'CTF', where: 'Online', cost: 'Free', level: 'Hard',
    when: 'Usually June', url: 'https://capturetheflag.withgoogle.com/',
    why: 'A tough CTF, but the "Beginners Quest" from past years is still online and great practice.' },
  { name: 'Black Hat USA', m: [8], type: 'Conference', where: 'Las Vegas, USA', cost: 'Paid', level: 'Industry',
    when: 'Usually early August', url: 'https://www.blackhat.com/',
    why: 'The big research conference. New attack techniques appear here first; slides and videos are published afterwards.' },
  { name: 'DEF CON', m: [8], type: 'Conference', where: 'Las Vegas, USA', cost: 'Paid (talks free online)', level: 'All levels',
    when: 'Usually August, straight after Black Hat', url: 'https://defcon.org/',
    why: 'The world\'s largest hacker conference with villages for AI, cloud, IoT and social engineering. Talks go up free on YouTube.' },
  { name: 'c0c0n', m: [9, 10], type: 'Conference', where: 'Kochi, Kerala, India', cost: 'Paid (student options)', level: 'All levels',
    when: 'Usually September or October', url: 'https://c0c0n.org/',
    why: 'Kerala Police\'s international cybersecurity and hacking conference, with CTFs, workshops and student programmes. Close to home for Kerala and Tamil Nadu.' },
  { name: 'Cybersecurity Awareness Month', m: [10], type: 'Awareness', where: 'Everywhere', cost: 'Free', level: 'Beginner',
    when: 'Every October', url: 'https://www.cisa.gov/cybersecurity-awareness-month',
    why: 'Good month to post awareness tips, write a blog or run a phishing quiz for friends. Easy CV and LinkedIn material.', lessons: ['soc-phish'] },
  { name: 'BSides (local events)', m: [], type: 'Conference', where: 'Many cities, including in India', cost: 'Free or cheap', level: 'All levels',
    when: 'All year round, in different cities', url: 'https://www.securitybsides.com/',
    why: 'Small community conferences. The friendliest place to give your first talk, volunteer, or meet local security people.' }
);

/* Topic tags for headlines: [label, pattern, lesson to learn the background] */
ATLAS.newsTags = [
  ['Ransomware', /ransomware|extortion|lockbit|akira|black ?basta|cl0p|clop\b/i, 'soc-malware'],
  ['Phishing', /phish|smish|vish|business email compromise|\bbec\b|social engineering|scam/i, 'soc-phish'],
  ['AI', /\bai\b|artificial intelligence|\bllms?\b|chatgpt|gemini|copilot|deepfake|prompt injection|agentic|\bagents?\b|machine learning|\bmcp\b/i, 'ai-basics'],
  ['Cloud', /cloud|\baws\b|azure|\bgcp\b|s3 bucket|kubernetes|\bsaas\b|microsoft 365|entra|okta/i, 'c-attacks'],
  ['Zero-day', /zero-day|0-day|actively exploited|exploited in the wild|\bkev\b/i, 'v-vuln'],
  ['Vulnerability', /cve-\d{4}-\d+|vulnerabilit|patch|flaw|\brce\b|remote code|security update/i, 'v-vuln'],
  ['Data breach', /breach|leak|exposed|stolen data|hacked|compromised/i, 'soc-ir'],
  ['Malware', /malware|trojan|botnet|stealer|backdoor|\brat\b|loader|worm|spyware/i, 'm07'],
  ['Supply chain', /supply[- ]chain|\bnpm\b|pypi|malicious package|dependency|github action/i, 'n-owasp'],
  ['Nation-state', /\bapt\s?\d*\b|nation[- ]state|state-sponsored|espionage|lazarus|typhoon|sandworm|kimsuky/i, 'soc-intel'],
  ['Identity', /\bmfa\b|password|credential|identity|oauth|session token|passkey|account takeover/i, 'c-iam'],
  ['India', /india|cert-in|\bdpdp\b|aadhaar|\bupi\b|indian/i, 'n-trends']
];

/* Where headlines come from (also used as plain links when the feed is empty) */
ATLAS.newsSources = [
  ['The Hacker News', 'https://thehackernews.com/'],
  ['BleepingComputer', 'https://www.bleepingcomputer.com/'],
  ['Krebs on Security', 'https://krebsonsecurity.com/'],
  ['SecurityWeek', 'https://www.securityweek.com/'],
  ['Dark Reading', 'https://www.darkreading.com/'],
  ['The Record', 'https://therecord.media/'],
  ['CISA advisories', 'https://www.cisa.gov/news-events/cybersecurity-advisories'],
  ['CERT-In (India)', 'https://www.cert-in.org.in/']
];
