/* CTF practice route: what CTFs are, which platform to use, how to set up accounts and a hacking machine,
   how a TryHackMe room works, the method for any machine, Jeopardy categories, blue-team CTFs,
   what to do when stuck, and a 30-day plan. Widgets live in js/widgets-ctf.js.
   Platform details (free plans, path names) checked December 2026; they change, so lessons say "usually". */
ATLAS.section({
  id: 'ctf1', track: 'ctf', code: 'CTF 1', color: 'lime', icon: 'flag', title: 'Start here', short: 'CTF 1 · Start here',
  blurb: 'What a CTF is, which platform to pick, and how to set up your accounts so recruiters can see your work.',
  lessons: [
    {
      id: 'ctf-what', title: 'What a CTF is (and why it helps you get hired)', tag: 'CTF 1.1', level: 'Beginner', time: '10 min',
      chips: ['flags', 'rooms and machines', 'types of CTF'],
      blocks: [
        { type: 'lead', text: 'A **CTF** (short for **Capture The Flag**) is a hacking puzzle game. Think of a treasure hunt: somewhere inside a practice computer, a website or a file there is a secret line of text called a **flag**. You find it, paste it into the website and get points. The computers are built to be broken, so you are allowed to attack them. That is the whole point: you practise real skills **legally**.' },
        { type: 'cards', title: 'Six words you will see on day one', items: [
          ['🚩', 'Flag', 'The secret text you must find. It usually has a fixed shape, like `THM{...}` on TryHackMe or `picoCTF{...}` on picoCTF. You copy it exactly, braces included.'],
          ['🚪', 'Room', 'TryHackMe\'s name for one lesson. A room has **tasks** (small chapters) and each task ends with questions you answer.'],
          ['🖥️', 'Machine (or "box")', 'A practice computer the platform starts for you. Your job is to get inside it. It only lives for an hour or two, then it is deleted.'],
          ['🔢', 'Target IP', 'The address of that machine, for example `10.10.48.213`. An **IP** (Internet Protocol) address is like a house number on a street. It changes every time you restart the machine.'],
          ['🚇', 'VPN', 'A **Virtual Private Network**: a private tunnel from your computer into the platform\'s lab, so you can reach the practice machines. You download a small file that holds your personal tunnel key.'],
          ['📝', 'Writeup', 'Someone\'s step-by-step solution, written after they solved it. Great for learning, but only after you have tried yourself (lesson CTF 3.3 explains the rules).']
        ] },
        { type: 'table', title: 'The kinds of CTF', head: ['Type', 'What you do', 'Like…'], rows: [
          ['**Guided rooms**', 'Read a short lesson, then answer questions by doing it yourself. TryHackMe is built on this.', 'A workbook with exercises'],
          ['**Jeopardy**', 'A board of separate puzzles in categories (web, crypto, forensics…). Harder puzzles give more points.', 'The quiz show with a board of questions'],
          ['**Boot2root**', 'One whole machine. First get in as a normal user (**user flag**), then become the administrator, called **root** (**root flag**).', 'Getting into a building, then finding the master key'],
          ['**Blue team / investigation**', 'You are the defender. You get logs or recorded network traffic and answer "what happened?" questions.', 'A detective with CCTV footage'],
          ['**Attack-defence** and **King of the Hill (KoTH)**', 'Teams attack each other while defending their own machines, or fight to take over one machine and hold it. Advanced, for later.', 'A team sport'],
        ] },
        { type: 'table', title: 'Jeopardy categories in plain words', head: ['Category', 'What it means'], rows: [
          ['Web', 'A website with a hidden bug. You find it with the browser and tools like Burp Suite.'],
          ['Crypto', 'Short for **cryptography**: secret codes and ciphers. Often the "secret" is just encoded text you can turn back into words.'],
          ['Forensics', 'Digital evidence: a file, an image, recorded network traffic. You dig out what is hidden in it.'],
          ['OSINT', '**Open-Source Intelligence**: finding information that is public online (in the challenge story only, never about real people).'],
          ['Reverse engineering (RE)', 'Taking a program apart to see how it works, like opening a toy to see the gears.'],
          ['Pwn', 'Breaking a program\'s memory to make it do something it should not. The hardest category; leave it for later.'],
          ['General skills / Misc', 'Linux commands, file tricks and small puzzles. The best starting point.']
        ] },
        { type: 'list', title: 'Why recruiters care', items: [
          'It is **proof you can do the work**, not just pass an exam. A SOC or VAPT fresher with 50+ solved rooms stands out.',
          'Your profile shows **consistency**: a daily streak says you learn on your own.',
          'Every room gives you a **real story for interviews**: "I found an open SMB share, read the files, and here is how a company would stop that."',
          'Many Indian job posts for SOC L1 and junior VAPT roles name TryHackMe, Hack The Box or CTF experience as a plus.'
        ] },
        { type: 'exam', title: 'Interview hooks', items: ['"Tell me about a CTF or room you enjoyed" is a common question. Answer in four parts: **what** the machine was, **how** you got in, **what** you learned, and **how a defender would stop it**.', 'Always say you practise on **legal platforms**. It shows you understand permission.'] },
        { type: 'deeper', title: 'Online, on-site and team CTFs', text: 'Big competitions run for 24 to 48 hours, online or at conferences (nullcon in Goa, c0c0n in Kochi). Teams of 2 to 5 share the board. **CTFtime.org** lists upcoming events and team rankings. Join a beginner-friendly one after your first month; even solving two easy puzzles is a good LinkedIn post.' }
      ],
      quiz: [
        { q: 'What is a "flag" in a CTF?', o: ['A warning that you broke a rule', 'A secret piece of text you find and submit for points', 'The platform\'s logo', 'A type of virus'], a: 1, why: 'The flag is the treasure: you find it and submit it to prove you solved the task.' },
        { q: 'In a boot2root machine, what does the **root flag** prove?', o: ['You logged in to the website', 'You became the administrator (root) of the machine', 'You downloaded the VPN file', 'You finished the reading'], a: 1, why: 'User flag = you got in. Root flag = you became the all-powerful administrator.' },
        { q: 'Why is attacking a CTF machine legal but attacking a random website is not?', o: ['CTF machines are slower', 'The platform owns the machine and gives you permission to attack it', 'Because you use a VPN', 'It is never legal'], a: 1, why: 'Permission from the owner is what makes hacking legal. Without it, it is a crime (in India, IT Act 2000 sections 43 and 66).' }
      ]
    },
    {
      id: 'ctf-platforms', title: 'Which platform: TryHackMe, Hack The Box, picoCTF and more', tag: 'CTF 1.2', level: 'Beginner', time: '12 min',
      chips: ['TryHackMe', 'Hack The Box', 'picoCTF', 'blue-team labs'],
      blocks: [
        { type: 'lead', text: 'Choosing a platform is like choosing a gym. **TryHackMe** is a gym with a trainer who shows you every machine. **Hack The Box** is a serious gym with heavy weights and less hand-holding. **picoCTF** is school sports day: friendly competition for beginners. Start with the trainer.' },
        { type: 'table', title: 'The platforms worth your time', head: ['Platform', 'Best for', 'Free?', 'Start with'], rows: [
          ['[TryHackMe](https://tryhackme.com)', 'Complete beginners. Guided rooms in your browser, separate paths for SOC and pentesting.', 'Free account: free rooms, the first rooms of each path, 1 hour a day of AttackBox. Premium unlocks everything.', '**Pre Security**, then **Cyber Security 101**'],
          ['[Hack The Box](https://www.hackthebox.com) (HTB)', 'The next step. Harder machines, closer to real tests. HTB Academy has courses.', 'Free account: some Academy modules and selected labs, including the first **Starting Point** machines.', '**Starting Point**, Tier 0'],
          ['[picoCTF](https://picoctf.org)', 'Jeopardy puzzles for beginners, made by Carnegie Mellon University. The **picoGym** is open all year.', '100% free', 'picoGym, **General Skills**'],
          ['[OverTheWire](https://overthewire.org/wargames/)', 'Learning the Linux command line as a game ("Bandit").', '100% free', 'Bandit level 0'],
          ['[PortSwigger Web Security Academy](https://portswigger.net/web-security)', 'Web hacking labs from the makers of Burp Suite. Perfect for VAPT.', '100% free', '"Apprentice" labs, SQL injection'],
          ['[CyberDefenders](https://cyberdefenders.org)', 'Blue-team investigations: logs, network captures, memory.', 'Free labs plus paid ones', 'Easy labs'],
          ['[Blue Team Labs Online](https://blueteamlabs.online) (BTLO)', 'Blue-team investigations and incident response puzzles.', 'Free plus paid', 'Easy investigations'],
          ['LetsDefend', 'SOC analyst alert simulator. Now part of Hack The Box; its challenges are moving to HTB **Sherlocks**.', 'Basic plan free', 'Check HTB Sherlocks too'],
          ['[CTFtime](https://ctftime.org)', 'The calendar of live CTF competitions around the world.', 'Free', 'Look for "beginner" events']
        ] },
        { type: 'widget', name: 'ctfPicker' },
        { type: 'steps', title: 'My suggestion for a SOC L1 or junior VAPT job seeker', items: [
          ['Weeks 1-4', 'TryHackMe **Pre Security** (networking, Linux, Windows basics), then **Cyber Security 101**. Add **OverTheWire Bandit** for the command line.'],
          ['Month 2, SOC', 'TryHackMe **SOC Level 1**, plus easy **CyberDefenders** or **BTLO** investigations.'],
          ['Month 2, VAPT', 'TryHackMe **Jr Penetration Tester** and **PortSwigger** labs, then **HTB Starting Point**.'],
          ['Every month', 'One small live CTF from **CTFtime** or **picoCTF**, and one written writeup.']
        ] },
        { type: 'note', text: 'Don\'t pay for everything at once. One platform at a time, free first. Pay only when locked rooms are slowing you down and you practise at least 5 hours a week. Look for annual and student discounts; prices change by country.' },
        { type: 'deeper', title: 'Learning paths, explained', text: 'A **path** is an ordered list of rooms that builds one skill set. TryHackMe retired its old "Complete Beginner" path in 2025 and replaced it with **Cyber Security 101**, and refreshed Pre Security and SOC Level 1 in 2026. If an old blog post names a path you can\'t find, look for its replacement.' }
      ],
      quiz: [
        { q: 'You have never hacked anything. Which platform fits best as a first step?', o: ['Hack The Box Pro Labs', 'TryHackMe guided rooms', 'A live 48-hour CTF', 'Pwn challenges'], a: 1, why: 'Guided rooms teach first, then test. The others assume you already know the basics.' },
        { q: 'Which platform is focused on web application hacking and is fully free?', o: ['PortSwigger Web Security Academy', 'CyberDefenders', 'OverTheWire', 'LetsDefend'], a: 0, why: 'PortSwigger (the Burp Suite company) gives free web labs. Ideal for VAPT.' },
        { q: 'You want SOC L1 practice: reading logs and network traffic. Which pair fits?', o: ['picoCTF and Pwn', 'CyberDefenders and Blue Team Labs Online', 'Hack The Box Pro Labs only', 'OverTheWire only'], a: 1, why: 'Both are blue-team investigation platforms, exactly what a SOC analyst does.' }
      ]
    },
    {
      id: 'ctf-account', title: 'Set up your accounts the right way', tag: 'CTF 1.3', level: 'Beginner', time: '10 min',
      chips: ['email', 'username', '2FA', 'free or paid'],
      blocks: [
        { type: 'lead', text: 'Your CTF account is your **gym card and your public scorecard** at the same time. Recruiters may open it. Ten minutes of care now saves you from losing your progress, or from having a silly username on your CV.' },
        { type: 'table', title: 'What to use for what', head: ['Thing', 'Use this', 'Why'], rows: [
          ['Email', 'A personal email you will keep for years (for example Gmail). Not a college or office email.', 'Office and college emails stop working when you leave, and your account goes with them.'],
          ['Username (also called a **handle**)', 'One professional name you use everywhere: TryHackMe, Hack The Box, GitHub, LinkedIn. For example your first name plus a short word, like `firstname-sec`.', 'It becomes part of your public profile link and shows on leaderboards. Avoid names like "darkkiller666".'],
          ['Password', 'A long, unique password saved in a **password manager** (Bitwarden is free).', 'If one site leaks, your other accounts stay safe.'],
          ['2FA', 'Turn on **two-factor authentication**: a second check, a 6-digit code from an authenticator app (Google Authenticator, Microsoft Authenticator or Aegis).', 'A stolen password alone is then not enough to get in.'],
          ['Plan', 'Start on the **free** plan.', 'Free is enough for the first month. Upgrade later if locked rooms slow you down.'],
          ['Computer', 'Any laptop with Chrome or Firefox for the AttackBox. 8 GB of memory (RAM) works; 16 GB is comfortable for your own Kali machine.', 'Lesson CTF 2.1 shows both options.'],
          ['Notes', 'One notes app for everything: Obsidian, Notion, Joplin or CherryTree.', 'Your notes become your writeups and your interview answers.']
        ] },
        { type: 'widget', name: 'ctfAccount' },
        { type: 'list', title: 'Never share these', items: [
          'Your **VPN file** (`.ovpn`). It is your personal key into the lab; anything done with it is linked to your account.',
          'Your password or 2FA codes, even with "support" staff on Discord. Real staff never ask.',
          '**Flags and answers** of live competitions, and public writeups for machines the platform says are still active.',
          'Your phone number, home address or ID documents on your public profile.'
        ] },
        { type: 'steps', title: 'Make your profile work for you', items: [
          ['Public profile', 'Keep it public. TryHackMe profiles live at `tryhackme.com/p/<your-username>`; put that link on your CV and LinkedIn.'],
          ['Same handle on GitHub', 'Create a GitHub repository like `ctf-writeups` for your notes (only for retired or allowed rooms).'],
          ['Badges', 'TryHackMe gives badges for paths and streaks. Share one on LinkedIn when you finish a path, with two lines on what you learned.'],
          ['Community', 'Join the official Discord or forum to ask for nudges. Ask "I tried X and Y, what should I look at?", never "give me the flag".']
        ] },
        { type: 'exam', title: 'Interview hooks', items: ['If asked about your profile, name a number and a skill: "I have completed 60 rooms, mostly SOC Level 1, and I enjoyed the Wireshark rooms most."', 'Talking about turning on 2FA and using a password manager also shows security habits.'] }
      ],
      quiz: [
        { q: 'Which email is the best choice for your CTF accounts?', o: ['Your current office email', 'A personal email you will keep for years', 'A friend\'s email', 'A throwaway email you will forget'], a: 1, why: 'Office and college emails disappear when you leave. Your progress should not.' },
        { q: 'What does 2FA add to your account?', o: ['A second password you write on paper', 'A second check, like a 6-digit code from an authenticator app', 'Faster logins', 'Free premium days'], a: 1, why: 'Two-factor authentication means a stolen password alone is not enough.' },
        { q: 'Someone on Discord asks for your `.ovpn` file "to help you connect". What do you do?', o: ['Send it, they are helping', 'Refuse: the file is your personal key to the lab', 'Post it publicly', 'Email it to them'], a: 1, why: 'The VPN file links everything done with it to your account. Never share it.' }
      ]
    }
  ]
});

