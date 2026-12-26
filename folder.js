/* SPOT · "Student file" menu: adds the typed file label to the sidebar. */
(() => {
  "use strict";
  const brand = document.querySelector(".sidebar .brand");
  if (!brand || document.querySelector(".f-label")) return;
  const d = window.SPOT_DEMO || {}, st = d.student || {};
  const el = document.createElement("div");
  el.className = "f-label"; el.setAttribute("aria-label", "Student file");
  const esc = s => String(s || "").replace(/[&<>]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" }[c]));
  el.innerHTML = "<b>STUDENT FILE</b>" + esc(st.firstName) + " · " + esc(st.year) + "<br>" + esc((st.programme || "").replace("BSc (Hons) ", "BSc ")) + "<br>" + esc(d.academicYear);
  brand.after(el);
})();
