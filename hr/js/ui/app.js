/* PRD-HR V8 — UI shell + Employee Directory/CRUD + Employee 360° Profile (Phase 3a). UI never touches the provider directly except via services. */
(function () {
  const N = PRDHR, $ = (s) => document.querySelector(s), esc = (s) => String(s == null ? "" : s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  N.ui = N.ui || { views: {} }; N.ui.openDirectory = (f) => { S.extra = f || {}; S.page = 1; S.q = ""; S.gender = S.section = S.position = ""; if (location.hash === "#emp") route(); else location.hash = "#emp"; }; const S = { extra: {}, q: "", gender: "", section: "", position: "", sortBy: "employee_id", desc: false, page: 1, archived: false, tab: "personal" }, A = {};
  const USERS = { hr_admin: { id: "u-hr", role: "hr_admin" }, dept_head: { id: "u-head", role: "dept_head", section: "" }, employee: { id: "u-emp", role: "employee", employee_id: "" } };
  const user = () => N.remoteUser || (USERS[$("#role").value] = USERS[$("#role").value] || { id: "u-" + $("#role").value, role: $("#role").value }), can = (a, r) => N.policy.can(user(), a, r).allow, nd = (v) => (v == null || v === "" ? '<span class="k">No Data</span>' : esc(v));
  const MARITAL = { yes: "រៀបការ", no: "មិនទាន់រៀបការ/ផ្សេងៗ" }, TYPE = { permanent: "ពេញសិទ្ធិ", contract: "កិច្ចសន្យា", trial: "សាកល្បង" };
  const ORIGIN = { imported: "Imported", demo: "Demo", "demo-v7": "Demo (V7)", manual: "Manual" };
  const toast = (m, bad) => { let box = $("#toastBox"); if (!box) { box = document.createElement("div"); box.id = "toastBox"; box.className = "toast-box"; box.setAttribute("role", "status"); box.setAttribute("aria-live", "polite"); document.body.appendChild(box); } const el = document.createElement("div"); el.className = "toast " + (bad ? "er" : "ok"); el.textContent = m; box.appendChild(el); setTimeout(() => { el.style.opacity = "0"; el.style.transition = "opacity .2s"; setTimeout(() => el.remove(), 220); }, 3000); };
  N.ui.toast = toast;
  let qTm = 0, dirOpts = null, dirOptsKey = "";
  const clearDirOpts = () => { dirOpts = null; dirOptsKey = ""; };
  const DRAFT_KEY = "prdhr_emp_draft_v1";
  const showSessionWarn = (msg, isErr) => {
    let el = $("#sessWarn");
    if (!el) { el = document.createElement("div"); el.id = "sessWarn"; document.body.appendChild(el); }
    el.className = "session-warn" + (isErr ? " er" : "");
    const hub = (window.PRDHR_CONFIG && window.PRDHR_CONFIG.HUB_URL) || "../index.html";
    el.innerHTML = `<span>${esc(msg)}</span><a href="${esc(hub)}" target="_blank" rel="noopener">បើក Hub (Tab ថ្មី)</a><button type="button" id="swClose">បិទ</button>`;
    $("#swClose").onclick = () => el.remove();
  };
  window.addEventListener("prdhr:session-warn", () => showSessionWarn("⚠ សម័យចូលប្រើជិតផុតកំណត់ (~5 នាទីទៀត) — សូមរក្សាទុកទិន្នន័យដែលកំពុងកែ!", false));
  window.addEventListener("prdhr:auth-lost", () => showSessionWarn("🔒 សម័យចូលប្រើផុតកំណត់ — ទម្រង់របស់អ្នកនៅរក្សាទុកបណ្ដោះអាសន្ន! សូមចូលម្តងទៀតក្នុង Tab ថ្មី។", true));
  const FILTER_LABEL = { org: "ការិយាល័យ/អង្គភាព", site: "រោងចក្រ/ទីតាំង", unit_text: "អង្គភាព", section: "ផ្នែក", position: "តួនាទី", gender: "ភេទ", education_level: "កម្រិតវប្បធម៌", staff_class: "ថ្នាក់បុគ្គលិក", framework: "ក្របខណ្ឌ", dob: "ថ្ងៃកំណើត", type: "ប្រភេទ", ageGroup: "ក្រុមអាយុ", serviceBand: "ឆ្នាំបម្រើ", retireWithin: "ជិតចូលនិវត្តន៍ (ឆ្នាំ)", retireYear: "ឆ្នាំនិវត្តន៍" };

  async function boot() {
    try { A.p = await N.createProvider(); } catch (e) { if (N.gate && (N.GATE_CODES.includes(e.code) || e.code === "network")) return N.gate(e.code, e); throw e; }
    A.audit = new N.AuditService(A.p); A.emp = new N.EmployeeService(A.p, A.audit); A.imp = new N.ImportService(A.p, A.audit); A.set = new N.SettingsService(A.p, A.audit); A.leave = new N.LeaveService(A.p, A.audit, A.emp, A.set); A.career = new N.CareerService(A.p, A.audit, A.emp); A.an = new N.AnalyticsService(A.p, A.audit, A.emp, A.set); A.emp.cfgFn = () => A.an.cfg(); A.ds = new N.DashboardService(A.p, A.emp, A.an, A.set); A.aw = new N.AwardsService(A.p, A.audit, A.emp); A.tr = new N.TrainingService(A.p, A.audit, A.emp, A.set); A.dc = new N.DocumentService(A.p, A.audit, A.emp, A.set); A.rs = new N.ReportService(A); A.ap = new N.ApprovalService(A.p, A.emp, A.leave, A.career, A.set); A.sc = new N.SecurityConfigService(A.set); A.rl = new N.RoleService(A.p, A.audit); A.us = new N.UserService(A.p, A.audit); A.nf = new N.NotificationService(A.p, A.audit, A.emp, A.leave, A.career, A.an, A.set); A.nf.training = A.tr; A.nf.docs = A.dc; N.ui.refreshBell = async () => { try { const n = await A.nf.unreadCount(user()), m = (await A.ap.inbox(user())).length; $("#bellbtn").innerHTML = "🔔 ការជូនដំណឹង" + (n ? ` <span class="chip wa">${n}</span>` : ""); $("#apbtn").innerHTML = "✅ ការអនុម័ត" + (m ? ` <span class="chip wa">${m}</span>` : ""); } catch (e) { /* no data yet */ } }; Object.assign(N.ui, { A, user: () => user(), can, esc, nd });
    await A.rl.load(); N.ui.refreshRoles = (keep) => { const cur = keep || $("#role").value; $("#role").innerHTML = Object.entries(N.ROLES).map(([k, r]) => `<option value="${k}">${esc(r.label)}</option>`).join(""); if (N.ROLES[cur]) $("#role").value = cur; };
    N.ui.actAs = (rec) => { USERS[rec.role] = { id: rec.id, role: rec.role, employee_id: rec.employee_id, section: rec.section, _fixed: true, display: rec.display_name }; clearDirOpts(); N.ui.refreshRoles(rec.role); $("#actas").textContent = "ដើរតួជា: " + rec.display_name; if (N.ui.resetDash) N.ui.resetDash(); route(); }; N.ui.refreshRoles("hr_admin"); $("#role").onchange = () => { clearDirOpts(); if (N.ui.resetDash) N.ui.resetDash(); scopeUser(); };
    if (A.p.kind === "remote") { /* Backend: Identity មកពី Server (Session Hub) — មិនមាន «ដើរតួ» ក្នុង Browser */
      const id = A.p.identity; N.remoteUser = { id: id.id, role: id.role, employee_id: id.employee_id, section: id.section, display: id.display_name };
      N.applyRoles(A.p.roles); document.body.classList.add("remote");
      N.ui.refreshRoles = () => { const r = N.ROLES[N.remoteUser.role]; $("#role").innerHTML = `<option value="${esc(N.remoteUser.role)}">${esc(r ? r.label : N.remoteUser.role)}</option>`; $("#role").disabled = true; };
      N.ui.actAs = () => {}; N.ui.refreshRoles(); $("#actas").textContent = N.remoteUser.display || ""; $("#actas").title = "Hub: " + (A.p.hub.khmer_name || A.p.hub.name || "") + " · " + (A.p.hub.staff_id || "");
      const out = document.createElement("button"); out.className = "btn alt"; out.textContent = "← ត្រឡប់ទៅ Hub"; out.title = "ត្រឡប់ទៅទំព័រ PSMD-Digital Hub"; out.onclick = N.hrLogout; $("#role").after(out);
    }
    $("#nav").innerHTML = `<div class="nav-group">ទិដ្ឋភាព</div><button data-k="home">📊 ផ្ទាំងគ្រប់គ្រង</button><div class="nav-group">មនុស្ស</div><button data-k="emp">👥 បញ្ជីបុគ្គលិក</button><button data-k="org">🏢 រចនាសម្ព័ន្ធ</button><button data-k="career">📈 ប្រវត្តិអាជីព</button><div class="nav-group">ប្រតិបត្តិការ HR</div><button data-k="att">🗓 វត្តមាន</button><button data-k="leave">🌴 ច្បាប់</button><button data-k="approvals" id="apbtn">✅ ការអនុម័ត</button><button data-k="retire">🌅 ចូលនិវត្តន៍</button><button data-k="letters">📨 លិខិតរដ្ឋបាល</button><div class="nav-group">ការអនុវត្ត & អភិវឌ្ឍ</div><button data-k="perf">⭐ វាយតម្លៃ</button><button data-k="awards">🏅 រង្វាន់ & មេដាយ</button><button data-k="training">🎓 បណ្តុះបណ្តាល</button><div class="nav-group">ប្រព័ន្ធ</div><button data-k="users">👤 អ្នកប្រើ & សិទ្ធិ</button><button data-k="audit">🧾 Audit Log</button><div class="nav-group">វិភាគ & របាយការណ៍</div><button data-k="reports">📑 របាយការណ៍ HR</button><div class="nav-group">ឯកសារ & ជូនដំណឹង</div><button data-k="docs">📄 ឯកសារ</button><button data-k="notif" id="bellbtn">🔔 ការជូនដំណឹង</button><div class="nav-group" id="ngTools">ឧបករណ៍</div><a class="btn alt" id="navImport" style="display:block;margin:6px 0;text-align:center" href="phase2-harness.html">📥 Import / Data</a>`;
    if (N.remoteUser) { /* Role មើលតែប៉ុណ្ណោះ (viewer) មិនឃើញម៉ឺនុយគ្រប់គ្រង · Server នៅតែបង្ខំសិទ្ធិជាចុងក្រោយ */
      const hideIf = (sel, ok) => { const el = $(sel); if (el && !ok) el.style.display = "none"; };
      hideIf('#nav [data-k="users"]', can("manageUsers")); hideIf('#nav [data-k="audit"]', can("viewAudit"));
      hideIf("#navImport", can("import")); hideIf("#ngTools", can("import"));
    }
    $("#nav").onclick = (e) => { if (e.target.dataset.k) location.hash = "#" + e.target.dataset.k; };
    window.onhashchange = () => route(); await scopeUser();
  }
  async function scopeUser() { if (N.remoteUser) return route(); // demo scoping: dept head = section of first employee, employee = a specific employee
    const all = await A.emp.list(USERS.hr_admin, { pageSize: 1000 }); const me = all.items.find((e) => e.section) || all.items[0] || {}; if (!USERS.employee._fixed) USERS.employee.employee_id = me.employee_id || ""; if (!USERS.dept_head._fixed) USERS.dept_head.section = me.section || ""; /* demo: the employee persona belongs to the dept-head persona's section */ route();
  }
  let routeTok = 0, busyTm = 0;
  async function route(silent) {
    const tok = ++routeTok, v = $("#v"), h = location.hash.slice(1), m = /^e\/(.+)$/.exec(h);
    document.querySelectorAll("#nav button").forEach((b) => b.classList.toggle("on", !m && (b.dataset.k === (h || "home"))));
    if (!silent) { clearTimeout(busyTm); busyTm = setTimeout(() => document.body.classList.add("is-busy"), 140); }   // បង្ហាញរបារ Loading តែពេលយឺតជាង 140ms
    try {
      if (!(await A.p.count("employees"))) return empty();
      try { m ? await profile(decodeURIComponent(m[1])) : N.ui.views[h || "home"] ? await N.ui.views[h || "home"]() : await directory(); } catch (e) { v.innerHTML = `<div class="glass pan er">${esc(e.message)}</div>`; }
      N.ui.refreshBell();
    } finally {
      if (tok === routeTok) {
        clearTimeout(busyTm); document.body.classList.remove("is-busy");
        if (!silent) { v.classList.remove("in"); void v.offsetWidth; v.classList.add("in"); }
      } else if (!silent) { setTimeout(() => route(true), 0); }   // ការ Navigate ចាស់ចប់ក្រោយថ្មី → គូរទំព័របច្ចុប្បន្នឡើងវិញ (ពី Cache) កុំឲ្យទំព័រខុស
    }
  }
  /* ទិន្នន័យថ្មីមកពីខាងក្រោយ (អ្នកផ្សេងកែ) → គូរឡើងវិញដោយស្ងាត់ ប្រសិនបើអ្នកប្រើមិនកំពុងវាយ/បើកទម្រង់ */
  window.addEventListener("prdhr:data", () => {
    clearDirOpts();
    const a = document.activeElement, typing = a && /^(INPUT|SELECT|TEXTAREA)$/.test(a.tagName);
    if (typing || document.querySelector("dialog[open], .modal, .ovl")) return;
    route(true);
  });
  function empty() {
    $("#ttl").textContent = "បញ្ជីបុគ្គលិក";
    if (N.remoteUser) { $("#v").innerHTML = `<div class="glass pan"><h3>មិនទាន់មានទិន្នន័យក្នុងម៉ាស៊ីនបម្រើ</h3><p>${can("import") ? 'សូមទៅ <a href="phase2-harness.html">Import / Data</a> ដើម្បីនាំចូលឯកសារ Excel បញ្ជីបុគ្គលិក (ទិន្នន័យនឹងរក្សាទុកក្នុង Google Sheet របស់ម៉ាស៊ីនបម្រើ)។' : "សូមទាក់ទង HR Administrator ដើម្បីនាំចូលទិន្នន័យ។"}</p></div>`; return; }
    $("#v").innerHTML = `<div class="glass pan"><h3>មិនទាន់មានទិន្នន័យ</h3><p>ផ្ទុកទិន្នន័យ Demo 262 នាក់ (សិប្បនិម្មិត) ឬ Import Excel ក្នុង <a href="phase2-harness.html">Import / Data</a>។</p><button class="btn alt" id="ld">ផ្ទុក Demo 262</button><div id="ldm" class="msg"></div></div>`;
    $("#ld").onclick = async () => { $("#ldm").textContent = "កំពុងផ្ទុក…"; try { const wb = await (await fetch("seed/demo-workbook.json")).json(), pv = await A.imp.preview(wb); await A.imp.commit(USERS.hr_admin, pv, {}); route(); } catch (e) { $("#ldm").innerHTML = `<span class="er">${esc(e.message)} (ត្រូវការ http(s) Hosting)</span>`; } };
  }

  /* ---------------- directory ---------------- */
  async function directory(keepFocus) {
    const prevSel = keepFocus && $("#q") ? [$("#q").selectionStart, $("#q").selectionEnd] : null;
    $("#ttl").textContent = "បញ្ជីបុគ្គលិក"; $("#crumb").textContent = "មនុស្ស › បញ្ជីបុគ្គលិក";
    const u = user(), uk = (u.id || "") + "|" + u.role + "|" + (u.section || "");
    if (!dirOpts || dirOptsKey !== uk) {
      const all = (await A.emp.list(u, { pageSize: 5000, includeArchived: true })).items, uniq = (k) => [...new Set(all.map((e) => e[k]).filter(Boolean))].sort();
      dirOpts = { section: uniq("section"), position: uniq("position") }; dirOptsKey = uk;
    }
    const q = { search: S.q, gender: S.gender, section: S.section, position: S.position, sortBy: S.sortBy, desc: S.desc, page: S.page, pageSize: 25, includeArchived: S.archived }, r = await A.emp.list(u, Object.assign({}, q, S.extra));
    const opt = (list, cur, all0) => `<option value="">${all0}</option>` + list.map((x) => `<option ${x === cur ? "selected" : ""}>${esc(x)}</option>`).join(""), pages = Math.max(1, Math.ceil(r.total / 25));
    $("#v").innerHTML = `<div class="tools"><input id="q" placeholder="ស្វែងរក ឈ្មោះខ្មែរ/អង់គ្លេស ឬ ID" value="${esc(S.q)}"><select id="fg">${opt(["ប្រុស", "ស្រី"], S.gender, "ភេទទាំងអស់")}</select><select id="fs">${opt(dirOpts.section, S.section, "ផ្នែកទាំងអស់")}</select><select id="fp">${opt(dirOpts.position, S.position, "តួនាទីទាំងអស់")}</select>
      <select id="so">${[["employee_id", "តម្រៀប: ID"], ["name_km", "តម្រៀប: ឈ្មោះ"], ["age", "តម្រៀប: អាយុ"], ["start_framework", "តម្រៀប: ថ្ងៃចូលបម្រើ"]].map(([v, l]) => `<option value="${v}" ${S.sortBy === v ? "selected" : ""}>${l}</option>`).join("")}</select>
      <label class="k"><input type="checkbox" id="fa" ${S.archived ? "checked" : ""}> បង្ហាញ Archive</label><button class="btn alt" id="ex" ${can("export") ? "" : "disabled"}>⬇ Export CSV</button>${can("create") ? '<button class="btn" id="ad">＋ បន្ថែមបុគ្គលិក</button>' : ""}</div>
      ${Object.keys(S.extra).length ? `<div class="glass pan" style="margin-bottom:8px"><b>Filter ពីផ្ទាំងគ្រប់គ្រង:</b> ${esc(Object.entries(S.extra).map(([k, v]) => (FILTER_LABEL[k] || k) + " = " + (v === "__none__" ? "(មិនបានបញ្ជាក់)" : v)).join(" · "))} <button class="btn alt" id="cx">✕ សម្អាត</button></div>` : ""}<div class="sub" style="margin-bottom:6px">${r.total} នាក់ · អាយុ/ឆ្នាំបម្រើការងារ ជាតម្លៃគណនា (Calculated)</div>
      <div class="glass tw"><table><thead><tr><th>និយោជិត</th><th>ID</th><th>តួនាទី</th><th>ផ្នែក</th><th>ភេទ</th><th>អាយុ</th><th>ប្រភេទ</th></tr></thead><tbody>${r.items.length ? r.items.map((e) => `<tr data-id="${esc(e.employee_id)}" class="${e.archived_at ? "arch" : ""}"><td><span class="av">${esc((e.name_km || "?")[0])}</span>${esc(e.name_km)}</td><td>${esc(e.employee_id)}</td><td>${nd(e.position)}</td><td>${nd(e.section || e.unit_text)}</td><td>${nd(e.gender)}</td><td>${e.calc.age ?? '<span class="k">No Data</span>'}</td><td><span class="chip ${e.calc.employment_type === "contract" ? "wa" : ""}">${TYPE[e.calc.employment_type] || "—"}</span></td></tr>`).join("") : `<tr><td colspan="7" class="k" style="padding:20px;text-align:center">រកមិនឃើញលទ្ធផល</td></tr>`}</tbody></table></div>
      <div class="pg"><button class="btn alt" id="pv" ${S.page <= 1 ? "disabled" : ""}>‹</button><span>ទំព័រ ${S.page} / ${pages}</span><button class="btn alt" id="nx" ${S.page >= pages ? "disabled" : ""}>›</button></div>`;
    const set = (k, v) => () => { S[k] = typeof v === "function" ? v() : v; if (k !== "page") S.page = 1; directory(); };
    if (keepFocus && $("#q")) { const qi = $("#q"); qi.focus(); if (prevSel && prevSel[0] != null) try { qi.setSelectionRange(prevSel[0], prevSel[1]); } catch (e) { /* ignore */ } }
    $("#q").oninput = () => { clearTimeout(qTm); const val = $("#q").value; qTm = setTimeout(() => { S.q = val; S.page = 1; directory(true); }, 250); };
    $("#q").onkeydown = (e) => { if (e.key === "Enter") { clearTimeout(qTm); S.q = $("#q").value; S.page = 1; directory(true); } };
    $("#fg").onchange = set("gender", () => $("#fg").value); $("#fs").onchange = set("section", () => $("#fs").value); $("#fp").onchange = set("position", () => $("#fp").value); $("#so").onchange = set("sortBy", () => $("#so").value); $("#fa").onchange = set("archived", () => $("#fa").checked);
    $("#pv").onclick = set("page", () => S.page - 1); $("#nx").onclick = set("page", () => S.page + 1);
    $("#v").querySelector("tbody").onclick = (e) => { const tr = e.target.closest("tr[data-id]"); if (tr) location.hash = "#e/" + encodeURIComponent(tr.dataset.id); };
    if ($("#ad")) $("#ad").onclick = () => form(null);
    if ($("#cx")) $("#cx").onclick = () => { S.extra = {}; S.page = 1; directory(); };
    $("#ex").onclick = async () => { const rows = (await A.emp.list(user(), Object.assign({}, q, { page: 1, pageSize: 100000 }))).items, cols = ["employee_id", "name_km", "name_en", "gender", "position", "section", "unit_text", "framework", "education_level"], c = (v) => '"' + String(v == null ? "" : v).replace(/"/g, '""') + '"';
      const csv = "\ufeff" + [cols.concat(["age(calculated)"]).join(",")].concat(rows.map((e) => cols.map((k) => c(e[k])).concat(c(e.calc.age)).join(","))).join("\r\n"); const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" })); a.download = "employees.csv"; a.click(); await A.audit.log({ user: user(), action: "export", module: "employees", note: rows.length + " rows (filtered)" }); };
  }

  /* ---------------- add / edit ---------------- */
  const FIELDS = [["employee_id", "Employee ID", "text", 1], ["name_km", "ឈ្មោះខ្មែរ *", "text"], ["name_en", "English Name", "text"], ["gender", "ភេទ", "sel", 0, ["", "ប្រុស", "ស្រី"]], ["dob", "ថ្ងៃកំណើត", "date"], ["position", "តួនាទី", "text"], ["section", "ផ្នែក", "text"], ["unit_text", "នាយកដ្ឋាន/អង្គភាព/ការិយាល័យ", "text"], ["education_level", "កំរិតវប្បធម៌", "text"], ["framework", "ក្របខណ្ឌ", "text"], ["start_framework", "ថ្ងៃចូលបម្រើ (ក្របខណ្ឌ)", "date"], ["phone", "ទូរស័ព្ទ 🔒", "text"]];
  function form(e) {
    const edit = !!e, draftId = edit ? e.employee_id : "__new__";
    let savedDraft = null;
    try { const raw = JSON.parse(sessionStorage.getItem(DRAFT_KEY) || "null"); if (raw && raw.id === draftId && raw.data) savedDraft = raw.data; } catch (err) { /* ignore */ }
    $("#dc").innerHTML = `<h3>${edit ? "កែប្រែ " + esc(e.employee_id) : "បន្ថែមបុគ្គលិកថ្មី"}</h3>${savedDraft ? `<div class="draft-bar"><span>💾 មានទិន្នន័យព្រាងដែលមិនទាន់រក្សាទុក</span><div><button type="button" class="btn alt" id="drLoad">ស្ដារឡើងវិញ</button> <button type="button" class="btn" id="drDrop" style="background:var(--mu)">លុបព្រាង</button></div></div>` : ""}<div class="fm">${FIELDS.map(([k, l, t, c, o]) => { if (k === "phone" && !can("viewSensitive")) return ""; const v = e ? e[k] : ""; return `<label>${l}${t === "sel" ? `<select name="${k}">${o.map((x) => `<option ${x === v ? "selected" : ""}>${x}</option>`).join("")}</select>` : `<input name="${k}" type="${t}" value="${esc(v)}" ${edit && k === "employee_id" ? "disabled" : ""}>`}</label>`; }).join("")}</div><div id="fe" class="msg er"></div><button class="btn" id="sv">រក្សាទុក</button>`;
    const saveDraft = () => { try { const data = {}; $("#dc").querySelectorAll("[name]").forEach((i) => { if (!i.disabled) data[i.name] = i.value; }); sessionStorage.setItem(DRAFT_KEY, JSON.stringify({ id: draftId, data, ts: Date.now() })); } catch (err) { /* ignore */ } };
    $("#dc").querySelectorAll("[name]").forEach((i) => { i.addEventListener("input", saveDraft); i.addEventListener("change", saveDraft); });
    if ($("#drLoad")) $("#drLoad").onclick = () => { Object.entries(savedDraft).forEach(([k, v]) => { const el = $("#dc").querySelector(`[name="${k}"]`); if (el && !el.disabled) el.value = v; }); $(".draft-bar") && $(".draft-bar").remove(); toast("បានស្ដារទិន្នន័យព្រាង"); };
    if ($("#drDrop")) $("#drDrop").onclick = () => { try { sessionStorage.removeItem(DRAFT_KEY); } catch (err) {} $(".draft-bar") && $(".draft-bar").remove(); };
    dg.showModal(); $("#sv").onclick = async () => { const d = {}; $("#dc").querySelectorAll("[name]").forEach((i) => { if (i.value !== "" && i.value !== "••••") d[i.name] = i.value; else if (edit && i.value === "" && !i.disabled && e[i.name]) d[i.name] = null; });
      try { const r = edit ? await A.emp.update(user(), e.employee_id, d) : await A.emp.create(user(), d); if (!r.ok) return ($("#fe").innerHTML = r.errors.map((x) => esc(x.msg)).join("<br>")); try { sessionStorage.removeItem(DRAFT_KEY); } catch (err) {} clearDirOpts(); dg.close(); toast(edit ? "បានរក្សាទុកការកែប្រែ" : "បានបន្ថែមបុគ្គលិក"); route(); } catch (x) { saveDraft(); $("#fe").textContent = x.message; } };
  }

  /* ---------------- employee 360° profile ---------------- */
  const row = (pairs) => `<dl class="f">${pairs.map(([k, v]) => `<dt>${k}</dt><dd>${v == null || v === "" ? '<span class="k">No Data</span>' : v}</dd>`).join("")}</dl>`;
  async function profile(id) {
    const e = await A.emp.get(user(), id); if (!e) { $("#v").innerHTML = `<div class="glass pan">រកមិនឃើញ ${esc(id)}</div>`; return; }
    $("#ttl").textContent = e.name_km; $("#crumb").innerHTML = `<a href="#emp">បញ្ជីបុគ្គលិក</a> › ${esc(e.employee_id)}`;
    const TABS = [["personal", "ព័ត៌មានផ្ទាល់ខ្លួន"], ["employment", "ការងារ"], ["education", "ការសិក្សា"], ["attleave", "វត្តមាន & ច្បាប់"], ["perf", "ការអនុវត្តការងារ"], ["awards", "រង្វាន់ & មេដាយ"], ["career", "ប្រវត្តិអាជីព"], ["training", "បណ្តុះបណ្តាល"], ["docs", "ឯកសារ"], ["activity", "ប្រវត្តិសកម្មភាព"]], c = e.calc;
    const body = { personal: () => row([["Employee ID", esc(e.employee_id)], ["ឈ្មោះខ្មែរ", esc(e.name_km)], ["English Name", esc(e.name_en)], ["ភេទ", esc(e.gender)], ["ថ្ងៃកំណើត", esc(e.dob)], ["អាយុ <span class=chip>Calculated</span>", c.age], ["ស្ថានភាពគ្រួសារ", esc(MARITAL[String(e.marital_raw || "").toLowerCase()])], ["ទីកន្លែងកំណើត", esc(e.place_of_birth)], ["ទូរស័ព្ទ 🔒", esc(e.phone)], ["អាសយដ្ឋាន 🔒", esc(e.address)], ["Email 🔒", esc(e.email)]]),
      employment: () => row([["នាយកដ្ឋាន/អង្គភាព", esc(e.unit_text)], ["ផ្នែក", esc(e.section)], ["តួនាទី", esc(e.position)], ["ប្រភេទបុគ្គលិក (ពី Prefix ID)", TYPE[c.employment_type]], ["ក្របខណ្ឌ", esc(e.framework)], ["ឋានៈស្មើ", esc(e.equivalent_rank)], ["ថ្នាក់បុគ្គលិក (A/B/C)", esc(e.staff_class)], ["ថ្ងៃចូលបម្រើ: ក្របខណ្ឌ / សាកល្បង / កិច្ចសន្យា / ហាត់ការ", [e.start_framework, e.start_probation, e.start_contract, e.start_intern].map((d) => esc(d || "—")).join(" / ")], ["ឆ្នាំបម្រើការងារ <span class=chip>Calculated</span>", c.years_of_service], ["កំរិតវប្បធម៌", esc(e.education_level)], ["ជំនាញ", esc(e.major_text)], ["ថ្ងៃចូលនិវត្តន៍ <span class=chip>Calculated</span>", `${esc(c.retirement_date || "")}${c.retirement_date ? ` <span class="k">(${esc(c.retirement_rule)})</span>` : ""}`], ["ប្រភពទិន្នន័យ", ORIGIN[e.origin] || esc(e.origin)]]) };
    $("#v").innerHTML = `<div class="glass pan"><div class="hd"><span class="av" style="width:44px;height:44px;font-size:1.1rem">${esc((e.name_km || "?")[0])}</span><div><h2>${esc(e.name_km)} ${e.archived_at ? '<span class="chip wa">Archive</span>' : ""}</h2><div class="k">${esc(e.employee_id)} · ${nd(e.position)} · ${nd(e.section || e.unit_text)}</div></div><span style="flex:1"></span>
      ${can("edit", e) ? '<button class="btn alt" id="ed">កែប្រែ</button>' : ""}${can("archive", e) ? (e.archived_at ? '<button class="btn" id="rs">Restore</button>' : '<button class="btn er" id="ar">Archive</button>') : ""}</div>
      <div class="tabs">${TABS.map(([k, l]) => `<button data-t="${k}" class="${S.tab === k ? "on" : ""}">${l}</button>`).join("")}</div><div id="tb"></div></div>`;
    let seq = 0; const show = async () => { const t = S.tab, my = ++seq; $("#v").querySelectorAll(".tabs button").forEach((b) => b.classList.toggle("on", b.dataset.t === t)); const html = body[t] ? body[t]() : await relatedTab(t, id); if (my === seq) $("#tb").innerHTML = html; }; // ignore stale async renders
    $("#v").querySelector(".tabs").onclick = (ev) => { if (ev.target.dataset.t) { S.tab = ev.target.dataset.t; show(); } }; show();
    if ($("#ed")) $("#ed").onclick = async () => form(await A.p.get("employees", id));
    if ($("#ar")) $("#ar").onclick = () => { $("#dc").innerHTML = `<h3>Archive បុគ្គលិក ${esc(e.employee_id)}</h3><p class="k" style="margin:6px 0 10px">កំណត់ត្រានឹងមិនត្រូវបានលុបទេ — អាច Restore មកវិញបាន។</p><div class="fm"><label>មូលហេតុ Archive<input id="arReason" type="text" placeholder="ឧ. លាឈប់, ចូលនិវត្តន៍…"></label></div><div id="arErr" class="msg er"></div><button type="button" class="btn er" id="arOk">Archive</button>`; dg.showModal(); $("#arReason").focus(); $("#arOk").onclick = async () => { try { const r = $("#arReason").value.trim(); await A.emp.archive(user(), id, r); clearDirOpts(); dg.close(); toast("បាន Archive បុគ្គលិក"); route(); } catch (x) { $("#arErr").textContent = x.message; } }; };
    if ($("#rs")) $("#rs").onclick = () => A.emp.restore(user(), id).then(() => { clearDirOpts(); toast("បាន Restore"); route(); });
  }
  async function relatedTab(t, id) {
    if (t === "education") { const e = await A.emp.get(user(), id), docs = (await A.dc.list(user(), { employee_id: id })).filter((d) => ["education", "professional", "safety"].includes(d.category)), th = (await A.tr.history(user(), id)).filter((r) => r.certificate_no);
      return row([["កម្រិតវប្បធម៌", esc(e.education_level)], ["ជំនាញ / ឯកទេស", esc(e.major_text)], ["គ្រឹះស្ថាន", ""], ["ឆ្នាំបញ្ចប់", ""], ["វិញ្ញាបនបត្រ (ឯកសារ)", docs.map((d) => `${esc(N.DOC_CATEGORIES[d.category])}: ${esc(d.title)} <span class="chip ${d.status === "valid" ? "" : "wa"}">${N.DOC_STATUS[d.status]}</span>`).join("<br>")], ["វិញ្ញាបនបត្របណ្តុះបណ្តាល", th.map((r) => `${esc(r.course.title)} · ${esc(r.certificate_no)}${r.certificate_expiry ? " (ផុត " + esc(r.certificate_expiry) + ")" : ""}`).join("<br>")]]) + '<div class="k" style="margin-top:6px">Excel មានតែកម្រិតវប្បធម៌ និងជំនាញ (អត្ថបទ) — គ្រឹះស្ថាន/ឆ្នាំបញ្ចប់ មិនមានទិន្នន័យ។</div>'; }
    if (t === "attleave") { const year = N.clock.today().getUTCFullYear(), cfg = Object.assign({}, N.defaultConfig().attendanceCodes, await A.set.get("attendanceCodes", {})), recs = await A.emp.related(user(), id, "attendance_records"), bal = await A.leave.balance(user(), id, year), reqs = (await A.leave.list(user())).filter((r) => r.employee_id === id), by = {};
      recs.forEach((r) => { const m = r.date.slice(0, 7), o = (by[m] = by[m] || { n: 0, c: {} }), k = (cfg[r.code_raw] || {}).category || "unspecified"; o.n++; o.c[k] = (o.c[k] || 0) + 1; });
      return `<b>វត្តមានប្រចាំខែ</b>${Object.keys(by).length ? `<div class="tw"><table><thead><tr><th>ខែ</th><th>ក្រឡាមានសញ្ញា</th><th>ចែកតាមប្រភេទ</th></tr></thead><tbody>${Object.entries(by).sort().map(([m, o]) => `<tr><td>${m}</td><td>${o.n}</td><td>${Object.entries(o.c).map(([k, n]) => `${k}: ${n}`).join(" · ")}</td></tr>`).join("")}</tbody></table></div><div class="k">ក្រឡាទទេមិនរាប់ជាអវត្តមាន · កូដមិនទាន់កំណត់ = unspecified</div>` : '<div class="k">No Data</div>'}
        <b style="display:block;margin-top:10px">សមតុល្យច្បាប់ ${year}</b><div class="tw"><table><thead><tr><th>ប្រភេទ</th><th>សិទ្ធិ</th><th>ប្រើ</th><th>រង់ចាំ</th><th>នៅសល់</th></tr></thead><tbody>${Object.entries(bal).map(([k, b]) => `<tr><td>${N.LEAVE_TYPES[k]}</td><td>${b.entitlement == null ? "មិនកំណត់" : b.entitlement}</td><td>${b.used}</td><td>${b.pending}</td><td>${b.remaining == null ? "—" : b.remaining}</td></tr>`).join("")}</tbody></table></div>
        <b style="display:block;margin-top:10px">ប្រវត្តិសំណើច្បាប់</b>${reqs.length ? `<div class="tw"><table><tbody>${reqs.sort((x, y) => (x.from < y.from ? 1 : -1)).map((r) => `<tr><td>${N.LEAVE_TYPES[r.type]}</td><td>${r.from} → ${r.to}</td><td>${r.working_days} ថ្ងៃ</td><td>${N.LEAVE_STATUS[r.status]}</td></tr>`).join("")}</tbody></table></div>` : '<div class="k">No Data</div>'}`; }
    if (t === "career") return N.ui.careerHtml(id);
    if (t === "training") return N.ui.trainingHtml(id);
    if (t === "docs") return N.ui.docsHtml(id);
    if (t === "perf") { const rs = (await A.emp.related(user(), id, "performance_records")).filter((r) => r.variant === "primary"), yrs = [...new Set(rs.map((r) => r.year))].sort();
      if (!rs.length) return '<span class="k">No Data</span>'; const g = (y, p) => rs.find((r) => r.year === y && r.period === p);
      return `<div class="tw"><table><thead><tr><th>ឆ្នាំ</th><th>Q1</th><th>Q2</th><th>Q3</th><th>Q4</th><th>សរុប (Imported)</th><th>មធ្យម Q (Calculated)</th><th>ចំណាត់ថ្នាក់</th></tr></thead><tbody>${yrs.map((y) => { const q = ["Q1", "Q2", "Q3", "Q4"].map((p) => g(y, p)), av = N.calc.avg(q.map((x) => x && x.score)); return `<tr><td>${y}</td>${q.map((x) => `<td>${x ? (x.status ? '<span class="chip wa">មាតុភាព</span>' : x.score) : "—"}</td>`).join("")}<td>${g(y, "Total") ? g(y, "Total").score : "—"}</td><td>${av ?? "—"}</td><td>${g(y, "Rank") ? esc(g(y, "Rank").grade) : "—"}</td></tr>`; }).join("")}</tbody></table></div><div class="k" style="margin-top:6px">ប្រភព: ${esc([...new Set(rs.map((r) => r.origin))].join(", "))} · ការគណនាមធ្យមមិនមែនជាច្បាប់ផ្លូវការ</div>`; }
    if (t === "awards") { const aw = await A.emp.related(user(), id, "awards"), md = await A.emp.related(user(), id, "medals"); const ys = (l) => l.map((x) => x.year).sort().join(", ") || '<span class="k">No Data</span>'; return row([["ជនឆ្នើម (ឆ្នាំ)", ys(aw)], ["មេដាយ (ឆ្នាំ)", ys(md)], ["ប្រភេទមេដាយ", '<span class="k">Excel មិនបែងចែកប្រភេទ</span>']]); }
    if (t === "activity") { if (!can("viewAudit")) return '<span class="k">មានតែ HR ទេដែលអាចមើលប្រវត្តិសកម្មភាព</span>'; const L = await A.audit.list(user(), { employee_id: id }); return L.length ? `<div class="tw"><table><thead><tr><th>ពេលវេលា</th><th>អ្នកប្រើ</th><th>សកម្មភាព</th><th>លទ្ធផល</th></tr></thead><tbody>${L.slice(0, 50).map((x) => `<tr><td>${esc(x.ts.replace("T", " ").slice(0, 19))}</td><td>${esc(x.user)}</td><td>${esc(x.action)} · ${esc(x.module)}${x.note ? " · " + esc(x.note) : ""}</td><td>${esc(x.result)}</td></tr>`).join("")}</tbody></table></div>` : '<span class="k">No Data</span>'; }
  }
  boot().catch((e) => { $("#v").innerHTML = `<div class="glass pan er">${esc(e.message)}</div>`; });
})();