ATLAS.section({
  id: 'ctf2', track: 'ctf', code: 'CTF 2', color: 'teal', icon: 'flag', title: 'Your first rooms', short: 'CTF 2 · Your first rooms',
  blurb: 'Get a hacking machine, connect to the lab, work through a room, and learn the method that cracks any machine.',
  lessons: [
    {
      id: 'ctf-machine', title: 'Your hacking machine: AttackBox or Kali + VPN', tag: 'CTF 2.1', level: 'Beginner', time: '15 min',
      chips: ['AttackBox', 'Kali Linux', 'OpenVPN', 'tun0'],
      blocks: [
        { type: 'lead', text: 'The practice machines sit inside the platform\'s private building. There are two ways in. Ride the platform\'s own car: the **AttackBox**, a ready-made Linux computer that opens in a browser tab. Or drive your own car through the private tunnel: **your own Kali Linux** plus the **VPN**. Both are fine; start with the AttackBox.' },
        { type: 'vs', title: 'AttackBox vs your own Kali', a: { h: 'AttackBox (in the browser)', items: ['Nothing to install: press "Start AttackBox"', 'All tools are already there', 'Free accounts get about **1 hour a day** on TryHackMe; Premium is unlimited', 'Everything is wiped when it stops, so keep notes outside it', 'Can feel slow on weak internet'] }, b: { h: 'Your own Kali + OpenVPN', items: ['Takes 1 to 2 hours to set up once', '**Unlimited free time**', 'Your notes, tools and settings stay', 'Works for TryHackMe, Hack The Box and others', 'Needs 8 GB of memory (16 GB is comfortable)'] } },
        { type: 'text', title: 'What is Kali Linux?', text: '**Linux** is a free operating system, like Windows but open. **Kali Linux** is a version of Linux built for security testing, with hundreds of tools already installed (Nmap, Burp Suite, Wireshark…). You run it inside a **virtual machine (VM)**: a computer inside your computer, made by free software like **VirtualBox**. If something breaks, you just restore it.' },
        { type: 'steps', title: 'Set up Kali in VirtualBox (once)', items: [
          ['1. Install VirtualBox', 'Download it free from `virtualbox.org` and install it like any Windows app.'],
          ['2. Get the ready-made Kali VM', 'On `kali.org/get-kali`, choose **Virtual Machines**, then the **VirtualBox** download. It is a ready-made Kali, no installation questions.'],
          ['3. Open it', 'Unzip it and double-click the `.vbox` file. VirtualBox adds Kali to its list. Press **Start**.'],
          ['4. Log in and change the password', 'The default login is `kali` / `kali`. Open a terminal and type `passwd` to set your own password.'],
          ['5. Update', 'Run `sudo apt update && sudo apt full-upgrade -y`. It takes a while the first time.'],
          ['6. Take a snapshot', 'In VirtualBox: Machine → Take Snapshot. It is a save point you can go back to if anything breaks.']
        ] },
        { type: 'term', title: 'Connect to TryHackMe with OpenVPN', host: 'kali@kali: ~', lines: [
          ['sudo openvpn ~/Downloads/yourname.ovpn', '... Initialization Sequence Completed', 'Download the `.ovpn` file from the **Access** page first. Wait for this exact line, then **leave this window open**: closing it closes the tunnel.'],
          ['ip a show tun0', '4: tun0: ... inet 10.4.12.34/16 ...', 'Open a **second** terminal. `tun0` is the tunnel. If it shows an `inet` address, you are connected.'],
          ['ping -c 3 10.10.48.213', '3 packets transmitted, 3 received', 'Use the **Target IP** shown in your room after you press Start Machine. Some machines ignore ping; that is fine, scan with `nmap -Pn` instead.']
        ] },
        { type: 'widget', name: 'ctfVpn' },
        { type: 'note', warn: true, text: 'Use **one connection at a time**: don\'t run the AttackBox and your own VPN together, and don\'t connect to TryHackMe and Hack The Box at the same moment. And never share your `.ovpn` file.' },
        { type: 'deeper', title: 'Why not just Windows?', text: 'Most tools in rooms are written for Linux, and room instructions assume a Linux terminal. Windows can run the OpenVPN app, but you would still miss the tools. WSL (Linux inside Windows) can work for some rooms but has network quirks with VPNs; a VirtualBox Kali is the smoother road. If your laptop has 4 GB of memory, stay on the AttackBox.' }
      ],
      quiz: [
        { q: 'What is the AttackBox?', o: ['A paid antivirus', 'A ready-made hacking computer that opens in your browser', 'The target machine', 'A VPN file'], a: 1, why: 'It is the platform\'s own Linux machine with tools installed, in a browser tab.' },
        { q: 'OpenVPN printed "Initialization Sequence Completed". What next?', o: ['Close that terminal', 'Leave it open and use a second terminal', 'Restart Kali', 'Send the file to a friend'], a: 1, why: 'That window holds the tunnel. Closing it disconnects you.' },
        { q: 'The target does not reply to `ping`. What is a sensible next step?', o: ['Give up on the room', 'Check you are connected, wait a minute, then try `nmap -Pn`', 'Attack the platform\'s website', 'Reinstall Windows'], a: 1, why: 'Machines take a minute to boot and some ignore ping. `-Pn` tells Nmap to skip the ping check.' }
      ]
    },
    {
      id: 'ctf-room', title: 'Inside a TryHackMe room, step by step', tag: 'CTF 2.2', level: 'Beginner', time: '12 min', mock: 'core',
      chips: ['tasks', 'Start Machine', 'answer format', 'hints'],
      blocks: [
        { type: 'lead', text: 'A room is a **chapter in a workbook**. Each task has some reading and a few questions. Some answers are in the text; others you must find by doing it yourself on the machine. Try the practice room below: it works offline and copies the real screens.' },
        { type: 'widget', name: 'ctfFlow' },
        { type: 'steps', title: 'The real thing, in order', items: [
          ['Join the room', 'Open the room and press **Join Room** (or Start). It appears in your dashboard.'],
          ['Read Task 1', 'Usually an introduction. If the question says **"No answer needed"**, just press **Complete** or **Submit**.'],
          ['Start the machine', 'In the task that needs it, press the green **Start Machine** button. Wait 1 to 3 minutes. The **Target IP** appears at the top of the page.'],
          ['Start your hacking machine', 'Press **Start AttackBox**, or connect your own Kali with the VPN (lesson CTF 2.1).'],
          ['Answer by doing', 'Run the commands the task teaches, read the output, type the answer. The page shows the answer\'s shape: `***` means three characters.'],
          ['Use hints wisely', 'The 💡 hint button costs nothing on most rooms. Use it after you have really tried.'],
          ['Watch the timer', 'The machine has a countdown. Press **Add 1 hour** if you need more time. Terminate it when you finish.'],
          ['Finish', 'Completing rooms gives points, badges and your **streak** (days in a row you learned).']
        ] },
        { type: 'list', title: 'Why answers get rejected', items: [
          'Missing braces: submit the **whole** flag, `THM{like_this}`, not just the middle.',
          'An extra space at the start or end (it happens when you copy from a terminal).',
          'Wrong case: `Apache` and `apache` may count as different. Match the hint shape.',
          'An **old IP**: if you restarted the machine, the Target IP changed. Use the new one.',
          'The question asks for something slightly different. Read it again, slowly.'
        ] },
        { type: 'exam', title: 'Habit that pays off', items: ['Keep a notes file per room: the IP, every command you ran, what you found, and what you learned. In interviews, those notes become your stories.'] }
      ],
      quiz: [
        { q: 'A question says "No answer needed". What do you do?', o: ['Type "no"', 'Press Complete/Submit without typing', 'Skip the room', 'Restart the machine'], a: 1, why: 'Reading tasks just need to be marked complete.' },
        { q: 'The answer box shows `****`. What does that tell you?', o: ['The answer is a password', 'The answer has 4 characters', 'You need 4 hints', 'It is hidden forever'], a: 1, why: 'Each asterisk stands for one character of the answer.' },
        { q: 'You restarted the machine and your commands stopped working. Why?', o: ['The room is broken', 'The machine got a new Target IP', 'Your account was banned', 'Kali needs an update'], a: 1, why: 'Every start gives a new IP address. Copy the new one from the top of the page.' }
      ]
    },
    {
      id: 'ctf-method', title: 'The method for any machine (boot2root)', tag: 'CTF 2.3', level: 'Beginner', time: '18 min', mock: 'vapt',
      chips: ['recon', 'enumeration', 'foothold', 'privilege escalation'],
      blocks: [
        { type: 'lead', text: 'Think of a house inspector **with the owner\'s permission**. First walk around and note every door and window (**scanning**). Then check each one: which is unlocked, which has a weak lock (**enumeration**). Get inside through the weakest one (**foothold**). Find the master key (**privilege escalation**). Collect the trophies (**flags**). Every boot2root follows these five steps.' },
        { type: 'steps', title: 'The five steps', items: [
          ['1. Scan', 'Find which **ports** are open. A port is a numbered door on a computer; each service listens on one (websites on 80 and 443, SSH on 22).'],
          ['2. Enumerate', 'For each open port, ask: what service is it, which version, what can I see without a password?'],
          ['3. Foothold', 'Use what you found to get a first way in: a default password, a file left open, an upload form, or a known bug in an old version.'],
          ['4. User flag', 'Usually a file called `user.txt` in a user\'s home folder, like `/home/alex/user.txt`.'],
          ['5. Privilege escalation', 'Go from a normal user to **root**, the administrator. Then read `/root/root.txt`.']
        ] },
        { type: 'term', title: 'Step 1 and 2 on a real machine', host: 'kali@kali: ~/rooms/first', lines: [
          ['nmap -sC -sV -oN scan.txt 10.10.48.213', 'PORT   STATE SERVICE VERSION\n21/tcp open  ftp     vsftpd 3.0.5\n22/tcp open  ssh     OpenSSH 8.9\n80/tcp open  http    Apache httpd 2.4.52', '`-sV` asks each service for its version, `-sC` runs safe default checks, `-oN scan.txt` saves the result in a file.'],
          ['nmap -p- --min-rate 1000 10.10.48.213', '', '`-p-` checks all 65,535 ports, not just the common 1,000. Slower, but finds hidden doors.'],
          ['gobuster dir -u http://10.10.48.213 -w /usr/share/wordlists/dirb/common.txt', '/admin   (Status: 301)\n/uploads (Status: 301)', 'Tries a list of common folder names on the website to find hidden pages.'],
          ['ftp 10.10.48.213', 'Name: anonymous\n230 Login successful.', 'Some FTP servers allow the user **anonymous** with any password. Check every service for "no password needed".'],
          ['smbclient -L //10.10.48.213 -N', 'Sharename  Type\nbackups    Disk', '**SMB** (Windows file sharing, port 445). `-L` lists shared folders, `-N` means no password.']
        ] },
        { type: 'table', title: 'Open port? First thing to try', head: ['Port', 'Service', 'First checks'], rows: [
          ['21', 'FTP (File Transfer Protocol)', 'Anonymous login, readable files, version'],
          ['22', 'SSH (Secure Shell: remote terminal)', 'Version only. You need a username and password or key found elsewhere'],
          ['80 / 443', 'HTTP / HTTPS (websites)', 'Open it in the browser, view source (Ctrl+U), `/robots.txt`, hidden folders with gobuster'],
          ['139 / 445', 'SMB (Windows file sharing)', 'List shares without a password, look for backups and passwords in files'],
          ['3306', 'MySQL (database)', 'Default or found passwords'],
          ['3389', 'RDP (Remote Desktop)', 'Usually needs found credentials; note it for later']
        ] },
        { type: 'term', title: 'Step 5: first checks for root', host: 'alex@target: ~', lines: [
          ['sudo -l', '(root) NOPASSWD: /usr/bin/find', 'Lists what this user may run as root. Anything listed here is the first place to look.'],
          ['find / -perm -4000 -type f 2>/dev/null', '/usr/bin/passwd\n/usr/bin/base64', 'Finds **SUID** programs: they run with their owner\'s power (often root). Unusual ones are clues.'],
          ['cat /etc/crontab', '* * * * * root /opt/backup.sh', 'Scheduled jobs run by root. If you can edit the script, it runs your command as root.']
        ] },
        { type: 'text', title: 'Where the tricks are written down', text: 'For anything found by `sudo -l` or the SUID search, look it up on **GTFOBins** (`gtfobins.github.io`): it lists how each normal Linux program can be misused. The script **LinPEAS** checks hundreds of privilege escalation clues at once; use it in CTFs after you understand the manual checks above.' },
        { type: 'note', warn: true, text: 'Run these only against the Target IP the room gives you. Scanning or attacking anything else, including the platform itself, breaks the rules and the law.' },
        { type: 'deeper', title: 'Shells, explained', text: 'A **shell** is a command line on the target. A **reverse shell** means the target connects back to your machine (`nc -lvnp 4444` waits for it). The VAPT lesson [Exploitation basics and shells](#/l/v-exploit) explains it with a demo, and [Privilege escalation 101](#/l/v-privesc) goes deeper on root.' }
      ],
      quiz: [
        { q: 'What does `nmap -sV` add to a scan?', o: ['It scans faster', 'It asks each open service for its version', 'It hides you', 'It saves the output'], a: 1, why: 'Versions matter: an old version may have a known bug.' },
        { q: 'You found port 80 open. Good first checks?', o: ['Open it in a browser, view the source, check `/robots.txt`, look for hidden folders', 'Turn off the machine', 'Attack the platform login', 'Nothing, websites are safe'], a: 0, why: 'Websites hide lots of clues in plain sight.' },
        { q: '`sudo -l` shows a program you may run as root. What next?', o: ['Look it up on GTFOBins', 'Delete it', 'Report the room as broken', 'Reboot'], a: 0, why: 'GTFOBins lists how ordinary programs can be misused to become root.' }
      ]
    }
  ]
});

