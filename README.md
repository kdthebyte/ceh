# CEH Atlas

A beginner-friendly security learning site laid out like a route map. Plain HTML/CSS/JS, no build step, works on GitHub Pages.

- **98 lessons ("stations") on 6 routes:** CEH path (41, starting with networking basics), Cloud security (10, AWS and Azure from zero), SOC L1 analyst (16), Junior VAPT (12), AI security (9) and **CTF practice (10)**
- **Attack simulator (new in round 5):** 11 animated attacks in 22 versions on a pretend company network, across IoT devices, PCs, servers, web apps and APIs, cloud, mobile phones, Wi-Fi and people: DDoS (SYN flood, amplification, HTTP flood), an IoT botnet, phishing to fake invoice, SQL injection, stored XSS, command injection, broken access control (IDOR, hidden admin page, mass assignment), privilege escalation (Linux and Windows), ransomware, cloud attacks (SSRF to the metadata service, a key leaked on GitHub), a fake app on a phone, man-in-the-middle (ARP spoofing, evil twin Wi-Fi) and password attacks (brute force, spraying, credential stuffing). Each one plays step by step, shows the email, code, request or phone screen in a close-up, shows what defenders see in the logs, and lets you switch defences on to see which ones block it, which only spot it and which popular ideas don't help
- **65 interactive labs:** packet journeys, subnetting, routing and ACL labs, an alert triage shift, a CVSS calculator, a root-the-box terminal, a prompt-injection lab, an S3 bucket lab, an IAM policy simulator, a practice CTF room, a mini CTF with a decoder and more
- **Mock interviews with a Gemini AI interviewer** (free with your own Google key): build an interview for a role, company type, level or a real job post, a "this week's news" round, an AI coach summary and questions read aloud. An offline coach (6 interviews, 90 questions) works with no key at all
- **News page:** headlines, newly exploited vulnerabilities (CISA KEV), trending security projects, CTFs and events, plus a Gemini briefing of this week's trends and "✨ Explain simply" on every headline
- **Tools hub** (47 tools by phase) and **OWASP hub** (Web 2025, API 2023, LLM 2026, Agentic 2026, Mobile, CI/CD, Kubernetes) with a live check for newer releases
- A quiz in every lesson, a command library, a **Glossary A-Z** (216 terms) and a **chat assistant** (bottom right)

## Upload to GitHub Pages (first time)

1. On GitHub create a new **public** repo named `ceh`.
2. Unzip `ceh-site.zip`. Open the `ceh` folder inside it.
3. In the repo click **Add file → Upload files** and drag in **everything inside** the `ceh` folder (`index.html`, `README.md`, `.nojekyll`, and the `css`, `js`, `data` and `scripts` folders). Commit. The `.github` folder is uploaded separately, see "Turn on automatic news" below.
4. Go to **Settings → Pages**, set Source to **Deploy from a branch**, branch `main`, folder `/ (root)`, Save.
5. After 1-2 minutes it is live at `https://<your-username>.github.io/ceh/`. Press Ctrl+F5 after every update.

Tip: `.nojekyll` is a hidden file. If your file browser hides it, that's fine; the site still works without it.

## Updating later

- Only lesson text changed → upload the changed files in `js/content/`.
- `index.html` or `css/style.css` changed, or a new file appeared (like `js/content/ctf.js` and `js/widgets-ctf.js` in round 4, or `js/page-attacks.js`, `js/content/attacks.js` and `js/content/attacks-2.js` in round 5) → upload everything again.
- If `.github/workflows/update-news.yml` changed → open that file in the repo, click the ✏️ pencil, replace its text with the new one and commit.

## Connect Gemini (free AI for interviews, news and chat)

