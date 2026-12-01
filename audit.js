/* Self-audit mode: flag any item on the site, record a problem or recommendation,
   review the list, and export it (Markdown report or JSON data).
   Notes are stored in this browser (localStorage). A reviewer can also connect GitHub,
   and the notes are then saved to the repository's audit folder as they change. */
(function () {
  "use strict";

  var KEY_ITEMS = "tgsAudit.items.v1";
  var KEY_MODE = "tgsAudit.mode";
  var KEY_NAME = "tgsAudit.reviewer";
  var KEY_GH = "tgsAudit.github.v1";
  var KEY_DELETED = "tgsAudit.deleted.v1";
  // Where saved notes go: <repo>/audit/<reviewer>.json and .md
  var GH = { owner: "ThomasSchmierer", repo: "Literacy_Numeracy", branch: "main", folder: "audit" };
  var AUTO_SAVE_MS = 15000;
  var TYPES = [
    "Content is wrong",
    "Unclear or hard to use",
    "Something is missing",
    "Misaligned with Framework or curriculum",
    "Recommendation"
  ];
  var PRIORITIES = ["High", "Medium", "Low"];
  var BLOCKS = "td, li, .idea, .example, .stage-card, .tier, .routine-card, .chip, p, h1, h2, h3, h4, .card, section";

  /* ---------- storage (falls back to memory if the browser blocks it) ---------- */
  var memory = {};
  function load(key, fallback) {
    try { var v = localStorage.getItem(key); return v == null ? fallback : JSON.parse(v); }
    catch (e) { return key in memory ? memory[key] : fallback; }
  }
  function save(key, value) {
    memory[key] = value;
    try { localStorage.setItem(key, JSON.stringify(value)); return true; } catch (e) { return false; }
  }

  var items = load(KEY_ITEMS, []);
  var mode = !!load(KEY_MODE, false);
  var picking = false;
  var hovered = null;
  var filter = "open";

  /* ---------- helpers ---------- */
  function esc(s) {
    return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }
  function uid() { return "a" + Date.now().toString(36) + Math.random().toString(36).slice(2, 7); }
  function route() { return location.hash || "#/"; }
  function pageName() { return document.title.split(" — ")[0]; }
  function clean(t, n) { t = String(t || "").replace(/\s+/g, " ").trim(); return n && t.length > n ? t.slice(0, n - 1) + "…" : t; }
  function today() { var d = new Date(); return d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2); }
  function fmtDate(iso) { try { return new Date(iso).toLocaleString("en-AU", { day: "numeric", month: "short", year: "numeric", hour: "numeric", minute: "2-digit" }); } catch (e) { return iso; } }
  function persist(fromSync) {
    var ok = save(KEY_ITEMS, items);
    var warn = document.getElementById("audit-storage-warn");
    if (warn) warn.hidden = ok;
    refreshCounts();
    if (!fromSync) scheduleSync();
  }
  function forget(list) {
    var gone = load(KEY_DELETED, []);
    list.forEach(function (i) { if (gone.indexOf(i.id) < 0) gone.push(i.id); });
    save(KEY_DELETED, gone);
  }
  function el(html) { var d = document.createElement("div"); d.innerHTML = html.trim(); return d.firstChild; }

  function describe(block) {
    var explicit = block.closest("[data-audit]");
    var parts = [pageName()];
    if (explicit) return explicit.getAttribute("data-audit");
    var container = block.closest(".card, .target-hero, .hero, section");
    var heading = container && container.querySelector("h1, h2, h3");
    if (heading && heading !== block) parts.push(clean(heading.textContent, 80));
    var idea = block.closest(".idea, .routine-card, .tier");
    if (idea) { var t = idea.querySelector("h3, h4, b"); if (t) parts.push(clean(t.textContent, 80)); }
    var tr = block.closest("tr");
    if (tr && tr.cells && tr.cells[0] && tr.cells[0] !== block) parts.push(clean(tr.cells[0].textContent, 60));
    if (block.matches("h1, h2, h3, h4")) parts.push(clean(block.textContent, 80));
    return parts.filter(function (p, i) { return p && parts.indexOf(p) === i; }).join(" › ");
  }

  /* ---------- UI scaffolding ---------- */
  var toggle = el('<button type="button" class="audit-toggle" aria-pressed="false">Audit mode</button>');
  var bar = el(
    '<div class="audit-bar" role="region" aria-label="Audit tools" hidden>' +
      '<span class="audit-bar-title">Audit mode</span>' +
      '<span class="audit-status" aria-live="polite"></span>' +
      '<button type="button" class="audit-btn primary" data-act="pick">Flag an item</button>' +
      '<button type="button" class="audit-btn" data-act="page">Note on this page</button>' +
      '<button type="button" class="audit-btn" data-act="list">Audit list <span class="audit-count">0</span><span class="audit-gh-dot" hidden></span></button>' +
      '<button type="button" class="audit-btn ghost" data-act="exit">Exit</button>' +
    "</div>"
  );
  var drawer = el(
    '<aside class="audit-drawer" aria-label="Audit list" hidden>' +
      '<div class="audit-drawer-head"><h2>Audit list</h2><button type="button" class="audit-x" data-act="close" aria-label="Close">×</button></div>' +
      '<p class="audit-storage" id="audit-storage-warn" hidden>This browser is not saving notes between visits. Export before closing the page.</p>' +
      '<div class="audit-filter" role="tablist"></div>' +
      '<div class="audit-items"></div>' +
      '<div class="audit-drawer-foot">' +
        '<div class="audit-gh"></div>' +
        '<p class="audit-hint">Notes are saved in this browser. Save them to GitHub, or export the list, to keep them or pass them on.</p>' +
        '<div class="audit-actions">' +
          '<button type="button" class="audit-btn primary" data-act="export-md">Export report (.md)</button>' +
          '<button type="button" class="audit-btn" data-act="export-json">Export data (.json)</button>' +
          '<button type="button" class="audit-btn" data-act="copy">Copy report</button>' +
          '<button type="button" class="audit-btn" data-act="import">Import…</button>' +
          '<button type="button" class="audit-btn danger" data-act="clear">Clear all</button>' +
          '<input type="file" accept=".json,application/json" class="audit-file" hidden>' +
        "</div>" +
      "</div>" +
    "</aside>"
  );
  var dialog = el(
    '<div class="audit-modal" role="dialog" aria-modal="true" aria-labelledby="audit-dlg-title" hidden>' +
      '<form class="audit-dialog">' +
        '<h2 id="audit-dlg-title">Flag an item</h2>' +
        '<div class="audit-field"><span class="audit-label">Location</span><div class="audit-loc"></div></div>' +
        '<details class="audit-field audit-excerpt-wrap"><summary>What it currently says</summary><blockquote class="audit-excerpt"></blockquote></details>' +
        '<div class="audit-row">' +
          '<label class="audit-field"><span class="audit-label">Type</span><select name="type">' + TYPES.map(function (t) { return "<option>" + esc(t) + "</option>"; }).join("") + "</select></label>" +
          '<label class="audit-field"><span class="audit-label">Priority</span><select name="priority">' + PRIORITIES.map(function (p) { return "<option" + (p === "Medium" ? " selected" : "") + ">" + p + "</option>"; }).join("") + "</select></label>" +
        "</div>" +
        '<label class="audit-field"><span class="audit-label">Problem or recommendation <em>(required)</em></span><textarea name="note" rows="4" required></textarea></label>' +
        '<label class="audit-field"><span class="audit-label">Suggested change <em>(optional)</em></span><textarea name="suggestion" rows="3"></textarea></label>' +
        '<label class="audit-field"><span class="audit-label">Your name <em>(optional)</em></span><input name="reviewer" type="text" autocomplete="name"></label>' +
        '<div class="audit-dialog-actions"><button type="button" class="audit-btn ghost" data-act="cancel">Cancel</button><button type="submit" class="audit-btn primary">Save note</button></div>' +
      "</form>" +
    "</div>"
  );

  function mount() {
    var footer = document.querySelector(".site-footer .wrap");
    if (footer) footer.appendChild(toggle);
    document.body.appendChild(bar);
    document.body.appendChild(drawer);
    document.body.appendChild(dialog);
    setMode(mode);
    refreshCounts();
    renderGh();
    // Bring in notes saved from other browsers, and save anything not yet saved.
    if (gh()) setTimeout(syncNow, 1500);
  }

  /* ---------- mode ---------- */
  function setMode(on) {
    mode = on;
    save(KEY_MODE, on);
    document.body.classList.toggle("audit-on", on);
    bar.hidden = !on;
    toggle.setAttribute("aria-pressed", String(on));
    toggle.textContent = on ? "Audit mode: on" : "Audit mode";
    if (!on) { stopPicking(); drawer.hidden = true; }
  }

  function startPicking() {
    picking = true;
    document.body.classList.add("audit-picking");
    status("Click the item you want to flag. Press Esc to cancel.");
  }
  function stopPicking() {
    picking = false;
    document.body.classList.remove("audit-picking");
    if (hovered) hovered.classList.remove("audit-hover");
    hovered = null;
    status("");
  }
  function status(t) { var s = bar.querySelector(".audit-status"); s.textContent = t || pageCountText(); }
  function pageCountText() {
    var n = items.filter(function (i) { return i.route === route(); }).length;
    return n ? n + (n === 1 ? " note" : " notes") + " on this page" : "";
  }
  function refreshCounts() {
    var open = items.filter(function (i) { return i.status !== "Resolved"; }).length;
    bar.querySelector(".audit-count").textContent = open;
    if (!picking) status("");
    if (!drawer.hidden) renderList();
  }

  function blockFor(target) {
    var main = document.getElementById("main");
    if (!main || !main.contains(target)) return null;
    var b = target.closest(BLOCKS);
    return b && main.contains(b) ? b : null;
  }

  document.addEventListener("mouseover", function (e) {
    if (!picking) return;
    var b = blockFor(e.target);
    if (b === hovered) return;
    if (hovered) hovered.classList.remove("audit-hover");
    hovered = b;
    if (b) b.classList.add("audit-hover");
  });

  document.addEventListener("click", function (e) {
    if (!picking) return;
    if (bar.contains(e.target)) return;
    var b = blockFor(e.target);
    e.preventDefault();
    e.stopPropagation();
    if (!b) { status("That isn't part of the page content. Click an item in the page, or press Esc."); return; }
    stopPicking();
    var copy = b.cloneNode(true);
    Array.prototype.forEach.call(copy.querySelectorAll(".go, button, .note-btn"), function (n) { n.remove(); });
    openDialog({ location: describe(b), excerpt: clean(copy.textContent, 600) });
  }, true);

  document.addEventListener("keydown", function (e) {
    if (e.key !== "Escape") return;
    if (!dialog.hidden) closeDialog();
    else if (picking) stopPicking();
    else if (!drawer.hidden) drawer.hidden = true;
  });

  window.addEventListener("hashchange", function () { if (mode) { stopPicking(); status(""); } });

  /* ---------- dialog ---------- */
  var editing = null;
  var draft = null;
  function openDialog(ctx, existing) {
    editing = existing || null;
    draft = ctx;
    var f = dialog.querySelector("form");
    dialog.querySelector("#audit-dlg-title").textContent = existing ? "Edit note" : "Flag an item";
    dialog.querySelector(".audit-loc").textContent = ctx.location + "  (" + (existing ? existing.route : route()) + ")";
    var ex = dialog.querySelector(".audit-excerpt-wrap");
    ex.hidden = !ctx.excerpt;
    dialog.querySelector(".audit-excerpt").textContent = ctx.excerpt || "";
    f.type.value = existing ? existing.type : TYPES[0];
    f.priority.value = existing ? existing.priority : "Medium";
    f.note.value = existing ? existing.note : "";
    f.suggestion.value = existing ? existing.suggestion : "";
    f.reviewer.value = existing ? existing.reviewer : load(KEY_NAME, "");
    dialog.hidden = false;
    setTimeout(function () { f.note.focus(); }, 20);
  }
  function closeDialog() { dialog.hidden = true; editing = null; draft = null; }

  dialog.querySelector("form").addEventListener("submit", function (e) {
    e.preventDefault();
    var f = e.target;
    var note = f.note.value.trim();
    if (!note) { f.note.focus(); return; }
    save(KEY_NAME, f.reviewer.value.trim());
    if (editing) {
      editing.type = f.type.value; editing.priority = f.priority.value; editing.note = note;
      editing.suggestion = f.suggestion.value.trim(); editing.reviewer = f.reviewer.value.trim();
      editing.updated = new Date().toISOString();
    } else {
      items.push({
        id: uid(), created: new Date().toISOString(), status: "Open",
        route: route(), page: pageName(), location: draft.location, excerpt: draft.excerpt || "",
        type: f.type.value, priority: f.priority.value, note: note,
        suggestion: f.suggestion.value.trim(), reviewer: f.reviewer.value.trim()
      });
    }
    persist();
    closeDialog();
    status("Note saved.");
    setTimeout(function () { status(""); }, 2500);
  });
  dialog.addEventListener("click", function (e) {
    if (e.target === dialog || (e.target.getAttribute && e.target.getAttribute("data-act") === "cancel")) closeDialog();
  });

  /* ---------- list drawer ---------- */
  function renderList() {
    var counts = { all: items.length, open: 0, resolved: 0 };
    items.forEach(function (i) { if (i.status === "Resolved") counts.resolved++; else counts.open++; });
    drawer.querySelector(".audit-filter").innerHTML = [["open", "Open"], ["resolved", "Resolved"], ["all", "All"]].map(function (f) {
      return '<button type="button" class="tab" role="tab" data-filter="' + f[0] + '" aria-selected="' + (filter === f[0]) + '">' + f[1] + " (" + counts[f[0]] + ")</button>";
    }).join("");
    var shown = items.filter(function (i) {
      return filter === "all" || (filter === "resolved" ? i.status === "Resolved" : i.status !== "Resolved");
    }).slice().sort(function (a, b) {
      return PRIORITIES.indexOf(a.priority) - PRIORITIES.indexOf(b.priority) || (a.created < b.created ? 1 : -1);
    });
    var box = drawer.querySelector(".audit-items");
    if (!shown.length) { box.innerHTML = '<p class="audit-empty">' + (items.length ? "Nothing in this view." : "No notes yet. Use <strong>Flag an item</strong> to add one.") + "</p>"; return; }
    box.innerHTML = shown.map(function (i) {
      return '<article class="audit-item' + (i.status === "Resolved" ? " resolved" : "") + '" data-id="' + i.id + '">' +
        '<div class="audit-item-meta"><span class="audit-pri p-' + esc(i.priority).toLowerCase() + '">' + esc(i.priority) + '</span><span class="audit-type">' + esc(i.type) + "</span></div>" +
        '<div class="audit-item-loc">' + esc(i.location) + "</div>" +
        '<p class="audit-item-note">' + esc(i.note) + "</p>" +
        (i.suggestion ? '<p class="audit-item-sugg"><strong>Suggested:</strong> ' + esc(i.suggestion) + "</p>" : "") +
        (i.excerpt ? '<details><summary>What it said</summary><blockquote>' + esc(i.excerpt) + "</blockquote></details>" : "") +
        '<div class="audit-item-by">' + (i.reviewer ? esc(i.reviewer) + " · " : "") + esc(fmtDate(i.created)) + "</div>" +
        '<div class="audit-item-actions">' +
          '<button type="button" data-item="go">Go to page</button>' +
          '<button type="button" data-item="edit">Edit</button>' +
          '<button type="button" data-item="toggle">' + (i.status === "Resolved" ? "Reopen" : "Mark resolved") + "</button>" +
          '<button type="button" data-item="delete" class="danger">Delete</button>' +
        "</div></article>";
    }).join("");
  }

  drawer.addEventListener("click", function (e) {
    var t = e.target;
    if (t.getAttribute("data-filter")) { filter = t.getAttribute("data-filter"); renderList(); return; }
    var act = t.getAttribute("data-act");
    if (act === "close") { drawer.hidden = true; return; }
    if (act === "export-md") return download("framework-audit-" + today() + ".md", toMarkdown(), "text/markdown");
    if (act === "export-json") return download("framework-audit-" + today() + ".json", JSON.stringify({ exported: new Date().toISOString(), items: items }, null, 2), "application/json");
    if (act === "copy") return copyText(toMarkdown(), t);
    if (act === "import") return drawer.querySelector(".audit-file").click();
    if (act === "clear") {
      if (!items.length) return;
      if (confirm("Delete all " + items.length + " notes? " + (gh() ? "They will also be removed from your saved file on GitHub at the next save." : "Export first if you want to keep them.") + " This can't be undone.")) { forget(items); items = []; persist(); }
      return;
    }
    if (act === "gh-connect") { renderGh("form"); return; }
    if (act === "gh-cancel") { renderGh(); return; }
    if (act === "gh-save") { syncNow(); return; }
    if (act === "gh-disconnect") {
      if (confirm("Stop saving to GitHub from this browser? Your notes stay here, and files already saved stay on GitHub.")) { save(KEY_GH, null); renderGh(); }
      return;
    }
    var itemAct = t.getAttribute("data-item");
    if (!itemAct) return;
    var art = t.closest(".audit-item");
    var item = items.filter(function (i) { return i.id === art.getAttribute("data-id"); })[0];
    if (!item) return;
    if (itemAct === "go") { drawer.hidden = true; location.hash = item.route; }
    else if (itemAct === "edit") openDialog({ location: item.location, excerpt: item.excerpt }, item);
    else if (itemAct === "toggle") { item.status = item.status === "Resolved" ? "Open" : "Resolved"; item.updated = new Date().toISOString(); persist(); }
    else if (itemAct === "delete" && confirm("Delete this note?")) { forget([item]); items = items.filter(function (i) { return i !== item; }); persist(); }
  });

  drawer.querySelector(".audit-file").addEventListener("change", function (e) {
    var file = e.target.files && e.target.files[0];
    if (!file) return;
    var reader = new FileReader();
    reader.onload = function () {
      try {
        var data = JSON.parse(reader.result);
        var incoming = Array.isArray(data) ? data : data.items;
        if (!Array.isArray(incoming)) throw new Error("No notes found in that file.");
        var known = {};
        items.forEach(function (i) { known[i.id] = true; });
        var added = 0;
        incoming.forEach(function (i) { if (i && i.id && i.note && !known[i.id]) { items.push(i); added++; } });
        persist();
        alert(added + " note" + (added === 1 ? "" : "s") + " imported. " + (incoming.length - added) + " already in the list.");
      } catch (err) {
        alert("That file couldn't be imported: " + err.message);
      }
      e.target.value = "";
    };
    reader.readAsText(file);
  });

  /* ---------- export ---------- */
  function toMarkdown() {
    var site = location.href.split("#")[0];
    var open = items.filter(function (i) { return i.status !== "Resolved"; });
    var lines = [
      "# TGS Literacy and Numeracy Framework — audit report",
      "",
      "- Exported: " + fmtDate(new Date().toISOString()),
      "- Site: " + site,
      "- Notes: " + items.length + " (" + open.length + " open, " + (items.length - open.length) + " resolved)",
      "- Priority: " + PRIORITIES.map(function (p) { return p + " " + items.filter(function (i) { return i.priority === p; }).length; }).join(", "),
      ""
    ];
    var pages = [];
    items.forEach(function (i) { if (pages.indexOf(i.route) < 0) pages.push(i.route); });
    pages.forEach(function (r) {
      var group = items.filter(function (i) { return i.route === r; }).sort(function (a, b) { return PRIORITIES.indexOf(a.priority) - PRIORITIES.indexOf(b.priority); });
      lines.push("## " + (group[0].page || "Page") + " — `" + r + "`", "");
      group.forEach(function (i, n) {
        lines.push("### " + (n + 1) + ". " + i.type + " (" + i.priority + (i.status === "Resolved" ? ", resolved" : "") + ")");
        lines.push("");
        lines.push("- **Location:** " + i.location);
        lines.push("- **Problem or recommendation:** " + i.note.replace(/\n+/g, " "));
        if (i.suggestion) lines.push("- **Suggested change:** " + i.suggestion.replace(/\n+/g, " "));
        if (i.excerpt) lines.push("- **What the page said:** “" + i.excerpt + "”");
        lines.push("- **Reviewer:** " + (i.reviewer || "not given") + " · " + fmtDate(i.created));
        lines.push("- **Note ID:** " + i.id);
        lines.push("");
      });
    });
    if (!items.length) lines.push("_No notes recorded._");
    return lines.join("\n");
  }

  function download(name, text, type) {
    var blob = new Blob([text], { type: type + ";charset=utf-8" });
    var a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = name;
    document.body.appendChild(a);
    a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 500);
  }

  function copyText(text, btn) {
    var done = function () { var o = btn.textContent; btn.textContent = "Copied"; setTimeout(function () { btn.textContent = o; }, 1800); };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done, function () { fallbackCopy(text); done(); });
    } else { fallbackCopy(text); done(); }
  }
  function fallbackCopy(text) {
    var ta = document.createElement("textarea");
    ta.value = text; ta.style.position = "fixed"; ta.style.opacity = "0";
    document.body.appendChild(ta); ta.select();
    try { document.execCommand("copy"); } catch (e) { /* ignore */ }
    ta.remove();
  }

  /* ---------- save to GitHub ----------
     Each reviewer's notes are kept in one pair of files in the repository:
     audit/<reviewer>.json (all notes, for merging) and audit/<reviewer>.md (the report).
     Uses a fine-grained access token the reviewer creates for this repository only.
     The token is kept in this browser and sent only to api.github.com. */
  var syncTimer = null;
  var syncing = false;
  var syncAgain = false;
  var lastSync = { state: "", text: "" };

  function gh() { var g = load(KEY_GH, null); return g && g.token ? g : null; }
  function slug(name) { return (String(name || "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "") || "reviewer"); }
  function ghPath(g, ext) { return GH.folder + "/" + slug(g.name) + "." + ext; }
  function b64encode(s) { return btoa(unescape(encodeURIComponent(s))); }
  function b64decode(s) { return decodeURIComponent(escape(atob(String(s).replace(/\s/g, "")))); }

  function api(g, method, path, body) {
    return fetch("https://api.github.com/repos/" + GH.owner + "/" + GH.repo + "/contents/" + path + (method === "GET" ? "?ref=" + GH.branch + "&t=" + Date.now() : ""), {
      method: method,
      cache: "no-store",
      headers: { "Authorization": "Bearer " + g.token, "Accept": "application/vnd.github+json", "X-GitHub-Api-Version": "2022-11-28" },
      body: body ? JSON.stringify(body) : undefined
    }).then(function (r) {
      if (r.status === 404 && method === "GET") return null;
      return r.json().catch(function () { return {}; }).then(function (data) {
        if (!r.ok) {
          var msg = r.status === 401 ? "GitHub didn't accept the access token. It may have expired or been mistyped."
            : r.status === 403 || r.status === 404 ? "The access token can't write to " + GH.owner + "/" + GH.repo + ". Check it has Contents: Read and write for that repository."
            : r.status === 409 ? "The file changed on GitHub while saving."
            : (data && data.message) || ("GitHub error " + r.status);
          var err = new Error(msg); err.status = r.status; throw err;
        }
        return data;
      });
    });
  }

  function stamp(i) { return i.updated || i.created || ""; }

  // Merge notes saved from other browsers into this one. The newer copy of a note wins;
  // notes deleted here are not brought back.
  function mergeRemote(remote) {
    var gone = load(KEY_DELETED, []);
    var byId = {};
    items.forEach(function (i) { byId[i.id] = i; });
    var changed = false;
    (remote || []).forEach(function (r) {
      if (!r || !r.id || !r.note || gone.indexOf(r.id) >= 0) return;
      var mine = byId[r.id];
      if (!mine) { items.push(r); byId[r.id] = r; changed = true; }
      else if (stamp(r) > stamp(mine)) { items[items.indexOf(mine)] = r; changed = true; }
    });
    if (changed) persist(true);
  }

  function putFile(g, path, text, message) {
    return api(g, "GET", path).then(function (cur) {
      return api(g, "PUT", path, {
        message: message,
        content: b64encode(text),
        branch: GH.branch,
        sha: cur && cur.sha ? cur.sha : undefined
      });
    });
  }

  function syncNow() {
    var g = gh();
    if (!g) return Promise.resolve();
    clearTimeout(syncTimer); syncTimer = null;
    if (syncing) { syncAgain = true; return Promise.resolve(); }
    syncing = true;
    setSync("busy", "Saving to GitHub…");
    var jsonPath = ghPath(g, "json");
    return api(g, "GET", jsonPath).then(function (cur) {
      var remoteItems = null;
      if (cur && cur.content) {
        try { var data = JSON.parse(b64decode(cur.content)); remoteItems = Array.isArray(data) ? data : data.items; mergeRemote(remoteItems); } catch (e) { /* unreadable file: overwrite it */ }
      }
      var who = g.name || "reviewer";
      // Nothing new to save: don't make an empty commit.
      if (cur && remoteItems && JSON.stringify(remoteItems) === JSON.stringify(items)) return;
      var msg = "Audit notes: " + who + " (" + items.length + " note" + (items.length === 1 ? "" : "s") + ")";
      var json = JSON.stringify({ reviewer: who, saved: new Date().toISOString(), site: location.href.split("#")[0], items: items }, null, 2) + "\n";
      return api(g, "PUT", jsonPath, { message: msg, content: b64encode(json), branch: GH.branch, sha: cur && cur.sha ? cur.sha : undefined })
        .then(function () { return putFile(g, ghPath(g, "md"), toMarkdown() + "\n", msg); });
    }).then(function () {
      g.saved = new Date().toISOString();
      save(KEY_GH, g);
      setSync("ok", "Saved to GitHub " + fmtDate(g.saved) + ".");
    }, function (err) {
      if (err && err.status === 409) syncAgain = true;
      setSync("error", "Not saved to GitHub: " + (err && err.message ? err.message : "no connection.") + " Your notes are still in this browser.");
    }).then(function () {
      syncing = false;
      if (syncAgain) { syncAgain = false; scheduleSync(3000); }
    });
  }

  function scheduleSync(ms) {
    if (!gh()) return;
    clearTimeout(syncTimer);
    setSync("pending", "Unsaved changes. Saving to GitHub shortly…");
    syncTimer = setTimeout(syncNow, ms || AUTO_SAVE_MS);
  }

  function setSync(state, text) {
    lastSync = { state: state, text: text };
    var s = drawer.querySelector(".audit-gh-status");
    if (s) { s.textContent = text; s.className = "audit-gh-status " + state; }
    var dot = bar.querySelector(".audit-gh-dot");
    if (dot) { dot.className = "audit-gh-dot " + state; dot.title = text; dot.hidden = false; }
    if (state === "error" || state === "ok") status(state === "ok" ? "Saved to GitHub." : "Not saved to GitHub. Open the audit list for details.");
  }

  function renderGh(view) {
    var box = drawer.querySelector(".audit-gh");
    var g = gh();
    var dot = bar.querySelector(".audit-gh-dot");
    if (dot) dot.hidden = !g;
    if (view === "form") {
      box.innerHTML =
        '<form class="audit-gh-form">' +
          '<h3>Save notes to GitHub</h3>' +
          '<p>Your notes will be saved to the <strong>' + esc(GH.owner + "/" + GH.repo) + '</strong> repository, in the <code>' + esc(GH.folder) + '</code> folder, every time you add or change one. The repository is public, so anyone with the link can read them.</p>' +
          '<ol>' +
            '<li>On GitHub, <a href="https://github.com/settings/personal-access-tokens/new" target="_blank" rel="noopener">create a fine-grained access token</a>.</li>' +
            '<li>Repository access: <strong>Only select repositories</strong>, then choose <strong>' + esc(GH.repo) + '</strong>.</li>' +
            '<li>Permissions: <strong>Contents</strong>, set to <strong>Read and write</strong>. Nothing else is needed.</li>' +
            '<li>Generate it, copy it, and paste it below.</li>' +
          '</ol>' +
          '<label class="audit-field"><span class="audit-label">Your name (names the file)</span><input name="name" type="text" required autocomplete="name" value="' + esc(load(KEY_NAME, "")) + '"></label>' +
          '<label class="audit-field"><span class="audit-label">Access token</span><input name="token" type="password" required autocomplete="off" spellcheck="false"></label>' +
          '<p class="audit-hint">The token is kept in this browser only and sent only to GitHub. Use <strong>Disconnect</strong> to remove it.</p>' +
          '<div class="audit-actions"><button type="submit" class="audit-btn primary">Connect and save</button><button type="button" class="audit-btn ghost" data-act="gh-cancel">Cancel</button></div>' +
        "</form>";
      box.querySelector("input[name=" + (load(KEY_NAME, "") ? "token" : "name") + "]").focus();
      return;
    }
    if (!g) {
      box.innerHTML = '<div class="audit-gh-row"><span class="audit-gh-label">Not saving to GitHub</span><button type="button" class="audit-btn" data-act="gh-connect">Save notes to GitHub…</button></div>';
      return;
    }
    box.innerHTML =
      '<div class="audit-gh-row"><span class="audit-gh-label">Saving to GitHub as <code>' + esc(ghPath(g, "md")) + '</code></span>' +
        '<span class="audit-gh-btns"><button type="button" class="audit-btn" data-act="gh-save">Save now</button><button type="button" class="audit-btn ghost" data-act="gh-disconnect">Disconnect</button></span></div>' +
      '<p class="audit-gh-status ' + esc(lastSync.state) + '">' + esc(lastSync.text || (g.saved ? "Last saved " + fmtDate(g.saved) + "." : "Not saved yet.")) + "</p>";
  }

  drawer.addEventListener("submit", function (e) {
    if (!e.target.classList.contains("audit-gh-form")) return;
    e.preventDefault();
    var f = e.target;
    var name = f.elements["name"].value.trim();
    var token = f.elements["token"].value.trim();
    if (!name || !token) return;
    save(KEY_NAME, name);
    var g = { token: token, name: name };
    var btn = f.querySelector("button[type=submit]");
    btn.disabled = true; btn.textContent = "Checking…";
    // Check the token can read the repository before keeping it.
    fetch("https://api.github.com/repos/" + GH.owner + "/" + GH.repo, {
      headers: { "Authorization": "Bearer " + token, "Accept": "application/vnd.github+json" }
    }).then(function (r) {
      return r.json().catch(function () { return {}; }).then(function (d) {
        if (r.status === 401) throw new Error("GitHub didn't accept that token. Check it was copied in full.");
        if (!r.ok) throw new Error("That token can't open " + GH.owner + "/" + GH.repo + ". Check the repository access.");
        if (d.permissions && !d.permissions.push) throw new Error("That token can read the repository but not save to it. Set Contents to Read and write.");
      });
    }).then(function () {
      save(KEY_GH, g);
      lastSync = { state: "", text: "" };
      renderGh();
      return syncNow();
    }, function (err) {
      btn.disabled = false; btn.textContent = "Connect and save";
      var p = f.querySelector(".audit-gh-err") || f.insertBefore(el('<p class="audit-gh-status error audit-gh-err"></p>'), f.querySelector(".audit-actions"));
      p.textContent = err.message;
    });
  });

  // Try to save before the page closes if changes are waiting.
  window.addEventListener("pagehide", function () { if (syncTimer) syncNow(); });

  /* ---------- wiring ---------- */
  toggle.addEventListener("click", function () { setMode(!mode); });
  bar.addEventListener("click", function (e) {
    var act = e.target.closest("[data-act]");
    if (!act) return;
    act = act.getAttribute("data-act");
    if (act === "pick") { if (picking) stopPicking(); else startPicking(); }
    else if (act === "page") openDialog({ location: pageName() + " › whole page", excerpt: "" });
    else if (act === "list") { drawer.hidden = !drawer.hidden; if (!drawer.hidden) renderList(); }
    else if (act === "exit") setMode(false);
  });

  // Testing hook (kept generic): lets a page script read the current list.
  window.TGSAudit = { list: function () { return items.slice(); }, report: toMarkdown };

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", mount); else mount();
})();