ATLAS.section({
  id: 'ctf3', track: 'ctf', code: 'CTF 3', color: 'amber', icon: 'flag', title: 'Level up', short: 'CTF 3 · Level up',
  blurb: 'Jeopardy categories, blue-team investigations for SOC jobs, getting unstuck the smart way, and a 30-day plan for your CV.',
  lessons: [
    {
      id: 'ctf-jeopardy', title: 'Jeopardy challenges: crypto, forensics, web, OSINT', tag: 'CTF 3.1', level: 'Beginner', time: '15 min',
      chips: ['CyberChef', 'encodings', 'file tricks', 'mini CTF'],
      blocks: [
        { type: 'lead', text: 'Jeopardy CTFs are a quiz-show board: columns of categories, rows of points. Easy puzzles first. Most beginner puzzles are about spotting **what kind of thing** you are looking at; once you know, the right tool solves it in a minute.' },
        { type: 'table', title: 'Spot it, then solve it', head: ['You see…', 'It is probably…', 'Try'], rows: [
          ['Letters, numbers, `+` and `/`, often ending in `=`', '**Base64**: an encoding that turns any data into plain text. Not secret, just packed.', 'CyberChef "From Base64", or `echo TEXT | base64 -d`'],
          ['Only `0-9` and `a-f`, in pairs', '**Hex** (hexadecimal): each pair is one byte.', 'CyberChef "From Hex", or `echo TEXT | xxd -r -p`'],
          ['Words that look like words, but scrambled: `Uryyb`', '**ROT13 / Caesar cipher**: every letter shifted along the alphabet.', 'CyberChef "ROT13" (try other shifts too)'],
          ['32 hex characters', 'An **MD5 hash**: a fingerprint of a password, not reversible.', 'Look it up in a hash database (CTF only), or crack it with John the Ripper and a wordlist'],
          ['A file with the wrong extension', 'The real type is in its first bytes, called **magic bytes**.', '`file holiday.txt`'],
          ['A photo', 'Hidden data in its details (**metadata**) or inside the image (**steganography**).', '`exiftool photo.jpg`, `binwalk photo.jpg`, `steghide extract -sf photo.jpg`'],
          ['A `.pcap` file', 'Recorded network traffic.', 'Open in **Wireshark**, right-click → Follow → TCP Stream'],
          ['A website', 'Clues in the page code, cookies or hidden pages.', 'View source (Ctrl+U), developer tools (F12), `/robots.txt`'],
          ['A username or a photo of a place', '**OSINT** puzzle about a fictional person.', 'Search engines, reverse image search, old versions on the Wayback Machine']
        ] },
        { type: 'widget', name: 'ctfMini' },
        { type: 'tools', title: 'Your Jeopardy toolbox', items: [
          ['CyberChef', 'The "Cyber Swiss Army Knife" in your browser, by GCHQ. Paste text, add recipes like From Base64. Try its **Magic** button when unsure.', 'gchq.github.io/CyberChef'],
          ['strings', 'Prints readable text hidden in any file. Flags often appear this way.', 'strings mystery.bin | grep -i flag'],
          ['file / exiftool', 'What a file really is, and its hidden details (camera, author, GPS).', 'file holiday.txt'],
          ['binwalk', 'Finds files hidden inside other files.', 'binwalk -e image.png'],
          ['Wireshark', 'Reads recorded network traffic.', 'wireshark capture.pcap'],
          ['Ghidra', 'Free tool (from the US NSA) to look inside programs for reverse engineering.', '']
        ] },
        { type: 'exam', title: 'Interview hooks', items: ['Know the difference: **encoding** (Base64, hex) is for packing data and anyone can reverse it; **encryption** needs a key; **hashing** is one-way. Interviewers love this question.'] }
      ],
      quiz: [
        { q: '`U0VDUkVU` most likely is…', o: ['Encrypted with AES', 'Base64 encoded', 'An MD5 hash', 'A Windows command'], a: 1, why: 'Letters and digits that end up readable after "From Base64" (it says SECRET).' },
        { q: 'A file called `notes.txt` will not open. Which command tells you what it really is?', o: ['`file notes.txt`', '`ping notes.txt`', '`sudo -l`', '`nmap notes.txt`'], a: 0, why: '`file` reads the magic bytes at the start of the file.' },
        { q: 'Which statement is true?', o: ['Base64 is strong encryption', 'Hashing is one-way; encoding can be reversed by anyone', 'Hex needs a password', 'Encryption never needs a key'], a: 1, why: 'Encoding packs, encryption locks with a key, hashing fingerprints.' }
      ]
    },
    {
      id: 'ctf-blue', title: 'Blue-team CTFs for SOC L1', tag: 'CTF 3.2', level: 'Beginner', time: '14 min', mock: 'soc',
      chips: ['logs', 'pcap', 'SIEM', 'investigation'],
      blocks: [
        { type: 'lead', text: 'Red-team rooms make you the burglar. **Blue-team** rooms make you the **detective with the CCTV footage**: something already happened, and you must find out what, when, and how. This is exactly a SOC L1 analyst\'s day, so these rooms are the best interview practice for SOC jobs.' },
        { type: 'cards', title: 'What you are given', items: [
          ['📜', 'Logs', 'Records that computers write: Windows Event Logs, Linux `auth.log` (logins), web server access logs.'],
          ['📡', 'pcap', 'A **packet capture**: recorded network traffic you open in Wireshark.'],
          ['🔎', 'SIEM', '**Security Information and Event Management**: one search screen for all logs. Rooms use Splunk or the **ELK** stack (Elasticsearch, Logstash, Kibana).'],
          ['📧', 'Phishing emails', 'Suspicious emails to check: sender, links, attachments, headers.'],
          ['🧠', 'Memory dumps', 'A copy of a computer\'s memory, read with Volatility. More advanced.']
        ] },
        { type: 'steps', title: 'How to work any investigation', items: [
          ['Read the story', 'Note the time window, the users and the machines mentioned.'],
          ['List the questions', 'They usually follow the attack in order: how did it start, what ran, where did it connect, what was taken.'],
          ['Filter', 'Search for one thing at a time: an IP, a username, an event ID.'],
          ['Pivot', 'Each answer gives the next search: IP → which user → which machine → which file.'],
          ['Build a timeline', 'Write each finding with its time. The timeline is your answer and your report.'],
          ['Write it up like a ticket', 'Two or three lines, as in the SOC lesson [Writing tickets](#/l/soc-ticket). Practise that every time.']
        ] },
        { type: 'term', title: 'Example: who is brute-forcing SSH?', host: 'kali@kali: ~/rooms/logs', lines: [
          ['grep "Failed password" auth.log | head -3', 'Dec  6 02:14:01 web sshd[811]: Failed password for root from 203.0.113.50 port 51122 ssh2', 'Every failed login. `head -3` shows the first three lines.'],
          ['grep "Failed password" auth.log | awk \'{print $(NF-3)}\' | sort | uniq -c | sort -nr | head', '    412 203.0.113.50\n      3 198.51.100.7', 'Counts failures per IP: `awk` picks the IP column, `uniq -c` counts. One IP with 412 failures is your attacker.'],
          ['grep "Accepted" auth.log | grep 203.0.113.50', 'Dec  6 02:31:44 web sshd[911]: Accepted password for deploy from 203.0.113.50', 'The key question: did the attacker get in? Here, yes, as user `deploy`.']
        ] },
        { type: 'table', title: 'Where to practise', head: ['Place', 'What it has'], rows: [
          ['TryHackMe **SOC Level 1** path', 'Guided rooms on phishing, Wireshark, Splunk, Windows logs and more.'],
          ['TryHackMe **Advent of Cyber**', 'Usually every December: a free, short challenge each day, many of them blue team.'],
          ['CyberDefenders', 'Realistic investigations with questions; start with the easy ones.'],
          ['Blue Team Labs Online', 'Investigations and incident response puzzles.'],
          ['Hack The Box **Sherlocks**', 'Defensive investigations, now including the former LetsDefend challenges.']
        ] },
        { type: 'exam', title: 'Interview hooks', items: ['Say what you did and what it means: "In a CyberDefenders lab I found 412 failed SSH logins from one IP, then a successful one. I would block the IP, disable the account and escalate as a confirmed compromise."', 'Link to the SOC lessons: [Alert triage](#/l/soc-triage), [Windows event IDs](#/l/soc-winlogs).'] }
      ],
      quiz: [
        { q: 'In a blue-team CTF you usually…', o: ['Break into a machine', 'Investigate evidence like logs and traffic to explain what happened', 'Write malware', 'Attack other players'], a: 1, why: 'Blue team = defender = investigator.' },
        { q: 'What is a pcap file?', o: ['A password list', 'A recording of network traffic', 'A Windows update', 'A flag'], a: 1, why: 'Packet capture. Open it in Wireshark.' },
        { q: 'You found 400 failed logins from one IP. What is the most important next question?', o: ['What colour is the logo?', 'Did any login from that IP succeed?', 'How old is the server?', 'Which browser was used?'], a: 1, why: 'Failed attempts are noise until one succeeds. A success turns it into an incident.' }
      ]
    },
    {
      id: 'ctf-stuck', title: 'When you\'re stuck: hints, writeups and the rules', tag: 'CTF 3.3', level: 'Beginner', time: '10 min',
      chips: ['30-minute rule', 'writeups', 'platform rules', 'staying legal'],
      blocks: [
        { type: 'lead', text: 'Being stuck is normal; it is most of the job, even for experts. The skill is getting **unstuck in a smart order**, so you learn something each time instead of copying the answer.' },
        { type: 'widget', name: 'ctfStuck' },
        { type: 'steps', title: 'The unstuck ladder', items: [
          ['1. Re-read the task', 'Half of "stuck" is a question read too fast.'],
          ['2. Go back to scanning', 'Most stuck moments mean something was missed: scan all ports (`-p-`), look at every page, every file.'],
          ['3. Search the exact thing', 'Search the service name and version, or the exact error message, plus words like "vulnerability" or "default password".'],
          ['4. Take the hint', 'After 30 to 45 minutes of real trying, use the room\'s hint.'],
          ['5. Writeup, one step only', 'Read a writeup only until the next step, then close it and continue yourself.'],
          ['6. Write down the lesson', 'After you finish: "What did I miss, and how will I notice it next time?" This line is gold.']
        ] },
        { type: 'list', title: 'The rules every platform has', items: [
          'Attack **only** the machine or website the task gives you. Never the platform itself, its website, or other players.',
          'Don\'t share flags or answers publicly. During live competitions, sharing gets you banned.',
          'Hack The Box: public writeups only for **retired** machines. TryHackMe: check each room; many ask you not to post flags.',
          'Credit others: if a writeup helped, link it in your notes.',
          'Outside the platforms, the law applies: in India, accessing computers without permission is an offence under the IT Act 2000 (sections 43 and 66).'
        ] },
        { type: 'steps', title: 'Write your own writeup (it is your portfolio)', items: [
          ['Summary', 'One paragraph: what the machine was and the path you took.'],
          ['Recon', 'The scan results that mattered, with short explanations.'],
          ['Foothold and root', 'What worked, and the dead ends that taught you something.'],
          ['How to fix it', 'The part recruiters love: how the company should have prevented each step (patch, strong passwords, least privilege).'],
          ['What I learned', 'Two or three bullet points.']
        ] }
      ],
      quiz: [
        { q: 'You have been stuck for 10 minutes. What is the best move?', o: ['Read the full writeup', 'Re-read the task and enumerate again', 'Quit the platform', 'Scan the platform\'s website'], a: 1, why: 'Most stuck moments come from something missed during enumeration.' },
        { q: 'When may you publish a Hack The Box machine writeup?', o: ['Any time', 'Only after the machine is retired', 'Only on Fridays', 'Never'], a: 1, why: 'HTB allows public writeups for retired content only.' },
        { q: 'Which part of a writeup impresses recruiters most?', o: ['The flag value', 'How the company could have prevented each step', 'Your score', 'Screenshots of the timer'], a: 1, why: 'It shows you think like a defender as well as an attacker.' }
      ]
    },
    {
      id: 'ctf-plan', title: 'A 30-day plan and putting CTFs on your CV', tag: 'CTF 3.4', level: 'Beginner', time: '10 min', mock: 'hr',
      chips: ['daily routine', '30-day plan', 'CV lines', 'interview stories'],
      blocks: [
        { type: 'lead', text: 'One hour a day beats seven hours on Sunday. Your brain keeps more, your streak grows, and after 30 days you have real stories for interviews.' },
        { type: 'steps', title: 'The daily hour', items: [
          ['10 minutes', 'Read yesterday\'s notes.'],
          ['40 minutes', 'One room, or one part of a longer room.'],
          ['10 minutes', 'Write notes: commands you used, what you found, what you learned.']
        ] },
        { type: 'table', title: '30 days, two routes', head: ['Week', 'SOC L1 route', 'Junior VAPT route'], rows: [
          ['1', 'TryHackMe **Pre Security** (networking, Linux, Windows); OverTheWire Bandit levels 0-5', 'Same as SOC: Pre Security and Bandit 0-5'],
          ['2', 'TryHackMe **Cyber Security 101** (first half); picoGym General Skills', 'Cyber Security 101 (first half); picoGym General Skills'],
          ['3', '**SOC Level 1** first rooms: Wireshark, Splunk basics, phishing', '**Jr Penetration Tester** first rooms: Nmap, Burp Suite; PortSwigger SQL injection Apprentice labs'],
          ['4', 'Two easy **CyberDefenders** or BTLO investigations, plus one writeup', 'Two easy boot2root rooms and HTB **Starting Point** Tier 0, plus one writeup']
        ] },
        { type: 'list', title: 'Honest CV lines (examples)', items: [
          '"TryHackMe: 60+ rooms completed (top X%), Pre Security and Cyber Security 101 paths; SOC Level 1 in progress. Profile: tryhackme.com/p/your-username"',
          '"CTF writeups (retired and allowed machines only): github.com/your-username/ctf-writeups"',
          '"Took part in picoCTF 2027 / Advent of Cyber 2026: solved N challenges in forensics and web"',
          'Only list what you can explain. An interviewer may pick any room and ask "walk me through it".'
        ] },
        { type: 'exam', title: 'The CTF story for interviews', items: ['Use STAR (Situation, Task, Action, Result): "The room was a web server (S). I had to get root (T). I scanned, found an upload page, got a shell, then used a sudo misconfiguration (A). I rooted it and wrote how to fix each step (R)."', 'End with the defender\'s view: which log or alert would have caught you. That one sentence turns a CTF story into a SOC answer.'] },
        { type: 'note', text: 'Practise saying it out loud: the [mock interviews](#/mock) let Gemini play the interviewer, and you can paste a real job post there.' }
      ],
      quiz: [
        { q: 'Which routine builds skill fastest?', o: ['7 hours once a week', 'About 1 hour every day with notes', 'Only watching videos', 'Only reading writeups'], a: 1, why: 'Daily practice plus notes beats long, rare sessions.' },
        { q: 'What makes a CTF line on your CV trustworthy?', o: ['Big numbers you can\'t explain', 'A public profile link and rooms you can walk through', 'Saying you hacked a bank', 'Copying a friend\'s writeups'], a: 1, why: 'Recruiters check. Only list what you can explain.' },
        { q: 'How do you turn a CTF story into a strong SOC answer?', o: ['Add which log or alert would have caught the attack', 'Talk only about the flag', 'Skip the details', 'Say it was easy'], a: 0, why: 'Showing the defender\'s view is exactly what SOC interviewers want.' }
      ]
    }
  ]
});

