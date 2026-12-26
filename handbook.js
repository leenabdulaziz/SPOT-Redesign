/* SPOT · Course handbook design: display-only touches.
   - Sets the last word of the main page titles in italics ("Academic *overview*").
   - Shows readable assessment names on Deadlines and course pages
     ("34212-cwk2-S-control-submission" -> "Coursework 2 · Control submission").
     The original code stays available as a tooltip.
   Nothing here changes data or behaviour. */
(() => {
  "use strict";
  const tidy = raw => {
    const s = String(raw).trim();
    const m = s.match(/^\d+[-_]([^-_]+)[-_][A-Z][-_](.+)$/);
    if (!m) return s;
    const kind = m[1]
      .replace(/^cwk(\d+)$/i, "Coursework $1")
      .replace(/^test(\d+)$/i, "Test $1")
      .replace(/^report(\d+)$/i, "Report $1")
      .replace(/^ex(\d+)$/i, "Exercise $1");
    const rest = m[2].replace(/[-_]+/g, " ").trim();
    const nice = rest.charAt(0).toUpperCase() + rest.slice(1);
    return /^(Coursework|Test|Report|Exercise) \d+$/.test(kind) ? kind + " · " + nice : nice;
  };

  function enhance() {
    document.querySelectorAll("#content .page-title").forEach(h => {
      if (h.dataset.hb || h.children.length) return;
      if (!/^(Academic overview|My courses|Grades & progress|Course planner|Upcoming deadlines)$/.test(h.textContent.trim())) return;
      const words = h.textContent.trim().split(/\s+/);
      if (words.length < 2) return;
      h.dataset.hb = "1";
      const last = words.pop();
      h.textContent = words.join(" ") + " ";
      const em = document.createElement("em");
      em.textContent = last;
      h.appendChild(em);
    });
    document.querySelectorAll("#content .dl-assessment-name, #content .weighting-item-heading span, #content .coursework-name-accent").forEach(el => {
      if (el.dataset.hb) return;
      el.dataset.hb = "1";
      const raw = el.textContent;
      const nice = tidy(raw);
      if (nice !== raw.trim()) { el.textContent = nice; el.title = raw.trim(); }
    });
  }

  const root = document.getElementById("content");
  if (root) new MutationObserver(enhance).observe(root, { childList: true, subtree: true });
  enhance();
})();
