/* Overview top (Option A): readable deadline names and date blocks.
   Display only: the original assessment code stays available as a tooltip. */
(() => {
  "use strict";
  // "34111-IndJnl-S-Individual Journal" -> "Individual Journal"; "34711-classification-S-document-classification" -> "Document classification"
  const friendly = raw => {
    const m = String(raw).trim().match(/^\d+[-_][^-_]+[-_][A-Z][-_](.+)$/);
    if (!m) return raw;
    const t = m[1].replace(/[-_]+/g, " ").trim();
    return t ? t.charAt(0).toUpperCase() + t.slice(1) : raw;
  };

  function enhance() {
    document.querySelectorAll("#content .preview-deadline").forEach(row => {
      if (row.dataset.tx) return;
      row.dataset.tx = "1";
      const name = row.querySelector(".preview-detail strong");
      if (name) {
        const raw = name.textContent;
        const nice = friendly(raw);
        if (nice !== raw) { name.textContent = nice; name.title = raw; }
      }
      const date = row.querySelector(".preview-date");
      const d = date && date.textContent.trim().match(/^(\d{1,2})\s+([A-Za-z]{3})/);
      if (d) { date.dataset.day = d[1]; date.dataset.mon = d[2]; date.setAttribute("aria-label", date.textContent.trim()); }
    });
  }

  const root = document.getElementById("content");
  if (root) new MutationObserver(enhance).observe(root, { childList: true, subtree: true });
  enhance();
})();
