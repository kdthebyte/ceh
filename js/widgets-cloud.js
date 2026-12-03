/* Cloud security widgets: s3lab, iampolicy, entra, tfscan, cloudir.
   All simulations in the browser. Nothing here touches a real cloud account. */
(() => {
  const A = window.ATLAS, W = A.widgets;
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const head = (t, k = 'try it') => `<div class="w-h"><b>${t}</b><span>${k}</span></div>`;
  const ic = s => esc(s).replace(/`([^`]+)`/g, '<code>$1</code>').replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>');
  const seg = (key, cur, opts) => `<div class="cl-seg" role="group">${opts.map(([v, t]) => `<button class="w-btn ${cur === v ? 'on' : ''}" data-k="${key}" data-v="${v}" aria-pressed="${cur === v}">${esc(t)}</button>`).join('')}</div>`;

  /* 1. S3 bucket exposure lab */
  W.s3lab = el => {
    const st = { bpa: 'on', policy: 'none', own: 'enforced', acl: 'private', enc: 'sse-s3' };
    const POL = {
      none: null,
      get: '{\n  "Effect": "Allow",\n  "Principal": "*",\n  "Action": "s3:GetObject",\n  "Resource": "arn:aws:s3:::acme-backups/*"\n}',
      list: '{\n  "Effect": "Allow",\n  "Principal": "*",\n  "Action": ["s3:ListBucket", "s3:GetObject"],\n  "Resource": ["arn:aws:s3:::acme-backups", "arn:aws:s3:::acme-backups/*"]\n}',
      vpce: '{\n  "Effect": "Allow",\n  "Principal": "*",\n  "Action": "s3:GetObject",\n  "Resource": "arn:aws:s3:::acme-backups/*",\n  "Condition": { "StringEquals": { "aws:SourceVpce": "vpce-0a1b2c3d4e5f" } }\n}'
    };
    el.classList.add('widget');
    const draw = () => {
      const bpa = st.bpa === 'on', publicPol = st.policy === 'get' || st.policy === 'list';
      const polSaved = !(bpa && publicPol);
      const aclAllowed = st.own === 'acls';
      const aclPublic = aclAllowed && st.acl === 'public' && !bpa;
      const viaPolicy = polSaved && publicPol;
      const anonList = viaPolicy && st.policy === 'list';
      const anonPublic = viaPolicy || aclPublic;
      const anonGet = anonPublic && st.enc !== 'kms';
      const notes = [];
      if (bpa && publicPol) notes.push(['ok', '**Block Public Access** refused to save the public bucket policy (`PutBucketPolicy`: AccessDenied). This switch is the master lock.']);
      if (st.policy === 'vpce') notes.push(['ok', 'A policy with `"Principal": "*"` is **not** public when a condition pins it to your VPC endpoint. Block Public Access allows it, and only traffic from your network gets in.']);
      if (st.acl === 'public' && !aclAllowed) notes.push(['ok', 'ACLs are switched off (**Bucket owner enforced**, the default since April 2023), so the public-read ACL is rejected.']);
      else if (st.acl === 'public' && bpa) notes.push(['ok', 'Block Public Access ignores the public-read ACL.']);
      else if (aclPublic) notes.push(['bad', 'The object ACL `public-read` makes this one file public. Old-style ACLs are easy to forget: keep them disabled.']);
      if (viaPolicy) notes.push(['bad', st.policy === 'list' ? '`"Principal": "*"` with `s3:ListBucket` lets anyone list every file name, then download them. This is how most bucket leaks are found by scanners.' : '`"Principal": "*"` with `s3:GetObject` lets anyone download any file whose name they know or can guess (names often leak in web pages and apps).']);
      if (anonPublic && st.enc === 'kms') notes.push(['warn', 'SSE-KMS saved you this time: anonymous visitors cannot use your KMS key, so downloads fail. But the bucket is still configured as public. Fix the policy; do not rely on this.']);
      else if (anonGet && st.enc === 'sse-s3') notes.push(['bad', 'SSE-S3 encryption does **not** help here: S3 decrypts the file for anyone the policy allows. Encryption at rest protects disks, not access.']);
      const res = [
        ['Anonymous visitor: list the bucket', anonList ? ['bad', '200 OK: customers-2026.csv, db-dump-2026-11.sql.gz…'] : ['ok', '403 AccessDenied']],
        ['Anonymous visitor: download customers-2026.csv', anonGet ? ['bad', '200 OK: 2.1 MB downloaded'] : ['ok', '403 AccessDenied']],
        ['Your app (IAM role, through the VPC endpoint): download', ['ok', '200 OK: allowed by its IAM role']]
      ];
      const verdict = anonGet ? ['bad', 'Data exposed: anyone on the internet can download customer data.'] : anonList ? ['warn', 'Anyone can list every file name, and the bucket is configured as public. Downloads fail only because of KMS.'] : anonPublic ? ['warn', 'Not downloadable right now, but the bucket is configured as public. Fix the policy or ACL.'] : ['ok', 'Private: only your own people and apps can read this bucket.'];
      el.innerHTML = `${head('S3 bucket exposure lab', 'simulation')}
        <p class="w-small">Bucket <code>acme-backups</code> holds <code>customers-2026.csv</code>. Change the settings, then see what a stranger on the internet and your own app can do.</p>
        <div class="cl-grid">
          <div class="cl-set"><b>Block Public Access</b>${seg('bpa', st.bpa, [['on', 'On'], ['off', 'Off']])}</div>
          <div class="cl-set"><b>Bucket policy</b>${seg('policy', st.policy, [['none', 'None'], ['get', 'Everyone: read'], ['list', 'Everyone: list + read'], ['vpce', 'Company network only']])}</div>
          <div class="cl-set"><b>Object Ownership</b>${seg('own', st.own, [['enforced', 'Bucket owner enforced (ACLs off)'], ['acls', 'ACLs enabled']])}</div>
          <div class="cl-set"><b>ACL on customers-2026.csv</b>${seg('acl', st.acl, [['private', 'private'], ['public', 'public-read']])}</div>
          <div class="cl-set"><b>Default encryption</b>${seg('enc', st.enc, [['sse-s3', 'SSE-S3 (AWS-managed)'], ['kms', 'SSE-KMS (your key)']])}</div>
        </div>
        ${POL[st.policy] ? `<div class="cl-pol"><small>bucket policy statement${polSaved ? '' : ' · <b class="cl-rej">rejected</b>'}</small><pre class="w-out">${esc(POL[st.policy])}</pre></div>` : ''}
        <ul class="cl-res">${res.map(([t, [c, r]]) => `<li class="${c}"><span>${esc(t)}</span><b>${esc(r)}</b></li>`).join('')}</ul>
        <div class="pl-res ${verdict[0]}"><b>${verdict[0] === 'bad' ? '❌ ' : verdict[0] === 'warn' ? '⚠️ ' : '✅ '}${esc(verdict[1])}</b></div>
        ${notes.length ? `<ul class="cl-notes">${notes.map(([c, t]) => `<li class="${c}">${ic(t)}</li>`).join('')}</ul>` : ''}`;
      el.querySelectorAll('[data-k]').forEach(b => b.onclick = () => { st[b.dataset.k] = b.dataset.v; draw(); });
    };
    draw();
  };

  /* 2. IAM policy evaluation */
  W.iampolicy = el => {
    const IDP = {
      read: ['ReadInvoices (least privilege)', '{\n  "Effect": "Allow",\n  "Action": ["s3:GetObject", "s3:ListBucket"],\n  "Resource": ["arn:aws:s3:::invoices-prod",\n               "arn:aws:s3:::invoices-prod/*"]\n}', r => r.svc === 's3' && (r.act === 'GetObject' || r.act === 'ListBucket') && r.bucket === 'invoices-prod'],
      s3: ['AmazonS3FullAccess', '{\n  "Effect": "Allow",\n  "Action": ["s3:*", "s3-object-lambda:*"],\n  "Resource": "*"\n}', r => r.svc === 's3'],
      admin: ['AdministratorAccess', '{\n  "Effect": "Allow",\n  "Action": "*",\n  "Resource": "*"\n}', () => true]
    };
    const REQ = [
      { id: 'get', t: 'Download invoices-prod/2026/inv-0042.pdf', svc: 's3', act: 'GetObject', bucket: 'invoices-prod', region: 'ap-south-1' },
      { id: 'hr', t: 'Download hr-payroll/salaries-2026.xlsx', svc: 's3', act: 'GetObject', bucket: 'hr-payroll', region: 'ap-south-1', risk: 'Payroll data. Broad S3 rights reach every bucket in the account: scope the Resource.' },
      { id: 'del', t: 'Delete the invoices-prod bucket', svc: 's3', act: 'DeleteBucket', bucket: 'invoices-prod', region: 'ap-south-1', risk: 'Destructive. Few people should ever have this, and never without a guard-rail.' },
      { id: 'ec2', t: 'Launch 20 GPU servers in us-east-1', svc: 'ec2', act: 'RunInstances', region: 'us-east-1', risk: 'This is what cryptominers do with stolen keys, in regions nobody watches.' },
      { id: 'ct', t: 'Stop CloudTrail logging', svc: 'cloudtrail', act: 'StopLogging', region: 'ap-south-1', risk: 'Attackers switch off logging to hide. Nobody should be able to do this.' },
      { id: 'key', t: 'Create an access key for another user', svc: 'iam', act: 'CreateAccessKey', region: 'global', risk: 'Persistence: an attacker makes keys for a quiet account and keeps access after you rotate theirs.' }
    ];
    const st = { pol: 's3', scpRegion: false, scpTrail: false, boundary: false, deny: false, req: 'hr' };
    const evalR = r => {
      const steps = [];
      let deny = null;
      if (st.deny && r.act === 'DeleteBucket') deny = 'an explicit Deny in the identity policy';
      else if (st.scpTrail && r.svc === 'cloudtrail') deny = 'an explicit Deny in the SCP (protect logging)';
      else if (st.scpRegion && r.region !== 'ap-south-1' && r.region !== 'global') deny = 'an explicit Deny in the SCP (only ap-south-1 allowed)';
      steps.push(['Any explicit Deny?', deny ? 'bad' : 'ok', deny ? `Yes: ${deny}. Deny always wins.` : 'No.']);
      if (deny) return { ok: false, by: deny.replace(/^an /, ''), steps };
      steps.push(['Do the organisation SCPs allow it?', 'ok', st.scpRegion || st.scpTrail ? 'Yes: nothing in the SCP blocks this request.' : 'Yes: default FullAWSAccess SCP.']);
      const inB = !st.boundary || r.svc === 's3' || r.svc === 'cloudwatch';
      steps.push(['Inside the permission boundary?', st.boundary ? (inB ? 'ok' : 'bad') : 'na', st.boundary ? (inB ? 'Yes: the boundary allows s3:* and cloudwatch:*.' : `No: ${r.svc}:${r.act} is outside the boundary (only s3 and cloudwatch).`) : 'No boundary set.']);
      if (!inB) return { ok: false, by: 'the permission boundary', steps };
      const allow = IDP[st.pol][2](r);
      steps.push(['Does an identity policy Allow it?', allow ? 'ok' : 'bad', allow ? `Yes: ${IDP[st.pol][0]} allows ${r.svc}:${r.act} on this resource.` : `No: ${IDP[st.pol][0]} does not cover ${r.svc}:${r.act}${r.bucket ? ' on ' + r.bucket : ''}. Implicit deny.`]);
      return { ok: allow, by: allow ? IDP[st.pol][0] : 'implicit deny (nothing allows it)', steps };
    };
    el.classList.add('widget');
    const draw = () => {
      const r = REQ.find(x => x.id === st.req), e = evalR(r);
      el.innerHTML = `${head('IAM policy evaluator', 'simulation')}
        <p class="w-small">The developer account <code>dev-ravi</code> gets one identity policy. Add guard-rails, then test requests. AWS checks them in this order: explicit Deny, SCPs, permission boundary, then Allow.</p>
        <div class="cl-set"><b>Identity policy</b>${seg('pol', st.pol, Object.entries(IDP).map(([k, v]) => [k, v[0]]))}</div>
        <pre class="w-out cl-json">${esc(IDP[st.pol][1])}</pre>
        <div class="cl-set"><b>Guard-rails</b><div class="cl-tg">
          <label><input type="checkbox" data-g="scpRegion" ${st.scpRegion ? 'checked' : ''}> SCP: deny every region except ap-south-1 (Mumbai)</label>
          <label><input type="checkbox" data-g="scpTrail" ${st.scpTrail ? 'checked' : ''}> SCP: deny cloudtrail:StopLogging and DeleteTrail</label>
          <label><input type="checkbox" data-g="boundary" ${st.boundary ? 'checked' : ''}> Permission boundary: s3:* and cloudwatch:* only</label>
          <label><input type="checkbox" data-g="deny" ${st.deny ? 'checked' : ''}> Add <code>Deny s3:DeleteBucket</code> to the identity policy</label></div></div>
        <div class="tbl-wrap"><table class="cl-mx"><thead><tr><th>Request</th><th>Result</th><th>Decided by</th></tr></thead><tbody>${REQ.map(x => { const y = evalR(x); return `<tr class="${x.id === st.req ? 'sel' : ''}" data-r="${x.id}" tabindex="0"><td>${esc(x.t)}<small>${esc(x.svc)}:${esc(x.act)} · ${esc(x.region)}</small></td><td><span class="cl-v ${y.ok ? 'al' : 'dn'}">${y.ok ? 'ALLOWED' : 'DENIED'}</span></td><td>${esc(y.by)}</td></tr>`; }).join('')}</tbody></table></div>
        <div class="cl-eval"><b>How AWS decided: ${esc(r.t)}</b><ol>${e.steps.map(([q, c, d]) => `<li class="${c}"><span>${esc(q)}</span>${esc(d)}</li>`).join('')}</ol>
        <p class="cl-final ${e.ok ? 'al' : 'dn'}">${e.ok ? 'ALLOWED' : 'DENIED'}${e.ok && r.risk ? ` <small>⚠ ${esc(r.risk)}</small>` : ''}</p></div>`;
      el.querySelectorAll('[data-k]').forEach(b => b.onclick = () => { st[b.dataset.k] = b.dataset.v; draw(); });
      el.querySelectorAll('[data-g]').forEach(c => c.onchange = () => { st[c.dataset.g] = c.checked; draw(); });
      el.querySelectorAll('[data-r]').forEach(tr => { const go = () => { st.req = tr.dataset.r; draw(); }; tr.onclick = go; tr.onkeydown = ev => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); go(); } }; });
    };
    draw();
  };

  /* 3. Microsoft Entra Conditional Access simulator */
  W.entra = el => {
    const POL = [
      ['legacy', 'Block legacy authentication (IMAP, POP, SMTP AUTH)'],
      ['mfa', 'Require MFA for all users'],
      ['phr', 'Require phishing-resistant MFA (passkey) for admins'],
      ['phrall', 'Require phishing-resistant MFA (passkey) for everyone'],
      ['geo', 'Block sign-ins from outside India'],
      ['device', 'Require a company-managed (compliant) device'],
      ['risk', 'Block high-risk sign-ins (ID Protection)']
    ];
    const SC = [
      { who: 'Asha · finance', d: 'Office laptop in Chennai, Outlook', admin: false, legacy: false, abroad: false, managed: true, mfa: true, pk: true, risk: 'low', legit: true },
      { who: 'Ravi · sales', d: 'Personal phone in Bengaluru, Outlook app', admin: false, legacy: false, abroad: false, managed: false, mfa: true, pk: true, risk: 'low', legit: true },
      { who: 'Neha · IT admin', d: 'Work laptop in Pune, signs in with a passkey', admin: true, legacy: false, abroad: false, managed: true, mfa: true, pk: true, risk: 'low', legit: true },
      { who: 'Ankit · travelling', d: 'Work laptop at a conference in Dubai', admin: false, legacy: false, abroad: true, managed: true, mfa: true, pk: true, risk: 'low', legit: true },
      { who: 'Attacker A', d: 'Leaked password, IMAP mail client, Tor exit node', admin: false, legacy: true, abroad: true, managed: false, mfa: false, pk: false, risk: 'high', legit: false },
      { who: 'Attacker B', d: 'Phishing kit relays a user\'s password and MFA code, from a US cloud server', admin: false, legacy: false, abroad: true, managed: false, mfa: true, pk: false, risk: 'medium', legit: false },
      { who: 'Attacker C', d: 'Same phishing kit against the IT admin, through an Indian proxy', admin: true, legacy: false, abroad: false, managed: false, mfa: true, pk: false, risk: 'low', legit: false }
    ];
    const on = { mfa: true };
    const run = s => {
      if (on.legacy && s.legacy) return [false, 'Blocked: legacy authentication'];
      if (on.geo && s.abroad) return [false, 'Blocked: outside India'];
      if (on.risk && s.risk === 'high') return [false, 'Blocked: high sign-in risk'];
      if (s.legacy) return [true, on.mfa || on.phr || on.phrall || on.device ? 'Signed in with only a password: IMAP cannot do MFA, so the policies never applied' : 'Signed in with only a password'];
      const done = [];
      if (on.phrall || (on.phr && s.admin)) { if (!s.pk) return [false, s.mfa ? 'Blocked: a relayed code is not a passkey' : 'Blocked: no passkey']; done.push('passkey'); }
      else if (on.mfa) { if (!s.mfa) return [false, 'Blocked: could not complete MFA']; done.push(s.legit ? 'MFA' : 'MFA (relayed by the phishing kit)'); }
      if (on.device) { if (!s.managed) return [false, s.legit ? 'Blocked: personal device' : 'Blocked: not a company device']; done.push('managed device'); }
      return [true, done.length ? `Allowed after ${done.join(' + ')}` : 'Allowed with just a password'];
    };
    el.classList.add('widget');
    const draw = () => {
      const R = SC.map(s => [s, run(s)]);
      const stopped = R.filter(([s, r]) => !s.legit && !r[0]).length, working = R.filter(([s, r]) => s.legit && r[0]).length;
      const aIn = R.some(([s, r]) => s.who === 'Attacker A' && r[0]);
      const tip = stopped === 3 && working === 4 ? ['ok', 'Strong and usable: every attack fails and every employee can work. Passkeys stop phishing kits because a passkey only works on the real Microsoft sign-in page.']
        : stopped === 3 ? ['warn', 'Every attack fails, but real staff are locked out. People then find workarounds, or the policy gets switched off. Look for a control that blocks attackers without blocking staff.']
        : aIn ? ['bad', 'Attacker A signed in over IMAP, a legacy protocol that cannot do MFA. Blocking legacy authentication is the cheapest fix there is.']
        : ['bad', 'A phishing-kit attacker still gets in. These kits relay the password and the MFA code in real time (adversary-in-the-middle). Only phishing-resistant MFA (passkeys), a managed-device rule or a location rule stops them, and each has a cost.'];
      el.innerHTML = `${head('Conditional Access simulator', 'Microsoft Entra ID')}
        <p class="w-small">Switch policies on and off. Seven sign-ins run against them instantly: four real employees and three attackers. Aim: <b>stop every attacker without locking out staff</b>. (Like many real tenants, these MFA rules cover modern apps only.)</p>
        <div class="cl-tg cl-pols">${POL.map(([k, t]) => `<label><input type="checkbox" data-p="${k}" ${on[k] ? 'checked' : ''}> ${esc(t)}</label>`).join('')}</div>
        <div class="ca-score"><span class="${stopped === 3 ? 'ok' : 'bad'}"><b>${stopped}/3</b> attacks stopped</span><span class="${working === 4 ? 'ok' : 'warn'}"><b>${working}/4</b> employees can work</span></div>
        <ul class="ca-list">${R.map(([s, r]) => { const c = s.legit ? (r[0] ? 'ok' : 'warn') : (r[0] ? 'bad' : 'ok'); return `<li class="${c}"><span class="ca-who">${s.legit ? '👤' : '🕵️'} <b>${esc(s.who)}</b><small>${esc(s.d)}</small></span><span class="ca-out"><b>${r[0] ? 'Signed in' : 'Blocked'}</b><small>${esc(r[1].replace(/^Blocked: /, ''))}</small></span></li>`; }).join('')}</ul>
        <div class="pl-res ${tip[0]}"><b>${tip[0] === 'ok' ? '✅ ' : tip[0] === 'bad' ? '❌ ' : '⚠️ '}${esc(tip[1])}</b></div>`;
      el.querySelectorAll('[data-p]').forEach(c => c.onchange = () => { on[c.dataset.p] = c.checked; draw(); const f = el.querySelector(`[data-p="${c.dataset.p}"]`); if (f) f.focus(); });
    };
    draw();
  };

  /* 4. Terraform misconfiguration hunt */
  W.tfscan = el => {
    const CODE = [
      'provider "aws" {',
      '  region     = "ap-south-1"',
      '  access_key = "AKIA_EXAMPLE_DO_NOT_USE"',
      '  secret_key = "example-secret-do-not-use"',
      '}',
      '',
      'resource "aws_s3_bucket" "backups" {',
      '  bucket = "acme-db-backups"',
      '}',
      '',
      'resource "aws_s3_bucket_public_access_block" "backups" {',
      '  bucket                  = aws_s3_bucket.backups.id',
      '  block_public_acls       = false',
      '  block_public_policy     = false',
      '  ignore_public_acls      = true',
      '  restrict_public_buckets = true',
      '}',
      '',
      'resource "aws_security_group" "web" {',
      '  name = "web-sg"',
      '  ingress {',
      '    from_port   = 443',
      '    to_port     = 443',
      '    protocol    = "tcp"',
      '    cidr_blocks = ["0.0.0.0/0"]',
      '  }',
      '  ingress {',
      '    from_port   = 22',
      '    to_port     = 22',
      '    protocol    = "tcp"',
      '    cidr_blocks = ["0.0.0.0/0"]',
      '  }',
      '}',
      '',
      'resource "aws_instance" "web" {',
      '  ami           = "ami-0abcdef1234567890"',
      '  instance_type = "t3.micro"',
      '  metadata_options {',
      '    http_tokens = "optional"',
      '  }',
      '  root_block_device {',
      '    encrypted = false',
      '  }',
      '}',
      '',
      'resource "aws_db_instance" "orders" {',
      '  engine              = "mysql"',
      '  publicly_accessible = true',
      '  storage_encrypted   = true',
      '  password            = var.db_password',
      '}'
    ];
    const F = [
      { ln: [3, 4], sev: 'Critical', t: 'Hard-coded AWS keys in the provider block', fix: 'Delete them and rotate the key. Let Terraform use a role (OIDC in CI, SSO on laptops).' },
      { ln: [13, 14], sev: 'High', t: 'Block Public Access partly switched off', fix: 'Set all four settings to true: block_public_acls and block_public_policy too.' },
      { ln: [28, 29, 31], sev: 'High', t: 'SSH (port 22) open to the whole internet', fix: 'Remove it and use SSM Session Manager, or allow only a VPN range.' },
      { ln: [38, 39], sev: 'High', t: 'IMDSv1 allowed (http_tokens = "optional")', fix: 'http_tokens = "required" (IMDSv2), so SSRF cannot simply steal role credentials.' },
      { ln: [41, 42], sev: 'Medium', t: 'Unencrypted root disk', fix: 'encrypted = true (better: turn on EBS encryption by default for the account).' },
      { ln: [48], sev: 'High', t: 'Database reachable from the internet', fix: 'publicly_accessible = false; reach it from app subnets only.' }
    ];
    const OK = { 22: 'Port 443 (HTTPS) is the website itself.', 23: 'Port 443 (HTTPS) is the website itself.', 25: 'Port 443 open to everyone is expected for a public website.', 50: 'Fine: the password comes from a variable, which should be fed from a secret store.', 49: 'Good: storage is encrypted.', 15: 'Good: public ACLs are ignored.', 16: 'Good: public policies are restricted.', 2: 'Region choice is not a security problem.', 8: 'Just the bucket name.' };
    const mark = new Set(); let scanned = false;
    el.classList.add('widget');
    const draw = () => {
      const lineF = n => F.find(f => f.ln.includes(n));
      el.innerHTML = `${head('Misconfiguration hunt: main.tf', 'code review')}
        <p class="w-small">You are reviewing a pull request. Tap every line you think is risky, then run the scanner and compare. There are 6 problems.</p>
        <div class="tf-code" role="list">${CODE.map((c, i) => { const n = i + 1, f = lineF(n), cls = [mark.has(n) ? 'mk' : '', scanned && f ? (f.ln.some(x => mark.has(x)) ? 'hit' : 'miss') : '', scanned && !f && mark.has(n) ? 'fa' : ''].join(' '); return `<button class="tf-l ${cls}" data-n="${n}" role="listitem" ${c ? '' : 'tabindex="-1"'}><i>${n}</i><span>${esc(c) || ' '}</span></button>`; }).join('')}</div>
        <div class="w-row"><button class="btn small" data-scan>▶ Run the scanner</button><button class="btn small ghost" data-reset>Reset</button><span class="w-small">${mark.size} line${mark.size === 1 ? '' : 's'} marked</span></div>
        <div data-out></div>`;
      el.querySelectorAll('.tf-l').forEach(b => b.onclick = () => { const n = +b.dataset.n; if (!CODE[n - 1]) return; mark.has(n) ? mark.delete(n) : mark.add(n); scanned = false; draw(); });
      el.querySelector('[data-reset]').onclick = () => { mark.clear(); scanned = false; draw(); };
      el.querySelector('[data-scan]').onclick = () => { scanned = true; draw(); const o = el.querySelector('[data-out]'); if (o) o.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); };
      if (scanned) {
        const found = F.filter(f => f.ln.some(x => mark.has(x))).length, fa = [...mark].filter(n => !lineF(n)).sort((a, b) => a - b);
        el.querySelector('[data-out]').innerHTML = `<div class="pl-res ${found === F.length && !fa.length ? 'ok' : found >= 4 ? 'warn' : 'bad'}"><b>You found ${found} of ${F.length}${fa.length ? `, with ${fa.length} false alarm${fa.length === 1 ? '' : 's'}` : ''}.</b><p>${found === F.length ? 'A sharp review. In real teams a scanner (Checkov, Trivy) runs on every pull request so a human does not have to catch everything.' : 'Scanners catch these patterns every time, which is why they run automatically on every pull request. Your job is the judgement calls they cannot make.'}</p></div>
          <ul class="tf-f">${F.map(f => { const hit = f.ln.some(x => mark.has(x)); return `<li class="${hit ? 'ok' : 'bad'}"><span class="rt-p ${f.sev.toLowerCase() === 'critical' || f.sev === 'High' ? 'high' : 'medium'}">${f.sev}</span><div><b>${hit ? '✅' : '❌ missed'} Line${f.ln.length > 1 ? 's' : ''} ${f.ln[0]}${f.ln.length > 1 ? '–' + f.ln[f.ln.length - 1] : ''}: ${esc(f.t)}</b><small>Fix: ${esc(f.fix)}</small></div></li>`; }).join('')}
          ${fa.map(n => `<li class="warn"><span class="rt-p low">OK</span><div><b>Line ${n} is fine</b><small>${esc(OK[n] || 'Nothing risky on this line.')}</small></div></li>`).join('')}</ul>`;
      }
    };
    draw();
  };

  /* 5. Leaked-key incident drill */
  W.cloudir = el => {
    const LOGS = [
      ['08:41:02', 'GetCallerIdentity', 'user/ci-deploy', '203.0.113.50', true, 'The attacker\'s first question: "whose key is this?"'],
      ['08:41:40', 'ListBuckets', 'user/ci-deploy', '203.0.113.50', true, 'Looking around for data.'],
      ['08:43:15', 'CreateUser support-backup', 'user/ci-deploy', '203.0.113.50', true, 'Persistence: a new user with a boring name.'],
      ['08:43:20', 'CreateAccessKey (support-backup)', 'user/ci-deploy', '203.0.113.50', true, 'Keys for the new user, so access survives your clean-up.'],
      ['08:46:55', 'RunInstances ×20 g5.xlarge · us-east-2', 'user/support-backup', '203.0.113.50', true, 'GPU servers in a region you never use: cryptomining.'],
      ['08:50:10', 'PutObject acme-deploy-artifacts/build-512.zip', 'user/ci-deploy', '10.0.4.12 (company CI runner)', false, 'The normal nightly build upload from your own CI runner.'],
      ['08:55:00', 'ConsoleLogin (MFA: yes)', 'user/ops-meera', '198.51.100.20 (office)', false, 'A colleague signing in from the office with MFA.']
    ];
    const ST = [
      { ctx: '09:12 · GitHub secret scanning: an AWS access key for the IAM user ci-deploy was pushed to a public repository 40 minutes ago. GuardDuty now shows API calls with that key from an unknown IP.', q: 'What do you do first?',
        o: [['Delete the GitHub repository', 0, 'The key is already copied: bots scan GitHub within minutes. Deleting the repo does not stop the key working, and it removes evidence.'], ['Deactivate the access key', 3, 'Contain first. A deactivated key stops working everywhere at once, and you can still investigate it (delete it later).'], ['Read CloudTrail to understand what happened', 1, 'Important, but the attacker is still active while you read. Contain first, then investigate.'], ['Email the developer and wait for a reply', 0, 'Every minute counts. You can talk to them after the key is disabled.']] },
      { logs: true, q: 'Key disabled at 09:14. Now read CloudTrail for that key since the leak (about 08:32), and select every event the attacker made.' },
      { q: 'You found a new IAM user support-backup with its own key, and 20 GPU servers in us-east-2. What next?',
        o: [['Nothing more: the leaked key is already disabled', 0, 'The attacker\'s new user has its own key. They still have access.'], ['Save evidence (snapshots, logs), then delete the attacker\'s user, keys and the 20 servers', 3, 'Eradicate everything they created, after preserving evidence. Then check every region and every IAM change.'], ['Delete the whole AWS account', 0, 'You would destroy the business and the evidence.'], ['Change the root password only', 1, 'Good hygiene, but it does nothing to the attacker\'s IAM user.']] },
      { q: 'Clean-up done. How do you stop this happening again?',
        o: [['Tell developers to be more careful', 0, 'People make mistakes. Controls must not depend on nobody ever slipping.'], ['Make the repository private', 1, 'Helps a little, but private repos leak too, and the key would still last forever.'], ['Replace stored CI keys with short-lived OIDC role credentials, turn on push protection, and add an SCP that denies unused regions', 3, 'Nothing long-lived to leak, leaks blocked before they happen, and a smaller blast radius if something slips.']] },
      { q: 'Who needs to know, and when?',
        o: [['Nobody: it is fixed', 0, 'Incidents must be recorded and reported, even when contained.'], ['Your security lead and management now; legal checks whether personal data was touched; report to CERT-In within 6 hours if it is a reportable incident', 3, 'Correct. In India, CERT-In expects many incidents within 6 hours, and the DPDP Rules add duties if personal data was breached.'], ['Post about it on LinkedIn', 0, 'Communication goes through management, legal and PR, not personal accounts.']] }
    ];
    let i = 0, score = 0; const sel = new Set(); const hist = [];
    el.classList.add('widget');
    const draw = () => {
      if (i >= ST.length) {
        const max = ST.length * 3, pct = Math.round(score / max * 100);
        el.innerHTML = `${head('Leaked-key incident drill', 'result')}<div class="df-end"><b>You scored ${score} / ${max} (${pct}%).</b>
          <p>${pct >= 85 ? 'A calm, correct response: contain, investigate, eradicate, prevent, report.' : pct >= 55 ? 'Good instincts. Practise the order: contain first, then investigate, then remove persistence.' : 'Run it again. Real attackers move in minutes, so the order of actions matters.'}</p>
          <ol class="ir-hist">${hist.map(([q, a, s]) => `<li class="${s === 3 ? 'ok' : s === 0 ? 'bad' : 'warn'}"><small>${esc(q)}</small>${esc(a)}</li>`).join('')}</ol>
          <button class="btn small" data-again>Run the drill again</button></div>`;
        el.querySelector('[data-again]').onclick = () => { i = 0; score = 0; sel.clear(); hist.length = 0; draw(); };
        return;
      }
      const s = ST[i];
      if (s.logs) {
        el.innerHTML = `${head('Leaked-key incident drill', `step ${i + 1} of ${ST.length}`)}<p class="df-ctx">${esc(s.q)}</p>
          <ul class="ir-logs">${LOGS.map((l, j) => `<li><button class="ir-ev ${sel.has(j) ? 'on' : ''}" data-e="${j}" aria-pressed="${sel.has(j)}"><code>${l[0]}</code><b>${esc(l[1])}</b><small>${esc(l[2])} · ${esc(l[3])}</small></button></li>`).join('')}</ul>
          <div class="w-row"><button class="btn small" data-check>Check my selection</button><span class="w-small">${sel.size} selected</span></div><div data-fb></div>`;
        el.querySelectorAll('[data-e]').forEach(b => b.onclick = () => { if (el.querySelector('[data-next]')) return; const j = +b.dataset.e; sel.has(j) ? sel.delete(j) : sel.add(j); draw(); });
        el.querySelector('[data-check]').onclick = () => {
          if (el.querySelector('[data-next]')) return;
          let wrong = 0;
          LOGS.forEach((l, j) => { const b = el.querySelector(`[data-e="${j}"]`), picked = sel.has(j); if (picked !== l[4]) wrong++; b.classList.add(l[4] ? 'att' : 'leg'); if (picked !== l[4]) b.classList.add('wr'); b.insertAdjacentHTML('beforeend', `<em>${l[4] ? '🕵️ attacker' : '✅ legitimate'}: ${esc(l[5])}</em>`); b.disabled = true; });
          const pts = Math.max(0, 3 - wrong); score += pts; hist.push([s.q, wrong ? `${wrong} event${wrong === 1 ? '' : 's'} misjudged` : 'All events classified correctly', pts]);
          el.querySelector('[data-fb]').innerHTML = `<p class="df-fb ${pts === 3 ? 'ok' : pts === 0 ? 'bad' : ''}">${pts === 3 ? '✅ Spot on.' : `🟡 ${wrong} misjudged.`} The attacker\'s IP (203.0.113.50) and the new user support-backup tie the bad events together. Pivot on IP and identity.</p><button class="btn small" data-next>Next step →</button>`;
          el.querySelector('[data-next]').onclick = () => { i++; draw(); };
        };
        return;
      }
      el.innerHTML = `${head('Leaked-key incident drill', `step ${i + 1} of ${ST.length}`)}${s.ctx ? `<p class="df-ctx">🚨 ${esc(s.ctx)}</p>` : ''}<p class="ir-q">${esc(s.q)}</p>
        <div class="ow-opts">${s.o.map((o, j) => `<button class="opt" data-j="${j}">${esc(o[0])}</button>`).join('')}</div><div data-fb></div>`;
      el.querySelectorAll('[data-j]').forEach(b => b.onclick = () => {
        if (el.querySelector('.opt:disabled')) return;
        const o = s.o[+b.dataset.j]; score += o[1]; hist.push([s.q, o[0], o[1]]);
        el.querySelectorAll('[data-j]').forEach(x => { x.disabled = true; if (s.o[+x.dataset.j][1] === 3) x.classList.add('right'); });
        if (o[1] < 3) b.classList.add(o[1] === 0 ? 'wrong' : 'meh');
        el.querySelector('[data-fb]').innerHTML = `<p class="df-fb ${o[1] === 3 ? 'ok' : o[1] === 0 ? 'bad' : ''}">${o[1] === 3 ? '✅' : o[1] === 0 ? '❌' : '🟡'} ${esc(o[2])}</p><button class="btn small" data-next>${i + 1 < ST.length ? 'Next step →' : 'See my result'}</button>`;
        el.querySelector('[data-next]').onclick = () => { i++; draw(); };
      });
    };
    draw();
  };
})();
