# CEH Atlas

A beginner-friendly security learning site laid out like a route map. Plain HTML/CSS/JS, no build step, works on GitHub Pages.

- **74 lessons ("stations") on 3 routes:** CEH path (46, starting with networking basics), SOC L1 analyst (16) and Junior VAPT (12)
- **45 interactive demos:** packet journeys, subnetting, a switch MAC table, routing and ACL labs, an alert triage shift, Windows event IDs, a CVSS 3.1 calculator, a Repeater-style request lab, JWT attacks, a root-the-box terminal and more
- A quiz in every lesson, **5 chained mock interviews** (68 questions), a command library and a **Glossary A-Z** (193 plain-English terms)
- A **chat assistant** (bottom right) with a free offline Guide mode and an optional AI tutor

## Upload to GitHub Pages (first time)

1. On GitHub create a new **public** repo named `ceh`.
2. Unzip `ceh-site.zip`. Open the `ceh` folder inside it.
3. In the repo click **Add file → Upload files** and drag in **everything inside** the `ceh` folder (`index.html`, `README.md`, `.nojekyll`, and the `css` and `js` folders). Commit.
4. Go to **Settings → Pages**, set Source to **Deploy from a branch**, branch `main`, folder `/ (root)`, Save.
5. After 1-2 minutes it is live at `https://<your-username>.github.io/ceh/`. Press Ctrl+F5 after every update.

Tip: `.nojekyll` is a hidden file. If your file browser hides it, that's fine; the site still works without it.

## Updating later

- Only lesson text changed → upload the changed files in `js/content/`.
- `index.html` or `css/style.css` changed, or a new folder appeared (like `js/vendor/`) → upload everything again.

## Where things live

| File | What's inside |
|---|---|
| `js/content/foundations.js` | Welcome, Linux, Windows, lab setup |
| `js/content/network.js` | Networking basics (CCNA-style): how networks talk, OSI, IP and subnets, switching, routing, DHCP/DNS/ARP, NAT, ports, firewalls, Cisco CLI |
| `js/content/ceh-a.js` … `ceh-d.js` | CEH modules 1-6, 7-12, 13-15, 16-20 |
| `js/content/cloud.js` | Cloud security deep dive + "What's new 2024-26" |
| `js/content/career.js` | Interview tips, career-switch story, SOC vs VAPT, exam plan |
| `js/content/soc-a.js`, `soc-b.js` | SOC L1 analyst route |
| `js/content/vapt.js` | Junior VAPT route |
| `js/content/mock.js` | Chained mock interviews (`[[phrase\|nextQuestion]]` creates a follow-up) |
| `js/content/commands.js` | Command library from the Kali, Linux and Windows notes |
| `js/content/glossary.js` | Glossary A-Z: `[term, definition, lessonId, 'aliases']` |
| `js/content/tracks.js` | Routes and future track ideas (DFIR, threat hunting, AD, cloud, GRC, AppSec) |
| `js/widgets*.js` | Interactive demos (core, networking, SOC, VAPT) |
| `js/app.js` | Router, progress, quizzes, search, glossary page, mock interview engine |
| `js/chat.js` | Chat assistant |
| `js/vendor/` | Anthropic TypeScript SDK 1.16.0 for the AI tutor, with its license notices |

## Chat assistant

- **Guide (default, free, offline):** answers from this site only. It knows ports (`port 3389`), Windows event IDs (`event 4625`), logon types, "X vs Y" comparisons, commands, glossary terms and which route to follow, and links to the right lesson.
- **AI tutor (optional):** answers open questions with Claude. Each visitor pastes **their own** Anthropic API key (from the Claude Console, platform.claude.com) in the ⚙ settings. The key stays in that visitor's browser (only for the session unless they tick "Remember"), is sent only to `api.anthropic.com`, and usage is billed to their account. Models: Claude Opus 5.5 (default), Sonnet 5.5, Haiku 5.5.
- **Never put an API key in these files.** GitHub Pages sites are public, so anyone could copy it.

## Adding a new track later

Create `js/content/<track>.js` with `ATLAS.section({ track: '<track>', ... })`, add a `<script>` tag for it in `index.html`, and set its status to Live in `tracks.js`.

## Saved in the browser

Progress is saved in localStorage (`ceh-atlas-v1`). Use **Tracks → Download backup** before clearing the browser. Other keys: `ceh-atlas-theme`, `ceh-atlas-portbest`, `ceh-atlas-shift`, `ceh-atlas-webcheck`, `ceh-atlas-chatmode`, `ceh-atlas-ai` (chosen model, plus the key only if "Remember" is ticked).