/* glossary additions for this route */
if (Array.isArray(ATLAS.glossary)) ATLAS.glossary.push(
  ['Flag (CTF)', 'The secret text you find in a CTF task and submit for points, often shaped like `THM{...}`, `HTB{...}` or `picoCTF{...}`.', 'ctf-what', 'flag, ctf flag, thm flag'],
  ['Boot2root', 'A CTF machine you must get into as a normal user (user flag) and then take over as the administrator, root (root flag).', 'ctf-method', 'boot to root, user flag, root flag'],
  ['AttackBox', 'TryHackMe\'s ready-made hacking computer that opens in your browser. Free accounts get about one hour a day.', 'ctf-machine', 'attack box, thm attackbox'],
  ['OpenVPN (.ovpn file)', 'The program and personal config file that connect your own Kali machine to a CTF platform\'s private lab. Never share the file.', 'ctf-machine', 'openvpn, ovpn, vpn file, tun0'],
  ['CyberChef', 'A free browser tool for decoding and converting data (Base64, hex, ROT13 and hundreds more). Its "Magic" button guesses the encoding.', 'ctf-jeopardy', 'cyber chef'],
  ['ROT13 / Caesar cipher', 'A very old code that shifts every letter along the alphabet (ROT13 shifts by 13). Easy to reverse; common in beginner CTFs.', 'ctf-jeopardy', 'rot13, caesar, caesar cipher'],
  ['Jeopardy CTF', 'A CTF with a board of separate puzzles in categories like web, crypto and forensics; harder puzzles give more points.', 'ctf-what', 'jeopardy'],
  ['King of the Hill (KoTH)', 'A CTF game mode where players compete to take over one machine and keep control of it.', 'ctf-what', 'koth, king of the hill'],
  ['Writeup', 'A step-by-step explanation of how a CTF challenge was solved. Publish yours only where the platform allows (for HTB, retired machines).', 'ctf-stuck', 'write-up, walkthrough'],
  ['Foothold', 'The first way into a target machine, such as a weak password or an upload form, before privilege escalation.', 'ctf-method', 'initial access, first shell'],
  ['pcap (packet capture)', 'A file of recorded network traffic, opened in Wireshark to see who talked to whom and what was sent.', 'ctf-blue', 'pcap, pcapng, packet capture'],
  ['Reverse engineering (RE)', 'Taking a program apart to understand how it works, with tools like Ghidra. A CTF category.', 'ctf-jeopardy', 're, reversing, ghidra'],
  ['Magic bytes', 'The first few bytes of a file that reveal its real type (a PNG image starts with `89 50 4E 47`), whatever the file name says.', 'ctf-jeopardy', 'file signature, magic number']
);
