/* Attack simulator content, part 2: privilege escalation, ransomware, cloud, mobile, man-in-the-middle and
   password attacks. Same format as part 1 (see the top of js/page-attacks.js). Made-up company (Kestrel
   Logistics / Kestrel Shop), .example domains, private or documentation IP addresses, AWS's own documentation
   example keys. Commands that would really break in are left out on purpose. */
(() => {
  const A = window.ATLAS;
  A.attacks = A.attacks || [];

  Object.assign(A.attackAbbr = A.attackAbbr || {}, {
    DC: ['Domain Controller', 'The Windows server that stores every staff account and password and decides who may sign in where. Whoever controls it controls the company network.'],
    AV: ['AntiVirus', 'Software that looks for known malware files by their fingerprints, like a guard with a book of wanted posters.'],
    CISA: ['Cybersecurity and Infrastructure Security Agency', 'The US government\'s cyber defence agency. Defenders all over the world use its KEV list.'],
    KEV: ['Known Exploited Vulnerabilities', 'CISA\'s list of bugs that attackers are really using right now. Patch these first.'],
    DLP: ['Data Loss Prevention', 'Tools that notice sensitive data leaving the company, like a guard checking bags at the exit.'],
    IR: ['Incident Response', 'The plan and the team for handling an attack: contain it, clean up, recover and learn from it.'],
    AIIMS: ['All India Institute of Medical Sciences', 'India\'s top public hospital and medical institute, in New Delhi.'],
    EC2: ['Elastic Compute Cloud', 'Amazon\'s rented virtual servers. "Elastic" because you can add or remove them in minutes.'],
    TLS: ['Transport Layer Security', 'The encryption behind HTTPS. It scrambles the data and checks the website\'s certificate.'],
    SSL: ['Secure Sockets Layer', 'The older name for TLS. People still say "SSL certificate".'],
    WPA2: ['Wi-Fi Protected Access 2', 'The Wi-Fi security standard from 2004 and still the most common. Safe with a long password.'],
    NIST: ['National Institute of Standards and Technology', 'A US standards agency. Its security guides, including its password rules, are used worldwide.'],
    RaaS: ['Ransomware-as-a-Service', 'Gangs rent their ransomware to "affiliates" who break in, and they split the ransom, like a franchise.']
  });

  /* ---------- 6. Privilege escalation ---------- */
  A.attacks.push({
    id: 'privesc', short: 'Privilege escalation', glyph: 'crown', color: 'mag',
    title: 'Privilege escalation: from guest to owner of the server',
    where: ['server', 'pc'],
    summary: 'An attacker who gets in as a weak account climbs to root or SYSTEM, then to the whole company. Watch a Linux climb and a Windows climb.',
    intro: `Picture a hotel guest whose key card opens only room 214. In the corridor they find the cleaner's master card lying on a trolley. Now they can open every room. **Privilege escalation** is the same move on a computer: the attacker starts with a weak account and uses a mistake to get a stronger one, ending with **root** (the all-powerful account on Linux) or **SYSTEM** (the same on Windows).`,
    abbr: ['OS', 'CVE', 'FIM', 'EDR', 'AV', 'LSASS', 'NTLM', 'LAPS', 'UID', 'DC', 'SIEM', 'SOC', 'PC', 'IT', 'CISA', 'KEV'],
    variants: [
      {
        id: 'linux', name: 'Linux: a script anyone can edit', tagline: 'cron job, then a second door',
        blurb: `The attacker already has a foothold as the website's low-power account. Watch them look around, find a weak spot and become **root**. Then close that door and watch them try another one.`,
        nodes: {
          att: { x: 90, y: 270, g: 'attacker', label: 'Attacker', st: 'att' },
          web: { x: 310, y: 130, g: 'web', label: 'Shop website', sub: 'photo upload form' },
          shell: { x: 310, y: 410, g: 'terminal', label: 'Attacker\'s shell', sub: 'user www-data', hide: 1 },
          cron: { x: 560, y: 130, g: 'clock', label: 'Cron scheduler', sub: 'runs jobs as root' },
          script: { x: 560, y: 410, g: 'doc', label: 'backup.sh', sub: 'nightly backup script' },
          root: { x: 820, y: 270, g: 'crown', label: 'Root account', sub: 'full control', st: 'idle' },
          fim: { x: 820, y: 460, g: 'siem', label: 'Wazuh alerts', def: 'fim' }
        },
        zones: [{ x: 210, y: 40, w: 720, h: 490, label: 'Linux web server' }],
        links: [['att', 'web'], ['web', 'shell'], ['shell', 'script'], ['cron', 'script'], ['cron', 'root'], ['shell', 'root', 'd'], ['root', 'fim']],
        steps: [
          { t: 'A foothold: a "photo" that is a program',
            say: `The shop lets sellers upload product photos. The attacker uploads **photo.php**, a tiny program disguised as a photo, and the server saves it in the uploads folder. When the attacker opens it in a browser, the server runs it, giving them a remote command line (a "web shell"). But it runs as **www-data**, the weak account the website uses.`,
            why: `Website accounts are kept weak on purpose, so that a hacked website doesn't mean a hacked server. That's why attackers almost always need a second step: privilege escalation.`,
            flows: [['att>web', 'upload "photo.php"', 'cmd'], ['att>web>shell', 'run commands', 'cmd']],
            set: { web: { st: 'bad', badge: 'WEB SHELL' }, shell: { show: 1, st: 'bad', badge: 'WWW-DATA' } },
            log: ['02:10:44|Web server|info|POST /upload 200: photo.php saved to /var/www/uploads/', '02:11:02|Web server|info|GET /uploads/photo.php?cmd=whoami 200'],
            panel: { type: 'term', title: 'The attacker\'s web shell', host: 'www-data@shop', lines: [['whoami', '((www-data))'], ['id', 'uid=33(www-data) gid=33(www-data) groups=33(www-data)']] , cap: 'They are in, but as **www-data**: no access to other users\' files and no power to change the system.' } },
          { t: 'Looking for a weak spot',
            say: `Next the attacker checks the server for mistakes: jobs that run as root, files anyone can edit, old software with known bugs, saved passwords. This is called **enumeration**. They find two open doors: a backup script that root runs every 5 minutes but **anyone can edit**, and an old version of a system tool with a famous bug.`,
            why: `Tools like LinPEAS run hundreds of these checks in seconds. Defenders can run the very same tools on their own servers to find the mistakes first.`,
            flows: [['shell>cron', 'what runs as root?', 'scan'], ['shell>script', 'who can edit this?', 'scan', 1, { p: 1 }]],
            set: { script: { st: 'warn', badge: 'ANYONE CAN EDIT' } },
            panel: { type: 'list', title: 'What the attacker\'s checklist found', items: [['✗', '`/opt/backup.sh` is run by **root** every 5 minutes (a cron job), but **anyone can edit it** (permissions `rwxrwxrwx`).'], ['✗', 'The system tool **pkexec** is an old 2021 version with a known bug: CVE-2021-4034, nicknamed PwnKit.'], ['✓', 'No passwords saved in the website\'s settings files.'], ['✓', 'www-data has no `sudo` rights.']] } },
          { t: 'One extra line in the script',
            skipIf: ['perms'],
            say: `The attacker adds one line to the backup script. They don't need malware or a special tool, just a text editor. The line says, in effect: "next time you run, also give www-data a way to act as root".`,
            flows: [['shell>script', 'add one line', 'cmd']],
            set: { script: { st: 'bad', badge: 'EDITED', sub: 'edited by www-data' } },
            panel: { type: 'code', title: 'backup.sh (simplified)', lines: ['#!/bin/bash', '# Nightly backup. Cron runs this as ROOT every 5 minutes.', 'tar -czf /backup/site.tgz /var/www', '{{make_root_shell_for www-data    # the attacker\'s line (pretend command)}}'], cap: 'The real command is left out on purpose. What matters: whatever is in this file runs with **root** power.' } },
          { t: 'Cron runs it as root',
            skipIf: ['perms'],
            say: `At 02:15 the scheduler runs the backup script **as root**, as it does every 5 minutes. The attacker's line runs with it, with root's power. The attacker now has a root shell. The scheduler's log shows only the normal backup job, so nothing looks unusual.`,
            flows: [['cron>script', 'run backup.sh as root', 'cmd'], ['script>root', 'the attacker\'s line runs too', 'bad'], ['root>shell', 'root access', 'key']],
            set: { root: { st: 'bad', badge: 'ROOT' }, shell: { badge: 'ROOT', sub: 'user root (uid 0)' } },
            log: ['02:15:01|Cron|info|(root) CMD (/opt/backup.sh)'],
            panel: { type: 'term', title: 'The same shell, 5 minutes later', host: 'root@shop', lines: [['whoami', '{{root}}'], ['id', 'uid=0(root) gid=0(root) groups=0(root)']] } },
          { t: 'Door 2: an old bug called PwnKit',
            need: ['perms'],
            say: `The script is locked now, so the attacker tries door 2. The old **pkexec** tool has a famous bug, CVE-2021-4034 (nicknamed PwnKit), that lets any local user become root. Exploit code has been public since January 2022, so they simply run it. This is why one fix is never enough: attackers try the next door.`,
            flows: [['shell>root', 'exploit the pkexec bug', 'bad']],
            set: { root: { st: 'bad', badge: 'ROOT' }, shell: { badge: 'ROOT', sub: 'user root (uid 0)' } },
            log: ['02:16:30|Syslog|info|pkexec: The value for the SHELL variable was not found the /etc/shells file'],
            panel: { type: 'kv', title: 'The second door', rows: [['Tool', 'pkexec (part of polkit, installed on most Linux systems)'], ['Bug', 'CVE-2021-4034 "PwnKit": any local user can become root', 'bad'], ['Public since', 'January 2022, with working exploits online within hours', 'bad'], ['Fix', 'Update polkit: one command, one minute', 'ok']] } },
          { t: 'Owning the server',
            say: `As root the attacker can do anything: read the customer database, copy every password hash, install a backdoor, and create a hidden admin account called "sysupdate" so they can come back later. Root is the end of the road on this server, and the start of attacks on the next one.`,
            flows: [['shell>root', 'add a hidden admin user', 'cmd'], ['root>shell>web>att', 'customer database', 'data', 4]],
            set: { root: { badge: 'OWNED' }, web: { badge: 'OWNED' } },
            log: ['02:18:05|Auth log|info|new user: name=sysupdate, UID=0, GID=0, home=/home/sysupdate'] }
        ],
        defs: [
          { id: 'noexec', name: 'Uploads can only be images, never programs', node: 'web', what: 'The upload form checks that files really are images and renames them, and the web server never runs code from the uploads folder.',
            fx: [{ s: 1, do: 'stop', at: 'web', say: `photo.php is rejected because it isn't a real image. Even a cleverly disguised file would be stored as plain data in a folder where the server never runs code. No foothold, so nothing to escalate from.`,
              log: ['02:10:44|Web server|block|Upload rejected: photo.php is not a JPEG or PNG image'] }] },
          { id: 'perms', name: 'Fix file permissions (only root edits root\'s scripts)', node: 'script', tag: 'Closes one door', what: 'Scripts that root runs must be owned by root and editable only by root. A regular audit, or LinPEAS run by the defenders, finds the loose ones.',
            fx: [{ s: 2, do: 'slow', say: `The backup script now belongs to root and is locked (permissions \`rwxr-xr-x\`), so the attacker can read it but not change it. Door 1 is closed. But look at the checklist again: door 2 is still open.`,
              set: { script: { st: 'safe', badge: 'LOCKED', sub: 'only root can edit' } },
              panel: { type: 'list', title: 'The checklist with permissions fixed', items: [['✓', '`/opt/backup.sh` is run by root every 5 minutes, and only root can edit it.'], ['✗', '**pkexec** is still the old 2021 version with the PwnKit bug (CVE-2021-4034).'], ['✓', 'No passwords saved in settings files.']] } }] },
          { id: 'patch', name: 'Install security updates every month', node: 'root', tag: 'Closes one door', what: 'Keep the operating system and its tools updated, so known bugs like PwnKit are fixed.',
            fx: [{ s: 3, do: 'none', say: `Updates fix **bugs** in software. A script that anyone can edit isn't a bug: it's a setting someone got wrong. A fully updated server still runs whatever root's script says.` },
              { s: 5, do: 'stop', at: 'root', say: `polkit was updated back in January 2022, so the PwnKit exploit simply fails. With door 1 also closed, the attacker is stuck as www-data, which is exactly where a website account should stay.`,
                log: ['02:16:30|Server|block|PwnKit attempt failed: polkit was patched on 26 January 2022'] }] },
          { id: 'fim', name: 'Wazuh alerts: file changes + suspicious log lines', what: 'A Wazuh agent watches important files (file integrity monitoring) and reads the system logs, and sends alerts to the SOC.',
            fx: [{ s: 1, do: 'detect', at: 'fim', say: `Wazuh notices a new .php file in the uploads folder, where only images should ever appear. A SOC analyst gets a "possible web shell" alert.`,
              log: ['02:10:45|Wazuh|alert|FIM: new file /var/www/uploads/photo.php (PHP code in an image folder)'] },
              { s: 3, do: 'detect', at: 'fim', say: `/opt/backup.sh changed, and the change was made by www-data, the website's account. A website account editing a script that root runs is a big red flag.`,
                log: ['02:14:10|Wazuh|alert|FIM: /opt/backup.sh modified by www-data (checksum changed)'] },
              { s: 5, do: 'detect', at: 'fim', say: `Wazuh has a rule for this exact log line: pkexec writes it when the PwnKit exploit is used.`,
                log: ['02:16:31|Wazuh|alert|Possible PwnKit (CVE-2021-4034) exploitation: pkexec SHELL variable error'] },
              { s: 6, do: 'detect', at: 'fim', say: `/etc/passwd changed: a new user with UID 0, the same number as root. Real admins never need a second root.`,
                log: ['02:18:06|Wazuh|alert|FIM: /etc/passwd changed, new user "sysupdate" with UID 0'] }] },
          { id: 'av', name: 'Antivirus scan', what: 'A traditional antivirus that looks for known malware files.',
            fx: [{ s: 3, do: 'none', say: `The attacker didn't bring any malware: they added one line of text to an existing script and let the server's own scheduler run it. Using the system's own tools like this is called **living off the land**, and a file-scanning antivirus has nothing to catch.` },
              { s: 5, do: 'none', say: `Antivirus may know famous exploit files, but the attacker built a fresh copy on the server, so its fingerprint was new. Many companies don't run antivirus on Linux servers at all.` }] }
        ],
        end: { win: 'The attacker became root, copied the customer database and left a hidden admin account to come back later. The scheduler logs showed only the normal backup job.', det: 'Wazuh alerts reached the SOC within minutes. They cut the server off the network, removed the hidden account and fixed the weak spot, so the damage stayed small.' }
      },
      {
        id: 'windows', name: 'Windows: a weak service, then the whole company', tagline: 'SYSTEM, LSASS, pass-the-hash',
        blurb: `The attacker controls one normal employee's laptop. Watch them become **SYSTEM** (the most powerful account on a Windows PC), steal an admin's secret, and reach the server that controls every account.`,
        nodes: {
          att: { x: 90, y: 270, g: 'attacker', label: 'Attacker', st: 'att' },
          pc: { x: 330, y: 270, g: 'laptop', label: 'Ravi\'s laptop', sub: 'standard user' },
          svc: { x: 580, y: 120, g: 'gear', label: 'Updater service', sub: 'runs as SYSTEM' },
          lsass: { x: 580, y: 420, g: 'key', label: 'LSASS memory', sub: 'sign-in secrets' },
          dc: { x: 840, y: 270, g: 'building', label: 'Domain controller', sub: 'every account', st: 'idle' },
          siem: { x: 840, y: 460, g: 'siem', label: 'SIEM alerts', def: 'evlog' }
        },
        zones: [{ x: 220, y: 40, w: 480, h: 490, label: 'Inside one laptop (Windows 11)' }],
        links: [['att', 'pc'], ['pc', 'svc'], ['pc', 'lsass'], ['pc', 'dc'], ['dc', 'siem']],
        steps: [
          { t: 'A foothold as a normal user',
            say: `Last week Ravi from accounts opened a booby-trapped attachment, and now the attacker can run commands on Ravi's laptop, but only as **Ravi**, a standard user. Standard users can't install software, read other people's files or switch off security tools. To do real damage, the attacker needs more power.`,
            flows: [['att>pc', 'remote control as ravi', 'cmd']],
            set: { pc: { st: 'warn', badge: 'ATTACKER INSIDE' } },
            log: ['11:02:10|Windows|info|4688 new process: powershell.exe started by kestrel\\ravi'],
            panel: { type: 'kv', title: 'Who the attacker is right now', rows: [['Account', 'kestrel\\ravi'], ['Groups', 'Users (standard user, not an administrator)', 'ok'], ['Can install software?', 'No', 'ok'], ['Can read other users\' files?', 'No', 'ok']] } },
          { t: 'A service with a loose folder',
            say: `The attacker lists the **services**: programs that Windows starts by itself in the background. A small updater installed by IT runs as **SYSTEM**, and its program file sits in a folder where **Everyone** may change files. That's the mistake: a file that runs with the highest power, but that anyone can replace.`,
            why: `Installers sometimes set loose folder permissions to avoid "access denied" errors. Tools like WinPEAS find this in seconds, for attackers and for defenders.`,
            flows: [['pc>svc', 'who can change this service?', 'scan']],
            set: { svc: { st: 'warn', badge: 'WEAK FOLDER' } },
            panel: { type: 'kv', title: 'The Kestrel Updater service', rows: [['Runs as', 'LocalSystem (SYSTEM, the highest power on the PC)', 'warn'], ['Program file', 'C:\\Program Files\\KestrelUpdate\\upd.exe'], ['Who can change the file', '{{Everyone: Modify}}', 'bad'], ['Starts', 'Automatically, and after every restart']] } },
          { t: 'Swap the program, become SYSTEM',
            say: `The attacker replaces upd.exe with their own program of the same name, then waits for the service to restart (or restarts the PC). Windows obediently starts "the updater" as SYSTEM, and the attacker's program now runs with full control of the laptop.`,
            flows: [['pc>svc', 'replace upd.exe', 'cmd'], ['svc>pc', 'runs as SYSTEM', 'bad']],
            set: { svc: { st: 'bad', badge: 'HIJACKED' }, pc: { st: 'bad', badge: 'SYSTEM', sub: 'attacker is SYSTEM' } },
            log: ['11:20:31|Windows|info|7036 The Kestrel Updater service entered the running state', '11:20:31|Windows|info|4688 new process: cmd.exe, parent upd.exe, user SYSTEM'] },
          { t: 'Steal an admin\'s secret from memory',
            say: `**LSASS** is the Windows process that remembers sign-in secrets for everyone who has logged on to the PC. Last Tuesday an IT admin signed in to Ravi's laptop to fix the printer, so the admin's **NTLM hash** (a scrambled form of the password) is still in memory. As SYSTEM, the attacker reads it. Mimikatz is the famous tool for this.`,
            why: `Windows keeps these secrets so people don't have to retype passwords all day. That convenience is exactly what attackers look for once they are SYSTEM.`,
            flows: [['pc>lsass', 'read LSASS memory', 'cmd'], ['lsass>pc>att', 'IT admin\'s NTLM hash', 'key']],
            set: { lsass: { st: 'bad', badge: 'HASH STOLEN' } },
            log: ['11:24:02|Sysmon|info|Event 10: C:\\Users\\Public\\tool.exe opened lsass.exe with full memory read access'],
            panel: { type: 'kv', title: 'Found in memory (made-up values)', rows: [['Account', 'KESTREL\\it-admin (Domain Admins)', 'bad'], ['Signed in here', 'Last Tuesday, to fix the printer'], ['Secret found', 'NTLM hash 4f2e…91c7 (made up)', 'bad'], ['Password needed?', 'No: on Windows networks the hash itself can be used to sign in', 'bad']] } },
          { t: 'Pass the hash: the company falls',
            say: `On Windows networks, the NTLM hash works like the password itself. The attacker "passes the hash" to the **domain controller**, the server that controls every account and PC in the company, and is let in as a Domain Admin. From here they could push ransomware to every PC at once. One loose folder setting on one laptop became the whole company.`,
            flows: [['att>pc>dc', 'sign in as it-admin, using the hash', 'key'], ['dc>pc', 'Domain Admin access', 'bad']],
            set: { dc: { st: 'bad', badge: 'DOMAIN ADMIN', sub: 'attacker in control' } },
            log: ['11:31:47|Domain controller|info|4624 logon type 3 (network): it-admin from LAPTOP-22, NTLM', '11:31:47|Domain controller|info|4672 special privileges assigned to it-admin'] }
        ],
        defs: [
          { id: 'svcperm', name: 'Fix service folder permissions', node: 'svc', what: 'Only Administrators and SYSTEM may change files that services run. A regular check (or WinPEAS run by defenders) finds the loose ones.',
            fx: [{ s: 3, do: 'stop', at: 'svc', say: `The folder now lets only Administrators and SYSTEM change files. The attacker's copy is refused with "Access denied", and the service keeps running the real updater.`,
              log: ['11:20:12|Windows|block|Access denied: ravi could not replace C:\\Program Files\\KestrelUpdate\\upd.exe'] }] },
          { id: 'edr', name: 'EDR on every PC', node: 'pc', what: 'Endpoint detection and response: security software that watches what every process does and can block it or cut the PC off the network.',
            fx: [{ s: 3, do: 'detect', set: { pc: { badge: 'EDR ALERT' } }, say: `EDR flags a service program that a standard user replaced, which then started a command prompt as SYSTEM.`,
              log: ['11:20:32|EDR|alert|Service file replaced by a standard user, then cmd.exe started as SYSTEM on LAPTOP-22'] },
              { s: 4, do: 'stop', at: 'lsass', say: `EDR blocks the attempt to read LSASS memory (credential theft protection), and the SOC **isolates** the laptop from the network with one click. The attacker is SYSTEM on one cut-off laptop, holding no admin secret.`,
                log: ['11:24:02|EDR|block|Blocked credential theft: tool.exe tried to read lsass.exe memory. LAPTOP-22 isolated.'] }] },
          { id: 'tier', name: 'Admins never sign in to normal PCs + Credential Guard', node: 'lsass', what: 'Admin tiering: Domain Admin accounts are used only on special admin machines. Credential Guard locks sign-in secrets in a protected vault that even SYSTEM can\'t read.',
            fx: [{ s: 4, do: 'stop', at: 'lsass', say: `There's nothing worth stealing. The IT admin fixed the printer with a separate helpdesk account, never with a Domain Admin account, and Credential Guard keeps the secrets in a sealed vault. The attacker is SYSTEM on one laptop, with no key to the rest of the company.`,
              set: { lsass: { st: 'safe', badge: 'NOTHING TO STEAL' } }, log: ['11:24:05|Windows|ok|LSASS read returned no usable admin secrets (Credential Guard on)'] }] },
          { id: 'av', name: 'Antivirus', tag: 'Catches some', what: 'Signature-based antivirus that recognises known malware and hacking tools.',
            fx: [{ s: 4, do: 'slow', say: `Antivirus recognises the famous public version of Mimikatz and deletes it. The attacker tries a repackaged copy, then a built-in Windows feature to copy LSASS memory, and the second try gets through. It costs them 10 minutes, not the job.`,
              log: ['11:23:40|Antivirus|ok|Removed HackTool:Win64/Mimikatz from C:\\Users\\Public\\m.exe'] }] },
          { id: 'evlog', name: 'Sysmon + Windows logs in the SIEM', what: 'Windows security events and Sysmon events go to the SIEM, with alert rules for privilege escalation and credential theft.',
            fx: [{ s: 3, do: 'detect', at: 'siem', say: `Rule: a service started a command prompt as SYSTEM (event 4688 with an unusual parent process).`,
              log: ['11:20:33|SIEM|alert|Suspicious child process: cmd.exe started by service upd.exe as SYSTEM on LAPTOP-22'] },
              { s: 4, do: 'detect', at: 'siem', say: `Rule: an unknown program opened LSASS memory (Sysmon event 10). This is one of the most important alerts in any SOC.`,
                log: ['11:24:03|SIEM|alert|Credential dumping suspected: LSASS access by tool.exe on LAPTOP-22'] },
              { s: 5, do: 'detect', at: 'siem', say: `Rule: a Domain Admin signed in from an ordinary laptop using NTLM (4624 type 3 plus 4672). Admins should only sign in from admin machines.`,
                log: ['11:31:48|SIEM|alert|Domain Admin network logon from non-admin device LAPTOP-22 (NTLM): possible pass-the-hash'] }] }
        ],
        end: { win: 'In about 30 minutes, one standard user\'s laptop became Domain Admin. The attacker could now reach every PC and server, which is how most ransomware attacks get their reach.', det: 'The SOC followed the chain of alerts, isolated the laptop and reset the admin\'s password, cutting the attacker off before the domain could be used.' }
      }
    ],
    spot: [
      'Web shells: script files (.php, .jsp, .aspx) appearing in upload folders, and website accounts (www-data, IIS AppPool) starting command shells.',
      'Changes to files that root or SYSTEM runs: cron scripts, service programs, `/etc/passwd`. File integrity monitoring catches these.',
      'Known exploit traces in logs, like the pkexec "SHELL variable" message left by PwnKit.',
      'Windows: event 4688 with odd parent processes, new or changed services (7045, 7036), Sysmon event 10 on lsass.exe, and 4672 special logons from normal PCs.',
      'Pass-the-hash: admin accounts signing in with NTLM (4624 logon type 3) from devices they never use.'
    ],
    stop: [
      '**Least privilege**: run websites and apps with the weakest account that works, and keep normal users out of the local Administrators group.',
      'Lock down whatever powerful accounts run: scripts, scheduled tasks and service files must be editable only by root or Administrators.',
      'Patch every month, and patch fast for anything on CISA\'s KEV list of bugs being used in real attacks.',
      'Windows: unique local admin passwords (LAPS), admin tiering, Credential Guard and EDR rules that block LSASS access.',
      'Run the attacker\'s own checklists (LinPEAS, WinPEAS, BloodHound) as a defender and fix what they find.'
    ],
    interview: `Privilege escalation means going from a low-privileged foothold to higher rights: root on Linux, or SYSTEM and then Domain Admin on Windows. That's **vertical** escalation; **horizontal** means taking over another account at the same level. Common causes are misconfigurations, such as writable cron scripts or service files, and missing patches like PwnKit. On Windows, attackers then dump credentials from LSASS and use pass-the-hash to reach the domain controller. As a defender I'd push least privilege, patching, LAPS and admin tiering, and in the SOC I'd watch for LSASS access, odd child processes of services and admin logons from normal workstations.`,
    real: [
      ['PwnKit, January 2022', `A bug in Linux's pkexec tool (CVE-2021-4034) let any local user become root on almost every major Linux distribution. It had been hiding in the code for **12 years**, and exploits appeared within hours of the announcement, so patching fast mattered.`],
      ['NotPetya, June 2017', `Malware spread through a hacked Ukrainian accounting-software update, then used stolen credentials (Mimikatz-style) plus the EternalBlue exploit to jump from PC to PC. It wrecked networks at Maersk, Merck and many others; total damage is estimated at around **US$10 billion**.`],
      ['Conti playbook leak, August 2021', `An angry member of the Conti ransomware gang leaked its training manuals. They showed the standard route: get in, dump credentials (Mimikatz is named), hunt for Domain Admin accounts, then push ransomware everywhere. The same steps you just watched.`]
    ],
    deeper: { title: 'Vertical vs horizontal, and the attacker\'s checklist', items: [
      '**Vertical** escalation = more power (user to root). **Horizontal** = same power, different person (one customer reading another customer\'s data, like IDOR).',
      'Linux checklist: `sudo` rules, SUID programs, cron jobs, files and folders root uses that others can write to, old kernel or polkit versions, and saved passwords. GTFOBins lists normal programs that can be misused when they are given extra rights.',
      'Windows checklist: services and scheduled tasks with weak permissions, unquoted service paths, saved credentials and missing patches. LOLBAS lists built-in Windows programs that attackers misuse.',
      'Defenders run the same checks first. A clean LinPEAS or WinPEAS report on your own servers is a very good habit.'
    ] },
    mitre: [['T1505.003', 'Web Shell'], ['T1053.003', 'Cron'], ['T1068', 'Exploitation for Privilege Escalation'], ['T1136.001', 'Local Account'], ['T1574.010', 'Services File Permissions Weakness'], ['T1003.001', 'LSASS Memory'], ['T1550.002', 'Pass the Hash']],
    lessons: ['m06', 'v-privesc', 'soc-winlogs', 'soc-edr', 'linux'], tools: ['peas', 'bloodhound', 'mimikatz', 'sysmon', 'wazuh'],
    glossary: ['privilege-escalation', 'cron-job', 'suid', 'sudo', 'gtfobins-lolbas', 'pass-the-hash', 'mimikatz', 'lateral-movement', 'living-off-the-land-lolbins']
  });

  /* ---------- 7. Ransomware ---------- */
  A.attacks.push({
    id: 'ransomware', short: 'Ransomware', glyph: 'skull', color: 'rose',
    title: 'Ransomware: steal the files, lock everything, demand money',
    where: ['pc', 'server', 'network'],
    summary: 'One opened attachment becomes 300 locked PCs and a ransom note. Watch the quiet stages before the encryption, where defenders can still win.',
    intro: `Imagine burglars who sneak into an office at night, photocopy every file, burn the backup copies, then fit new locks on every door and leave a note: "Pay ₹4 crore for the keys, or we publish your files." Modern **ransomware** gangs work exactly like that. The locking happens at the very **end**. Everything before it is quiet, and that's where defenders get their chance.`,
    abbr: ['EDR', 'C2', 'RDP', 'MFA', 'DLP', 'SOC', 'SIEM', 'PC', 'IT', 'GB', 'DC', 'VLAN', 'CERT-In', 'IR', 'AIIMS', 'SMB', 'VPN', 'RaaS'],
    variants: [{
      id: 'double', name: 'From one email to 300 locked PCs', tagline: 'steal first, then encrypt',
      blurb: `A **double extortion** attack: the gang steals data first and encrypts second, so even paying for the key doesn't stop the leak.`,
      nodes: {
        att: { x: 90, y: 110, m: [97, 90], g: 'attacker', label: 'Ransomware gang', st: 'att' },
        c2: { x: 90, y: 300, m: [252, 90], g: 'c2', label: 'Control server', sub: '198.51.100.66', st: 'idle' },
        leak: { x: 90, y: 478, m: [351, 90], g: 'skull', label: 'Leak website', hide: 1 },
        pc1: { x: 330, y: 220, m: [175, 268], g: 'laptop', label: 'Sales laptop', sub: 'Divya, sales team' },
        edrc: { x: 330, y: 450, m: [337, 268], g: 'shield', label: 'EDR console', def: 'edr' },
        dc: { x: 580, y: 110, m: [97, 428], g: 'building', label: 'Domain controller' },
        files: { x: 580, y: 330, m: [252, 428], g: 'db', label: 'File server', sub: 'contracts + payroll' },
        pcs: { x: 830, y: 110, m: [97, 586], g: 'pc', label: '300 office PCs' },
        backup: { x: 830, y: 330, m: [252, 586], g: 'backup', label: 'Backup server', sub: '30 days of copies' }
      },
      zones: [{ x: 220, y: 40, w: 720, h: 470, label: 'Kestrel Logistics office network' }],
      links: [['att', 'pc1'], ['pc1', 'c2', 'd'], ['c2', 'leak', 'd'], ['pc1', 'edrc'], ['pc1', 'dc'], ['dc', 'files'], ['dc', 'pcs'], ['dc', 'backup'], ['pc1', 'files']],
      steps: [
        { t: 'The bait: a zip file',
          say: `It starts with a boring email. Divya in sales gets a "delivery failed" message with a zip file attached. Inside is a file that looks like a PDF but is really a **script** (Shipment_KL4471.pdf.js). Divya double-clicks it, sees nothing happen, and gets back to work. Tap the red flags in the close-up.`,
          why: `Windows hides known file endings by default, so "Shipment_KL4471.pdf.js" shows up as "Shipment_KL4471.pdf". Script files run the moment they are opened.`,
          flows: [['att>pc1', '"Delivery failed"', 'mail']],
          set: { pc1: { st: 'bad', badge: 'OPENED IT' } },
          log: ['09:41:12|Email filter|info|Delivered "Delivery failed: shipment KL4471" with attachment Shipment_KL4471.zip to divya', '09:43:05|Windows|info|4688 new process: wscript.exe running Shipment_KL4471.pdf.js from a zip in Downloads'],
          panel: { type: 'email', title: 'The email Divya opened', from: 'Courier Services', addr: 'support@<<courier-tracking-in.example|Not a real courier\'s domain: a made-up name registered last week.>>', subject: '<<Delivery failed|Fake parcel problems are one of the most common lures.>>: shipment KL4471',
            body: ['Dear customer,', 'We could not deliver your parcel. <<Open the attached form|Real couriers send a tracking link to their own website, not a zip file to download.>> and reply <<within 24 hours or the parcel returns to sender.|A deadline is there to rush you.>>', '📎 <<Shipment_KL4471.zip|A zip hides what\'s inside from some filters. Inside is "Shipment_KL4471.pdf.js": a script pretending to be a PDF.>>'] } },
        { t: 'Phoning home (beaconing)',
          say: `The script quietly installs a remote-control program. Every 60 seconds the laptop "phones home" to the gang's **control server** (C2) over normal-looking HTTPS: "any orders?" This steady heartbeat is called **beaconing**. Real gangs often wait days at this stage while a human operator looks around.`,
          why: `The traffic uses port 443, like all web browsing, so a simple firewall lets it out. What gives it away is the rhythm: same size, same interval, to an address nobody else in the company ever visits.`,
          flows: [['pc1>c2', 'check-in every 60 s', 'scan', 3], ['c2>pc1', 'new orders', 'cmd']],
          set: { c2: { st: 'bad', badge: 'CONNECTED' }, pc1: { badge: 'BEACONING' } },
          log: ['09:43:30|Firewall|info|LAPTOP-31 to 198.51.100.66:443 allowed (HTTPS)', '10:43:30|Firewall|info|LAPTOP-31 to 198.51.100.66:443: 60 connections in 60 minutes, same size each time'] },
        { t: 'Reaching the important servers',
          say: `With an IT admin's password stolen from the laptop's memory (the privilege escalation you saw in the last simulation), the operator uses remote desktop (RDP) to sign in to the **domain controller**. From there they can see every server, every PC and every shared folder in the company.`,
          flows: [['pc1>dc', 'remote desktop as it-admin', 'key'], ['dc>files', 'list every shared folder', 'scan']],
          set: { dc: { st: 'bad', badge: 'ADMIN ACCESS' }, files: { st: 'warn' } },
          log: ['13:05:44|Domain controller|info|4624 logon type 10 (remote desktop): it-admin from LAPTOP-31', '13:09:12|File server|info|it-admin listed 2,140 folders in 3 minutes'] },
        { t: 'Steal 200 GB first',
          say: `At 2 AM the gang copies 200 GB of contracts, payroll and customer files to a file-sharing website they control. This is the **double extortion** part: even if Kestrel restores everything from backups, the gang can still threaten to publish the data.`,
          flows: [['files>pc1>c2', '200 GB of files', 'data', 6]],
          set: { files: { st: 'bad', badge: 'COPIED' }, c2: { badge: '200 GB' } },
          log: ['05:00:00|Proxy|info|LAPTOP-31 uploaded 200 GB to a file-sharing site between 02:00 and 05:00 (normal for this laptop: 50 MB a day)'] },
        { t: 'Delete the safety nets',
          say: `Before locking anything, the gang destroys the safety nets. They sign in to the backup server with the admin account and delete every restore point, then switch off Windows' own file history ("shadow copies") on every PC. Ransomware gangs know backups are the main reason a victim wouldn't pay.`,
          flows: [['dc>backup', 'delete all backups', 'cmd'], ['dc>pcs', 'switch off recovery', 'cmd', 1, { p: 1 }]],
          set: { backup: { st: 'bad', badge: 'WIPED' }, pcs: { st: 'warn' } },
          log: ['05:10:10|Backup server|info|Backup jobs deleted by it-admin: 30 days of restore points removed', '05:11:02|Windows|info|4688 vssadmin.exe delete shadows /all /quiet on 300 PCs'] },
        { t: 'Lock everything, leave a note',
          say: `At 6 AM, before anyone arrives, the gang pushes the ransomware to every PC and server at once from the domain controller. Within minutes 300 PCs and the file server are encrypted, and a note appears on every screen. The leak website shows a 72-hour countdown. Only now does anyone notice something is wrong.`,
          pre: { leak: { show: 1 } },
          flows: [['dc>pcs', 'encrypt', 'big', 10], ['dc>files', 'encrypt', 'big', 4, { p: 1 }], ['c2>leak', 'countdown: 72 hours', 'data']],
          set: { pcs: { st: 'bad', badge: 'ENCRYPTED', sub: 'every file renamed' }, files: { badge: 'ENCRYPTED' }, leak: { st: 'bad', badge: '72:00:00' } },
          log: ['06:00:01|File server|info|48,000 files renamed to *.locked in 4 minutes', '06:02:00|Helpdesk|info|"All my files have a strange ending" (first of 140 calls)'],
          panel: { type: 'kv', title: 'The ransom note on every screen', rows: [['Message', 'Your network is encrypted. We also have 200 GB of your data.', 'bad'], ['Demand', '₹4 crore in Bitcoin', 'bad'], ['Deadline', '72 hours, then the files go on our leak website', 'bad'], ['What to do', 'Don\'t pay in a panic. Isolate, call your incident response team, report to CERT-In within 6 hours.', 'ok']] } }
      ],
      defs: [
        { id: 'mailfilter', name: 'Block risky attachments (scripts, zips with scripts, disk images)', node: 'pc1', what: 'The email filter quarantines script files, and zips or disk images (.iso, .img) that contain them.',
          fx: [{ s: 1, do: 'stop', at: 'pc1', say: `The filter opens the zip, finds a script pretending to be a PDF and quarantines the email. Divya never sees it.`,
            log: ['09:41:12|Email filter|block|Quarantined: Shipment_KL4471.zip contains a JavaScript file (.pdf.js)'] }] },
        { id: 'edr', name: 'EDR on every PC, watched by the SOC', node: 'pc1', what: 'Endpoint detection and response software that reports suspicious behaviour and lets the SOC cut a PC off the network with one click.',
          fx: [{ s: 2, do: 'detect', at: 'edrc', say: `EDR sees a script, started from a zip, that installs a program which then calls the same outside address every 60 seconds. A SOC analyst gets a high-priority alert.`,
            log: ['09:43:31|EDR|alert|wscript.exe from a zip file created a scheduled task and a program that beacons to 198.51.100.66'] },
            { s: 3, do: 'stop', at: 'pc1', say: `The analyst confirms the alert and **isolates** the laptop: it can now talk only to the EDR console. The operator's remote desktop jump goes nowhere, and one laptop gets cleaned instead of 300.`,
              log: ['13:05:40|EDR|block|LAPTOP-31 network-isolated by the SOC (incident INC-2207)'] }] },
        { id: 'seg', name: 'Network segmentation + MFA for admin logins', node: 'dc', what: 'Office PCs can\'t open remote desktop to servers, and every admin sign-in needs a second factor on the admin\'s own phone.',
          fx: [{ s: 3, do: 'stop', at: 'dc', say: `Two walls in a row: the firewall doesn't let office laptops open remote desktop to servers at all, and even from an allowed machine the admin sign-in would ask for MFA on the real admin's phone. The stolen password alone is useless.`,
            log: ['13:05:44|Firewall|block|LAPTOP-31 to domain controller port 3389 (RDP) denied: office VLAN to server VLAN'] }] },
        { id: 'dlp', name: 'Alerts on unusual uploads', what: 'Proxy or data loss prevention (DLP) rules that alert when a device uploads far more than normal.',
          fx: [{ s: 4, do: 'detect', set: { c2: { badge: 'UPLOAD BLOCKED' } }, say: `25 minutes in, the proxy notices one sales laptop uploading thousands of times more than normal, at 2 AM. The SOC is paged before the encryption starts, blocks the upload and still has hours to throw the attackers out.`,
            log: ['02:25:00|SIEM|alert|Large upload: LAPTOP-31 sent 38 GB to an uncategorised file-sharing site in 25 minutes'] }] },
        { id: 'backups', name: 'Offline, unchangeable backups (3-2-1 rule)', node: 'backup', tag: 'Helps you recover', what: '3 copies of the data, on 2 kinds of storage, 1 offline or immutable (nobody, not even an admin, can change or delete it until its date).',
          fx: [{ s: 5, do: 'slow', say: `The gang deletes the online restore points, but the locked (immutable) copy can't be deleted by anyone for 30 days. Kestrel can rebuild and restore in days without paying. It doesn't stop the leak of the stolen 200 GB, though.`,
            set: { backup: { st: 'warn', badge: 'LOCKED COPY SAFE' } }, log: ['05:10:12|Backup server|ok|Delete refused: immutable copy is locked until 8 January'] }] },
        { id: 'fw', name: 'Firewall at the internet edge', what: 'A standard firewall that lets web traffic (ports 80 and 443) out and blocks unrequested traffic coming in.',
          fx: [{ s: 2, do: 'none', say: `The beacon is outgoing HTTPS on port 443, exactly like normal web browsing, so a standard firewall waves it through. Firewalls with web filtering and threat feeds can block known bad addresses, but this one was set up yesterday.` }] }
      ],
      end: { win: '300 PCs and the file server were encrypted and 200 GB of data was stolen. Kestrel was offline for 3 weeks; recovery and lost business cost far more than the ransom, and the data leaked anyway.', det: 'The SOC was alerted before the encryption. They blocked the upload, isolated the laptop and reset admin passwords, so no PC was locked. Some data had already left, so the legal team and the CERT-In report still followed.' }
    }],
    spot: [
      'Email: zip or disk-image attachments that contain scripts or shortcuts (.js, .vbs, .lnk, .iso).',
      'Endpoint: script programs like wscript.exe or powershell.exe started from Downloads or a zip, then new scheduled tasks or services.',
      'Network: **beaconing** (regular, same-sized connections to a new domain) and big uploads at night.',
      'Identity: admin accounts using remote desktop from normal laptops (4624 logon type 10), and thousands of folders listed in minutes.',
      'The last warnings: backups deleted, `vssadmin delete shadows`, thousands of files renamed in minutes.'
    ],
    stop: [
      'Block risky attachments and macros from the internet, and teach staff to **report** strange emails, not just delete them.',
      'EDR on every PC and server, watched 24/7, with one-click isolation.',
      'Segment the network, and require MFA for remote access and for every admin sign-in.',
      'Keep **3-2-1 backups** with one immutable or offline copy, and practise restoring from them.',
      'Have an incident response plan: who isolates, who calls the IR company, who reports to CERT-In within 6 hours, who talks to customers.'
    ],
    interview: `Modern ransomware is usually **double extortion**: the gang gets in (phishing, a stolen VPN password or an unpatched server), escalates privileges, moves laterally to the domain controller, steals data, deletes backups and only then encrypts everything. That gives defenders several chances before the encryption: EDR alerts on the first script, beaconing to C2, unusual admin RDP logons and large uploads. As an L1 analyst my first actions would be to isolate affected hosts, escalate to the incident response team, preserve evidence and follow the playbook, including CERT-In's 6-hour reporting rule in India. Prevention is MFA, patching, segmentation, EDR and immutable backups that are actually tested.`,
    real: [
      ['Colonial Pipeline, May 2021', `The DarkSide gang got in through an old VPN account with a leaked password and **no MFA**. The largest fuel pipeline on the US East Coast was shut for about 6 days, and the company paid around US$4.4 million; the FBI later recovered about US$2.3 million of it.`],
      ['AIIMS Delhi, November 2022', `Ransomware hit the servers of India's top public hospital. Online appointments, billing and lab reports were down for about two weeks, and staff had to work on paper.`],
      ['WannaCry, May 2017', `A ransomware **worm** that spread by itself through an old Windows file-sharing (SMB) bug. It hit more than 200,000 computers in about 150 countries in one weekend, including UK hospitals, until a researcher found and triggered its "kill switch".`]
    ],
    deeper: { title: 'The ransomware business', items: [
      '**RaaS**: developers rent their ransomware to "affiliates" who break in, and they split the ransom. That\'s why so many attacks follow the same steps.',
      '**Initial access brokers** sell ready-made ways in (stolen VPN passwords, hacked servers) to those affiliates.',
      'Paying is no guarantee: decryption tools can be slow or broken, the data may leak anyway, and you are marked as a payer. Get legal and IR advice before any decision.',
      'In India, CERT-In\'s directions of April 2022 require organisations to report incidents such as ransomware within **6 hours** of noticing them.'
    ] },
    mitre: [['T1566.001', 'Spearphishing Attachment'], ['T1204.002', 'Malicious File'], ['T1071.001', 'Web Protocols'], ['T1021.001', 'Remote Desktop Protocol'], ['T1567.002', 'Exfiltration to Cloud Storage'], ['T1490', 'Inhibit System Recovery'], ['T1486', 'Data Encrypted for Impact']],
    lessons: ['m07', 'soc-malware', 'soc-ir', 'soc-phish', 'soc-netalerts'], tools: ['sysmon', 'wazuh', 'velociraptor', 'virustotal'],
    glossary: ['ransomware', 'phishing', 'c2-command-and-control', 'beaconing', 'lateral-movement', 'exfiltration', 'incident-response-ir', 'containment', 'cert-in']
  });

  /* ---------- 8. Cloud ---------- */
  A.attacks.push({
    id: 'cloud', short: 'Cloud attacks', glyph: 'cloud', color: 'cyan',
    title: 'Cloud attacks: whoever holds the keys holds the data',
    where: ['cloud', 'web'],
    summary: 'Cloud breaches are about keys and settings, not about breaking AWS. Watch keys stolen through a website bug (SSRF) and keys leaked on GitHub.',
    intro: `Renting cloud servers is like renting a flat in a big managed building: the owner (AWS, Azure, Google) guards the building, but **you** are responsible for your own door and your own keys. That split is called the **shared responsibility model**. Almost every cloud breach is about stolen keys or wrong settings. If an attacker gets your keys, the cloud will happily do whatever they ask.`,
    abbr: ['AWS', 'EC2', 'IAM', 'S3', 'SSRF', 'IMDS', 'IMDSv2', 'URL', 'API', 'HTTP', 'IP', 'GPU', 'SCP', 'SOC', 'SSO'],
    variants: [
      {
        id: 'ssrf', name: 'SSRF to the metadata service', tagline: 'make the server fetch its own keys',
        blurb: `A website feature that fetches any link it's given is tricked into asking the cloud for the server's **own keys**. Then the attacker uses them from home.`,
        nodes: {
          att: { x: 90, y: 270, g: 'attacker', label: 'Attacker', st: 'att' },
          app: { x: 330, y: 270, g: 'web', label: 'Photo-by-link feature', sub: 'web app on EC2' },
          imds: { x: 580, y: 110, g: 'chip', label: 'Metadata service', sub: '169.254.169.254' },
          keys: { x: 580, y: 430, g: 'key', label: 'Temporary role keys', hide: 1 },
          s3: { x: 840, y: 270, g: 'bucket', label: 'S3 bucket', sub: 'customer-data' },
          gd: { x: 840, y: 460, g: 'siem', label: 'GuardDuty', def: 'gd' }
        },
        zones: [{ x: 220, y: 40, w: 720, h: 490, label: 'Kestrel AWS account' }],
        links: [['att', 'app'], ['app', 'imds'], ['app', 's3'], ['att', 'keys', 'd'], ['keys', 's3', 'd'], ['s3', 'gd']],
        steps: [
          { t: 'A handy feature',
            say: `Kestrel's seller portal lets you add a product photo by pasting a link: the server downloads the picture for you. The attacker tries it with a normal photo link, and it works. Handy feature. Dangerous feature: the **server** visits any address it's given, from inside the company's cloud.`,
            flows: [['att>app', 'photo link', 'scan'], ['app>att', 'photo added', 'ok']],
            log: ['14:02:11|Web app|info|Fetched https://photos.example/shoe.jpg for product 5512'],
            panel: { type: 'http', title: 'A normal use of the feature', req: ['POST /api/product-photo', 'url=[[https://photos.example/shoe.jpg]]'], res: ['200 OK', '((Photo saved: shoe.jpg, 240 KB))'] } },
          { t: 'Point it inside the cloud',
            say: `Every EC2 server can ask a special internal address, **169.254.169.254** (the instance metadata service, IMDS): "who am I, and what are my keys?" It never answers the internet, only the server itself. So the attacker gives the photo feature that address. The server politely fetches it and shows the answer: the name of its role. This is **SSRF**, server-side request forgery: making a server send requests for you.`,
            why: `The feature checks that the link "looks like a URL", not **where** it points. To the metadata service, the request comes from the server itself, so it is trusted.`,
            flows: [['att>app>imds', 'url=169.254.169.254/…', 'bad'], ['imds>app>att', 'role: kestrel-web-role', 'data']],
            set: { app: { st: 'bad', badge: 'SSRF' }, imds: { st: 'warn', badge: 'ANSWERED' } },
            log: ['14:05:40|Web app|info|Fetched http://169.254.169.254/latest/meta-data/iam/security-credentials/ for product 5512'],
            panel: { type: 'http', title: 'The same feature, pointed inside', req: ['POST /api/product-photo', 'url={{http://169.254.169.254/latest/meta-data/iam/security-credentials/}}'], res: ['200 OK', '((kestrel-web-role))'], cap: 'This address only works from inside an EC2 server, which is exactly where the request now comes from.' } },
          { t: 'The keys, shown as a "photo"',
            say: `One more request, adding that role name to the address, and the metadata service hands over the role's **temporary access keys**, valid for hours. The website shows them on the page as if they were a photo. The attacker copies them.`,
            pre: { keys: { show: 1 } },
            flows: [['att>app>imds', '…/kestrel-web-role', 'bad'], ['imds>app>att', 'temporary access keys', 'key']],
            set: { keys: { show: 1, st: 'bad', badge: 'STOLEN' }, imds: { badge: 'GAVE KEYS' } },
            log: ['14:06:02|Web app|info|Fetched http://169.254.169.254/latest/meta-data/iam/security-credentials/kestrel-web-role for product 5512'],
            panel: { type: 'http', title: 'What came back', res: ['200 OK', '{', '  "AccessKeyId": "{{ASIAIOSFODNN7EXAMPLE}}",', '  "SecretAccessKey": "{{wJalrXUtnFEMI/K7MDENG/bPxRfiCYEXAMPLEKEY}}",', '  "Token": "{{IQoJb3JpZ2luX2VjEXAMPLE…}}",', '  "Expiration": "2026-12-09T20:05:41Z"', '}'], cap: 'These are AWS\'s own documentation example values, not real keys. Real ones look just like this.' } },
          { t: 'Using the keys from home',
            say: `On their own laptop, the attacker loads the keys into the AWS command-line tool. To AWS, they **are** the web server now. The server's role was allowed to read every bucket "just in case", so they list the customer-data bucket and download 2.1 million records. No password was cracked, and nothing in AWS itself was hacked.`,
            flows: [['att>keys>s3', 'list + download, with the keys', 'key'], ['s3>keys>att', '2.1 million records', 'data', 6]],
            set: { s3: { st: 'bad', badge: 'DOWNLOADED' } },
            log: ['14:09:02|CloudTrail|info|ListObjectsV2 on customer-data by kestrel-web-role from 203.0.113.77 (outside AWS)', '14:09:05|CloudTrail|info|GetObject × 31,400 on customer-data by kestrel-web-role'] }
        ],
        defs: [
          { id: 'urlfilter', name: 'Allow-list photo websites, block internal addresses', node: 'app', what: 'The feature only fetches from approved image websites, and refuses private and internal addresses such as 169.254.x.x, 10.x.x.x and localhost.',
            fx: [{ s: 2, do: 'stop', at: 'app', say: `169.254.169.254 isn't an approved photo website (and it's an internal address), so the server refuses to fetch it. The feature still works for real photo links.`,
              log: ['14:05:40|Web app|block|Refused to fetch http://169.254.169.254/… (internal address not allowed)'] }] },
          { id: 'imdsv2', name: 'Require IMDSv2 (session tokens)', node: 'imds', what: 'Version 2 of the metadata service only answers requests that first fetch a session token with a special PUT request and header, which a simple link-fetching feature can\'t send.',
            fx: [{ s: 2, do: 'stop', at: 'imds', say: `With IMDSv2 required, a plain request without a session token gets **401 Unauthorized**. The photo feature can only make simple GET requests, so it can never get a token. AWS lets you make IMDSv2 the default for a whole account, and newer server types use it by default.`,
              log: ['14:05:40|EC2 metadata|block|401 Unauthorized: request without an IMDSv2 session token'] }] },
          { id: 'leastpriv', name: 'Least-privilege role (only what the app needs)', node: 's3', what: 'The web server\'s role may only save photos into the product-images bucket. Nothing else.',
            fx: [{ s: 4, do: 'stop', at: 's3', say: `The keys work, but they only allow "save a photo into product-images". Asking for customer-data gets **AccessDenied**. The attacker stole the key to a broom cupboard.`,
              log: ['14:09:02|CloudTrail|block|AccessDenied: kestrel-web-role may not list customer-data (from 203.0.113.77)'] }] },
          { id: 'gd', name: 'GuardDuty threat detection', what: 'AWS\'s threat detection service. It watches CloudTrail, DNS and network logs for known bad patterns.',
            fx: [{ s: 4, do: 'detect', at: 'gd', say: `GuardDuty notices that keys belonging to an EC2 server are being used from an IP address **outside AWS**. It raises a high-severity finding within minutes, and the SOC can cancel the role's sessions.`,
              log: ['14:10:30|GuardDuty|alert|UnauthorizedAccess:IAMUser/InstanceCredentialExfiltration.OutsideAWS: kestrel-web-role used from 203.0.113.77'] }] },
          { id: 'bpa', name: 'S3 Block Public Access', what: 'An account setting that stops any bucket from ever being made public.',
            fx: [{ s: 4, do: 'none', say: `The bucket was never public. The attacker used valid keys belonging to Kestrel's own server, and Block Public Access only stops **anonymous** access. Good setting, wrong problem.` }] }
        ],
        end: { win: '2.1 million customer records were downloaded with the web server\'s own keys. CloudTrail recorded every request, but nobody was watching it.', det: 'GuardDuty flagged the stolen keys within minutes. The SOC cancelled the role\'s sessions and fixed the feature; only a small part of the bucket had been downloaded.' }
      },
      {
        id: 'leak', name: 'Keys leaked on GitHub', tagline: 'a ₹38 lakh crypto-mining bill',
        blurb: `A developer pushes code with an access key inside. Bots find it within minutes and turn the account into a **crypto-mining farm**.`,
        nodes: {
          dev: { x: 90, y: 130, m: [111, 88], g: 'laptop', label: 'Developer\'s laptop' },
          git: { x: 330, y: 130, m: [111, 290], g: 'git', label: 'Public GitHub repo', sub: 'kestrel-tools' },
          bot: { x: 330, y: 420, m: [322, 290], g: 'botnet', label: 'Key-scanning bots', st: 'att' },
          aws: { x: 580, y: 270, m: [210, 440], g: 'cloud', label: 'Kestrel AWS account' },
          alert: { x: 580, y: 460, m: [344, 440], g: 'siem', label: 'Billing + GuardDuty', def: 'budget' },
          gpu: { x: 840, y: 130, m: [111, 600], g: 'chip', label: '40 GPU servers', sub: 'in 6 regions', hide: 1 },
          bill: { x: 840, y: 420, m: [316, 600], g: 'money', label: 'Monthly bill', sub: 'normally ₹1.2 lakh' }
        },
        links: [['dev', 'git'], ['git', 'bot'], ['bot', 'aws'], ['aws', 'gpu'], ['gpu', 'bill'], ['aws', 'alert']],
        steps: [
          { t: 'One push',
            say: `Late at night, a developer pushes a quick test tool to a **public** GitHub repository. Inside config.py sit a long-lived AWS access key and its secret, pasted in "just for testing". The key belongs to an admin-level IAM user.`,
            flows: [['dev>git', 'git push', 'ok'], ['dev>git', 'AWS key inside config.py', 'key', 1, { p: 1, b: 46 }]],
            set: { git: { st: 'warn', badge: 'KEY INSIDE' } },
            log: ['22:14:03|GitHub|info|Push to kestrel/kestrel-tools (public): 3 files changed'],
            panel: { type: 'code', title: 'config.py (simplified)', lines: ['# quick test script, will clean up later', 'AWS_REGION = "ap-south-1"', 'AWS_ACCESS_KEY_ID = "{{AKIAIOSFODNN7EXAMPLE}}"', 'AWS_SECRET_ACCESS_KEY = "{{wJalrXUtnFEMI/K7MDENG/bPxRfiCYEXAMPLEKEY}}"'], cap: 'AWS\'s own documentation example values. A real leaked key looks exactly the same.' } },
          { t: 'Found in minutes',
            say: `Bots watch GitHub's stream of new public code around the clock, looking for patterns like "AKIA" followed by 16 characters. Within about 5 minutes one finds the key and tests it with a harmless "who am I?" call. It works, and it belongs to an admin.`,
            why: `Researchers who leaked test keys on purpose have seen them tried within minutes. Deleting the file later doesn't help: the key stays in the history, and the bots already have it.`,
            flows: [['bot>git', 'scan every new commit', 'scan', 3], ['git>bot', 'AWS key found', 'key']],
            set: { bot: { st: 'bad', badge: 'GOT KEY' }, git: { st: 'bad', badge: 'LEAKED' } },
            log: ['22:19:40|CloudTrail|info|GetCallerIdentity by ci-admin from 198.51.100.200 (first use from this address)'] },
          { t: '40 GPU servers in 6 regions',
            say: `The bots start 40 of the most expensive GPU servers in **six regions**, including far-away regions Kestrel has never used, where nobody looks. They also create a spare IAM user and key, in case the first key gets cancelled. The servers mine cryptocurrency for the gang. This is **cryptojacking**: stealing computing power.`,
            pre: { gpu: { show: 1 } },
            flows: [['bot>aws', 'launch 40 GPU servers', 'cmd'], ['aws>gpu', 'running', 'bad', 4]],
            set: { gpu: { show: 1, st: 'bad', badge: 'MINING' }, aws: { st: 'bad', badge: 'HIJACKED' } },
            log: ['22:31:10|CloudTrail|info|RunInstances × 40 (GPU type) in 6 regions, including 4 regions Kestrel never uses', '22:31:30|CloudTrail|info|CreateUser "backup-svc" + CreateAccessKey'] },
          { t: 'The bill',
            say: `Nobody notices for five days, until finance sees a bill of **₹38 lakh** instead of the usual ₹1.2 lakh. AWS often helps first-time victims, but there's no guarantee, and the clean-up (finding every server, user and key the bots created, in every region) takes days.`,
            flows: [['gpu>bill', 'mining 24 × 7', 'data', 4]],
            set: { bill: { st: 'bad', badge: '₹38 LAKH' } },
            log: ['09:00:00|Billing|info|Month-to-date: ₹38,40,000 (forecast: ₹1,20,000)'],
            panel: { type: 'kv', title: 'The bill after 5 days', rows: [['Normal month', '₹1.2 lakh', 'ok'], ['40 GPU servers, 6 regions', '₹36.9 lakh', 'bad'], ['Data transfer', '₹1.5 lakh', 'bad'], ['Total', '₹38.4 lakh, and AWS may not forgive it', 'bad']] } }
        ],
        defs: [
          { id: 'nokeys', name: 'No keys in code: use roles and a secrets manager', node: 'dev', what: 'Code gets short-lived credentials from an IAM role, or reads secrets from a secrets manager while it runs. People sign in with SSO instead of long-lived keys.',
            fx: [{ s: 1, do: 'stop', at: 'dev', say: `config.py only says "use the role". There is no secret in the code at all, so pushing it to GitHub leaks nothing. Nothing to find, nothing to steal.`,
              set: { dev: { st: 'safe', badge: 'NO SECRETS' }, git: { st: 'ok', badge: '' } }, log: ['22:14:03|GitHub|ok|Push to kestrel-tools: no secrets found'] }] },
          { id: 'push', name: 'Secret scanning with push protection', node: 'git', what: 'GitHub checks every push for known secret formats and blocks it before the secret goes public. GitHub now switches this on by default for public repositories.',
            fx: [{ s: 1, do: 'stop', at: 'git', say: `GitHub recognises the AWS key format and **blocks the push** with a clear message: remove the secret first. The developer moves the key out of the code and pushes again, clean.`,
              set: { git: { st: 'safe', badge: 'PUSH BLOCKED' } }, log: ['22:14:03|GitHub|block|Push blocked by push protection: Amazon AWS Access Key ID found in config.py line 3'] }] },
          { id: 'scp', name: 'Guardrails: block unused regions and GPU servers (SCP)', tag: 'Limits the damage', what: 'Company-wide service control policies that deny actions outside the regions you use, and block expensive server types nobody needs.',
            fx: [{ s: 3, do: 'slow', say: `The SCPs deny every launch outside Mumbai and block large GPU types. The bots manage only 4 small servers before giving up. The key is still stolen and must be cancelled, but the damage grows slowly.`,
              set: { gpu: { sub: '4 small (36 denied)', badge: 'MINING (SMALL)' } }, log: ['22:31:10|CloudTrail|ok|RunInstances denied × 36 by service control policy (region or server type not allowed)'] },
              { s: 4, do: 'slow', say: `With only 4 small servers, the extra bill is about ₹60,000. Painful, but not a disaster.`, set: { bill: { st: 'warn', badge: '+₹60,000' } } }] },
          { id: 'budget', name: 'Billing alerts + GuardDuty', what: 'A budget alert when costs jump, plus GuardDuty, which spots crypto-mining traffic and keys used from strange places.',
            fx: [{ s: 3, do: 'detect', at: 'alert', say: `GuardDuty spots the new servers talking to Bitcoin mining pools, and the daily cost alert fires an hour later. The SOC cancels the leaked key, deletes the spare user and shuts down the servers the same night.`,
              log: ['23:02:00|GuardDuty|alert|CryptoCurrency:EC2/BitcoinTool.B!DNS: 40 instances looking up mining pool domains', '23:40:00|Budgets|alert|Daily spend ₹2,10,000 is far above forecast'] },
              { s: 4, do: 'detect', set: { bill: { st: 'warn', badge: '+₹40,000' }, gpu: { st: 'off', badge: 'SHUT DOWN' } }, say: `Because the servers were stopped within about an hour, the extra bill is around ₹40,000 instead of ₹38 lakh.` }] },
          { id: 'delcommit', name: 'Delete the commit afterwards', what: 'Remove the file and rewrite the history, hoping nobody saw it.',
            fx: [{ s: 2, do: 'none', say: `Bots copy new public code within minutes, and the key survives in forks, caches and the git history. Once a key is public, the only fix is to **deactivate it** in IAM straight away, then check CloudTrail for everything it was used for.` }] }
        ],
        end: { win: 'The bots ran 40 GPU servers for 5 days and created a spare admin user. Kestrel got a ₹38 lakh bill and days of clean-up in every region.', det: 'The alerts fired within an hour. The SOC cancelled the key, removed the spare user and shut down the servers. The extra bill was about ₹40,000 instead of ₹38 lakh.' }
      }
    ],
    spot: [
      'GuardDuty findings such as **InstanceCredentialExfiltration** (server keys used outside AWS) and **CryptoCurrency** (mining traffic).',
      'CloudTrail: calls from unknown IP addresses, GetCallerIdentity from new places, RunInstances in regions you never use, new IAM users or keys.',
      'Web logs: requests that ask the server to fetch internal addresses like 169.254.169.254, localhost or 10.x.x.x.',
      'Billing: sudden cost jumps, especially GPU servers. A budget alert is the cheapest detector there is.',
      'Code: secret scanning alerts on GitHub or GitLab.'
    ],
    stop: [
      'Never put long-lived keys in code. Use IAM roles, SSO for people and a secrets manager for everything else.',
      'Require **IMDSv2** on every EC2 server, and allow-list where server-side fetch features may go.',
      'Least privilege: every role gets only the actions and buckets it really needs. IAM Access Analyzer helps review this.',
      'Switch on CloudTrail in all regions, GuardDuty and budget alerts on day one.',
      'Use SCP guardrails to block unused regions and risky actions. If a key leaks: deactivate it first, then investigate.'
    ],
    interview: `Most cloud breaches come from **identity and misconfiguration**, not from breaking the provider. Two classic paths: SSRF in a web app that reaches the instance metadata service at 169.254.169.254 and steals the role's temporary keys, roughly what happened to Capital One in 2019; and long-lived access keys leaked in code, which bots find within minutes. Prevention is IMDSv2, least-privilege roles, no static keys in code, secret scanning and SCP guardrails. For detection I'd use CloudTrail in every region, GuardDuty findings like InstanceCredentialExfiltration, and budget alerts. If a key leaks, I'd deactivate it first and then check CloudTrail for everything it did.`,
    real: [
      ['Capital One, 2019', `An attacker abused a misconfigured web application firewall running on EC2 to reach the metadata service (SSRF), took the role's keys and downloaded data on about **100 million** people in the US and 6 million in Canada. The bank was later fined US$80 million.`],
      ['Uber, 2016', `Attackers found AWS keys in code stored on GitHub and downloaded data on **57 million** riders and drivers. Uber paid the attackers US$100,000 to stay quiet and hid the breach for a year, which later led to a criminal conviction of its former security chief.`],
      ['Toyota, 2022', `Part of a Toyota app's source code sat on public GitHub for almost **five years** with an access key inside, exposing email addresses and customer numbers of about 296,000 customers.`]
    ],
    deeper: { title: 'Roles, IMDSv2 and other clouds', items: [
      'An **IAM role** is a set of permissions that a server (or a person) can borrow. It hands out **temporary** keys that expire within hours: much safer than long-lived keys, but still worth stealing.',
      'IMDSv1 answers any simple GET request from the server. IMDSv2 first needs a PUT request with a special header to get a session token, which is then sent in another header. Most SSRF bugs can only send simple GETs, so IMDSv2 blocks them.',
      'Azure and Google Cloud have the same idea at their own metadata addresses, protected by a required header (`Metadata: true` on Azure, `Metadata-Flavor: Google` on Google Cloud).',
      'The 2025 OWASP Top 10 moved SSRF into **A01 Broken Access Control**; the API Security Top 10 still lists it on its own as API7:2023.'
    ] },
    mitre: [['T1190', 'Exploit Public-Facing Application'], ['T1552.005', 'Cloud Instance Metadata API'], ['T1078.004', 'Cloud Accounts'], ['T1530', 'Data from Cloud Storage'], ['T1552.001', 'Credentials In Files'], ['T1535', 'Unused/Unsupported Cloud Regions'], ['T1496.001', 'Compute Hijacking']],
    owasp: [['A01:2025', 'Broken Access Control (includes SSRF)', 'web'], ['API7:2023', 'Server Side Request Forgery', 'api'], ['CICD-SEC-6', 'Insufficient Credential Hygiene', 'cicd']],
    lessons: ['c-attacks', 'c-aws', 'c-iam', 'c-detect', 'c-ir', 'm19'], tools: ['prowler', 'scoutsuite', 'pacu', 'trivy'],
    glossary: ['ssrf', 'instance-metadata-service-imds', 'iam', 'least-privilege', 'cloud-audit-logs', 'shared-responsibility-model', 'scp-service-control-policy']
  });

  /* ---------- 9. Mobile ---------- */
  A.attacks.push({
    id: 'mobile', short: 'Mobile banking scam', glyph: 'phone', color: 'teal',
    title: 'Mobile attacks: one fake app empties a bank account',
    where: ['mobile', 'people'],
    summary: 'A WhatsApp message about a traffic fine installs a fake app that reads OTPs. Watch it steal money, then spread to every contact.',
    intro: `Your phone is your bank, your ID and your post box: OTPs, UPI, WhatsApp and email, all in one pocket. A lot of security in India rests on **"we'll send you an OTP"**. So instead of hacking the bank, scammers get a fake app onto your phone that can read your SMS messages. This kind of scam has hit many people across India in recent years.`,
    abbr: ['APK', 'RTO', 'OTP', 'SMS', 'UPI', 'PIN', 'CVV', 'KYC', 'OS', 'MFA', 'URL'],
    variants: [{
      id: 'apk', name: 'Fake e-challan app', tagline: 'side-loaded APK steals OTPs',
      blurb: `A fake "traffic fine" app arrives on WhatsApp. Once installed, it asks for SMS access and steals the OTPs that protect the bank account.`,
      nodes: {
        att: { x: 90, y: 270, g: 'attacker', label: 'Scam gang', st: 'att' },
        wa: { x: 330, y: 110, g: 'chat', label: 'WhatsApp message' },
        app: { x: 330, y: 430, g: 'app', label: 'Fake "RTO" app', hide: 1 },
        phone: { x: 580, y: 270, g: 'phone', label: 'Anand\'s phone', sub: 'Android' },
        helpline: { x: 580, y: 460, g: 'shield', label: '1930 helpline', def: 'report' },
        bank: { x: 840, y: 110, g: 'bank', label: 'Anand\'s bank' },
        contacts: { x: 840, y: 430, g: 'users', label: '300 contacts' }
      },
      links: [['att', 'wa'], ['wa', 'phone'], ['phone', 'app'], ['app', 'att', 'd'], ['phone', 'bank'], ['phone', 'contacts'], ['phone', 'helpline']],
      steps: [
        { t: 'A message about a traffic fine',
          say: `Anand gets a WhatsApp message from an unknown number: their car has a pending traffic fine (an "e-challan"), to be paid today with the attached app, **RTO_Challan.apk**. It even mentions a real-looking number plate. Fines make a great lure: everyone fears court, and almost everyone has a vehicle.`,
          why: `An APK is an Android app package. Apps from Google Play are checked by Google; an APK sent on WhatsApp skips those checks completely.`,
          flows: [['att>wa', 'sent to thousands of numbers', 'mail', 3], ['wa>phone', '"pending challan"', 'mail']],
          set: { phone: { st: 'warn', badge: 'NEW MESSAGE' } },
          panel: { type: 'phone', title: 'The message', app: 'WhatsApp', who: '+91 9XXXX XXX21 · not in contacts', msgs: [['them', 'Dear vehicle owner, your vehicle KL-07-XX-1234 has a pending traffic challan of ₹1,000. Pay within 24 hours to avoid court action. Download the official app to view and pay:'], ['file', 'RTO_Challan.apk · 6.2 MB']], cap: 'Real traffic fines are paid on the official e-challan website or through apps in the official app store. Government departments don\'t send APK files on WhatsApp.' } },
        { t: 'Installing from "unknown sources"',
          say: `Android blocks apps from outside the Play Store by default and shows a warning. But the message already told Anand what to do: "tap Settings, allow it, it's the official government app". Anand allows WhatsApp to install unknown apps, and the fake app goes in, with a government-style logo.`,
          pre: { app: { show: 1 } },
          flows: [['phone>app', 'install the APK', 'bad']],
          set: { app: { show: 1, st: 'bad', badge: 'INSTALLED' }, phone: { badge: 'FAKE APP' } },
          panel: { type: 'phone', title: 'Android\'s warning', app: 'Android', who: 'Install unknown apps', msgs: [['file', 'RTO_Challan.apk']], dialog: { title: 'Install unknown apps?', text: 'For your security, your phone is not allowed to install unknown apps from this source. You can change this in Settings.', buttons: ['Cancel', 'Settings'], pick: 1 }, cap: 'Android warns clearly. The scam message tells people to ignore the warning.' } },
        { t: 'Asking for SMS and screen powers',
          say: `The app asks for powers that no fine-paying app needs: **read and send SMS**, show screens on top of other apps, and **Accessibility**, which lets it see everything on the screen and tap buttons by itself. Each request comes with a friendly excuse. Anand taps Allow, Allow, Allow.`,
          why: `Accessibility exists to help people with disabilities use their phones. Banking malware abuses it because it gives an app eyes and fingers on every other app.`,
          flows: [['app>phone', 'allow SMS + Accessibility?', 'cmd']],
          set: { phone: { st: 'bad', badge: 'SMS ACCESS' } },
          panel: { type: 'phone', title: 'The permission screens', app: 'RTO Challan', who: 'setting up', perms: ['{{Read and send SMS messages}} ("to verify your vehicle")', 'Display over other apps', '{{Accessibility: see the screen and tap for you}} ("for easy payment")'], dialog: { title: 'Allow RTO Challan to send and view SMS messages?', text: 'Needed to verify your vehicle number.', buttons: ['Don\'t allow', 'Allow'], pick: 1 } } },
        { t: 'A fake payment page',
          say: `The app shows a convincing "Pay your challan" page. Anand types the card number, expiry date and CVV, and the app sends them straight to the gang. The fine was never real.`,
          flows: [['app>phone', 'fake payment form', 'cmd'], ['phone>app', 'card number + CVV', 'key'], ['app>att', 'card details', 'key']],
          set: { phone: { badge: 'CARD TYPED' } },
          panel: { type: 'browser', title: 'Inside the fake app', lock: false, url: '{{in-app page, not a government website}}', head: 'Pay e-challan ₹1,000', fields: [['Vehicle', 'KL-07-XX-1234'], ['Card number', '[[4111 •••• •••• 1111]]'], ['Expiry / CVV', '[[••/•• · •••]]']], button: 'Pay ₹1,000', note: 'The official e-challan service is on the government\'s Parivahan website. This page lives inside a fake app.' } },
        { t: 'OTPs read, money gone',
          say: `Now the gang uses the card for big online purchases. Each one sends an **OTP by SMS** to Anand's phone, and the fake app forwards it silently and hides the message. Three payments of ₹60,000 go through in minutes. To the bank, everything looks correct: right card, right OTP.`,
          why: `An OTP proves you **have** the phone. Once malware is on the phone, it has the OTP too. That's why SMS OTPs are a weak second factor.`,
          flows: [['att>bank', 'card payments', 'key'], ['bank>phone', 'OTP by SMS', 'ok'], ['app>att', 'OTP forwarded silently', 'key'], ['bank>att', '₹60,000 × 3', 'data', 3]],
          set: { bank: { st: 'bad', badge: '₹1.8 LAKH GONE' }, phone: { badge: 'OTPs STOLEN' } },
          log: ['21:14:02|Bank|info|OTP sent to +91 9XXXX XXX21 for a ₹60,000 online purchase', '21:14:40|Bank|info|₹60,000 purchase approved (OTP correct)', '21:16:05|Bank|info|2 more purchases of ₹60,000 approved within 3 minutes'] },
        { t: 'Spreading to every contact',
          say: `Finally the app uses WhatsApp on Anand's phone to send the same message and APK to all 300 contacts. This time it comes from a **friend**, so people trust it more. That's how these scams spread like a virus. FluBot, an Android banking trojan, spread across Europe in 2021 in a similar way, through SMS.`,
          flows: [['phone>contacts', 'same message, from a friend', 'mail', 6]],
          set: { contacts: { st: 'warn', badge: '300 MESSAGES' }, phone: { badge: 'SPREADING' } },
          log: ['21:20:00|WhatsApp|info|Anand\'s account sent the same APK to 300 contacts in 4 minutes'] }
      ],
      defs: [
        { id: 'storeonly', name: 'Install apps only from the Play Store', node: 'phone', what: 'Keep "Install unknown apps" switched off for every app. Real government apps (mParivahan, DigiLocker) are in the official stores.',
          fx: [{ s: 2, do: 'stop', at: 'phone', say: `Anand knows the rule: no APKs from messages, ever. A quick check on the official Parivahan e-challan website shows there is no pending fine. The message gets reported and deleted.`,
            log: ['21:05:12|Phone|block|App install not allowed (unknown sources off)'] }] },
        { id: 'protect', name: 'Google Play Protect', node: 'app', what: 'Android\'s built-in scanner checks apps, including ones from outside the Play Store, and warns about or blocks known harmful ones.',
          fx: [{ s: 2, do: 'stop', at: 'app', say: `Play Protect recognises this known banking malware and blocks the install with a "Harmful app blocked" warning. In India, Google has also added extra fraud protection that blocks many side-loaded apps asking for risky powers such as reading SMS. A strong safety net, though brand-new malware can slip past for a while.`,
            log: ['21:05:14|Play Protect|block|Harmful app blocked: RTO_Challan (banking trojan)'] }] },
        { id: 'deny', name: 'Say no to SMS and Accessibility requests', node: 'phone', what: 'A fine-paying or shopping app never needs to read SMS or control the screen. Android 13 and later add "restricted settings" for side-loaded apps.',
          fx: [{ s: 3, do: 'stop', at: 'phone', say: `Anand taps **Don't allow**. Without SMS access the app can't see OTPs, and without Accessibility it can't watch or tap. Android 13 and later also make side-loaded apps pass an extra "restricted setting" warning before Accessibility can be switched on. Anand gets suspicious and uninstalls the app.`,
            log: ['21:06:30|Phone|block|Permission denied: RTO Challan → SMS, Accessibility'] }] },
        { id: 'bankalert', name: 'Bank alerts + low card limits', node: 'bank', tag: 'Limits the damage', what: 'Low daily online limits, online and international use switched off when not needed, and instant alerts for every payment.',
          fx: [{ s: 5, do: 'slow', say: `The card's online limit is ₹20,000 a day, so only one smaller payment goes through, and the bank app's alert (a notification the fake app doesn't hide) makes Anand block the card at once.`,
            set: { bank: { st: 'warn', badge: '₹20,000 LOST' } } }] },
        { id: 'report', name: 'Report fast: 1930 and cybercrime.gov.in', tag: 'Helps you recover', what: 'India\'s cyber fraud helpline 1930 and the National Cyber Crime Reporting Portal can ask banks to freeze money that is still moving.',
          fx: [{ s: 5, do: 'slow', say: `Anand calls **1930** within the first hour (the "golden hour"). The report reaches the banks involved, and part of the money is frozen in the receiving accounts before it can be withdrawn. Every hour counts.`,
            set: { helpline: { st: 'safe', badge: 'MONEY FROZEN' } }, log: ['21:40:00|1930 helpline|ok|Complaint registered: 3 transactions flagged to the receiving banks for freezing'] }] },
        { id: 'sender', name: 'Check that the sender looks official', what: 'Only trust the message if it seems to come from an official sender.',
          fx: [{ s: 1, do: 'none', say: `Scammers use profile pictures with government logos, names like "RTO Helpdesk", and even hacked accounts of real people. The next wave comes from Anand's own number. The rule isn't "check the sender", it's **never install apps from messages**, whoever sends them.` }] }
      ],
      end: { win: 'The gang got the card details and every OTP, made payments in Anand\'s name and spread the scam to 300 more people from Anand\'s account.' }
    }],
    spot: [
      'Messages that push an **APK file** or a link to download an app, especially "official" ones (RTO fine, electricity bill, bank KYC, tax refund, wedding invitation).',
      'An app asking for SMS, Accessibility or "display over other apps" without a clear need.',
      'OTP messages you didn\'t ask for, or expected OTPs that never arrive (malware may be hiding them).',
      'Bank side: several big payments within minutes with correct OTPs, from a new device or place.',
      'Friends telling you they got strange messages from your number.'
    ],
    stop: [
      'Install apps only from Google Play or the App Store, and keep "Install unknown apps" switched off.',
      'Never give SMS or Accessibility access to an app that doesn\'t clearly need it. Keep Play Protect on.',
      'Check fines and bills only on official websites you type in yourself (the government\'s Parivahan website for e-challans).',
      'Banks: prefer approval inside the bank\'s own app over SMS OTPs, set low default limits and watch for bursts of payments.',
      'If it happens: switch on flight mode, block cards and UPI from another phone, call **1930** and report on cybercrime.gov.in.'
    ],
    interview: `This is a mobile banking trojan delivered by WhatsApp or SMS phishing (smishing): a side-loaded APK with a government lure. Its key trick is **permission abuse**: SMS access to steal OTPs, and Accessibility to read the screen and act for the user. Defences are layered: users install only from official stores, Play Protect and Android's restricted settings, minimal permissions, and on the bank side transaction monitoring and in-app approval instead of SMS OTPs. If a user is hit, I'd advise flight mode, blocking cards and UPI, reporting quickly on 1930 or cybercrime.gov.in, and then a factory reset of the phone.`,
    real: [
      ['Fake e-challan, bill and KYC apps, India', `Gangs have sent fake traffic-fine, electricity-bill, bank KYC and even wedding-invitation APKs on WhatsApp. Police in many states have issued warnings, and the government's cyber awareness channels tell people never to install APKs from messages.`],
      ['FluBot, 2020 to 2022', `An Android banking trojan that spread through SMS messages about missed parcel deliveries, then used each infected phone to text its contacts. Europol announced in June 2022 that police had taken its network down.`]
    ],
    deeper: { title: 'Why SMS OTPs are weak, and what is replacing them', items: [
      'An SMS OTP can be stolen by malware on the phone, by a **SIM swap** (a criminal gets a new SIM for your number), or simply by tricking you into reading it out on a call.',
      'Stronger options: approval inside the bank\'s own app (tied to your device), passkeys, and device binding like UPI apps use, where the app is tied to your SIM and phone.',
      'Android 13 and later: side-loaded apps can\'t get Accessibility or notification access until you get past an extra warning screen.',
      'Fraud teams look for **mule accounts**: bank accounts that receive many victims\' money and pass it on quickly.'
    ] },
    mitre: [['T1660', 'Phishing (mobile)'], ['T1453', 'Abuse Accessibility Features'], ['T1417.002', 'GUI Input Capture'], ['T1636.004', 'SMS Messages'], ['T1582', 'SMS Control'], ['T1636.003', 'Contact List']],
    lessons: ['m17', 'm09', 'soc-phish'], tools: ['virustotal'],
    glossary: ['phishing', 'social-engineering', 'mfa', 'malware', 'infostealer']
  });

  /* ---------- 10. Man-in-the-middle ---------- */
  A.attacks.push({
    id: 'mitm', short: 'Man-in-the-middle', glyph: 'wifi', color: 'lime',
    title: 'Man-in-the-middle: secretly sitting between you and the internet',
    where: ['network', 'pc', 'mobile'],
    summary: 'The attacker quietly gets between you and the network and reads everything that isn\'t encrypted. Watch ARP spoofing in an office and a fake Wi-Fi hotspot at an airport.',
    intro: `Imagine passing notes in class through a friend who reads each note, copies it, maybe changes it, then passes it on. Neither you nor the receiver notices. That friend is a **man in the middle** (MITM). On networks, attackers get in the middle by lying about addresses or by running a fake Wi-Fi hotspot. Encryption (HTTPS, VPN) turns your notes into a code the friend can't read.`,
    abbr: ['MITM', 'LAN', 'MAC', 'ARP', 'DAI', 'DHCP', 'IP', 'HTTP', 'HTTPS', 'HSTS', 'TLS', 'SSL', 'VPN', 'SSID', 'WPA2', 'WPA3', 'PMF', 'IDS', 'SOC'],
    variants: [
      {
        id: 'arp', name: 'ARP spoofing in the office', tagline: 'lie about addresses',
        blurb: `A laptop plugged into a spare network socket tells everyone "I am the router". All traffic then flows through it.`,
        nodes: {
          user: { x: 110, y: 130, g: 'pc', label: 'Meena\'s PC', sub: '192.168.10.23' },
          att: { x: 110, y: 420, g: 'laptop', label: 'Attacker\'s laptop', sub: 'in a spare socket', st: 'att' },
          sw: { x: 380, y: 270, g: 'switch', label: 'Office switch' },
          gw: { x: 640, y: 270, g: 'router', label: 'Router (gateway)', sub: '192.168.10.1' },
          ids: { x: 640, y: 460, g: 'siem', label: 'IDS alerts', def: 'ids' },
          web: { x: 870, y: 270, g: 'globe', label: 'Intranet + internet' }
        },
        zones: [{ x: 30, y: 40, w: 720, h: 490, label: 'Kestrel office network (LAN)' }],
        links: [['user', 'sw'], ['att', 'sw'], ['sw', 'gw'], ['gw', 'web'], ['gw', 'ids']],
        steps: [
          { t: 'How a PC finds the router (ARP)',
            say: `Inside a local network (LAN), devices deliver data using **MAC addresses**, the hardware ID of each network card. To reach the router, Meena's PC shouts "who has 192.168.10.1?" and the router answers "me, my MAC is aa:aa:aa:11:22:33". The PC writes that in its **ARP table**, a little address book. This is ARP, the Address Resolution Protocol.`,
            why: `ARP was designed in 1982 for friendly networks. It has no way to check that an answer is true, and devices even accept answers they never asked for.`,
            flows: [['user>sw>gw', 'who has 192.168.10.1?', 'ok'], ['gw>sw>user', 'me: aa:aa:aa:11:22:33', 'ok'], ['user>sw>gw>web', 'normal traffic', 'ok']],
            panel: { type: 'kv', title: 'Meena\'s ARP table (address book)', rows: [['192.168.10.1 (router)', 'aa:aa:aa:11:22:33', 'ok'], ['192.168.10.40 (printer)', 'cc:cc:cc:77:88:99']] } },
          { t: 'The lie (ARP spoofing)',
            say: `The attacker's laptop, plugged into a spare network socket, sends fake ARP answers every second. To Meena's PC it says "the router is at **my** MAC address", and to the router it says "Meena is at **my** MAC address". Both believe it and update their address books. This is **ARP spoofing** (or ARP poisoning).`,
            flows: [['att>sw>user', 'router = bb:bb:bb:44:55:66', 'bad', 3], ['att>sw>gw', 'Meena = bb:bb:bb:44:55:66', 'bad', 3, { p: 1 }]],
            set: { user: { st: 'warn', badge: 'POISONED' }, att: { st: 'bad' } },
            panel: { type: 'kv', title: 'Meena\'s ARP table, now', rows: [['192.168.10.1 (router)', '{{bb:bb:bb:44:55:66}} (really the attacker)', 'bad'], ['192.168.10.40 (printer)', 'cc:cc:cc:77:88:99']] } },
          { t: 'Everything flows through the attacker',
            say: `Now Meena's traffic goes to the attacker first, who passes it on to the real router so nothing looks broken. The internet works and pages load, just a few milliseconds slower. The attacker can now read, record or even change everything that isn't encrypted.`,
            flows: [['user>sw>att', 'all of Meena\'s traffic', 'data', 3], ['att>sw>gw>web', 'passed on', 'data', 2]],
            set: { att: { badge: 'IN THE MIDDLE' }, user: { sub: 'internet still works' } } },
          { t: 'A password in plain text',
            say: `Meena logs in to the old staff portal, which still uses plain **HTTP** instead of HTTPS. The username and password cross the attacker's laptop as readable text, and tools like Wireshark show them in seconds. The attacker now has a valid company login.`,
            flows: [['user>sw>att', 'http://intranet login', 'key'], ['att>sw>gw>web', 'passed on', 'data']],
            set: { att: { badge: 'PASSWORD READ' }, user: { st: 'bad', badge: 'PASSWORD STOLEN' } },
            panel: { type: 'http', title: 'What the attacker reads (plain HTTP)', req: ['POST http://intranet.kestrel.example/login', 'user=[[meena]]&password={{Kestrel@2025}}'], res: ['200 OK', '((Welcome, Meena))'], cap: 'Over plain HTTP, the password travels as readable text. Over HTTPS the attacker would see only scrambled bytes.' } }
        ],
        defs: [
          { id: 'dai', name: 'Dynamic ARP Inspection on the switch', node: 'sw', what: 'The switch knows which MAC and IP address belong to each port (learned from DHCP) and drops ARP answers that don\'t match.',
            fx: [{ s: 2, do: 'stop', at: 'sw', say: `The switch checks each ARP answer against its list of real address pairs. The attacker's laptop claims to be the router, but the router isn't on that port, so the switch drops the fake answers and shuts the port.`,
              log: ['10:12:03|Switch|block|DAI: invalid ARP on port 17 (claims 192.168.10.1), dropped. Port shut down.'] }] },
          { id: 'ids', name: 'IDS alerts for ARP changes', what: 'A network IDS, or a small tool called arpwatch, notices when the MAC address for an important IP address suddenly changes.',
            fx: [{ s: 2, do: 'detect', at: 'ids', say: `The router's IP address suddenly points to a different MAC address, which almost never happens on a real network. The SOC gets a "possible ARP spoofing" alert that names the switch port.`,
              log: ['10:12:04|arpwatch|alert|flip flop: 192.168.10.1 changed from aa:aa:aa:11:22:33 to bb:bb:bb:44:55:66'] }] },
          { id: 'https', name: 'HTTPS everywhere + HSTS', node: 'user', what: 'Every site, including internal ones, uses HTTPS. HSTS tells browsers never to use plain HTTP for that site.',
            fx: [{ s: 4, do: 'stop', at: 'att', say: `The login goes over **HTTPS**, so the attacker in the middle sees only scrambled bytes. If they swap in a fake certificate, the browser shows a full-page warning, and with HSTS there isn't even a "continue anyway" button.`,
              set: { att: { badge: 'ONLY GIBBERISH' }, user: { st: 'safe', badge: 'ENCRYPTED' } }, log: ['10:20:11|Proxy|ok|intranet.kestrel.example: TLS 1.3, HSTS on'] }] },
          { id: 'vpn', name: 'Always-on company VPN', node: 'user', what: 'All traffic from the PC goes through an encrypted tunnel to the company\'s VPN server, even inside the office.',
            fx: [{ s: 4, do: 'stop', at: 'att', say: `All of Meena's traffic is wrapped in the VPN's encrypted tunnel before it leaves the PC. The attacker is still in the middle, but holds a sealed envelope they can't open.`,
              set: { att: { badge: 'SEALED TUNNEL' }, user: { st: 'safe', badge: 'VPN ON' } } }] },
          { id: 'wifipw', name: 'A strong Wi-Fi password', what: 'Use a long WPA2 or WPA3 password for the office Wi-Fi.',
            fx: [{ s: 2, do: 'none', say: `The attacker is plugged into a network socket inside the office. ARP spoofing works from **inside** the network, so the Wi-Fi password doesn't matter here. Port security and 802.1X (devices must sign in to the network before they can use it) help keep strangers out.` }] }
        ],
        end: { win: 'The attacker read Meena\'s password and every other unencrypted login on that part of the network, and nothing ever looked broken.', det: 'The SOC traced the alert to switch port 17, found an unknown laptop under a desk and unplugged it. Passwords sent over HTTP that morning were reset.' }
      },
      {
        id: 'twin', name: 'Evil twin Wi-Fi', tagline: 'a fake hotspot with a real name',
        blurb: `At an airport, a fake hotspot copies the name of the real free Wi-Fi, kicks phones off the real one and shows a fake sign-in page.`,
        nodes: {
          user: { x: 110, y: 270, g: 'phone', label: 'Your phone', sub: 'at the airport' },
          real: { x: 380, y: 110, g: 'wifi', label: 'Real airport Wi-Fi', sub: 'Airport_Free_WiFi' },
          twin: { x: 380, y: 430, g: 'wifi', label: 'Evil twin hotspot', sub: 'Airport_Free_WiFi', hide: 1 },
          att: { x: 640, y: 430, g: 'laptop', label: 'Attacker\'s laptop', sub: 'in a backpack', st: 'att' },
          net: { x: 870, y: 270, g: 'globe', label: 'Internet' }
        },
        links: [['user', 'real'], ['real', 'net'], ['user', 'twin', 'd'], ['twin', 'att'], ['att', 'net']],
        steps: [
          { t: 'Same name, stronger signal',
            say: `At an airport gate, the attacker opens a laptop with a small Wi-Fi adapter and creates a hotspot with exactly the same name (SSID) as the real free Wi-Fi: **Airport_Free_WiFi**. Phones can't tell two networks apart by name, and the attacker sits 3 metres away, so theirs has the strongest signal. This is an **evil twin**.`,
            pre: { twin: { show: 1 } },
            flows: [['att>twin', 'broadcast "Airport_Free_WiFi"', 'cmd']],
            set: { twin: { show: 1, st: 'bad', badge: 'SAME NAME' } },
            panel: { type: 'kv', title: 'Wi-Fi networks your phone sees', rows: [['Airport_Free_WiFi', 'Open · strong signal (the attacker, 3 m away)', 'bad'], ['Airport_Free_WiFi', 'Open · weak signal (the real one)'], ['Cafe_Guest', 'Password needed']] } },
          { t: 'Kicked off, joined the twin',
            say: `The attacker also sends fake "disconnect" signals (deauthentication) that knock phones off the real network. Your phone automatically reconnects to the network it remembers by name, and picks the strongest one: the twin. All your traffic now goes through the attacker's laptop.`,
            why: `Older Wi-Fi didn't protect these management signals, so anyone could fake a "disconnect". Newer Wi-Fi security (WPA3, and protected management frames) signs them.`,
            flows: [['att>user', 'fake "disconnect"', 'bad', 3, { b: -60 }], ['user>twin', 'auto-join "Airport_Free_WiFi"', 'data']],
            set: { user: { st: 'warn', badge: 'ON THE TWIN' }, real: { st: 'idle' } } },
          { t: 'A fake sign-in page',
            say: `A "sign in to use Wi-Fi" page pops up, as on real hotspots (a captive portal). This one asks you to "log in with your email account". Many people type their work email and password without thinking. It goes straight to the attacker.`,
            flows: [['twin>user', '"Sign in to use free Wi-Fi"', 'cmd'], ['user>twin>att', 'email + password', 'key']],
            set: { user: { st: 'bad', badge: 'PASSWORD TYPED' }, att: { badge: 'GOT LOGIN' } },
            panel: { type: 'browser', title: 'The fake Wi-Fi sign-in page', lock: false, url: 'http://{{airport-wifi-login.example}}/signin', head: 'Free Airport Wi-Fi · Sign in with your email', fields: [['Email', '[[you@company.example]]'], ['Password', '[[••••••••]]']], button: 'Connect', note: 'Hotspots never need your email password. This page is fake and sends what you type to the attacker.' } },
          { t: 'Watching your traffic',
            say: `The attacker now sees which sites you visit and can read anything that isn't encrypted. Most apps and websites use HTTPS, which they can't read. But they already have your email password from the fake page, and they can try more tricks, like fake "update your app" pages or certificate warnings that ask you to click "continue anyway".`,
            flows: [['user>twin>att>net', 'all your traffic', 'data', 3], ['net>att>twin>user', 'replies', 'data', 2]],
            set: { att: { badge: 'WATCHING' } },
            panel: { type: 'list', title: 'What the attacker can and can\'t see', items: [['✗', 'Every site you visit (from the names your phone looks up), and anything sent over plain **HTTP**.'], ['✗', 'Your email password, typed into the fake sign-in page.'], ['✓', 'The contents of **HTTPS** pages: banking, email apps and most websites are encrypted.'], ['!', 'Certificate warnings: click "continue anyway" and the attacker can read that site too.']] } }
        ],
        defs: [
          { id: 'pmf', name: 'Protected Wi-Fi (WPA3 / Enhanced Open)', node: 'user', what: 'Modern Wi-Fi security: WPA3 for password networks and "Enhanced Open" for free hotspots. Both encrypt each connection and protect the "disconnect" messages.',
            fx: [{ s: 2, do: 'stop', at: 'user', say: `The airport and your phone use modern Wi-Fi security with protected management frames, so the attacker's fake "disconnect" messages are simply ignored. Your phone stays on the real hotspot.` }] },
          { id: 'noauto', name: 'Turn off auto-join for public Wi-Fi', node: 'user', what: 'Tell your phone to forget public networks after use and never to join open Wi-Fi by itself.',
            fx: [{ s: 2, do: 'stop', at: 'user', say: `Your phone doesn't rejoin "Airport_Free_WiFi" by itself, so when it's knocked off, it falls back to mobile data (4G/5G), where the attacker can't sit in the middle so easily.` }] },
          { id: 'noportal', name: 'Never type passwords into Wi-Fi sign-in pages', node: 'user', what: 'A real hotspot may ask you to accept terms, or for a room number or an OTP to your phone, but never for your email or bank password.',
            fx: [{ s: 3, do: 'stop', at: 'user', say: `You notice the page wants your email password, which no hotspot needs, and close it. The attacker gets nothing to steal and sees only encrypted HTTPS traffic until you leave.` }] },
          { id: 'vpn', name: 'VPN on public Wi-Fi', node: 'user', what: 'A VPN app wraps all your traffic in an encrypted tunnel to a trusted server before it touches the hotspot.',
            fx: [{ s: 4, do: 'stop', at: 'att', say: `Your traffic is sealed inside the VPN tunnel, so the attacker can't even see which sites you visit. But notice: the VPN didn't save the password typed into the fake page in step 3. A VPN protects your traffic, not your judgement.`,
              set: { att: { badge: 'SEALED TUNNEL' } } }] },
          { id: 'wids', name: 'Wireless IDS at the airport', what: 'Sensors that compare every Wi-Fi network in the air with the list of real access points, and look for floods of "disconnect" messages.',
            fx: [{ s: 1, do: 'detect', say: `The airport's wireless sensors spot a second network using its name from an unknown device near gate 14, and alert the security team.`,
              log: ['10:31:02|Wireless IDS|alert|Rogue access point: "Airport_Free_WiFi" from unknown device near gate 14'] },
              { s: 2, do: 'detect', say: `A burst of fake "disconnect" messages confirms it: someone is pushing people onto the fake hotspot.`,
                log: ['10:33:40|Wireless IDS|alert|Deauthentication flood on Airport_Free_WiFi, channel 6'] }] },
          { id: 'padlock', name: 'Check for the padlock', what: 'Only type passwords on pages that show a padlock (HTTPS).',
            fx: [{ s: 3, do: 'none', say: `This fake page has no padlock, but many fake pages do: anyone can get a free HTTPS certificate for a lookalike address. The padlock means "encrypted", not "honest". Check the address, and never give your email password to a Wi-Fi page.` }] }
        ],
        end: { win: 'The attacker got your work email password from the fake page, plus a list of every site you visited.', det: 'Airport security found the backpack within 20 minutes, but anyone who had already typed a password into the fake page still had to change it.' }
      }
    ],
    spot: [
      'ARP: one MAC address claiming many IP addresses, or the router\'s MAC address suddenly changing (arpwatch "flip flop", IDS alerts).',
      'Switch logs: Dynamic ARP Inspection drops and ports being shut down.',
      'Wireless IDS: a second access point broadcasting your network\'s name from an unknown device, and floods of "disconnect" (deauthentication) messages.',
      'Browsers: certificate warnings on sites that normally work. Users should report them, not click through.',
      'Sign-ins to company accounts from new places soon after staff used public Wi-Fi.'
    ],
    stop: [
      'Encrypt everything: HTTPS on every site (internal ones too), HSTS and modern TLS.',
      'On the LAN: Dynamic ARP Inspection with DHCP snooping, plus port security or 802.1X so strangers can\'t just plug in.',
      'On Wi-Fi: WPA3 (or WPA2 with a long password), protected management frames and a wireless IDS for fake hotspots.',
      'For staff: a VPN on public Wi-Fi, auto-join off, and never a password typed into a Wi-Fi sign-in page.',
      'MFA, ideally passkeys, so a password stolen in the middle isn\'t enough on its own.'
    ],
    interview: `A man-in-the-middle attack puts the attacker between two parties so they can read or change the traffic. On a LAN the classic method is **ARP spoofing**: forged ARP replies make the victim and the gateway send their traffic through the attacker. On Wi-Fi it's an **evil twin**: a fake access point with the same SSID, often combined with deauthentication and a fake captive portal. The main defence is encryption: HTTPS with HSTS, and a VPN on untrusted networks. On the network side: Dynamic ARP Inspection with DHCP snooping, 802.1X, WPA3 with protected management frames and wireless IDS. In the SOC I'd look for ARP flip-flop alerts, rogue access point alerts and certificate warnings reported by users.`,
    real: [
      ['Fake in-flight and airport Wi-Fi, Australia, 2024', `Australian Federal Police charged a man accused of setting up fake Wi-Fi hotspots on domestic flights and at airports, with sign-in pages that collected people's email and social media logins.`],
      ['DarkHotel, 2007 to 2014', `A spying group targeted business travellers on luxury hotel Wi-Fi, pushing fake software updates to their laptops right after they signed in. Kaspersky made it public in 2014.`],
      ['Lenovo Superfish, 2015', `Some Lenovo laptops shipped with adware that installed its own root certificate so it could intercept HTTPS traffic: a man in the middle built into the laptop. It was removed after a public outcry.`]
    ],
    deeper: { title: 'HTTPS, certificates and "continue anyway"', items: [
      'HTTPS uses **TLS** to encrypt traffic and a **certificate** to prove the site\'s identity. A man in the middle can\'t make a valid certificate for your bank, so the browser warns you.',
      'That warning is the whole defence. Clicking "continue anyway" hands the attacker the conversation. HSTS removes the button for sites that use it.',
      'Companies sometimes run their own "TLS inspection" proxy: a deliberate, authorised man in the middle for security scanning, using a company certificate installed on work laptops.',
      'Attackers sometimes try **SSL stripping**: keeping you on plain HTTP by rewriting links. HSTS, and browsers that try HTTPS first, defeat it.'
    ] },
    mitre: [['T1557.002', 'ARP Cache Poisoning'], ['T1557.004', 'Evil Twin'], ['T1040', 'Network Sniffing'], ['T1056.003', 'Web Portal Capture']],
    owasp: [['A04:2025', 'Cryptographic Failures', 'web'], ['M5:2024', 'Insecure Communication', 'mobile']],
    lessons: ['m08', 'm16', 'm11', 'net-switch'], tools: ['wireshark', 'zeek', 'aircrack', 'tcpdump'],
    glossary: ['man-in-the-middle-mitm', 'arp', 'mac-address', 'evil-twin', 'vpn', 'wpa2-wpa3', 'sniffing', 'tls-ssl', 'http-https']
  });

  /* ---------- 11. Password attacks ---------- */
  A.attacks.push({
    id: 'password', short: 'Password attacks', glyph: 'key', color: 'slate',
    title: 'Password attacks: guessing, spraying and stuffing',
    where: ['web', 'cloud', 'people'],
    summary: 'Three ways into accounts without hacking anything: guess one account\'s password, try one password on every account, or reuse passwords leaked from other sites.',
    intro: `A password is a lock on a door that faces the whole internet. Attackers don't need to pick it if they can **guess** it (brute force), try the most common key on every door in the street (**password spraying**), or use keys stolen from another building, because people reuse the same key everywhere (**credential stuffing**). All three look like "someone logging in", which is what makes them sneaky.`,
    abbr: ['MFA', 'SSO', 'CAPTCHA', 'IP', 'SOC', 'SIEM', 'IT', 'NIST', 'GPU', 'API'],
    variants: [
      {
        id: 'brute', name: 'Brute force', tagline: 'many guesses, one account',
        blurb: `One account, thousands of guesses, and a login page with no limit on attempts.`,
        nodes: {
          att: { x: 90, y: 270, g: 'attacker', label: 'Attacker', st: 'att' },
          login: { x: 330, y: 270, g: 'lock', label: 'Login page', sub: 'portal.kestrel.example' },
          acct: { x: 590, y: 130, g: 'user', label: 'Ravi\'s account', sub: 'sales manager' },
          soc: { x: 590, y: 430, g: 'siem', label: 'SOC alerts', def: 'mon' },
          apps: { x: 850, y: 130, g: 'cloud', label: 'Email, files, CRM' }
        },
        links: [['att', 'login'], ['login', 'acct'], ['acct', 'apps'], ['login', 'soc']],
        steps: [
          { t: 'Picking a target',
            say: `The attacker picks one person: Ravi, a sales manager whose name and email format (ravi.k@kestrel-logistics.example) are easy to find online. The login page even helps: it replies "wrong password for ravi.k", which confirms the account exists.`,
            why: `Good login pages give the same message in both cases: "username or password is incorrect".`,
            flows: [['att>login', 'is "ravi.k" real?', 'scan']],
            set: { acct: { st: 'warn', badge: 'TARGET' } },
            panel: { type: 'http', title: 'The login page gives a hint', req: ['POST /login', 'user=[[ravi.k]]&password=[[test]]'], res: ['401 Unauthorized', '(("Wrong password for ravi.k"))'], cap: 'Different messages for "no such user" and "wrong password" tell the attacker which usernames are real.' } },
          { t: '4,000 guesses',
            say: `Now a tool tries password after password from a list of the most common ones, tuned for India and for the company ("Kestrel@123", names, birth years, cricket, seasons). The login page has **no limit** on attempts, so the tool makes 100 guesses a minute for 40 minutes.`,
            why: `Most people build passwords the same way: a word, a capital letter, a number and a symbol at the end. Guess lists are built on exactly those habits, from billions of leaked passwords.`,
            flows: [['att>login>acct', 'guess after guess', 'key', 12]],
            set: { login: { st: 'warn', badge: '4,000 TRIES' } },
            log: ['03:00:00|Login|info|Failed login for ravi.k from 203.0.113.77', '03:40:00|Login|info|3,411 failed logins for ravi.k from 203.0.113.77 in 40 minutes'],
            panel: { type: 'list', title: 'The first lines of the guess list', items: [['✗', '`Password1`'], ['✗', '`Kestrel@123` (company name + numbers)'], ['✗', '`Ravi@1990` (name + birth year)'], ['✗', '`Welcome@2024`'], ['✗', '… 3,400 more']] } },
          { t: 'Guess 3,412 works',
            say: `On guess 3,412, **Summer@2024** works. It met every password rule: a capital letter, a number, a symbol, 11 characters. It was still easy to guess. The attacker is now in Ravi's email and files, and can send emails as Ravi to customers.`,
            flows: [['att>login>acct', 'Summer@2024', 'key'], ['acct>apps', 'email, files, customer list', 'data', 3]],
            set: { acct: { st: 'bad', badge: 'BROKEN IN' }, apps: { st: 'bad', badge: 'OPEN' } },
            log: ['03:41:12|Login|info|Successful login for ravi.k from 203.0.113.77 after 3,411 failures'] }
        ],
        defs: [
          { id: 'lockout', name: 'Limit attempts (lockout or slow-down)', node: 'login', what: 'After 5 wrong passwords, lock the account for 15 minutes, or make each new try wait longer.',
            fx: [{ s: 2, do: 'stop', at: 'login', say: `After 5 wrong guesses the account is locked for 15 minutes. At that speed, 4,000 guesses would take about 8 days, and the alert would fire long before. The attacker gives up and looks for an easier target.`,
              log: ['03:00:04|Login|block|Account ravi.k locked for 15 minutes after 5 failed attempts (Windows: event 4740)'] }] },
          { id: 'captcha', name: 'CAPTCHA after a few failures', node: 'login', what: 'After 3 failed tries, the page asks for a "prove you are human" check.',
            fx: [{ s: 2, do: 'slow', say: `The CAPTCHA slows the tool down and stops the laziest bots, but CAPTCHA-solving services are cheap. It helps, but it isn't a lock.`,
              set: { login: { sub: 'CAPTCHA solved by bots' } } }] },
          { id: 'passphrase', name: 'Long passphrase + banned common passwords', node: 'acct', what: 'Require long passphrases (like "monsoon-tiffin-auto-ride") and reject passwords that appear in breach lists or follow obvious patterns.',
            fx: [{ s: 3, do: 'stop', at: 'acct', say: `"Summer@2024" is on the banned list, so Ravi picked a four-word passphrase instead. It isn't on any guess list, and guessing it at this speed would take far longer than anyone will live.` }] },
          { id: 'mfa', name: 'MFA (a second step after the password)', node: 'acct', what: 'After the password, sign-in also needs an approval or code from Ravi\'s phone, or better, a passkey.',
            fx: [{ s: 3, do: 'stop', at: 'acct', say: `The password is right, but the sign-in also needs Ravi's phone, which the attacker doesn't have. Ravi gets an unexpected MFA prompt at 3:41 AM, denies it, and IT resets the password in the morning.`,
              log: ['03:41:12|Login|block|ravi.k: password correct, MFA not completed. Sign-in blocked.'] }] },
          { id: 'mon', name: 'SIEM alert: many failures, then a success', what: 'An alert rule for lots of failed logins on one account, especially when a success follows.',
            fx: [{ s: 2, do: 'detect', at: 'soc', say: `50 failed logins for one account from one IP address in 5 minutes triggers a brute-force alert. The SOC blocks the IP address and warns Ravi. Blocking now, long before guess 3,412, ends the attack.`,
              log: ['03:05:00|SIEM|alert|Brute force: 50+ failed logins for ravi.k from 203.0.113.77 in 5 minutes (Windows: 4625 / 4771)'] },
              { s: 3, do: 'detect', at: 'soc', say: `A success right after thousands of failures is almost certainly a break-in. The SOC ends the session and resets the password.`,
                log: ['03:41:13|SIEM|alert|Successful login after 3,411 failures: ravi.k from 203.0.113.77, likely compromise'] }] }
        ],
        end: { win: 'The attacker guessed Summer@2024 and had full access to Ravi\'s email and files. 3,411 failed logins sat in a log nobody was watching.', det: 'The SOC saw the brute-force alert, blocked the IP address and reset the password. The attacker\'s access lasted minutes, not weeks.' }
      },
      {
        id: 'spray', name: 'Password spraying', tagline: 'one password, many accounts',
        blurb: `One very common password, tried once on each of 500 accounts, so no account ever gets locked.`,
        nodes: {
          att: { x: 90, y: 270, g: 'attacker', label: 'Attacker', st: 'att' },
          login: { x: 330, y: 270, g: 'cloud', label: 'Cloud sign-in', sub: 'staff email + files' },
          accts: { x: 590, y: 110, g: 'users', label: '500 staff accounts' },
          weak: { x: 590, y: 430, g: 'idcard', label: 'Old test account', sub: 'test.user (2021)' },
          mail: { x: 850, y: 270, g: 'mail', label: 'Mailbox + files' },
          soc: { x: 850, y: 460, g: 'siem', label: 'SOC alerts', def: 'mon' }
        },
        links: [['att', 'login'], ['login', 'accts'], ['login', 'weak'], ['weak', 'mail'], ['mail', 'soc']],
        steps: [
          { t: 'Collecting usernames',
            say: `The attacker builds a list of 500 staff email addresses from LinkedIn and the company's email format (firstname.lastname@…). Some sign-in pages even confirm which addresses exist. No password has been tried yet.`,
            flows: [['att>login', 'which emails exist?', 'scan', 3]],
            set: { login: { sub: '500 users confirmed' } },
            panel: { type: 'kv', title: 'The attacker\'s list', rows: [['Source', 'Staff names on LinkedIn + the company email format'], ['Format', 'firstname.lastname@kestrel-logistics.example'], ['Confirmed accounts', '500', 'bad']] } },
          { t: 'One common password, 500 accounts',
            say: `Instead of 4,000 guesses on one account, the attacker tries **one** very common password, Welcome@123, once on each of the 500 accounts, slowly and from a few different IP addresses. Each account sees just one failure, so none gets locked. Next week it'll be Kestrel@2025. This is **password spraying**.`,
            why: `Lockout rules count failures per account. Spraying stays under that count on every single account, so lockout never triggers.`,
            flows: [['att>login>accts', 'Welcome@123, once each', 'key', 10]],
            set: { accts: { st: 'warn', badge: '1 TRY EACH' }, login: { st: 'warn' } },
            log: ['02:30:00|Sign-in|info|Failed sign-ins: 499 different accounts, 1 attempt each, same password, from 3 IP addresses in 30 minutes'] },
          { t: 'One forgotten account says yes',
            say: `499 accounts say no. But **test.user**, an old test account IT created in 2021 and forgot about, still has the password Welcome@123 and no MFA. It has a mailbox, shared files and the company directory. The attacker searches it for "password" and "VPN". That's how a forgotten account becomes the way in.`,
            flows: [['att>login>weak', 'Welcome@123 works', 'key'], ['weak>mail', 'search for "password"', 'data', 3]],
            set: { weak: { st: 'bad', badge: 'BROKEN IN' }, mail: { st: 'bad', badge: 'SEARCHED' } },
            log: ['02:31:40|Sign-in|info|Successful sign-in: test.user from 198.51.100.200 (no MFA on this account)'] }
        ],
        defs: [
          { id: 'lockout', name: 'Account lockout after 5 failures', what: 'Lock any account after 5 wrong passwords.',
            fx: [{ s: 2, do: 'none', say: `Each account sees only **one** wrong password, far below the limit of 5, so lockout never triggers. That's exactly why attackers spray.` }] },
          { id: 'banned', name: 'Banned-password list for every account', node: 'weak', what: 'Reject common passwords like Welcome@123, and the company name plus numbers, on every account, old ones included.',
            fx: [{ s: 3, do: 'stop', at: 'weak', say: `Welcome@123 is on the banned list (Microsoft Entra, for example, has one built in), so no account, not even test.user, could have it. The spray finds nothing.`,
              log: ['02:31:40|Sign-in|block|test.user: wrong password'] }] },
          { id: 'mfa', name: 'MFA on every account, no exceptions', node: 'weak', what: 'Every account, including test and service accounts, must use MFA or be blocked from normal sign-in.',
            fx: [{ s: 3, do: 'stop', at: 'weak', say: `The password is correct, but MFA is required on every account, test ones included, and the attacker has no second factor. The sign-in is blocked and logged.`,
              log: ['02:31:40|Sign-in|block|test.user: password correct, MFA required, not completed'] }] },
          { id: 'cleanup', name: 'Disable unused accounts', node: 'weak', what: 'Review accounts every quarter and disable any that nobody has used for 90 days.',
            fx: [{ s: 3, do: 'stop', at: 'weak', say: `test.user was disabled in the last quarterly review, because nobody had used it for two years. The attacker's only working password belonged to an account that no longer works.`,
              set: { weak: { st: 'off', badge: 'DISABLED' } }, log: ['02:31:40|Sign-in|block|test.user: account disabled'] }] },
          { id: 'mon', name: 'Spray detection in the SIEM', what: 'An alert when many different accounts fail with the same password, or from the same few IP addresses.',
            fx: [{ s: 2, do: 'detect', at: 'soc', say: `One IP address failing on 100+ different accounts within the hour is the classic spray pattern. The SOC blocks the addresses and checks for any success coming from them.`,
              log: ['02:10:00|SIEM|alert|Password spray: 160 accounts with 1 failure each from 198.51.100.200 in 10 minutes'] }] }
        ],
        end: { win: 'One forgotten test account with a common password and no MFA gave the attacker a mailbox, shared files and the full staff directory.', det: 'The spray alert fired after 10 minutes. The SOC blocked the IP addresses, found the one successful sign-in and disabled test.user.' }
      },
      {
        id: 'stuff', name: 'Credential stuffing', tagline: 'passwords leaked from other sites',
        blurb: `Two million email-password pairs leaked from another website, tried on Kestrel Shop. About 1 in 100 works first time.`,
        nodes: {
          leak: { x: 90, y: 110, g: 'doc', label: 'Leaked password list', sub: 'from another site' },
          att: { x: 90, y: 400, g: 'attacker', label: 'Attacker', st: 'att' },
          login: { x: 360, y: 270, g: 'lock', label: 'Kestrel Shop login' },
          accts: { x: 620, y: 130, g: 'users', label: 'Customer accounts' },
          loot: { x: 620, y: 420, g: 'cart', label: 'Saved cards + points' },
          soc: { x: 860, y: 270, g: 'siem', label: 'Fraud alerts', def: 'mon' }
        },
        links: [['leak', 'att'], ['att', 'login'], ['login', 'accts'], ['accts', 'loot'], ['login', 'soc']],
        steps: [
          { t: 'Buying a leaked list',
            say: `Another website (say, a food-delivery app) was hacked last year, and its users' emails and passwords are now sold on criminal forums. The attacker buys a list of 2 million email-password pairs. None of them came from Kestrel.`,
            flows: [['leak>att', '2 million email + password pairs', 'data', 4]],
            set: { att: { badge: '2M PAIRS' } },
            panel: { type: 'kv', title: 'A few lines from the list (made up)', rows: [['priya.n@mail.example', '[[cricket@99]]'], ['john.d@mail.example', '[[Bangalore#1]]'], ['anita.r@mail.example', '[[sunshine2020]]'], ['Source', 'A food-delivery site hacked last year (not Kestrel)', 'warn']] } },
          { t: 'Trying them all on Kestrel Shop',
            say: `A bot tries each pair on Kestrel Shop's login page, spread across 10,000 IP addresses rented from a "residential proxy" network, so each address makes only a few attempts. Each email gets just **one** try: the password either works or it doesn't.`,
            flows: [['att>login', '2 million logins', 'key', 12]],
            set: { login: { st: 'warn', badge: '2M LOGINS' } },
            log: ['03:00:00|Login|info|Logins 40× normal: 98% failed, from 10,000+ IP addresses (home routers and phones)'] },
          { t: 'About 1 in 100 works',
            say: `About **1 in 100** people used the same password on both sites. That's 22,000 Kestrel accounts, opened with the right password on the first try. The attacker spends reward points, orders goods with saved cards to new addresses, and sells the working logins. This is **account takeover** by credential stuffing.`,
            flows: [['login>accts', '22,000 logins work', 'bad', 6], ['accts>loot', 'saved cards, points, addresses', 'data', 4]],
            set: { accts: { st: 'bad', badge: '22,000 HIJACKED' }, loot: { st: 'bad', badge: 'SPENDING' } },
            log: ['03:40:00|Login|info|22,104 successful logins from new devices in 40 minutes'] }
        ],
        defs: [
          { id: 'mfa', name: 'MFA or a code for new devices', node: 'accts', what: 'Sign-ins from a new device need a code sent to the customer, or a passkey.',
            fx: [{ s: 3, do: 'stop', at: 'accts', say: `The passwords are right, but every login from a new device asks for a code or passkey that the attacker doesn't have. 22,000 correct passwords, zero accounts taken over.`,
              log: ['03:40:00|Login|block|22,104 correct passwords stopped at the new-device check'] }] },
          { id: 'breached', name: 'Check passwords against breach lists', node: 'login', what: 'When customers sign up or log in, check (privately) whether their password appears in known breaches, and make them change it.',
            fx: [{ s: 3, do: 'stop', at: 'accts', say: `Kestrel already checks passwords against breach lists with a privacy-safe lookup (like the one Have I Been Pwned offers). Reused passwords were flagged and changed months ago, so almost none of the pairs work.` }] },
          { id: 'bot', name: 'Bot detection', node: 'login', what: 'Score each login on device fingerprint, behaviour and IP address reputation, and challenge or block bots.',
            fx: [{ s: 2, do: 'slow', say: `Bot detection blocks most of the obvious automated logins, so only about a quarter of the list gets tried. A well-equipped attacker with real browsers and home IP addresses still gets thousands through.`,
              set: { login: { badge: 'BOTS SLOWED', sub: 'many attempts blocked' } } },
              { s: 3, do: 'slow', say: `About 5,000 accounts are taken over instead of 22,000.`, set: { accts: { badge: '5,000 HIJACKED' } } }] },
          { id: 'lockout', name: 'Account lockout after 5 failures', what: 'Lock an account after 5 wrong passwords.',
            fx: [{ s: 2, do: 'none', say: `Each email is tried **once**, with a password that person really used somewhere else. There are no repeated failures on any account to lock. Lockout protects against guessing, not against correct passwords.` }] },
          { id: 'mon', name: 'Login anomaly alerts', what: 'Alerts on login volume, failure rate and successful logins from new devices.',
            fx: [{ s: 2, do: 'detect', at: 'soc', say: `Logins jump to 40 times normal with a 98% failure rate. That's not real customers. The fraud team is alerted and switches on stricter checks for new devices.`,
              log: ['03:05:00|SIEM|alert|Credential stuffing suspected: login failure rate 98% (normal 8%), 40× volume, 10,000+ source IP addresses'] },
              { s: 3, do: 'detect', set: { accts: { st: 'warn', badge: '1,200 HIJACKED' } }, say: `Because the stricter checks went on early, only about 1,200 accounts were taken over before the attack was shut down. Those customers get password resets and their orders cancelled.` }] }
        ],
        end: { win: '22,000 customer accounts were taken over with correct passwords. Customers blamed Kestrel, even though the passwords leaked from another site.', det: 'The fraud team saw the spike within minutes and switched on new-device checks, so most of the working passwords were stopped before they could be used.' }
      }
    ],
    spot: [
      'Brute force: many failures for **one** account (Windows events 4625 and 4771, then 4740 when it locks).',
      'Password spraying: one or a few IP addresses failing on **many** accounts, one attempt each, often at night.',
      'Credential stuffing: login volume and failure rate jumping (for example 98% failures) from thousands of home IP addresses.',
      'Any success right after many failures, or a success without MFA from a new device or country.',
      'Old, unused accounts that suddenly sign in.'
    ],
    stop: [
      'MFA on every account, with no forgotten exceptions. Passkeys are the strongest option.',
      'Long passphrases, a banned-password list, and checks against breached passwords.',
      'Lockout or growing delays against guessing; spray and stuffing detection for the rest.',
      'The same error message for a wrong username and a wrong password.',
      'Disable unused accounts, and help people use a password manager so no password is reused.'
    ],
    interview: `These are three different attacks. **Brute force** guesses many passwords for one account; lockout and rate limiting stop it. **Password spraying** tries one common password across many accounts to avoid lockout, and shows up as one source failing across many users. **Credential stuffing** reuses username and password pairs leaked from other sites, so each attempt can succeed first time; it shows up as huge login volumes with high failure rates from many IP addresses. The strongest fix for all three is MFA everywhere, ideally phishing-resistant passkeys, plus banned and breached password checks. In Windows logs I'd look at 4625 and 4771 failures and 4740 lockouts.`,
    real: [
      ['Midnight Blizzard vs Microsoft, late 2023', `A Russian state hacking group used password spraying against an old **test account** that had no MFA, then used its access to read some senior staff email. Microsoft disclosed it in January 2024.`],
      ['23andMe, 2023', `Attackers used credential stuffing to log in to about 14,000 accounts with reused passwords. A feature that shared family-tree matches then exposed information on about **6.9 million** people.`],
      ['Roku, 2024', `About 576,000 accounts were accessed with passwords leaked from other sites. Roku then switched on two-factor authentication for all accounts.`]
    ],
    deeper: { title: 'How long does a password really last?', items: [
      'Online attacks (against a login page) are slow: a few guesses per second at most. That\'s why lockout and alerts work against brute force.',
      '**Offline cracking** is different: if attackers steal a database of password **hashes**, they can test billions of guesses per second on their own GPUs. Slow hashing (bcrypt, Argon2) with a salt makes this much harder.',
      'NIST\'s password guidance (SP 800-63B) says: prefer length over complexity rules, check passwords against breach lists, and don\'t force regular changes unless there\'s a sign of compromise.',
      'A password manager gives every site a different random password, which makes credential stuffing useless against you.'
    ] },
    mitre: [['T1110.001', 'Password Guessing'], ['T1110.003', 'Password Spraying'], ['T1110.004', 'Credential Stuffing'], ['T1078', 'Valid Accounts'], ['T1589.002', 'Email Addresses']],
    owasp: [['A07:2025', 'Authentication Failures', 'web'], ['API2:2023', 'Broken Authentication', 'api']],
    lessons: ['m06', 'soc-winlogs', 'soc-triage', 'c-iam'], tools: ['hydra', 'john', 'hashcat', 'splunk'],
    glossary: ['brute-force', 'password-spraying', 'credential-stuffing', 'mfa', 'password-cracking', 'hash', 'salt', 'event-id']
  });
})();
