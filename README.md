# The Glass Fish 🐟 — A Zebrafish Research Quest

A branching-scenario game that teaches core vascular-development biology
(angiogenesis, lymphangiogenesis, in vivo imaging, experimental design) while
showing first/second-year pre-health students that **research is a thrilling path
worth taking**. Built for a developmental-biology lab (zebrafish / vascular
development).

There are **three pieces**, all self-contained and free to host:

| Piece | What it is | Where it lives |
|---|---|---|
| **Web build** | Flashy, animated single-page game for a website demo | GitHub Pages (`index.html`) |
| **Canvas build** | Slimmed-down single HTML file for the Canvas LMS | `canvas/zebrafish-research-quest.html` |
| **Instructor decoder** | Paste a student's code to see their progress | GitHub Pages (`instructor/`) |

> **Privacy:** No student data is ever collected — no names, logins, analytics, or
> network calls. A student's run is encoded into a short, opaque, checksummed
> code that contains only their choices. See `scenario-design.md` §5.

---

## Repository layout

```
index.html                         ← flashy web game (GitHub Pages landing page)
assets/
  styles.css                       ← web game styles
  scenario.js                      ← scenario content + scoring (SHARED)
  code.js                          ← progress-code encode/decode (SHARED)
  game.js                          ← web game engine + animated SVG art
instructor/
  index.html                       ← instructor decoder (loads ../assets/*.js)
canvas/
  zebrafish-research-quest.html    ← single self-contained file for Canvas
scenario-design.md                 ← design doc + science sources (for the prof)
README.md                          ← this file
_guide_text/                       ← scratch: extracted text of the design guide (safe to delete)
.claude/                           ← local dev server config (safe to delete before upload)
```

`scenario.js` and `code.js` are the single source of truth for the web game and
the decoder. The Canvas file inlines an **identical copy** of both (it must be one
file with no external requests). If you change the scenario, update **both** the
`assets/` files and the inlined copies in the Canvas file — each is marked
`KEEP IN SYNC`.

---

## 1. Deploy the web build + decoder on GitHub Pages

1. Create a new GitHub repository and upload the whole folder (you can delete
   `_guide_text/` and `.claude/` first — they're just local scratch).
2. In the repo, go to **Settings → Pages**.
3. Under **Build and deployment**, set **Source = Deploy from a branch**, branch
   `main` (or `master`), folder `/ (root)`. Save.
4. After a minute, your site is live at
   `https://<your-username>.github.io/<repo-name>/`
   - **Game:** that URL (it serves `index.html`).
   - **Decoder:** `https://<your-username>.github.io/<repo-name>/instructor/`

That's it — no build step, no dependencies. Bookmark the decoder URL for grading.

---

## 2. Put the game in Canvas

Canvas's Rich Content Editor **strips `<script>` tags** from anything typed into a
page, so the game must be served as an **uploaded file**, not pasted into a page
body. The single file `canvas/zebrafish-research-quest.html` is built for exactly
this.

**Option A — link to it (simplest):**
1. Course **Files → Upload** `zebrafish-research-quest.html`.
2. Add it to a Module, or link it from a Page. Students click it and it opens and
   runs.

**Option B — embed it inline on a Page (iframe):**
1. Upload the file to **Files** (as above).
2. Find its file URL. Easiest: in Files, click the file, copy the address; it looks
   like `https://<school>.instructure.com/courses/<id>/files/<fileid>`.
3. On a Page, click the editor's **`</>` (HTML)** toggle and paste:
   ```html
   <iframe src="https://<school>.instructure.com/courses/<id>/files/<fileid>/download?wrap=1"
           width="100%" height="800" style="border:0" title="The Glass Fish"></iframe>
   ```
4. Save. The game renders inside the page.

> If your Canvas admin has locked down file scripting and Option B shows a blank
> frame, use Option A (direct link) — that always works.

---

## 3. How scoring/reporting works for students

1. A student plays either build to the end.
2. They get a **progress code** like `GK2Q-F9UV-UGTH-S3M` and a "Copy code" button.
3. They submit the code to you — e.g. paste it into a Canvas **Text Entry**
   assignment, type it on a worksheet, or email it.
4. You open the **decoder**, paste the code (single) or a whole class (one per
   line), and see scores, each decision, badges, and an integrity flag.

Because the decoder shares the game's exact logic, a **mistyped or hand-edited
code is rejected** (it fails the checksum). Codes are interchangeable across the
web and Canvas builds.

---

## Customizing the content

- **All text, options, points, feedback, science notes, badges, and tiers** live
  in `assets/scenario.js` (and the inlined copy in the Canvas file). Editing is
  plain text — no build tools.
- To **rename the mentor, swap the featured gene, or adjust the science**, see the
  faculty review questions in `scenario-design.md` §4.
- **University colors:** the theme uses green + yellow accents via CSS variables
  at the top of `assets/styles.css` (and the `:root` block in the Canvas file).
- If you change the number of decisions, update `CHOICE_COUNT` in `code.js`
  (and the inlined copy) to match.

---

## Local preview (optional)

From this folder, run any static server, e.g. Python:

```
python -m http.server 8765
```

Then open `http://localhost:8765/` (game),
`http://localhost:8765/instructor/` (decoder), or
`http://localhost:8765/canvas/zebrafish-research-quest.html` (Canvas build).

---

## Credits & license notes

- Instructional design follows *Branching Scenarios: A Guide for Higher Ed*
  (Gwenna Moss Centre for Teaching and Learning, University of Saskatchewan,
  CC BY-NC-SA 4.0) — https://www.saskoer.ca/branchingscenarios/
- Science content is drafted for faculty review; see `scenario-design.md` for
  sources. Please have the faculty partner confirm before publishing.
