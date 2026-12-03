/* Networking line: CCNA-style basics with visuals.
   ATLAS.ports is shared by the port table, the port widgets and the chatbot. */
ATLAS.ports = [
  // [port, transport, name, group, plain meaning, what attackers look for, secure alternative]
  [20, 'TCP', 'FTP (data)', 'File transfer', 'Carries the actual files in FTP', 'Clear-text transfers', 'SFTP (22) / FTPS (990)'],
  [21, 'TCP', 'FTP (control)', 'File transfer', 'Log in and send FTP commands', 'Anonymous login, clear-text passwords, old vsftpd backdoor', 'SFTP (22) / FTPS (990)'],
  [22, 'TCP', 'SSH / SFTP / SCP', 'Remote access', 'Encrypted remote command line and file copy', 'Password brute force, weak keys', ''],
  [23, 'TCP', 'Telnet', 'Remote access', 'Old remote command line with NO encryption', 'Sniff passwords in clear text', 'SSH (22)'],
  [25, 'TCP', 'SMTP', 'Email', 'Servers sending email to each other', 'User enumeration (VRFY), open relay, spoofing', 'SMTP with STARTTLS / 465'],
  [49, 'TCP', 'TACACS+', 'Network services', 'Cisco device logins checked against a central server (AAA)', 'Weak shared keys', ''],
  [53, 'TCP/UDP', 'DNS', 'Network services', 'Turns names into IP addresses', 'Zone transfer, DNS tunnelling, amplification DDoS', 'DoT (853) / DoH (443)'],
  [67, 'UDP', 'DHCP server', 'Network services', 'Hands out IP addresses', 'DHCP starvation, rogue DHCP server', 'DHCP snooping on switches'],
  [68, 'UDP', 'DHCP client', 'Network services', 'The device asking for an IP', '', ''],
  [69, 'UDP', 'TFTP', 'File transfer', 'Tiny file transfer with no login (router configs, PXE boot)', 'Download device configs with no password', 'SCP / SFTP'],
  [80, 'TCP', 'HTTP', 'Web', 'Websites without encryption', 'SQLi, XSS, sniffing logins', 'HTTPS (443)'],
  [88, 'TCP/UDP', 'Kerberos', 'Windows & directory', 'Active Directory login tickets', 'Kerberoasting, AS-REP roasting, golden tickets', ''],
  [110, 'TCP', 'POP3', 'Email', 'Download email to one device', 'Clear-text logins', 'POP3S (995)'],
  [123, 'UDP', 'NTP', 'Network services', 'Keeps clocks in sync (logs need correct time!)', 'Amplification DDoS, info leaks', 'NTS / restricted servers'],
  [135, 'TCP', 'MS RPC', 'Windows & directory', 'Windows remote procedure calls', 'Enumeration, lateral movement', ''],
  [137, 'UDP', 'NetBIOS name', 'Windows & directory', 'Old Windows name lookups', 'nbtstat enumeration, NBT-NS poisoning', 'Disable NetBIOS'],
  [139, 'TCP', 'NetBIOS session', 'Windows & directory', 'Old Windows file sharing', 'Null sessions, share enumeration', 'SMB on 445 with signing'],
  [143, 'TCP', 'IMAP', 'Email', 'Read email that stays on the server', 'Clear-text logins', 'IMAPS (993)'],
  [161, 'UDP', 'SNMP', 'Monitoring & logs', 'Monitor and manage network devices', 'Default "public" community string leaks everything', 'SNMPv3'],
  [162, 'UDP', 'SNMP trap', 'Monitoring & logs', 'Devices push alerts to the monitor', '', 'SNMPv3'],
  [179, 'TCP', 'BGP', 'Network services', 'Routing between internet providers', 'BGP hijacking of IP ranges', 'RPKI'],
  [389, 'TCP/UDP', 'LDAP', 'Windows & directory', 'Query the directory (Active Directory users and groups)', 'Anonymous binds, AD enumeration', 'LDAPS (636)'],
  [443, 'TCP/UDP', 'HTTPS', 'Web', 'Encrypted websites (UDP 443 = HTTP/3 QUIC)', 'Web app bugs still work over HTTPS; weak TLS', ''],
  [445, 'TCP', 'SMB', 'Windows & directory', 'Windows file and printer sharing', 'EternalBlue (WannaCry), relay attacks, open shares', 'SMB signing, never expose to internet'],
  [465, 'TCP', 'SMTPS', 'Email', 'SMTP wrapped in TLS', '', ''],
  [500, 'UDP', 'IKE (IPsec VPN)', 'Remote access', 'Sets up IPsec VPN tunnels', 'VPN fingerprinting, aggressive mode PSK cracking', 'IKEv2 with certificates'],
  [514, 'UDP', 'Syslog', 'Monitoring & logs', 'Devices send logs to a log server/SIEM', 'Log injection, sniffing logs', 'Syslog over TLS (6514)'],
  [520, 'UDP', 'RIP', 'Network services', 'Old routing protocol', 'Route injection', 'OSPF / authenticated routing'],
  [587, 'TCP', 'SMTP submission', 'Email', 'Your email app sending mail (with STARTTLS)', 'Password spraying', ''],
  [636, 'TCP', 'LDAPS', 'Windows & directory', 'LDAP over TLS', '', ''],
  [853, 'TCP', 'DNS over TLS', 'Network services', 'Encrypted DNS', '', ''],
  [990, 'TCP', 'FTPS', 'File transfer', 'FTP over TLS', '', ''],
  [993, 'TCP', 'IMAPS', 'Email', 'IMAP over TLS', '', ''],
  [995, 'TCP', 'POP3S', 'Email', 'POP3 over TLS', '', ''],
  [1194, 'UDP', 'OpenVPN', 'Remote access', 'Popular open-source VPN', '', ''],
  [1433, 'TCP', 'MS SQL Server', 'Databases & apps', 'Microsoft database', 'Default "sa" password, xp_cmdshell', 'Firewall + strong auth'],
  [1514, 'TCP/UDP', 'Wazuh agent', 'Monitoring & logs', 'Wazuh agents send events to the manager (1515 = enrolment)', '', ''],
  [1521, 'TCP', 'Oracle DB', 'Databases & apps', 'Oracle database listener', 'TNS poisoning, default accounts', ''],
  [1812, 'UDP', 'RADIUS', 'Network services', 'Central login check for Wi-Fi (802.1X) and VPN', 'Weak shared secrets', ''],
  [2049, 'TCP', 'NFS', 'File transfer', 'Linux/Unix network file shares', 'World-readable exports', ''],
  [3306, 'TCP', 'MySQL / MariaDB', 'Databases & apps', 'Popular database', 'Weak root password, exposed to internet', ''],
  [3389, 'TCP', 'RDP', 'Remote access', 'Windows Remote Desktop', 'Brute force, BlueKeep; top ransomware entry point', 'VPN/gateway + MFA'],
  [4500, 'UDP', 'IPsec NAT-T', 'Remote access', 'IPsec VPN through NAT', '', ''],
  [5060, 'TCP/UDP', 'SIP', 'Databases & apps', 'VoIP phone calls (5061 = TLS)', 'Toll fraud, eavesdropping', 'SIP over TLS (5061)'],
  [5432, 'TCP', 'PostgreSQL', 'Databases & apps', 'Popular database', 'Weak passwords', ''],
  [5900, 'TCP', 'VNC', 'Remote access', 'Remote screen sharing', 'No or weak password', 'Tunnel over SSH/VPN'],
  [5985, 'TCP', 'WinRM (HTTP)', 'Remote access', 'Remote PowerShell (5986 = HTTPS)', 'Lateral movement with stolen creds (evil-winrm)', 'WinRM over HTTPS (5986)'],
  [6379, 'TCP', 'Redis', 'Databases & apps', 'In-memory database / cache', 'Often no password, remote code execution', ''],
  [8080, 'TCP', 'HTTP alternate', 'Web', 'Test sites, proxies, Tomcat', 'Admin panels with default creds', ''],
  [8443, 'TCP', 'HTTPS alternate', 'Web', 'Admin consoles, appliances', 'Exposed management interfaces', ''],
  [9200, 'TCP', 'Elasticsearch', 'Databases & apps', 'Search/log database (used by many SIEMs)', 'Open clusters leaking data', ''],
  [27017, 'TCP', 'MongoDB', 'Databases & apps', 'Document database', 'Exposed with no auth, ransom notes', ''],
  [51820, 'UDP', 'WireGuard', 'Remote access', 'Modern fast VPN', '', '']
];

