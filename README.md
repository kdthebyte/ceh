# CEH Atlas

A beginner-friendly security learning site laid out like a route map. Plain HTML/CSS/JS, no build step, works on GitHub Pages.

- **88 lessons ("stations") on 5 routes:** CEH path (41, starting with networking basics), Cloud security (10, AWS and Azure from zero), SOC L1 analyst (16), Junior VAPT (12) and AI security (9)
- **59 interactive labs:** packet journeys, subnetting, routing and ACL labs, an alert triage shift, a CVSS calculator, a root-the-box terminal, a prompt-injection lab, an AI agent approval lab, an S3 bucket lab, an IAM policy simulator, Entra Conditional Access, a Terraform scanner, a cloud incident timeline and more
- **Tools hub** (47 tools grouped by phase: recon, scanning, web, exploitation, detection, forensics, cloud and more) with how each one works
- **OWASP hub** with the current lists (Web 2025, API 2023, LLM 2026, Agentic 2026, Mobile, CI/CD, Kubernetes) and a live check for newer releases
- **News page:** headlines, newly exploited vulnerabilities (CISA KEV), trending security projects, CTFs and events
- **6 mock interviews (90 questions)** that check your answers: an offline coach, or an AI interviewer with your own API key
- A quiz in every lesson, a command library, a **Glossary A-Z** (203 terms) and a **chat assistant** (bottom right)

## Upload to GitHub Pages (first time)

1. On GitHub create a new **public** repo named `ceh`.
2. Unzip `ceh-site.zip`. Open the `ceh` folder inside it.
3. In the repo click **Add file → Upload files** and drag in **everything inside** the `ceh` folder (`index.html`, `README.md`, `.nojekyll`, and the `css`, `js`, `data` and `scripts` folders). Commit. The `.github` folder is uploaded separately, see "Turn on automatic news" below.
4. Go to **Settings → Pages**, set Source to **Deploy from a branch**, branch `main`, folder `/ (root)`, Save.
5. After 1-2 minutes it is live at `https://<your-username>.github.io/ceh/`. Press Ctrl+F5 after every update.

Tip: `.nojekyll` is a hidden file. If your file browser hides it, that's fine; the site still works without it.

## Updating later

- Only lesson text changed → upload the changed files in `js/content/`.
- `index.html` or `css/style.css` changed, or a new folder appeared (like `js/vendor/`) → upload everything again.

## Turn on automatic news (one time)

The News page works straight away: it loads live data in the visitor's browser. For a fuller feed (security news sites refreshed twice a day), a small GitHub robot updates `data/news.json`:

1. In the repo click **Add file → Create new file** and type the name `.github/workflows/update-news.yml` (typing the `/` makes the folders).
2. Paste the contents of the same file from the zip. Commit.
3. Open the **Actions** tab. If asked, click **I understand my workflows, go ahead and enable them**. Open **Update news**, then **Run workflow**.
4. Only if the run fails with a permission error: Settings → Actions → General → Workflow permissions → **Read and write permissions** → Save, then run it again.

GitHub pauses scheduled robots after 60 days without commits in the repo. If the news stops updating, open Actions → Update news → **Enable workflow**.

## Mock interviews

- **Offline coach (default, free):** every question has key points that interviewers listen for. Your answer (typed, or spoken with 🎤 in Chrome/Edge) is checked for those ideas in your own words, you see covered and missed points, a verdict and the correct answer. The next question follows from what you said, and openers rotate on each visit. It checks ideas, not whether every sentence is right.
- **AI interviewer (online):** Claude grades your exact answer, lists wrong statements with the correct fact, writes a model answer and asks a fresh follow-up every turn. It uses the same visitor-owned API key as the chat's AI tutor. If the AI can't be reached, the offline coach takes over.
- Key points live in `js/content/mock-more.js` as `'Label=synonym/another phrase/wild*'`.

## Where things live

| File | What's inside |
|---|---|
| `js/content/foundations.js` | Welcome, Linux, Windows, lab setup |
| `js/content/network.js` | Networking basics (CCNA-style): how networks talk, OSI, IP and subnets, switching, routing, DHCP/DNS/ARP, NAT, ports, firewalls, Cisco CLI |
| `js/content/ceh-a.js` … `ceh-d.js` | CEH modules 1-6, 7-12, 13-15, 16-20 |
| `js/content/cloud-basics.js`, `cloud.js`, `cloud-ops.js` | Cloud route: AWS and Azure from zero, deep dive, IaC and incident response |
| `js/content/ai.js` | AI security route |
| `js/content/tools.js`, `owasp.js`, `news.js` | Tools hub, OWASP lists, recurring events |
| `js/content/career.js` | Interview tips, career-switch story, SOC vs VAPT, exam plan |
| `js/content/soc-a.js`, `soc-b.js` | SOC L1 analyst route |
| `js/content/vapt.js` | Junior VAPT route |
| `js/content/mock.js`, `mock-more.js` | Interview questions (`[[phrase\|nextQuestion]]` creates a follow-up) and key points for the answer checker |
| `js/content/commands.js` | Command library from the Kali, Linux and Windows notes |
| `js/content/glossary.js` | Glossary A-Z: `[term, definition, lessonId, 'aliases']` |
| `js/content/tracks.js` | Routes and future track ideas (DFIR, threat hunting, AD, cloud, GRC, AppSec) |
| `js/widgets*.js` | Interactive labs (core, networking, SOC, VAPT, AI, cloud) |
| `js/page-tools.js`, `page-owasp.js`, `page-news.js` | Tools, OWASP and News pages |
| `js/interview.js` | Mock interviews: offline answer checker and AI interviewer |
| `js/app.js` | Router, progress, quizzes, search, glossary page |
| `.github/workflows/update-news.yml`, `scripts/build-news.mjs`, `data/news.json` | The news robot and its output |
| `js/chat.js` | Chat assistant |
| `js/vendor/` | Anthropic TypeScript SDK 1.16.0 for the AI tutor, with its license notices |

## Chat assistant

- **Guide (default, free, offline):** answers from this site only. It knows ports (`port 3389`), Windows event IDs (`event 4625`), logon types, "X vs Y" comparisons, commands, glossary terms and which route to follow, and links to the right lesson.
- **AI tutor (optional):** answers open questions with Claude. Each visitor pastes **their own** Anthropic API key (from the Claude Console, platform.claude.com) in the ⚙ settings. The key stays in that visitor's browser (only for the session unless they tick "Remember"), is sent only to `api.anthropic.com`, and usage is billed to their account. Models: Claude Opus 5.5 (default), Sonnet 5.5, Haiku 5.5.
- **Never put an API key in these files.** GitHub Pages sites are public, so anyone could copy it.

## Adding a new track later

Create `js/content/<track>.js` with `ATLAS.section({ track: '<track>', ... })`, add a `<script>` tag for it in `index.html`, and set its status to Live in `tracks.js`.

## Saved in the browser

Progress is saved in localStorage (`ceh-atlas-v1`). Use **Tracks → Download backup** before clearing the browser. Other keys: `ceh-atlas-theme`, `ceh-atlas-portbest`, `ceh-atlas-shift`, `ceh-atlas-webcheck`, `ceh-atlas-chatmode`, `ceh-atlas-iv` (interview mode and recently asked questions), `ceh-atlas-news` (news cache), `ceh-atlas-ai` (chosen model, plus the key only if "Remember" is ticked).
