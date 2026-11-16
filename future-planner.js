/* SPOT — Future Course Planner
 *
 * Opened from "My courses". A roadmap of Year 1 | Year 2 | Year 3 columns:
 * students add modules to future years, missing prerequisites are added for
 * them, and clicking any module highlights its prerequisite chain.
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
    picker: null, // year whose "Add module" list is open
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



  // ---------- rendering: roadmap ----------
  const yearCredits = (y, auto) => MODULES.filter(m => m.year === y && (m.core || S.planned.has(m.code) || auto.has(m.code))).reduce((t, m) => t + m.credits, 0);
  const shortName = code => BY_CODE.get(code)?.name || code;

  function row(m, ctx) {
    const { hl, auto, pp } = ctx;
    const sel = S.focus === m.code, pre = hl.has(m.code), dim = S.focus && !sel && !pre;
    const planned = S.planned.has(m.code), isAuto = auto.has(m.code);
    let side = "";
    if (planned) side = '<button type="button" class="fp-x" data-fp-remove="' + esc(m.code) + '" aria-label="Remove ' + esc(m.name) + ' from plan" title="Remove from plan">×</button>';
    else if (isAuto) side = '<span class="fp-pill fp-pill-pre">Prerequisite</span>';
    else if (m.core && m.year > S.currentYear) side = '<span class="fp-pill">Core</span>';
    let note = "";
    if (pre) note = "Needed before " + shortName(S.focus);
    else if (!S.focus && (isAuto || pp.has(m.code)) && pp.get(m.code)) note = "Needed for " + [...pp.get(m.code)].map(shortName).join(", ");
    return '<li class="fp-row' + (sel ? " is-sel" : "") + (pre ? " is-pre" : "") + (dim ? " is-dim" : "") + (planned ? " is-planned" : "") + '">' +
      '<button type="button" class="fp-row-main" data-fp-focus="' + esc(m.code) + '" aria-pressed="' + sel + '">' +
      '<span class="fp-code">' + esc(m.code) + "</span>" +
      '<span class="fp-name">' + esc(m.name) + "</span>" +
      (note ? '<span class="fp-note">' + esc(note) + "</span>" : "") + "</button>" + side + "</li>";
  }

  function column(y, ctx) {
    const future = y > S.currentYear;
    const label = y < S.currentYear ? "Completed" : y === S.currentYear ? "Taking now" : "Your plan";
    const mods = MODULES.filter(m => m.year === y && m.credits > 0 && (!future || m.core || S.planned.has(m.code) || ctx.auto.has(m.code)))
      .sort((a, b) => (future ? Number(b.core) - Number(a.core) : 0) || a.code.localeCompare(b.code));
    let head = '<div class="fp-col-head"><h2>Year ' + y + "</h2><span>" + label + "</span></div>";
    if (future) {
      const cr = yearCredits(y, ctx.auto), pct = Math.min(100, Math.round(cr / YEAR_CREDITS * 100));
      head += '<div class="fp-credits"><div class="fp-meter"><span style="width:' + pct + '%"></span></div><span class="' + (cr > YEAR_CREDITS ? "fp-over" : "") + '">' + cr + " / " + YEAR_CREDITS + " credits</span></div>";
    }
    return '<section class="fp-col' + (future ? " is-future" : " is-past") + '" aria-label="Year ' + y + '">' + head +
      '<ul class="fp-rows">' + mods.map(m => row(m, ctx)).join("") + "</ul>" +
      (future ? '<button type="button" class="fp-add" data-fp-add="' + y + '">+ Add module</button>' : "") + "</section>";
  }

  function infoBar(hl) {
    if (!S.focus) return '<p class="fp-hint">Click any module to see what you need to take before it.</p>';
    const m = BY_CODE.get(S.focus);
    const n = hl.size;
    const txt = n ? "<strong>" + esc(m.name) + "</strong> needs " + n + " module" + (n > 1 ? "s" : "") + " first, highlighted below."
      : "<strong>" + esc(m.name) + "</strong> has no listed prerequisites.";
    const listed = m.requires.some(r => isListed(m.code, r));
    return '<div class="fp-info" aria-live="polite"><span class="fp-info-dot" aria-hidden="true"></span><p>' + txt +
      (n ? ' <span class="fp-muted">' + (listed ? "Partly from the University's 2021 course list; others are examples." : "Example links. Confirm with the University.") + "</span>" : "") +
      '</p><button type="button" class="text-link" data-fp-clear>Clear</button></div>';
  }

  function picker(ctx) {
    const y = S.picker;
    if (!y) return "";
    const q = S.q.trim().toLowerCase();
    const list = MODULES.filter(m => m.year === y && !m.core && (!q || (m.code + " " + m.name).toLowerCase().includes(q)));
    const items = list.map(m => {
      const inPlan = S.planned.has(m.code) || ctx.auto.has(m.code);
      const needs = m.requires.length
        ? "Needs " + m.requires.map(r => {
            const rm = BY_CODE.get(r), have = isTaken(rm) || rm.core || S.planned.has(r) || ctx.auto.has(r);
            return esc(rm.name) + (have ? " ✓" : " (will be added)");
          }).join(", ")
        : "No prerequisites listed";
      return '<li class="fp-pick"><div><span class="fp-code">' + esc(m.code) + " · " + m.credits + ' credits</span><strong>' + esc(m.name) + "</strong><small>" + needs + "</small></div>" +
        (inPlan ? '<span class="fp-pill">In plan</span>' : '<button type="button" class="button fp-pick-add" data-fp-pick="' + esc(m.code) + '">Add</button>') + "</li>";
    }).join("");
    return '<div class="fp-backdrop" data-fp-close-picker><div class="fp-dialog" role="dialog" aria-modal="true" aria-labelledby="fp-dialog-title">' +
      '<div class="fp-dialog-head"><h2 id="fp-dialog-title">Add a Year ' + y + ' module</h2><button type="button" class="fp-x" data-fp-close-picker aria-label="Close">×</button></div>' +
      '<input class="search fp-dialog-search" type="search" data-fp-search aria-label="Search modules" placeholder="Search by name or code…" value="' + esc(S.q) + '">' +
      '<ul class="fp-pick-list">' + (items || '<li class="fp-empty">No modules match.</li>') + "</ul></div></div>";
  }

  function render() {
    const root = document.getElementById("content");
    if (!root || !S.open) return;
    const ctx = { hl: S.focus ? chain(S.focus) : new Map(), auto: autoAdded(), pp: planPrereqs() };
    root.innerHTML = '<div class="future-planner">' +
      '<button type="button" class="back-button" data-fp-back>← My courses</button>' +
      '<div class="fp-header"><div><p class="eyebrow">ACADEMIC PLANNING</p><h1 class="page-title">Course planner</h1>' +
      '<p class="subtitle">Plan your modules for the years ahead. Prerequisites are added for you.</p></div>' +
      '<div class="fp-seg" role="group" aria-label="Your current year">' +
      [1, 2].map(y => '<button type="button" class="' + (S.currentYear === y ? "active" : "") + '" aria-pressed="' + (S.currentYear === y) + '" data-fp-year-now="' + y + '">I\'m in Year ' + y + "</button>").join("") + "</div></div>" +
      infoBar(ctx.hl) +
      '<div class="fp-roadmap' + (S.focus ? " has-focus" : "") + '">' + [1, 2, 3].map(y => column(y, ctx)).join("") + "</div>" +
      '<p class="fp-foot">Prototype. Modules follow the <a href="' + SOURCE + '" target="_blank" rel="noopener noreferrer">published BSc Computer Science course page ↗</a>; most prerequisite links are examples. Saved in this browser only.</p>' +
      picker(ctx) + "</div>";
    const crumb = document.getElementById("breadcrumb-current");
    if (crumb) crumb.textContent = "Course planner";
  }

  function open() {
    S.open = true; S.focus = null; S.picker = null; S.q = "";
    render();
    window.scrollTo(0, 0);
  }
  function close() { S.open = false; S.picker = null; }
  function closePicker(returnTo) {
    S.picker = null; S.q = "";
    render();
    document.querySelector(returnTo || "[data-fp-add]")?.focus();
  }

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
    if (S.picker) {
      const pick = t.closest("[data-fp-pick]");
      if (pick) {
        const c = pick.dataset.fpPick;
        S.planned.add(c); S.focus = c; persist();
        S.picker = null; S.q = ""; render();
        const r = document.querySelector('.fp-row.is-sel .fp-row-main');
        r?.scrollIntoView({ block: "nearest", behavior: "smooth" }); r?.focus({ preventScroll: true });
        return;
      }
      if (t.closest(".fp-x[data-fp-close-picker]") || (t.matches(".fp-backdrop"))) closePicker('[data-fp-add="' + S.picker + '"]');
      return;
    }
    if (t.closest("[data-fp-back]")) { close(); document.querySelector('.nav-item[data-view="courses"]')?.click(); return; }
    const yn = t.closest("[data-fp-year-now]");
    if (yn) {
      S.currentYear = Number(yn.dataset.fpYearNow); S.focus = null;
      S.planned.forEach(c => { if (BY_CODE.get(c).year <= S.currentYear) S.planned.delete(c); });
      persist(); render(); return;
    }
    const add = t.closest("[data-fp-add]");
    if (add) { S.picker = Number(add.dataset.fpAdd); S.q = ""; render(); document.querySelector("[data-fp-search]")?.focus(); return; }
    const rm = t.closest("[data-fp-remove]");
    if (rm) { const c = rm.dataset.fpRemove; S.planned.delete(c); if (S.focus === c || (S.focus && !BY_CODE.has(S.focus))) S.focus = null; persist(); render(); return; }
    const f = t.closest("[data-fp-focus]");
    if (f) { const c = f.dataset.fpFocus; S.focus = S.focus === c ? null : c; render(); document.querySelector('[data-fp-focus="' + c + '"]')?.focus({ preventScroll: true }); return; }
    if (t.closest("[data-fp-clear]")) { S.focus = null; render(); }
  });

  document.addEventListener("keydown", e => {
    if (!S.open) return;
    if (e.key === "Escape") {
      if (S.picker) closePicker('[data-fp-add="' + S.picker + '"]');
      else if (S.focus) { S.focus = null; render(); }
    }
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
