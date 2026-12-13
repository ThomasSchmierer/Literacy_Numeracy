# TGS Literacy and Numeracy Framework — web app

A static website for the Toowoomba Grammar School Literacy and Numeracy Framework. Its sections are organised by what people come to do: **The Framework** (why, stages, the 24 targets, who does what), **Your role** (what each teacher is responsible for and does), **Curriculum links** (where the targets come from: the progressions, AC v9 English and Mathematics, the senior syllabuses and the QCE), **Toolkit** (target guides, routines, teaching moves, posters) and **Support** (universal, targeted and intensive support). Every item has one home. **Glossary** and **Admin** are in the footer.

There is no build step and nothing to install. It is plain HTML, CSS and JavaScript, so it runs on GitHub Pages as is, or straight from the folder.

## Files

| File | What it is | Edit it? |
|---|---|---|
| `index.html` | The page shell (header, navigation, footer) | Rarely |
| `styles.css` | All styling. Stage colours are at the top. | For look and feel |
| `app.js` | Pages, grids, routing | For layout changes |
| `audit.js` | Audit mode: flagging, the audit list, export and import | Rarely |
| `data/content.js` | **All the words:** targets, stage focus, lead methods, subject strategies, classroom ideas, routines | **Yes, this is where content changes go** |
| `data/bridge.js` | Curriculum links (official addresses, ACARA codes, why each target, senior syllabuses and the QCE), role pages, support levels, glossary, Admin roadmap and decisions | **Yes** |
| `data/workbook.js` | Curriculum codes and subject evidence, **generated from the Excel workbook** | No. Regenerate it instead. |
| `tools/build-workbook-data.ps1` | Regenerates `data/workbook.js` from `Literacy Numeracy Progressions Alignment.xlsx` | Run after changing the workbook |
| `data/posters.js` | Classroom poster wording (student language) | Yes |
| `posters/` | Generated A4 PDFs of every poster | No. Rebuild with `tools/build-posters.ps1` |
| `tools/build-posters.ps1` | Renders every poster to PDF using Microsoft Edge | Run after content changes |
| `tools/serve.ps1` | Local preview server | — |

## Changing content

- **Wording of a target, method or subject strategy:** edit `data/content.js`. Text can use `**bold**` and `*italic*`. Inside a text string, use curly quotes “like this” rather than straight double quotes.
- **Curriculum codes or subject evidence:** change the Excel workbook, then run this from the app folder:

  ```
  powershell -ExecutionPolicy Bypass -File tools\build-workbook-data.ps1
  ```

  By default it reads the workbook from the folder one level up. The workbook can be open in Excel while you run it.

## Navigation

- Top bar: **Home · The Framework · Your role · Curriculum links · Toolkit · Support**. The footer links **Glossary** and **Admin**.
  - **Home** (`#/`): five doors, the rationale, an "I teach…" picker and a "Go straight to a target" picker.
  - **The Framework** (`#/framework`, `#/literacy`, `#/numeracy`): why, the four stages, the 24 targets, lead/apply/reinforce, measuring progress, documents. Literacy and Numeracy pages give the domains, the stage target grid and who teaches it.
  - **Your role** (`#/roles`, `#/role/<id>`, `#/roles/compare`): one page per role (English, Mathematics, Junior School, Science, Humanities, Health and PE, Technologies, The Arts, Languages, Learning Enhancement, leaders): the responsibility in one sentence, what is not theirs, a lesson, unit and assessment example, their targets or strategies, their curriculum, the first four weeks, routines and posters. Compare shows one target across every subject. Roles are in `data/bridge.js` under `roles`.
  - **Curriculum links** (`#/curriculum…`, `#/progressions`): how the progressions became the targets, each target's sub-elements and codes with the reason it was chosen, AC v9 English and Mathematics by year, other learning areas, and the senior syllabuses and QCE requirement.
  - **Toolkit** (`#/toolkit`, target guides, `#/routine/<id>`, `#/move/<id>`, `#/posters`): everything for the classroom.
  - **Support** (`#/support`): levels of support, referral points, process, EAL/D students.
  - **Admin** (`#/admin`): a site map generated from the navigation, the development roadmap, decisions, questions for review, saved review notes and sources. The site is public, so nothing confidential belongs there.
- Each section has a **secondary bar** under the header listing its parts, defined once in `subnavItems()` in `app.js`. The Admin site map is built from the same lists.
- Old addresses (`#/subjects`, `#/subject/<id>`, `#/resources`, `#/framework#tier2` and so on) are redirected by `redirectFor()` in `app.js`.
- On this site **tier** only means vocabulary tiers. Support is universal, targeted or intensive.
## Teaching moves

