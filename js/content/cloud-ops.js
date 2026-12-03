/* Cloud route, line 3: Infrastructure as Code / DevSecOps and cloud incident response.
   Loaded after cloud.js so CLOUD 3 follows CLOUD 2. Defensive commands only, on your own account. */
ATLAS.section({
  id: 'cloud3', track: 'cloud', code: 'CLOUD 3', color: 'teal', icon: 'code', title: 'Build safely and respond fast', short: 'CLOUD 3 · IaC & response',
  blurb: 'How modern teams build cloud with code and pipelines (and how that goes wrong), and what to do in the first hours of a cloud incident.',
  lessons: [
  {
    id: 'c-iac', title: 'Infrastructure as Code and secure pipelines', tag: 'CLOUD 3.1', level: 'Advanced', time: '20 min', mock: 'cloud',
    blocks: [
      { type: 'lead', text: '**Infrastructure as Code (IaC)** is a recipe. Instead of cooking by hand in the console every time, you write the recipe once (Terraform, Bicep, CloudFormation) and the kitchen follows it exactly. That is great for consistency, and dangerous too: **one mistake in the recipe is copied into every dish**. So we check the recipe **before** cooking. That is "shift left".' },
      { type: 'widget', name: 'tfscan' },
      { type: 'steps', title: 'A secure delivery pipeline, step by step', items: [
        ['Developer laptop', 'Pre-commit hooks catch secrets (Gitleaks) before they ever leave the machine'],
        ['Pull request', 'IaC scan (Checkov, Trivy), code scan (SAST), dependency scan (SCA), and a human review'],
        ['Build', 'Build the container image, scan it, generate an SBOM and sign it'],
        ['Deploy', 'Short-lived cloud credentials (OIDC), policy as code blocks anything non-compliant'],
        ['Run', 'CSPM watches for drift: someone "fixing" things by hand in the console'],
        ['Learn', 'Every finding becomes a new automated check, so it never comes back']] },
      { type: 'table', title: 'The toolbox', head: ['Job', 'Common tools'], rows: [
        ['Write infrastructure as code', 'Terraform / OpenTofu, AWS CloudFormation and CDK, Azure Bicep, Pulumi'],
        ['Scan IaC for misconfigurations', 'Checkov, Trivy (which absorbed tfsec), KICS'],
        ['Find secrets', 'GitHub secret scanning and push protection, Gitleaks, TruffleHog'],
        ['Policy as code', 'Open Policy Agent (Conftest), HashiCorp Sentinel, Azure Policy, AWS SCPs'],
        ['Pipelines', 'GitHub Actions, GitLab CI, Azure DevOps, Jenkins'],
        ['Supply chain', 'SBOMs (Syft), image signing (Sigstore cosign), dependency updates (Dependabot, Renovate)']] },
      { type: 'term', title: 'Run the scanners on your own repo', host: 'dev@laptop: ~/infra', lines: [
        ['checkov -d .', 'Passed checks: 41, Failed checks: 6, Skipped checks: 0', 'Each failed check names the file, the line and the fix.'],
        ['trivy config .', 'main.tf (terraform)\nTests: 52 (SUCCESSES: 46, FAILURES: 6)\nFailures: 6 (HIGH: 4, CRITICAL: 2)', 'Same idea, different engine. Many teams run both in CI.'],
        ['gitleaks detect --source .', 'leaks found: 1', 'A secret in the git history. Rotate it: deleting the line is not enough.'],
        ['terraform plan', 'Plan: 3 to add, 0 to change, 0 to destroy.', 'Review exactly what will change before you apply it.']] },
      { type: 'term', title: 'No stored keys: GitHub Actions gets short-lived AWS credentials', host: '.github/workflows/deploy.yml', lines: [
        ['permissions: { id-token: write, contents: read }', '', 'Lets the job ask GitHub for a short-lived identity token (OIDC). Nothing secret is stored.'],
        ['uses: aws-actions/configure-aws-credentials@<full-commit-sha>', '', 'Third-party actions are **pinned to a commit**, not a tag that someone could move.'],
        ['with: { role-to-assume: arn:aws:iam::111122223333:role/deploy-prod, aws-region: ap-south-1 }', '', 'The IAM role trusts only this repository and branch. The credentials expire within the hour.']] },
      { type: 'story', title: 'tj-actions/changed-files, March 2025', text: 'Attackers compromised a popular GitHub Action used by more than 23,000 repositories and **moved its version tags** to a malicious commit. Every pipeline that ran it printed its **CI secrets into the build logs**, which are public for public repositories (CVE-2025-30066). Teams that had **pinned the action to a full commit SHA** were not affected.' },
      { type: 'story', title: 'CircleCI, January 2023', text: 'Malware on one engineer\'s laptop stole a **logged-in SSO session**, which already had 2FA, and used it to reach production systems and customers\' stored secrets. CircleCI told every customer to **rotate all secrets**. Lessons: protect developer devices, keep sessions short, and prefer short-lived credentials (OIDC) over stored keys.' },
      { type: 'note', text: 'Pipelines have their own OWASP list. See the [OWASP Top 10 CI/CD Security Risks](#/owasp/cicd) for the full set, with examples and fixes.' },
      { type: 'defend', items: ['Scan every pull request; block merges on critical findings, and track the rest.', 'No long-lived cloud keys in CI: use OIDC roles scoped to one repository and branch.', 'Pin third-party actions and modules to a commit SHA; review updates like code.', 'Protect the main branch: reviews required, no direct pushes, signed commits for sensitive repos.', 'Keep Terraform state in an encrypted, access-controlled backend: state files often contain secrets.', 'Alert on drift: changes made in the console that are not in code.'] },
      { type: 'exam', items: ['"Shift left" = find problems earlier in the life cycle, where they are cheaper to fix.', 'Terraform **state** is sensitive: it can hold passwords and keys in plain text.', 'IaC scanners find **misconfigurations**; SAST finds bugs in **code**; SCA finds vulnerable **dependencies**.'] }
    ],
    quiz: [
      { q: 'What does "shift left" mean?', o: ['Move servers to a cheaper region', 'Find security problems earlier, for example in pull requests', 'Let attackers in first', 'Use fewer tools'], a: 1, why: 'Fixing a misconfiguration in code review is far cheaper than after a breach.' },
      { q: 'How did teams avoid the tj-actions/changed-files compromise?', o: ['Using a bigger runner', 'Pinning the action to a full commit SHA', 'Turning off logs', 'Using HTTP instead of HTTPS'], a: 1, why: 'Tags can be moved to malicious code; a commit SHA cannot.' },
      { q: 'Why is OIDC better than storing AWS keys in CI secrets?', o: ['It is faster to type', 'Credentials are short-lived and tied to a specific repo and branch, with nothing long-lived to steal', 'It disables logging', 'It gives admin rights'], a: 1, why: 'Nothing long-lived is stored, and the role trusts only the expected workflow.' }
    ]
  },
  {
    id: 'c-ir', title: 'Cloud incident response: the first hours', tag: 'CLOUD 3.2', level: 'Advanced', time: '20 min', mock: 'cloud',
    blocks: [
      { type: 'lead', text: 'Cloud incident response is a **fire drill in a building where every door records who opened it**. You can trace the intruder\'s path from the logs, but they move at machine speed: a leaked key is often used **within minutes**. So the order is always **contain first, investigate second**, and the logs you need must be switched on **before** the incident.' },
      { type: 'steps', title: 'The response phases, cloud edition', items: [
        ['Prepare', 'Logging on everywhere, a break-glass admin account, written runbooks, practice drills'],
        ['Detect and analyse', 'GuardDuty / Defender alert, cost spike, secret-scanning alert; confirm it is real and how big'],
        ['Contain', 'Deactivate keys, revoke sessions, quarantine instances, block public access'],
        ['Eradicate', 'Remove everything the attacker created: users, keys, roles, functions, instances, inbox rules'],
        ['Recover', 'Rebuild from known-good code and images; rotate secrets the attacker could reach'],
        ['Lessons learned', 'Fix the root cause and add a detection so it is caught faster next time']] },
      { type: 'widget', name: 'cloudir' },
      { type: 'table', title: 'Five playbooks to know by heart', head: ['Incident', 'Contain first', 'Then check', 'Eradicate and recover'], rows: [
        ['Leaked access key', 'Deactivate the key', 'CloudTrail for that key ID since the leak', 'Delete attacker-created users, keys and resources; rotate secrets; move CI to OIDC'],
        ['Compromised Microsoft 365 / Entra account', 'Revoke sessions, reset the password, re-register MFA', 'Sign-in logs, new MFA methods, inbox rules, OAuth app consents, mail sent', 'Remove rules, apps and methods; warn contacts if phishing was sent'],
        ['Public bucket with data', 'Turn on Block Public Access', 'Access logs or CloudTrail data events: was anything downloaded?', 'Assess what data was exposed; legal and notification decisions'],
        ['Cryptomining', 'Snapshot, then stop the instances; deny unused regions with an SCP', 'How they got in: leaked key, exposed app, weak container', 'Terminate resources, fix the entry point, ask the provider about the bill'],
        ['Compromised VM', 'Move it to a quarantine security group', 'Disk snapshot (and memory if possible) before changes', 'Rebuild from a clean image; never "clean" a compromised server in place']] },
      { type: 'term', title: 'Containment and evidence commands (your own account)', host: 'responder@lab: ~', lines: [
        ['aws iam update-access-key --user-name ci-deploy --access-key-id <KEY_ID> --status Inactive', '', 'Contain: the key stops working at once. Deactivate rather than delete, so the evidence stays.'],
        ['aws cloudtrail lookup-events --lookup-attributes AttributeKey=AccessKeyId,AttributeValue=<KEY_ID> --max-results 50', '"EventName": "CreateUser" ... "EventName": "RunInstances"', 'Investigate: everything this key did. Look for persistence (new users, keys) and cost (instances).'],
        ['aws ec2 create-snapshot --volume-id <VOLUME_ID> --description "IR-2026-031 evidence"', '', 'Preserve the disk before you change anything.'],
        ['aws ec2 modify-instance-attribute --instance-id <INSTANCE_ID> --groups <QUARANTINE_SG>', '', 'Isolate: swap to a security group with no inbound or outbound rules.'],
        ['Revoke-MgUserSignInSession -UserId priya.n@corp.example', '', 'Microsoft Graph PowerShell: signs the user out of every session, so stolen session cookies stop working.']] },
      { type: 'cards', title: 'Where the evidence lives', items: [
        ['📜', 'CloudTrail / Azure Activity Log', 'Who called which API, from which IP. Management events are on by default; S3 and Lambda **data events** must be switched on.'],
        ['🌊', 'VPC / NSG flow logs', 'Which IPs talked to which, on which ports. Metadata only, no packet contents.'],
        ['🪪', 'Entra sign-in and audit logs', 'Sign-ins, MFA results, role changes, app consents.'],
        ['📬', 'Microsoft 365 audit log', 'Mailbox access (MailItemsAccessed), inbox rules, file downloads.'],
        ['🚨', 'GuardDuty / Defender findings', 'The alerts that usually start the investigation.'],
        ['💽', 'Snapshots and memory', 'Disk images taken before you change anything; memory if the tools allow it.']] },
      { type: 'note', text: '**India:** CERT-In\'s 2022 directions require many cyber incidents, including attacks on cloud systems and unauthorised access to data, to be **reported within 6 hours** of noticing them, and logs to be kept for **180 days**. If personal data was breached, the DPDP Rules (notified November 2025, phased in over about 18 months) add notice to the Data Protection Board and to affected people.' },
      { type: 'defend', title: 'Prepare before it happens', items: ['Turn on the logs now: you cannot switch on logging after the attack and see the past.', 'Keep logs in a separate, locked account the attacker cannot reach.', 'Create a break-glass admin account with a hardware key, kept offline and monitored.', 'Write runbooks for the five playbooks above and rehearse them in a tabletop exercise.', 'Know how to contact AWS or Microsoft support and your legal team quickly.'] },
      { type: 'exam', items: ['Order matters: **contain → investigate → eradicate → recover**. Never delete evidence first.', 'Deactivating a key is reversible; deleting it is not. Deactivate first.', 'Attackers create **persistence** (new users, keys, roles, inbox rules, OAuth apps). Removing the first key is not the end.'] }
    ],
    quiz: [
      { q: 'An AWS key leaked on GitHub 30 minutes ago. What is the first action?', o: ['Delete the GitHub repo', 'Deactivate the key', 'Email the developer', 'Read CloudTrail for an hour'], a: 1, why: 'Contain first. Bots find leaked keys within minutes.' },
      { q: 'After the key is disabled, the attacker is still creating resources. Why?', o: ['AWS is slow to update', 'They created persistence: a new IAM user with its own keys', 'GuardDuty is broken', 'It is a false positive'], a: 1, why: 'Always look for and remove attacker-created identities.' },
      { q: 'What should you do before cleaning a compromised VM?', o: ['Nothing, just reinstall it', 'Snapshot the disk and isolate it', 'Make it public to watch the attacker', 'Delete its logs'], a: 1, why: 'Preserve evidence, then rebuild from a clean image.' },
      { q: 'CERT-In requires reportable incidents to be reported within…', o: ['6 hours', '72 hours', '30 days', 'No deadline'], a: 0, why: 'The April 2022 CERT-In directions set a 6-hour reporting window.' }
    ]
  }
  ]
});
