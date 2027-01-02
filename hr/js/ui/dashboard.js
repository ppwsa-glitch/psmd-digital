/* PRD-HR V8 — Executive Dashboard UI: filters, 4 KPI cards, two chart rows and a details section; every figure comes from DashboardService, "No Data" when unavailable. */
(function () {
  const N = PRDHR, $ = (s) => document.querySelector(s), U = () => N.ui, esc = (s) => U().esc(s);
  let F = { year: 0, org: "", site: "", section: "", type: "", gender: "", status: "active" };
  let charts = [];
  const destroyCharts = () => { charts.forEach((c) => { try { c.destroy(); } catch (e) {} }); charts = []; };
  const nd = (v, suf) => (v == null ? '<span class="k" style="font-size:1rem">No Data</span>' : v + (suf || ""));

  U().resetDash = () => { F = { year: 0, org: "", site: "", section: "", type: "", gender: "", status: "active" }; }; // filters are cleared when the user/role changes
  U().views.home = async function () {
    const { A, user } = U(), u = user(); destroyCharts(); $("#ttl").textContent = "ផ្ទាំងគ្រប់គ្រង HR"; $("#crumb").textContent = "ទិដ្ឋភាព › ផ្ទាំងគ្រប់គ្រង";
    if (!(await A.p.count("employees"))) { $("#v").innerHTML = '<div class="glass pan"><b>No Data</b><div class="k">មិនទាន់មានបុគ្គលិក — ទៅ «បញ្ជីបុគ្គលិក» ដើម្បីផ្ទុក Demo 262 ឬ Import Excel។</div></div>'; return; }
    const D = await A.ds.build(u, F), K = D.kpi;
    const opts = (list, cur, all0) => (all0 ? `<option value="">${all0}</option>` : "") + list.map(([v, l]) => `<option value="${esc(v)}" ${String(v) === String(cur) ? "selected" : ""}>${esc(l)}</option>`).join("");
    const pick = (id, label, list, cur, all0) => `<label class="hrd-f"><span>${label}</span><select id="${id}">${opts(list, cur, all0)}</select></label>`;
    let apCount = 0, docSum = null, nf = [];
    try { apCount = (await A.ap.inbox(u)).length; } catch (e) { /* optional */ }
    try { docSum = await A.dc.summary(u); } catch (e) { /* optional */ }
    try { nf = await A.nf.list(u); } catch (e) { /* optional */ }
    const rows = (await A.emp.list(u, { pageSize: 100000, includeArchived: true })).items.filter((e) => D.ids.has(e.employee_id));
    const today = N.dates.iso(N.clock.today()), thisYear = +today.slice(0, 4), GEN = ["ប្រុស", "ស្រី"];
    const newThisMonth = rows.filter((e) => String(e.start_framework || "").slice(0, 7) === today.slice(0, 7)).length;

    /* វត្តមាន៖ ថ្ងៃនេះ បើគ្មានទេ យកថ្ងៃចុងក្រោយដែលមានទិន្នន័យ */
    const codes = Object.assign({}, (await A.an.cfg()).attendanceCodes, await A.set.get("attendanceCodes", {}));
    const att = (await A.emp.relatedAll(u, "attendance_records")).filter((r) => D.ids.has(r.employee_id) && r.date <= today && r.date.startsWith(String(D.year)));
    const day = att.map((r) => r.date).sort().pop(), dayRows = att.filter((r) => r.date === day), cat = (r) => (codes[r.code_raw] || {}).category || "unspecified";
    const present = dayRows.filter((r) => cat(r) === "present").length, absent = dayRows.filter((r) => cat(r) === "absent").length, rate = present + absent ? Math.round((present / (present + absent)) * 1000) / 10 : null;

    const retiringNow = rows.filter((e) => e.calc.years_until_retirement != null && e.calc.years_until_retirement >= 0 && String(e.calc.retirement_date).slice(0, 4) === String(thisYear)).length;
    const retYears = [0, 1, 2, 3, 4].map((i) => String(thisYear + i)), retData = retYears.map((y) => (D.dist.retirement.find((b) => b.key === y) || { n: 0 }).n);
    const AGES = ["<25", "25–34", "35–44", "45–54", "55+"], CLS = [...new Set(["A", "B", "C"].concat(D.dist.staffClass.map((b) => b.key)))];
    const byGender = (keys, field) => GEN.map((g) => keys.map((k) => rows.filter((e) => e.gender === g && field(e) === k).length));
    const ageG = byGender(AGES, (e) => e.calc.age_group), clsG = byGender(CLS, (e) => e.staff_class);
    const pct = (n, t) => (t ? Math.round((n / t) * 1000) / 10 : 0), permanent = rows.filter((e) => e.calc.employment_type === "permanent").length;
    const split = (parts, total) => `<div class="hrd-bar">${parts.map(([n, c]) => `<i style="width:${pct(n, total)}%;background:${c}"></i>`).join("")}</div>`;
    const dot = (c, t) => `<span><em style="background:${c}"></em>${t}</span>`;
    const C1 = "#5b45c9", C2 = "#a78bfa", BLUE = "#4a8fe7";
    const kpi = (ico, label, value, extra, bar, foot, attr) => `<${attr ? "button type='button' " + attr : "div"} class="glass hrd-kpi"><div class="hrd-kh"><i data-lucide="${ico}"></i>${label}</div><div class="hrd-val">${value}<small>${extra || ""}</small></div>${bar}<div class="hrd-foot">${foot}</div></${attr ? "button" : "div"}>`;
    const df = (f) => `data-f='${esc(JSON.stringify(f))}'`;

    const alerts = [];
    const alert_ = (label, n, unit, attr) => { if (n) alerts.push(`<li><${attr.startsWith("href") ? "a" : "button type='button'"} ${attr}><i>!</i><span>${label}</span><b>${n} ${unit}</b></${attr.startsWith("href") ? "a" : "button"}></li>`); };
    alert_(`ជិតចូលនិវត្តន៍ (ក្នុង ${D.threshold} ឆ្នាំ)`, K.retiring, "នាក់", df({ retireWithin: D.threshold }));
    alert_("ឯកសារផុតកំណត់", docSum && docSum.expired, "ច្បាប់", 'href="#docs"');
    alert_("ឯកសារជិតផុតកំណត់", docSum && docSum.expiring, "ច្បាប់", 'href="#docs"');
    alert_("ពិនិត្យសំណើច្បាប់សម្រាក", nf.filter((n) => n.category === "leave").length, "សំណើ", 'href="#leave"');
    alert_("ពិនិត្យសំណើដំឡើងតួនាទី", nf.filter((n) => n.category === "promotion").length, "សំណើ", 'href="#career"');
    alert_("ការងាររង់ចាំអនុម័ត", apCount, "ការងារ", 'href="#approvals"');

    const dqFields = [["education_level", "កម្រិតវប្បធម៌", "education"], ["staff_class", "ថ្នាក់ A/B/C", "staffClass"], ["dob", "ថ្ងៃកំណើត", "dob"], ["position", "តួនាទី", "position"], ["section", "ផ្នែក", "section"], ["framework", "ក្របខណ្ឌ", "framework"]];
    const dq = dqFields.filter(([, , k]) => D.unspecified[k]).map(([k, l, x]) => `<button type="button" class="action-pill wa" ${df({ [k]: "__none__" })}>${l}: <b>${D.unspecified[x]}</b></button>`).join("") || '<span class="action-pill ok">✓ ទិន្នន័យសំខាន់ៗពេញលេញ</span>';
    const mini = (l, v, sub, href) => `<a href="${href}" class="glass hrd-kpi"><div class="hrd-kh">${l}</div><div class="hrd-val">${v}</div><div class="hrd-foot">${sub}</div></a>`;
    const box = (id, h, has) => (has ? `<div class="hrd-ch" style="height:${h}px"><canvas id="ch-${id}" aria-label="${id}"></canvas></div>` : '<span class="k">No Data</span>');
    const panel = (cls, title, inner) => `<div class="glass hrd-pan ${cls}"><h3>${title}</h3>${inner}</div>`;
    const yrs = [...new Set(D.years.concat(D.year))].sort((a, b) => b - a);
    const more = F.site || F.section || F.type || F.gender;

    $("#v").innerHTML = `<style>
.hrd-top{display:flex;gap:10px;flex-wrap:wrap;align-items:flex-end;margin-bottom:12px}
.hrd-top[hidden]{display:none}
.hrd-f{display:grid;gap:1px;font-size:.7rem;color:var(--mu);min-width:0}.hrd-f select{max-width:240px;height:36px;padding:4px 10px;font-size:.8rem}
.hrd-top input{flex:0 1 260px;min-width:0;margin-left:auto;height:36px;padding:4px 12px;font-size:.8rem}
.hrd-top .btn,.hrd-tg{height:36px;padding:0 14px;font-size:.8rem;white-space:nowrap}
.hrd-tg{border:1px solid #dcdeeb;border-radius:8px;background:#fff;color:var(--tx);font-family:inherit;cursor:pointer}
.hrd-kpis{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px;margin-bottom:12px}
html body .hrd-kpi{display:flex;flex-direction:column;text-align:left;padding:12px 14px;font:inherit;color:inherit;text-decoration:none;min-width:0}button.hrd-kpi,a.hrd-kpi{cursor:pointer}
button.hrd-kpi:hover,a.hrd-kpi:hover{border-color:#b9aef0}
.hrd-kh{display:flex;gap:8px;align-items:center;font-weight:700;font-size:.8rem}.hrd-kh svg{width:18px;height:18px;color:var(--ac)}
.hrd-val{font-size:1.5rem;font-weight:800;line-height:1.5}.hrd-val small{font-size:.72rem;font-weight:600;color:#17895f;margin-left:8px}
.hrd-bar{display:flex;height:5px;border-radius:5px;overflow:hidden;background:#eceef6;margin:2px 0 6px}
.hrd-foot{display:flex;flex-wrap:wrap;gap:2px 14px;font-size:.73rem;min-height:1.4em}.hrd-foot em{display:inline-block;width:8px;height:8px;border-radius:50%;margin-right:5px}
.hrd-col{display:grid;justify-content:center;margin-top:8px}
.hrd-row{display:grid;gap:12px;margin-bottom:12px}
.hrd-r1{grid-template-columns:minmax(0,1.6fr) minmax(0,1.25fr) minmax(0,1fr)}.hrd-r2{grid-template-columns:repeat(3,minmax(0,1fr))}
html body .hrd-pan{padding:12px 14px;min-width:0}.hrd-pan h3{font-size:.82rem;margin:0 0 8px}.hrd-ch{position:relative}
.hrd-split{display:grid;grid-template-columns:minmax(0,2fr) minmax(0,3fr);gap:10px}
.hrd-alerts{list-style:none;margin:0;padding:0}.hrd-alerts li{border-bottom:1px solid #eceef6}
.hrd-alerts a,.hrd-alerts button{display:flex;gap:8px;align-items:center;width:100%;border:0;background:none;font:inherit;font-size:.76rem;color:inherit;text-decoration:none;padding:7px 0;cursor:pointer;text-align:left}
.hrd-alerts i{flex:none;width:16px;height:16px;border-radius:50%;background:#dc3545;color:#fff;font-style:normal;font-weight:800;display:grid;place-items:center;font-size:.66rem}
.hrd-alerts b{margin-left:auto;color:#dc3545;white-space:nowrap}
.hrd-detail>summary{cursor:pointer;font-weight:700;padding:6px 0;font-size:.84rem;color:var(--mu)}
@media(max-width:1100px){.hrd-kpis{grid-template-columns:repeat(2,minmax(0,1fr))}.hrd-r1,.hrd-r2{grid-template-columns:repeat(2,minmax(0,1fr))}.hrd-wide{grid-column:1/-1}}
@media(max-width:760px){.hrd-kpis,.hrd-r1,.hrd-r2{grid-template-columns:minmax(0,1fr)}.hrd-top input{margin-left:0;flex:1 1 100%}.hrd-split{grid-template-columns:minmax(0,2fr) minmax(0,3fr)}}</style>
    <div class="hrd-top">${pick("fu", "អង្គភាព/នាយកដ្ឋាន", D.options.org.map((x) => [x, x]), F.org, "ទាំងអស់")}${pick("fy", "ឆ្នាំ", yrs.map((y) => [y, "ឆ្នាំ " + y]), D.year)}${pick("fa", "ស្ថានភាព", [["active", "កំពុងបម្រើការងារ"], ["archived", "Archive"], ["all", "ទាំងអស់"]], D.status)}<input id="fq" type="search" placeholder="ស្វែងរកឈ្មោះ ឬ ID រួចចុច Enter" aria-label="ស្វែងរកបុគ្គលិក"><button type="button" class="hrd-tg" id="ftg" aria-expanded="${!!more}">Filter បន្ថែម</button><button type="button" class="btn" id="frep">ទាញយករបាយការណ៍</button></div>
    <div class="hrd-top hrd-more" id="fmore" ${more ? "" : "hidden"}>${pick("fl", "រោងចក្រ/ទីតាំង", D.options.site, F.site, "ទាំងអស់")}${pick("fs", "ផ្នែក", D.options.section.map((x) => [x, x]), F.section, "ទាំងអស់")}${pick("ft", "ប្រភេទ", Object.entries(N.EMP_TYPE_LABEL), F.type, "ទាំងអស់")}${pick("fg", "ភេទ", GEN.map((g) => [g, g]), F.gender, "ទាំងអស់")}<button type="button" class="btn" id="fc">សម្អាត Filter</button></div>
    <div class="hrd-kpis">
      ${kpi("users", "ចំនួនបុគ្គលិកសរុប", `${K.total} នាក់`, newThisMonth ? `+${newThisMonth} ខែនេះ` : "", split([[K.male, BLUE], [K.female, C2]], K.total), dot(BLUE, `ប្រុស ${K.male}`) + dot(C2, `ស្រី ${K.female}`), df({}))}
      ${kpi("id-card", "ពេញសិទ្ធិ / កិច្ចសន្យា", `${permanent} / ${K.contract} នាក់`, "", split([[permanent, C1], [K.contract, C2]], K.total), dot(C1, `ពេញសិទ្ធិ ${pct(permanent, K.total)}%`) + dot(C2, `កិច្ចសន្យា ${pct(K.contract, K.total)}%`) + (K.total - permanent - K.contract ? `<span>ផ្សេងៗ ${K.total - permanent - K.contract}</span>` : ""), "")}
      ${kpi("calendar-check", day === today ? "វត្តមានថ្ងៃនេះ" : "វត្តមាន" + (day ? " " + day : ""), rate == null ? "No Data" : rate + "%", rate == null ? "" : `${present} នាក់`, split([[rate || 0, C1]], 100), day && rate == null ? `<span>${dayRows.length} ក្រឡា · កំណត់កូដវត្តមាន →</span>` : day ? dot(C2, `អវត្តមាន ${absent} នាក់`) + (dayRows.length - present - absent ? `<span>ច្បាប់/ផ្សេងៗ ${dayRows.length - present - absent}</span>` : "") : "<span>មិនទាន់មានទិន្នន័យវត្តមាន</span>", 'data-go="#att"')}
      ${kpi("hourglass", "ចូលនិវត្តន៍ឆ្នាំនេះ", `${retiringNow} នាក់`, "", split([[retiringNow, "#dc3545"]], K.total), `<span>ជិតដល់កំណត់ (${D.threshold} ឆ្នាំ): ${K.retiring} នាក់</span>`, retiringNow ? df({ retireYear: String(thisYear), retireWithin: 5 }) : "")}
    </div>
    <div class="hrd-row hrd-r1">
      ${panel("hrd-wide", "ស្ថិតិបុគ្គលិកតាមអង្គភាព / ការិយាល័យ", box("office", Math.max(200, D.dist.office.length * 24 + 30), D.dist.office.length))}
      ${panel("", "ភេទ និងកម្រិតវប្បធម៌", `<div class="hrd-split"><div>${box("gender", 140, K.male + K.female)}<div class="hrd-foot hrd-col">${dot(BLUE, `ប្រុស ${pct(K.male, K.total)}%`)}${dot(C2, `ស្រី ${pct(K.female, K.total)}%`)}</div></div><div>${box("education", 196, D.dist.education.length)}</div></div>`)}
      ${panel("", "ការបែងចែកតាមថ្នាក់ (A / B / C)", box("cls", 200, D.dist.staffClass.length) + (D.unspecified.staffClass ? `<div class="k">មិនមានទិន្នន័យ: ${D.unspecified.staffClass} នាក់</div>` : ""))}
    </div>
    <div class="hrd-row hrd-r2">
      ${panel("", `ព្យាករណ៍ចូលនិវត្តន៍ (${retYears[0]} – ${retYears[4]})`, box("retirement", 170, K.total))}
      ${panel("", "ក្រុមអាយុ តាមភេទ", box("age", 170, rows.some((e) => e.calc.age != null)))}
      ${panel("hrd-wide", "ការជូនដំណឹងបន្ទាន់ & កិច្ចការត្រូវធ្វើ", `<ul class="hrd-alerts">${alerts.join("") || '<li class="k" style="padding:9px 0">✓ គ្មានការងារបន្ទាន់នៅពេលនេះ</li>'}</ul><a href="#notif" style="font-size:.78rem">ការជូនដំណឹងទាំងអស់ →</a>`)}
    </div>
    <details class="hrd-detail"><summary>ព័ត៌មានលម្អិតបន្ថែម (ឆ្នាំបម្រើការងារ · ក្របខណ្ឌ · រង្វាន់ · ការវាយតម្លៃ)</summary>
      <div class="hrd-kpis">${mini("ជនឆ្នើម", K.outstandingEver, `ឆ្នាំ ${D.year}: ${K.outstandingYear} · មធ្យមពិន្ទុ ${nd(K.outstandingScoreAvg)}`, "#awards")}${mini("មេដាយការងារ", K.medalTotal, `បុគ្គលិក ${K.medalEmployees} នាក់ · ឆ្នាំ ${D.year}: ${K.medalYear}`, "#awards")}${mini(`មធ្យមពិន្ទុ ${D.year}`, nd(D.perf.avg), `បានវាយតម្លៃ ${D.perf.evaluated} នាក់`, "#perf")}${mini("អាយុជាមធ្យម", nd(K.avgAge), `ឆ្នាំបម្រើការងារមធ្យម ${nd(K.avgService)}`, "#retire")}</div>
      <div class="hrd-row hrd-r2">${panel("", "ឆ្នាំបម្រើការងារ", box("service", 200, D.dist.service.length))}${panel("", "ក្របខណ្ឌ", box("framework", Math.max(200, D.dist.framework.length * 30 + 30), D.dist.framework.length))}${panel("hrd-wide", "ទិន្នន័យមិនទាន់ពេញលេញ", `<div class="dq-chips">${dq}</div>`)}</div>
    </details>`;

    const set = (id, k, num) => ($("#" + id).onchange = () => { F[k] = num ? +$("#" + id).value : $("#" + id).value; U().views.home(); });
    set("fy", "year", true); set("fl", "site"); set("fs", "section"); set("ft", "type"); set("fg", "gender"); set("fa", "status");
    $("#fu").onchange = () => { F.org = $("#fu").value; F.site = ""; U().views.home(); };
    $("#ftg").onclick = () => { const m = $("#fmore"); m.hidden = !m.hidden; $("#ftg").setAttribute("aria-expanded", String(!m.hidden)); };
    $("#fc").onclick = () => { F = { year: 0, org: "", site: "", section: "", type: "", gender: "", status: "active" }; U().views.home(); };
    const base = () => Object.fromEntries(Object.entries({ org: F.org, site: F.site, section: F.section, type: F.type, gender: F.gender }).filter(([, v]) => v));
    const open = (f) => U().openDirectory(Object.assign(base(), f));
    $("#fq").onkeydown = (e) => { const q = $("#fq").value.trim(); if (e.key === "Enter" && q) open({ search: q }); };
    $("#frep").onclick = () => (location.hash = "#reports");
    $("#v").querySelectorAll("button[data-f]").forEach((b) => (b.onclick = () => open(JSON.parse(b.dataset.f))));
    $("#v").querySelectorAll("[data-go]").forEach((b) => (b.onclick = () => (location.hash = b.dataset.go)));

    if (window.lucide) window.lucide.createIcons();
    if (typeof window.Chart === "undefined") return;
    const cs = getComputedStyle(document.documentElement), mu = cs.getPropertyValue("--mu").trim() || "#777391", font = cs.getPropertyValue("--f-ui").trim() || "system-ui, sans-serif";
    const draw = (id, type, labels, datasets, onPick, extra) => {
      const cv = document.getElementById("ch-" + id); if (!cv) return;
      const hbar = type === "hbar", ring = type === "doughnut", axis = (grid) => ({ beginAtZero: true, ticks: { color: mu, precision: 0, font: { family: font, size: 10 } }, grid: { display: grid, color: "rgba(122,106,174,.14)" } });
      charts.push(new window.Chart(cv, { type: ring ? "doughnut" : "bar", data: { labels, datasets: datasets.map((d) => Object.assign({ borderRadius: ring ? 0 : 3, maxBarThickness: 22 }, d)) },
        options: Object.assign({ responsive: true, maintainAspectRatio: false, indexAxis: hbar ? "y" : "x",
          onClick: (_, els) => { if (els && els.length && onPick) onPick(els[0].index, els[0].datasetIndex); },
          onHover: (ev, els) => { if (ev.native && ev.native.target) ev.native.target.style.cursor = els.length && onPick ? "pointer" : "default"; },
          plugins: { legend: { display: !ring && datasets.length > 1, position: "bottom", labels: { color: mu, boxWidth: 10, font: { family: font, size: 11 } } } },
          scales: ring ? {} : { x: axis(hbar), y: axis(!hbar) } }, extra || {}) }));
    };
    const dist = (id, type) => { const l = D.dist[id]; if (l.length) draw(id, type, l.map((b) => b.label), [{ data: l.map((b) => b.n), backgroundColor: C1 }], (i) => open(l[i].filter)); };
    const pair = (id, keys, labels, data, field) => draw(id, "bar", labels, GEN.map((g, i) => ({ label: g, data: data[i], backgroundColor: i ? C2 : C1 })), (k, g) => open({ [field]: keys[k], gender: GEN[g] }));
    dist("office", "hbar"); dist("education", "bar"); dist("service", "bar"); dist("framework", "hbar");
    draw("gender", "doughnut", GEN, [{ data: [K.male, K.female], backgroundColor: [BLUE, C2] }], (i) => open({ gender: GEN[i] }), { cutout: "62%" });
    pair("cls", CLS, CLS, clsG, "staff_class"); pair("age", AGES, AGES, ageG, "ageGroup");
    draw("retirement", "bar", retYears, [{ data: retData, backgroundColor: C1 }], (i) => { if (retData[i]) open({ retireYear: retYears[i], retireWithin: 5 }); });
  };
})();
