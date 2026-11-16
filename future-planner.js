/* SPOT — Future Course Planner
 *
 * Opened from "My courses". Left: choose optional modules for future years.
 * Right: "My plan" - each planned module shows the chain of prerequisites it
 * needs, which ones were added automatically, and which you already take.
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

  // ---------- state ----------
  const realYear = parseInt(String(window.SPOT_DEMO?.student?.year || "").replace(/\D/g, ""), 10);
  const S = {
    open: false,
    currentYear: realYear === 2 ? 2 : 1, // years with something left to plan
    tab: null, // future year shown in "Choose modules"
    q: "",
    toast: null, // message after planning a module
    fresh: null, // module just planned (briefly highlighted)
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
  const listNames = codes => {
    const n = [...codes].map(nameOf);
    return n.length <= 2 ? n.join(" and ") : n.slice(0, -1).join(", ") + " and " + n[n.length - 1];
  };

  // Status of a module when it appears inside a prerequisite chain.
  function nodeStatus(m, auto) {
    if (m.year < S.currentYear) return { cls: "done", label: "✓ Already done" };
    if (m.year === S.currentYear) return { cls: "done", label: "✓ You're taking it now" };
    if (m.core) return { cls: "done", label: "✓ Core module · Year " + m.year };
    if (S.planned.has(m.code)) return { cls: "mine", label: "Planned by you · Year " + m.year };
    if (auto.has(m.code)) return { cls: "auto", label: "Added for you · Year " + m.year };
    return { cls: "", label: "Year " + m.year };
  }

  // Prerequisite tree under a planned module. Only modules added for you are expanded further.
  function tree(code, auto, seen) {
    const reqs = BY_CODE.get(code).requires;
    if (!reqs.length) return "";
    return '<ul class="fp-tree">' + reqs.map(r => {
      const m = BY_CODE.get(r), st = nodeStatus(m, auto);
      const expand = st.cls === "auto" && !seen.has(r);
      return '<li class="fp-node is-' + (st.cls || "plain") + '"><div class="fp-node-line"><span class="fp-node-needs">needs</span>' +
        '<span class="fp-node-name">' + esc(m.name) + '</span><span class="fp-node-status">' + esc(st.label) + "</span></div>" +
        (expand ? tree(r, auto, new Set([...seen, r])) : "") + "</li>";
    }).join("") + "</ul>";
  }

  function countAuto(code, auto, seen = new Set()) {
    let n = 0;
    BY_CODE.get(code).requires.forEach(r => {
      if (auto.has(r) && !seen.has(r)) { seen.add(r); n += 1 + countAuto(r, auto, seen); }
    });
    return n;
  }

  function planCard(m, auto) {
    const added = countAuto(m.code, auto);
    return '<article class="fp-plan-card' + (S.fresh === m.code ? " is-fresh" : "") + '">' +
      '<div class="fp-plan-card-head"><div><strong>' + esc(m.name) + "</strong><small>" + esc(m.code) + " · " + m.credits + " credits</small></div>" +
      '<button type="button" class="fp-x" data-fp-toggle="' + esc(m.code) + '" aria-label="Remove ' + esc(m.name) + ' from plan" title="Remove from plan">×</button></div>' +
      (m.requires.length
        ? (added ? '<p class="fp-added-line">We added ' + added + " module" + (added > 1 ? "s" : "") + " you need to take first:</p>" : '<p class="fp-ok-line">You already have everything it needs:</p>') + tree(m.code, auto, new Set([m.code]))
        : '<p class="fp-ok-line">No prerequisites listed.</p>') +
      "</article>";
  }

  function planPanel(auto) {
    const mine = [...S.planned].map(c => BY_CODE.get(c)).sort((a, b) => a.year - b.year || a.code.localeCompare(b.code));
    const autoCount = auto.size;
    let body;
    if (!mine.length) {
      body = '<div class="fp-empty"><strong>Nothing planned yet</strong><p>Pick a module on the left and press <b>Plan</b>. Anything you need to take first gets added here for you.</p></div>';
    } else {
      body = futureYears().map(y => {
        const ms = mine.filter(m => m.year === y);
        const extras = [...auto.keys()].filter(c => BY_CODE.get(c).year === y && !S.planned.has(c));
        if (!ms.length && !extras.length) return "";
        return '<div class="fp-plan-year"><h3>Year ' + y + "</h3>" + ms.map(m => planCard(m, auto)).join("") +
          (extras.length ? '<p class="fp-extra-line"><span class="fp-gold-dot" aria-hidden="true"></span>Also in Year ' + y + " (added for you): " + extras.map(c => esc(nameOf(c))).join(", ") + "</p>" : "") + "</div>";
      }).join("");
    }
    return '<aside class="fp-plan" aria-label="My plan"><div class="fp-panel-head"><h2>My plan</h2>' +
      (mine.length ? "<span>" + mine.length + " chosen" + (autoCount ? " · " + autoCount + " added for you" : "") + "</span>" : "") + "</div>" + body + "</aside>";
  }

  function chooseRow(m, auto) {
    const planned = S.planned.has(m.code), isAuto = auto.has(m.code);
    const needs = m.requires.length ? "Needs " + listNames(m.requires) : "No prerequisites";
    let action;
    if (planned) action = '<button type="button" class="fp-btn is-on" data-fp-toggle="' + esc(m.code) + '" aria-pressed="true">✓ Planned</button>';
    else if (isAuto) action = '<span class="fp-auto-tag">Added for ' + esc(listNames(auto.get(m.code))) + "</span>";
    else action = '<button type="button" class="fp-btn" data-fp-toggle="' + esc(m.code) + '" aria-pressed="false">+ Plan</button>';
    return '<li class="fp-choice' + (planned ? " is-planned" : "") + (isAuto ? " is-auto" : "") + '"><div><strong>' + esc(m.name) + "</strong>" +
      "<small>" + esc(m.code) + " · " + m.credits + " credits · " + esc(needs) + "</small></div>" + action + "</li>";
  }

  function choosePanel(auto) {
    const tab = activeTab(), q = S.q.trim().toLowerCase();
    const list = MODULES.filter(m => m.year === tab && !m.core && (!q || (m.code + " " + m.name).toLowerCase().includes(q)));
    return '<section class="fp-choose" aria-label="Choose modules"><div class="fp-panel-head"><h2>Choose modules</h2></div>' +
      '<div class="fp-choose-bar"><div class="fp-tabs" role="tablist">' +
      futureYears().map(y => '<button type="button" role="tab" aria-selected="' + (tab === y) + '" class="' + (tab === y ? "active" : "") + '" data-fp-tab="' + y + '">Year ' + y + "</button>").join("") +
      '</div><input class="search fp-search" type="search" data-fp-search aria-label="Search modules" placeholder="Search…" value="' + esc(S.q) + '"></div>' +
      '<ul class="fp-choices">' + (list.length ? list.map(m => chooseRow(m, auto)).join("") : '<li class="fp-none">No modules match.</li>') + "</ul>" +
      '<p class="fp-core-note">Core Year ' + tab + " modules are included automatically, so they aren't listed.</p></section>";
  }

  function render() {
    const root = document.getElementById("content");
    if (!root || !S.open) return;
    const auto = autoAdded();
    root.innerHTML = '<div class="future-planner">' +
      '<button type="button" class="back-button" data-fp-back>← My courses</button>' +
      '<div class="fp-header"><div><p class="eyebrow">ACADEMIC PLANNING</p><h1 class="page-title">Course planner</h1>' +
      '<p class="subtitle">Choose modules for next year and beyond. If a module needs others first, we add them to your plan.</p></div>' +
      '<label class="fp-year-select">I\'m in <select data-fp-year-now>' + [1, 2].map(y => '<option value="' + y + '"' + (S.currentYear === y ? " selected" : "") + ">Year " + y + "</option>").join("") + "</select></label></div>" +
      '<div class="fp-layout">' + choosePanel(auto) + planPanel(auto) + "</div>" +
      '<p class="fp-foot">Prototype. Modules follow the <a href="' + SOURCE + '" target="_blank" rel="noopener noreferrer">published BSc Computer Science course page ↗</a>. Most prerequisite links are examples, so confirm with the University. Saved in this browser only.</p>' +
      (S.toast ? '<div class="fp-toast" role="status"><span>' + S.toast + '</span><button type="button" class="fp-x" data-fp-toast-close aria-label="Dismiss">×</button></div>' : "") +
      "</div>";
    const crumb = document.getElementById("breadcrumb-current");
    if (crumb) crumb.textContent = "Course planner";
  }

  let toastTimer;
  function showToast(html, code) {
    S.toast = html; S.fresh = code;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { S.toast = null; S.fresh = null; render(); }, 7000);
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
      "<p>Choose modules for the years ahead and see which ones you need to take first." + (n ? " You have " + n + " module" + (n > 1 ? "s" : "") + " planned." : "") + "</p></div>" +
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
    const tab = t.closest("[data-fp-tab]");
    if (tab) { S.tab = Number(tab.dataset.fpTab); S.q = ""; render(); return; }
    const tg = t.closest("[data-fp-toggle]");
    if (tg) {
      const c = tg.dataset.fpToggle, m = BY_CODE.get(c);
      if (S.planned.has(c)) {
        S.planned.delete(c);
        showToast("Removed <b>" + esc(m.name) + "</b> from your plan.", null);
      } else {
        const before = autoAdded();
        S.planned.add(c);
        const extra = [...autoAdded().keys()].filter(x => !before.has(x));
        showToast("Added <b>" + esc(m.name) + "</b> to Year " + m.year + "." +
          (extra.length ? " We also added " + extra.length + " module" + (extra.length > 1 ? "s" : "") + " you need first: " + esc(listNames(extra)) + "." : ""), c);
      }
      persist(); render();
      document.querySelector('[data-fp-toggle="' + c + '"]')?.focus({ preventScroll: true });
    }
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
