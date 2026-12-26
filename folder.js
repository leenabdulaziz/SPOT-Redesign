/* SPOT · "Student file" menu: adds the typed file label to the sidebar. */
(() => {
  "use strict";
  const brand = document.querySelector(".sidebar .brand");
  if (!brand || document.querySelector(".f-label")) return;
  const d = window.SPOT_DEMO || {}, st = d.student || {};
  const el = document.createElement("div");
  el.className = "f-label"; el.setAttribute("aria-label", "Student file");
  const esc = s => String(s || "").replace(/[&<>]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" }[c]));
  const name = (document.querySelector(".topbar .top-right") || {}).textContent || "";
  const full = (name.match(/[A-Z][a-z]+ [A-Z][a-z]+\s*$/) || [st.firstName])[0].trim();
  el.innerHTML = "<b>STUDENT FILE</b>" + esc(full) + "<span>" + esc((st.programme || "").replace("BSc (Hons) ", "BSc ")) + "</span><span>" + esc(st.year) + " · " + esc(d.academicYear) + "</span>";
  brand.after(el);
})();