1. Open [Google AI Studio → API keys](https://aistudio.google.com/apikey) and sign in with a Google account. No card is needed.
2. Click **Create API key** and copy it.
3. On the site open **Interviews** (top menu). In the **Connect Gemini** box at the top, paste the key and press **Connect & test**. The site sends one tiny test message and shows which free models your key can use.
4. Leave the model on **Gemini Auto**. It starts with the smartest free model and moves to the next one by itself when a model's free limit runs out.

Good to know:

- **Free limits:** Google limits free requests per model per day (roughly 20 a day on the bigger models and about 500 on Flash-Lite; it changes them often). They reset at midnight US Pacific time, which is about **1:30 PM India time** (12:30 PM in the US summer). When every free model is used up, the offline coach takes over.
- **Privacy:** on the free tier Google may use what you send to improve its products. Don't paste personal details (phone number, address, company secrets) into interviews or chat.
- **Where the key goes:** it stays in your browser, only for this tab unless you tick "Remember", and is sent only to `generativelanguage.googleapis.com`.
- **Never put an API key in these files.** GitHub Pages sites are public, so anyone could copy it.

## Turn on automatic news (one time)

The News page works straight away: it loads live data in the visitor's browser. For a fuller feed (security news sites refreshed twice a day), a small GitHub robot updates `data/news.json`:

1. In the repo click **Add file → Create new file** and type the name `.github/workflows/update-news.yml` (typing the `/` makes the folders).
2. Paste the contents of the same file from the zip. Commit.
3. Open the **Actions** tab. If asked, click **I understand my workflows, go ahead and enable them**. Open **Update news**, then **Run workflow**.
4. Only if the run fails with a permission error: Settings → Actions → General → Workflow permissions → **Read and write permissions** → Save, then run it again.

**Optional, AI briefing for every visitor:** give the robot its own Gemini key as a GitHub secret. A secret is a locked box: only the robot can read it, it never appears in the files or on the site.

1. In the repo open **Settings → Secrets and variables → Actions → New repository secret**.
2. Name: `GEMINI_API_KEY`. Secret: a Gemini key from AI Studio (you can create a second key just for the robot). Click **Add secret**.
3. Run **Actions → Update news → Run workflow** once. The News page now shows "Trending this week, explained", written by Gemini from the collected headlines, linked to the right lessons. It uses at most a couple of free requests a day, and none when the top stories haven't changed.

Without the secret everything else still works, and visitors who connected their own key can still press "Explain this week's trends". The free tier can't search Google live, so the briefing is written from the headlines the site has collected.

GitHub pauses scheduled robots after 60 days without commits in the repo. If the news stops updating, open Actions → Update news → **Enable workflow**.

## Mock interviews

- **AI interviewer (Gemini, free):** builds a real interview for you. Choose the role (SOC L1, junior VAPT, cloud, AI security, networking/CEH basics, HR and career switch, mixed panel), the company type, your level and a focus, or paste a job post and a few lines about your background. Every turn the AI grades your exact answer, lists wrong statements with the correct fact, writes a model answer and asks a fresh follow-up. At the end you get a coach summary: strengths, gaps, lessons to revise and a plan for the next try.
- **"This week's news" round:** questions about the trending attacks and bugs on the News page, the way interviewers ask "what's a recent incident you read about?".
- **Read aloud and answer by voice:** questions can be spoken (🔊) and answered with 🎤 in Chrome or Edge.
- **Offline coach (no key, no internet needed after the page loads):** every question has key points interviewers listen for. Your answer is checked for those ideas in your own words; you see covered and missed points, a verdict and the correct answer. If the AI can't be reached or the free limit runs out, the offline coach carries on.
- **Anthropic Claude (paid)** works too, with a key from the Claude Console.
- Key points live in `js/content/mock-more.js` as `'Label=synonym/another phrase/wild*'`.

## CTF practice route

Ten lessons for complete beginners: what a CTF (Capture The Flag) is, which platform to start with (TryHackMe, Hack The Box, picoCTF, OverTheWire, CyberDefenders and others), how to set up the account safely, AttackBox vs OpenVPN, how a room works, a step-by-step method, Jeopardy puzzles, blue-team (SOC) challenges, what to do when stuck, and a 30-day plan with honest CV lines. It has a pretend room and a mini CTF that run offline in the browser.

## Attack simulator

Open **Attacks** in the top menu (or `#/attacks`). Pick an attack on the "Where attacks land" map or from the cards, press **▶ Play** (or **Next step** to go at your own pace), then switch on defences and run it again. The result card says which step a defence stopped it at, what only spotted it, and what didn't help. Every page also has the short forms explained, real incidents, MITRE ATT&CK and OWASP labels, a ready interview answer and links to the matching lessons. Lessons link back with a "Watch it happen" strip, and the chat assistant answers "show me how ransomware happens".

Everything is made up and safe: the company is "Kestrel", addresses use documentation and private ranges (192.0.2.x, 198.51.100.x, 203.0.113.x, 192.168.x.x) and `.example` domains, and the cloud keys are AWS's own published example keys. The commands and payloads only show the idea; they are not working attack recipes.

To add an attack, copy one `A.attacks.push({...})` block in `js/content/attacks-2.js`: `nodes` (positions on a 960 × 540 stage, with optional `m: [x, y]` for the phone layout on a 420 × 700 stage), `steps` with `flows` (`'from>via>to'`, label, kind), `defs` (defences with `fx` effects: `stop`, `detect`, `slow` or `none` at a step) and `end` text. Area boxes grow to fit the nodes inside them, and arrow labels find a free spot by themselves.

## Where things live

| File | What's inside |
|---|---|
| `js/content/foundations.js` | Welcome, Linux, Windows, lab setup |
| `js/content/network.js` | Networking basics (CCNA-style): how networks talk, OSI, IP and subnets, switching, routing, DHCP/DNS/ARP, NAT, ports, firewalls, Cisco CLI |
| `js/content/ceh-a.js` … `ceh-d.js` | CEH modules 1-6, 7-12, 13-15, 16-20 |
| `js/content/cloud-basics.js`, `cloud.js`, `cloud-ops.js` | Cloud route: AWS and Azure from zero, deep dive, IaC and incident response |
| `js/content/ai.js` | AI security route |
| `js/content/ctf.js` | CTF practice route and its glossary terms |
| `js/content/tools.js`, `owasp.js`, `news.js` | Tools hub, OWASP lists, recurring events |
| `js/content/career.js` | Interview tips, career-switch story, SOC vs VAPT, exam plan |
| `js/content/soc-a.js`, `soc-b.js` | SOC L1 analyst route |
| `js/content/vapt.js` | Junior VAPT route |
| `js/content/mock.js`, `mock-more.js` | Interview questions (`[[phrase\|nextQuestion]]` creates a follow-up) and key points for the answer checker |
| `js/content/commands.js` | Command library from the Kali, Linux and Windows notes |
| `js/content/glossary.js` | Glossary A-Z: `[term, definition, lessonId, 'aliases']` |
| `js/content/tracks.js` | Routes and future track ideas (DFIR, threat hunting, AD, GRC, AppSec) |
| `js/widgets*.js` | Interactive labs (core, networking, SOC, VAPT, AI, cloud, CTF) |
| `js/content/attacks.js`, `attacks-2.js` | Attack simulations (DDoS, IoT, phishing, injection, access control in the first file; privilege escalation, ransomware, cloud, mobile, MITM, passwords in the second) and the short-form decoder |
| `js/page-attacks.js` | Attack simulator: gallery, the animation engine, defences, logs, close-ups and results |
| `js/page-tools.js`, `page-owasp.js`, `page-news.js` | Tools, OWASP and News pages (the News page also holds the Gemini briefing and "Explain") |
| `js/interview.js` | Mock interviews: interview builder, AI interviewer, offline answer checker, coach summary, read aloud |
| `js/ai-keys.js` | Shared AI settings (Gemini or Claude, model, visitor keys), Gemini Auto and the Gemini API calls |
| `js/app.js` | Router, progress, quizzes, search, glossary page |
| `.github/workflows/update-news.yml`, `scripts/build-news.mjs`, `data/news.json` | The news robot (and its optional Gemini briefing) and its output |
| `js/chat.js` | Chat assistant |
| `js/vendor/` | Anthropic TypeScript SDK 1.16.0 for Claude, with its license notices |

## Chat assistant

- **Guide (default, free, offline):** answers from this site only. It knows ports (`port 3389`), Windows event IDs (`event 4625`), logon types, "X vs Y" comparisons, commands, glossary terms and which route to follow, and links to the right lesson.
- **AI tutor (optional):** answers open questions with AI, using the same key and model as the interviews (⚙ settings):
  - **Google Gemini, free tier:** Gemini Auto (recommended), Gemini 4 Hydrogen, Gemini 3.8 Flash, Gemini 3.5 Flash-Lite or Gemini 3.1 Flash-Lite. In the chat, Auto starts with the fastest model. Calls go only to `generativelanguage.googleapis.com`.
  - **Anthropic Claude, paid:** key from the Claude Console (platform.claude.com/settings/keys), billed to the visitor's Anthropic account. Models: Claude Haiku 5.5 (cheapest), Sonnet 5.5, Opus 5.5. Calls go only to `api.anthropic.com`.

## Adding a new track later

Create `js/content/<track>.js` with `ATLAS.section({ track: '<track>', ... })`, add a `<script>` tag for it in `index.html`, and add it to `tracks.js` with status Live.

## Saved in the browser

Progress is saved in localStorage (`ceh-atlas-v1`). Use **Tracks → Download backup** before clearing the browser. Other keys: `ceh-atlas-theme`, `ceh-atlas-portbest`, `ceh-atlas-shift`, `ceh-atlas-webcheck`, `ceh-atlas-chatmode`, `ceh-atlas-owasp`, `ceh-atlas-iv` (interview settings and recently asked questions), `ceh-atlas-news` (news cache and the last briefing), `ceh-atlas-news-x` (saved "Explain simply" answers), `ceh-atlas-ctf` (CTF checklist and mini CTF score), `ceh-atlas-sims` (attack simulator record: watched, stopped, spotted; included in the backup), `ceh-atlas-ai` (chosen model, plus the Claude `key` and Gemini `gkey` only if "Remember" is ticked) and `ceh-atlas-ai-gx` (Gemini models whose free limit ran out today). Without "Remember", keys live in sessionStorage and disappear when the tab closes.
