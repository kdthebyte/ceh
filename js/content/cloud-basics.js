/* Cloud route, line 1: cloud from zero, AWS security and Azure / Microsoft Entra ID security.
   Loaded before cloud.js so CLOUD 1 comes before CLOUD 2 in the route. Commands shown are
   read-only checks a defender runs on their own account. */
ATLAS.section({
  id: 'cloud1', track: 'cloud', code: 'CLOUD 1', color: 'blue', icon: 'cloud', title: 'Cloud from zero: AWS and Azure', short: 'CLOUD 1 · Cloud from zero',
  blurb: 'What the cloud really is, who secures what, and the security services in AWS and Microsoft Azure that most job descriptions ask for.',
  lessons: [
  {
    id: 'c-basics', title: 'Cloud in plain English: models, regions and who secures what', tag: 'CLOUD 1.1', level: 'Beginner', time: '15 min', mock: 'cloud',
    blocks: [
      { type: 'lead', text: 'Owning servers is like **owning a house**: you fix the roof, the wiring and the locks. The cloud is **renting**. With **IaaS** you rent an empty flat (you bring furniture and lock the door). With **PaaS** you rent a serviced apartment (they handle the kitchen and cleaning). With **SaaS** you book a hotel room (you only look after your own suitcase). In every case, **you** still decide who gets a key.' },
      { type: 'widget', name: 'shared' },
      { type: 'cards', title: 'The building blocks you will hear about', items: [
        ['🌍', 'Region and availability zone', 'A **region** is a city-level location (for example AWS `ap-south-1` Mumbai, Azure Central India in Pune). Each has several **availability zones**: separate data centres, so one fire does not take you down.'],
        ['🏠', 'Account / subscription', 'The container your resources and bill live in. AWS calls it an **account**, Azure a **subscription**, Google Cloud a **project**. Big companies have hundreds.'],
        ['🧱', 'Virtual network', 'Your private network inside the cloud: **VPC** in AWS and Google Cloud, **VNet** in Azure. Subnets, route tables and firewall rules live here.'],
        ['🖥', 'Compute', 'Virtual machines (EC2, Azure VMs), containers (EKS, AKS) and serverless functions (Lambda, Azure Functions) that run only when called.'],
        ['🪣', 'Storage', 'Object storage for files (S3, Azure Blob, Google Cloud Storage), disks for VMs, and managed databases (RDS, Azure SQL).'],
        ['🪪', 'Identity', 'Who can do what: IAM in AWS, **Microsoft Entra ID** for Azure and Microsoft 365. Every click and API call is checked against it.']] },
      { type: 'table', title: 'Same job, three names', head: ['Job', 'AWS', 'Microsoft Azure', 'Google Cloud'], rows: [
        ['Virtual machines', 'EC2', 'Azure Virtual Machines', 'Compute Engine'],
        ['File / object storage', 'S3', 'Blob Storage', 'Cloud Storage'],
        ['Private network', 'VPC + security groups', 'VNet + network security groups (NSG)', 'VPC + firewall rules'],
        ['Serverless code', 'Lambda', 'Azure Functions', 'Cloud Run functions'],
        ['Kubernetes', 'EKS', 'AKS', 'GKE'],
        ['Identity', 'IAM, IAM Identity Center', 'Microsoft Entra ID', 'Cloud IAM, Cloud Identity'],
        ['Keys and secrets', 'KMS, Secrets Manager', 'Key Vault', 'Cloud KMS, Secret Manager'],
        ['Audit log', 'CloudTrail', 'Activity Log, Entra sign-in and audit logs', 'Cloud Audit Logs']] },
      { type: 'vs', title: 'Security on-premises vs in the cloud', a: { h: 'Your own data centre', items: ['A firewall at the building edge protects most things', 'Changes take days: buy, rack, cable', 'Logs are scattered across many boxes', 'Physical access is a big risk'] }, b: { h: 'Cloud', items: ['**Identity is the perimeter**: anything can be reached with the right key', 'Changes take seconds, so mistakes spread fast', 'Every action is an API call that can be logged centrally', 'The provider guards the buildings; misconfiguration is the big risk'] } },
      { type: 'steps', title: 'How a company sets up cloud safely (a "landing zone")', items: [
        ['Organisation', 'One management account; separate accounts or subscriptions for prod, dev and security'],
        ['Identity', 'Single sign-on with MFA for people; roles or managed identities for apps'],
        ['Logging', 'Audit logs from every account sent to a locked logging account'],
        ['Guard-rails', 'Organisation-wide rules: allowed regions, no public storage, logging cannot be switched off'],
        ['Network', 'Private subnets by default; only load balancers face the internet'],
        ['Posture checks', 'A CSPM tool (Prowler, Security Hub, Defender for Cloud) checks everything daily']] },
      { type: 'exam', items: ['Shared responsibility in one line: "The provider secures **the cloud**; the customer secures what they put **in** the cloud."', 'In every model (IaaS, PaaS, SaaS) the customer is responsible for **data, identities and access**.', 'Gartner-style line used in interviews: almost all cloud security failures are the **customer\'s** fault, usually misconfiguration or stolen credentials.'] }
    ],
    quiz: [
      { q: 'In IaaS (for example an EC2 virtual machine), who patches the guest operating system?', o: ['The cloud provider', 'The customer', 'Nobody: it patches itself', 'The hardware vendor'], a: 1, why: 'In IaaS the provider handles hardware and the hypervisor; the OS and everything above it is yours.' },
      { q: 'Which is ALWAYS the customer\'s job, even in SaaS like Microsoft 365?', o: ['Replacing failed disks', 'Data centre guards', 'Managing users, access and MFA', 'Patching the hypervisor'], a: 2, why: 'Data, identities and access stay with the customer in every model.' },
      { q: 'What is an availability zone?', o: ['A country where the cloud is legal', 'A separate data centre (or group) inside a region', 'A type of firewall', 'A billing plan'], a: 1, why: 'Zones are isolated locations inside one region, used for resilience.' }
    ]
  },
  {
    id: 'c-aws', title: 'AWS security: S3, IAM policies and the core services', tag: 'CLOUD 1.2', level: 'Core', time: '22 min', mock: 'cloud',
    blocks: [
      { type: 'lead', text: 'AWS is like a **giant LEGO set**: hundreds of pieces, and security comes from snapping a handful of them together correctly. Two pieces cause most real incidents: **S3 buckets** that are open to the internet, and **IAM permissions** that allow far more than needed.' },
      { type: 'widget', name: 's3lab' },
      { type: 'text', title: 'How AWS decides "allow" or "deny"', text: 'Every request starts as **denied**. AWS then checks all the policies that apply. Any **explicit Deny** wins, wherever it is. Organisation guard-rails (**SCPs**) and **permission boundaries** set the maximum a user can ever get; they never grant anything on their own. Finally an identity policy (or a resource policy such as a bucket policy) must **Allow** the exact action on the exact resource. Try it below.' },
      { type: 'widget', name: 'iampolicy' },
      { type: 'table', title: 'AWS security services you should be able to name', head: ['Service', 'What it does', 'Think of it as'], rows: [
        ['IAM / IAM Identity Center', 'Users, roles, policies; single sign-on for people', 'The key-card office'],
        ['AWS Organizations + SCPs', 'Group accounts and set rules no one can break', 'Building rules for every tenant'],
        ['CloudTrail', 'Logs every API call: who, what, when, from where', 'CCTV for the control plane'],
        ['GuardDuty', 'Managed threat detection from CloudTrail, VPC Flow Logs and DNS logs', 'A guard watching the CCTV'],
        ['Security Hub', 'Collects findings and checks best-practice standards', 'The security dashboard'],
        ['AWS Config', 'Records resource settings and flags non-compliant changes', 'A change diary with rules'],
        ['Inspector', 'Scans EC2, containers and Lambda for known vulnerabilities', 'A vulnerability scanner'],
        ['Macie', 'Finds personal and sensitive data in S3', 'A sniffer dog for PII'],
        ['KMS / Secrets Manager', 'Encryption keys; stored and rotated secrets', 'The safe and the key cabinet'],
        ['WAF / Shield', 'Web request filtering; DDoS protection', 'Bouncer and crowd barrier'],
        ['IAM Access Analyzer', 'Finds resources shared outside your account and unused access', 'A sharing auditor']] },
      { type: 'term', title: 'Defender checks on your own lab account (read-only)', host: 'analyst@lab: ~', lines: [
        ['aws sts get-caller-identity', '"Arn": "arn:aws:iam::111122223333:user/analyst"', 'Always confirm **which account** you are in before anything else.'],
        ['aws iam get-account-summary', '"AccountMFAEnabled": 1, "AccountAccessKeysPresent": 0', 'Root has MFA and no access keys: good.'],
        ['aws s3control get-public-access-block --account-id 111122223333', '"BlockPublicAcls": true, "BlockPublicPolicy": true ...', 'Account-wide Block Public Access is on.'],
        ['aws cloudtrail describe-trails', '"IsMultiRegionTrail": true, "LogFileValidationEnabled": true', 'Logging covers every region and log files are tamper-evident.'],
        ['aws guardduty list-detectors', '"DetectorIds": ["12abc34d567e8fa901bc2d34e56789f0"]', 'Threat detection is switched on in this region.'],
        ['aws ec2 describe-security-groups --filters Name=ip-permission.cidr,Values=0.0.0.0/0', '"GroupName": "old-test-sg", "FromPort": 22', 'Find firewall rules open to the whole internet. SSH from anywhere is a finding.']] },
      { type: 'steps', title: 'First 8 things to do in a new AWS account', items: [
        ['Lock the root user', 'Strong password, MFA, no access keys, use it almost never'],
        ['People sign in through SSO', 'IAM Identity Center with MFA instead of IAM users'],
        ['Apps use roles', 'No long-lived access keys in code or CI pipelines'],
        ['Turn on CloudTrail everywhere', 'Multi-region trail to a separate, locked bucket'],
        ['Block Public Access', 'At account level for S3'],
        ['Switch on GuardDuty and Security Hub', 'In every region you use'],
        ['Require IMDSv2', 'Stops simple SSRF from stealing instance credentials'],
        ['Budgets and alerts', 'A cost spike is often the first sign of cryptomining']] },
      { type: 'defend', items: ['Least privilege: scope every Allow to specific actions **and** resources. Review with IAM Access Analyzer.', 'Use SCPs for guard-rails: allowed regions only, and deny `cloudtrail:StopLogging`, `guardduty:DeleteDetector` and leaving the organisation.', 'Keep S3 private; share files with **pre-signed URLs** that expire, or through CloudFront.', 'Since April 2023 new S3 buckets have Block Public Access on and ACLs off by default: do not switch them back without a reason.'] },
      { type: 'exam', items: ['Evaluation order: explicit Deny → SCP must allow → permission boundary must allow → identity or resource policy Allow → otherwise implicit deny.', 'Encryption at rest (SSE-S3) does **not** stop a public bucket from being read: S3 decrypts for anyone who is allowed to read.', 'IAM user = long-term keys (avoid for apps). IAM role = short-lived credentials (preferred).'] }
    ],
    quiz: [
      { q: 'A user\'s identity policy allows `ec2:*`, but an SCP denies every region except ap-south-1. They try to launch a VM in us-east-1. Result?', o: ['Allowed, because identity policy wins', 'Denied by the SCP', 'Allowed only for root', 'Allowed with a warning'], a: 1, why: 'SCPs set the maximum permissions for every identity in the account. An explicit deny always wins.' },
      { q: 'A bucket has default SSE-S3 encryption and a bucket policy allowing `s3:GetObject` to `"Principal": "*"`. Can strangers download files?', o: ['No, the files are encrypted', 'Yes: S3 decrypts for anyone the policy allows', 'Only with the KMS key', 'Only from India'], a: 1, why: 'Encryption at rest protects disks, not access. The policy makes the objects public.' },
      { q: 'Which service would tell you that someone stopped CloudTrail logging?', o: ['CloudTrail itself records the StopLogging call, and GuardDuty can flag it', 'Amazon Macie', 'AWS Shield', 'Route 53'], a: 0, why: 'The StopLogging API call is itself logged, and GuardDuty has a finding for logging being disabled.' },
      { q: 'What is the safest way to give a customer a file from a private bucket for one day?', o: ['Make the bucket public for a day', 'Email them your access keys', 'A pre-signed URL that expires', 'Turn off Block Public Access'], a: 2, why: 'Pre-signed URLs grant time-limited access to one object without changing bucket permissions.' }
    ]
  },
  {
    id: 'c-azure', title: 'Azure and Microsoft Entra ID security', tag: 'CLOUD 1.3', level: 'Core', time: '22 min', mock: 'cloud',
    blocks: [
      { type: 'lead', text: 'Most Indian companies already use Microsoft 365, so **Microsoft Entra ID** (called Azure AD until 2023) is their **front door**: the same sign-in protects email, Teams, SharePoint and Azure. Guard the front door well and most attacks stop there. **Conditional Access** is the smart doorman who checks who you are, where you are, what device you carry and how risky you look.' },
      { type: 'cards', title: 'How Azure is organised', items: [
        ['🏛', 'Tenant', 'Your organisation\'s Entra ID directory: all users, groups, apps and sign-in rules.'],
        ['🗂', 'Management groups', 'Folders of subscriptions, so one policy can cover many.'],
        ['💳', 'Subscription', 'A billing and security boundary that holds resources.'],
        ['📁', 'Resource group', 'A folder of related resources (one app\'s VMs, database and storage).'],
        ['🎭', 'Azure RBAC roles', '**Owner**, **Contributor**, **Reader** and many more, assigned at any level and inherited downwards.'],
        ['👑', 'Entra roles', '**Global Administrator** and friends control the directory itself. Keep them few and protected.']] },
      { type: 'widget', name: 'entra' },
      { type: 'table', title: 'Microsoft security services in one table', head: ['Service', 'Job'], rows: [
        ['Microsoft Entra ID', 'Identity: users, groups, app registrations, sign-in logs'],
        ['Conditional Access', 'If-then rules for sign-in: require MFA, block legacy authentication, require a managed device'],
        ['Entra ID Protection', 'Scores sign-in and user risk (leaked passwords, unusual locations, anonymous IPs)'],
        ['Privileged Identity Management (PIM)', 'Admin rights on request, for a few hours, with approval and an audit trail'],
        ['Microsoft Defender for Cloud', 'Posture management (CSPM) and workload protection for Azure, AWS and Google Cloud'],
        ['Microsoft Sentinel', 'Cloud SIEM and SOAR; queries logs with KQL'],
        ['Defender XDR', 'Joins endpoint, email, identity and cloud-app alerts into incidents'],
        ['Key Vault', 'Secrets, keys and certificates; apps read them with managed identities'],
        ['Azure Policy', 'Guard-rails: "no public IPs on VMs", "storage must use private endpoints"'],
        ['NSG / Azure Firewall / Bastion', 'Network filtering, and RDP/SSH to VMs without exposing ports']] },
      { type: 'story', title: 'Midnight Blizzard vs Microsoft, January 2024', text: 'A Russian state group used a **password spray** against a **legacy test tenant account that had no MFA**. From there it abused an old test **OAuth app** with high privileges to read email of some Microsoft senior leaders and security staff. Lessons: test tenants are real attack surface, every account needs MFA, and app permissions need regular review.' },
      { type: 'story', title: 'Storm-0558, 2023', text: 'A China-based group obtained a Microsoft **signing key** and forged sign-in tokens to read Outlook email at about 25 organisations, including US government agencies. A US government review board later blamed a chain of avoidable errors. A customer noticed first, because they had the right **audit logs** turned on. Logging matters.' },
      { type: 'term', title: 'Hunting in Microsoft Sentinel (KQL)', host: 'Sentinel › Logs', lines: [
        ['SigninLogs | where ResultType == "0" | where ClientAppUsed in ("IMAP4", "POP3", "Authenticated SMTP") | project TimeGenerated, UserPrincipalName, IPAddress, ClientAppUsed', 'priya.n@corp.example  185.220.101.7  IMAP4', 'Successful sign-ins over **legacy protocols**, which cannot do MFA. Block them with Conditional Access.'],
        ['SigninLogs | where ResultType == "0" | where AuthenticationRequirement == "singleFactorAuthentication" | summarize count() by UserPrincipalName', 'svc-backup@corp.example  412', 'Accounts that sign in with a password only.'],
        ['AuditLogs | where OperationName == "Add member to role" | project TimeGenerated, InitiatedBy, TargetResources', '', 'Someone was given an admin role. Was it planned?'],
        ['AzureActivity | where OperationNameValue has "MICROSOFT.AUTHORIZATION/ROLEASSIGNMENTS/WRITE"', '', 'New Azure RBAC role assignments, a common persistence step.']] },
      { type: 'defend', items: ['MFA for everyone, and **phishing-resistant MFA** (passkeys, FIDO2 keys, Windows Hello) for admins first.', 'Block legacy authentication with Conditional Access.', 'Few Global Administrators (Microsoft suggests fewer than five), made eligible through PIM instead of permanent.', 'Use managed identities instead of secrets in code; keep secrets in Key Vault.', 'Turn on Defender for Cloud and send Entra sign-in and audit logs to Sentinel or your SIEM.', 'Review OAuth app consents and app permissions regularly; stop users consenting to risky apps.'] },
      { type: 'exam', items: ['Azure RBAC (Owner, Contributor, Reader) controls **resources**; Entra roles (Global Administrator) control the **directory**. Different systems.', 'Conditional Access needs Entra ID P1; risk-based policies and PIM need P2. Small tenants without licences use **security defaults**.', 'Microsoft has been making MFA mandatory for Azure sign-ins, starting with the Azure portal in 2024.'] }
    ],
    quiz: [
      { q: 'Which Conditional Access policy stops attackers who use a stolen password over IMAP?', o: ['Require MFA for browser sign-ins only', 'Block legacy authentication', 'Require a strong password', 'Turn on Sentinel'], a: 1, why: 'Legacy protocols like IMAP and POP cannot do MFA, so they must be blocked outright.' },
      { q: 'What does PIM add to admin roles?', o: ['Permanent admin rights', 'Just-in-time activation with time limits, approval and audit', 'Free licences', 'Password-less login for guests'], a: 1, why: 'Privileged Identity Management makes admin rights temporary and accountable.' },
      { q: 'Midnight Blizzard got into Microsoft in 2024 mainly through…', o: ['A zero-day in Windows', 'Password spray on a legacy test account without MFA, then an over-privileged OAuth app', 'A stolen laptop', 'A DDoS attack'], a: 1, why: 'Identity again: no MFA plus excessive app permissions.' },
      { q: 'Sentinel queries are written in…', o: ['SPL', 'KQL', 'SQL only', 'YAML'], a: 1, why: 'Kusto Query Language (KQL). Splunk uses SPL.' }
    ]
  }
  ]
});
