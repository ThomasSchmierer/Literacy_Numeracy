/* TGS Literacy and Numeracy Framework - single-page app (no build step, no dependencies). */
(function () {
  "use strict";

  var C = window.CONTENT;
  var W = window.WORKBOOK;
  var main = document.getElementById("main");
  var YEARS = ["P", "1", "2", "3", "4", "5", "6", "7", "8", "9", "10"];
  var STAGE_YEARS = { foundational: ["P", "1", "2"], developing: ["3", "4", "5", "6"], consolidating: ["7", "8", "9"], extending: ["10"] };
  var SHORT = { sl: "Speaking & Listening", reading: "Reading", writing: "Writing", na: "Number & Algebra", mg: "Measurement & Geometry", sp: "Statistics & Probability" };
  var TINY = { sl: "S&L", reading: "Read", writing: "Write", na: "N&A", mg: "M&G", sp: "S&P" };
  var lastPath = null;

  /* ---------- helpers ---------- */
  function esc(s) {
    return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }
  function md(s) {
    return esc(s)
      .replace(/\[([^\]]+)\]\((#\/[^)\s]*)\)/g, '<a href="$2">$1</a>')
      .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
      .replace(/(^|[^\w*])\*(?!\s)(.+?)\*(?!\w)/g, "$1<em>$2</em>");
  }
  function stage(id) { for (var i = 0; i < C.stages.length; i++) if (C.stages[i].id === id) return C.stages[i]; return null; }
  function domain(A, id) { for (var i = 0; i < A.domains.length; i++) if (A.domains[i].id === id) return A.domains[i]; return null; }
  function subject(id) { for (var i = 0; i < C.subjects.length; i++) if (C.subjects[i].id === id) return C.subjects[i]; return null; }
  function yearLabel(y) { return y === "P" ? "Prep" : "Yr " + y; }
  function isNone(v) { return !v || /^—/.test(v); }
  function targetHref(areaId, s, d, tab) { return "#/" + areaId + "/" + s + "/" + d + (tab ? "?tab=" + tab : ""); }
  function wbRow(areaId, sub) {
    var rows = W.grids[areaId].rows;
    for (var i = 0; i < rows.length; i++) if (rows[i].sub.toLowerCase() === sub.toLowerCase()) return rows[i];
    return null;
  }
  function stageCell(s, extra) {
    return '<td class="stage-cell stage-' + s.id + '"><span class="s-name">' + esc(s.name) + '</span><span class="s-years">' + esc(s.years) + "</span>" + (extra || "") + "</td>";
  }
  function setNav(key) {
    var links = document.querySelectorAll(".site-nav a");
    for (var i = 0; i < links.length; i++) {
      if (links[i].getAttribute("data-nav") === key) links[i].setAttribute("aria-current", "page");
      else links[i].removeAttribute("aria-current");
    }
  }
  /* ---------- secondary navigation ---------- */
  // Each section's sub-pages and in-page links. Items: {t: label, h: href, on: function(ctx) -> active?}
  // or {sep: "Group label"}. ctx = {path, q, anchor} for the current route.
  var B = window.BRIDGE;
  function subnavItems(key) {
    var at = function (path, anchor) { return function (c) { return c.path === path && (anchor === undefined || c.anchor === anchor); }; };
    // Every item is its own page. Jumps within a page are in the page's "On this page" row, never here.
    var pg = function (path, label, also) { return { t: label, h: "#/" + path, on: function (c) { return c.path === path || (also ? also.test(c.path) : false); } }; };
    if (key === "framework") {
      return [pg("framework", "Overview"), pg("literacy", "Literacy"), pg("numeracy", "Numeracy"),
        pg("framework/stages", "Four stages"), pg("framework/targets", "The 24 targets"), pg("framework/responsibility", "Who does what"), pg("framework/measuring", "Measuring progress"), pg("framework/documents", "Documents")];
    }
    if (key === "roles") {
      var r = function (x) { return { t: x.short, h: "#/role/" + x.id, on: function (c) { return c.path === "role/" + x.id; } }; };
      var group = function (kinds) { return B.roles.filter(function (x) { return kinds.indexOf(x.kind) >= 0; }).map(r); };
      return [{ t: "All roles", h: "#/roles", on: at("roles") }, { t: "Compare subjects", h: "#/roles/compare", on: at("roles/compare") }, { sep: "Lead" }]
        .concat(group(["lead", "junior"]), [{ sep: "Apply" }], group(["subject", "unmapped"]), [{ sep: "Support and leading" }], group(["support", "leaders"]));
    }
    if (key === "curriculum") {
      return [{ t: "How it connects", h: "#/curriculum", on: at("curriculum") },
        { t: "The progressions", h: "#/progressions", on: at("progressions") },
        { t: "Progressions to targets", h: "#/curriculum/targets", on: at("curriculum/targets") },
        { sep: "Years P–10" }, { t: "AC v9 English", h: "#/curriculum/english", on: at("curriculum/english") }, { t: "AC v9 Mathematics", h: "#/curriculum/mathematics", on: at("curriculum/mathematics") },
        { t: "Other learning areas", h: "#/curriculum/learning-areas", on: at("curriculum/learning-areas") },
        { sep: "Years 11–12" }, { t: "Senior syllabuses and the QCE", h: "#/curriculum/senior", on: at("curriculum/senior") }];
    }
    if (key === "toolkit") {
      var post = function (s, label) { return { t: label, h: "#/posters?set=" + s, on: function (c) { return c.path === "posters" && (c.q.get("set") || "classroom") === s || (s !== "staff" && /^poster\/classroom\//.test(c.path) && (s === "subject") === !!(posterById(c.path.split("/")[2]) || {}).subject) || (s === "staff" && /^poster\/staff\//.test(c.path)); } }; };
      return [pg("toolkit", "Overview"),
        pg("toolkit/guides", "Target guides", /^(literacy|numeracy)\/\w+\/\w+$/),
        pg("toolkit/routines", "Shared routines", /^routine\//),
        pg("toolkit/by-target", "Routines by target"),
        pg("toolkit/moves", "Teaching moves", /^move\//),
        { sep: "Posters" }, post("classroom", "Classroom posters"), post("subject", "Subject examples"), post("staff", "Staff guides")
      ];
    }
    if (key === "support") {
      return [pg("support", "Levels of support"), pg("support/referral", "Referral points"), pg("support/eald", "EAL/D students")];
    }
    if (key === "admin") {
      return [pg("admin", "Site map"), pg("glossary", "Glossary"), pg("admin/roadmap", "Development roadmap"), pg("admin/decisions", "Decisions"), pg("admin/questions", "Questions for review"), pg("admin/review", "Review notes"), pg("admin/sources", "Sources")];
    }
    return null;
  }
  function currentCtx() {
    var raw = location.hash.replace(/^#\/?/, ""), anchor = null, hi = raw.indexOf("#");
    if (hi >= 0) { anchor = raw.slice(hi + 1); raw = raw.slice(0, hi); }
    var qi = raw.indexOf("?");
    return { path: qi >= 0 ? raw.slice(0, qi) : raw, q: new URLSearchParams(qi >= 0 ? raw.slice(qi + 1) : ""), anchor: anchor };
  }
  var SECTION_NAMES = { framework: "The Framework", roles: "Your role", curriculum: "Curriculum links", toolkit: "Toolkit", support: "Support", admin: "Admin" };
  var SECTION_HOME = { framework: "#/framework", roles: "#/roles", curriculum: "#/curriculum", toolkit: "#/toolkit", support: "#/support", admin: "#/admin" };
  function subnav(key) {
    var items = subnavItems(key);
    if (!items) return "";
    var c = currentCtx();
    var h = '<nav class="subnav" aria-label="' + esc(SECTION_NAMES[key]) + ' sections"><div class="wrap subnav-inner"><a class="sn-title" href="' + SECTION_HOME[key] + '">' + esc(SECTION_NAMES[key]) + "</a>";
    items.forEach(function (it) {
      if (it.sep !== undefined) { h += '<span class="sn-sep">' + esc(it.sep) + "</span>"; return; }
      var active = it.on ? it.on(c) : false;
      h += '<a href="' + it.h + '"' + (active ? ' aria-current="true" class="on"' : "") + ">" + esc(it.t) + "</a>";
    });
    return h + "</div></nav>";
  }
  function setHeaderHeight() {
    var hdr = document.querySelector(".site-header");
    if (hdr) document.documentElement.style.setProperty("--hdr-h", hdr.offsetHeight + "px");
  }
  window.addEventListener("resize", setHeaderHeight);
  function stickyOffset() {
    var hdr = document.querySelector(".site-header"), sn = main.querySelector(".subnav");
    return (hdr ? hdr.offsetHeight : 0) + (sn ? sn.offsetHeight : 0) + 12;
  }

  function page(navKey, title, html) {
    setNav(navKey);
    html = subnav(navKey) + html;
    document.title = title + " — TGS Literacy and Numeracy";
    main.innerHTML = html;
    setHeaderHeight();
    var jumps = main.querySelectorAll("a[data-jump]");
    for (var j = 0; j < jumps.length; j++) jumps[j].addEventListener("click", function (e) { e.preventDefault(); scrollToId(e.currentTarget.getAttribute("data-jump")); });
    var on = main.querySelector(".subnav a.on");
    if (on) {
      var inner = on.parentNode, right = on.offsetLeft + on.offsetWidth - inner.offsetLeft;
      if (right > inner.clientWidth) inner.scrollLeft = right - inner.clientWidth + 40;   // only scroll when the active item would be hidden
    }
  }
  function crumbs(list) {
    return '<div class="wrap"><nav class="crumbs" aria-label="Breadcrumb">' + list.map(function (c, i) {
      return i === list.length - 1 ? esc(c[1]) : '<a href="' + c[0] + '">' + esc(c[1]) + "</a>";
    }).join(" › ") + "</nav></div>";
  }
  function ext(href, label) { return '<a class="ext" href="' + esc(href) + '" target="_blank" rel="noopener">' + esc(label) + ' <span aria-hidden="true">↗</span></a>'; }
  function gcLink(areaId, sub) {
    var c = B.subCodes[areaId][sub];
    return c ? (areaId === "literacy" ? B.links.gcLiteracy : B.links.gcNumeracy) + "?element=" + c[0] + "&sub-element=" + c[1] : (areaId === "literacy" ? B.links.gcLiteracy : B.links.gcNumeracy);
  }
  function acYearLink(area, y) { return B.links.acYear.replace("{area}", area).replace("{year}", y === "P" ? "foundation-year" : "year-" + y); }
  // Hero actions: links to other pages ("#/…") are buttons; jumps within this page ("#id") go in a separate "On this page" row.
  function heroActions(actions) {
    var pages = (actions || []).filter(function (a) { return a[0].indexOf("#/") === 0; });
    var jumps = (actions || []).filter(function (a) { return a[0].indexOf("#/") !== 0; });
    return (pages.length ? '<div class="actions">' + pages.map(function (a, i) { return '<a class="btn ' + (i ? "btn-ghost" : "btn-light") + '" href="' + a[0] + '">' + esc(a[1]) + "</a>"; }).join("") + "</div>" : "") +
      (jumps.length ? onPage(jumps) : "");
  }
  function onPage(jumps) {
    return '<nav class="on-page" aria-label="On this page"><span>On this page</span>' + jumps.map(function (a) { return '<a href="' + a[0] + '" data-jump="' + a[0].slice(1) + '">' + esc(a[1]) + " ↓</a>"; }).join("") + "</nav>";
  }
  function hero(kicker, title, lead, actions) {
    return '<section class="hero"><div class="wrap"><div class="kicker">' + esc(kicker) + "</div><h1>" + esc(title) + "</h1>" + (lead ? '<p class="lead">' + md(lead) + "</p>" : "") +
      heroActions(actions) + "</div></section>";
  }
  // Teaching practices = shared routines + classroom ideas (an idea used in more than one guide counts once).
  function practiceCount() {
    var titles = {};
    ["literacy", "numeracy"].forEach(function (a) { Object.keys(C[a].details).forEach(function (k) { (C[a].details[k].ideas || []).forEach(function (i) { titles[i.t] = 1; }); }); });
    var routines = Object.keys(C.routines).length, ideas = Object.keys(titles).length;
    return { routines: routines, ideas: ideas, total: routines + ideas };
  }
  // A short "how to read this page" card, so no page depends on the reader already knowing the Framework.
  function explain(title, paras) {
    return '<div class="card explain"><h2>' + esc(title) + "</h2>" + paras.map(function (p) { return "<p>" + md(p) + "</p>"; }).join("") + "</div>";
  }
  // The other pages in a section, as cards (used on each section's overview page).
  function sectionDoors(key, blurbs) {
    var c = currentCtx();
    return '<div class="grid-3 section-doors">' + subnavItems(key).filter(function (i) { return i.h && !(i.on && i.on(c)); }).map(function (i) {
      return '<a class="card door" href="' + i.h + '"><h3>' + esc(i.t) + " →</h3>" + (blurbs && blurbs[i.h] ? "<p>" + esc(blurbs[i.h]) + "</p>" : "") + "</a>";
    }).join("") + "</div>";
  }

  /* ---------- home ---------- */
  function domainStrip(A) {
    return '<div class="dom-strip">' + A.domains.map(function (d) {
      return '<a class="dom-card" href="#/' + A.id + '#domains">' + icon(DOMAIN_ICON[d.id], 30) + "<b>" + esc(d.name) + "</b><span>" + esc(d.plain) + "</span></a>";
    }).join("") + "</div>";
  }
  function renderHome() {
    var o = C.overview;
    var h = '<section class="hero"><div class="wrap">' +
      '<div class="kicker">' + esc(C.meta.school) + " · " + esc(C.meta.status) + "</div>" +
      "<h1>Literacy and Numeracy Framework</h1>" +
      '<p class="lead">What every student should be able to do at each stage from Prep to Year 12, who teaches it, and what that means in your classroom.</p>' +
      '<div class="actions"><a class="btn btn-light" href="#/roles">What do I do?</a><a class="btn btn-ghost" href="#/framework">About the Framework</a></div>' +
      "</div></section>";

    h += '<section class="section" id="start"><div class="wrap"><h2>Start here</h2><div class="doors">' + [
      ["#/roles", "Your role", "What you are responsible for, what it looks like in your lessons, and where it sits in your curriculum. Choose English, Mathematics, Junior School or your subject.", "users"],
      ["#/framework", "The Framework", "Why we have it, the four stages, the 24 stage targets, and how responsibility is shared.", "blocks"],
      ["#/curriculum", "Curriculum links", "Where the targets come from: the national progressions, AC v9 English and Mathematics, and the senior syllabuses and QCE.", "book"],
      ["#/toolkit", "Toolkit", "The target guides, shared routines, teaching moves and posters for your classroom.", "list"],
      ["#/support", "Support", "Universal, targeted and intensive support, the referral points, and EAL/D students.", "question"]
    ].map(function (d) { return '<a class="card door" href="' + d[0] + '">' + icon(d[3], 28) + "<h3>" + esc(d[1]) + " →</h3><p>" + esc(d[2]) + "</p></a>"; }).join("") + "</div></div></section>";

    h += '<section class="section home-rationale" id="rationale"><div class="wrap">' +
      '<div class="kicker-dark">Why this Framework</div>' +
      '<p class="rationale-statement">' + md(o.rationale) + "</p>" +
      '<div class="grid-3 principles">' + o.principles.map(function (p, i) {
        return '<div class="card principle"><span class="pr-num">' + (i + 1) + "</span><h3>" + esc(p.t) + "</h3><p>" + md(p.d) + "</p></div>";
      }).join("") + "</div></div></section>";

    h += '<section class="section" id="role-pick"><div class="wrap"><div class="find-grid">' +
      '<div class="card"><h3>I teach…</h3><div class="home-subjects">' + B.roles.map(function (r) { return '<a href="#/role/' + r.id + '">' + esc(r.short) + "</a>"; }).join("") + "</div></div>" +
      '<form class="card home-find" id="find-target" aria-label="Find a target"><h3>Go straight to a target</h3>' +
        '<div class="find-fields"><label>Area<select name="area"><option value="literacy">Literacy</option><option value="numeracy">Numeracy</option></select></label>' +
        '<label>Stage<select name="stage">' + C.stages.map(function (s) { return '<option value="' + s.id + '">' + esc(s.name + " (" + s.years + ")") + "</option>"; }).join("") + "</select></label>" +
        '<label>Domain<select name="domain"></select></label></div>' +
        '<button class="btn btn-solid" type="submit">Open the guide</button></form>' +
      "</div></div></section>";

    ["literacy", "numeracy"].forEach(function (a) {
      var A = C[a];
      h += '<section class="section home-area" id="home-' + a + '"><div class="wrap"><div class="card area-block">' +
        '<div class="area-head"><h2>' + esc(A.name) + '</h2><a class="btn btn-outline" href="#/' + a + '">' + esc(A.name) + " →</a></div>" +
        '<p class="area-statement">' + md(a === "literacy" ? o.statementLiteracy : o.statementNumeracy) + "</p>" +
        domainStrip(A) +
        '<p class="area-goal"><span>Our goal</span>' + md(a === "literacy" ? o.literacyGoal : o.numeracyGoal) + "</p>" +
        "</div></div></section>";
    });
    h += '<section class="section"><div class="wrap"><p class="small muted">Looking for something else? The <a href="#/admin">site map</a> lists every page, and the <a href="#/glossary">glossary</a> explains the terms.</p></div></section>';

    page("home", "Home", h);

    var f = document.getElementById("find-target");
    var fillDomains = function () {
      var A = C[f.area.value], cur = f.domain.value;
      f.domain.innerHTML = A.domains.map(function (d) { return '<option value="' + d.id + '">' + esc(d.name) + "</option>"; }).join("");
      if (domain(A, cur)) f.domain.value = cur;
    };
    fillDomains();
    f.area.addEventListener("change", fillDomains);
    f.addEventListener("submit", function (e) { e.preventDefault(); location.hash = targetHref(f.area.value, f.stage.value, f.domain.value); });
  }

  /* ---------- the Framework ---------- */
  function targetsGrid(A) {
    return linkGrid(A, C.stages, function (s, d) { return md(A.targets[s.id][d.id]); }, function (s, d) { return targetHref(A.id, s.id, d.id); }, A.name + " targets");
  }
  function modelTable() {
    return '<div class="model-grid">' + B.model.map(function (m) {
      return '<div class="card model model-' + m.id + '"><div class="model-name">' + esc(m.name) + '</div><div class="model-who">' + esc(m.who) + "</div>" +
        "<dl><dt>The job</dt><dd>" + md(m.job) + "</dd><dt>Where it comes from</dt><dd>" + md(m.from) + "</dd><dt>Time</dt><dd>" + md(m.time) + "</dd><dt>Not this</dt><dd>" + md(m.not) + "</dd></dl></div>";
    }).join("") + "</div>";
  }
  function renderFramework(sub) {
    var o = C.overview, I = C.implementation, h;
    var K = "The Framework · " + C.meta.status;
    if (!sub) {
      h = hero(K, "The Framework", o.intention, [["#/framework/targets", "The 24 targets"], ["#/framework/responsibility", "Who does what"], ["#/roles", "Your role"]]);
      h += '<section class="section" id="why"><div class="wrap"><div class="why-goal">' +
        '<div class="card"><h2>Why a whole-school approach</h2><p>' + md(o.rationale) + "</p><ul>" + o.why.map(function (w) { return "<li>" + md(w) + "</li>"; }).join("") + "</ul></div>" +
        '<figure class="goal-card"><div class="goal-label">Our goal</div><blockquote>' + md(o.goal) + "</blockquote></figure>" +
        "</div></div></section>";
      // The Framework at a glance: each number opens the page that explains it.
      h += '<section class="section"><div class="wrap"><h2>The Framework at a glance</h2><div class="glance">' + [
        ["4", "Stages", "Prep to Year 12, grouped into Foundational, Developing, Consolidating and Extending.", "#/framework/stages", C.stages[0].colour],
        ["6", "Domains", "Three in literacy (speaking and listening, reading, writing) and three in numeracy.", "#/literacy", C.stages[1].colour],
        ["24", "Stage targets", "One for each domain in each stage: what a student can do by the end of it.", "#/framework/targets", C.stages[2].colour],
        [String(practiceCount().total), "Teaching practices", practiceCount().routines + " shared routines and " + practiceCount().ideas + " classroom ideas, each linked to the targets it builds.", "#/toolkit", C.stages[3].colour]
      ].map(function (s) {
        return '<a class="glance-tile" href="' + s[3] + '" style="--c:' + s[4] + '"><b>' + s[0] + "</b><strong>" + esc(s[1]) + "</strong><span>" + esc(s[2]) + '</span><i aria-hidden="true">→</i></a>';
      }).join("") + "</div></div></section>";
      h += '<section class="section" id="areas"><div class="wrap"><div class="grid-2">';
      ["literacy", "numeracy"].forEach(function (id) {
        var A = C[id];
        h += '<div class="card"><h2>' + esc(A.name) + '</h2><p class="muted small"><strong>Definition.</strong> ' + md(A.definition) + "</p><p>" + md(A.challenge) + "</p>" +
          domainStrip(A) + '<p style="margin:12px 0 0"><a class="btn btn-outline" href="#/' + id + '">More about ' + esc(A.name.toLowerCase()) + " →</a></p></div>";
      });
      h += "</div></div></section>";
      h += '<section class="section"><div class="wrap"><h2>In this section</h2>' + sectionDoors("framework", {
        "#/literacy": "Definition, domains, targets for every stage and who teaches them.",
        "#/numeracy": "Definition, domains, targets for every stage and who teaches them.",
        "#/framework/stages": "The four developmental stages every target and strategy uses.",
        "#/framework/targets": "One target per domain per stage. Click any target for its guide.",
        "#/framework/responsibility": "English and Mathematics lead, every subject applies, everyone reinforces.",
        "#/framework/measuring": "The evidence that tracks progress at each stage.",
        "#/framework/documents": "The Framework documents and what each contains."
      }) + "</div></section>";
      return page("framework", "The Framework", h);
    }
    if (sub === "stages") {
      h = hero(K, "Four stages, used everywhere", "The Framework groups the thirteen year levels from Prep to Year 12 into four developmental stages. Every target, teaching method and subject strategy on this site is organised by these same four stages.", [["#/framework/targets", "The 24 targets"]]);
      h += '<section class="section"><div class="wrap">' + explain("Why stages, not year levels", [
        "The ACARA progressions describe hundreds of skills across thirteen year levels: far more than any school can target at once. Grouping the years into four stages lets the Framework name **one focus for each domain in each stage**, so every teacher in that stage is working on the same few things.",
        "A stage is a band of year levels with a common teaching focus. It describes **what is taught**, not a label for a student. Students move through the year levels at different rates, which is why the [referral points](#/support/referral) exist.",
        "Each stage has a **target year**: the last year of the stage, when the targets are checked. Extending is checked in Year 10, where the Australian Curriculum ends, and carried into Years 11–12 through the [senior syllabuses](#/curriculum/senior).",
        "The stages are not ACARA’s progression levels or the EAL/D phases, even where the names are similar. The [glossary](#/glossary) explains the difference."
      ]) + "</div></section>";
      h += '<section class="section" id="stages"><div class="wrap"><h2>The four stages</h2><div class="grid-2 stage-detail">';
      var naplan = { foundational: "None in this stage", developing: "Years 3 and 5", consolidating: "Years 7 and 9", extending: "None in this stage" };
      C.stages.forEach(function (s) {
        h += '<div class="card stage-block" style="border:2px solid ' + s.colour + ';border-top-width:8px"><h3 style="color:' + s.colour + '">' + esc(s.name) + ' <span class="muted small">' + esc(s.long) + "</span></h3><p>" + esc(s.plain) + "</p>" +
          '<p class="small"><strong>Targets checked:</strong> end of Year ' + esc(s.targetYear) + " · <strong>NAPLAN:</strong> " + esc(naplan[s.id]) + "</p>" +
          ["literacy", "numeracy"].map(function (a) {
            return '<p class="small" style="margin:8px 0 2px"><strong>' + esc(C[a].name) + " targets</strong></p><ul class=\"stage-targets\">" + C[a].domains.map(function (d) {
              return '<li><a href="' + targetHref(a, s.id, d.id) + '">' + esc(d.name) + "</a>: " + md(C[a].targets[s.id][d.id]) + "</li>";
            }).join("") + "</ul>";
          }).join("") + "</div>";
      });
      h += "</div></div></section>";
      return page("framework", "Four stages", h);
    }
    if (sub === "targets") {
      h = hero(K, "The 24 stage targets", "One target per domain per stage: what a student can do by the end of the stage. **Click a target** for its classroom guide.", [["#/curriculum/targets", "Where each target comes from"], ["#literacy-targets", "Literacy"], ["#numeracy-targets", "Numeracy"]]);
      h += '<section class="section"><div class="wrap">' + explain("How to read the grids", [
        "**Rows are the four stages**, from Foundational (Prep–Year 2) at the top to Extending (Years 10–12) at the bottom. **Columns are the domains**: Speaking and listening, Reading and Writing for literacy; Number and algebra, Measurement and geometry, and Statistics and probability for numeracy.",
        "Each cell is **one target**, written as what a student can do by the end of that stage. Read down a column to see how a skill grows from Prep to Year 12.",
        "Targets are checked at the end of each stage (Years 2, 6, 9 and 10). The [Measuring progress](#/framework/measuring) page shows the evidence used.",
        "**Click any target** for its guide: what it looks like, the shared routines, classroom ideas, how English or Mathematics teaches it, and what every other subject does."
      ]) + "</div></section>";
      h += '<section class="section" id="targets"><div class="wrap">';
      ["literacy", "numeracy"].forEach(function (a) { h += '<h2 class="grid-title" id="' + a + '-targets">' + esc(C[a].name) + "</h2>" + targetsGrid(C[a]); });
      h += '<p class="grid-hint">Extending targets are checked in Year 10, where the Australian Curriculum ends. In Years 11–12 they continue through the <a href="#/curriculum/senior">senior English and Mathematics syllabuses</a>.</p></div></section>';
      return page("framework", "The 24 targets", h);
    }
    if (sub === "responsibility") {
      h = hero(K, "Who does what: lead, apply, reinforce", "English and Mathematics **lead**: they teach the skill first and explicitly. Every other subject **applies** it: it teaches its own version of the skill, inside its own content. Everyone **reinforces** it with the shared routines. This is how literacy and numeracy fit inside every teacher’s core responsibility to their own curriculum.", [["#/roles", "Find your role"], ["#/roles/compare", "Compare every subject"]]);
      h += '<section class="section" id="responsibility"><div class="wrap">' + modelTable() +
        '<div class="card example-flow"><h3>One target, four classrooms: Consolidating writing (Years 7–9)</h3><p class="small muted">' + md(C.literacy.targets.consolidating.writing) + '</p><ul class="flow">' +
          '<li><b>English (lead)</b> teaches the multi-paragraph, evidence-based response and the sentence strategies inside it, and assesses them.</li>' +
          '<li><b>Science (apply)</b> teaches how a practical report’s discussion uses the same structure: claim, evidence from the data, reasoning.</li>' +
          '<li><b>Humanities (apply)</b> teaches a historical argument: for example, why the 1916 conscription referendum failed, with evidence from sources.</li>' +
          '<li><b>Health and PE (apply)</b> teaches a short TEEL justification of a tactical or health decision.</li>' +
          '<li><b>Everyone (reinforce)</b> uses the same TEEL words, the same correction codes and the same outline routine.</li></ul></div>' +
        "</div></section>";
      return page("framework", "Who does what", h);
    }
    if (sub === "measuring") {
      h = hero(K, "Measuring progress: the data tracking map", "How the school will know whether students are reaching the targets: the evidence used at each stage, and what is still to be decided.", []);
      h += '<section class="section"><div class="wrap">' + explain("How to read the table", [
        "**Target year** is when each stage’s targets are checked: the last year of the stage.",
        "**Standardised evidence** comes from tests sat by every student in the same way. **NAPLAN** is the national test in Years 3, 5, 7 and 9. **PAT-R** and **PAT-M** are the Progressive Achievement Tests in Reading and Mathematics, which the school can run in any year. NAPLAN falls at the stage boundaries: Year 3 starts Developing, Year 5 is mid-Developing, Year 7 starts Consolidating and Year 9 ends it.",
        "**Teacher-judgement evidence** comes from classroom tasks marked by teachers, such as a writing sample or a speaking rubric. It covers what tests cannot, such as speaking and listening.",
        "**To resolve in the data audit** lists the tools and processes not yet chosen. A data audit in the first year of implementation will settle them (see the [development roadmap](#/admin/roadmap)).",
        "Students who fall below a [referral point](#/support/referral) are identified for [targeted support](#/support)."
      ]) + "</div></section>";
      h += '<section class="section" id="measuring"><div class="wrap"><h2>The data tracking map</h2><div class="tbl-wrap"><table class="tbl"><thead><tr><th>Stage</th><th>Target year</th><th>Standardised evidence</th><th>Teacher-judgement evidence</th><th>To resolve in the data audit</th></tr></thead><tbody>';
      I.measurement.forEach(function (m) {
        h += '<tr><td class="stage-td stage-' + m.stage + '">' + esc(stage(m.stage).name) + "</td><td>" + esc(m.year) + "</td><td>" + md(m.standardised) + "</td><td>" + md(m.teacher) + "</td><td>" + md(m.gaps) + "</td></tr>";
      });
      h += "</tbody></table></div></div></section>";
      return page("framework", "Measuring progress", h);
    }
    if (sub === "documents") {
      h = hero(K, "The Framework documents", "The Framework is a set of school documents, each with its own job. This site is built from them, so you do not need to read them to use it: everything a teacher needs is on these pages.", []);
      h += '<section class="section"><div class="wrap">' + explain("How the documents fit together", [
        "The **Statement** says in a page what the school believes about literacy and numeracy. The **Framework** explains it in full: the definitions, the four stages, who is responsible and the research behind it.",
        "The **stage targets and teaching methods** turn the Framework into practice: one target for each domain in each stage, how English and Mathematics teach it, and a strategy for every other subject.",
        "The **progressions alignment workbook** is the evidence underneath: it links every skill in the ACARA progressions to the Australian Curriculum, so each target can be traced to the curriculum teachers already teach.",
        "The **plans** and the **handbook** are still to be written. They will set year-by-year objectives, and the routines, professional learning and support that put the targets into every classroom."
      ]) + "</div></section>";
      h += '<section class="section" id="documents"><div class="wrap"><h2>The documents</h2><div class="tbl-wrap"><table class="tbl"><thead><tr><th>Document</th><th>What it contains</th><th>Who it is for</th><th>Status</th><th>Where it is on this site</th></tr></thead><tbody>';
      o.documents.forEach(function (d) {
        h += "<tr><td><strong>" + esc(d.name) + "</strong></td><td>" + md(d.what) + "</td><td>" + esc(d.for || "") + '</td><td><span class="pill ' + (d.status === "Drafted" ? "ok" : "") + '">' + esc(d.status || "") + "</span></td><td>" +
          (d.site || []).map(function (l) { return '<a href="' + l[0] + '">' + esc(l[1]) + "</a>"; }).join(", ") + "</td></tr>";
      });
      h += '</tbody></table></div><p class="small muted">Who is writing each document, and what comes next, is on the <a href="#/admin/roadmap">development roadmap</a>.</p></div></section>';
      return page("framework", "Framework documents", h);
    }
    renderNotFound();
  }

  /* ---------- literacy / numeracy: information pages ---------- */
  function routineCell(A, sId, dId) {
    var det = A.details[sId + "." + dId] || {};
    return '<div class="cell-routines">' + (det.routines || []).map(function (r) {
      var R = C.routines[r];
      return R ? '<a class="chip sm" href="#/routine/' + r + '">' + esc(R.t) + "</a>" : "";
    }).join("") + '</div><a class="cell-open" href="' + targetHref(A.id, sId, dId) + '">Open guide →</a>';
  }

  function routineGrid(A) {
    var h = '<div class="fw-grid-wrap"><table class="fw-grid"><thead><tr><th>Stage</th>';
    A.domains.forEach(function (d) { h += "<th>" + esc(d.name) + "</th>"; });
    h += "</tr></thead><tbody>";
    C.stages.forEach(function (s) {
      h += "<tr>" + stageCell(s);
      A.domains.forEach(function (d) {
        h += '<td class="routine-td" data-audit="' + esc(A.name + " routines › " + s.name + " › " + d.name) + '">' + routineCell(A, s.id, d.id) + "</td>";
      });
      h += "</tr>";
    });
    return h + "</tbody></table></div>";
  }

  // A stage x domain grid whose cells are links. cellFn(s, d) -> inner HTML, hrefFn(s, d) -> link.
  function linkGrid(A, stages, cellFn, hrefFn, auditLabel) {
    var h = '<div class="fw-grid-wrap"><table class="fw-grid"><thead><tr><th>Stage</th>';
    A.domains.forEach(function (d) { h += "<th>" + esc(d.name) + "</th>"; });
    h += "</tr></thead><tbody>";
    stages.forEach(function (s) {
      h += "<tr>" + stageCell(s, '<span class="s-target">by end of Year ' + esc(s.targetYear) + "</span>");
      A.domains.forEach(function (d) {
        h += '<td data-audit="' + esc(auditLabel + " › " + s.name + " › " + d.name) + '"><a class="cell-link" href="' + hrefFn(s, d) + '">' + cellFn(s, d) + '<span class="go">Open guide →</span></a></td>';
      });
      h += "</tr>";
    });
    return h + "</tbody></table></div>";
  }


  function renderArea(areaId, q) {
    var A = C[areaId], o = C.overview;
    var view = q.get("view") === "focus" ? "focus" : "targets";
    var tableNo = areaId === "literacy" ? "3" : "6";
    var leadRole = areaId === "literacy" ? "english" : "mathematics";

    var h = hero("The Framework · " + A.name, A.name, A.plain, [["#/curriculum/" + leadRole, "Curriculum links"], ["#grid", "Stage targets"], ["#who", "Who teaches it"]]);

    h += '<section class="section" id="about"><div class="wrap"><div class="card area-block"><h2>About ' + esc(A.name.toLowerCase()) + "</h2>" +
      '<p class="area-statement">' + md(areaId === "literacy" ? o.statementLiteracy : o.statementNumeracy) + "</p>" +
      '<p class="area-def"><span>Framework definition</span>' + md(A.definition) + "</p>" +
      '<p class="area-def"><span>The challenge</span>' + md(A.challenge) + "</p>" +
      '<p class="area-goal"><span>Our goal</span>' + md(areaId === "literacy" ? o.literacyGoal : o.numeracyGoal) + "</p></div></div></section>";

    h += '<section class="section" id="domains"><div class="wrap"><h2>Domains</h2><p class="section-intro">The Framework’s three domains match the three elements of the AC v9 ' + esc(A.name) + ' general capability. <a href="#/progressions?set=' + areaId + '">See every sub-element →</a></p><div class="grid-3">';
    A.domains.forEach(function (d) {
      h += '<div class="card domain-card"><h3>' + esc(d.name) + '</h3><p class="plain">' + esc(d.plain) + "</p><p class=\"small\">" + md(d.def) + "</p><ul>" +
        d.parts.map(function (p) { return "<li>" + md(p) + "</li>"; }).join("") + "</ul></div>";
    });
    h += "</div></div></section>";

    h += '<section class="section" id="grid"><div class="wrap"><h2>Stage targets</h2>' +
      '<p class="section-intro">The same layout as Framework Table ' + tableNo + '. <strong>Click any cell</strong> to open its classroom guide.</p>';
    h += '<div class="tabs" role="tablist">' + [["targets", "Targets"], ["focus", "Stage focus"]].map(function (v) {
      return '<a class="tab" role="tab" aria-selected="' + (v[0] === view) + '" href="#/' + areaId + "?view=" + v[0] + '#grid">' + esc(v[1]) + "</a>";
    }).join("") + "</div>";
    h += '<p class="view-help">' + md(view === "targets" ? "**Targets** are the measurable outcome: what a student can do by the end of the stage." : "**Stage focus** is the Framework’s Table " + tableNo + " wording: what teaching concentrates on across the stage. Each target turns its focus into something a student can be seen to do.") + "</p>";

    h += '<div class="fw-grid-wrap"><table class="fw-grid"><thead><tr><th>Stage</th>';
    A.domains.forEach(function (d) { h += "<th>" + esc(d.name) + "</th>"; });
    if (view === "targets") h += "<th>How we track it</th>";
    h += "</tr></thead><tbody>";
    C.stages.forEach(function (s) {
      h += "<tr>" + stageCell(s, view === "targets" ? '<span class="s-target">by end of Year ' + esc(s.targetYear) + "</span>" : "");
      A.domains.forEach(function (d) {
        var inner = md(view === "focus" ? A.focus[s.id][d.id] : A.targets[s.id][d.id]);
        h += '<td data-audit="' + esc(A.name + " grid › " + (view === "focus" ? "Stage focus" : "Targets") + " › " + s.name + " › " + d.name) + '"><a class="cell-link" href="' + targetHref(areaId, s.id, d.id) + '" aria-label="' + esc(A.name + ", " + d.name + ", " + s.name + " stage: open guide") + '">' + inner + '<span class="go">Open guide →</span></a></td>';
      });
      if (view === "targets") h += '<td class="measure">' + md(A.measure[s.id]) + "</td>";
      h += "</tr>";
    });
    h += "</tbody></table></div>";
    if (view === "targets") h += '<p class="grid-hint"><strong>[audit]</strong> marks evidence that depends on the Year 1 data audit. Where each target comes from: <a href="#/curriculum/targets?area=' + areaId + '">progressions to targets</a>. Staff guides for each target are in the <a href="#/posters?set=staff">Toolkit</a>.</p>';
    h += "</div></section>";

    h += '<section class="section" id="who"><div class="wrap"><h2>Who teaches it</h2><div class="grid-3">' +
      '<a class="card subject-link-card" href="#/role/' + leadRole + '"><span class="pill model-pill lead">Lead</span><h3>' + esc(A.lead) + " →</h3><p>" + md(A.leadWho) + " Teaches every target explicitly and first.</p></a>" +
      '<a class="card subject-link-card" href="#/role/junior"><span class="pill model-pill lead">Lead, P–6</span><h3>Junior School class teachers →</h3><p>Teach the Foundational and Developing targets in ' + esc(A.lead) + " time.</p></a>" +
      '<a class="card subject-link-card" href="#/roles/compare"><span class="pill model-pill apply">Apply</span><h3>Every other subject →</h3><p>Teaches its own version of each target, inside its own content. Compare Science, Humanities, Health and PE, and Technologies.</p></a>' +
      "</div>" +
      '<div class="card" style="margin-top:16px"><h3>What explicit teaching looks like in ' + esc(A.lead) + '</h3><div class="tbl-wrap" style="box-shadow:none"><table class="tbl"><thead><tr><th>' + (areaId === "literacy" ? "Literacy element" : "Numeracy element") + "</th><th>What explicit teaching looks like</th></tr></thead><tbody>" +
      A.pedagogy.map(function (p) { return "<tr><td><strong>" + esc(p.el) + "</strong></td><td>" + md(p.how) + "</td></tr>"; }).join("") + "</tbody></table></div></div>" +
      '<div class="card" style="margin-top:16px"><h3>What this means across subjects</h3><div class="tbl-wrap" style="box-shadow:none"><table class="tbl"><tbody>' +
      C.stages.map(function (s) { return '<tr><td class="stage-td stage-' + s.id + '">' + esc(s.name) + "<br><span style=\"font-weight:400\">" + esc(s.years) + "</span></td><td>" + md(A.acrossSubjects[s.id]) + "</td></tr>"; }).join("") +
      "</tbody></table></div></div></div></section>";

    page("framework", A.name, h);
  }

  /* ---------- shared routines and posters for a role ---------- */
  var SUBJECT_WHO = { science: /Science/, humanities: /Humanities|Geography|HASS/, hpe: /Health|HPE/, technologies: /Technolog/, arts: /Arts|Music|Drama/, languages: /Languages/ };
  function routinesFor(sp) {
    return Object.keys(C.routines).filter(function (r) {
      var R = C.routines[r];
      if (sp.kind === "lead") return R.area === sp.area;
      if (sp.kind === "junior") return R.stages.indexOf("foundational") >= 0 || R.stages.indexOf("developing") >= 0;
      return /^All |all subjects|Every subject other than Mathematics/i.test(R.who) || (SUBJECT_WHO[sp.id] && SUBJECT_WHO[sp.id].test(R.who));
    });
  }
  function routineCard(id) {
    var R = C.routines[id], rp = posterById(id);
    return '<a class="card routine-card ' + R.area + (rp ? " has-poster" : "") + '" href="#/routine/' + id + '"><div><h3>' + esc(R.t) + "</h3>" + moveBadges(C.routineMoves[id]) + "<p>" + md(R.what) + '</p><div class="meta">' + stagePills(R.stages) +
      (R.status ? ' <span class="pill warn">' + esc(R.status) + "</span>" : "") + "</div></div>" +
      (rp ? '<div class="rc-thumb">' + frame(classroomPoster(rp), "thumb") + "</div>" : "") + "</a>";
  }
  function routinesSection(sp) {
    var ids = routinesFor(sp);
    return '<section class="section" id="routines"><div class="wrap"><h2>Shared routines to use</h2>' +
      '<p class="section-intro">The whole-school routines that apply to ' + esc(sp.name) + ". Use the same routine and the same words as every other classroom.</p>" +
      ["literacy", "numeracy"].map(function (a) {
        var list = ids.filter(function (r) { return C.routines[r].area === a; });
        return list.length ? "<h3>" + esc(C[a].name) + ' routines</h3><div class="grid-3" style="margin-bottom:18px">' + list.map(routineCard).join("") + "</div>" : "";
      }).join("") + "</div></section>";
  }
  function postersSection(sp) {
    var ids = routinesFor(sp);
    var ex = subjectPosters(function (p) { return p.subjectId === sp.id; });
    var shared = ids.map(posterById).filter(function (p) { return p && !p.subject; });
    if (sp.kind === "lead") shared = sharedPosters().filter(function (p) { return p.area === sp.area; });
    var h = '<section class="section" id="posters"><div class="wrap"><h2>Posters</h2>';
    if (ex.length) h += "<h3>" + esc(sp.name) + ' examples</h3><div class="poster-grid">' + ex.map(subjectTile).join("") + "</div>";
    h += '<h3>Classroom posters for these routines</h3><div class="poster-grid">' + shared.map(function (p) { return tile(classroomHref(p), classroomPoster(p), p.title, "Classroom poster"); }).join("") + "</div>" +
      '<p><a class="btn btn-outline" href="#/posters?set=staff">Staff guides for every target →</a></p></div></section>';
    return h;
  }

  /* ---------- your role ---------- */
  function roleById(id) { for (var i = 0; i < B.roles.length; i++) if (B.roles[i].id === id) return B.roles[i]; return null; }
  function modelById(id) { for (var i = 0; i < B.model.length; i++) if (B.model[i].id === id) return B.model[i]; return null; }
  function roleSp(r) {
    if (r.kind === "lead") return { id: r.id, name: r.short, kind: "lead", area: r.area };
    if (r.kind === "junior") return { id: "junior", name: r.short, kind: "junior" };
    if (r.kind === "subject") return { id: r.subject, name: r.short, kind: "subject" };
    if (r.kind === "unmapped") return { id: r.id, name: r.short, kind: "subject" };
    return null;
  }
  function roleCard(r) {
    var m = modelById(r.model);
    return '<a class="card role-card" href="#/role/' + r.id + '">' + (m ? '<span class="pill model-pill ' + m.id + '">' + esc(m.name) + "</span>" : "") +
      "<h3>" + esc(r.name) + ' →</h3><p class="small muted" style="margin:0 0 6px">' + esc(r.band) + "</p><p>" + md(r.sentence) + "</p></a>";
  }
  function renderRoles() {
    var h = hero("Your role", "What do I do?", "Literacy and numeracy are part of every teacher’s job, but the job is different in each subject. Choose your role to see your responsibility, what it looks like in your lessons, and where it sits in your curriculum.", [["#/roles/compare", "Compare subjects"], ["#/framework/responsibility", "Lead, apply, reinforce"]]);
    h += '<section class="section"><div class="wrap"><h2>Three kinds of responsibility</h2>' + modelTable() + "</div></section>";
    [["Lead: teach it first and explicitly", ["lead", "junior"]], ["Apply: teach it in your subject", ["subject", "unmapped"]], ["Support and leading", ["support", "leaders"]]].forEach(function (g) {
      h += '<section class="section"><div class="wrap"><h2>' + esc(g[0]) + '</h2><div class="grid-3">' + B.roles.filter(function (r) { return g[1].indexOf(r.kind) >= 0; }).map(roleCard).join("") + "</div></div></section>";
    });
    page("roles", "Your role", h);
  }

  function renderRole(id) {
    var r = roleById(id);
    if (!r) return renderNotFound();
    var m = modelById(r.model), sp = roleSp(r), subj = r.subject ? subject(r.subject) : null;
    var acts = [["#practice", "In your lessons"]];
    if (r.kind === "lead" || r.kind === "junior") acts.push(["#method", "Your targets"]);
    if (r.kind === "subject" || r.kind === "unmapped") acts.push(["#literacy", "Your strategies"]);
    acts.push(["#curriculum", "Your curriculum"], ["#first-weeks", "Your first four weeks"]);
    var h = crumbs([["#/roles", "Your role"], ["", r.name]]) +
      '<section class="hero" style="margin-top:12px"><div class="wrap"><div class="kicker">Your role' + (m ? " · " + esc(m.name) : "") + " · " + esc(r.band) + "</div><h1>" + esc(r.name) + '</h1><p class="lead">' + md(r.sentence) + "</p>" + onPage(acts) + "</div></section>";

    h += '<section class="section" id="responsibility"><div class="wrap"><div class="grid-2">' +
      '<div class="card resp-card"><h2>Your responsibility</h2>' + (m ? '<p><span class="pill model-pill ' + m.id + '">' + esc(m.name) + "</span> " + md(m.job) + '</p><p class="small"><strong>Time:</strong> ' + md(m.time) + "</p>" : "") +
        (m && m.id !== "lead" ? "" : "") + '<p class="small muted" style="margin:0">Everyone also <strong>reinforces</strong>: uses the <a href="#/toolkit/routines">shared routines</a> and the same words as every other classroom.</p></div>' +
      '<div class="card resp-card not"><h2>Not your responsibility</h2><ul>' + r.notMine.map(function (n) { return "<li>" + md(n) + "</li>"; }).join("") + "</ul></div>" +
      "</div></div></section>";

    h += '<section class="section" id="practice"><div class="wrap"><h2>What it looks like</h2><div class="grid-3">' +
      [["In a lesson", r.lesson], ["In a unit", r.unit], ["In assessment", r.assessment]].map(function (x) { return '<div class="card"><h3>' + x[0] + "</h3><p>" + md(x[1]) + "</p></div>"; }).join("") + "</div>";
    if (r.texts) {
      h += '<h3 style="margin-top:20px">Literacy and numeracy in ' + esc(r.short) + '</h3><div class="grid-3">' +
        [["Texts students read and write", r.texts], ["Words to teach", r.words], ["Maths students use", r.maths]].map(function (x) { return '<div class="card profile"><h4>' + x[0] + "</h4><p>" + md(x[1]) + "</p></div>"; }).join("") + "</div>";
    }
    h += "</div></section>";

    if (r.kind === "lead") {
      var A = C[r.area];
      h += '<section class="section" id="method"><div class="wrap"><h2>Your targets and how you teach them</h2>' +
        '<p class="section-intro">' + md(A.leadWho) + " Each cell is the target and the explicit teaching behind it. Click a cell for the full guide.</p>" +
        linkGrid(A, C.stages, function (s, d) { return '<span class="lnk"><b>Target:</b> ' + md(A.targets[s.id][d.id]) + '</span><span class="strat"><b>' + esc(r.short) + ":</b> " + md(A.method[s.id][d.id]) + "</span>"; },
          function (s, d) { return targetHref(r.area, s.id, d.id, "method"); }, r.short + " method") +
        '<p class="callout info" style="margin-top:14px">' + (r.area === "literacy" ? "**Numeracy in English** is not yet mapped. AC v9 English uses numeracy when students read and judge numbers, statistics and data used as evidence in texts." : "**Literacy in Mathematics** is assessed in Years 11–12 through the objectives *Communicate mathematical knowledge* and *Justify procedures and decisions*, and the written problem-solving and modelling task. Years 7–10 are not yet mapped.").replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>").replace(/\*(.+?)\*/g, "<em>$1</em>") + "</p>" +
        "</div></section>";
    } else if (r.kind === "junior") {
      var p6 = C.stages.filter(function (s) { return s.id === "foundational" || s.id === "developing"; });
      h += '<section class="section" id="method"><div class="wrap"><h2>Your targets and how you teach them</h2>';
      ["literacy", "numeracy"].forEach(function (a) {
        var A = C[a];
        h += '<h3 class="grid-title" id="' + a + '">' + esc(A.name) + ", Prep to Year 6</h3>" +
          linkGrid(A, p6, function (s, d) { return '<span class="lnk"><b>Target:</b> ' + md(A.targets[s.id][d.id]) + '</span><span class="strat"><b>Class teacher:</b> ' + md(A.method[s.id][d.id]) + "</span>"; },
            function (s, d) { return targetHref(a, s.id, d.id, "method"); }, "Junior School › " + A.name);
      });
      h += '<p class="callout info" style="margin-top:14px">Specialist teachers in the Junior School (for example Science or Health and PE) will find their strategies on their own subject page.</p></div></section>';
    } else if (r.kind === "subject") {
      ["literacy", "numeracy"].forEach(function (a) {
        var A = C[a];
        h += '<section class="section" id="' + a + '"><div class="wrap"><h2>' + esc(A.name) + " in " + esc(r.short) + ": your strategies</h2>" +
          '<p class="section-intro">' + (a === "numeracy" ? "Outside Mathematics: <strong>identify</strong> the maths, <strong>check the prerequisite</strong> before the unit, and <strong>model applying it</strong>. Don’t re-teach Mathematics. " : "Teach your subject’s own version of each target. ") +
          "<strong>Link</strong> is what " + esc(r.short) + "’s own achievement standard asks for; <em>grey italic</em> means it isn’t required there, so the strategy is an opportunity. Click a cell for the full guide.</p>" +
          (subj && subj.note ? '<p class="callout info">' + md(subj.note) + "</p>" : "") +
          linkGrid(A, C.stages, function (s, d) {
            var c = A.subjectCells[subj.id][s.id][d.id];
            return '<span class="lnk' + (c.gap ? " gap" : "") + '"><b>Link:</b> ' + md(c.l) + '</span><span class="strat"><b>Strategy:</b> ' + md(c.s) + "</span>";
          }, function (s, d) { return targetHref(a, s.id, d.id, subj.id); }, r.short + " › " + A.name) +
          "</div></section>";
      });
    } else if (r.kind === "unmapped") {
      h += '<section class="section" id="literacy"><div class="wrap"><h2>Your targets</h2><p class="callout warn">' + esc(r.short) + " strategies are not yet mapped. Until they are, use the targets for your stage and the shared routines. They are on the <a href=\"#/admin/roadmap\">development roadmap</a>.</p>";
      ["literacy", "numeracy"].forEach(function (a) { h += '<h3 class="grid-title">' + esc(C[a].name) + "</h3>" + targetsGrid(C[a]); });
      h += "</div></section>";
    } else if (r.kind === "support") {
      h += '<section class="section" id="method"><div class="wrap"><h2>Levels of support</h2>' + supportLevels() + '<p><a class="btn btn-outline" href="#/support/referral">Referral points →</a></p></div></section>';
    } else if (r.kind === "leaders") {
      h += '<section class="section" id="method"><div class="wrap"><h2>Roles and accountability</h2><div class="tbl-wrap"><table class="tbl"><tbody>' +
        C.implementation.roles.map(function (x) { return "<tr><td><strong>" + esc(x.role) + "</strong></td><td>" + md(x.resp) + "</td></tr>"; }).join("") +
        '</tbody></table></div><p class="small muted">Role titles are indicative and still to be reconciled with TGS position titles. See the <a href="#/admin/roadmap">development roadmap</a>.</p></div></section>';
    }

    h += '<section class="section" id="curriculum"><div class="wrap"><h2>Where it sits in your curriculum</h2><div class="card">';
    if (r.curriculum) {
      h += "<p>Every target is anchored in AC v9 content descriptions and, for Years 11–12, in the senior syllabus objectives.</p><div class=\"chips\">" + r.curriculum.map(function (c) { return '<a class="chip" href="' + c[0] + '">' + esc(c[1]) + " →</a>"; }).join("") + '<a class="chip" href="#/curriculum/targets">Progressions to targets →</a></div>';
    } else if (r.acLink) {
      h += "<p>Your literacy and numeracy strategies are grounded in your own subject’s achievement standards, not in English or Mathematics. Start from your own curriculum:</p><ul>" +
        "<li>" + ext(r.acLink, r.acName + " (ACARA)") + (/learning-areas/.test(r.acLink) ? ": choose your year level on that page, and turn on <em>General capabilities</em> to see where Literacy and Numeracy are tagged in each content description." : "") + "</li>" +
        (r.acMore ? "<li>" + ext(r.acMore, r.acMoreName + " (ACARA)") + "</li>" : "") +
        (subj && subj.workbook ? '<li><a href="#/progressions?set=subjects&subject=' + subj.id + '&kind=literacy">' + esc(r.short) + "’s literacy evidence, year by year →</a> and <a href=\"#/progressions?set=subjects&subject=" + subj.id + '&kind=numeracy">numeracy evidence →</a> (from the alignment workbook)</li>' : "") +
        '<li><a href="#/curriculum/learning-areas">What AC v9 says literacy and numeracy look like in each learning area →</a></li>' +
        "<li>In Years 11–12, your senior syllabus is on the " + ext(B.links.qcaaSyllabuses, "QCAA syllabuses page") + ". Its assessment relies on the Extending targets.</li></ul>";
    } else {
      h += '<p>See <a href="#/curriculum">how the curriculum connects</a> and the <a href="#/support">Support</a> section.</p>';
    }
    h += "</div></div></section>";

    h += '<section class="section" id="first-weeks"><div class="wrap"><div class="card"><h2>Your first four weeks</h2><ol class="steps">' + r.firstWeeks.map(function (f) { return "<li>" + md(f) + "</li>"; }).join("") + "</ol></div></div></section>";

    if (sp) h += routinesSection(sp) + postersSection(sp);
    page("roles", r.name, h);
    fitPosters();
  }

  function renderCompare(q) {
    var a = q.get("area") === "numeracy" ? "numeracy" : "literacy", A = C[a];
    var sId = stage(q.get("stage")) ? q.get("stage") : "consolidating";
    var dId = domain(A, q.get("domain")) ? q.get("domain") : A.domains[a === "literacy" ? 2 : 0].id;
    var s = stage(sId), d = domain(A, dId);
    var h = crumbs([["#/roles", "Your role"], ["", "Compare subjects"]]) +
      '<section class="hero" style="margin-top:12px"><div class="wrap"><div class="kicker">Your role</div><h1>Compare subjects</h1><p class="lead">The same target looks different in every subject. Choose a target to see what the lead subject teaches and what each other subject does with it.</p></div></section>';
    h += '<section class="section"><div class="wrap"><form class="card compare-pick" id="compare-pick"><label>Area<select name="area"><option value="literacy"' + (a === "literacy" ? " selected" : "") + '>Literacy</option><option value="numeracy"' + (a === "numeracy" ? " selected" : "") + ">Numeracy</option></select></label>" +
      '<label>Stage<select name="stage">' + C.stages.map(function (x) { return '<option value="' + x.id + '"' + (x.id === sId ? " selected" : "") + ">" + esc(x.name + " (" + x.years + ")") + "</option>"; }).join("") + "</select></label>" +
      '<label>Domain<select name="domain">' + A.domains.map(function (x) { return '<option value="' + x.id + '"' + (x.id === dId ? " selected" : "") + ">" + esc(x.name) + "</option>"; }).join("") + "</select></label></form>";
    h += '<div class="card compare-target stage-border-' + sId + '"><span class="pill stage-' + sId + '">' + esc(s.name + " · " + s.years) + "</span> <strong>" + esc(A.name + " · " + d.name) + '</strong><p class="compare-t">By the end of Year ' + esc(s.targetYear) + ", a student can: " + md(A.targets[sId][dId]) + '</p><a href="' + targetHref(a, sId, dId) + '">Open the full guide →</a></div>';
    h += '<div class="tbl-wrap"><table class="tbl compare"><thead><tr><th>Who</th><th>What they do</th></tr></thead><tbody>' +
      '<tr class="lead-row"><td><span class="pill model-pill lead">Lead</span><br><a href="#/role/' + (a === "literacy" ? "english" : "mathematics") + '"><strong>' + esc(A.lead) + "</strong></a></td><td>" + md(A.method[sId][dId]) + "</td></tr>" +
      C.subjects.map(function (x) {
        var c = A.subjectCells[x.id][sId][dId];
        return '<tr><td><span class="pill model-pill apply">Apply</span><br><a href="#/role/' + x.id + '"><strong>' + esc(x.name) + "</strong></a></td><td>" + md(c.s) + '<div class="small lnk' + (c.gap ? " gap" : "") + '" style="margin-top:6px"><b>Link to the achievement standard:</b> ' + md(c.l) + "</div></td></tr>";
      }).join("") +
      '<tr><td><span class="pill model-pill reinforce">Reinforce</span><br><strong>Everyone</strong></td><td>' + ((A.details[sId + "." + dId] || {}).routines || []).map(function (rid) { var R = C.routines[rid]; return R ? '<a class="chip sm" href="#/routine/' + rid + '">' + esc(R.t) + "</a>" : ""; }).join(" ") + "</td></tr>" +
      "</tbody></table></div></div></section>";
    h += '<section class="section"><div class="wrap"><h2>How the subjects differ</h2><div class="tbl-wrap"><table class="tbl"><thead><tr><th>Subject</th><th>Texts students read and write</th><th>Words to teach</th><th>Maths students use</th></tr></thead><tbody>' +
      B.roles.filter(function (r) { return r.texts; }).map(function (r) { return '<tr><td><a href="#/role/' + r.id + '"><strong>' + esc(r.short) + "</strong></a></td><td>" + md(r.texts) + "</td><td>" + md(r.words) + "</td><td>" + md(r.maths) + "</td></tr>"; }).join("") +
      "</tbody></table></div></div></section>";
    page("roles", "Compare subjects", h);
    var f = document.getElementById("compare-pick");
    f.addEventListener("change", function (e) {
      var area = f.area.value, dom = e.target.name === "area" ? "" : f.domain.value;
      location.hash = "#/roles/compare?area=" + area + "&stage=" + f.stage.value + (dom ? "&domain=" + dom : "");
    });
  }

  /* ---------- curriculum links ---------- */
  function renderCurriculum() {
    var h = hero("Curriculum links", "How it connects", "Where the stage targets come from, and how they connect to the curriculum each teacher already plans from: the national progressions, AC v9 English and Mathematics, the other learning areas, and the senior syllabuses.", [["#/curriculum/targets", "Progressions to targets"], ["#/curriculum/senior", "Senior and the QCE"]]);
    h += '<section class="section"><div class="wrap"><h2>From the progressions to the classroom</h2><ol class="chain">' + B.chain.map(function (c, i) { return '<li><span class="chain-n">' + (i + 1) + "</span><div><h3>" + esc(c.t) + "</h3><p>" + md(c.d) + "</p></div></li>"; }).join("") + "</ol></div></section>";
    h += '<section class="section"><div class="wrap"><div class="card"><h2>How we chose 24 targets</h2><ul>' + B.howWeChose.map(function (x) { return "<li>" + md(x) + "</li>"; }).join("") + '</ul><p style="margin:0"><a class="btn btn-outline" href="#/curriculum/targets">See each target’s sub-elements, codes and reasons →</a></p></div></div></section>';
    h += '<section class="section"><div class="wrap"><h2>Go deeper</h2><div class="grid-3">' + [
      ["#/progressions", "The progressions", "Every literacy and numeracy sub-element, its levels, whether it is constrained, the AC v9 codes by year, and the official ACARA page."],
      ["#/curriculum/targets", "Progressions to targets", "For each of the 24 targets: the sub-elements it draws on, the codes for its target year, and why it is the focus."],
      ["#/curriculum/english", "AC v9 English", "How English content descriptions carry the explicit teaching of literacy, year by year."],
      ["#/curriculum/mathematics", "AC v9 Mathematics", "How Mathematics content descriptions carry the explicit teaching of numeracy, year by year."],
      ["#/curriculum/learning-areas", "Other learning areas", "What AC v9 says literacy and numeracy look like in Science, Humanities, Health and PE, Technologies, The Arts and Languages."],
      ["#/curriculum/senior", "Senior syllabuses and the QCE", "The QCE literacy and numeracy requirement, and how the Extending targets connect to the senior English and Mathematics syllabuses."]
    ].map(function (x) { return '<a class="card door" href="' + x[0] + '"><h3>' + esc(x[1]) + " →</h3><p>" + esc(x[2]) + "</p></a>"; }).join("") + "</div></div></section>";
    h += '<section class="section"><div class="wrap"><div class="card"><h2>Official sources</h2><ul class="ext-list">' +
      "<li>" + ext(B.links.gcLiteracy, "AC v9 Literacy general capability") + " and " + ext(B.links.gcNumeracy, "Numeracy general capability") + " (ACARA)</li>" +
      "<li>" + ext(B.links.understandLiteracy, "Understand this general capability: Literacy") + " and " + ext(B.links.understandNumeracy, "Numeracy") + " (ACARA)</li>" +
      "<li>" + ext(B.links.nlnlpV3, "National Literacy and Numeracy Learning Progressions, Version 3") + " (ACARA, archived Version 8.4 site)</li>" +
      "<li>" + ext(B.links.qcaaAciq, "Australian Curriculum in Queensland, Version 9.0") + " (QCAA)</li>" +
      "<li>" + ext(B.links.qcaaSyllabuses, "Senior syllabuses") + " and " + ext(B.links.qceEligibility, "QCE eligibility, including the literacy and numeracy requirement") + " (QCAA)</li></ul></div></div></section>";
    page("curriculum", "Curriculum links", h);
  }

  function renderDerivation(q) {
    var a = q.get("area") === "numeracy" ? "numeracy" : "literacy", A = C[a];
    var h = hero("Curriculum links", "From the progressions to the targets", "For each target: the progression sub-elements it draws on, the AC v9 " + A.lead + " codes for its target year (from the alignment workbook), and why it is that stage’s focus.", []);
    h += '<section class="section"><div class="wrap"><div class="tabs">' + ["literacy", "numeracy"].map(function (k) { return '<a class="tab" aria-selected="' + (k === a) + '" href="#/curriculum/targets?area=' + k + '">' + C[k].name + "</a>"; }).join("") + "</div>";
    C.stages.forEach(function (s) {
      h += '<h2 class="stage-h stage-text-' + s.id + '" id="' + s.id + '">' + esc(s.name) + " · " + esc(s.long) + ' <span class="muted small">checked at the end of Year ' + esc(s.targetYear) + "</span></h2><div class=\"deriv-grid\">";
      A.domains.forEach(function (d) {
        var det = A.details[s.id + "." + d.id] || {}, key = a + "." + s.id + "." + d.id;
        h += '<div class="card deriv stage-border-' + s.id + '" data-audit="' + esc("Progressions to targets › " + A.name + " › " + s.name + " › " + d.name) + '"><div class="deriv-dom">' + esc(d.name) + '</div><p class="deriv-target"><a href="' + targetHref(a, s.id, d.id) + '">' + md(A.targets[s.id][d.id]) + "</a></p>" +
          '<table class="deriv-tbl"><thead><tr><th>Sub-element</th><th>Levels</th><th>Year ' + esc(s.targetYear) + " codes</th></tr></thead><tbody>" +
          (det.subElements || []).map(function (sub) {
            var r = wbRow(a, sub), code = r ? r.years[s.targetYear] : "";
            return "<tr><td>" + ext(gcLink(a, sub), sub) + (r && r.constrained ? ' <span class="pill">constrained</span>' : "") + "</td><td>" + esc(r ? r.levels : "") + '</td><td class="codes' + (isNone(code) ? " none" : "") + '"><a href="#/progressions?set=' + a + "&sub=" + encodeURIComponent(sub) + "&year=" + s.targetYear + '">' + esc(code || "—") + "</a></td></tr>";
          }).join("") + "</tbody></table>" +
          '<p class="deriv-why"><b>Why this is the focus</b> ' + md(B.why[key] || "") + "</p></div>";
      });
      h += "</div>";
    });
    h += '<p class="grid-hint">Sub-element names link to the official ACARA page. Codes link to the full row in the progressions table. Year 10 is where the Australian Curriculum ends; Extending continues in the <a href="#/curriculum/senior">senior syllabuses</a>.</p></div></section>';
    page("curriculum", "Progressions to targets", h);
  }

  function renderBridge(which, q) {
    var X = B[which], a = which === "english" ? "literacy" : "numeracy", A = C[a], G = W.grids[a];
    var y = YEARS.indexOf(q.get("year")) >= 0 ? q.get("year") : "7";
    var st = C.stages.filter(function (s) { return STAGE_YEARS[s.id].indexOf(y) >= 0; })[0];
    var name = which === "english" ? "English" : "Mathematics";
    var h = hero("Curriculum links · Years P–10", "AC v9 " + name + " → " + A.name.toLowerCase(), X.intro, [["#/role/" + which, "The " + name + " teacher’s role"], ["#/curriculum/senior", "Years 11–12"]]);
    h += '<section class="section"><div class="wrap"><div class="grid-2"><div class="card"><h2>What ' + name + ' owns</h2><ul>' + X.owns.map(function (o) { return "<li>" + md(o) + "</li>"; }).join("") + "</ul></div>" +
      '<div class="card"><h2>Official links</h2><ul class="ext-list"><li>' + ext(acYearLink(X.acArea, y), "AC v9 " + name + ", " + yearLabel(y)) + "</li><li>" + ext(a === "literacy" ? B.links.gcLiteracy : B.links.gcNumeracy, "AC v9 " + A.name + " general capability") + "</li><li>" + ext(a === "literacy" ? B.links.understandLiteracy : B.links.understandNumeracy, "How " + A.name.toLowerCase() + " is developed in each learning area") + "</li><li>" + ext(B.links.qcaaAciq, "QCAA: Australian Curriculum in Queensland") + "</li></ul>" +
      '<p class="small muted" style="margin:0">On the ACARA site, turn on <em>General capabilities</em> to see the ' + A.name + " tags on each content description.</p></div></div></div></section>";
    h += '<section class="section" id="by-year"><div class="wrap"><h2>' + esc(yearLabel(y)) + ": where each " + A.name.toLowerCase() + " sub-element is taught in " + name + "</h2>" +
      '<div class="tabs year-tabs">' + YEARS.map(function (x) { return '<a class="tab" aria-selected="' + (x === y) + '" href="#/curriculum/' + which + "?year=" + x + '#by-year">' + yearLabel(x) + "</a>"; }).join("") + "</div>" +
      (st ? '<p class="section-intro"><span class="pill stage-' + st.id + '">' + esc(st.name) + "</span> " + (st.targetYear === y ? "This is the year the " + st.name + " targets are checked." : st.name + " targets are checked at the end of Year " + esc(st.targetYear) + ".") + " Codes come from the alignment workbook; open the ACARA year page to read each one.</p>" : "");
    h += '<div class="tbl-wrap"><table class="tbl"><thead><tr><th>Element</th><th>Sub-element</th><th>AC v9 ' + name + " codes</th><th>Our target</th></tr></thead><tbody>";
    G.rows.forEach(function (r) {
      var code = r.years[y];
      var dom = A.domains.filter(function (d) { return st && ((A.details[st.id + "." + d.id] || {}).subElements || []).indexOf(r.sub) >= 0; });
      h += "<tr><td class=\"small muted\">" + esc(r.element) + "</td><td>" + ext(gcLink(a, r.sub), r.sub) + (r.constrained ? ' <span class="pill">constrained</span>' : "") + '</td><td class="codes' + (isNone(code) ? " none" : "") + '">' + esc(code || "") + "</td><td>" +
        dom.map(function (d) { return '<a href="' + targetHref(a, st.id, d.id) + '">' + esc(st.name + " " + d.name) + "</a>"; }).join("<br>") + "</td></tr>";
    });
    h += '</tbody></table></div><p class="grid-hint">A dash range (AC9E4LA03-09) means every code in that range. “Untagged” or “concluded” means the workbook found no code for that year. See the <a href="#/progressions?set=' + a + '">full progressions table</a> for notes on low-confidence cells.</p></div></section>';
    page("curriculum", "AC v9 " + name, h);
  }

  function renderSenior() {
    var S = B.senior, T = ["literacy", "numeracy"];
    var h = hero("Curriculum links · Years 11–12", "Senior syllabuses and the QCE", "In Years 11–12 the Extending targets continue through the QCAA senior syllabuses. Senior English and Mathematics are also how students meet the **QCE literacy and numeracy requirement**.", [["#qce", "The QCE requirement"], ["#map", "Targets to objectives"], ["#subjects", "The syllabuses"]]);
    h += '<section class="section" id="qce"><div class="wrap"><div class="card qce-card"><h2>The QCE literacy and numeracy requirement</h2><p>' + md(S.qce.standard) + "</p><p>" + md(S.qce.how) + "</p><p>" + md(S.qce.other) + " " + ext(B.links.qcaaShortLiteracy, "Literacy Short Course") + " · " + ext(B.links.qcaaShortNumeracy, "Numeracy Short Course") + '</p><p class="callout info">' + md(S.qce.meaning) + '</p><p class="small" style="margin:0">Source: ' + ext(B.links.qceEligibility, "QCE and QCIA handbook, 2.1 Eligibility for a QCE") + " (QCAA).</p></div></div></section>";
    h += '<section class="section" id="map"><div class="wrap"><h2>Extending targets → syllabus objectives</h2><p class="section-intro">Which numbered syllabus objectives each Extending target supports, in the senior subjects TGS offers. Hover or tap a number to read the objective.</p>';
    T.forEach(function (a) {
      var A = C[a], subs = S.subjects.filter(function (x) { return x.area === a; });
      h += '<h3 class="grid-title">' + esc(A.name) + '</h3><div class="tbl-wrap"><table class="tbl senior-map"><thead><tr><th>Extending target</th>' + subs.map(function (x) { return "<th>" + esc(x.name) + '<span class="small muted">' + esc(x.type) + "</span></th>"; }).join("") + "</tr></thead><tbody>";
      A.domains.forEach(function (d) {
        h += '<tr><td><a href="' + targetHref(a, "extending", d.id) + '"><strong>' + esc(d.name) + "</strong></a><br>" + md(A.targets.extending[d.id]) + "</td>" + subs.map(function (x) {
          return "<td>" + (x.targets[d.id] || []).map(function (n) { return '<span class="obj-n" tabindex="0" title="' + esc(n + ". " + x.objectives[n - 1]) + '">' + n + "</span>"; }).join(" ") + "</td>";
        }).join("") + "</tr>";
      });
      h += "</tbody></table></div>";
    });
    h += '<p class="callout info">' + md(S.crossover) + "</p></div></section>";
    h += '<section class="section" id="subjects"><div class="wrap"><h2>The syllabuses TGS offers</h2><div class="grid-2">' + S.subjects.map(function (x) {
      return '<div class="card syllabus" id="syl-' + x.id + '"><div class="syl-head"><h3>' + esc(x.name) + '</h3><span class="pill">' + esc(x.type) + '</span></div><p class="small muted">' + esc(x.version) + " · counts towards the QCE " + (x.area === "literacy" ? "literacy" : "numeracy") + " requirement</p>" +
        '<p class="small">' + ext(x.page, "Syllabus page") + " · " + ext(x.pdf, "Syllabus PDF") + "</p>" +
        "<details><summary>Syllabus objectives (" + x.objectives.length + ")</summary><ol class=\"objectives\">" + x.objectives.map(function (o) { return "<li>" + esc(o) + "</li>"; }).join("") + "</ol></details>" +
        "<details><summary>Units and assessment</summary><p class=\"small\"><strong>Units:</strong> " + x.units.map(function (u, i) { return "Unit " + (i + 1) + ": " + esc(u); }).join(" · ") + "</p><ul class=\"small\">" + x.assessment.map(function (t) { return "<li>" + esc(t) + "</li>"; }).join("") + "</ul></details></div>";
    }).join("") + '</div><p class="small muted">Objectives and units are quoted from the QCAA 2025 syllabuses, © State of Queensland (QCAA) 2026, used under CC BY 4.0. General Mathematics is not offered at TGS.</p></div></section>';
    h += '<section class="section"><div class="wrap"><div class="card"><h2>Other senior subjects</h2><p style="margin:0">Every senior syllabus states that literacy and numeracy are developed through its learning. Senior teachers of other subjects <strong>apply</strong> the Extending targets: the analytical writing, critical reading, sustained argument and statistical reasoning their assessment depends on. See <a href="#/roles">Your role</a>.</p></div></div></section>';
    page("curriculum", "Senior syllabuses and the QCE", h);
  }

  function renderLearningAreas() {
    var h = hero("Curriculum links", "Literacy and numeracy in each learning area", "What AC v9 says literacy and numeracy look like in each learning area, in summary. Each subject’s own achievement standard is where its strategies come from.", []);
    h += '<section class="section"><div class="wrap"><div class="tbl-wrap"><table class="tbl"><thead><tr><th>Learning area</th><th>Literacy</th><th>Numeracy</th></tr></thead><tbody>' +
      B.learningAreas.map(function (l) { return "<tr><td><strong>" + esc(l.name) + "</strong></td><td>" + md(l.lit) + "</td><td>" + md(l.num) + "</td></tr>"; }).join("") +
      '</tbody></table></div><p class="small">Summarised from ACARA: ' + ext(B.links.understandLiteracy, "Understand this general capability: Literacy") + " and " + ext(B.links.understandNumeracy, "Numeracy") + '. For each subject’s strategies, go to <a href="#/roles">Your role</a>.</p></div></section>';
    page("curriculum", "Other learning areas", h);
  }

  /* ---------- support ---------- */
  function supportLevels() {
    return '<div class="grid-3 support-levels">' + B.support.levels.map(function (l, i) {
      return '<div class="card level level-' + l.id + '"><span class="level-n">' + (i + 1) + "</span><h3>" + esc(l.name) + '</h3><p class="small muted">' + esc(l.who) + "</p><p>" + md(l.d) + "</p></div>";
    }).join("") + "</div>";
  }
  function renderSupport(sub) {
    var I = C.implementation, h;
    if (!sub) {
      h = hero("Support", "Levels of support", "Most students reach the targets through good classroom teaching. Some need more. The Framework describes three levels of support, so every teacher knows what is expected in class and when to ask for help.", [["#/support/referral", "Referral points"], ["#/role/learning-support", "Learning Enhancement role"]]);
      h += '<section class="section"><div class="wrap">' + explain("How the levels work together", [
        "**Every student receives universal support**: the explicit teaching of the stage targets and the shared routines, in every class. Targeted and intensive support are added to it, never instead of it.",
        "Students who are not yet secure at a **[referral point](#/support/referral)** get **targeted support**: extra small-group teaching of the specific skill, for a set time, with progress checked against the target.",
        "Students who do not respond to targeted support move to **intensive support**: more frequent, individual and specialised teaching.",
        "Support is not a permanent label. As a student’s skill becomes secure, they return to universal support only."
      ]) + "</div></section>";
      h += '<section class="section" id="levels"><div class="wrap"><h2>The three levels</h2>' + supportLevels() + '<p class="small muted">' + md(B.support.vocabNote) + "</p></div></section>";
      h += '<section class="section"><div class="wrap"><div class="grid-2">' +
        '<div class="card"><h2>What the class teacher does</h2><ul>' +
          '<li>Teaches the stage targets explicitly and uses the <a href="#/toolkit/routines">shared routines</a> every day.</li>' +
          "<li>Makes everyday adjustments in class: more modelling, more practice, more time.</li>" +
          "<li>Notices students who are not yet secure, especially at a referral point, and refers them to the Learning Enhancement team.</li>" +
          "<li>Keeps teaching the student in class while they receive targeted or intensive support.</li></ul></div>" +
        '<div class="card" id="process"><h2>Process</h2><p>' + md(B.support.process) + '</p><p style="margin:0">Progress is tracked with the <a href="#/framework/measuring">data tracking map</a>.</p></div>' +
        "</div></div></section>";
      return page("support", "Levels of support", h);
    }
    if (sub === "referral") {
      h = hero("Support", "Referral points", "Fixed points in a student’s schooling where we check a skill that every later skill depends on. Students not yet secure at a referral point are referred for **targeted support**.", [["#/support", "Levels of support"]]);
      h += '<section class="section"><div class="wrap">' + explain("Why these points", [
        "Some skills are **constrained**: they are learned early and then mastered completely, like decoding words or counting. Every later skill depends on them. A student who has not mastered one falls further behind every year, because the reading and maths that follow assume it.",
        "Each referral point sits where the progressions show a constrained skill should be secure. If it is not, waiting does not fix it: the student needs explicit teaching of that skill now.",
        "**How to read the cards below:** each shows when the check happens and what a student is not yet doing. Click a card to open the target guide it belongs to.",
        "**If a student in your class is below a referral point**, talk to the Learning Enhancement team. Points marked **Proposed** are still to be confirmed with the Mathematics Head of Department and the Learning Enhancement team."
      ]) + "</div></section>";
      h += '<section class="section" id="referral"><div class="wrap">' +
        ["literacy", "numeracy"].map(function (a) {
          var pts = I.tier2.filter(function (t) { return t.area === a; });
          var proposed = pts.some(function (t) { return t.proposed; });
          return "<h2 style=\"margin-top:18px\">" + esc(C[a].name) + " referral points" + (proposed ? ' <span class="pill warn">Proposed</span>' : "") + "</h2>" +
            (proposed ? '<p class="small muted">Each sits where the progressions show a constrained numeracy skill concluding. Thresholds to be agreed with the Mathematics Head of Department and the Learning Enhancement team.</p>' : "") +
            '<div class="tier-list">' + pts.map(function (t) { return '<a class="card tier' + (t.proposed ? " proposed" : "") + '" href="' + t.link + '"><b>' + esc(t.when) + "</b><span>" + md(t.what) + "</span></a>"; }).join("") + "</div>";
        }).join("") + "</div></section>";
      return page("support", "Referral points", h);
    }
    if (sub === "eald") {
      h = hero("Support", "EAL/D students", "Students learning English as an additional language or dialect (EAL/D) are still learning the language that literacy is taught in. That is different from having difficulty with literacy, and it needs a different response.", []);
      h += '<section class="section"><div class="wrap">' + explain("What EAL/D means for the Framework", [
        "An EAL/D student speaks another language or dialect at home, such as a boarder from overseas or a student who speaks Aboriginal English or a Torres Strait Creole. They may be a capable reader and writer in their first language.",
        "The Framework’s targets still apply to them. What changes is how much English language support they need to reach them.",
        "A student who is new to English may be below a [referral point](#/support/referral) because of their English, not a literacy difficulty. Check their EAL/D phase before referring them for targeted support."
      ]) + "</div></section>";
      h += '<section class="section" id="eald"><div class="wrap"><div class="grid-2">' +
        '<div class="card"><h2>EAL/D phases are not our stages</h2><p style="margin:0">' + md(B.support.eald) + "</p></div>" +
        '<div class="card"><h2>What helps in class</h2><p>Many of the shared routines are exactly what EAL/D students need:</p><ul>' +
          '<li><a href="#/routine/topic-words">Words of the unit</a>: key vocabulary taught explicitly, with the same terms in every room.</li>' +
          '<li><a href="#/routine/oral-rehearsal">Say it before you write it</a>: rehearsing a sentence aloud before writing it.</li>' +
          '<li><a href="#/routine/discussion-stems">Whole-school discussion stems</a>: sentence starters that model how to join a discussion.</li>' +
          "<li>Visuals, models and worked examples before independent work.</li></ul></div>" +
        "</div></div></section>";
      return page("support", "EAL/D students", h);
    }
    renderNotFound();
  }

  /* ---------- glossary ---------- */
  function renderGlossary() {
    var h = hero("Glossary", "Glossary", "Each term on this site has one meaning. Where education uses the same word for different things, the difference is explained here.", []);
    h += '<section class="section"><div class="wrap"><dl class="glossary">' + B.glossary.slice().sort(function (x, y) { return x.t.localeCompare(y.t); }).map(function (g) {
      return '<div class="gl-item" id="' + g.t.toLowerCase().replace(/[^a-z0-9]+/g, "-") + '"><dt>' + esc(g.t) + "</dt><dd>" + md(g.d) + (g.see ? ' <a href="' + g.see + '">More →</a>' : "") + "</dd></div>";
    }).join("") + "</dl></div></section>";
    page("admin", "Glossary", h);
  }

  /* ---------- admin ---------- */
  function sitemapList() {
    var nav = function (key) { return (subnavItems(key) || []).filter(function (i) { return i.h; }).map(function (i) { return [i.h, i.t]; }); };
    var groups = [
      ["Home", [["#/", "Home"]]],
      ["The Framework", nav("framework")],
      ["Your role", nav("roles")],
      ["Curriculum links", nav("curriculum")],
      ["Toolkit", nav("toolkit")],
      ["Target guides (24)", staffList().map(function (x) { return [targetHref(x.A.id, x.s.id, x.d.id), x.A.name + " · " + x.s.name + " · " + x.d.name]; })],
      ["Shared routines (" + Object.keys(C.routines).length + ")", Object.keys(C.routines).map(function (id) { return ["#/routine/" + id, C.routines[id].t]; })],
      ["Teaching moves", C.moves.map(function (m) { return ["#/move/" + m.id, m.name]; })],
      ["Support", nav("support")],
      ["Admin", nav("admin")]
    ];
    return groups;
  }
  function renderAdmin(sub) {
    var I = C.implementation, h;
    var K = "Admin";
    if (!sub) {
      h = hero(K, "Site map", "For the Framework team: the site map, the development roadmap from the planning documents, decisions, open questions and review notes. This area is not private: the site is public, so nothing confidential belongs here.", []);
      var groups = sitemapList(), total = groups.reduce(function (n, g) { return n + g[1].length; }, 0);
      h += '<section class="section" id="sitemap"><div class="wrap"><p class="section-intro">Every page on the site (' + total + " pages), generated from the site’s own navigation so it is always complete.</p><div class=\"sitemap-cols\">" +
        groups.map(function (g) { return '<div class="sm-group"><h3>' + esc(g[0]) + "</h3><ul>" + g[1].map(function (l) { return '<li><a href="' + l[0] + '">' + esc(l[1]) + "</a></li>"; }).join("") + "</ul></div>"; }).join("") + "</div></div></section>";
      return page("admin", "Site map", h);
    }
    if (sub === "roadmap") {
      var counts = {};
      B.roadmap.forEach(function (p) { p.items.forEach(function (i) { counts[i.status] = (counts[i.status] || 0) + 1; }); });
      h = hero(K, "Development roadmap", "The Next Steps and Items to address from the Framework planning documents, with status and owner.", []);
      h += '<section class="section" id="roadmap"><div class="wrap"><p class="section-intro">' +
        Object.keys(counts).map(function (k) { return '<span class="pill ' + statusClass(k) + '">' + esc(k) + " " + counts[k] + "</span>"; }).join(" ") + "</p>" +
        B.roadmap.map(function (p) {
          return '<div class="card roadmap-phase"><h3>' + esc(p.phase) + '</h3><ul class="next-list">' + p.items.map(function (n) {
            return '<li><span class="pill ' + statusClass(n.status) + '">' + esc(n.status) + "</span><div><strong>" + esc(n.t) + '</strong><div class="small muted">' + md(n.d) + ' <span class="owner">Owner: ' + esc(n.owner) + "</span></div></div></li>";
          }).join("") + "</ul></div>";
        }).join("") + '<p class="small muted">Edit the roadmap in <code>data/bridge.js</code> under <code>roadmap</code>.</p></div></section>';
      return page("admin", "Development roadmap", h);
    }
    if (sub === "decisions") {
      h = hero(K, "Decisions", "A record of the choices made while building the Framework and this site, and when, so anyone joining the work can see why things are the way they are.", []);
      h += '<section class="section"><div class="wrap">' + explain("Using this record", [
        "Decisions are listed oldest first. Each one is settled unless it is reopened by the Framework team.",
        "Questions that are still open are on [Questions for review](#/admin/questions). When one is answered, it moves here."
      ]) + "</div></section>";
      h += '<section class="section" id="decisions"><div class="wrap"><h2>Decisions made</h2><div class="tbl-wrap"><table class="tbl"><tbody>' + B.decisions.map(function (d) { return '<tr><td style="white-space:nowrap">' + esc(d.date) + "</td><td>" + md(d.d) + "</td></tr>"; }).join("") + "</tbody></table></div></div></section>";
      return page("admin", "Decisions", h);
    }
    if (sub === "questions") {
      h = hero(K, "Questions for review", "Questions the Framework cannot answer on its own. Each needs a decision from a Head of Department, the Learning Enhancement team or school leadership before the Framework is final.", []);
      h += '<section class="section"><div class="wrap">' + explain("How to respond", [
        "If a question is about your area, bring your answer to the Framework lead, or record it in **Audit mode** (at the bottom of any page) so it is saved with the [review notes](#/admin/review).",
        "Once a question is answered, it moves to [Decisions](#/admin/decisions) and the site is updated."
      ]) + "</div></section>";
      h += '<section class="section" id="questions"><div class="wrap"><h2>Open questions</h2><div class="card"><ol>' + I.questions.map(function (x) { return "<li>" + md(x) + "</li>"; }).join("") + "</ol></div></div></section>";
      return page("admin", "Questions for review", h);
    }
    if (sub === "review") {
      h = hero(K, "Review notes", "Comments from reviewers on the wording of the site, collected in one place so they can be worked through.", []);
      h += '<section class="section"><div class="wrap">' + explain("How review notes work", [
        "**Audit mode** is a button at the bottom of every page. Turn it on, use **Flag an item** on any part of a page, and write what is wrong, unclear or missing.",
        "When you have finished, use **Save notes to GitHub**. Saved notes are stored in the site’s GitHub repository, in the <code>audit</code> folder, and listed below.",
        "Each note is then checked and the site updated. Anything that needs a decision goes to [Questions for review](#/admin/questions)."
      ]) + "</div></section>";
      h += '<section class="section" id="review"><div class="wrap"><h2>Saved notes</h2><div class="card"><div id="audit-files" class="small muted">Loading saved notes…</div></div></div></section>';
      page("admin", "Review notes", h);
      return loadAuditFiles();
    }
    if (sub === "sources") {
      h = hero(K, "Sources and data", "Where the words and curriculum codes on this site come from, and where to change them.", []);
      h += '<section class="section"><div class="wrap">' + explain("Why this matters", [
        "Nothing on this site is invented. Every target comes from the Framework documents, and every curriculum code comes from the alignment workbook, which links to the official Australian Curriculum.",
        "The words are kept in a few data files, separate from the code that builds the pages. To change a target, a routine or a role description, edit the file listed below. The site updates when the change is saved to GitHub."
      ]) + "</div></section>";
      h += '<section class="section" id="sources"><div class="wrap"><h2>The sources</h2><div class="card"><ul>' +
        "<li><strong>Framework documents:</strong> " + C.overview.documents.map(function (d) { return esc(d.name); }).join(", ") + ".</li>" +
        "<li><strong>Curriculum codes:</strong> generated from the progressions alignment workbook on " + esc(W.generated) + " (<code>data/workbook.js</code>).</li>" +
        "<li><strong>Words on the site:</strong> <code>data/content.js</code> (targets, methods, strategies, routines) and <code>data/bridge.js</code> (curriculum links, roles, support, glossary, roadmap).</li>" +
        "<li><strong>Official sources:</strong> " + ext(B.links.gcLiteracy, "ACARA AC v9") + ", " + ext(B.links.qcaaSyllabuses, "QCAA senior syllabuses") + ", " + ext(B.links.qceEligibility, "QCE eligibility") + ". Checked December 2026.</li></ul></div></div></section>";
      return page("admin", "Sources and data", h);
    }
    renderNotFound();
  }
  function statusClass(s) { return s === "Done" || s === "Drafted" ? "ok" : s === "Next" ? "next" : ""; }
  function loadAuditFiles() {
    var box = document.getElementById("audit-files");
    if (!box || !window.fetch) return;
    fetch("https://api.github.com/repos/ThomasSchmierer/Literacy_Numeracy/contents/audit?ref=main", { headers: { Accept: "application/vnd.github+json" } })
      .then(function (r) { return r.status === 404 ? [] : r.json(); })
      .then(function (list) {
        var files = (Array.isArray(list) ? list : []).filter(function (f) { return /\.md$/.test(f.name); });
        box.innerHTML = files.length ? "<ul>" + files.map(function (f) { return "<li>" + ext(f.html_url, f.name.replace(/\.md$/, "")) + "</li>"; }).join("") + "</ul>" : "No notes have been saved to GitHub yet.";
      }, function () { box.textContent = "Couldn’t reach GitHub to list saved notes."; });
  }

  /* ---------- target page ---------- */
  function subjectPanel(A, subj, sId, dId) {
    var c = A.subjectCells[subj.id][sId][dId];
    return '<span class="label">Link to the ' + esc(subj.name) + " achievement standard</span>" +
      '<p class="lnk' + (c.gap ? " gap" : "") + '">' + md(c.l) + (c.gap ? " <span class=\"pill\">opportunity, not a requirement</span>" : "") + "</p>" +
      '<span class="label">Strategy for ' + esc(subj.name) + " teachers</span>" +
      '<p class="strat">' + md(c.s) + "</p>" +
      (subj.note ? '<p class="small muted" style="margin:0">' + md(subj.note) + "</p>" : "") +
      '<p class="small" style="margin:8px 0 0"><a class="btn btn-outline" href="#/role/' + subj.id + "#" + A.id + '">All of ' + esc(subj.name) + "’s " + esc(A.name.toLowerCase()) + ' strategies →</a> <a href="#/progressions?set=subjects&subject=' + subj.id + "&kind=" + A.id + '">' + esc(subj.name) + "’s year-by-year evidence →</a></p>";
  }

  function miniNav(A, sId, dId) {
    var h = '<div class="mini-nav"><table><thead><tr><th></th>';
    A.domains.forEach(function (d) { h += '<th title="' + esc(d.name) + '">' + esc(TINY[d.id]) + "</th>"; });
    h += "</tr></thead><tbody>";
    C.stages.forEach(function (s) {
      h += '<tr><td class="row-h stage-' + s.id + '">' + esc(s.name.slice(0, 4)) + "</td>";
      A.domains.forEach(function (d) {
        var cur = s.id === sId && d.id === dId;
        h += '<td><a class="' + (cur ? "current" : "") + '" style="' + (cur ? "background:" + s.colour : "") + '" href="' + targetHref(A.id, s.id, d.id) + '" title="' + esc(s.name + " · " + d.name) + '" aria-label="' + esc(s.name + ", " + d.name) + '"' + (cur ? ' aria-current="page"' : "") + "></a></td>";
      });
      h += "</tr>";
    });
    h += "</tbody></table>";
    var idx = C.stages.map(function (s) { return s.id; }).indexOf(sId);
    var prev = C.stages[idx - 1], next = C.stages[idx + 1];
    h += '<div class="step-nav"><span>' + (prev ? '<a href="' + targetHref(A.id, prev.id, dId) + '">← ' + esc(prev.name) + "</a>" : "") + "</span><span>" +
      (next ? '<a href="' + targetHref(A.id, next.id, dId) + '">' + esc(next.name) + " →</a>" : "") + "</span></div></div>";
    return h;
  }

  function renderTarget(areaId, sId, dId, q) {
    var A = C[areaId], s = stage(sId), d = A && domain(A, dId);
    if (!s || !d) return renderNotFound();
    var det = A.details[sId + "." + dId] || {};
    var tab = q.get("tab");
    var subj = subject(tab) || C.subjects[0];

    var h = crumbs([["#/toolkit", "Toolkit"], ["#/toolkit/guides?area=" + areaId, "Target guides"], ["#/" + areaId + "#grid", A.name + " · " + s.name + " (" + s.years + ")"], ["", d.name]]);

    h += '<section class="target-hero stage-' + sId + '" style="margin-top:12px"><div class="wrap">' +
      '<div class="kicker">' + esc(A.name) + " · " + esc(d.name) + " · " + esc(s.name) + " stage</div>" +
      '<p class="by" style="margin:8px 0 0">By the end of Year ' + esc(s.targetYear) + ", a student can…</p>" +
      "<h1>" + md(A.targets[sId][dId]) + "</h1>" +
      '<div class="focus"><b>Stage focus (Framework Table ' + (areaId === "literacy" ? "3" : "6") + ")</b>" + md(A.focus[sId][dId]) + "</div>" +
      '<nav class="jump" aria-label="On this page"><span>Put it into practice:</span>' +
        '<button type="button" data-jump="practice">Shared routines</button>' +
        '<button type="button" data-jump="ideas">Classroom ideas</button>' +
        '<button type="button" data-jump="method">How ' + esc(A.lead) + " teaches it</button>" +
        '<button type="button" data-jump="subjects">In your subject</button>' +
        '<button type="button" data-jump="target-posters">Posters</button>' +
      "</nav>" +
      "</div></section>";

    h += '<div class="wrap"><div class="target-layout"><div class="target-main">';

    if (det.lookFors) {
      h += '<div class="card"><h2>What it looks like</h2><p class="small muted">A student who has met this target can be seen to:</p><ul class="lookfors">' +
        det.lookFors.map(function (l) { return "<li>" + md(l) + "</li>"; }).join("") + "</ul></div>";
    }

    if (det.routines && det.routines.length) {
      h += '<div class="card" id="practice"><h2>Put it into practice</h2>' +
        '<p class="small muted">Start with these shared routines. Each one is used the same way in every classroom, with step-by-step guidance on its own page.</p><div class="routine-minis">' +
        det.routines.map(function (r) {
          var R = C.routines[r];
          if (!R) return "";
          return '<a class="routine-mini ' + R.area + '" href="#/routine/' + r + '"><span class="rm-head"><strong>' + esc(R.t) + "</strong>" + moveBadges(C.routineMoves[r]) + "</span><span>" + md(R.what) + '</span><span class="who">' + esc(R.who) + (R.status ? " · " + esc(R.status) : "") + "</span><span class=\"go2\">How it works →</span></a>";
        }).join("") + "</div></div>";
    }

    if (det.ideas) {
      h += '<div class="card" id="ideas"><h2>Classroom ideas</h2>' + moveLegend() + '<div class="ideas">' +
        det.ideas.map(function (i) { return '<div class="idea" style="border-left-color:' + s.colour + '"><div class="idea-head"><h4>' + md(i.t) + "</h4>" + moveBadges(ideaMoves(i.t), true) + "</div><p>" + md(i.d) + "</p></div>"; }).join("") +
        "</div>";
      if (det.example) {
        h += '<div class="example" style="margin-top:14px"><h4>Example · ' + md(det.example.t) + "</h4>" +
          det.example.lines.map(function (l) { return '<div class="line">' + md(l) + "</div>"; }).join("") + "</div>";
      }
      h += "</div>";
    }

    h += '<div class="card" id="method"><h2>How ' + esc(A.lead) + " teaches it</h2>" +
      '<p class="small muted">' + md(A.leadWho) + "</p><p>" + md(A.method[sId][dId]) + "</p></div>";

    h += '<div class="card subject-panel" id="subjects"><h2>In your subject</h2>' +
      (areaId === "numeracy" ? '<p class="small muted">Identify the maths, check the prerequisite before the unit, and model applying it. Don’t re-teach Mathematics.</p>' : "") +
      '<div class="tabs" role="tablist">';
    C.subjects.forEach(function (x) {
      h += '<button class="tab" role="tab" data-subj="' + x.id + '" aria-selected="' + (x.id === subj.id) + '">' + esc(x.name) + "</button>";
    });
    h += '</div><div id="subject-body" role="tabpanel">' + subjectPanel(A, subj, sId, dId) + "</div></div>";

    var key = areaId + "." + sId + "." + dId;
    var linked = subjectPosters(function (p) { return p.target === key; }).concat((det.routines || []).map(posterById).filter(Boolean));
    h += '<div class="card" id="target-posters"><h2>Posters for this target</h2>' +
      '<p class="small muted">The <strong>staff guide</strong> puts this target on one page. The <strong>classroom posters</strong> show its shared practices in student language for the wall. Click any poster to open, print or download it.</p>' +
      '<div class="poster-row">' + tile(staffHref(areaId, sId, dId), staffPoster(A, s, d), "Staff guide", "This target on one page") +
      linked.map(function (p) { return p.subject ? subjectTile(p) : tile(classroomHref(p), classroomPoster(p), p.title, "Classroom poster"); }).join("") +
      "</div></div>";

    h += "</div>";

    // side column
    h += '<aside class="target-side"><div class="card"><h3>Move around</h3>' + miniNav(A, sId, dId) + "</div>";
    h += '<div class="card"><h3>How we track it</h3><p class="small" style="margin:0">' + md(A.measure[sId]) + "</p>" +
      (det.tier ? '<p class="callout" style="margin:12px 0 0"><strong>Referral point.</strong> ' + md(det.tier) + ' <a href="#/support">Levels of support →</a></p>' : "") +
      (det.note ? '<p class="callout info" style="margin:12px 0 0">' + md(det.note) + "</p>" : "") + "</div>";

    if (det.subElements) {
      var y = s.targetYear;
      h += '<div class="card"><h3>Curriculum anchors</h3><p class="small muted">ACARA sub-elements behind this target, with the AC:' + (areaId === "literacy" ? "English" : "Mathematics") + " codes the alignment workbook lists for " + yearLabel(y) + ".</p><ul class=\"anchor-list\">";
      det.subElements.forEach(function (sub) {
        var r = wbRow(areaId, sub);
        var code = r ? r.years[y] : "";
        h += "<li><a href=\"#/progressions?set=" + areaId + "&sub=" + encodeURIComponent(sub) + "&year=" + y + "\"><strong>" + esc(sub) + "</strong></a>" +
          (r && r.constrained ? ' <span class="pill">constrained</span>' : "") + " " + ext(gcLink(areaId, sub), "ACARA") +
          '<span class="codes' + (isNone(code) ? " none" : "") + '">' + esc(code || "not in workbook") + "</span></li>";
      });
      h += "</ul>" + (B.why[areaId + "." + sId + "." + dId] ? '<p class="small" style="margin:10px 0 0"><strong>Why this is the focus.</strong> ' + md(B.why[areaId + "." + sId + "." + dId]) + "</p>" : "") +
        '<p class="small" style="margin:8px 0 0"><a href="#/curriculum/targets?area=' + areaId + "#" + sId + '">How all the targets were chosen →</a></p>' +
        (sId === "extending" ? '<p class="small muted" style="margin:8px 0 0">Year 10 is where the Australian Curriculum ends. In Years 11–12 this target continues through the <a href="#/curriculum/senior">senior English and Mathematics syllabuses</a>.</p>' : "") + "</div>";
    }
    h += "</aside></div></div>";

    page("toolkit", s.name + " " + d.name, h);

    var buttons = main.querySelectorAll("[data-subj]");
    for (var i = 0; i < buttons.length; i++) {
      buttons[i].addEventListener("click", function (e) {
        var id = e.currentTarget.getAttribute("data-subj");
        for (var j = 0; j < buttons.length; j++) buttons[j].setAttribute("aria-selected", String(buttons[j] === e.currentTarget));
        document.getElementById("subject-body").innerHTML = subjectPanel(A, subject(id), sId, dId);
        history.replaceState(null, "", targetHref(areaId, sId, dId, id));
      });
    }
    var jumps = main.querySelectorAll("[data-jump]");
    for (var k = 0; k < jumps.length; k++) {
      jumps[k].addEventListener("click", function (e) { scrollToId(e.currentTarget.getAttribute("data-jump")); });
    }
    fitPosters();
    if (tab === "method") scrollToId("method");
    else if (tab === "routines") scrollToId("practice");
    else if (subject(tab)) scrollToId("subjects");
  }

  function scrollToId(id) {
    setTimeout(function () {
      var el = document.getElementById(id);
      if (!el) return;
      var offset = stickyOffset();
      window.scrollTo({ top: el.getBoundingClientRect().top + window.pageYOffset - offset, behavior: "auto" });
    }, 30);
  }

  /* ---------- progressions ---------- */
  function shownYears(stageFilter) { return stageFilter === "all" || !STAGE_YEARS[stageFilter] ? YEARS : STAGE_YEARS[stageFilter]; }
  function bandHeader(firstLabel, extraLast, years) {
    var h = '<thead><tr><th class="sub-col band-blank" rowspan="2">' + esc(firstLabel) + "</th>";
    C.stages.forEach(function (s) {
      var n = STAGE_YEARS[s.id].filter(function (y) { return years.indexOf(y) >= 0; }).length;
      if (!n) return;
      h += '<th colspan="' + n + '" class="stage-' + s.id + '">' + esc(s.name) + " (" + esc(s.years) + ")" + (s.id === "extending" ? "*" : "") + "</th>";
    });
    if (extraLast) h += '<th class="band-blank" rowspan="2">' + esc(extraLast) + "</th>";
    h += "</tr><tr>";
    years.forEach(function (y) { h += "<th>" + yearLabel(y) + "</th>"; });
    return h + "</tr></thead>";
  }
  function stageChips(base, stageFilter) {
    return '<div class="controls"><label>Show</label><div class="tabs" style="margin:0">' +
      ["all"].concat(C.stages.map(function (s) { return s.id; })).map(function (k) {
        var label = k === "all" ? "All years" : stage(k).name + " (" + stage(k).years + ")";
        return '<a class="tab" aria-selected="' + (k === stageFilter) + '" href="' + base + "&stage=" + k + '">' + esc(label) + "</a>";
      }).join("") + "</div></div>";
  }

  function renderProgressions(q) {
    var set = q.get("set") || "literacy";
    var stageFilter = q.get("stage") || "all";
    var hlSub = q.get("sub"), hlYear = q.get("year");
    var P = C.progressions;

    var h = '<section class="hero"><div class="wrap"><div class="kicker">Curriculum links · ACARA v9.0 general capabilities · Foundation–Year 10</div><h1>The literacy and numeracy progressions</h1>' +
      '<p class="lead">' + md(P.what) + '</p><div class="actions"><a class="btn btn-light" href="#/curriculum/targets">How the targets came from them</a><a class="btn btn-ghost" href="' + esc(B.links.gcLiteracy) + '" target="_blank" rel="noopener">ACARA: Literacy ↗</a><a class="btn btn-ghost" href="' + esc(B.links.gcNumeracy) + '" target="_blank" rel="noopener">ACARA: Numeracy ↗</a></div></div></section>';

    h += '<section class="section"><div class="wrap"><div class="grid-3">' +
      '<div class="card"><h3>Progressions are not the curriculum</h3><p class="small" style="margin:0">' + md(P.notCurriculum) + "</p></div>" +
      '<div class="card"><h3>Constrained and unconstrained</h3><p class="small" style="margin:0">' + md(P.constrained) + "</p></div>" +
      '<div class="card"><h3>Scope</h3><p class="small" style="margin:0">' + md(P.scope) + "</p></div></div></div></section>";

    h += '<section class="section"><div class="wrap"><div class="tabs" role="tablist">' +
      ["literacy", "numeracy", "subjects"].map(function (k) {
        var label = k === "subjects" ? "Subject evidence" : C[k].name + " sub-elements";
        return '<a class="tab" role="tab" aria-selected="' + (k === set) + '" href="#/progressions?set=' + k + '">' + label + "</a>";
      }).join("") + "</div>";

    if (set === "literacy" || set === "numeracy") {
      var G = W.grids[set];
      h += "<h2>" + esc(C[set].name) + " sub-elements by year</h2>" +
        '<p class="section-intro">Each cell lists the AC:' + (set === "literacy" ? "English" : "Mathematics") + " content descriptor codes that anchor that sub-element at that year level. A dash range (AC9E4LA03-09) means every descriptor in that range.</p>" +
        '<p class="callout info">' + md(P.confidence[set]) + "</p>";
      var years = shownYears(stageFilter);
      h += stageChips("#/progressions?set=" + set + (hlSub ? "&sub=" + encodeURIComponent(hlSub) : "") + (hlYear ? "&year=" + hlYear : ""), stageFilter);
      h += '<div class="legend"><span><span class="sw" style="background:var(--gap-bg)"></span>No code in the source (untagged or concluded)</span><span><span class="sw" style="background:#e8a33d"></span>Flagged in the workbook — open the note</span><span><span class="pill">constrained</span> learned early, then consolidated</span></div>';

      h += '<div class="prog-wrap" id="prog"><table class="prog' + (years.length < YEARS.length ? " filtered" : "") + '">' + bandHeader("Sub-element", null, years) + "<tbody>";
      var lastEl = null, ncols = years.length + 1;
      G.rows.forEach(function (r, idx) {
        if (r.element !== lastEl) { h += '<tr class="el-row"><td class="sub-col">' + esc(r.element) + '</td><td colspan="' + (ncols - 1) + '"></td></tr>'; lastEl = r.element; }
        var isHl = hlSub && r.sub.toLowerCase() === hlSub.toLowerCase();
        h += '<tr class="' + (r.notes ? "flagged " : "") + (isHl ? "hl" : "") + '"' + (isHl ? ' id="hl-row"' : "") + '><td class="sub-col"><b>' + esc(r.sub) + "</b> " + ext(gcLink(set, r.sub), "levels") +
          '<span class="muted">Levels ' + esc(r.levels) + "</span> " + (r.constrained ? '<span class="pill">constrained</span>' : "") +
          (r.notes ? '<br><button class="note-btn" data-note="n' + idx + '" aria-expanded="false">Note</button>' : "") + "</td>";
        years.forEach(function (y) {
          var v = r.years[y];
          var cls = "code" + (isNone(v) ? " none" : "") + (isHl && y === hlYear ? " col-hl" : "");
          h += '<td class="' + cls + '" data-audit="' + esc("Progressions › " + C[set].name + " › " + r.sub + " › " + yearLabel(y)) + '">' + esc(v || "") + "</td>";
        });
        h += "</tr>";
        if (r.notes) h += '<tr class="note-row" id="n' + idx + '" hidden><td class="sub-col"></td><td colspan="' + (ncols - 1) + '"><strong>Workbook note:</strong> ' + esc(r.notes) + "</td></tr>";
      });
      h += "</tbody></table></div>";
      h += '<p class="grid-hint">* Extending runs to Year 12, but the progressions and AC content descriptors stop at Year 10.</p>';
    } else {
      var subjId = q.get("subject") || "science";
      var kind = q.get("kind") || "literacy";
      var sj = subject(subjId) || C.subjects[0];
      var S = W.subjects[sj.workbook] && W.subjects[sj.workbook][kind];
      h += "<h2>Subject evidence, year by year</h2>" +
        '<p class="section-intro">What each subject’s own Australian Curriculum achievement standard requires or offers, against the three ' + kind + " domains. These are the evidence behind the subject strategies on each target page.</p>";
      h += '<div class="controls"><label for="subj-sel">Subject</label><select id="subj-sel">' +
        C.subjects.filter(function (x) { return x.workbook; }).map(function (x) { return '<option value="' + x.id + '"' + (x.id === sj.id ? " selected" : "") + ">" + esc(x.name) + "</option>"; }).join("") +
        '</select><div class="tabs" style="margin:0">' +
        ["literacy", "numeracy"].map(function (k) { return '<a class="tab" aria-selected="' + (k === kind) + '" href="#/progressions?set=subjects&subject=' + sj.id + "&kind=" + k + '">' + C[k].name + "</a>"; }).join("") +
        "</div></div>";
      if (sj.note) h += '<p class="callout info">' + md(sj.note) + "</p>";
      var syears = shownYears(stageFilter);
      h += stageChips("#/progressions?set=subjects&subject=" + sj.id + "&kind=" + kind, stageFilter);
      if (S) {
        h += '<div class="prog-wrap"><table class="prog' + (syears.length < YEARS.length ? " filtered" : "") + '">' + bandHeader("Domain", "Notes", syears) + "<tbody>";
        S.rows.forEach(function (r) {
          h += '<tr><td class="sub-col"><b>' + esc(r.domain) + "</b></td>";
          syears.forEach(function (y) { var v = r.years[y]; h += '<td class="text' + (isNone(v) ? " none" : "") + '" data-audit="' + esc("Progressions › " + sj.name + " (" + C[kind].name + ") › " + r.domain + " › " + yearLabel(y)) + '">' + esc(v || "") + "</td>"; });
          h += '<td class="text" style="min-width:220px">' + esc(r.notes || "") + "</td></tr>";
        });
        h += "</tbody></table></div>";
      } else {
        h += '<p class="empty">No workbook data for this subject.</p>';
      }
    }

    h += '<details class="card" id="about-workbook" style="margin-top:20px"><summary><strong>About the alignment workbook</strong> (methodology and caveats)</summary><div style="margin-top:10px">' +
      W.preface.slice(1).map(function (p) { return p.length < 80 && !/\.$/.test(p) ? "<h4 style=\"margin:14px 0 4px\">" + esc(p) + "</h4>" : '<p class="small">' + esc(p) + "</p>"; }).join("") +
      "</div></details>";
    h += "</div></section>";

    page("curriculum", "Progressions", h);

    var sel = document.getElementById("subj-sel");
    if (sel) sel.addEventListener("change", function () { location.hash = "#/progressions?set=subjects&subject=" + sel.value + "&kind=" + (q.get("kind") || "literacy"); });
    var notes = main.querySelectorAll("[data-note]");
    for (var i = 0; i < notes.length; i++) {
      notes[i].addEventListener("click", function (e) {
        var b = e.currentTarget, row = document.getElementById(b.getAttribute("data-note"));
        row.hidden = !row.hidden; b.setAttribute("aria-expanded", String(!row.hidden));
      });
    }
    var hl = document.getElementById("hl-row");
    if (hl) {
      var nb = hl.querySelector("[data-note]");
      if (nb) nb.click();
      var placeTable = function () {
        var wrapEl = document.getElementById("prog");
        if (!wrapEl) return;
        var off = stickyOffset();
        var head = wrapEl.querySelector("thead");
        wrapEl.scrollTop = Math.max(0, hl.offsetTop - (head ? head.offsetHeight : 0) - 40);
        window.scrollTo({ top: wrapEl.getBoundingClientRect().top + window.pageYOffset - off, behavior: "instant" });
      };
      setTimeout(placeTable, 30);
      setTimeout(placeTable, 250);   // again after layout settles (fonts, opened note)
    }
  }

  /* ---------- implementation & routines ---------- */
  function routineUses(id) {
    var uses = [];
    ["literacy", "numeracy"].forEach(function (aId) {
      var A = C[aId];
      C.stages.forEach(function (s) {
        A.domains.forEach(function (d) {
          var det = A.details[s.id + "." + d.id];
          if (det && det.routines && det.routines.indexOf(id) >= 0) uses.push({ A: A, s: s, d: d });
        });
      });
    });
    return uses;
  }
  function stagePills(stages) {
    return stages.map(function (sid) { var s = stage(sid); return '<span class="pill stage-' + sid + '">' + esc(s.name) + "</span>"; }).join(" ");
  }

  /* ---------- toolkit: guides, routines, moves and posters for every classroom ---------- */
  function renderToolkit(sub, q) {
    var h;
    var tabs = function (base, opts, cur) {
      return '<div class="tabs">' + opts.map(function (a) { return '<a class="tab" aria-selected="' + (a[0] === cur) + '" href="' + base + a[0] + '">' + esc(a[1]) + "</a>"; }).join("") + "</div>";
    };
    if (!sub) {
      h = hero("Toolkit", "Toolkit", "Everything for the classroom: a guide for each of the 24 targets, the shared routines, the teaching moves and the posters. Every subject uses them, so students meet the same practices and the same words in every room.", []);
      h += '<section class="section"><div class="wrap"><div class="grid-2 section-doors">' + [
        ["#/toolkit/guides", "Target guides", "One guide for each of the 24 targets: what it looks like, the routines, classroom ideas and what every subject does."],
        ["#/toolkit/routines", "Shared routines", Object.keys(C.routines).length + " routines used the same way, with the same words, in every room."],
        ["#/toolkit/by-target", "Routines by target", "Find your stage and domain to see which routines put that target into practice."],
        ["#/toolkit/moves", "Teaching moves", "Six moves that recur across every routine and classroom idea."]
      ].map(function (d) { return '<a class="card door" href="' + d[0] + '"><h3>' + esc(d[1]) + " →</h3><p>" + esc(d[2]) + "</p></a>"; }).join("") + "</div></div></section>";
      h += '<section class="section" id="posters"><div class="wrap"><h2>Posters</h2><p class="section-intro">Ready to print, and viewable here.</p><div class="grid-3">' +
        '<a class="card poster-promo" href="#/posters?set=classroom"><div class="promo-thumbs">' + ["cer", "bda", "no-unit"].map(posterById).filter(Boolean).map(function (p) { return frame(classroomPoster(p), "thumb"); }).join("") + "</div><h3>Classroom posters</h3><p>" + sharedPosters().length + " shared practices in student language, one design for every room.</p></a>" +
        '<a class="card poster-promo" href="#/posters?set=subject"><div class="promo-thumbs">' + subjectPosters().slice(0, 3).map(function (p) { return frame(classroomPoster(p), "thumb"); }).join("") + "</div><h3>Subject examples</h3><p>" + subjectPosters().length + " shared practices applied in one subject and year level.</p></a>" +
        '<a class="card poster-promo" href="#/posters?set=staff"><div class="promo-thumbs">' + [["literacy", "consolidating", "writing"], ["numeracy", "developing", "mg"], ["literacy", "foundational", "reading"]].map(function (x) { return frame(staffPoster(C[x[0]], stage(x[1]), domain(C[x[0]], x[2])), "thumb"); }).join("") + "</div><h3>Staff guides</h3><p>" + staffList().length + " targets, one page each: what it looks like, the routines, the ideas and what every subject does.</p></a>" +
        "</div></div></section>";
      page("toolkit", "Toolkit", h);
      return fitPosters();
    }
    if (sub === "guides") {
      var gArea = q.get("area") === "numeracy" ? "numeracy" : "literacy";
      h = hero("Toolkit", "Target guides", "There is a guide for each of the 24 targets. It is the page to open when you are planning a unit or a lesson: it turns one target into what you actually do in class.", []);
      h += '<section class="section"><div class="wrap">' + explain("What is in each guide", [
        "**What it looks like:** the target, and what a student who has reached it can do.",
        "**Shared routines and classroom ideas:** the practices that build the skill, usable in any subject.",
        "**How English or Mathematics teaches it:** the explicit teaching the lead subject does, so you know what students have already been taught.",
        "**In your subject:** what your subject’s achievement standard asks for, and a strategy for teaching the skill with your content.",
        "**How to find a guide:** choose Literacy or Numeracy below, find your stage (the rows) and the domain (the columns), and click the target."
      ]) + "</div></section>";
      h += '<section class="section" id="guides"><div class="wrap"><h2>Choose a target</h2>' + tabs("#/toolkit/guides?area=", [["literacy", "Literacy"], ["numeracy", "Numeracy"]], gArea) + targetsGrid(C[gArea]) + "</div></section>";
      return page("toolkit", "Target guides", h);
    }
    if (sub === "routines") {
      var area = q.get("area") || "all";
      h = hero("Toolkit", "Shared routines", "A shared routine is a classroom practice that every teacher runs the same way, with the same words, such as TEEL paragraphs or estimate first. Students meet it in every subject, so they spend their effort on the content, not on working out what a new teacher wants.", []);
      h += '<section class="section"><div class="wrap">' + explain("How to use the routines", [
        "Each card shows the routine, the stages it is used in, and the teaching moves it involves. **Click a card** for how it works and the targets it supports.",
        "You do not need all of them. Start with the ones for your stage and the targets your unit relies on. [Routines by target](#/toolkit/by-target) shows which ones those are.",
        "Use the routine’s words exactly. The consistency is the point: “claim, evidence, reasoning” should mean the same thing in Science as in History."
      ]) + "</div></section>";
      h += '<section class="section" id="routines"><div class="wrap"><h2>All routines</h2>' + tabs("#/toolkit/routines?area=", [["all", "All"], ["literacy", "Literacy"], ["numeracy", "Numeracy"]], area) +
        '<div class="grid-3">' + Object.keys(C.routines).filter(function (id) { return area === "all" || C.routines[id].area === area; }).map(routineCard).join("") + "</div></div></section>";
      return page("toolkit", "Shared routines", h);
    }
    if (sub === "by-target") {
      var byArea = q.get("area") === "numeracy" ? "numeracy" : "literacy";
      h = hero("Toolkit", "Routines by target", "The same grid as the 24 targets, but each cell shows the shared routines that build that target. Use it to choose which routines to use with a class.", []);
      h += '<section class="section"><div class="wrap">' + explain("How to read the grid", [
        "**Rows are the stages** (find the years you teach) and **columns are the domains**.",
        "Each cell lists the routines that put that target into practice. **Click a routine** for how it works, or **Open guide** for everything about the target.",
        "The same routine often appears in several cells. That is deliberate: a routine started in one stage is carried into the next, so students keep building on it."
      ]) + "</div></section>";
      h += '<section class="section" id="by-target"><div class="wrap"><h2>Routines for each target</h2>' + tabs("#/toolkit/by-target?area=", [["literacy", "Literacy"], ["numeracy", "Numeracy"]], byArea) + routineGrid(C[byArea]) + "</div></section>";
      return page("toolkit", "Routines by target", h);
    }
    if (sub === "moves") {
      h = hero("Toolkit", "Teaching moves", "The routines and classroom ideas on this site are built from six basic teaching moves, such as modelling first and checking before moving on. Each move has a symbol, shown beside every routine and idea, on the guides and on the posters.", []);
      h += '<section class="section"><div class="wrap">' + explain("Moves and routines", [
        "A **routine** is a specific practice with its own name, like TEEL paragraphs. A **move** is what the teacher is doing inside it, like modelling or checking. Most routines combine two or three moves.",
        "The moves are a quick check on a lesson plan: is there a point where you **model**, where students **talk**, **practise** and **write**, where the **shared words** are taught, and where you **check** before moving on?",
        "**Click a move** to see every routine and classroom idea that uses it."
      ]) + "</div></section>";
      h += '<section class="section" id="moves"><div class="wrap"><h2>The six moves</h2><div class="moves-grid">' + C.moves.map(function (m) {
        return '<a class="card move-card" href="#/move/' + m.id + '">' + moveIcon(m.id, 30) + "<div><h3>" + esc(m.name) + '</h3><p class="move-short">' + esc(m.short) + '</p><p class="small" style="margin:0">' + md(m.def) + "</p></div></a>";
      }).join("") + "</div></div></section>";
      return page("toolkit", "Teaching moves", h);
    }
    renderNotFound();
  }
  function renderRoutine(id) {
    var R = C.routines[id];
    if (!R) return renderNotFound();
    var uses = routineUses(id);
    var h = '<div class="wrap"><nav class="crumbs" aria-label="Breadcrumb"><a href="#/toolkit">Toolkit</a> › <a href="#/toolkit/routines?area=' + R.area + '">Shared routines</a> › ' + esc(R.t) + "</nav></div>";
    h += '<section class="hero" style="margin-top:12px"><div class="wrap"><div class="kicker">' + esc(C[R.area].name) + " routine · " + esc(R.who) + "</div><h1>" + esc(R.t) + '</h1><p class="lead">' + md(R.what) + "</p>" +
      '<div style="margin-top:10px">' + stagePills(R.stages) + (R.status ? ' <span class="pill warn">' + esc(R.status) + "</span>" : "") + "</div>" +
      '<div class="hero-moves"><span>Teaching moves:</span>' + moveBadges(C.routineMoves[id], true, true) + "</div></div></section>";
    h += '<div class="wrap"><div class="target-layout"><div class="target-main"><div class="card"><h2>How it works</h2><ol class="steps">' +
      R.steps.map(function (s) { return "<li>" + md(s) + "</li>"; }).join("") + '</ol></div><div class="card"><h2>Why we do it</h2><p style="margin:0">' + md(R.why) + "</p></div>";
    var cp = posterById(id);
    if (cp) {
      h += '<div class="card" id="routine-poster"><h2>Classroom poster</h2><p class="small muted">For the wall, in student language. The same poster is used in every room.</p>' +
        '<div class="routine-poster"><a class="poster-link" href="' + classroomHref(cp) + '" aria-label="Open the ' + esc(cp.title) + ' poster">' + frame(classroomPoster(cp)) + "</a>" +
        '<div class="rp-actions"><a class="btn btn-solid" href="' + classroomHref(cp) + '">Open and print</a><a class="btn btn-outline" href="' + classroomPdf(cp) + '" download>Download PDF</a></div></div></div>';
    }
    var subEx = subjectPosters(function (p) { return p.routine === id; });
    if (subEx.length) {
      h += '<div class="card"><h2>Subject examples</h2><p class="small muted">This practice applied in a particular subject and year level.</p><div class="poster-row">' + subEx.map(subjectTile).join("") + "</div></div>";
    }
    h += "</div>";
    h += '<aside class="target-side"><div class="card"><h3>Supports these targets</h3>' +
      (uses.length ? '<ul class="anchor-list">' + uses.map(function (u) {
        return '<li><span class="pill stage-' + u.s.id + '">' + esc(u.s.name) + '</span> <a href="' + targetHref(u.A.id, u.s.id, u.d.id) + '">' + esc(u.A.name + " · " + u.d.name) + "</a></li>";
      }).join("") + "</ul>" : '<p class="small muted">Used across subjects; not tied to a single target.</p>') +
      "</div>";
    h += "</aside></div></div>";
    page("toolkit", R.t, h);
    fitPosters();
    setTimeout(fitPosters, 50);
  }

  /* ---------- posters ---------- */
  var P = window.POSTERS || { classroom: [] };
  var ICONS = {
    speak: '<path d="M4 4h16v11H9l-5 4z"/><path d="M8 8.5h8M8 11.5h5"/>',
    chat: '<path d="M3 4h11v8H8l-3 3v-3H3z"/><path d="M14 8h7v7h-2v3l-3-3h-5v-3"/>',
    book: '<path d="M3 5c3-1 6-1 9 1 3-2 6-2 9-1v14c-3-1-6-1-9 1-3-2-6-2-9-1z"/><path d="M12 6v14"/>',
    pencil: '<path d="M4 20l1-5L16 4l4 4L9 19z"/><path d="M14 6l4 4"/>',
    edit: '<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13 7l4 4"/><path d="M14 20h6"/>',
    numbers: '<path d="M4 8l2-1.5V17"/><path d="M9.5 8.5a2 2 0 1 1 3.2 1.6L9.5 17h4"/><path d="M16 7h4l-2.5 3.5a2.5 2.5 0 1 1-1.8 4.6"/>',
    ruler: '<rect x="2" y="8.5" width="20" height="7" rx="1"/><path d="M6 8.5v3M10 8.5v4M14 8.5v3M18 8.5v4"/>',
    chart: '<path d="M4 20V4M4 20h16"/><path d="M8.5 16v-4M12.5 16V8M16.5 16v-6"/>',
    search: '<circle cx="10.5" cy="10.5" r="6"/><path d="M15 15l5 5"/>',
    blocks: '<rect x="4" y="3.5" width="16" height="4.5" rx="1"/><rect x="4" y="10" width="16" height="4.5" rx="1"/><rect x="4" y="16.5" width="16" height="4.5" rx="1"/>',
    list: '<path d="M9 6h11M9 12h11M9 18h11"/><path d="M4.5 6h.01M4.5 12h.01M4.5 18h.01"/>',
    lines: '<path d="M4 7h16M4 12h16M4 17h10"/>',
    cycle: '<path d="M20 12a8 8 0 1 1-2.3-5.7"/><path d="M20 4v4.5h-4.5"/>',
    plustimes: '<path d="M7 3.5v7M3.5 7h7"/><path d="M14.5 14.5l5 5M19.5 14.5l-5 5"/>',
    question: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9.2a2.5 2.5 0 1 1 3.4 2.3c-.6.3-.9.8-.9 1.5"/><path d="M12 16.8h.01"/>',
    ear: '<path d="M7 9a5 5 0 0 1 10 0c0 3-2.5 4-3.5 6s-1 4-3.5 4"/><path d="M10 9a2 2 0 0 1 4 0"/>'
  };
  var DOMAIN_ICON = { sl: "speak", reading: "book", writing: "pencil", na: "numbers", mg: "ruler", sp: "chart" };
  ICONS.eye = '<path d="M2 12s3.6-6.5 10-6.5S22 12 22 12s-3.6 6.5-10 6.5S2 12 2 12z"/><circle cx="12" cy="12" r="2.8"/>';
  ICONS.repeat = '<path d="M17 2.5l3 3-3 3"/><path d="M4 11.5v-2a4 4 0 0 1 4-4h12"/><path d="M7 21.5l-3-3 3-3"/><path d="M20 12.5v2a4 4 0 0 1-4 4H4"/>';
  ICONS.aa = '<path d="M2.5 19L7.5 5l5 14M4.3 14h6.4"/><circle cx="17.5" cy="15.5" r="3"/><path d="M20.5 12.5V19"/>';
  ICONS.tick = '<circle cx="12" cy="12" r="9"/><path d="M8 12.5l2.8 2.8L16.2 9.8"/>';
  var MOVE_ICON = { model: "eye", talk: "speak", practise: "repeat", write: "pencil", words: "aa", check: "tick" };
  function moveById(id) { for (var i = 0; i < C.moves.length; i++) if (C.moves[i].id === id) return C.moves[i]; return null; }
  function moveIcon(id, size) { return '<span class="mv-ico">' + icon(MOVE_ICON[id], size || 14) + "</span>"; }
  // ids: list of move ids. linked: render as links to the move page (only where not already inside a link).
  // labels: show the move name beside the symbol.
  function moveBadges(ids, linked, labels) {
    if (!ids || !ids.length) return "";
    return '<span class="moves' + (labels ? " labelled" : "") + '">' + ids.map(function (id) {
      var m = moveById(id);
      if (!m) return "";
      var inner = icon(MOVE_ICON[id], labels ? 15 : 13) + (labels ? "<span>" + esc(m.name) + "</span>" : "");
      var attrs = ' class="mv mv-' + id + '" title="' + esc(m.name + ": " + m.short) + '" aria-label="' + esc(m.name) + '"';
      return linked ? '<a href="#/move/' + id + '"' + attrs + ">" + inner + "</a>" : "<span" + attrs + ">" + inner + "</span>";
    }).join("") + "</span>";
  }
  function moveLegend() {
    return '<div class="move-legend"><span class="ml-label">Teaching moves</span>' + moveBadges(C.moves.map(function (m) { return m.id; }), true, true) + "</div>";
  }
  function ideaMoves(title) { return C.ideaMoves[title] || []; }

  function renderMove(id) {
    var m = moveById(id);
    if (!m) return renderNotFound();
    var h = '<div class="wrap"><nav class="crumbs" aria-label="Breadcrumb"><a href="#/toolkit">Toolkit</a> › <a href="#/toolkit/moves">Teaching moves</a> › ' + esc(m.name) + "</nav></div>";
    h += '<section class="hero" style="margin-top:12px"><div class="wrap"><div class="kicker">Teaching move</div><h1 class="move-h1">' + moveIcon(id, 40) + esc(m.name) + '</h1><p class="lead"><strong>' + esc(m.short) + ".</strong> " + md(m.def) + "</p>" +
      '<div class="move-switch">' + moveBadges(C.moves.map(function (x) { return x.id; }), true, true) + "</div></div></section>";
    var routines = Object.keys(C.routines).filter(function (r) { return (C.routineMoves[r] || []).indexOf(id) >= 0; });
    h += '<section class="section"><div class="wrap"><h2>Shared routines that use it (' + routines.length + ')</h2><div class="grid-3">' + routines.map(function (r) {
      var R = C.routines[r];
      return '<a class="card routine-card ' + R.area + '" href="#/routine/' + r + '"><div><h3>' + esc(R.t) + "</h3>" + moveBadges(C.routineMoves[r]) + "<p>" + md(R.what) + '</p><div class="meta">' + stagePills(R.stages) + "</div></div></a>";
    }).join("") + "</div></div></section>";
    var found = [];
    ["literacy", "numeracy"].forEach(function (a) {
      C.stages.forEach(function (s) {
        C[a].domains.forEach(function (d) {
          var det = C[a].details[s.id + "." + d.id];
          (det && det.ideas || []).forEach(function (i) { if (ideaMoves(i.t).indexOf(id) >= 0) found.push({ a: a, s: s, d: d, i: i }); });
        });
      });
    });
    h += '<section class="section"><div class="wrap"><h2>Classroom ideas that use it (' + found.length + ')</h2><div class="tbl-wrap"><table class="tbl"><thead><tr><th>Target</th><th>Idea</th></tr></thead><tbody>' +
      found.map(function (f) {
        return '<tr><td style="white-space:nowrap"><span class="pill stage-' + f.s.id + '">' + esc(f.s.name) + '</span><br><a href="' + targetHref(f.a, f.s.id, f.d.id) + '">' + esc(C[f.a].name + " · " + f.d.name) + "</a></td><td><strong>" + md(f.i.t) + "</strong> " + moveBadges(ideaMoves(f.i.t)) + '<div class="small muted">' + md(f.i.d) + "</div></td></tr>";
      }).join("") + "</tbody></table></div></div></section>";
    page("toolkit", m.name, h);
  }
  function icon(name, size) {
    return '<svg viewBox="0 0 24 24" width="' + size + '" height="' + size + '" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (ICONS[name] || ICONS.lines) + "</svg>";
  }
  function deep(s) { return s.id === "consolidating" ? "#8F6A00" : s.colour; }
  function classroomPoster(p) {
    var s = stage(p.stage), R = C.routines[p.routine] || { stages: [p.stage] };
    var dom = p.target ? domain(C[p.area], p.target.split(".")[2]) : null;
    var kicker = p.subject ? p.subject + " · " + (dom ? dom.name : C[p.area].name) : "Shared practice · " + C[p.area].name;
    var h = '<article class="poster poster-class" style="--acc:' + deep(s) + '">' +
      '<header class="p-hero"><div class="p-icon">' + icon(p.icon, 58) + '</div><div>' +
      '<div class="p-kicker">' + esc(kicker) + "</div><h1>" + md(p.title) + "</h1><p>" + md(p.subtitle) + "</p></div></header>" +
      '<div class="p-body">';
    if (p.layout === "columns") {
      h += '<div class="p-cols" style="--n:' + p.cards.length + '">' + p.cards.map(function (c, i) {
        return '<div class="p-colcard"><span class="p-num big">' + (i + 1) + "</span><h2>" + md(c.h) + "</h2><p>" + md(c.t) + "</p></div>";
      }).join("") + "</div>";
    } else if (p.layout === "cycle") {
      h += '<ol class="p-cycle">' + p.cards.map(function (c, i) {
        return '<li><span class="p-num">' + (i + 1) + "</span><div><h2>" + md(c.h) + "</h2><p>" + md(c.t) + "</p></div></li>";
      }).join("") + '</ol><div class="p-loop">' + icon("cycle", 26) + "<span>New question? Go round again.</span></div>";
    } else {
      h += '<ol class="p-cards' + (p.cards.length > 5 ? " many" : "") + '">' + p.cards.map(function (c, i) {
        return '<li><span class="p-num">' + (i + 1) + "</span><div><h2>" + md(c.h) + "</h2><p>" + md(c.t) + "</p></div></li>";
      }).join("") + "</ol>";
    }
    h += "</div>";
    if (p.example) h += '<div class="p-example"><h3>' + md(p.example.h) + "</h3>" + p.example.lines.map(function (l) { return "<p>" + md(l) + "</p>"; }).join("") + "</div>";
    var footStages = p.subject ? [p.stage] : R.stages;
    var footText = p.subject ? "TGS Literacy and Numeracy Framework · " + C[p.area].name + (dom ? " · " + dom.name : "") : "TGS Literacy and Numeracy Framework · Shared practice";
    h += '<footer class="p-foot"><span class="p-foot-l">' + moveBadges(C.routineMoves[p.routine], false, true) + '<span class="p-foot-text">' + esc(footText) + '</span></span><span class="p-stages">' +
      footStages.map(function (id) { var x = stage(id); return '<i style="background:' + deep(x) + '">' + esc(x.name + (p.subject ? " · " + x.years : "")) + "</i>"; }).join("") + "</span></footer></article>";
    return h;
  }
  function staffPoster(A, s, d) {
    var det = A.details[s.id + "." + d.id] || {};
    var h = '<article class="poster poster-staff" style="--acc:' + deep(s) + '">' +
      '<header class="p-hero"><div class="p-icon">' + icon(DOMAIN_ICON[d.id], 44) + '</div><div>' +
      '<div class="p-kicker">Staff guide · ' + esc(A.name) + " · " + esc(d.name) + "</div>" +
      '<p class="p-by"><span class="p-stagepill">' + esc(s.name) + " · " + esc(s.years) + "</span> By the end of Year " + esc(s.targetYear) + ", students can…</p>" +
      "<h1>" + md(A.targets[s.id][d.id]) + "</h1></div></header>" +
      '<div class="p-focus"><b>Stage focus</b> ' + md(A.focus[s.id][d.id]) + "</div>" +
      '<div class="p-grid"><section>' +
        "<h2>What it looks like</h2><ul class=\"p-ticks\">" + (det.lookFors || []).map(function (l) { return "<li>" + md(l) + "</li>"; }).join("") + "</ul>" +
        "<h2>Shared routines</h2><ul class=\"p-routines\">" + (det.routines || []).map(function (r) { var R = C.routines[r]; return R ? "<li><b>" + esc(R.t) + " " + moveBadges(C.routineMoves[r]) + "</b><span>" + esc(R.who) + "</span></li>" : ""; }).join("") + "</ul>" +
        "<h2>How we track it</h2><p>" + md(A.measure[s.id]) + "</p>" +
        (det.tier ? '<p class="p-tier">' + md(det.tier) + "</p>" : "") +
      "</section><section>" +
        '<h2>Classroom ideas</h2><ol class="p-ideas">' + (det.ideas || []).map(function (i) { return "<li><b>" + md(i.t) + (/[.?!:]$/.test(i.t) ? "" : ".") + "</b> " + moveBadges(ideaMoves(i.t)) + " " + md(i.d) + "</li>"; }).join("") + "</ol>" +
        "<h2>" + esc(A.lead) + " leads</h2><p>" + md(A.method[s.id][d.id]) + "</p>" +
      "</section></div>" +
      '<section class="p-subjects"><h2>In every subject</h2><div class="p-subj-grid">' + C.subjects.map(function (x) {
        var c = A.subjectCells[x.id][s.id][d.id];
        return '<div class="p-subj"><b>' + esc(x.name) + (c.gap ? ' <i>opportunity</i>' : "") + "</b><p>" + md(c.s) + "</p></div>";
      }).join("") + "</div></section>" +
      (det.example ? '<div class="p-example"><h3>Example · ' + md(det.example.t) + "</h3>" + det.example.lines.map(function (l) { return "<p>" + md(l) + "</p>"; }).join("") + "</div>" : "") +
      '<footer class="p-foot"><span class="p-legend">' + moveBadges(C.moves.map(function (m) { return m.id; }), false, true) + "</span><span>TGS Literacy and Numeracy Framework · Staff guide · " + esc(A.name + " · " + d.name + " · " + s.name) + "</span></footer></article>";
    return h;
  }
  function staffList() {
    var list = [];
    ["literacy", "numeracy"].forEach(function (a) { C.stages.forEach(function (s) { C[a].domains.forEach(function (d) { list.push({ A: C[a], s: s, d: d }); }); }); });
    return list;
  }
  function frame(inner, extra) { return '<div class="poster-frame' + (extra ? " " + extra : "") + '"' + (extra === "thumb" ? ' aria-hidden="true"' : "") + ">" + inner + "</div>"; }
  function fitPosters() {
    var frames = document.querySelectorAll(".poster-frame");
    for (var i = 0; i < frames.length; i++) {
      var f = frames[i], p = f.firstElementChild;
      if (!p) continue;
      var sc = f.clientWidth / 794;
      p.style.transform = "scale(" + sc + ")";
      f.style.height = Math.round(1123 * sc) + "px";
    }
  }
  var fitTimer;
  window.addEventListener("resize", function () { clearTimeout(fitTimer); fitTimer = setTimeout(fitPosters, 80); });
  function classroomHref(p) { return "#/poster/classroom/" + p.id; }
  function staffHref(a, s, d) { return "#/poster/staff/" + a + "/" + s + "/" + d; }
  function classroomPdf(p) { return "posters/classroom/" + p.id + ".pdf"; }
  function staffPdf(a, s, d) { return "posters/staff/" + a + "-" + s + "-" + d + ".pdf"; }
  function posterById(id) { for (var i = 0; i < P.classroom.length; i++) if (P.classroom[i].id === id) return P.classroom[i]; return null; }
  function sharedPosters() { return P.classroom.filter(function (p) { return !p.subject; }); }
  function subjectPosters(filter) { return P.classroom.filter(function (p) { return p.subject && (!filter || filter(p)); }); }
  function subjectTile(p) { return tile(classroomHref(p), classroomPoster(p), p.title, p.subject + " · subject example"); }
  function tile(href, inner, cap, sub) {
    return '<a class="poster-tile" href="' + href + '">' + frame(inner, "thumb") + '<span class="tile-cap">' + esc(cap) + "</span>" + (sub ? '<span class="tile-sub">' + esc(sub) + "</span>" : "") + "</a>";
  }

  function renderPosterGallery(q) {
    var set = q.get("set") === "staff" ? "staff" : q.get("set") === "subject" ? "subject" : "classroom";
    var h = '<div class="wrap"><nav class="crumbs" aria-label="Breadcrumb"><a href="#/toolkit">Toolkit</a> › Posters</nav></div>' +
      '<section class="hero" style="margin-top:12px"><div class="wrap"><div class="kicker">Toolkit</div><h1>Posters</h1>' +
      '<p class="lead"><strong>Classroom posters</strong> show the shared practices in student language, the same design in every room. <strong>Staff guides</strong> give each target on one page: what it looks like, the routines, the ideas and what every subject does.</p></div></section>';
    h += '<section class="section"><div class="wrap"><div class="tabs">' +
      '<a class="tab" aria-selected="' + (set === "classroom") + '" href="#/posters?set=classroom">Classroom posters (' + sharedPosters().length + ")</a>" +
      '<a class="tab" aria-selected="' + (set === "subject") + '" href="#/posters?set=subject">Subject examples (' + subjectPosters().length + ")</a>" +
      '<a class="tab" aria-selected="' + (set === "staff") + '" href="#/posters?set=staff">Staff guides (' + staffList().length + ")</a></div>";
    if (set === "subject") {
      h += '<p class="section-intro">A shared practice applied in one subject and year level, with that subject’s own language and examples. Each sits beside the general poster for the same practice.</p><div class="subject-examples">' +
        subjectPosters().map(function (p) {
          var shared = posterById(p.routine), t = p.target.split(".");
          return '<div class="card subject-example"><div class="poster-row pair">' + subjectTile(p) + (shared ? tile(classroomHref(shared), classroomPoster(shared), shared.title, "Shared practice (all subjects)") : "") + "</div>" +
            '<p class="small" style="margin:10px 0 0"><a href="' + targetHref(t[0], t[1], t[2]) + '">Open the target this supports →</a></p></div>';
        }).join("") + "</div>";
    } else if (set === "classroom") {
      ["literacy", "numeracy"].forEach(function (a) {
        h += "<h2>" + esc(C[a].name) + ' practices</h2><div class="poster-grid">' + sharedPosters().filter(function (p) { return p.area === a; }).map(function (p) {
          var R = C.routines[p.routine];
          return tile(classroomHref(p), classroomPoster(p), p.title, R ? R.stages.map(function (x) { return stage(x).name; }).join(", ") : "");
        }).join("") + "</div>";
      });
    } else {
      ["literacy", "numeracy"].forEach(function (a) {
        var A = C[a];
        h += "<h2>" + esc(A.name) + ' staff guides</h2><div class="staff-gallery"><div></div>' + A.domains.map(function (d) { return '<div class="sg-head">' + esc(d.name) + "</div>"; }).join("");
        C.stages.forEach(function (s) {
          h += '<div class="sg-stage stage-' + s.id + '"><b>' + esc(s.name) + "</b><span>" + esc(s.years) + "</span></div>";
          A.domains.forEach(function (d) { h += tile(staffHref(a, s.id, d.id), staffPoster(A, s, d), d.name + " · " + s.name); });
        });
        h += "</div>";
      });
    }
    h += "</div></section>";
    page("toolkit", "Posters", h);
    fitPosters();
  }

  function posterToolbar(prev, next, title, pdf, back) {
    return '<div class="poster-toolbar">' +
      '<span>' + (prev ? '<a class="btn btn-outline" href="' + prev + '">← Previous</a>' : "") + "</span>" +
      '<span class="pt-actions"><button type="button" class="btn btn-solid" data-print>Print</button>' +
      '<a class="btn btn-outline" href="' + pdf + '" download>Download PDF</a>' + back + "</span>" +
      "<span>" + (next ? '<a class="btn btn-outline" href="' + next + '">Next →</a>' : "") + "</span></div>";
  }
  function afterPoster() {
    document.body.classList.add("poster-view");
    var b = main.querySelector("[data-print]");
    if (b) b.addEventListener("click", function () { window.print(); });
    fitPosters();
  }

  function renderClassroomPoster(id) {
    var p = posterById(id);
    if (!p) return renderNotFound();
    var list = p.subject ? subjectPosters() : sharedPosters();
    var i = list.indexOf(p), prev = list[i - 1], next = list[i + 1];
    var h = '<div class="wrap"><nav class="crumbs" aria-label="Breadcrumb"><a href="#/toolkit">Toolkit</a> › ' +
      (p.subject ? '<a href="#/posters?set=subject">Subject examples</a>' : '<a href="#/posters?set=classroom">Classroom posters</a>') + " › " + esc(p.title) + "</nav>" +
      posterToolbar(prev && classroomHref(prev), next && classroomHref(next), p.title, classroomPdf(p), '<a class="btn btn-outline" href="#/routine/' + p.routine + '">How the routine works</a>') +
      '<div class="poster-stage">' + frame(classroomPoster(p)) + "</div></div>";
    page("toolkit", p.title + " poster", h);
    afterPoster();
  }

  function renderStaffPoster(a, sId, dId) {
    var A = C[a], s = stage(sId), d = A && domain(A, dId);
    if (!s || !d) return renderNotFound();
    var list = staffList(), i = -1;
    list.forEach(function (x, k) { if (x.A.id === a && x.s.id === sId && x.d.id === dId) i = k; });
    var prev = list[i - 1], next = list[i + 1];
    var h = '<div class="wrap"><nav class="crumbs" aria-label="Breadcrumb"><a href="#/toolkit">Toolkit</a> › <a href="#/posters?set=staff">Staff guides</a> › ' + esc(A.name + " · " + s.name + " · " + d.name) + "</nav>" +
      posterToolbar(prev && staffHref(prev.A.id, prev.s.id, prev.d.id), next && staffHref(next.A.id, next.s.id, next.d.id), "", staffPdf(a, sId, dId), '<a class="btn btn-outline" href="' + targetHref(a, sId, dId) + '">Open the full guide</a>') +
      '<div class="poster-stage">' + frame(staffPoster(A, s, d)) + "</div></div>";
    page("toolkit", s.name + " " + d.name + " staff guide", h);
    afterPoster();
  }

  function renderNotFound() {
    page("", "Not found", '<div class="wrap empty"><h1>Page not found</h1><p><a href="#/">Back to home</a></p></div>');
  }

  /* ---------- router ---------- */
  // Old addresses (from earlier versions of the site) and where each now lives.
  var OLD_FRAMEWORK = { layers: "#/framework", areas: "#/framework", why: "#/framework", tier2: "#/support/referral", "data-tracking": "#/framework/measuring",
    stages: "#/framework/stages", targets: "#/framework/targets", responsibility: "#/framework/responsibility", measuring: "#/framework/measuring", documents: "#/framework/documents",
    roles: "#/role/leaders#method", "next-steps": "#/admin/roadmap", questions: "#/admin/questions", "progressions-intro": "#/curriculum" };
  // Sections that used to be one long page with in-page links now have a page for each part.
  function oldSectionPage(sec, anchor, q) {
    if (sec === "toolkit") {
      if (anchor === "guides" || (!anchor && q.get("guides"))) return "#/toolkit/guides" + (q.get("guides") ? "?area=" + q.get("guides") : "");
      if (anchor === "routines") return "#/toolkit/routines" + (q.get("area") ? "?area=" + q.get("area") : "");
      if (anchor === "by-target" || (!anchor && q.get("by"))) return "#/toolkit/by-target" + (q.get("by") ? "?area=" + q.get("by") : "");
      if (anchor === "moves") return "#/toolkit/moves";
      if (anchor === "posters") return "#/toolkit";
      if (!anchor && q.get("area")) return "#/toolkit/routines?area=" + q.get("area");
    }
    if (sec === "support" && anchor) return { levels: "#/support", process: "#/support", referral: "#/support/referral", eald: "#/support/eald" }[anchor] || null;
    if (sec === "admin" && anchor) return anchor === "sitemap" ? "#/admin" : /^(roadmap|decisions|questions|review|sources)$/.test(anchor) ? "#/admin/" + anchor : null;
    return null;
  }
  function redirectFor(parts, q, anchor) {
    var a = anchor ? "#" + anchor : "";
    if (parts[0] === "overview") return "#/framework";
    if (parts[0] === "framework" && parts.length === 1 && anchor && OLD_FRAMEWORK[anchor]) return OLD_FRAMEWORK[anchor];
    if (/^(toolkit|support|admin)$/.test(parts[0]) && parts.length === 1) { var np = oldSectionPage(parts[0], anchor, q); if (np) return np; }
    if (parts[0] === "implementation") return OLD_FRAMEWORK[anchor] || oldSectionPage("toolkit", anchor, q) || "#/toolkit";
    if (parts[0] === "resources") return oldSectionPage("toolkit", anchor, q) || "#/toolkit";
    if (parts[0] === "subjects") return "#/roles";
    if (parts[0] === "subject" && parts[1]) return "#/role/" + parts[1] + (parts[1] === "english" || parts[1] === "mathematics" ? (anchor === "teach" ? "#method" : a) : a);
    if ((parts[0] === "literacy" || parts[0] === "numeracy") && parts.length === 1) {
      var v = q.get("view");
      if (v && subject(v)) return "#/role/" + v + "#" + parts[0];
      if (v === "method" || anchor === "teach") return "#/role/" + (parts[0] === "literacy" ? "english" : "mathematics") + "#method";
      if (v === "routines") return "#/toolkit/by-target?area=" + parts[0];
      if (v === "posters") return "#/posters?set=staff";
      if (anchor === "classroom-posters") return "#/posters?set=classroom";
      if (anchor === "across") return "#/" + parts[0] + "#who";
    }
    return null;
  }
  function route() {
    var raw = location.hash.replace(/^#\/?/, "");
    var anchor = null;
    var hi = raw.indexOf("#");
    if (hi >= 0) { anchor = raw.slice(hi + 1); raw = raw.slice(0, hi); }
    var qi = raw.indexOf("?");
    var path = qi >= 0 ? raw.slice(0, qi) : raw;
    var qs = qi >= 0 ? raw.slice(qi + 1) : "";
    var q = new URLSearchParams(qs);
    var parts = path.split("/").filter(Boolean);
    var samePath = path === lastPath;

    // Old addresses (before the site was reorganised) are sent to their new home.
    var moved = redirectFor(parts, q, anchor);
    if (moved) { location.replace(moved); return; }

    document.body.classList.remove("poster-view");
    try {
      if (parts.length === 0) renderHome();
      else if (parts[0] === "framework") renderFramework(parts[1]);
      else if (parts[0] === "roles" && parts[1] === "compare") renderCompare(q);
      else if (parts[0] === "roles") renderRoles();
      else if (parts[0] === "role" && parts[1]) renderRole(parts[1]);
      else if (parts[0] === "curriculum" && !parts[1]) renderCurriculum();
      else if (parts[0] === "curriculum" && parts[1] === "targets") renderDerivation(q);
      else if (parts[0] === "curriculum" && (parts[1] === "english" || parts[1] === "mathematics")) renderBridge(parts[1], q);
      else if (parts[0] === "curriculum" && parts[1] === "senior") renderSenior();
      else if (parts[0] === "curriculum" && parts[1] === "learning-areas") renderLearningAreas();
      else if (parts[0] === "toolkit") renderToolkit(parts[1], q);
      else if (parts[0] === "support") renderSupport(parts[1]);
      else if (parts[0] === "glossary") renderGlossary();
      else if (parts[0] === "admin") renderAdmin(parts[1]);
      else if (parts[0] === "posters") renderPosterGallery(q);
      else if (parts[0] === "poster" && parts[1] === "classroom" && parts[2]) renderClassroomPoster(parts[2]);
      else if (parts[0] === "poster" && parts[1] === "staff" && parts.length === 5) renderStaffPoster(parts[2], parts[3], parts[4]);
      else if ((parts[0] === "literacy" || parts[0] === "numeracy") && parts.length === 1) renderArea(parts[0], q);
      else if ((parts[0] === "literacy" || parts[0] === "numeracy") && parts.length === 3) renderTarget(parts[0], parts[1], parts[2], q);
      else if (parts[0] === "progressions") renderProgressions(q);
      else if (parts[0] === "routine" && parts[1]) renderRoutine(parts[1]);
      else if (parts[0] === "move" && parts[1]) renderMove(parts[1]);
      else renderNotFound();
    } catch (err) {
      console.error(err);
      main.innerHTML = '<div class="wrap empty"><h1>Something went wrong</h1><p>' + esc(err.message) + '</p><p><a href="#/">Back to home</a></p></div>';
    }

    if (anchor) scrollToId(anchor);
    else if (!samePath && !q.get("tab") && !q.get("sub")) window.scrollTo(0, 0);
    if (!samePath) main.focus({ preventScroll: true });
    lastPath = path;
  }

  if ("scrollRestoration" in history) history.scrollRestoration = "manual";
  window.addEventListener("hashchange", route);
  route();
})();
