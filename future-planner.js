/* SPOT — Future Course Planner
 *
 * Opened from "My courses". Browse optional modules by year and press Plan.
 * The module goes into "My plan" under its year, and any prerequisites it
 * needs are added to their own year, labelled "Prerequisite for ...".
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

  // Semester comes from the unit code's last digit (University convention): 1 = Semester 1, 2 = Semester 2, 0 = full year.
  const semesterOf = code => ({ "1": 1, "2": 2, "0": 0 })[code.slice(-1)] ?? null;
  const MODULES = CATALOGUE.map(([code, name, year, credits, core]) => ({ code, name, year, credits, core, semester: semesterOf(code), requires: PREREQS[code] || [] }));
  const BY_CODE = new Map(MODULES.map(m => [m.code, m]));
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  // ---------- state ----------
  const realYear = parseInt(String(window.SPOT_DEMO?.student?.year || "").replace(/\D/g, ""), 10);
  const S = {
    open: false,
    currentYear: realYear === 2 ? 2 : 1, // years with something left to plan
    tab: null, // future year shown in "Choose modules"
    q: "",
    toast: null, // message after planning a module
    fresh: null, // module just planned (briefly highlighted)
    all: true, // show the whole module list
    wiggle: new Set(), // years that just went over the credit limit (animate once)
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





  // ---------- rendering ----------
  const nameOf = code => BY_CODE.get(code)?.name || code;
  const activeTab = () => (futureYears().includes(S.tab) ? S.tab : futureYears()[0]);
  const joinNames = codes => {
    const n = [...codes].map(nameOf);
    return n.length <= 2 ? n.join(" and ") : n.slice(0, -1).join(", ") + " and " + n[n.length - 1];
  };
  const inPlan = (code, auto) => S.planned.has(code) || auto.has(code);
  // Modules in the plan that directly need `code` (so "Machine Learning" is a prerequisite for "NLP", not for everything above it).
  const neededBy = (code, auto) => MODULES.filter(m => inPlan(m.code, auto) && m.requires.includes(code)).map(m => m.code);

  // Two catalogue entries share a title (e.g. "Exploring Enterprise"); show the code only for those.
  const DUP = new Set(MODULES.filter((m, i) => MODULES.some((o, j) => j !== i && o.name === m.name)).map(m => m.code));
  const label = m => esc(m.name) + (DUP.has(m.code) ? ' <span class="fp-dup">' + esc(m.code) + "</span>" : "");

  function planRow(m, auto) {
    if (m.core) return '<li class="fp-pitem is-core"><span class="fp-pitem-name">' + label(m) + '</span><span class="fp-core-tag">Core</span><span class="fp-pitem-cr">' + m.credits + " cr</span></li>";
    if (S.planned.has(m.code)) {
      return '<li class="fp-pitem is-mine' + (S.fresh === m.code ? " is-fresh" : "") + '"><span class="fp-pitem-name">' + label(m) + "</span>" +
        '<span class="fp-pitem-cr">' + m.credits + " cr</span>" +
        '<button type="button" class="fp-pitem-x" data-fp-toggle="' + esc(m.code) + '" aria-label="Remove ' + esc(m.name) + '" title="Remove">×</button></li>';
    }
    return '<li class="fp-pitem is-auto"><div class="fp-pitem-name">' + label(m) + '<div class="fp-pre-for"><span>Required for:</span><ul class="fp-required-list">' + neededBy(m.code, auto).map(code => '<li>' + esc(BY_CODE.get(code).name) + '</li>').join('') + '</ul></div></div><span class="fp-pre-tag">Pre-req</span>' +
      '<span class="fp-pitem-cr">' + m.credits + " cr</span>" +
      '<button type="button" class="fp-pitem-x" data-fp-remove="' + esc(m.code) + '" aria-label="Remove ' + esc(m.name) + ' and the modules that need it" title="Remove (also removes modules that need it)">×</button></li>';
  }


  const yearCredits = (y, auto) => MODULES.filter(m => m.year === y && (m.core || inPlan(m.code, auto))).reduce((t, m) => t + m.credits, 0);

  // Core modules are counted in the credits, so show them (quietly) to make the total add up.
  // One quiet line explaining the core credits that are already counted.
  function coreNote(y) {
    const core = MODULES.filter(m => m.year === y && m.core && m.credits > 0);
    if (!core.length) return "";
    const cr = core.reduce((t, m) => t + m.credits, 0);
    const what = core.length + (core.length === 1 ? " core module" : " core modules");
    return '<p class="fp-core-note" title="' + esc(core.map(m => m.name).join(", ")) + '">Includes ' + esc(what) + " (" + cr + " cr)" + "</p>";
  }

  const CAL_ICON = '<svg class="fp-cal" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3.5" y="5" width="17" height="15.5" rx="2.5"/><path d="M3.5 9.5h17M8 3v4M16 3v4M8 13h.01M12 13h.01M16 13h.01M8 16.5h.01M12 16.5h.01"/></svg>';

  // Credit ring: fills with the year's credits (core included); orange when over 120.
  function creditRing(credits, y) {
    const r = 30, c = 2 * Math.PI * r, pct = Math.min(1, credits / YEAR_CREDITS), over = credits > YEAR_CREDITS;
    return '<div class="fp-ring' + (over ? " is-over" : "") + (S.wiggle.has(y) ? " is-wiggle" : "") + '" role="img" aria-label="' + credits + " of " + YEAR_CREDITS + ' credits">' +
      '<svg viewBox="0 0 76 76"><circle class="fp-ring-track" cx="38" cy="38" r="' + r + '"/><circle class="fp-ring-fill" cx="38" cy="38" r="' + r + '" stroke-dasharray="' + (c * pct).toFixed(1) + " " + c.toFixed(1) + '"/></svg>' +
      '<span class="fp-ring-text"><b>' + credits + "/" + YEAR_CREDITS + "</b><small>" + (over ? "too many" : "credits") + "</small></span></div>";
  }

  // My plan shows only the year selected at the top of the page.
  function plan(auto, y) {
    const mods = MODULES.filter(m => m.year === y && (m.core || inPlan(m.code, auto)))
      .sort((a, b) => (a.semester ?? 9) - (b.semester ?? 9) || a.code.localeCompare(b.code));
    const credits = yearCredits(y, auto);
    const fullYearCredits = mods.filter(m => (m.semester ?? 0) === 0).reduce((t,m) => t + m.credits, 0);
    const loads = [1,2].map(sem => mods.filter(m => m.semester === sem).reduce((t,m) => t + m.credits, 0) + fullYearCredits / 2);
    const sems = [[1, "Semester 1"], [2, "Semester 2"], [0, "Full year"]].map(([sem, name]) => {
      const inSem = mods.filter(m => (m.semester ?? 0) === sem);
      if (!inSem.length && sem === 0) return "";
      const cr = inSem.reduce((t, m) => t + m.credits, 0);
      const load = sem ? loads[sem-1] : cr;
      const totalLabel = sem ? load + " / 60 cr" : cr + " credits";
      const loadHint = sem ? ' title="Estimated semester load, including half of year-long credits"' : "";
      const warning = sem && load >= 60 ? '<p class="fp-sem-load-note' + (load > 60 ? ' is-over' : '') + '">' + (load > 60 ? 'Above usual credit target · review choices' : 'Usual credit target reached') + '</p>' : "";
      return '<details class="fp-psem" open><summary><h3>' + CAL_ICON + "<span>" + name + "</span><small" + loadHint + ">" + totalLabel + "</small></h3>" + warning + "</summary>" + '<ul class="fp-plist">' + inSem.map(m => planRow(m, auto)).join("") + "</ul></details>";
    }).join("");
    return '<section class="fp-plan fp-plan-v2" aria-label="My Year ' + y + ' plan">' +
      '<div class="fp-pv2-head"><div><h2>My Year ' + y + " plan</h2>" + coreNote(y) + "</div>" + creditRing(credits, y) + "</div>" +
      (mods.length ? sems : '<p class="fp-pv2-empty">' + CAL_ICON + "<span>Nothing planned for Year " + y + " yet. Press <b>Plan</b> on a module to add it.</span></p>") +
      (S.planned.size ? '<div class="fp-pv2-foot"><button type="button" class="text-link" data-fp-reset>Clear plan</button></div>' : "") +
      "</section>";
  }


  const SHOW = 3; // one row of cards per semester before "Show all"

  // Option B "airy" card: code, serif title, one "Needs ..." line, Plan button.
  function moduleCard(m, auto) {
    const mine = S.planned.has(m.code), isAuto = auto.has(m.code);
    let action;
    if (mine) action = '<button type="button" class="fp-btn is-on" data-fp-toggle="' + esc(m.code) + '" aria-pressed="true">Planned</button>';
    else if (isAuto) action = '<span class="fp-auto-status">Auto-added</span>';
    else action = '<button type="button" class="fp-btn" data-fp-toggle="' + esc(m.code) + '" aria-pressed="false">Plan</button>';
    const reqs = m.requires.map(r => {
      const rm = BY_CODE.get(r);
      return { rm, status: inPlan(r, auto) ? "planned" : isTaken(rm) ? "taken" : rm.core ? "planned" : "missing", have: isTaken(rm) || rm.core || inPlan(r, auto), when: "Year " + rm.year + (rm.semester === 0 ? ", full year" : rm.semester ? ", Semester " + rm.semester : "") };
    });
    // Quiet when covered, one small gold pill when missing.
    const missing = reqs.filter(x => !x.have).length;
    const needs = reqs.length
      ? '<details class="fp-req-details"><summary' + (missing ? ' class="is-missing"' : '') + '>Prerequisites (' + reqs.length + ')' + (missing ? ' · ' + missing + ' to add' : '') + '</summary><div class="fp-pq">' + reqs.map(x => x.status === "taken"
          ? '<span class="fp-pq-ok"><span class="fp-req-symbol is-covered" aria-label="Taken or currently studying"><svg viewBox="0 0 20 20" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="m4.5 10 3.5 3.5 7.5-7.5"/></svg></span><span class="fp-req-name">' + esc(x.rm.name) + '</span></span>'
          : x.status === "planned" ? '<span class="fp-pq-ok"><span class="fp-req-symbol is-planned" aria-label="Planned, not yet taken"><svg viewBox="0 0 20 20" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><circle cx="10" cy="10" r="6.5"/><path d="M10 6v4l2.5 1.5"/></svg></span><span class="fp-req-name">' + esc(x.rm.name) + '</span></span>'
          : '<span class="fp-pq-warn"><span class="fp-req-symbol is-unselected" aria-label="Not yet chosen"><svg viewBox="0 0 20 20" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><circle cx="10" cy="10" r="6.5"/></svg></span><span class="fp-req-name">' + esc(x.rm.name) + "</span></span>").join("") + "</div></details>"
      : '<p class="fp-no-req">No prerequisites</p>';
    return '<li class="fp-acard' + (mine ? " is-mine" : "") + (isAuto ? " is-auto" : "") + '">' +
      '<span class="fp-acard-code">' + esc(m.code) + " · " + m.credits + " cr</span>" +
      '<h3 class="fp-acard-title">' + esc(m.name) + "</h3>" + '<div class="fp-desktop-req">' + needs.replace(/<summary[\s\S]*?<\/summary>/, '').replace(/<details[^>]*>/, '').replace('</details>', '') + '</div><div class="fp-mobile-req">' + needs + '</div>' +
      '<div class="fp-acard-foot">' + action + "</div></li>";
  }

  // Browse modules: "Semester 1" label + cards, thin divider, "Semester 2" label + cards.
  function semesterColumns(list, auto, q) {
    if (!list.length) return '<p class="fp-none">No modules match.</p>';
    const groups = [[1, "Semester 1"], [2, "Semester 2"], [0, "Full year"]]
      .map(([sem, name]) => [name, list.filter(m => (m.semester ?? 0) === sem)])
      .filter(([, ms]) => ms.length);
    const limited = !S.all && !q;
    const hidden = limited ? groups.reduce((t, [, ms]) => t + Math.max(0, ms.length - SHOW), 0) : 0;
    return groups.map(([name, ms]) =>
      '<section class="fp-asec" aria-label="' + name + '"><h3 class="fp-asec-title">' + name + "<span>" + ms.length + " module" + (ms.length > 1 ? "s" : "") + "</span></h3>" +
      '<div class="fp-column-head" aria-hidden="true"><span>Module</span><span>Prerequisites</span><span></span></div><ul class="fp-agrid">' + (limited ? ms.slice(0, SHOW) : ms).map(m => moduleCard(m, auto)).join("") + "</ul></section>").join("") +
      (hidden || (S.all && !q) ? '<button type="button" class="fp-more" data-fp-more>' + (S.all ? "Show fewer" : "Show all " + list.length + " modules") + "</button>" : "");
  }

  function render() {
    const root = document.getElementById("content");
    if (!root || !S.open) return;
    const auto = autoAdded();
    const tab = activeTab(), q = S.q.trim().toLowerCase();
    const list = MODULES.filter(m => m.year === tab && !m.core && (!q || (m.code + " " + m.name).toLowerCase().includes(q)));
    root.innerHTML = '<div class="future-planner">' +
      '<button type="button" class="back-button" data-fp-back>← My courses</button>' +
      '<div class="fp-header"><div><p class="eyebrow">ACADEMIC PLANNING</p><h1 class="page-title">Course planner</h1>' +
      '<p class="subtitle">Plan a module and its prerequisites are added for you.</p></div>' +
      '<div class="fp-header-tools"><input class="search fp-search" type="search" data-fp-search aria-label="Search Year ' + tab + ' modules" placeholder="Search modules…" value="' + esc(S.q) + '"><label class="fp-year-select">I\'m in <select data-fp-year-now>' + [1, 2].map(y => '<option value="' + y + '"' + (S.currentYear === y ? " selected" : "") + ">Year " + y + "</option>").join("") + "</select></label>" +
      '<div class="fp-years" role="tablist" aria-label="Year to plan">' +
      futureYears().map(y => {
        const cr = yearCredits(y, auto), over = cr > YEAR_CREDITS;
        return '<button type="button" role="tab" aria-selected="' + (tab === y) + '" class="fp-year-tab' + (tab === y ? " active" : "") + '" data-fp-tab="' + y + '">Year ' + y +
          '<span class="fp-cr' + (over ? " is-over" : "") + (S.wiggle.has(y) && tab !== y ? " is-wiggle" : "") + '">' + cr + "/" + YEAR_CREDITS + " cr</span></button>";
      }).join("") + "</div></div></div>" +
      '<div class="fp-layout">' +
      '<section class="fp-browse" aria-label="Year ' + tab + ' modules"><div class="fp-browse-head"><h2>Year ' + tab + " modules</h2>" +
      '</div>' +
      '<div class="fp-status-key" aria-label="Prerequisite status key"><span><b class="is-covered">✓</b> Taken / current</span><span><b class="is-planned">◷</b> Planned</span><span><b>○</b> Unselected</span></div>' + semesterColumns(list, auto, q) +
      '</section>' + plan(auto, tab) + '</div><p class="fp-foot"><a href="' + SOURCE + '" target="_blank" rel="noopener noreferrer">Course page ↗</a></p>' +
      (S.toast ? '<div class="fp-toast" role="status"><div class="fp-toast-content">' + S.toast + '</div><button type="button" class="fp-x" data-fp-toast-close aria-label="Dismiss">×</button></div>' : "") +
      "</div>";
    const crumb = document.getElementById("breadcrumb-current");
    if (crumb) crumb.textContent = "Course planner";
  }

  // Remove a module from the plan. Anything planned that needs it (directly or indirectly) is removed too.
  function removeModule(c) {
    const m = BY_CODE.get(c);
    const dependants = [...S.planned].filter(p => p !== c && chain(p).has(c));
    S.planned.delete(c);
    dependants.forEach(p => S.planned.delete(p));
    showToast("Removed <b>" + esc(m.name) + "</b> from your plan." +
      (dependants.length ? " <b>" + esc(joinNames(dependants)) + "</b> " + (dependants.length > 1 ? "were" : "was") + " also removed because " + (dependants.length > 1 ? "they need " : "it needs ") + esc(m.name) + "." : ""), null);
  }

  let toastTimer;
  function showToast(html, code) {
    S.toast = html; S.fresh = code;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { S.toast = null; S.fresh = null; if (S.open) render(); }, 6000);
  }

  function open() { S.open = true; S.q = ""; S.toast = null; S.fresh = null; render(); window.scrollTo(0, 0); }
  function close() { S.open = false; S.toast = null; clearTimeout(toastTimer); }

  // Entry card on "My courses"
  function addEntry() {
    const root = document.getElementById("content");
    if (!root || S.open || root.querySelector(".fp-entry")) return;
    if (root.querySelector(".page-title")?.textContent.trim() !== "My courses") return;
    const n = S.planned.size;
    const el = document.createElement("section");
    el.className = "card fp-entry";
    el.innerHTML = '<div><p class="eyebrow">ACADEMIC PLANNING</p><h2 class="section-title">Plan future courses</h2>' +
      "<p>Choose modules for the years ahead. Their prerequisites are added for you." + (n ? " You have " + n + " module" + (n > 1 ? "s" : "") + " planned." : "") + "</p></div>" +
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
    if (t.closest("[data-fp-toast-close]")) { S.toast = null; S.fresh = null; render(); return; }
    if (t.closest("[data-fp-reset]")) { if (confirm("Remove everything from your plan?")) { S.planned.clear(); S.toast = null; persist(); render(); } return; }
    const tab = t.closest("[data-fp-tab]");
    if (tab) { S.tab = Number(tab.dataset.fpTab); S.q = ""; S.all = true; render(); return; }
    if (t.closest("[data-fp-more]")) { S.all = !S.all; render(); return; }
    const rmBtn = t.closest("[data-fp-remove]");
    if (rmBtn) { removeModule(rmBtn.dataset.fpRemove); persist(); render(); return; }
    const tg = t.closest("[data-fp-toggle]");
    if (!tg) return;
    const c = tg.dataset.fpToggle, m = BY_CODE.get(c);
    if (S.planned.has(c)) {
      removeModule(c);
    } else {
      const before = autoAdded();
      const credBefore = new Map(futureYears().map(y => [y, yearCredits(y, before)]));
      S.planned.add(c);
      const after = autoAdded();
      const extra = [...after.keys()].filter(x => !before.has(x));
      // Wiggle every year that gained credits and is over the limit.
      const over = futureYears().filter(y => yearCredits(y, after) > YEAR_CREDITS && yearCredits(y, after) > credBefore.get(y));
      S.wiggle = new Set(over);
      showToast('<span class="fp-toast-part"><b>' + esc(m.name) + '</b> added to Year ' + m.year + '.</span>' +
        (extra.length ? '<div class="fp-toast-part is-auto"><span>Prerequisites added automatically:</span><ul class="fp-toast-prereqs">' + extra.map(code => '<li><b>' + esc(BY_CODE.get(code).name) + '</b><span> · Year ' + BY_CODE.get(code).year + '</span></li>').join('') + '</ul></div>' : '') +
        over.map(y => '<span class="fp-toast-part">Year ' + y + ' is over ' + YEAR_CREDITS + ' credits.</span>').join(''), c);
    }
    persist(); render(); S.wiggle = new Set();
    document.querySelector('.fp-agrid [data-fp-toggle="' + c + '"]')?.focus({ preventScroll: true });
  });

  document.addEventListener("change", e => {
    if (!S.open || !e.target.matches("[data-fp-year-now]")) return;
    S.currentYear = Number(e.target.value); S.tab = null; S.toast = null;
    S.planned.forEach(c => { if (BY_CODE.get(c).year <= S.currentYear) S.planned.delete(c); });
    persist(); render();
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
