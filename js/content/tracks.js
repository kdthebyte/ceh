/* Track registry. Live tracks get a tab on the home page and their own sidebar.
   To add a track later: create sections with track:'<id>' in a new content file,
   include it in index.html, and add (or switch to 'Live') its entry here. */
ATLAS.tracks.push(
  { id: 'ceh', tab: 'CEH path', status: 'Live', color: 'cyan', icon: 'book', title: 'CEH path', start: 'welcome',
    blurb: 'Networking basics, all 20 CEH modules in plain English, 2024-26 updates and interview prep.',
    for: 'Anyone starting from zero, and CEH exam candidates.' },
  { id: 'soc', tab: 'SOC L1 analyst', status: 'Live', color: 'rose', icon: 'shield', title: 'SOC L1 analyst', start: 'soc-day', prereq: ['network', 'osi', 'net-ports'],
    blurb: 'The blue-team job route: alert triage, Windows event IDs, SIEM queries (Splunk, Sentinel, Wazuh), phishing, threat intel, ransomware response and a full shift simulator.',
    for: 'Freshers aiming for SOC L1 / security analyst roles.',
    items: ['16 stations in 4 lines', 'Shift simulator with 9 realistic alerts and a report card', 'Event ID decoder, header analyzer, IOC extractor, process-tree spotter', 'Ticket builder and home-lab plan for your CV'] },
  { id: 'vapt', tab: 'Junior VAPT', status: 'Live', color: 'blue', icon: 'target', title: 'Junior VAPT (pentester)', start: 'v-what', prereq: ['network', 'net-ports', 'm03'],
    blurb: 'The red-team job route: rules of engagement, recon and scanning, vulnerability assessment, Burp Suite, OWASP and API testing, exploitation basics, CVSS and report writing.',
    for: 'Freshers aiming for VAPT / junior penetration tester roles.',
    items: ['12 stations in 4 lines', 'Scope checker, request tamper lab, JWT decoder, CVSS calculator', 'Reverse vs bind shell demo and a privilege escalation terminal', 'Finding builder that writes a client-ready report entry'] },
  { id: 'cloud', tab: 'Cloud security', status: 'Live', color: 'sky', icon: 'cloud', title: 'Cloud security', start: 'c-basics', prereq: ['network', 'm19'],
    blurb: 'Cloud from zero to job-ready: shared responsibility, AWS and Azure security services, IAM, real breaches, containers, Infrastructure as Code and cloud incident response.',
    for: 'Anyone who wants cloud security, cloud SOC or cloud pentest roles.',
    items: ['10 stations in 3 lines', 'S3 bucket exposure lab and IAM policy evaluator', 'Conditional Access simulator for Microsoft Entra ID', 'Terraform misconfiguration hunt and a leaked-key incident drill'] },
  { id: 'ai', tab: 'AI security', status: 'Live', color: 'violet', icon: 'spark', title: 'AI security', start: 'ai-basics', prereq: ['n-ai', 'v-web'],
    blurb: 'How AI apps and agents work, how they break (OWASP LLM Top 10 2026 and Agentic Top 10), how attackers use AI, and how to test, defend and govern it.',
    for: 'Students and analysts who want the newest skills employers are asking for.',
    items: ['9 stations in 3 lines', 'Prompt injection lab, agent permission lab and RAG poisoning demo', 'Deepfake call drill and AI copilot fact-check', 'EU AI Act risk classifier and an AI red-team planner'] },
  { id: 'dfir', status: 'Idea', color: 'violet', title: 'Incident response & forensics', blurb: 'What happens after the alert is real.', items: ['Ransomware tabletop exercise', 'Memory forensics (Volatility), disk timelines, browser artefacts', 'Evidence handling and chain of custody', 'Writing an incident report for management'] },
  { id: 'hunt', status: 'Idea', color: 'teal', title: 'Threat hunting & detection engineering', blurb: 'From reacting to alerts to writing them.', items: ['Hypothesis-driven hunts mapped to MITRE ATT&CK', 'Sigma rules → convert to Splunk/KQL/Wazuh', 'YARA for files, Suricata for network', 'Detection coverage heat-map you can tick off'] },
  { id: 'ad', status: 'Idea', color: 'coral', title: 'Active Directory pentesting', blurb: 'The next step after Junior VAPT.', items: ['BloodHound attack paths', 'Kerberoasting, AS-REP roasting, NTLM relay', 'Detection for each attack (pairs with the SOC route)'] },
  { id: 'grc', status: 'Idea', color: 'lime', title: 'GRC & audit', blurb: 'For people who like policy, risk and compliance.', items: ['ISO 27001 controls explained with real examples', 'India DPDP Act 2023 and CERT-In directions', 'Risk register and vendor risk exercises'] },
  { id: 'appsec', status: 'Idea', color: 'rose', title: 'AppSec / DevSecOps', blurb: 'Security inside the software pipeline.', items: ['Secure code review spot-the-bug exercises', 'SAST/DAST/SCA tools in a CI pipeline', 'Threat modelling with STRIDE'] }
);
