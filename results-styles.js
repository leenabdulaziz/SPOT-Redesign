/* Course results: helpers for the switchable designs in results-styles.css.
   "expand" design: adds module initials and an expand button to each result row.
   "table" design: adds column headers, a credits cell and mini-bar values. */
(() => {
  "use strict";
  const SKIP = new Set(["and", "to", "of", "for", "the", "&", "in", "a"]);
  const initials = title => {
    const words = String(title).replace(/[:,()]/g, " ").split(/\s+/).filter(Boolean);
    let out = "";
    for (const w of words) {
      if (/^\d+$/.test(w)) { out += w; continue; }
      if (SKIP.has(w.toLowerCase())) continue;
      out += w[0].toUpperCase();
    }
    return out.slice(0, 3) || "?";
  };

  function enhanceTable() {
    document.querySelectorAll("#content .ov-sem").forEach(sem => {
      if (sem.dataset.tx) return;
      sem.dataset.tx = "1";
      const head = document.createElement("div");
      head.className = "ov-table-head";
      head.setAttribute("aria-hidden", "true");
      head.innerHTML = "<span>Module</span><span>Credits</span><span>Coursework</span><span>Exam</span><span>Mark</span>";
      sem.querySelector(".ov-sem-head")?.after(head);
    });
    document.querySelectorAll("#content .ov-row").forEach(row => {
      if (row.dataset.tx) return;
      row.dataset.tx = "1";
      const code = row.querySelector(".ov-code");
      const m = code && code.textContent.match(/^(.*?)\s*·\s*(\d+)\s*credits?/i);
      if (m) {
        const cr = document.createElement("span");
        cr.className = "ov-credits-cell";
        cr.textContent = m[2];
        row.append(cr);
        code.dataset.code = m[1];
      }
      row.querySelectorAll(".ov-mark-component").forEach(c => {
        const label = c.querySelector(".ov-weight-label")?.textContent || "";
        c.classList.add(/exam/i.test(label) ? "is-ex" : "is-cw");
        const v = parseFloat(c.querySelector("b")?.textContent || "");
        if (!isNaN(v)) c.style.setProperty("--v", Math.max(0, Math.min(100, v)));
        else c.classList.add("no-mark");
      });
      if (!row.querySelector(".ov-mark-component.is-ex")) {
        const dash = document.createElement("span");
        dash.className = "ov-mark-component is-ex is-none";
        dash.textContent = "—";
        row.querySelector(".ov-legend")?.append(dash);
      }
    });
  }

  function enhance() {
    if (document.documentElement.dataset.results === "table") return enhanceTable();
    if (document.documentElement.dataset.results !== "expand") return;
    document.querySelectorAll("#content .ov-row").forEach(row => {
      if (row.dataset.rx) return;
      row.dataset.rx = "1";
      const title = row.querySelector(".ov-title")?.textContent || "";
      const ini = document.createElement("span");
      ini.className = "ov-initials";
      ini.setAttribute("aria-hidden", "true");
      ini.textContent = initials(title);
      row.prepend(ini);
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "ov-expand";
      btn.setAttribute("aria-expanded", "false");
      btn.setAttribute("aria-label", "Show coursework and exam breakdown for " + title);
      btn.innerHTML = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>';
      row.append(btn);
      const mark = row.querySelector(".ov-final-mark");
      const legend = row.querySelector(".ov-legend");
      const band = mark && [...mark.classList].find(c => c.startsWith("band-"));
      if (band && legend) {
        const names = { "band-first": "First", "band-upper": "2:1", "band-lower": "2:2", "band-third": "Third", "band-fail": "Fail" };
        const tile = document.createElement("span");
        tile.className = "ov-band-tile";
        tile.innerHTML = "<small>Grade band</small><strong>" + (names[band] || "") + "</strong>";
        legend.append(tile);
      }
    });
  }

  document.addEventListener("click", e => {
    if (document.documentElement.dataset.results !== "expand") return;
    if (e.target.closest(".ov-title,a")) return; // module name still opens the module page
    const row = e.target.closest("#content .ov-row");
    if (!row) return;
    const open = !row.classList.contains("is-open");
    row.classList.toggle("is-open", open);
    row.querySelector(".ov-expand")?.setAttribute("aria-expanded", String(open));
  });

  const root = document.getElementById("content");
  if (root) new MutationObserver(enhance).observe(root, { childList: true, subtree: true });
  enhance();
})();
