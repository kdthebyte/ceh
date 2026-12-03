ATLAS.section({
  id: 'cehD', code: 'LINE 5', color: 'violet', title: 'Wireless, mobile, IoT, cloud & crypto', short: 'CEH 16-20 · Beyond the PC',
  blurb: 'CEH modules 16-20: attacks through the air, on phones, on smart devices, in the cloud, and the maths that protects it all.',
  lessons: [
  {
    id: 'm16', title: 'Hacking wireless networks', tag: 'M16', level: 'Core', time: '18 min', mock: 'core',
    blocks: [
      { type: 'lead', text: 'Wired networks are a **private corridor**. Wi-Fi is **shouting through a megaphone in a park**: anyone nearby can hear. Security depends on whether the shouting is in a secret language (encryption) and how strong that language is.' },
      { type: 'widget', name: 'wifi' },
      { type: 'cards', title: 'Wi-Fi words', items: [['📛', 'SSID', 'The network name you see.'], ['🏷', 'BSSID', 'The access point\'s MAC address.'], ['📡', 'Access point (AP)', 'The Wi-Fi router/base station.'], ['🤝', '4-way handshake', 'How a device proves it knows the password (WPA2). Capturing it allows offline cracking.'], ['📶', 'Monitor mode', 'Card listens to all Wi-Fi traffic, not just its own. Needs a compatible adapter (e.g. Alfa).'], ['🧾', 'PMKID', 'A value some routers leak that can be cracked without waiting for a client.']] },
      { type: 'table', title: 'Wireless attacks', head: ['Attack', 'What it does'], rows: [
        ['Evil twin', 'Fake AP with the same name as the café Wi-Fi; victims connect and you see their traffic'],
        ['Rogue AP', 'Unauthorised AP plugged into the company network by staff or an attacker'],
        ['Deauthentication', 'Send fake "disconnect" frames so clients reconnect (and you capture the handshake)'],
        ['WPA2 handshake cracking', 'Capture handshake, crack the passphrase offline with a wordlist'],
        ['WPS PIN attack', 'The 8-digit WPS PIN can be brute-forced (Reaver)'],
        ['KRACK (2017)', 'Key reinstallation flaw in WPA2; patched in clients'],
        ['Jamming', 'Radio noise to block Wi-Fi (illegal to do outside a shielded lab)'],
        ['Bluetooth attacks', 'Bluejacking (spam messages), Bluesnarfing (steal data), BlueBorne']
      ] },
      { type: 'term', title: 'The classic WPA2 lab attack (your own router only)', lines: [
        ['sudo airmon-ng start wlan0', 'monitor mode enabled on wlan0mon', 'Turn the adapter into a listener.'],
        ['sudo airodump-ng wlan0mon', 'BSSID              CH  ENC  ESSID\nAA:BB:CC:11:22:33  6   WPA2 HomeLab', 'See networks around you.'],
        ['sudo airodump-ng -c 6 --bssid AA:BB:CC:11:22:33 -w cap wlan0mon', '[ WPA handshake: AA:BB:CC:11:22:33 ]', 'Wait for a device to connect.'],
        ['sudo aireplay-ng --deauth 5 -a AA:BB:CC:11:22:33 wlan0mon', '', 'Or kick a device off so it reconnects.'],
        ['aircrack-ng -w rockyou.txt cap-01.cap', 'KEY FOUND! [ sunshine2024 ]', 'Weak passphrase falls in seconds. A 20-character random one would not.']
      ] },
      { type: 'tools', items: [['Aircrack-ng suite', 'airmon, airodump, aireplay, aircrack.', ''], ['Wifite', 'Automates the whole attack chain.', 'wifite'], ['Kismet', 'Wireless detector and sniffer; finds hidden networks and rogue APs.', ''], ['hcxdumptool + Hashcat', 'Modern PMKID/handshake capture and GPU cracking (mode 22000).', ''], ['Reaver / Bully', 'WPS PIN attacks.', '']] },
      { type: 'defend', items: ['WPA3 or WPA2-AES with a long random passphrase; WPA2/3-Enterprise for offices.', 'Disable WPS; change default admin passwords; update router firmware.', 'Wireless IDS (WIDS) to spot rogue APs and deauth floods; 802.11w (protected management frames).', 'Separate guest Wi-Fi from internal network; staff use VPN on public Wi-Fi.'] },
      { type: 'exam', items: ['WEP uses RC4 with a 24-bit IV: weak because IVs repeat.', 'WPA2 uses AES-CCMP; WPA uses TKIP; WPA3 uses SAE (Dragonfly).', 'Hiding the SSID and MAC filtering are NOT real security.'] }
    ],
    quiz: [
      { q: 'Why do attackers send deauth frames?', o: ['To speed up Wi-Fi', 'To force reconnection and capture the handshake', 'To change the SSID', 'To install updates'], a: 1, why: 'The reconnecting client performs the 4-way handshake.' },
      { q: 'Which protocol stops offline dictionary attacks on the handshake?', o: ['WEP', 'WPA-TKIP', 'WPA2-PSK', 'WPA3-SAE'], a: 3, why: 'SAE makes each guess require live interaction.' }
    ]
  },
  {
    id: 'm17', title: 'Hacking mobile platforms', tag: 'M17', level: 'Core', time: '15 min',
    blocks: [
      { type: 'lead', text: 'Your phone is a **wallet, ID card, office and diary in one pocket**. Attackers go after the apps you install, the permissions you grant, the networks you join and the OTPs you receive.' },
      { type: 'vs', title: 'Android vs iOS security', a: { h: 'Android', items: ['Open source, many manufacturers', 'Sideloading APKs possible (risky)', 'Rooting removes protections', 'Updates depend on the phone maker'] }, b: { h: 'iOS', items: ['Closed, Apple-controlled', 'App Store review, strict sandbox', 'Jailbreaking removes protections', 'Fast updates for all devices'] } },
      { type: 'table', title: 'OWASP Mobile Top 10 (2024) in short', head: ['#', 'Risk'], rows: [['M1', 'Improper credential usage (hard-coded API keys)'], ['M2', 'Inadequate supply chain security'], ['M3', 'Insecure authentication/authorisation'], ['M4', 'Insufficient input/output validation'], ['M5', 'Insecure communication (no TLS / no pinning)'], ['M6', 'Inadequate privacy controls'], ['M7', 'Insufficient binary protections (easy to reverse)'], ['M8', 'Security misconfiguration'], ['M9', 'Insecure data storage'], ['M10', 'Insufficient cryptography']] },
      { type: 'cards', title: 'Common mobile attacks', items: [['📲', 'Malicious APKs', 'Fake "KYC update" or "electricity bill" apps sent on WhatsApp steal SMS OTPs. Very common in India.'], ['👁', 'Spyware / stalkerware', 'Pegasus-class tools used zero-click exploits on iMessage/WhatsApp.'], ['💬', 'Smishing', 'SMS links to fake bank pages.'], ['🔁', 'SIM swap', 'Attacker convinces the telecom to move your number to their SIM, receiving your OTPs.'], ['🧩', 'Overlay attacks', 'Banking trojans draw a fake login over the real app.'], ['📡', 'Rogue Wi-Fi / MITM', 'Apps without certificate pinning can be intercepted.']] },
      { type: 'term', title: 'Mobile app testing basics (lab)', lines: [
        ['adb devices', 'emulator-5554  device', 'Android Debug Bridge talks to a test phone/emulator.'],
        ['apktool d app.apk -o app_src', 'I: Decoding AndroidManifest.xml...', 'Unpack an APK to read its manifest and resources.'],
        ['grep -ri "api_key\\|secret" app_src/', 'res/values/strings.xml: <string name="api_key">AIza...</string>', 'Hard-coded secrets: an M1 finding.'],
        ['frida -U -f com.shop.app -l bypass-ssl-pinning.js', '', 'Hook the running app to bypass pinning and see its traffic in Burp.']
      ] },
      { type: 'tools', items: [['MobSF', 'Automatic static + dynamic analysis of APK/IPA files.', ''], ['Frida / Objection', 'Runtime hooking and pinning bypass.', ''], ['jadx', 'Turn APK back into readable Java.', 'jadx-gui app.apk'], ['Burp Suite', 'Intercept app traffic.', ''], ['Drozer', 'Android security testing framework.', '']] },
      { type: 'defend', items: ['Install apps only from official stores; never sideload APKs from messages.', 'Keep OS updated; enable Play Protect; avoid rooting/jailbreaking.', 'Use app-based or passkey MFA rather than SMS where possible.', 'Companies: MDM/MAM (Intune), containerise work apps.', 'Developers: no secrets in apps, certificate pinning, encrypted storage (Keystore/Keychain).'] }
    ],
    quiz: [
      { q: 'A fake "KYC update.apk" sent on WhatsApp mostly aims to…', o: ['Speed up the phone', 'Steal OTPs and banking data', 'Update KYC', 'Improve battery'], a: 1, why: 'These trojans read SMS and overlay banking apps.' },
      { q: 'Which tool decompiles an APK into readable Java?', o: ['jadx', 'Nmap', 'Hydra', 'Kismet'], a: 0, why: 'jadx turns Dalvik bytecode back into Java.' }
    ]
  },
  {
    id: 'm18', title: 'IoT & OT hacking', tag: 'M18', level: 'Core', time: '15 min',
    blocks: [
      { type: 'lead', text: '**IoT** is every "smart" thing: cameras, doorbells, smart bulbs, smartwatches. **OT** is industrial machines: power grids, water plants, factory robots. Many were built to be cheap and work forever, not to be secure. When OT is hacked, physical things break.' },
      { type: 'cards', title: 'IoT architecture layers', items: [['🌡', 'Device / sensor', 'Camera, thermostat.'], ['📶', 'Network / gateway', 'Wi-Fi, Zigbee, Bluetooth LE, LoRaWAN, 5G.'], ['☁️', 'Cloud platform', 'Collects and processes data.'], ['📱', 'App', 'Phone app that controls it.']] },
      { type: 'table', title: 'OWASP IoT Top 10 highlights', head: ['Problem', 'Real example'], rows: [['Weak, guessable or hard-coded passwords', 'Mirai botnet using admin/admin'], ['Insecure network services', 'Telnet open on cameras'], ['Insecure ecosystem interfaces', 'Vulnerable cloud API exposes all devices'], ['Lack of secure update', 'Firmware never patched, not signed'], ['Insecure data transfer/storage', 'Video streams unencrypted'], ['Insecure default settings', 'UPnP exposing devices to the internet']] },
      { type: 'vs', title: 'IT vs OT priorities', a: { h: 'IT (office)', items: ['Priority: **C**onfidentiality first', 'Patch monthly', 'Reboot anytime', 'Life span 3-5 years'] }, b: { h: 'OT (factory/grid)', items: ['Priority: **A**vailability & safety first', 'Patching may need a plant shutdown', 'Runs 24/7 for 20+ years', 'Protocols: Modbus, DNP3, Profinet, often no authentication'] } },
      { type: 'cards', title: 'OT words for the exam', items: [['🏭', 'ICS', 'Industrial Control System: the umbrella term.'], ['🖥', 'SCADA', 'Supervisory control over wide areas (pipelines, grids).'], ['🎛', 'PLC', 'Small rugged computer controlling a machine.'], ['🧑‍💼', 'HMI', 'The operator\'s screen.'], ['🧱', 'Purdue model', 'Layers 0 (physical process) to 5 (enterprise), with a DMZ between IT and OT.']] },
      { type: 'story', title: 'Stuxnet (discovered 2010) & Ukraine grid (2015)', text: 'Stuxnet was a worm that spread by USB into Iran\'s air-gapped nuclear facility and made Siemens PLCs spin centrifuges to destruction while showing operators normal readings. In 2015, attackers used phishing and stolen VPN access to switch off power for ~230,000 people in Ukraine.' },
      { type: 'tools', items: [['Shodan', 'Search exposed devices: `port:502` finds Modbus.', ''], ['Firmware analysis: binwalk', 'Extract a firmware image to find passwords and keys.', 'binwalk -e firmware.bin'], ['Attify OS', 'Distro for IoT pentesting.', ''], ['RFCrack / HackRF', 'Radio frequency analysis.', ''], ['Nmap (modbus-discover)', 'Identify ICS devices.', 'nmap --script modbus-discover -p502 t']] },
      { type: 'defend', items: ['Change default passwords; disable Telnet/UPnP; segment IoT on its own VLAN.', 'Signed firmware updates; buy from vendors that patch.', 'OT: strict IT/OT segmentation (Purdue), one-way gateways, OT-aware monitoring (Nozomi, Claroty, Dragos).'] }
    ],
    quiz: [
      { q: 'In OT, the top priority is usually…', o: ['Confidentiality', 'Availability and safety', 'Speed', 'Cost'], a: 1, why: 'A stopped plant or unsafe machine is the worst outcome.' },
      { q: 'A PLC is…', o: ['A phishing kit', 'A small industrial controller', 'A Wi-Fi standard', 'A cloud service'], a: 1, why: 'Programmable Logic Controller.' }
    ]
  },
  {
    id: 'm19', title: 'Cloud computing (CEH view)', tag: 'M19', level: 'Core', time: '15 min', mock: 'cloud',
    blocks: [
      { type: 'lead', text: 'Cloud is **renting instead of owning**: like renting a furnished flat instead of building a house. The landlord (AWS, Azure, Google) maintains the building; you are still responsible for locking your door and who you give keys to.' },
      { type: 'cards', title: 'Service models', items: [['🧱', 'IaaS', 'Rent raw servers, storage, network. You manage the OS upwards. e.g. AWS EC2, Azure VMs.'], ['🛠', 'PaaS', 'Rent a platform to run your code. e.g. Azure App Service, Google App Engine, AWS Lambda (often called FaaS/serverless).'], ['📦', 'SaaS', 'Use finished software. e.g. Gmail, Microsoft 365, Salesforce.']] },
      { type: 'widget', name: 'shared' },
      { type: 'table', title: 'Deployment models', head: ['Model', 'Meaning'], rows: [['Public', 'Shared infrastructure from a provider (AWS)'], ['Private', 'Dedicated to one organisation'], ['Hybrid', 'Mix of on-prem/private and public'], ['Community', 'Shared by organisations with common needs (e.g. government)'], ['Multi-cloud', 'Using several providers at once']] },
      { type: 'cards', title: 'Cloud building blocks you must know', items: [['🐳', 'Containers (Docker)', 'An app packed with everything it needs, runs the same anywhere.'], ['☸️', 'Kubernetes', 'Runs and scales thousands of containers.'], ['⚡', 'Serverless', 'Upload a function; the provider runs it on demand.'], ['🗃', 'Object storage', 'S3 buckets, Azure Blob, GCS: files in the cloud.']] },
      { type: 'table', title: 'Cloud threats from the CEH module', head: ['Threat', 'Example'], rows: [['Misconfiguration', 'Public S3 bucket exposing customer data'], ['Stolen credentials / keys', 'AWS access keys pushed to GitHub'], ['Insecure APIs', 'No auth on an API endpoint'], ['Account hijacking', 'Phished cloud admin without MFA'], ['Insider threat', 'Over-privileged employee'], ['Cloud-specific attacks', 'SSRF → metadata service, cryptojacking, side-channel, container escape'], ['Denial of wallet', 'Attacks that run up your cloud bill']] },
      { type: 'note', text: 'This is the CEH exam view. The **Cloud security deep dive** line goes much further: IAM, real breaches, AWS/Azure/GCP services, detection, and tools like Prowler and ScoutSuite.' },
      { type: 'exam', items: ['NIST cloud characteristics: on-demand self-service, broad network access, resource pooling, rapid elasticity, measured service.', 'CASB = Cloud Access Security Broker, sits between users and cloud apps to enforce policy.', 'Shared responsibility: customer is ALWAYS responsible for data and access.'] }
    ],
    quiz: [
      { q: 'Gmail is an example of…', o: ['IaaS', 'PaaS', 'SaaS', 'On-prem'], a: 2, why: 'Finished software you just use.' },
      { q: 'In IaaS, who patches the guest operating system?', o: ['Cloud provider', 'The customer', 'Nobody', 'The ISP'], a: 1, why: 'In IaaS you own the OS and everything above it.' }
    ]
  },
  {
    id: 'm20', title: 'Cryptography', tag: 'M20', level: 'Core', time: '22 min', mock: 'core',
    blocks: [
      { type: 'lead', text: 'Cryptography is **locks and keys for data**. A diary lock where the same key locks and unlocks is symmetric. A post box where anyone can drop letters in (public key) but only the postman can open it (private key) is asymmetric. A fingerprint that identifies data but can\'t rebuild it is a hash.' },
      { type: 'widget', name: 'crypto' },
      { type: 'vs', title: 'Symmetric vs asymmetric', a: { h: 'Symmetric (one shared key)', items: ['Fast, used for bulk data', 'Problem: how to share the key safely', 'AES (128/192/256), ChaCha20; old: DES, 3DES, RC4, Blowfish', 'Wi-Fi, disk encryption (BitLocker), HTTPS data'] }, b: { h: 'Asymmetric (public + private pair)', items: ['Slower, used to exchange keys and sign', 'Public key encrypts → private key decrypts', 'RSA, ECC (ECDSA, Ed25519), Diffie-Hellman', 'TLS handshake, SSH keys, digital signatures'] } },
      { type: 'table', title: 'Hash functions', head: ['Algorithm', 'Output', 'Status'], rows: [['MD5', '128-bit', 'Broken (collisions). Only for non-security checksums'], ['SHA-1', '160-bit', 'Broken (SHAttered collision, 2017)'], ['SHA-256 / SHA-3', '256-bit', 'Secure, widely used'], ['bcrypt / scrypt / Argon2', 'Slow by design', 'Use these for passwords']] },
      { type: 'steps', title: 'How HTTPS (TLS 1.3) works, simply', items: [['Hello', 'Browser and server agree on settings'], ['Certificate', 'Server shows a certificate signed by a trusted CA'], ['Key exchange', 'Diffie-Hellman creates a shared secret nobody else saw'], ['Symmetric session', 'All data now encrypted with fast AES/ChaCha20']] },
      { type: 'cards', title: 'PKI & signatures', items: [['🏛', 'Certificate Authority (CA)', 'Trusted issuer of certificates (DigiCert, Let\'s Encrypt).'], ['📜', 'X.509 certificate', 'Binds a public key to a domain or person.'], ['✍️', 'Digital signature', 'Hash the message, encrypt the hash with your **private** key. Anyone verifies with your public key. Gives integrity + authenticity + non-repudiation.'], ['🚫', 'CRL / OCSP', 'Ways to check if a certificate was revoked.']] },
      { type: 'cards', title: 'Crypto attacks', items: [['🔨', 'Brute force', 'Try every key. Long keys make it impossible.'], ['🎂', 'Birthday attack', 'Finding two inputs with the same hash is easier than you think; why MD5/SHA-1 died.'], ['🧾', 'Known/chosen plaintext', 'Using known text to recover keys.'], ['⬇️', 'Downgrade', 'Force old weak protocols (POODLE on SSL 3.0).'], ['🩸', 'Heartbleed (2014)', 'OpenSSL bug leaked server memory, including private keys.'], ['🧑‍🤝‍🧑', 'Meet-in-the-middle', 'Why double-DES is barely stronger than DES.'], ['⚛️', 'Quantum threat', '"Harvest now, decrypt later". NIST released post-quantum standards in 2024 (ML-KEM, ML-DSA).']] },
      { type: 'tools', items: [['OpenSSL', 'Swiss-army knife for certs and encryption.', 'openssl s_client -connect site.com:443'], ['GnuPG (GPG)', 'Encrypt/sign files and emails.', 'gpg -c secret.txt'], ['CyberChef', 'Browser tool to encode, decode, hash and analyse data. SOC analysts use it daily.', ''], ['hashid / hash-identifier', 'Guess a hash type.', 'hashid 5f4dcc3b5aa765d61d8327deb882cf99'], ['VeraCrypt / BitLocker', 'Disk encryption.', '']] },
      { type: 'exam', items: ['Encoding (Base64) ≠ encryption ≠ hashing.', 'Sign with **your private** key; encrypt to someone with **their public** key.', 'AES block size is 128 bits; key 128/192/256.', 'Steganography hides that a message exists; cryptography hides its meaning.'] }
    ],
    quiz: [
      { q: 'To send Priya a secret only she can read, encrypt with…', o: ['Your private key', 'Your public key', 'Priya\'s public key', 'Priya\'s private key'], a: 2, why: 'Only her private key can decrypt it.' },
      { q: 'Which should store passwords?', o: ['MD5', 'Base64', 'bcrypt/Argon2', 'AES with a key in the code'], a: 2, why: 'Slow, salted, purpose-built password hashes.' },
      { q: 'HTTPS bulk data is encrypted with…', o: ['RSA only', 'A symmetric cipher like AES', 'MD5', 'Base64'], a: 1, why: 'Asymmetric sets up keys; symmetric does the heavy lifting.' }
    ]
  }
  ]
});
