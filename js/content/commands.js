/* Command library, built from the uploaded Kali, Linux and Windows notes */
ATLAS.commands = {
"groups": [
{
"id": "kali",
"title": "Kali / Linux A-Z",
"intro": "From your **All Kali Linux Commands** notes (250 commands). Gold = learn these first. Add `--help` or `man <command>` to any of them.",
"items": [
[
"apropos",
"Search Help manual pages (man -k)",
false
],
[
"apt-get",
"Search for and install software packages (Debian)",
true
],
[
"aptitude",
"Search for and install software packages (Debian)",
false
],
[
"aspell",
"Spell Checker",
false
],
[
"awk",
"Find and Replace text, database sort/validate/index",
true
],
[
"base64",
"Encode or decode Base64 (base64 -d to decode)",
true
],
[
"basename",
"Strip directory and suffix from filenames",
false
],
[
"bash",
"GNU Bourne-Again Shell",
false
],
[
"bc",
"Arbitrary precision calculator language",
false
],
[
"bg",
"Send to background",
false
],
[
"break",
"Exit from a loop",
false
],
[
"builtin",
"Run a shell builtin",
false
],
[
"bzip2",
"Compress or decompress named files",
false
],
[
"cal",
"Display a calendar",
false
],
[
"case",
"Conditionally perform a command",
false
],
[
"cat",
"Concatenate and print (display) the content of files",
true
],
[
"cd",
"Change Directory",
true
],
[
"cfdisk",
"Partition table manipulator for Linux",
false
],
[
"chgrp",
"Change group ownership",
false
],
[
"chkconfig",
"System services (runlevel)",
false
],
[
"chmod",
"Change access permissions",
true
],
[
"chown",
"Change file owner and group",
true
],
[
"chroot",
"Run a command with a different root directory",
false
],
[
"cksum",
"Print CRC checksum and byte counts",
false
],
[
"clear",
"Clear terminal screen",
false
],
[
"cmp",
"Compare two files",
false
],
[
"comm",
"Compare two sorted files line by line",
false
],
[
"command",
"Run a command – ignoring shell functions",
false
],
[
"continue",
"Resume the next iteration of a loop",
false
],
[
"cp",
"Copy one or more files to another location",
true
],
[
"cron",
"Daemon to execute scheduled commands",
false
],
[
"crontab",
"Schedule a command to run at a later time",
true
],
[
"csplit",
"Split a file into context-determined pieces",
false
],
[
"cut",
"Divide a file into several parts",
false
],
[
"date",
"Display or change the date and time",
false
],
[
"dc",
"Desk Calculator",
false
],
[
"dd",
"Convert and copy a file, write disk headers, boot records",
false
],
[
"ddrescue",
"Data recovery tool",
false
],
[
"declare",
"Declare variables and give them attributes",
false
],
[
"df",
"Display free disk space",
true
],
[
"diff",
"Display the differences between two files",
false
],
[
"diff3",
"Show differences among three files",
false
],
[
"dig",
"DNS lookup",
true
],
[
"dir",
"Briefly list directory contents",
false
],
[
"dircolors",
"Colour setup for `ls’",
false
],
[
"dirname",
"Convert a full pathname to just a path",
false
],
[
"dirs",
"Display list of remembered directories",
false
],
[
"dmesg",
"Print kernel &amp; driver messages",
false
],
[
"du",
"Estimate file space usage",
true
],
[
"echo",
"Display message on screen",
true
],
[
"egrep",
"Search files for lines that match an extended expression",
false
],
[
"eject",
"Eject removable media",
false
],
[
"enable",
"Enable and disable builtin shell commands",
false
],
[
"env",
"Environment variables",
false
],
[
"ethtool",
"Ethernet card settings",
false
],
[
"eval",
"Evaluate several commands/arguments",
false
],
[
"exec",
"Execute a command",
false
],
[
"exit",
"Exit the shell",
false
],
[
"expand",
"Convert tabs to spaces",
false
],
[
"expect",
"Automate arbitrary applications accessed over a terminal",
false
],
[
"export",
"Set an environment variable",
false
],
[
"expr",
"Evaluate expressions",
false
],
[
"false",
"Do nothing, unsuccessfully",
false
],
[
"fdformat",
"Low-level format a floppy disk",
false
],
[
"fdisk",
"Partition table manipulator for Linux",
false
],
[
"fg",
"Send job to foreground",
false
],
[
"fgrep",
"Search files for lines that match a fixed string",
false
],
[
"file",
"Determine file type",
true
],
[
"find",
"Search for files that meet a desired criteria",
true
],
[
"fmt",
"Reformat paragraph text",
false
],
[
"fold",
"Wrap text to fit a specified width",
false
],
[
"for",
"Expand words, and execute commands",
false
],
[
"format",
"Format disks or tapes",
false
],
[
"free",
"Display memory usage",
false
],
[
"fsck",
"File system consistency check and repair",
false
],
[
"ftp",
"File Transfer Protocol",
false
],
[
"function",
"Define Function Macros",
false
],
[
"fuser",
"Identify/kill the process that is accessing a file",
false
],
[
"gawk",
"Find and Replace text within files",
false
],
[
"getopts",
"Parse positional parameters",
false
],
[
"grep",
"Search files for lines that match a given pattern",
true
],
[
"groupadd",
"Add a user security group",
false
],
[
"groupdel",
"Delete a group",
false
],
[
"groupmod",
"Modify a group",
false
],
[
"groups",
"Print group names a user is in",
false
],
[
"gzip",
"Compress or decompress named files",
false
],
[
"hash",
"Remember the full pathname of a name argument",
false
],
[
"head",
"Output the first part of files",
true
],
[
"help",
"Display help for a built-in command",
false
],
[
"history",
"Command History",
true
],
[
"hostname",
"Print or set system name",
false
],
[
"iconv",
"Convert the character set of a file",
false
],
[
"id",
"Print user and group id’s",
false
],
[
"if",
"Conditionally perform a command",
false
],
[
"ifconfig",
"Configure a network interface",
true
],
[
"ifdown",
"Stop a network interface",
false
],
[
"ifup",
"Start a network interface up",
false
],
[
"import",
"Capture an X server screen and save the image to file",
false
],
[
"install",
"Copy files and set attributes",
false
],
[
"ip a",
"Show network interfaces and IP addresses (modern ifconfig)",
true
],
[
"jobs",
"List active jobs",
false
],
[
"join",
"Join lines on a common field",
false
],
[
"journalctl",
"Read systemd logs (journalctl -u ssh)",
true
],
[
"kill",
"Stop a process from running",
true
],
[
"killall",
"Kill processes by name",
false
],
[
"last",
"Show recent logins",
true
],
[
"less",
"Display output one screen at a time",
true
],
[
"let",
"Perform arithmetic on shell variables",
false
],
[
"ln",
"Create a symbolic link to a file",
false
],
[
"local",
"Create variables",
false
],
[
"locate",
"Find files",
false
],
[
"logname",
"Print current login name",
false
],
[
"logout",
"Exit a login shell",
false
],
[
"look",
"Display lines beginning with a given string",
false
],
[
"lpc",
"Line printer control program",
false
],
[
"lpr",
"Off line print",
false
],
[
"lprint",
"Print a file",
false
],
[
"lprintd",
"Abort a print job",
false
],
[
"lprintq",
"List the print queue",
false
],
[
"lprm",
"Remove jobs from the print queue",
false
],
[
"ls",
"List information about files",
true
],
[
"lsof",
"List open files",
false
],
[
"make",
"Recompile a group of programs",
false
],
[
"man",
"Help manual",
true
],
[
"mkdir",
"Create new folders",
true
],
[
"mkfifo",
"Make FIFOs (named pipes)",
false
],
[
"mkisofs",
"Create an hybrid ISO9660/JOLIET/HFS filesystem",
false
],
[
"mknod",
"Make block or character special files",
false
],
[
"mmv",
"Mass Move and rename files",
false
],
[
"more",
"Display output one screen at a time",
false
],
[
"mount",
"Mount a file system",
false
],
[
"mtools",
"Manipulate MS-DOS files",
false
],
[
"mtr",
"Network diagnostics (traceroute/ping)",
false
],
[
"mv",
"Move or rename files or directories",
true
],
[
"nc",
"Netcat: connect, listen, banner grab, transfer files",
true
],
[
"netstat",
"Networking information",
true
],
[
"nice",
"Set the priority of a command or job",
false
],
[
"nl",
"Number lines and write files",
false
],
[
"nohup",
"Run a command immune to hangups",
false
],
[
"notify-send",
"Send desktop notifications",
false
],
[
"nslookup",
"Query Internet name servers interactively",
true
],
[
"op",
"Operator access",
false
],
[
"open",
"Open a file in its default application",
false
],
[
"passwd",
"Modify a user password",
false
],
[
"paste",
"Merge lines of files",
false
],
[
"pathchk",
"Check file name portability",
false
],
[
"ping",
"Test a network connection",
true
],
[
"pkill",
"Stop processes from running",
false
],
[
"popd",
"Restore the previous value of the current directory",
false
],
[
"pr",
"Prepare files for printing",
false
],
[
"printcap",
"Printer capability database",
false
],
[
"printenv",
"Print environment variables",
false
],
[
"printf",
"Format and print data",
false
],
[
"ps",
"Process status",
true
],
[
"pushd",
"Save and then change the current directory",
false
],
[
"pwd",
"Print Working Directory",
true
],
[
"quota",
"Display disk usage and limits",
false
],
[
"quotacheck",
"Scan a file system for disk usage",
false
],
[
"quotactl",
"Set disk quotas",
false
],
[
"ram",
"ram disk device",
false
],
[
"rcp",
"Copy files between two machines",
false
],
[
"read",
"Read a line from standard input",
false
],
[
"readarray",
"Read from stdin into an array variable",
false
],
[
"readonly",
"Mark variables/functions as readonly",
false
],
[
"reboot",
"Reboot the system",
false
],
[
"remsync",
"Synchronize remote files via email",
false
],
[
"rename",
"Rename files",
false
],
[
"renice",
"Alter priority of running processes",
false
],
[
"return",
"Exit a shell function",
false
],
[
"rev",
"Reverse lines of a file",
false
],
[
"rm",
"Remove files",
true
],
[
"rmdir",
"Remove folders",
false
],
[
"rsync",
"Remote file copy (Synchronize file trees)",
false
],
[
"scp",
"Secure copy (remote file copy)",
true
],
[
"screen",
"Multiplex terminal, run remote shells via ssh",
false
],
[
"sdiff",
"Merge two files interactively",
false
],
[
"sed",
"Stream Editor",
true
],
[
"select",
"Accept keyboard input",
false
],
[
"seq",
"Print numeric sequences",
false
],
[
"set",
"Manipulate shell variables and functions",
false
],
[
"sftp",
"Secure File Transfer Program",
false
],
[
"sha256sum",
"Print SHA-256 hash of a file",
true
],
[
"shift",
"Shift positional parameters",
false
],
[
"shopt",
"Shell Options",
false
],
[
"shutdown",
"Shutdown or restart linux",
false
],
[
"sleep",
"Delay for a specified time",
false
],
[
"slocate",
"Find files",
false
],
[
"sort",
"Sort text files",
true
],
[
"source",
"Run commands from a file",
false
],
[
"split",
"Split a file into fixed-size pieces",
false
],
[
"ss -tulpn",
"Show listening ports and the programs behind them (modern netstat)",
true
],
[
"ssh",
"Secure Shell client (remote login program)",
true
],
[
"strace",
"Trace system calls and signals",
false
],
[
"strings",
"Print readable text inside a binary file",
true
],
[
"su",
"Substitute user identity",
false
],
[
"sudo",
"Execute a command as another user",
true
],
[
"sum",
"Print a checksum for a file",
false
],
[
"suspend",
"Suspend execution of this shell",
false
],
[
"symlink",
"Make a new name for a file",
false
],
[
"sync",
"Synchronize data on disk with memory",
false
],
[
"tail",
"Output the last part of file",
true
],
[
"tar",
"Tape Archiver",
true
],
[
"tcpdump",
"Capture network packets from the command line",
true
],
[
"tee",
"Redirect output to multiple files",
false
],
[
"test",
"Evaluate a conditional expression",
false
],
[
"time",
"Measure Program running time",
false
],
[
"times",
"User and system times",
false
],
[
"top",
"List processes running on the system",
true
],
[
"touch",
"Change file timestamps",
true
],
[
"tr",
"Translate, squeeze, and/or delete characters",
false
],
[
"traceroute",
"Trace Route to Host",
true
],
[
"trap",
"Run a command when a signal is set(bourne)",
false
],
[
"true",
"Do nothing, successfully",
false
],
[
"tsort",
"Topological sort",
false
],
[
"tty",
"Print filename of terminal on stdin",
false
],
[
"type",
"Describe a command",
false
],
[
"ulimit",
"Limit user resources",
false
],
[
"umask",
"Users file creation mask",
false
],
[
"umount",
"Unmount a device",
false
],
[
"unalias",
"Remove an alias",
false
],
[
"uname",
"Print system information",
false
],
[
"unexpand",
"Convert spaces to tabs",
false
],
[
"uniq",
"Uniquify files",
true
],
[
"units",
"Convert units from one scale to another",
false
],
[
"unset",
"Remove variable or function names",
false
],
[
"unshar",
"Unpack shell archive scripts",
false
],
[
"until",
"Execute commands (until error)",
false
],
[
"uptime",
"Show uptime",
false
],
[
"useradd",
"Create new user account",
false
],
[
"usermod",
"Modify user account",
false
],
[
"users",
"List users currently logged in",
false
],
[
"uudecode",
"Decode a file created by uuencode",
false
],
[
"uuencode",
"Encode a binary file",
false
],
[
"v",
"Verbosely list directory contents (`ls -l -b’)",
false
],
[
"vdir",
"Verbosely list directory contents (`ls -l -b’)",
false
],
[
"vi",
"Text Editor",
false
],
[
"vmstat",
"Report virtual memory statistics",
false
],
[
"wait",
"Wait for a process to complete",
false
],
[
"watch",
"Execute/display a program periodically",
false
],
[
"wc",
"Print byte, word, and line counts",
false
],
[
"wget",
"Retrieve web pages or files via HTTP, HTTPS or FTP",
true
],
[
"whereis",
"Search the user’s $path, man pages and source files for a program",
false
],
[
"which",
"Search the user’s $path for a program file",
true
],
[
"while",
"Execute commands",
false
],
[
"who",
"Print all usernames currently logged in",
false
],
[
"whoami",
"Print the current user id and name (`id -un’)",
true
],
[
"write",
"Send a message to another user",
false
],
[
"xargs",
"Execute utility, passing constructed argument lists",
true
],
[
"xdg-open",
"Open a file or URL in the user’s preferred application",
false
],
[
"yes",
"Print a string until interrupted",
false
]
]
},
{
"id": "practice",
"title": "Linux practice tasks",
"intro": "Your **LinuxCommands.txt** tasks with solutions. Try them in your Kali VM before peeking.",
"tasks": [
{
"title": "Practice task 1: move around",
"lines": [
[
"pwd",
"",
"Show current directory"
],
[
"ls -l",
"",
"Long listing"
],
[
"cd /etc",
"",
""
],
[
"cd ~",
"",
"Home"
],
[
"cd ..",
"",
"Up one level"
]
]
},
{
"title": "Practice task 2: files and folders",
"lines": [
[
"mkdir testfolder && cd testfolder",
"",
""
],
[
"touch file1.txt file2.txt",
"",
""
],
[
"mv file1.txt ../",
"",
""
],
[
"rm file2.txt",
"",
""
],
[
"cd .. && rm -r testfolder",
"",
""
]
]
},
{
"title": "Practice task 3: write and read",
"lines": [
[
"echo \"Hello Kali!\" > sample.txt",
"",
""
],
[
"cat sample.txt",
"Hello Kali!",
""
],
[
"echo \"More text\" >> sample.txt",
"",
""
],
[
"nano sample.txt",
"",
""
],
[
"rm sample.txt",
"",
""
]
]
},
{
"title": "Practice task 4: network and find",
"lines": [
[
"ip a   (or ifconfig)",
"",
"Your IP address"
],
[
"mkdir task4 && cd task4",
"",
""
],
[
"touch findme.txt",
"",
""
],
[
"file findme.txt",
"findme.txt: empty",
""
],
[
"find / -name findme.txt 2>/dev/null",
"",
""
]
]
}
]
},
{
"id": "win",
"title": "Windows CMD & PowerShell",
"intro": "Commands a SOC analyst or pentester uses on Windows.",
"items": [
[
"whoami /all",
"Your user, groups and privileges",
true
],
[
"systeminfo",
"OS version, hotfixes, domain",
true
],
[
"hostname",
"Computer name",
false
],
[
"ipconfig /all",
"IP, MAC, DNS, DHCP details",
true
],
[
"ipconfig /displaydns",
"Recently resolved domains (DNS cache)",
true
],
[
"ipconfig /flushdns",
"Clear the DNS cache",
false
],
[
"netstat -ano",
"All connections with owning process ID",
true
],
[
"arp -a",
"ARP table (IP to MAC). Duplicate MACs can mean ARP poisoning",
true
],
[
"route print",
"Routing table",
false
],
[
"tracert <host>",
"Trace route (Windows traceroute)",
true
],
[
"nslookup <domain>",
"DNS lookup",
true
],
[
"ping -n 4 <host>",
"Ping 4 times",
false
],
[
"tasklist /v",
"Running processes with details",
true
],
[
"tasklist /svc",
"Processes and the services inside them",
false
],
[
"taskkill /PID <id> /F",
"Force-kill a process",
false
],
[
"net user",
"List local users",
true
],
[
"net user <name> /domain",
"Info about a domain user",
false
],
[
"net localgroup administrators",
"Members of the local admin group",
true
],
[
"net share",
"Shared folders on this machine",
false
],
[
"net use",
"Mapped network drives",
false
],
[
"net session",
"Who is connected to this machine (admin)",
false
],
[
"schtasks /query /fo LIST /v",
"All scheduled tasks (persistence hunting)",
true
],
[
"sc query",
"List services",
false
],
[
"wmic process list brief",
"Process list via WMI (deprecated but still seen)",
false
],
[
"reg query HKLM\\Software\\Microsoft\\Windows\\CurrentVersion\\Run",
"Programs that auto-start (persistence)",
true
],
[
"wevtutil qe Security /c:5 /f:text /rd:true",
"Read the last 5 Security log events",
true
],
[
"certutil -hashfile file.exe SHA256",
"Hash a file",
true
],
[
"gpresult /r",
"Applied group policies",
false
],
[
"netsh advfirewall show allprofiles",
"Firewall status",
false
],
[
"sfc /scannow",
"Check and repair system files",
false
],
[
"dir /a /s",
"List all files including hidden, recursively",
false
],
[
"findstr /si password *.txt *.xml *.config",
"Search files for the word \"password\"",
true
],
[
"icacls <file>",
"Show/set file permissions",
false
],
[
"cipher /w:C:",
"Securely wipe free space",
false
],
[
"Get-Process",
"PowerShell: running processes",
true
],
[
"Get-Service",
"PowerShell: services",
false
],
[
"Get-NetTCPConnection",
"PowerShell: TCP connections",
true
],
[
"Get-LocalUser / Get-LocalGroupMember Administrators",
"PowerShell: users and admins",
true
],
[
"Get-WinEvent -LogName Security -MaxEvents 20",
"PowerShell: recent security events",
true
],
[
"Get-FileHash file.exe",
"PowerShell: SHA-256 of a file",
true
],
[
"Get-MpComputerStatus",
"PowerShell: Microsoft Defender status",
false
],
[
"Get-ScheduledTask",
"PowerShell: scheduled tasks",
false
],
[
"Test-NetConnection host -Port 443",
"PowerShell: is a port reachable?",
true
],
[
"Get-ExecutionPolicy",
"PowerShell script policy",
false
]
]
},
{
"id": "run",
"title": "Windows Run box (Win+R)",
"intro": "From your **Windows DOS Commands** notes, with Windows 10/11 versions only.",
"items": [
[
"eventvwr.msc",
"Event Viewer",
true
],
[
"services.msc",
"Services",
true
],
[
"taskschd.msc",
"Task Scheduler",
true
],
[
"regedit",
"Registry Editor",
true
],
[
"lusrmgr.msc",
"Local Users and Groups",
true
],
[
"compmgmt.msc",
"Computer Management",
false
],
[
"devmgmt.msc",
"Device Manager",
false
],
[
"diskmgmt.msc",
"Disk Management",
false
],
[
"secpol.msc",
"Local Security Policy",
true
],
[
"gpedit.msc",
"Group Policy Editor (Pro editions)",
false
],
[
"rsop.msc",
"Resultant Set of Policy",
false
],
[
"certmgr.msc",
"Certificate Manager",
false
],
[
"fsmgmt.msc",
"Shared Folders",
false
],
[
"perfmon",
"Performance Monitor",
false
],
[
"resmon",
"Resource Monitor (network per process)",
true
],
[
"taskmgr",
"Task Manager",
true
],
[
"msconfig",
"System Configuration",
false
],
[
"msinfo32",
"System Information",
false
],
[
"wf.msc",
"Windows Defender Firewall with Advanced Security",
true
],
[
"firewall.cpl",
"Firewall basic settings",
false
],
[
"ncpa.cpl",
"Network Connections",
true
],
[
"appwiz.cpl",
"Programs and Features",
false
],
[
"sysdm.cpl",
"System Properties",
false
],
[
"inetcpl.cpl",
"Internet Properties (proxy settings)",
false
],
[
"mstsc",
"Remote Desktop client",
true
],
[
"cmd",
"Command Prompt",
true
],
[
"powershell",
"PowerShell",
true
],
[
"winver",
"Windows version",
false
],
[
"dxdiag",
"DirectX diagnostics",
false
],
[
"control",
"Control Panel",
false
],
[
"explorer",
"File Explorer",
false
],
[
"osk",
"On-screen keyboard",
false
],
[
"shutdown /r /t 0",
"Restart now",
false
],
[
"calc / notepad / mspaint / charmap",
"Everyday apps",
false
]
]
}
]
};
