/* SPOT · Course handbook extras (display only)
   1. Overview: a one-line semester status (e.g. Week 7). Deadlines page: a term
      timeline with reading week, breaks, exams and upcoming deadlines.
   3. Thumb-index tabs on the right edge of wide screens (the bookmark ribbon on the
      active menu item is pure CSS in handbook.css).
   6. A faint line drawing of a campus skyline behind the My courses title, and a fleuron
      between big sections.
   Term dates below are typical University of Manchester dates for 2026/27 and are
   placeholders until real term dates are wired in. */
(() => {
  "use strict";
  const D = s => new Date(s + "T00:00:00");
  const TERMS = [
    { name: "Semester 1", start: "2026-09-28", end: "2027-01-30", weeks: 12,
      blocks: [
        { kind: "reading", label: "Reading week", from: "2026-11-02", to: "2026-11-09", week: 6 },
        { kind: "break", label: "Winter break", from: "2026-12-19", to: "2027-01-11" },
        { kind: "exam", label: "Exams", from: "2027-01-11", to: "2027-01-30" } ] },
    { name: "Semester 2", start: "2027-02-01", end: "2027-06-05", weeks: 12,
      blocks: [
        { kind: "reading", label: "Reading week", from: "2027-03-08", to: "2027-03-15", week: 6 },
        { kind: "break", label: "Easter break", from: "2027-03-22", to: "2027-04-12" },
        { kind: "exam", label: "Exams", from: "2027-05-17", to: "2027-06-05" } ] }
  ];
  const DAY = 864e5;
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const fmt = d => d.toLocaleDateString("en-GB", { day: "numeric", month: "short" });
  const tidy = raw => {
    const m = String(raw).trim().match(/^\d+[-_]([^-_]+)[-_][A-Z][-_](.+)$/);
    if (!m) return String(raw);
    const rest = m[2].replace(/[-_]+/g, " ").trim();
    return rest.charAt(0).toUpperCase() + rest.slice(1);
  };

  function pickTerm(today) {
    for (const t of TERMS) if (today < D(t.end)) return t;
    return TERMS[TERMS.length - 1];
  }

  // Teaching weeks: week starts on term start, skipping the break block (Easter sits mid-teaching).
  function teachingWeeks(t) {
    const out = []; let d = D(t.start);
    const brk = t.blocks.find(b => b.kind === "break");
    while (out.length < t.weeks) {
      if (brk && d >= D(brk.from) && d < D(brk.to)) { d = new Date(D(brk.to)); continue; }
      out.push(new Date(d)); d = new Date(d.getTime() + 7 * DAY);
    }
    return out;
  }

  function buildTimeline(opts) {
    const data = window.SPOT_DEMO; if (!data) return null;
    const today = new Date(); today.setHours(0, 0, 0, 0);
    const t = pickTerm(today);
    const s = D(t.start).getTime(), e = D(t.end).getTime();
    const pct = d => Math.max(0, Math.min(100, (d.getTime() - s) / (e - s) * 100));
    const weeks = teachingWeeks(t);

    // where are we?
    let here = "";
    if (today < D(t.start)) here = "Starts " + fmt(D(t.start));
    else {
      const blk = t.blocks.find(b => today >= D(b.from) && today < D(b.to));
      if (blk) here = blk.label;
      else {
        let w = 0; weeks.forEach((d, i) => { if (today >= d) w = i + 1; });
        here = "Week " + w;
      }
    }

    // deadlines in this term, grouped by day
    const groups = new Map();
    for (const c of data.courses || []) for (const a of c.assessments || []) {
      if (!a.due) continue;
      const d = D(a.due); if (d < D(t.start) || d >= D(t.end)) continue;
      if (!groups.has(a.due)) groups.set(a.due, []);
      groups.get(a.due).push(c.code + " · " + tidy(a.name));
    }
    const dates = [...groups.keys()].sort().filter(k => D(k) >= today);
    const next = dates.find(k => D(k) >= today);

    if (opts && opts.statusOnly) {
      let extra = "";
      const ex = t.blocks.find(b => b.kind === "exam");
      if (ex && today < D(ex.from)) extra = " · exams from " + fmt(D(ex.from));
      return '<p class="hb-term-status"><b>' + esc(t.name) + '</b> · <em>' + esc(here) + '</em>' + esc(extra) + '</p>';
    }
    let h = '<section class="hb-term" aria-label="' + esc(t.name) + ' timeline">';
    h += '<div class="hb-term-head"><b>' + esc(t.name) + " · " + esc(data.academicYear || "") + '</b><span>You are here · <em>' + esc(here) + '</em></span></div>';
    h += '<div class="hb-track">';
    h += '<div class="hb-axis"></div><div class="hb-fill" style="width:' + pct(today).toFixed(2) + '%"></div>';
    for (const b of t.blocks) {
      const l = pct(D(b.from)), r = pct(D(b.to));
      h += '<div class="hb-blk hb-' + b.kind + '" style="left:' + l.toFixed(2) + '%;width:' + (r - l).toFixed(2) + '%"></div>';
      if (b.kind !== "reading") h += '<div class="hb-blab" style="left:' + ((l + r) / 2).toFixed(2) + '%">' + esc(b.label) + "</div>";
    }
    weeks.forEach((d, i) => {
      const x = pct(d);
      h += '<div class="hb-tick" style="left:' + x.toFixed(2) + '%"></div>';
      const mid = pct(new Date(d.getTime() + 3.5 * DAY));
      const isReading = t.blocks.some(b => b.kind === "reading" && b.week === i + 1);
      h += '<div class="hb-wl' + ((i + 1) % 3 === 1 ? " key" : "") + '" style="left:' + mid.toFixed(2) + '%">' + (isReading ? "Reading" : "Wk " + (i + 1)) + "</div>";
    });
    h += '<div class="hb-tick" style="left:100%"></div>';
    for (const k of dates) {
      const d = D(k), past = d < today, items = groups.get(k);
      const x = pct(d);
      const side = x > 80 ? " r" : x < 20 ? " l" : "";
      h += '<button type="button" class="hb-dia' + (past ? " past" : "") + (k === next ? " next" : "") + side + '" style="left:' + x.toFixed(2) + '%" aria-label="' + esc(fmt(d) + ": " + items.join(", ")) + '">' +
        '<span class="hb-tip"><b>' + esc(fmt(d)) + (past ? " · done" : "") + "</b>" + items.map(esc).join("<br>") + "</span></button>";
    }
    const hx = pct(today);
    h += '<div class="hb-now' + (hx > 85 ? " r" : hx < 12 ? " l" : "") + '" style="left:' + hx.toFixed(2) + '%"><i></i></div>';
    h += "</div>";
    h += "</section>";
    return h;
  }

  // ---------- 6. engraving: an original line drawing, not a real building ----------
  const ENGRAVING = '<svg class="hb-engr" viewBox="0 0 560 130" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="1.1" stroke-linejoin="round">' +
    // trees
    '<path d="M18 128v-14M18 114c-9 0-12-8-8-14-2-8 8-12 12-6 6-3 12 3 9 9 4 6-2 12-13 11z"/>' +
    '<path d="M528 128v-12M528 116c-8 0-11-7-7-12-1-7 7-10 11-5 5-2 10 3 8 8 3 5-2 10-12 9z"/>' +
    // low hall with arched windows
    '<path d="M40 128V92h96v36M36 92h104M40 92l48-20 48 20"/>' +
    '<path d="M54 128v-18a6 6 0 0 1 12 0v18M78 128v-18a6 6 0 0 1 12 0v18M102 128v-18a6 6 0 0 1 12 0v18"/>' +
    // clock tower
    '<path d="M150 128V50h34v78M146 50h42M150 50l17-24 17 24M167 26v-10M163 16h8"/>' +
    '<circle cx="167" cy="66" r="8"/><path d="M167 61v5l3 2"/>' +
    '<path d="M158 128V96a9 9 0 0 1 18 0v32M156 84h22"/>' +
    // long gothic range with pointed windows and pinnacles
    '<path d="M184 128V78h150v50M184 78h150"/>' +
    '<path d="M196 78V66M228 78V66M260 78V66M292 78V66M324 78V66"/>' +
    '<path d="M200 118v-22l5-8 5 8v22M224 118v-22l5-8 5 8v22M248 118v-22l5-8 5 8v22M272 118v-22l5-8 5 8v22M296 118v-22l5-8 5 8v22"/>' +
    // dome
    '<path d="M344 128V84h56v44M340 84h64M350 84a22 22 0 0 1 44 0M372 62v-10M368 52h8"/>' +
    '<path d="M356 128v-22h10v22M378 128v-22h10v22"/>' +
    // modern block with grid windows
    '<path d="M414 128V60h96v68M410 60h104"/>' +
    '<path d="M426 74h72M426 88h72M426 102h72M426 116h72M444 66v58M462 66v58M480 66v58"/>' +
    // ground
    '<path d="M0 128h560"/><path d="M0 128h560" stroke-dasharray="1 5" transform="translate(0 2)" opacity=".6"/>' +
    "</svg>";

  const ORN = '<div class="hb-orn" aria-hidden="true">❦</div>';

  function enhance() {
    const root = document.getElementById("content"); if (!root) return;
    // 1. Overview: one status line under the title. Deadlines: the term timeline.
    const ovHead = root.querySelector(":scope > .page-header");
    if (ovHead && root.querySelector(":scope > .overview-top-grid") && !ovHead.querySelector(".hb-term-status")) {
      const html = buildTimeline({ statusOnly: true });
      if (html) ovHead.insertAdjacentHTML("beforeend", html);
    }
    const dlHead = root.querySelector(".dl-page > .page-header");
    if (dlHead && !root.querySelector(".hb-term")) {
      const html = buildTimeline();
      if (html) dlHead.insertAdjacentHTML("afterend", html);
    }
    // 6. engraving behind page titles
    // only on My courses
    if (root.querySelector(":scope > .course-grid")) root.querySelectorAll(":scope > .page-header").forEach(hd => {
      if (hd.querySelector(".hb-engr") || !hd.querySelector(".page-title")) return;
      hd.classList.add("hb-has-engr");
      hd.insertAdjacentHTML("beforeend", ENGRAVING);
    });
    // 6. fleurons between big sections
    [":scope > section.spot-section", ":scope > .progress-target-panel", ".dl-page > .dl-past-section", ".course-hub-extras"].forEach(sel => {
      const el = root.querySelector(sel);
      if (el && !(el.previousElementSibling && el.previousElementSibling.classList.contains("hb-orn"))) el.insertAdjacentHTML("beforebegin", ORN);
    });
  }

  // 3. thumb-index tabs
  function thumbs() {
    if (document.querySelector(".hb-thumbs")) return;
    const nav = document.createElement("nav");
    nav.className = "hb-thumbs"; nav.setAttribute("aria-label", "Sections");
    [["overview", "Overview"], ["courses", "Courses"], ["deadlines", "Deadlines"], ["grades", "Grades"]].forEach(([v, l]) => {
      const b = document.createElement("button"); b.type = "button"; b.dataset.view = v; b.textContent = l; b.className = "hb-thumb hb-thumb-" + v;
      b.addEventListener("click", () => { const n = document.querySelector('.nav-item[data-view="' + v + '"]'); if (n) n.click(); window.scrollTo({ top: 0 }); });
      nav.appendChild(b);
    });
    document.body.appendChild(nav);
    const sync = () => {
      const a = document.querySelector(".nav-item.active");
      nav.querySelectorAll(".hb-thumb").forEach(b => b.classList.toggle("on", !!a && a.dataset.view === b.dataset.view));
    };
    document.querySelectorAll(".nav-item").forEach(n => new MutationObserver(sync).observe(n, { attributes: true, attributeFilter: ["class"] }));
    sync();
  }

  document.addEventListener("click", e => {
    if (e.target.closest(".hb-term-all")) { const n = document.querySelector('.nav-item[data-view="deadlines"]'); if (n) n.click(); }
  });
  const root = document.getElementById("content");
  if (root) new MutationObserver(enhance).observe(root, { childList: true, subtree: true });
  enhance(); thumbs();
})();