ATLAS.section({
  id: 'net', code: 'LINE 1', color: 'teal', title: 'Networking (CCNA basics)', short: 'Networking',
  blurb: 'How networks really work, the CCNA way but without the heavy maths: devices, switching, routing, DHCP/DNS/ARP, NAT, ports, firewalls and Cisco commands.',
  lessons: [
  {
    id: 'network', title: 'How networks talk', tag: 'NET 1', level: 'Basic', time: '12 min',
    blocks: [
      { type: 'lead', text: 'A network is a **postal system for computers**. Every house has an address (IP address), letters are cut into small envelopes (packets), post offices pick the route (routers), and the local postman knows every door on the street (switch).' },
      { type: 'widget', name: 'netmap' },
      { type: 'cards', title: 'The words you will hear daily', k: 'from your notes', items: [
        ['🖥', 'Node', 'Any device on the network: laptop, phone, printer, router, smart TV.'],
        ['📜', 'Protocol', 'An agreed set of rules for talking. HTTP for web pages, SMTP for email, DNS for names.'],
        ['🏠', 'IP address', 'The device\'s address, like `192.168.1.10`. Needed to send anything to it.'],
        ['🏷', 'MAC address', 'A hardware ID burned into the network card, like `3c:22:fb:9a:10:4e`. Used inside the local network.'],
        ['📖', 'DNS', 'The internet\'s phonebook. Turns `google.com` into an IP address.'],
        ['🎟', 'DHCP', 'Automatically hands out IP addresses when you join Wi-Fi, like a hotel reception giving room numbers.'],
        ['🔀', 'Router', 'Connects different networks (your home to the internet) and picks the route.'],
        ['🔌', 'Switch', 'Connects devices inside one network and sends each frame only to the right port.'],
        ['🧱', 'Firewall', 'A security guard that allows or blocks traffic based on rules.'],
        ['🚪', 'Port', 'A numbered door on a device. Web = 80/443, SSH = 22. One IP, 65,535 doors.']
      ] },
      { type: 'table', title: 'Network sizes', head: ['Type', 'Covers', 'Everyday example'], rows: [
        ['PAN', 'A few metres', 'Phone + Bluetooth earbuds'],
        ['LAN', 'A home, office or building', 'Your home Wi-Fi'],
        ['WLAN', 'A LAN without cables', 'Office Wi-Fi'],
        ['MAN', 'A city', 'A city-wide cable network'],
        ['WAN', 'Countries / the world', 'The internet, a bank linking all branches'],
        ['VPN', 'A private tunnel over the internet', 'Working from home into the office network']
      ] },
      { type: 'cards', title: 'Topologies (how devices are wired)', items: [
        ['⭐', 'Star', 'Everything plugs into one switch. Most offices today. If the switch dies, all go down.'],
        ['🚌', 'Bus', 'One shared cable. Old, one break kills it.'],
        ['💍', 'Ring', 'Each device passes data to the next in a circle.'],
        ['🕸', 'Mesh', 'Many links between devices. Expensive but survives failures (the internet core, mesh Wi-Fi).'],
        ['🌳', 'Tree / hierarchical', 'Stars connected to bigger stars. Cisco calls it access → distribution → core.']
      ] },
      { type: 'steps', title: 'What happens when you open google.com', items: [
        ['DHCP', 'Your laptop already got an IP, gateway and DNS server from the router.'],
        ['DNS lookup', 'Asks "what is the IP of google.com?" and gets `142.250.x.x`.'],
        ['ARP', 'Finds the MAC address of the router (default gateway).'],
        ['TCP handshake', 'SYN → SYN/ACK → ACK on port 443.'],
        ['TLS', 'Both sides agree on encryption keys (the padlock).'],
        ['HTTP request', '`GET /` travels in packets through many routers.'],
        ['Response', 'The page comes back and your browser draws it.']
      ] },
      { type: 'term', title: 'See it on your own laptop', host: 'kali@lab: ~', lines: [
        ['ip a', '2: eth0: inet 192.168.1.15/24 ... link/ether 08:00:27:aa:bb:cc', 'Your IP (`192.168.1.15`) and MAC. On Windows use `ipconfig /all`.'],
        ['ip route', 'default via 192.168.1.1 dev eth0', 'Your default gateway: the router that leads everywhere else.'],
        ['ping -c 2 google.com', '64 bytes from 142.250.183.14: icmp_seq=1 ttl=117 time=21 ms', 'Is it reachable? `ttl` and `time` hint at distance.'],
        ['nslookup google.com', 'Address: 142.250.183.14', 'DNS turned the name into an IP.'],
        ['traceroute google.com', ' 1  192.168.1.1  2 ms\n 2  10.24.0.1  8 ms ...', 'Every router (hop) on the way. Windows: `tracert`.']
      ] }
    ],
    quiz: [
      { q: 'Which device connects your home network to the internet?', o: ['Switch', 'Router', 'Hub', 'Printer'], a: 1, why: 'Routers join different networks. Switches connect devices inside one network.' },
      { q: 'What does DNS do?', o: ['Encrypts traffic', 'Gives out IP addresses', 'Turns names into IP addresses', 'Blocks attacks'], a: 2, why: 'DNS = phonebook. DHCP is the one that gives out IPs.' },
      { q: 'MAC addresses are mainly used…', o: ['Across the internet', 'Inside the local network', 'Only by Apple devices', 'For passwords'], a: 1, why: 'Switches forward frames by MAC inside a LAN; routers use IPs between networks.' }
    ]
  },
  {
    id: 'osi', title: 'OSI & TCP/IP models', tag: 'NET 2', level: 'Basic', time: '15 min', mock: 'core',
    blocks: [
      { type: 'lead', text: 'Sending data is like **sending a gift abroad**: you write a card (application), wrap it (presentation), agree a delivery slot (session), pack it in numbered boxes (transport), write the address (network), hand it to the local courier (data link), and the truck drives on the road (physical). The receiver unpacks in reverse.' },
      { type: 'widget', name: 'osi' },
      { type: 'widget', name: 'encap' },
      { type: 'table', title: 'OSI vs TCP/IP (the one the internet actually uses)', head: ['TCP/IP layer', 'OSI layers it covers', 'Data is called (PDU)', 'Address used', 'Device'], rows: [
        ['Application', '7, 6, 5', 'Data / message', 'URL, domain', 'Proxy, WAF'],
        ['Transport', '4', 'Segment (TCP) / datagram (UDP)', 'Port number', 'Firewall rules'],
        ['Internet', '3', 'Packet', 'IP address', 'Router'],
        ['Network access', '2, 1', 'Frame / bits', 'MAC address', 'Switch, cable, Wi-Fi']
      ] },
      { type: 'vs', title: 'TCP vs UDP', a: { h: 'TCP: registered post', items: ['Handshake first (SYN, SYN/ACK, ACK)', 'Every piece numbered, confirmed, resent if lost', 'Slower but reliable', 'Web, email, SSH, file transfer'] }, b: { h: 'UDP: shouting across a room', items: ['No handshake, just send', 'No guarantee it arrives', 'Fast, low delay', 'DNS, video calls, gaming, streaming, VoIP'] } },
      { type: 'widget', name: 'handshake' },
      { type: 'table', title: 'TCP flags (Nmap plays with these)', head: ['Flag', 'Meaning', 'Plain English'], rows: [
        ['SYN', 'Synchronize', '"Can we talk?"'], ['ACK', 'Acknowledge', '"Got it."'], ['FIN', 'Finish', '"I\'m done, goodbye."'], ['RST', 'Reset', '"Hang up now / nobody here."'], ['PSH', 'Push', '"Deliver this right away."'], ['URG', 'Urgent', '"This part is urgent."']
      ] },
      { type: 'exam', items: ['Switch = Layer 2, Router = Layer 3, Hub = Layer 1.', 'ARP links Layer 3 (IP) to Layer 2 (MAC). ARP poisoning is a Layer 2 attack.', 'Xmas scan sets **FIN, PSH, URG** together.', 'PDUs top to bottom: data → segment → packet → frame → bits.'] }
    ],
    quiz: [
      { q: 'At which OSI layer do routers work?', o: ['Layer 1', 'Layer 2', 'Layer 3', 'Layer 7'], a: 2, why: 'Routers read IP addresses, which live on the Network layer (3).' },
      { q: 'Which uses UDP by default?', o: ['SSH', 'HTTPS (HTTP/1.1 and 2)', 'DNS lookups', 'FTP'], a: 2, why: 'Normal DNS queries use UDP 53 (TCP 53 is used for zone transfers and large replies).' },
      { q: 'What is the PDU at Layer 2 called?', o: ['Segment', 'Packet', 'Frame', 'Bit'], a: 2, why: 'Data link layer wraps packets into frames with MAC addresses.' }
    ]
  },
  {
    id: 'ip', title: 'IP addresses & subnets', tag: 'NET 3', level: 'Basic', time: '18 min',
    blocks: [
      { type: 'lead', text: 'An IP address is like **"Flat 12, Block B, Green Apartments"**. The first part (network) says which building, the last part (host) says which flat. The **subnet mask** tells you where the building part ends.' },
      { type: 'cards', title: 'Kinds of IP addresses', items: [
        ['🔢', 'IPv4', 'Four numbers 0-255: `192.168.1.10`. 32 bits, about 4.3 billion addresses, which ran out.'],
        ['🔣', 'IPv6', '128 bits in hex: `2001:db8::1`. Practically unlimited. Attackers love forgotten IPv6.'],
        ['🏠', 'Private (RFC 1918)', '`10.0.0.0/8`, `172.16.0.0/12`, `192.168.0.0/16`. Used inside homes and offices, not routed on the internet.'],
        ['🌍', 'Public', 'Your router\'s internet-facing address. Find it by searching "what is my IP".'],
        ['🔁', 'Loopback', '`127.0.0.1` (IPv6 `::1`) = "this computer itself", also called localhost.'],
        ['🆘', 'APIPA', '`169.254.x.x` = the device asked DHCP for an IP and nobody answered. A troubleshooting clue.'],
        ['📢', 'Broadcast', 'The last address of a subnet, e.g. `192.168.1.255`: a message to everyone on that LAN.'],
        ['📡', 'Multicast', '`224.0.0.0`-`239.255.255.255`: one sender, many chosen listeners (OSPF uses 224.0.0.5).']
      ] },
      { type: 'steps', title: 'How a mask splits an address', items: [
        ['Write the IP in binary', '`192.168.1.77` = 11000000.10101000.00000001.01001101'],
        ['Write the mask', '/24 = 24 ones: 11111111.11111111.11111111.00000000'],
        ['AND them', 'Where the mask has 1, keep the IP bit → network `192.168.1.0`'],
        ['The rest is hosts', '8 host bits → 2^8 = 256 addresses, 254 usable']
      ] },
      { type: 'widget', name: 'subnet' },
      { type: 'table', title: 'CIDR cheat sheet', head: ['CIDR', 'Mask', 'Usable hosts', 'Block size', 'Typical use'], rows: [
        ['/8', '255.0.0.0', '16,777,214', '—', 'Huge company (10.0.0.0/8)'], ['/16', '255.255.0.0', '65,534', '—', 'Campus'], ['/24', '255.255.255.0', '254', '256', 'Home or one office floor'], ['/25', '255.255.255.128', '126', '128', 'Half a /24'], ['/26', '255.255.255.192', '62', '64', 'Small department'], ['/27', '255.255.255.224', '30', '32', 'Small team'], ['/28', '255.255.255.240', '14', '16', 'Server group'], ['/30', '255.255.255.252', '2', '4', 'Link between two routers'], ['/32', '255.255.255.255', '1', '1', 'One single host']
      ] },
      { type: 'note', text: '**Quick formula:** usable hosts = 2^(32 − CIDR) − 2. The block size (256 − last mask number) tells you where subnets start: /26 → blocks of 64 → subnets start at .0, .64, .128, .192.' },
      { type: 'widget', name: 'subquiz' },
      { type: 'cards', title: 'IPv6 in 60 seconds', items: [
        ['✂️', 'Shortening', '`2001:0db8:0000:0000:0000:0000:0000:0001` → `2001:db8::1`. Drop leading zeros; `::` replaces one run of zero groups.'],
        ['🏘', 'Link-local', '`fe80::/10` is auto-created on every interface, like APIPA but normal.'],
        ['🌐', 'Global unicast', '`2000::/3`: public IPv6 addresses.'],
        ['🛡', 'Security angle', 'IPv6 is often ON by default but not monitored. Firewalls and SIEM rules must cover it too.']
      ] }
    ],
    quiz: [
      { q: 'Which is a private IP address?', o: ['8.8.8.8', '172.20.5.4', '142.250.1.1', '1.1.1.1'], a: 1, why: '172.16.0.0 to 172.31.255.255 is a private range.' },
      { q: 'How many usable hosts in a /27?', o: ['32', '30', '28', '62'], a: 1, why: '2^5 = 32, minus network and broadcast = 30.' },
      { q: 'A PC shows 169.254.33.10. What happened?', o: ['It got a public IP', 'DHCP failed, it self-assigned (APIPA)', 'It is hacked', 'It uses IPv6'], a: 1, why: 'APIPA addresses appear when no DHCP server answers.' }
    ]
  },
  {
    id: 'net-switch', title: 'Switching: MAC tables & VLANs', tag: 'NET 4', level: 'Core', time: '15 min',
    blocks: [
      { type: 'lead', text: 'A switch is a **smart office receptionist**. The first time someone speaks, she writes down which desk (port) their voice came from. Next time a letter arrives for them, she walks it straight to that desk instead of shouting it to the whole office.' },
      { type: 'widget', name: 'macsw' },
      { type: 'vs', title: 'Hub vs switch', a: { h: 'Hub (Layer 1, old)', items: ['Repeats every bit to every port', 'Everyone hears everything (easy sniffing)', 'One big collision domain', 'Basically extinct'] }, b: { h: 'Switch (Layer 2)', items: ['Learns MAC → port in its MAC (CAM) table', 'Sends frames only to the right port', 'Each port = its own collision domain', 'Still floods broadcasts and unknown MACs'] } },
      { type: 'cards', title: 'VLANs: many networks in one switch', items: [
        ['🏢', 'What', 'A VLAN splits one physical switch into separate virtual switches. HR on VLAN 10, Guests on VLAN 20, Cameras on VLAN 30.'],
        ['🔒', 'Why security loves it', 'A hacked guest laptop can\'t talk directly to HR PCs. Traffic between VLANs must go through a router/firewall where rules apply.'],
        ['🔗', 'Access port', 'Belongs to ONE VLAN. Where PCs plug in.'],
        ['🚚', 'Trunk port', 'Carries MANY VLANs between switches, each frame tagged with its VLAN number (802.1Q tag).'],
        ['🔁', 'Native VLAN', 'The one VLAN sent untagged on a trunk. Leaving it as VLAN 1 enables VLAN hopping.'],
        ['📣', 'Broadcast domain', 'Each VLAN is its own broadcast domain. Routers and VLANs stop broadcasts; switches alone do not.']
      ] },
      { type: 'term', title: 'Cisco switch commands', host: 'SW1#', lines: [
        ['show mac address-table', 'Vlan  Mac Address       Type     Ports\n  10  0050.7966.6801  DYNAMIC  Fa0/1\n  10  0050.7966.6802  DYNAMIC  Fa0/2', 'What the switch has learned.'],
        ['show vlan brief', 'VLAN Name    Status  Ports\n10   HR      active  Fa0/1, Fa0/2\n20   GUEST   active  Fa0/3', 'Which port is in which VLAN.'],
        ['show interfaces trunk', 'Port   Mode  Encapsulation  Status    Native vlan\nGi0/1  on    802.1q         trunking  99', 'Trunks and their native VLAN.']
      ] },
      { type: 'cards', title: 'STP: stopping loops', items: [
        ['🌀', 'The problem', 'Two cables between switches = broadcasts loop forever and melt the network (a broadcast storm).'],
        ['🌲', 'Spanning Tree Protocol', 'Switches elect a root bridge and block redundant ports, unblocking them only if the main link fails.'],
        ['🛡', 'BPDU Guard', 'Shuts a PC port if someone plugs in a rogue switch sending STP messages.']
      ] },
      { type: 'table', title: 'Layer 2 attacks and the switch feature that stops each', head: ['Attack', 'What happens', 'Defence on the switch'], rows: [
        ['MAC flooding', 'Fill the MAC table so the switch floods everything like a hub', 'Port security (max MACs per port)'],
        ['ARP poisoning', 'Claim to be the gateway, become man-in-the-middle', 'Dynamic ARP Inspection (DAI)'],
        ['Rogue DHCP', 'Hand out your own gateway/DNS', 'DHCP snooping (trusted ports only)'],
        ['VLAN hopping', 'Double-tag frames or pretend to be a trunk', 'Disable DTP auto-trunking, unused native VLAN'],
        ['STP manipulation', 'Become the root bridge to see traffic', 'BPDU Guard, Root Guard'],
        ['MAC spoofing', 'Copy a trusted device\'s MAC', '802.1X port authentication (NAC)']
      ] },
      { type: 'exam', items: ['A switch makes forwarding decisions using **destination MAC**; it learns using **source MAC**.', 'Unknown unicast and broadcast frames are **flooded** out every port except the one they came in on.', '802.1Q is the VLAN tagging standard.'] }
    ],
    quiz: [
      { q: 'A switch learns MAC addresses from the…', o: ['Destination MAC', 'Source MAC', 'IP address', 'Port number'], a: 1, why: 'It records "this source MAC lives on this port".' },
      { q: 'What does a switch do with a frame for an unknown MAC?', o: ['Drops it', 'Floods it to all other ports', 'Sends it to the router', 'Asks DNS'], a: 1, why: 'Unknown unicast is flooded until the switch learns where that MAC lives.' },
      { q: 'Which feature stops MAC flooding?', o: ['DHCP snooping', 'Port security', 'NAT', 'STP'], a: 1, why: 'Port security limits how many MACs a port can learn.' }
    ]
  },
  {
    id: 'net-route', title: 'Routing: how packets find their way', tag: 'NET 5', level: 'Core', time: '15 min',
    blocks: [
      { type: 'lead', text: 'Routing is **asking for directions at every junction**. Each router only knows "for that area, go this way", and for everywhere it doesn\'t know, it uses a **default route**: "if unsure, take the highway to the internet".' },
      { type: 'cards', title: 'Key ideas', items: [
        ['🚪', 'Default gateway', 'The router your device sends everything to when the destination is not on its own subnet. Usually `x.x.x.1`.'],
        ['🗺', 'Routing table', 'The router\'s list of known networks and which way (next hop / interface) to send packets for each.'],
        ['🎯', 'Longest prefix match', 'If several routes match, the most specific wins: /24 beats /16 beats /0.'],
        ['⏳', 'TTL', 'Each router lowers the packet\'s Time To Live by 1. At 0 it is dropped. Stops packets looping forever; traceroute uses this trick.']
      ] },
      { type: 'widget', name: 'route' },
      { type: 'table', title: 'Where routes come from', head: ['Type', 'Code in Cisco', 'How it works', 'Admin distance'], rows: [
        ['Connected', 'C', 'Networks directly plugged into the router', '0'],
        ['Static', 'S', 'An admin typed it in: `ip route 10.0.0.0 255.0.0.0 192.168.1.254`', '1'],
        ['Default (static)', 'S*', 'The catch-all 0.0.0.0/0 route', '1'],
        ['EIGRP', 'D', 'Cisco\'s advanced distance-vector protocol', '90'],
        ['OSPF', 'O', 'Link-state: every router learns the full map, picks the cheapest path (cost based on bandwidth)', '110'],
        ['RIP', 'R', 'Old distance-vector, counts hops (max 15)', '120'],
        ['BGP', 'B', 'Routes between internet providers / companies (eBGP 20)', '20 / 200']
      ] },
      { type: 'note', text: '**Administrative distance (AD)** = how much a router trusts a source. Lower wins when two protocols offer the same network. Remember: Connected 0, Static 1, eBGP 20, EIGRP 90, OSPF 110, RIP 120.' },
      { type: 'term', title: 'Watch routing in action', lines: [
        ['traceroute -n 8.8.8.8', ' 1  192.168.1.1   1.2 ms\n 2  10.24.0.1     7.9 ms\n 3  72.14.194.18  18.4 ms\n 4  8.8.8.8       21.0 ms', 'Each line is a router. Traceroute sends packets with TTL 1, 2, 3… and each router that drops one reveals itself.'],
        ['ip route', 'default via 192.168.1.1 dev eth0\n192.168.1.0/24 dev eth0 proto kernel scope link', 'Your laptop\'s tiny routing table: local subnet + default gateway.'],
        ['route print', '0.0.0.0  0.0.0.0  192.168.1.1  192.168.1.20  25', 'Same on Windows.']
      ] },
      { type: 'defend', title: 'Routing and security', items: ['Authenticate routing protocols (OSPF/EIGRP authentication) so attackers can\'t inject fake routes.', 'Filter which routes you accept and send; RPKI for BGP.', 'Block ICMP redirects from untrusted sources.', 'Watch for unexpected changes to the default gateway on endpoints (a man-in-the-middle sign).'] },
      { type: 'exam', items: ['Routers separate broadcast domains.', 'OSPF uses IP protocol 89 (no TCP/UDP port); BGP uses TCP 179; RIP uses UDP 520.', 'The default route is written 0.0.0.0/0.'] }
    ],
    quiz: [
      { q: 'A router has routes to 10.0.0.0/8 and 10.20.0.0/16. A packet for 10.20.5.9 uses…', o: ['10.0.0.0/8', '10.20.0.0/16', 'Both', 'The default route'], a: 1, why: 'Longest prefix match: /16 is more specific.' },
      { q: 'What does TTL stop?', o: ['Sniffing', 'Packets looping forever', 'DNS spoofing', 'Port scans'], a: 1, why: 'Each hop subtracts 1; at zero the packet dies.' },
      { q: 'Which has the lowest administrative distance?', o: ['OSPF', 'RIP', 'Static route', 'EIGRP'], a: 2, why: 'Static = 1 (only connected, 0, is lower).' }
    ]
  },
  {
    id: 'net-helpers', title: 'DHCP, DNS & ARP: the helpers', tag: 'NET 6', level: 'Core', time: '15 min', mock: 'core',
    blocks: [
      { type: 'lead', text: 'Three quiet helpers make every network work: **DHCP** gives you an address when you walk in, **DNS** looks up names in the phonebook, and **ARP** shouts "who has this IP?" on the local network to find the right MAC. All three trust blindly, which is why attackers love them.' },
      { type: 'widget', name: 'dora' },
      { type: 'table', title: 'DNS record types', head: ['Record', 'Means', 'Example', 'Security angle'], rows: [
        ['A', 'Name → IPv4', 'shop.com → 203.0.113.10', 'Points to the real server'],
        ['AAAA', 'Name → IPv6', 'shop.com → 2001:db8::10', 'Forgotten IPv6 hosts'],
        ['CNAME', 'Alias to another name', 'www → shop.com', 'Subdomain takeover if target is abandoned'],
        ['MX', 'Mail server for the domain', '10 mail.shop.com', 'Phishing targets, spoofing'],
        ['NS', 'Which servers are authoritative', 'ns1.shop.com', 'Zone transfer target'],
        ['TXT', 'Free text (SPF, DKIM, verification)', 'v=spf1 include:_spf.google.com -all', 'Email security settings'],
        ['PTR', 'IP → name (reverse DNS)', '203.0.113.10 → shop.com', 'Who owns an attacking IP?'],
        ['SOA', 'Zone owner and timers', 'serial, refresh', 'Recon detail']
      ] },
      { type: 'steps', title: 'DNS resolution step by step', items: [
        ['Cache', 'Browser and OS check if they already know the answer'],
        ['Resolver', 'Ask the configured DNS server (router, ISP, 8.8.8.8, 1.1.1.1)'],
        ['Root', 'Root server: "ask the .com servers"'],
        ['TLD', '.com server: "ask ns1.google.com"'],
        ['Authoritative', 'Google\'s server gives the IP'],
        ['Cache it', 'Answer is cached for its TTL (e.g. 300 seconds)']
      ] },
      { type: 'term', title: 'Try them', lines: [
        ['dig +short shop.example A', '203.0.113.10', 'A record.'],
        ['dig example.com MX +short', '10 mail.example.com.', 'Mail server.'],
        ['nslookup -type=txt example.com', '"v=spf1 -all"', 'SPF policy in a TXT record.'],
        ['arp -a', '? (192.168.1.1) at 3c:22:fb:9a:10:4e [ether] on eth0', 'Your ARP cache: which MAC belongs to the router\'s IP.'],
        ['sudo dhclient -v eth0', 'DHCPDISCOVER ... DHCPOFFER ... DHCPREQUEST ... DHCPACK of 192.168.1.15', 'Watch DORA happen (Linux).']
      ] },
      { type: 'table', title: 'Each helper, its attack, its defence', head: ['Helper', 'Attack', 'Defence'], rows: [
        ['DHCP', 'Starvation + rogue DHCP server (makes attacker the gateway)', 'DHCP snooping'],
        ['ARP', 'ARP poisoning / spoofing (man-in-the-middle)', 'Dynamic ARP Inspection, static ARP for critical hosts'],
        ['DNS', 'Spoofing / cache poisoning, tunnelling, zone transfer', 'DNSSEC, restricted zone transfers, DNS monitoring, DoH/DoT']
      ] }
    ],
    quiz: [
      { q: 'DHCP steps in order are…', o: ['Offer, Discover, Ack, Request', 'Discover, Offer, Request, Ack', 'Request, Offer, Discover, Ack', 'Discover, Request, Offer, Ack'], a: 1, why: 'D-O-R-A: Discover, Offer, Request, Acknowledge.' },
      { q: 'Which DNS record lists a domain\'s mail server?', o: ['A', 'MX', 'PTR', 'CNAME'], a: 1, why: 'MX = Mail eXchanger.' },
      { q: 'ARP maps…', o: ['Names to IPs', 'IPs to MACs', 'Ports to services', 'MACs to names'], a: 1, why: 'Address Resolution Protocol finds the MAC for an IP on the local network.' }
    ]
  },
  {
    id: 'net-nat', title: 'NAT, PAT & port forwarding', tag: 'NET 7', level: 'Core', time: '10 min',
    blocks: [
      { type: 'lead', text: 'NAT is the **office receptionist with one phone number**. All staff (private IPs) call out through her; she notes who called whom, so when the reply comes back she knows which desk to transfer it to. Strangers who call in without being expected get nowhere.' },
      { type: 'widget', name: 'nat' },
      { type: 'table', title: 'Types of NAT', head: ['Type', 'How', 'Example'], rows: [
        ['Static NAT', 'One private IP ↔ one public IP, permanently', 'A web server always reachable at 203.0.113.20'],
        ['Dynamic NAT', 'Private IPs borrow from a pool of public IPs', 'Old enterprise setups'],
        ['PAT / NAT overload', 'Many private IPs share ONE public IP, told apart by port numbers', 'Every home router'],
        ['Port forwarding', 'Inbound traffic to a public port is sent to one inside host', '`203.0.113.5:8080` → `192.168.1.20:80`'],
        ['CGNAT', 'Your ISP NATs you again in their network (100.64.0.0/10)', 'Mobile data, many broadband ISPs']
      ] },
      { type: 'cards', title: 'Security angle', items: [
        ['🙅', 'NAT is not a firewall', 'It blocks unsolicited inbound connections as a side effect, but it doesn\'t inspect anything. You still need a firewall.'],
        ['🚪', 'Port forwards = open doors', 'Every forwarded port (RDP 3389, cameras, NAS) is reachable by the whole internet. Shodan finds them in hours.'],
        ['🔍', 'Investigations', 'In logs, many users appear as ONE public IP. You need the NAT table / firewall logs with ports and timestamps to find the real device.'],
        ['📡', 'UPnP', 'Lets devices open port forwards automatically. Convenient for gaming, dangerous for security. Turn it off.']
      ] },
      { type: 'exam', items: ['PAT = Port Address Translation = NAT overload.', 'Inside local (private), inside global (public) are Cisco\'s NAT address names.'] }
    ],
    quiz: [
      { q: 'Many home devices share one public IP using…', o: ['Static NAT', 'PAT (NAT overload)', 'DNS', 'VLANs'], a: 1, why: 'PAT tells sessions apart by source port.' },
      { q: 'A SOC sees an attack from your company\'s single public IP. How do you find the real PC?', o: ['You can\'t', 'Check NAT/firewall logs with time and source port', 'Ask DNS', 'Reboot the router'], a: 1, why: 'The translation logs map public IP:port back to the private host.' }
    ]
  },
  {
    id: 'net-ports', title: 'Key protocols & port numbers', tag: 'NET 8', level: 'Basic', time: '15 min', mock: 'core',
    blocks: [
      { type: 'lead', text: 'If an IP address is a building, **ports are the numbered doors**. Each service waits behind its usual door: web on 443, SSH on 22, Remote Desktop on 3389. Knowing the doors by heart lets you read scans, firewall rules and alerts instantly. Interviews always ask a few.' },
      { type: 'widget', name: 'portgrid' },
      { type: 'widget', name: 'ports' },
      { type: 'table', title: 'Insecure → secure pairs (very common interview question)', head: ['Old / clear-text', 'Use instead', 'Why'], rows: [
        ['Telnet 23', 'SSH 22', 'Encrypts the session and passwords'],
        ['HTTP 80', 'HTTPS 443', 'TLS encryption'],
        ['FTP 21', 'SFTP 22 / FTPS 990', 'Encrypted file transfer'],
        ['POP3 110 / IMAP 143', 'POP3S 995 / IMAPS 993', 'Encrypted mail login'],
        ['SNMP v1/v2c 161', 'SNMPv3 161', 'Authentication + encryption'],
        ['LDAP 389', 'LDAPS 636', 'Encrypted directory queries'],
        ['DNS 53', 'DoT 853 / DoH 443', 'Private DNS queries'],
        ['Syslog 514', 'Syslog over TLS 6514', 'Logs can\'t be read or altered in transit']
      ] },
      { type: 'table', title: 'IP protocol numbers (not ports!)', head: ['Protocol', 'Number', 'Used for'], rows: [
        ['ICMP', '1', 'Ping, traceroute, "destination unreachable"'], ['TCP', '6', 'Reliable connections'], ['UDP', '17', 'Fast connectionless traffic'], ['GRE', '47', 'Tunnels'], ['ESP', '50', 'IPsec encryption'], ['AH', '51', 'IPsec authentication'], ['OSPF', '89', 'Routing protocol']
      ] },
      { type: 'widget', name: 'portquiz' },
      { type: 'cards', title: 'Port ranges', items: [
        ['🏛', '0-1023: well-known', 'Classic services. On Linux only root can listen here.'],
        ['🏢', '1024-49151: registered', 'Apps register them: 3306 MySQL, 3389 RDP, 8080.'],
        ['🎲', '49152-65535: dynamic', 'Random source ports your device picks for outgoing connections.']
      ] }
    ],
    quiz: [
      { q: 'SMB file sharing (WannaCry\'s target) uses…', o: ['TCP 139 only', 'TCP 445', 'UDP 161', 'TCP 3389'], a: 1, why: 'Modern SMB runs directly on TCP 445.' },
      { q: 'Secure replacement for Telnet?', o: ['FTP', 'SSH', 'SNMP', 'RDP'], a: 1, why: 'SSH (22) encrypts the session.' },
      { q: 'Which is UDP?', o: ['SSH 22', 'SNMP 161', 'HTTPS 443 (HTTP/1.1)', 'RDP 3389'], a: 1, why: 'SNMP, DHCP, TFTP, NTP and syslog are classic UDP services.' }
    ]
  },
  {
    id: 'net-sec', title: 'Firewalls, ACLs & VPNs', tag: 'NET 9', level: 'Core', time: '15 min',
    blocks: [
      { type: 'lead', text: 'An **ACL (access control list)** is the guest list at a club door. The bouncer reads it **top to bottom** and acts on the **first line that matches**. If your name isn\'t on any line, there is an invisible last line: "everyone else: not allowed in".' },
      { type: 'widget', name: 'acl' },
      { type: 'vs', title: 'Standard vs extended ACL (Cisco)', a: { h: 'Standard (1-99, 1300-1999)', items: ['Checks **source IP only**', 'Place close to the destination', 'Simple but blunt'] }, b: { h: 'Extended (100-199, 2000-2699)', items: ['Checks source, destination, protocol and port', 'Place close to the source', 'Precise: "allow only HTTPS to the web server"'] } },
      { type: 'cards', title: 'Security building blocks on a network', items: [
        ['🧱', 'Firewall', 'Allows/blocks traffic by rules. Stateful firewalls remember connections, so replies come back in automatically.'],
        ['🔐', 'VPN', 'An encrypted tunnel. **Site-to-site** joins two offices; **remote access** joins one laptop to the office.'],
        ['🛂', 'Proxy', 'Makes web requests on users\' behalf; filters sites, logs who visited what.'],
        ['⚖️', 'Load balancer', 'Spreads users across several servers; often also terminates TLS.'],
        ['🚨', 'IDS / IPS', 'Watches for attack patterns; IPS can block inline.'],
        ['🪪', 'NAC / 802.1X', 'A device must authenticate (via RADIUS) before the switch port or Wi-Fi lets it in.'],
        ['🗂', 'Segmentation', 'Separate zones (users, servers, DMZ, OT) so one compromise doesn\'t spread.'],
        ['✅', 'Zero Trust', 'Never trust the network location; verify user + device for every request.']
      ] },
      { type: 'table', title: 'VPN types', head: ['Type', 'Works at', 'Notes'], rows: [
        ['IPsec', 'Layer 3', 'Site-to-site standard. IKE on UDP 500/4500, ESP protocol 50'],
        ['SSL/TLS VPN', 'Layer 4-7', 'Remote access through a browser/agent (FortiClient, AnyConnect). Frequently exploited when unpatched'],
        ['WireGuard', 'Layer 3', 'Modern, simple, fast (UDP 51820)'],
        ['OpenVPN', 'Layer 3/2', 'Open source, TLS based']
      ] },
      { type: 'table', title: 'Wi-Fi standards (quick map)', head: ['Name', 'Standard', 'Band'], rows: [
        ['Wi-Fi 4', '802.11n', '2.4 / 5 GHz'], ['Wi-Fi 5', '802.11ac', '5 GHz'], ['Wi-Fi 6 / 6E', '802.11ax', '2.4 / 5 / 6 GHz'], ['Wi-Fi 7', '802.11be', '2.4 / 5 / 6 GHz']
      ] },
      { type: 'exam', items: ['Every ACL ends with an **implicit deny any**.', 'Order matters: put specific rules above general ones.', 'One ACL per interface, per direction, per protocol.'] }
    ],
    quiz: [
      { q: 'A packet matches no line in an ACL. What happens?', o: ['Allowed', 'Denied by the implicit deny', 'Sent to the admin', 'Logged and allowed'], a: 1, why: 'Every ACL ends with an invisible deny any.' },
      { q: 'Which ACL can filter by destination port?', o: ['Standard', 'Extended', 'Both', 'Neither'], a: 1, why: 'Only extended ACLs look at protocol and ports.' },
      { q: 'Joining two office networks permanently over the internet uses a…', o: ['Remote-access VPN', 'Site-to-site VPN', 'Proxy', 'VLAN'], a: 1, why: 'Site-to-site VPNs connect whole networks.' }
    ]
  },
  {
    id: 'net-cli', title: 'Cisco commands & troubleshooting', tag: 'NET 10', level: 'Core', time: '15 min',
    blocks: [
      { type: 'lead', text: 'Cisco devices are configured by typing, like a **very strict restaurant kitchen**: you need the right room (mode) before you can cook (configure). Troubleshooting is the same in every network: start at the cable and work your way up the layers.' },
      { type: 'cards', title: 'IOS modes (the rooms)', items: [
        ['👀', 'User EXEC `R1>`', 'Look, don\'t touch. Basic `ping`, `show`.'],
        ['🔑', 'Privileged EXEC `R1#`', 'After `enable`. All `show` commands, `copy`, `reload`.'],
        ['🛠', 'Global config `R1(config)#`', 'After `configure terminal`. Change device-wide settings.'],
        ['🔌', 'Interface config `R1(config-if)#`', 'After `interface g0/0`. IP address, shutdown/no shutdown.']
      ] },
      { type: 'widget', name: 'ios' },
      { type: 'table', title: 'The show commands that solve 80% of problems', head: ['Command', 'Answers'], rows: [
        ['`show ip interface brief`', 'Which interfaces are up, with which IP?'],
        ['`show running-config`', 'The current configuration (in memory)'],
        ['`show ip route`', 'Which networks the router knows'],
        ['`show vlan brief`', 'Which switch ports are in which VLAN'],
        ['`show mac address-table`', 'Which MAC lives on which switch port'],
        ['`show interfaces`', 'Errors, speed, duplex on each port'],
        ['`show cdp neighbors`', 'Which Cisco devices are plugged in next to me'],
        ['`copy running-config startup-config`', 'SAVE, or everything is lost at reboot']
      ] },
      { type: 'steps', title: 'Troubleshooting bottom-up ("can\'t reach the website")', items: [
        ['Physical', 'Cable in? Wi-Fi connected? Link light on?'],
        ['IP config', '`ipconfig` / `ip a`: valid IP? (169.254 = DHCP failed)'],
        ['Gateway', '`ping 192.168.1.1`: can I reach my router?'],
        ['Internet by IP', '`ping 8.8.8.8`: routing works?'],
        ['DNS', '`nslookup google.com`: names resolve?'],
        ['Port/app', '`Test-NetConnection site -Port 443` / `curl -I`: is the service up or blocked?']
      ] },
      { type: 'defend', title: 'Hardening a Cisco device (CCNA security basics)', items: ['`enable secret` (hashed) instead of `enable password`.', 'SSH only: `transport input ssh` on VTY lines, disable Telnet.', '`service password-encryption`, login banners, `exec-timeout`.', 'Shut down unused ports and put them in an unused VLAN.', 'Send logs to syslog/SIEM and sync time with NTP.'] }
    ],
    quiz: [
      { q: 'Which prompt means privileged EXEC mode?', o: ['R1>', 'R1#', 'R1(config)#', 'R1(config-if)#'], a: 1, why: 'The # sign after `enable`.' },
      { q: 'ping 8.8.8.8 works but google.com fails. Likely problem?', o: ['Cable', 'DNS', 'Switch', 'MAC table'], a: 1, why: 'Routing works by IP, so name resolution is broken.' },
      { q: 'Which command keeps your config after a reboot?', o: ['show run', 'copy running-config startup-config', 'reload', 'no shutdown'], a: 1, why: 'Running config lives in RAM until you copy it to startup config (NVRAM).' }
    ]
  }
  ]
});
