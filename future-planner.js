/* SPOT — Future Course Planner
 *
 * Opened from "My courses". Students browse modules for the years after the
 * one they are in, plan the ones they want, and selecting any module
 * highlights its prerequisite chain (including modules from earlier years).
 *
 * Catalogue (codes, titles, credits, core/optional) follows the University's
 * published BSc Computer Science course page (2027-entry example curriculum).
 *
 * PREREQUISITES: only the two links marked `listed` were recorded in a
 * University course list (2021). Every link marked `example` is ILLUSTRATIVE,
 * added so the highlighting can be demonstrated. Replace PREREQS with the
 * official requirements before using this for real advice.
 */
(() => {
  "use strict";

  const SOURCE = "https://www.manchester.ac.uk/study/undergraduate/courses/2027/00560/bsc-computer-science/course-details/";
  const STORE = "spot-course-planner-v4";
  const YEAR_CREDITS = 120;

  // [code, name, year, credits, core]
  const CATALOGUE = [
    ["COMP10120", "First Year Team Project", 1, 20, true],
    ["COMP11120", "Mathematical Techniques for Computer Science", 1, 20, true],
    ["COMP11212", "Fundamentals of Computation", 1, 10, true],
    ["COMP12111", "Fundamentals of Computer Engineering", 1, 10, true],
    ["COMP13212", "Data Science", 1, 10, true],
    ["COMP15111", "Fundamentals of Computer Architecture", 1, 10, true],
    ["COMP15212", "Operating Systems", 1, 10, true],
    ["COMP16321", "Introduction to Programming 1", 1, 20, true],
    ["COMP16412", "Introduction to Programming 2", 1, 10, true],
    ["COMP1ASP", "Careers workshop, Year 1 Computer Science", 1, 0, true],

    ["COMP23311", "Software Engineering 1", 2, 10, true],
    ["COMP23412", "Software Engineering 2", 2, 10, true],
    ["COMP26020", "Programming Languages & Paradigms", 2, 20, true],
    ["COMP26120", "Algorithms and Data Structures", 2, 20, true],
    ["COMP2ASP", "Managing My Future – Y2 Computer Science", 2, 0, true],
    ["COMP2CARS", "COMP - Careers Yr 2", 2, 0, true],
    ["COMP21111", "Logic and Modelling", 2, 10, false],
    ["COMP22111", "Processor Microarchitecture", 2, 10, false],
    ["COMP22712", "Microcontrollers", 2, 10, false],
    ["COMP23111", "Database Systems", 2, 10, false],
    ["COMP24011", "Introduction to AI", 2, 10, false],
    ["COMP24112", "Machine Learning", 2, 10, false],
    ["COMP24412", "Knowledge Based AI", 2, 10, false],
    ["COMP25212", "System Architecture", 2, 10, false],
    ["COMP27112", "Introduction to Visual Computing", 2, 10, false],
    ["COMP28112", "Distributed Systems", 2, 10, false],
    ["MCEL10001", "Exploring Enterprise", 2, 10, false],
    ["MCEL10002", "Entrepreneurial Skills", 2, 10, false],
    ["MCEL10022", "Exploring Enterprise", 2, 10, false],

    ["COMP30040", "Third Year Project Laboratory", 3, 40, true],
    ["COMP31311", "Giving Meaning to Programs", 3, 10, false],
    ["COMP32211", "Implementing System-on-Chip Designs", 3, 10, false],
    ["COMP32412", "The Internet of Things: Architectures and Applications", 3, 10, false],
    ["COMP33312", "Agile Software Pipelines", 3, 10, false],
    ["COMP33511", "User Experience", 3, 10, false],
    ["COMP34111", "AI and Games", 3, 10, false],
    ["COMP34212", "Cognitive Robotics", 3, 10, false],
    ["COMP34312", "Mathematical Topics in Machine Learning", 3, 10, false],
    ["COMP34612", "Computational Game Theory", 3, 10, false],
    ["COMP34711", "Natural Language Processing", 3, 10, false],
    ["COMP34812", "Natural Language Understanding", 3, 10, false],
    ["COMP35112", "Chip Multiprocessors", 3, 10, false],
    ["COMP36111", "Algorithms and Complexity", 3, 10, false],
    ["COMP36212", "Mathematical Systems and Computation", 3, 10, false],
    ["COMP37111", "Graphics & Virtual Environments", 3, 10, false],
    ["COMP37212", "Computer Vision", 3, 10, false],
    ["COMP38311", "Advanced Distributed Systems", 3, 10, false],
    ["COMP38412", "Cybersecurity: Principles and Secure Software Systems", 3, 10, false],
    ["COMP39112", "Quantum Computing", 3, 10, false],
    ["EEEN31001", "Independent Study and Technical Explanations", 3, 10, false],
    ["MCEL30031", "Enterprise Management for Computer Scientists", 3, 10, false],
    ["MCEL30032", "Managing Finance in Enterprises for Computer Scientists", 3, 10, false]
  ];

  // module -> list of modules it requires. "listed" = recorded by the University (2021); others are examples.
  const LISTED = new Set(["COMP24112>COMP24011", "COMP24412>COMP24011"]);
  const PREREQS = {
    COMP23311: ["COMP16412"],
    COMP23412: ["COMP23311"],
    COMP26020: ["COMP16412"],
    COMP26120: ["COMP16412", "COMP11212"],
    COMP21111: ["COMP11212"],
    COMP22111: ["COMP12111", "COMP15111"],
    COMP22712: ["COMP12111"],
    COMP23111: ["COMP13212"],
    COMP24011: ["COMP16412"],
    COMP24112: ["COMP24011", "COMP11120"],
    COMP24412: ["COMP24011"],
    COMP25212: ["COMP15111"],
    COMP27112: ["COMP11120"],
    COMP28112: ["COMP15212"],
    COMP31311: ["COMP26020"],
    COMP32211: ["COMP22111"],
    COMP32412: ["COMP22712"],
    COMP33312: ["COMP23412"],
    COMP34111: ["COMP24011"],
    COMP34212: ["COMP24011"],
    COMP34312: ["COMP24112"],
    COMP34711: ["COMP24112"],
    COMP34812: ["COMP34711"],
    COMP35112: ["COMP25212"],
    COMP36111: ["COMP26120"],
    COMP36212: ["COMP11120"],
    COMP37111: ["COMP27112"],
    COMP37212: ["COMP27112"],
    COMP38311: ["COMP28112"],
    COMP38412: ["COMP28112"],
    COMP39112: ["COMP11120"]
  };

  const MODULES = CATALOGUE.map(([code, name, year, credits, core]) => ({ code, name, year, credits, core, requires: PREREQS[code] || [] }));
  const BY_CODE = new Map(MODULES.map(m => [m.code, m]));
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const isListed = (mod, req) => LISTED.has(mod + ">" + req);

  // ---------- state ----------
  const realYear = parseInt(String(window.SPOT_DEMO?.student?.year || "").replace(/\D/g, ""), 10);
  const S = {
    open: false,
    currentYear: realYear === 2 ? 2 : 1, // years with something left to plan
    tab: null,
    q: "",
    focus: null, // module whose prerequisites are highlighted
    planned: new Set()
  };
  try {
    const saved = JSON.parse(localStorage.getItem(STORE) || "{}");
    if (Array.isArray(saved.planned)) S.planned = new Set(saved.planned.filter(c => BY_CODE.has(c) && !BY_CODE.get(c).core));
    if (saved.currentYear === 1 || saved.currentYear === 2) S.currentYear = saved.currentYear;
  } catch (_) { /* storage unavailable */ }
  const persist = () => {
    try { localStorage.setItem(STORE, JSON.stringify({ planned: [...S.planned], currentYear: S.currentYear })); } catch (_) {}
  };
  const futureYears = () => [1, 2, 3].filter(y => y > S.currentYear);
  const activeTab = () => (futureYears().includes(S.tab) ? S.tab : futureYears()[0]);

  // ---------- dependency logic ----------
  const isTaken = m => m.year <= S.currentYear;

  // Every prerequisite (direct and indirect) of `code`, with depth.
  function chain(code) {
    const out = new Map();
    const walk = (c, depth, seen) => {
      (BY_CODE.get(c)?.requires || []).forEach(r => {
        if (seen.has(r) || !BY_CODE.has(r)) return;
        if (!out.has(r) || out.get(r) > depth) out.set(r, depth);
        walk(r, depth + 1, new Set([...seen, r]));
      });
    };
    walk(code, 1, new Set([code]));
    return out;
  }

  // Optional future modules pulled into the plan because a planned module needs them: code -> Set(of dependants)
  function autoAdded() {
    const out = new Map();
    S.planned.forEach(p => chain(p).forEach((_, r) => {
      const m = BY_CODE.get(r);
      if (isTaken(m) || m.core || S.planned.has(r)) return;
      if (!out.has(r)) out.set(r, new Set());
      out.get(r).add(p);
    }));
    // record every planned module that ultimately needs r
    out.forEach((deps, r) => S.planned.forEach(p => { if (chain(p).has(r)) deps.add(p); }));
    return out;
  }

  // Every prerequisite of every planned module (any year, incl. taken/core): code -> Set(planned dependants)
  function planPrereqs() {
    const out = new Map();
    S.planned.forEach(p => chain(p).forEach((_, r) => {
      if (S.planned.has(r)) return;
      if (!out.has(r)) out.set(r, new Set());
      out.get(r).add(p);
    }));
    return out;
  }
  const forList = set => [...set].sort().map(esc).join(", ");

  function status(code, auto) {
    const m = BY_CODE.get(code);
    if (m.year < S.currentYear) return { ok: true, label: "Already taken · Year " + m.year };
    if (m.year === S.currentYear) return { ok: true, label: "Taking now · Year " + m.year };
    if (m.core) return { ok: true, label: "Core module · Year " + m.year };
    if (S.planned.has(code)) return { ok: true, label: "In your plan · Year " + m.year };
    if (auto.has(code)) return { ok: true, label: "Added to your plan automatically" };
    return { ok: false, label: "Not in your plan · Year " + m.year };
  }

  // ---------- rendering ----------
  const yearCredits = (y, auto) => MODULES.filter(m => m.year === y && (m.core || S.planned.has(m.code) || auto.has(m.code))).reduce((t, m) => t + m.credits, 0);

  function chip(m, hl, pp) {
    const role = hl.has(m.code), covers = pp.get(m.code);
    const flag = role ? '<span class="fp-chip-flag">Prerequisite</span>'
      : covers ? '<span class="fp-chip-flag fp-chip-flag-ok">✓ Prerequisite for ' + forList(covers) + "</span>" : "";
    return '<button type="button" class="fp-chip' + (role ? " is-prereq" : covers ? " is-covered" : "") + (S.focus === m.code ? " is-focus" : "") + '" data-fp-focus="' + esc(m.code) + '" aria-pressed="' + (S.focus === m.code) + '">' +
      '<span class="course-code">' + esc(m.code) + "</span> " + esc(m.name) + flag + "</button>";
  }

  function card(m, hl, auto, pp) {
    const planned = S.planned.has(m.code), isAuto = auto.has(m.code), focus = S.focus === m.code, prereq = hl.has(m.code), covers = pp.get(m.code);
    const cls = ["card", "fp-card", planned && "is-planned", isAuto && "is-auto", focus && "is-focus", prereq && "is-prereq"].filter(Boolean).join(" ");
    let tag = "";
    if (prereq) tag = '<span class="fp-tag fp-tag-prereq">Prerequisite for ' + esc(S.focus) + "</span>";
    else if (isAuto) tag = '<span class="fp-tag fp-tag-auto">✓ Prerequisite · auto-selected</span>';
    else if (m.core && covers) tag = '<span class="fp-tag fp-tag-auto">Core · prerequisite</span>';
    else if (m.core) tag = '<span class="fp-tag">Core</span>';
    else if (planned) tag = '<span class="fp-tag fp-tag-plan">✓ Planned</span>';
    const forLine = covers && !prereq ? '<span class="fp-for">Prerequisite for ' + forList(covers) + "</span>" : "";
    const reqText = m.requires.length ? m.requires.length + " prerequisite" + (m.requires.length > 1 ? "s" : "") : "No prerequisites listed";
    const action = m.core
      ? '<span class="fp-muted">Everyone takes this</span>'
      : isAuto ? '<span class="fp-muted">Selected for you as a prerequisite</span>'
      : '<button type="button" class="text-link" data-fp-plan="' + esc(m.code) + '">' + (planned ? "Remove from plan" : "+ Plan this module") + "</button>";
    return '<article class="' + cls + '">' +
      '<button type="button" class="fp-card-main" data-fp-focus="' + esc(m.code) + '" aria-pressed="' + focus + '" aria-label="' + esc(m.code + " " + m.name + ": show prerequisites") + '">' +
      '<span class="fp-card-top"><span class="course-code">' + esc(m.code) + "</span>" + tag + "</span>" +
      "<h3>" + esc(m.name) + "</h3>" + forLine +
      "<p>" + m.credits + " credits · " + reqText + "</p></button>" +
      '<div class="fp-card-footer">' + action + "</div></article>";
  }

  function focusPanel(hl, auto) {
    if (!S.focus) return '<div class="fp-focus-panel fp-focus-empty" aria-live="polite">Select any module to highlight the modules you need first.</div>';
    const m = BY_CODE.get(S.focus);
    const rows = [...hl.entries()].sort((a, b) => a[1] - b[1] || BY_CODE.get(a[0]).year - BY_CODE.get(b[0]).year).map(([code, depth]) => {
      const r = BY_CODE.get(code), st = status(code, auto);
      const via = depth > 1 ? '<small>Needed by an earlier prerequisite</small>' : "";
      return '<li class="' + (st.ok ? "is-ok" : "is-missing") + '"><span class="fp-dot" aria-hidden="true">' + (st.ok ? "✓" : "!") + "</span>" +
        '<div><button type="button" class="fp-link" data-fp-focus="' + esc(code) + '"><span class="course-code">' + esc(code) + "</span> " + esc(r.name) + "</button>" + via + "</div>" +
        '<span class="fp-status">' + esc(st.label) + "</span>" +
        (!st.ok ? '<button type="button" class="text-link" data-fp-plan="' + esc(code) + '">+ Add</button>' : "") + "</li>";
    }).join("");
    const missing = [...hl.keys()].filter(c => !status(c, auto).ok).length;
    const listed = m.requires.filter(r => isListed(m.code, r));
    const summary = !hl.size ? "No prerequisites are listed for this module."
      : missing ? missing + " prerequisite" + (missing > 1 ? "s aren't" : " isn't") + " covered yet."
      : "You're covered for every prerequisite.";
    const planBtn = m.core || isTaken(m) ? "" : '<button type="button" class="button" data-fp-plan="' + esc(m.code) + '">' + (S.planned.has(m.code) ? "Remove from plan" : "Plan this module") + "</button>";
    return '<section class="fp-focus-panel" aria-live="polite"><div class="fp-focus-head"><div><p class="eyebrow">Prerequisites · Year ' + m.year + "</p><h2>" + esc(m.code) + " · " + esc(m.name) + "</h2><p>" + summary + "</p></div>" +
      '<div class="fp-focus-actions">' + planBtn + '<button type="button" class="text-link" data-fp-clear>Clear</button></div></div>' +
      (rows ? '<ol class="fp-prereq-list">' + rows + "</ol>" : "") +
      (hl.size ? '<p class="fp-source-line">' + (listed.length ? "Direct prerequisite " + listed.map(esc).join(", ") + " was recorded in the University's 2021 course list. Others are examples." : "Example prerequisite links. Confirm with the University.") + "</p>" : "") +
      "</section>";
  }

  function plan(auto) {
    const years = futureYears();
    const body = years.map(y => {
      const mods = MODULES.filter(m => m.year === y && !m.core && (S.planned.has(m.code) || auto.has(m.code)));
      const credits = yearCredits(y, auto), coreCredits = MODULES.filter(m => m.year === y && m.core).reduce((t, m) => t + m.credits, 0);
      const pct = Math.min(100, Math.round(credits / YEAR_CREDITS * 100));
      return '<div class="fp-plan-year"><div class="fp-plan-year-head"><h3>Year ' + y + '</h3><span class="' + (credits > YEAR_CREDITS ? "fp-over" : "") + '">' + credits + " / " + YEAR_CREDITS + ' credits</span></div>' +
        '<div class="fp-meter" role="img" aria-label="' + credits + " of " + YEAR_CREDITS + ' credits"><span style="width:' + pct + '%"></span></div>' +
        '<p class="fp-core-line">Core modules: ' + coreCredits + " credits, included automatically</p>" +
        (mods.length ? mods.map(m => {
          const isAuto = auto.has(m.code);
          const why = isAuto ? '<small class="fp-why">Needed for ' + [...auto.get(m.code)].map(esc).join(", ") + "</small>" : "";
          return '<div class="fp-plan-row' + (isAuto ? " is-auto" : "") + '"><button type="button" class="fp-link" data-fp-focus="' + esc(m.code) + '"><span class="course-code">' + esc(m.code) + "</span> " + esc(m.name) + "</button>" + why +
            '<span class="fp-plan-meta">' + m.credits + " cr</span>" +
            (isAuto ? '<span class="fp-tag fp-tag-auto">Auto-added</span>' : '<button type="button" class="text-link" data-fp-plan="' + esc(m.code) + '">Remove</button>') + "</div>";
        }).join("") : '<p class="fp-empty">No optional modules planned for Year ' + y + " yet.</p>") + "</div>";
    }).join("");
    return '<section class="fp-plan"><div class="fp-section-head"><h2 class="section-title">My plan</h2>' + (S.planned.size ? '<button type="button" class="text-link" data-fp-reset>Clear plan</button>' : "") + "</div>" + body + "</section>";
  }

  function render() {
    const root = document.getElementById("content");
    if (!root || !S.open) return;
    const hl = S.focus ? chain(S.focus) : new Map();
    const auto = autoAdded();
    const pp = planPrereqs();
    const tab = activeTab();
    const q = S.q.trim().toLowerCase();
    const list = MODULES.filter(m => m.year === tab && (!q || (m.code + " " + m.name).toLowerCase().includes(q)))
      .sort((a, b) => Number(b.core) - Number(a.core) || a.code.localeCompare(b.code));
    const takenYears = [1, 2, 3].filter(y => y <= S.currentYear);
    // prerequisites that sit in another future-year tab
    const otherTab = [...hl.keys()].map(c => BY_CODE.get(c)).filter(m => !isTaken(m) && m.year !== tab);

    root.innerHTML = '<div class="future-planner">' +
      '<button type="button" class="back-button" data-fp-back>← My courses</button>' +
      '<div class="page-header"><p class="eyebrow">ACADEMIC PLANNING</p><h1 class="page-title">Course planner</h1>' +
      '<p class="subtitle">Browse modules for future years, plan the ones you want, and see which earlier modules you need first.</p></div>' +
      '<div class="fp-notice"><strong>Prototype.</strong> Modules follow the <a href="' + SOURCE + '" target="_blank" rel="noopener noreferrer">published BSc Computer Science course page ↗</a>. Most prerequisite links are examples. Always confirm choices with the University. Your plan is saved in this browser only.</div>' +
      '<div class="fp-toolbar"><div class="fp-seg" role="group" aria-label="Your current year"><span>Planning as</span>' +
      [1, 2].map(y => '<button type="button" class="' + (S.currentYear === y ? "active" : "") + '" aria-pressed="' + (S.currentYear === y) + '" data-fp-year-now="' + y + '">Year ' + y + " student</button>").join("") + "</div></div>" +

      '<section class="fp-taken"><h2 class="fp-label">' + (S.currentYear === 1 ? "You're taking now" : "Taken and taking now") + "</h2>" +
      takenYears.map(y => '<div class="fp-taken-year"><span class="fp-taken-year-label">Year ' + y + (y === S.currentYear ? " · now" : " · done") + '</span><div class="fp-chips">' +
        MODULES.filter(m => m.year === y && m.credits > 0).map(m => chip(m, hl, pp)).join("") + "</div></div>").join("") + "</section>" +

      focusPanel(hl, auto) +

      '<section class="fp-browse"><div class="search-row"><div class="filter-bar" role="tablist" aria-label="Future years">' +
      futureYears().map(y => {
        const n = otherTab.filter(m => m.year === y).length;
        return '<button type="button" role="tab" aria-selected="' + (tab === y) + '" class="filter' + (tab === y ? " active" : "") + '" data-fp-tab="' + y + '">Year ' + y + (n ? ' <span class="fp-tab-badge" title="Prerequisites in this year">' + n + "</span>" : "") + "</button>";
      }).join("") +
      '</div><input class="search" type="search" data-fp-search aria-label="Search modules" placeholder="Search code or module title…" value="' + esc(S.q) + '"></div>' +
      '<div class="course-grid fp-grid">' + (list.length ? list.map(m => card(m, hl, auto, pp)).join("") : '<div class="card empty">No modules match that search.</div>') + "</div></section>" +
      plan(auto) + "</div>";

    const crumb = document.getElementById("breadcrumb-current");
    if (crumb) crumb.textContent = "Course planner";
  }

  function open() {
    S.open = true; S.focus = null; S.q = "";
    render();
    window.scrollTo(0, 0);
  }
  function close() { S.open = false; }

  // Entry card on "My courses"
  function addEntry() {
    const root = document.getElementById("content");
    if (!root || S.open || root.querySelector(".fp-entry")) return;
    if (root.querySelector(".page-title")?.textContent.trim() !== "My courses") return;
    const n = S.planned.size;
    const el = document.createElement("section");
    el.className = "card fp-entry";
    el.innerHTML = '<div><p class="eyebrow">ACADEMIC PLANNING</p><h2 class="section-title">Plan future courses</h2>' +
      "<p>Browse modules for future years, plan the ones you want, and see their prerequisites highlighted." + (n ? " You have " + n + " module" + (n > 1 ? "s" : "") + " planned." : "") + "</p></div>" +
      '<button type="button" class="button" data-fp-open>Open course planner →</button>';
    root.querySelector(".page-header")?.after(el);
  }

  // Any sidebar navigation leaves the planner (capture runs before app.js re-renders).
  document.addEventListener("click", e => { if (S.open && e.target.closest("[data-view]")) close(); }, true);

  document.addEventListener("click", e => {
    const t = e.target;
    if (t.closest("[data-fp-open]")) return open();
    if (!S.open) return;
    if (t.closest("[data-fp-back]")) { close(); document.querySelector('.nav-item[data-view="courses"]')?.click(); return; }
    const yn = t.closest("[data-fp-year-now]");
    if (yn) { S.currentYear = Number(yn.dataset.fpYearNow); S.tab = null; S.planned.forEach(c => { if (BY_CODE.get(c).year <= S.currentYear) S.planned.delete(c); }); persist(); render(); return; }
    const tab = t.closest("[data-fp-tab]");
    if (tab) { S.tab = Number(tab.dataset.fpTab); render(); return; }
    const pl = t.closest("[data-fp-plan]");
    if (pl) {
      const c = pl.dataset.fpPlan;
      if (S.planned.has(c)) { S.planned.delete(c); if (S.focus === c) S.focus = null; }
      else if (!autoAdded().has(c)) { S.planned.add(c); S.focus = c; }
      persist(); render();
      if (S.focus === c) document.querySelector(".fp-focus-panel")?.scrollIntoView({ block: "nearest", behavior: "smooth" });
      return;
    }
    const f = t.closest("[data-fp-focus]");
    if (f) {
      const c = f.dataset.fpFocus;
      S.focus = S.focus === c ? null : c;
      const m = BY_CODE.get(c);
      if (S.focus && !isTaken(m)) S.tab = m.year;
      render();
      if (S.focus) document.querySelector(".fp-focus-panel")?.scrollIntoView({ block: "nearest", behavior: "smooth" });
      return;
    }
    if (t.closest("[data-fp-clear]")) { S.focus = null; render(); return; }
    if (t.closest("[data-fp-reset]")) { if (confirm("Remove every module from your plan?")) { S.planned.clear(); persist(); render(); } }
  });

  document.addEventListener("input", e => {
    if (!S.open || !e.target.matches("[data-fp-search]")) return;
    const pos = e.target.selectionStart;
    S.q = e.target.value;
    render();
    const i = document.querySelector("[data-fp-search]");
    if (i) { i.focus(); i.setSelectionRange(pos, pos); }
  });

  const root = document.getElementById("content");
  if (root) {
    new MutationObserver(() => { if (!S.open) addEntry(); }).observe(root, { childList: true });
    addEntry();
  }
})();