Six moves recur across every routine and classroom idea: **Model**, **Talk and listen**, **Practise**, **Write**, **Shared words** and **Check**. Each has a symbol that appears beside every routine and idea, on the guide pages and on the posters. Each move has its own page listing everywhere it's used.

They're defined in `data/content.js` under `moves`. Routines are tagged in `routineMoves` (by routine id), and classroom ideas in `ideaMoves` (by idea title). **If you rename a classroom idea, rename it in `ideaMoves` too**, or it will lose its symbols.

## Posters

Under **Toolkit → Posters** there are three sets. Each poster is viewable in the app, can be printed from its page, and has a ready-made A4 PDF:

- **Classroom posters** (`data/posters.js`): one per shared practice, written in student language, all in the same design. Edit the wording in `data/posters.js`.
- **Subject examples** (also in `data/posters.js`, marked with `subject`): a shared practice applied in one subject and year level. They replace the original three infographics: Year 9 Science report writing, Year 7 Geography reading for meaning, and Year 5 Design and Technologies measurement. More can be added the same way.
- **Staff guides**: one per target (24). They are built automatically from `data/content.js`, so changing a target, idea or subject strategy updates its staff guide too.

The PDFs in `posters/` are generated, not edited by hand. After changing poster or target content, rebuild them (this needs Microsoft Edge, which comes with Windows):

```
powershell -ExecutionPolicy Bypass -File tools\build-posters.ps1
```

## Audit mode

For reviewing the site. Click **Audit mode** at the bottom of any page to show the audit bar:

- **Flag an item:** click it, then click any part of a page (a grid cell, a classroom idea, a heading, a table row). A form opens with the location and the current text filled in. Add the problem or recommendation, a suggested change, a type and a priority.
- **Note on this page:** a note about the page as a whole.
- **Audit list:** the hidden list of every note, with filters (Open, Resolved, All), and options to go to the page, edit a note, mark it resolved or delete it.
- **Export report (.md):** a structured report grouped by page, ready to review. **Export data (.json)** keeps the full list so it can be imported into another browser, for example to combine notes from several reviewers with **Import**.

Notes are saved in the browser you are using. To keep them somewhere central, use **Save to GitHub** below; otherwise export the list to keep it or pass it on.

### Save to GitHub

In the audit list, **Save notes to GitHub…** saves your notes into this repository as `audit/<your-name>.json` (all notes) and `audit/<your-name>.md` (the readable report). Once connected, notes save automatically about 15 seconds after each change, and **Save now** saves straight away.

It needs a fine-grained access token, made once per reviewer:

1. On GitHub, go to **Settings → Developer settings → Fine-grained tokens → Generate new token**.
2. **Repository access:** Only select repositories → `Literacy_Numeracy`.
3. **Permissions:** Contents → **Read and write**. Nothing else.
4. Copy the token and paste it into the form with your name.

The token stays in that browser only and is sent only to GitHub. **Disconnect** removes it. If you use the site in more than one browser with the same name, each save merges the notes, so nothing is lost. Notes you delete are removed from the file at the next save.

The repository is public, so saved notes can be read by anyone with the link. Each save is a commit, so pull before making local changes (`git pull`). The owner and repository the notes go to are set in `GH` at the top of `audit.js`.

## Preview on your computer

Double-click `index.html`; it works straight from the folder. Or run the local server and open http://localhost:8080:

```
powershell -ExecutionPolicy Bypass -File tools\serve.ps1
```

## Publish on GitHub Pages (no Git needed)

1. Sign in at github.com and create a new repository (for example `tgs-literacy-numeracy`).
2. On the new repository's page, choose **uploading an existing file**. Drag in **everything inside this folder**: `index.html`, `styles.css`, `app.js`, `audit.js`, `README.md`, `.nojekyll`, and the `data`, `posters` and `tools` folders. Then **Commit changes**. (`.nojekyll` is a hidden file; if Windows hides it, it can be skipped.)
3. Go to **Settings → Pages**. Under *Build and deployment*, set **Source: Deploy from a branch**, **Branch: main**, folder **/ (root)**, then **Save**.
4. After a minute or two the site is live at `https://<your-username>.github.io/tgs-literacy-numeracy/`.

To update the site later, upload the changed files the same way. GitHub replaces files that have the same name.

**Visibility:** on a free GitHub account, Pages sites are public, so anyone with the link can read the site. The content is a draft framework for internal review. If it shouldn't be public yet, use a GitHub plan that supports private Pages, or keep sharing it as a folder until it's approved.
