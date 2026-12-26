/* SPOT · "Student file" navigation (preview): builds the folder tabs (in the top bar),
   and a footer with the file label and "see also" links from the existing sidebar. The sidebar stays in the page
   (hidden) so all existing behaviour keeps working. */
(() => {
  "use strict";
  const shell = document.querySelector(".main-shell"), content = document.getElementById("content");
  if (!shell || !content) return;
  const d = window.SPOT_DEMO || {}, st = d.student || {};

  // brand in the top bar
  const left = document.querySelector(".topbar .top-left");
  const logo = document.querySelector(".sidebar .uni-lockup img");
  if (left && !left.querySelector(".f-brand")) {
    const a = document.createElement("a");
    a.className = "f-brand"; a.href = "#"; a.setAttribute("aria-label", "SPOT student portal, go to overview");
    a.innerHTML = (logo ? '<img src="' + logo.getAttribute("src") + '" alt="The University of Manchester">' : "") + "<b>SPOT</b><small>student portal</small>";
    a.addEventListener("click", e => { e.preventDefault(); const n = document.querySelector('.nav-item[data-view="overview"]'); if (n) n.click(); });
    left.prepend(a);
  }

  // folder tabs
  const tabs = document.createElement("nav");
  tabs.className = "f-tabs"; tabs.setAttribute("aria-label", "Sections");
  [["overview", "Overview"], ["courses", "Courses"], ["deadlines", "Deadlines"], ["grades", "Grades"]].forEach(([v, l], i) => {
    const b = document.createElement("button");
    b.type = "button"; b.className = "f-tab"; b.dataset.view = v;
    b.innerHTML = "<span>0" + (i + 1) + "</span>" + l.toUpperCase();
    b.addEventListener("click", () => { const n = document.querySelector('.nav-item[data-view="' + v + '"]'); if (n) n.click(); window.scrollTo({ top: 0 }); });
    tabs.appendChild(b);
  });
  const label = document.createElement("div");
  label.className = "f-label";
  label.innerHTML = "<b>STUDENT FILE</b> · " + (st.firstName || "") + "<br>" + (st.programme || "") + " · " + (st.year || "") + " · " + (d.academicYear || "");
  const bar = document.querySelector(".topbar"), right = bar && bar.querySelector(".top-right");
  if (bar && right) bar.insertBefore(tabs, right); else shell.insertBefore(tabs, content);

  // "see also" footer with the quick links
  const foot = document.createElement("footer");
  foot.className = "f-foot";
  foot.appendChild(label);
  foot.insertAdjacentHTML("beforeend", "<b>see also:</b>");
  document.querySelectorAll(".sidebar .quicklinks-grid a").forEach(a => {
    const c = document.createElement("a");
    c.href = a.href; c.target = "_blank"; c.rel = "noopener noreferrer";
    c.textContent = (a.querySelector("small") || a).textContent.trim() + " ↗";
    foot.appendChild(c);
  });
  content.after(foot);

  // keep the open tab in sync with the real navigation
  const sync = () => {
    const a = document.querySelector(".nav-item.active");
    tabs.querySelectorAll(".f-tab").forEach(b => { const on = !!a && a.dataset.view === b.dataset.view; b.classList.toggle("on", on); b.setAttribute("aria-current", on ? "page" : "false"); });
  };
  document.querySelectorAll(".nav-item").forEach(n => new MutationObserver(sync).observe(n, { attributes: true, attributeFilter: ["class"] }));
  sync();
})();
