ATLAS.section({
  id: 'found', code: 'LINE 0', color: 'slate', title: 'Start here', short: 'Start here',
  blurb: 'No IT background needed. What CEH is, the Linux and Windows command lines, and how to build a safe practice lab.',
  lessons: [
  {
    id: 'welcome', title: 'Welcome & how CEH works', tag: 'START', level: 'Basic', time: '8 min',
    blocks: [
      { type: 'lead', text: 'A locksmith is paid to break into houses **with the owner\'s written permission**, so the owner can fix weak locks before a burglar finds them. An **ethical hacker** is a locksmith for computers. CEH (Certified Ethical Hacker, by EC-Council) proves you know the burglar\'s toolkit.' },
      { type: 'cards', title: 'How to use this site', items: [
        ['🗺', 'Follow the lines', 'Each coloured line on the map is a topic group. Each dot is a short lesson (a "station"). Go left to right.'],
        ['🧪', 'Touch the widgets', 'Purple "try it" boxes are mini simulators. Play with them, that is where things click.'],
        ['✅', 'Quiz, then mark complete', 'Every lesson ends with a quick check. Your progress ring (top right) fills up.'],
        ['🎤', 'Get grilled', 'Mock interviews chain questions from your own answers, like a real panel.']
      ] },
      { type: 'table', title: 'The CEH exam at a glance', head: ['Item', 'CEH (theory)', 'CEH Practical'], rows: [
        ['Exam code', '312-50', 'Hands-on lab exam'],
        ['Format', '125 multiple-choice questions', '20 practical challenges in live machines'],
        ['Time', '4 hours', '6 hours'],
        ['Pass mark', 'Around 60-85% depending on the question set (EC-Council uses cut scores)', '70%'],
        ['Version', 'CEH v13 (2024 onward) adds AI-assisted hacking topics to the 20 modules', 'Same 20 modules in practice'],
        ['Both passed', 'You earn **CEH Master**', '']
      ] },
      { type: 'widget', name: 'phases' },
      { type: 'note', warn: true, text: '**The golden rule:** only test systems you own or have **written permission** to test. In India, unauthorised access is a crime under the **IT Act 2000, Section 43 and 66**. Everything on this site is practised on your own lab or legal platforms (TryHackMe, Hack The Box, PortSwigger Academy).' },
      { type: 'exam', items: ['Ethical hacking = **permission + scope + report**. Without signed permission it is a crime, however good your intent.', 'Remember the 5 phases in order: **Recon → Scanning → Gaining access → Maintaining access → Clearing tracks**.'] }
    ],
    quiz: [
      { q: 'What makes hacking "ethical"?', o: ['Using only free tools', 'Written permission from the owner and staying within scope', 'Not stealing any money', 'Working for the government'], a: 1, why: 'Permission and scope are what separate a pentester from a criminal.' },
      { q: 'Which is the FIRST phase of hacking?', o: ['Scanning', 'Gaining access', 'Reconnaissance', 'Clearing tracks'], a: 2, why: 'You always start by quietly collecting information.' }
    ]
  },
  {
    id: 'linux', title: 'Linux & Kali command line', tag: 'OS 1', level: 'Basic', time: '20 min',
    blocks: [
      { type: 'lead', text: 'The terminal is **talking to the computer in short sentences** instead of clicking. Kali Linux is a version of Linux that comes with 600+ hacking tools already installed. Almost every security job expects you to be comfortable here.' },
      { type: 'cards', title: 'The Linux map (where things live)', items: [
        ['📁', '/home/you', 'Your personal files. `~` is a shortcut for it.'],
        ['⚙️', '/etc', 'Settings files. `/etc/passwd` lists users, `/etc/shadow` holds password hashes (root only).'],
        ['📜', '/var/log', 'Logs. `auth.log` records logins. Gold for SOC analysts.'],
        ['🧰', '/usr/bin', 'Programs and commands.'],
        ['🗑', '/tmp', 'Temporary files. Anyone can write here, so attackers love it.'],
        ['👑', '/root', 'The admin (root) user\'s home.']
      ] },
      { type: 'term', title: 'Task 1-2: move around and manage files', k: 'from your LinuxCommands.txt', lines: [
        ['sudo su', '', 'Become root (admin). Use with care.'],
        ['pwd', '/home/kali', 'Where am I?'],
        ['ls -la', 'drwxr-xr-x  2 kali kali 4096 Dec  2 notes', 'List everything, including hidden files, with permissions.'],
        ['cd /etc && cd ~ && cd ..', '', 'Go to /etc, back home, then one level up.'],
        ['mkdir testfolder && cd testfolder', '', 'Make a folder and enter it.'],
        ['touch file1.txt file2.txt', '', 'Create empty files.'],
        ['mv file1.txt ../', '', 'Move a file up one level.'],
        ['rm file2.txt && cd .. && rm -r testfolder', '', 'Delete a file, then the folder. There is no recycle bin!']
      ] },
      { type: 'term', title: 'Task 3-4: read, write and find', lines: [
        ['echo "Hello Kali!" > sample.txt', '', '`>` writes (overwrites) a file.'],
        ['echo "More text" >> sample.txt', '', '`>>` appends to the end.'],
        ['cat sample.txt', 'Hello Kali!\nMore text', 'Print a file.'],
        ['nano sample.txt', '', 'Simple editor. Ctrl+O saves, Ctrl+X exits.'],
        ['file findme.txt', 'findme.txt: empty', 'What type of file is this really?'],
        ['find / -name findme.txt 2>/dev/null', '/root/task4/findme.txt', 'Search the whole disk, hide "permission denied" noise.']
      ] },
      { type: 'term', title: 'The security analyst power moves', lines: [
        ['grep "Failed password" /var/log/auth.log | wc -l', '347', 'How many failed SSH logins? A brute force shows up like this.'],
        ['grep "Failed password" /var/log/auth.log | awk \'{print $(NF-3)}\' | sort | uniq -c | sort -nr | head', '    312 203.0.113.50\n     35 198.51.100.7', 'Which IPs attacked most. Pipes `|` chain small tools into a big one.'],
        ['ps aux | grep nc', 'root  1337 ... nc -lvnp 4444', 'Running processes. A netcat listener here is suspicious.'],
        ['ss -tulpn', 'tcp LISTEN 0.0.0.0:22  users:(("sshd"))', 'Which ports are open on MY machine (newer `netstat`).'],
        ['chmod 600 secret.txt && ls -l secret.txt', '-rw------- 1 kali kali secret.txt', 'Only the owner can read/write.']
      ] },
      { type: 'table', title: 'Permissions in 30 seconds', head: ['Symbol', 'Number', 'Means'], rows: [
        ['r', '4', 'read'], ['w', '2', 'write'], ['x', '1', 'execute (run)'], ['rwx r-x r--', '754', 'owner all, group read+run, others read'], ['SUID (s)', '4000', 'Runs as the file\'s owner, often root. A classic privilege-escalation path.']
      ] },
      { type: 'note', text: 'The full Kali command A-Z list from your notes is in the **[Command library](#/commands)** with search.' }
    ],
    quiz: [
      { q: 'Which file stores Linux password hashes?', o: ['/etc/passwd', '/etc/shadow', '/var/log/auth.log', '/home/hash'], a: 1, why: '/etc/passwd lists users; hashes moved to /etc/shadow which only root can read.' },
      { q: '`echo hi > a.txt` vs `>>`?', o: ['Same thing', '> overwrites, >> appends', '> appends, >> overwrites', '>> deletes the file'], a: 1, why: 'One arrow replaces, two arrows add.' },
      { q: 'chmod 600 means…', o: ['Everyone can read', 'Owner read+write only', 'Owner can run it', 'Nobody can open it'], a: 1, why: '6 = 4+2 = read+write for owner; 0 for group and others.' }
    ]
  },
  {
    id: 'windows', title: 'Windows commands for hackers', tag: 'OS 2', level: 'Basic', time: '12 min',
    blocks: [
      { type: 'lead', text: 'Most office laptops run Windows, so most attacks and most SOC alerts involve Windows. You need two languages: old **CMD** (black box) and modern **PowerShell** (blue box), plus the **Run box shortcuts** (Win + R) from your notes.' },
      { type: 'term', title: 'Who am I and where am I?', host: 'C:\\Users\\lab>', lines: [
        ['whoami /priv', 'SeImpersonatePrivilege   Enabled', 'Your rights. SeImpersonate is a famous privilege-escalation clue.'],
        ['systeminfo', 'OS Name: Microsoft Windows 11 Pro\nHotfix(s): 5 Hotfix(s) Installed.', 'OS version and patches. Missing patches = known exploits.'],
        ['ipconfig /all', 'IPv4 Address: 192.168.1.20\nDNS Servers: 192.168.1.1', 'Network details. `ipconfig /displaydns` shows recently visited domains.'],
        ['netstat -ano', 'TCP 0.0.0.0:445  LISTENING  4\nTCP 192.168.1.20:52044  203.0.113.9:4444  ESTABLISHED  6120', 'Connections + process ID. Port 4444 is Metasploit\'s favourite: investigate PID 6120.'],
        ['tasklist /fi "pid eq 6120"', 'update.exe   6120', 'Which program owns that connection?'],
        ['net user', 'Administrator  Guest  lab  backup_svc', 'Local accounts. An unknown new admin user is a red flag.'],
        ['net localgroup administrators', 'Administrator\nbackup_svc', 'Who has admin rights?']
      ] },
      { type: 'term', title: 'PowerShell equivalents', host: 'PS C:\\>', lines: [
        ['Get-Process | Sort-Object CPU -Descending | Select -First 5', '', 'Top 5 CPU users (crypto-miners stand out).'],
        ['Get-NetTCPConnection -State Established', '', 'Live connections.'],
        ['Get-LocalUser', '', 'Local users.'],
        ['Get-WinEvent -FilterHashtable @{LogName="Security";Id=4625} -MaxEvents 5', '', 'Last 5 failed logins (Event ID 4625).']
      ] },
      { type: 'table', title: 'Run box (Win + R) shortcuts still worth knowing', k: 'from your notes, updated', head: ['Type this', 'Opens', 'Why a security person uses it'], rows: [
        ['eventvwr.msc', 'Event Viewer', 'Read Security logs: 4624 login, 4625 failed login, 4720 user created, 1102 log cleared'],
        ['services.msc', 'Services', 'Spot fake or persistence services'],
        ['taskschd.msc', 'Task Scheduler', 'Attackers hide persistence in scheduled tasks'],
        ['regedit', 'Registry Editor', 'Check Run keys for auto-start malware'],
        ['lusrmgr.msc', 'Local users & groups', 'Find rogue accounts'],
        ['secpol.msc / gpedit.msc', 'Security / group policy', 'Password and audit policy'],
        ['msconfig', 'System configuration', 'Boot and startup settings'],
        ['resmon / perfmon', 'Resource & performance monitor', 'Find what is using network or CPU'],
        ['wf.msc', 'Firewall with advanced security', 'Check inbound rules'],
        ['mstsc', 'Remote Desktop client', 'RDP to a lab machine'],
        ['sfc /scannow', 'System file checker', 'Repair tampered system files']
      ] },
      { type: 'note', text: 'Your Windows notes also list XP-era tools (`syskey`, `wupdmgr`, Outlook Express). Those no longer exist in Windows 10/11, so they are left out here.' },
      { type: 'exam', items: ['Windows Event IDs to memorise: **4624** success login, **4625** failed login, **4672** admin login, **4720** account created, **4688** new process, **1102** audit log cleared.', 'SAM file (`C:\\Windows\\System32\\config\\SAM`) stores local password hashes (NTLM).'] }
    ],
    quiz: [
      { q: 'Which Event ID means a failed login?', o: ['4624', '4625', '4720', '1102'], a: 1, why: '4625 = failed. Many 4625s then a 4624 = brute force that succeeded.' },
      { q: 'Which command shows connections WITH process IDs?', o: ['ipconfig', 'netstat -ano', 'whoami', 'tasklist'], a: 1, why: '-a all, -n numeric, -o owning PID.' },
      { q: 'Where are local Windows password hashes stored?', o: ['/etc/shadow', 'SAM file', 'hosts file', 'Event Viewer'], a: 1, why: 'The SAM database, in NTLM hash form.' }
    ]
  },
  {
    id: 'lab', title: 'Build your safe hacking lab', tag: 'LAB', level: 'Basic', time: '10 min',
    blocks: [
      { type: 'lead', text: 'Pilots train in a **flight simulator** before flying real planes. Your lab is your simulator: a few virtual computers on your laptop, on a private network, where you can attack anything without breaking the law or your own system.' },
      { type: 'steps', title: 'Lab in 5 steps', items: [
        ['Install VirtualBox', 'Free. Or VMware Workstation Pro (now free for personal use).'],
        ['Add Kali Linux', 'Download the ready-made VirtualBox image from kali.org.'],
        ['Add targets', 'Metasploitable 2, DVWA, OWASP Juice Shop, a Windows 10/11 evaluation VM.'],
        ['Isolate it', 'Use "Host-only" or "NAT Network" mode so attacks never leave the lab.'],
        ['Snapshot', 'Take a snapshot before each exercise so you can rewind if you break it.']
      ] },
      { type: 'table', title: 'Laptop needs', head: ['Part', 'Minimum', 'Comfortable'], rows: [['RAM', '8 GB (Kali + 1 target)', '16 GB+'], ['Disk', '80 GB free', 'SSD with 150 GB'], ['CPU', 'Virtualisation (VT-x/AMD-V) ON in BIOS', '4+ cores']] },
      { type: 'tools', title: 'Free, legal places to practise', items: [
        ['TryHackMe', 'Guided browser labs. Start with "Pre Security" and "Jr Penetration Tester".', ''],
        ['Hack The Box Academy / Labs', 'Harder machines, great for VAPT practice.', ''],
        ['PortSwigger Web Security Academy', 'The best free web-hacking labs (by the makers of Burp Suite).', ''],
        ['OWASP Juice Shop', 'A deliberately broken shop app you run yourself.', 'docker run -p 3000:3000 bkimminich/juice-shop'],
        ['DVWA', 'Damn Vulnerable Web App with low/medium/high difficulty.', 'docker run -p 80:80 vulnerables/web-dvwa'],
        ['LetsDefend / CyberDefenders', 'Blue team: SOC alerts and investigations.', '']
      ] },
      { type: 'note', warn: true, text: 'Never point lab tools at your office, college or a random website "just to see". Even a port scan can break terms of service and the law.' }
    ],
    quiz: [
      { q: 'Why use Host-only networking for the lab?', o: ['It is faster', 'Attacks stay inside your laptop and can\'t hit real networks', 'Kali needs it', 'It gives internet access'], a: 1, why: 'Isolation protects others and you.' }
    ]
  }
  ]
});
