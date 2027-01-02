/* PRD-HR · ប្តូរ emoji ក្នុងម៉ឺនុយជា icon បន្ទាត់ (lucide) */
(function () {
  const ICON = { home: "layout-grid", emp: "users", org: "network", career: "trending-up", att: "calendar-check", leave: "tree-palm", approvals: "circle-check-big", retire: "hourglass", letters: "mail", perf: "star", awards: "award", training: "graduation-cap", users: "user-cog", audit: "file-clock", reports: "chart-column", docs: "file-text", notif: "bell" };
  const nav = document.getElementById("nav");
  if (!nav || !window.lucide) return;
  const paint = () => {
    let added = false;
    nav.querySelectorAll("button[data-k]").forEach((b) => {
      const t = b.firstChild, name = ICON[b.dataset.k];
      if (!name || !t || t.nodeType !== 3) return; // មាន icon រួចហើយ
      t.nodeValue = t.nodeValue.replace(/^[^\u1780-\u17FFA-Za-z]+/, "");
      const i = document.createElement("i"); i.setAttribute("data-lucide", name); b.prepend(i); added = true;
    });
    if (added) window.lucide.createIcons();
  };
  new MutationObserver(paint).observe(nav, { childList: true, subtree: true });
  paint();
})();
