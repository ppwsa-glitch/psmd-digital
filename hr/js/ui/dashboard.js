/* PRD-HR V8 — Executive Dashboard UI (Phase 5a). Replaces V7's hard-coded cards; every figure comes from DashboardService, "No Data" when unavailable. */
(function () {
  const N = PRDHR, $ = (s) => document.querySelector(s), U = () => N.ui, esc = (s) => U().esc(s);
  let F = { year: 0, org: "", site: "", section: "", type: "", gender: "", status: "active" };
  let charts = [];
  const destroyCharts = () => { charts.forEach((c) => { try { c.destroy(); } catch (e) {} }); charts = []; };
  const PALETTE = ["#7857e8", "#4aa3ff", "#16a878", "#e5a13b", "#e35d79", "#a78bfa", "#38bdf8", "#fb7185", "#34d399", "#f59e0b"];
  const nd = (v, suf) => (v == null ? '<span class="k" style="font-size:1rem">No Data</span>' : v + (suf || ""));
  const chartBox = (list, id, kind, h) => {
    if (!list.length) return '<span class="k">No Data</span>';
    if (typeof window.Chart === "undefined") {
      const mx = Math.max(...list.map((b) => b.n), 1);
      return `<div class="chart-fb">${list.map((b, i) => `<div class="chart-fb-row" data-d="${id}" data-i="${i}"><span>${esc(b.label)}</span><div class="chart-fb-track"><i style="width:${Math.max(3, Math.round((b.n / mx) * 100))}%"></i></div><span class="chart-fb-n">${b.n}</span></div>`).join("")}</div>`;
    }
    const ch = h || (kind === "hbar" ? Math.max(150, list.length * 32 + 24) : kind === "doughnut" ? 210 : 200);
    return `<div class="chart-wrap" style="height:${ch}px"><canvas id="ch-${id}" aria-label="${id}"></canvas></div>`;
  };
  const mountChart = (list, id, kind, onPick) => {
    if (!list.length || typeof window.Chart === "undefined") return;
    const cv = document.getElementById("ch-" + id); if (!cv) return;
    const cs = getComputedStyle(document.documentElement), tx = cs.getPropertyValue("--tx").trim() || "#242044", mu = cs.getPropertyValue("--mu").trim() || "#777391", ac = cs.getPropertyValue("--ac").trim() || "#7857e8", font = cs.getPropertyValue("--f-ui").trim() || "system-ui, sans-serif";
    const labels = list.map((b) => b.label), data = list.map((b) => b.n), tot = data.reduce((s, n) => s + n, 0) || 1;
    const isDoughnut = kind === "doughnut", isHbar = kind === "hbar";
    const cfg = {
      type: isDoughnut ? "doughnut" : "bar",
      data: {
        labels,
        datasets: [{
          data,
          backgroundColor: isDoughnut ? labels.map((_, i) => PALETTE[i % PALETTE.length]) : ac + "cc",
          hoverBackgroundColor: isDoughnut ? labels.map((_, i) => PALETTE[i % PALETTE.length]) : ac,
          borderRadius: isDoughnut ? 4 : 8,
          borderWidth: isDoughnut ? 2 : 0,
          borderColor: "rgba(255,255,255,.85)",
          maxBarThickness: 28
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        indexAxis: isHbar ? "y" : "x",
        onClick: (_, els) => { if (els && els.length) onPick(els[0].index); },
        onHover: (ev, els) => { if (ev.native && ev.native.target) ev.native.target.style.cursor = els.length ? "pointer" : "default"; },
        plugins: {
          legend: { display: isDoughnut, position: "right", labels: { color: tx, font: { family: font, size: 12 }, boxWidth: 12, padding: 10 } },
          tooltip: {
            callbacks: {
              label: (ctx) => { const v = ctx.parsed && typeof ctx.parsed === "object" ? (isHbar ? ctx.parsed.x : ctx.parsed.y) : ctx.parsed; return ` ${v} នាក់ (${Math.round((v / tot) * 1000) / 10}%)`; }
            }
          }
        },
        scales: isDoughnut ? {} : {
          x: { beginAtZero: true, ticks: { color: mu, precision: 0, font: { family: font, size: 11 } }, grid: { color: isHbar ? "rgba(122,106,174,.14)" : "transparent" } },
          y: { beginAtZero: true, ticks: { color: isHbar ? tx : mu, precision: 0, font: { family: font, size: 11 } }, grid: { color: isHbar ? "transparent" : "rgba(122,106,174,.14)" } }
        }
      }
    };
    charts.push(new window.Chart(cv, cfg));
  };

  U().resetDash = () => { F = { year: 0, org: "", site: "", section: "", type: "", gender: "", status: "active" }; }; // filters are cleared when the user/role changes
  U().views.home = async function () {
    const { A, user } = U(), u = user(); destroyCharts(); $("#ttl").textContent = "ផ្ទាំងគ្រប់គ្រង HR"; $("#crumb").textContent = "ទិដ្ឋភាព › ផ្ទាំងគ្រប់គ្រង";
    if (!(await A.p.count("employees"))) { $("#v").innerHTML = '<div class="glass pan"><b>No Data</b><div class="k">មិនទាន់មានបុគ្គលិក — ទៅ «បញ្ជីបុគ្គលិក» ដើម្បីផ្ទុក Demo 262 ឬ Import Excel។</div></div>'; return; }
    const D = await A.ds.build(u, F), K = D.kpi, nf = (await A.nf.list(u)).slice(0, 5), sel = (id, opts, cur, all0) => `<select id="${id}"><option value="">${all0}</option>${opts.map(([v, l]) => `<option value="${esc(v)}" ${String(v) === String(cur) ? "selected" : ""}>${esc(l)}</option>`).join("")}</select>`;
    let apCount = 0, docSum = null;
    try { apCount = (await A.ap.inbox(u)).length; } catch (e) { /* optional */ }
    try { docSum = await A.dc.summary(u); } catch (e) { /* optional */ }
    const actPills = [];
    if (apCount) actPills.push(`<a class="action-pill wa" href="#approvals">✅ រង់ចាំអនុម័ត <b>${apCount}</b></a>`);
    if (docSum && docSum.expired) actPills.push(`<a class="action-pill er" href="#docs">📄 ឯកសារផុតកំណត់ <b>${docSum.expired}</b></a>`);
    if (docSum && docSum.expiring) actPills.push(`<a class="action-pill wa" href="#docs">⏳ ឯកសារជិតផុតកំណត់ <b>${docSum.expiring}</b></a>`);
    if (K.retiring) actPills.push(`<button type="button" class="action-pill wa" data-f='${esc(JSON.stringify({ retireWithin: D.threshold }))}'>🌅 ជិតចូលនិវត្តន៍ <b>${K.retiring}</b></button>`);
    const actionBar = `<div class="glass action-bar"><div class="action-bar-title">📌 ការងារត្រូវធ្វើ</div><div class="action-items">${actPills.length ? actPills.join("") : '<span class="action-pill ok">✓ គ្មានការងារបន្ទាន់នៅពេលនេះ</span>'}</div></div>`;
    const dqFields = [["education_level", "កម្រិតវប្បធម៌", D.unspecified.education || 0], ["staff_class", "ថ្នាក់ A/B/C", D.unspecified.staffClass || 0], ["dob", "ថ្ងៃកំណើត", D.unspecified.dob || 0], ["position", "តួនាទី", D.unspecified.position || 0], ["section", "ផ្នែក", D.unspecified.section || 0], ["framework", "ក្របខណ្ឌ", D.unspecified.framework || 0]];
    const dqMissing = dqFields.filter(([, , n]) => n > 0), dqTotalCells = Math.max(1, K.total * dqFields.length), dqFilled = dqTotalCells - dqFields.reduce((s, [, , n]) => s + n, 0), dqPct = K.total ? Math.round((dqFilled / dqTotalCells) * 100) : 100;
    const dqBar = `<div class="glass dq-bar"><div class="dq-meta">🧹 ទិន្នន័យមិនទាន់ពេញលេញ <span class="dq-pct${dqMissing.length ? "" : " ok"}">${dqPct}% ពេញលេញ</span></div><div class="dq-chips">${dqMissing.length ? dqMissing.map(([k, l, n]) => `<button type="button" class="action-pill wa" data-f='${esc(JSON.stringify({ [k]: "__none__" }))}'>${esc(l)}: <b>${n}</b></button>`).join("") : '<span class="action-pill ok">✓ ទិន្នន័យសំខាន់ៗពេញលេញ</span>'}</div></div>`;
    const attSub = K.attendanceRate == null ? `${K.attendanceMonth ? `${K.attendanceMonth} · ${K.attendanceMarked} ក្រឡា · ត្រូវកំណត់កូដ` : "គ្មានទិន្នន័យវត្តមាន"}<br><span class="kpi-act">${K.attendanceMarked ? "កំណត់កូដវត្តមាន →" : "បើក / Import វត្តមាន →"}</span>` : `${K.attendanceMonth} · ${K.attendanceMarked} ក្រឡា`;
    const yrs = [...new Set(D.years.concat(D.year))].sort((a, b) => b - a), card = (l, v, sub, flt, ico, tip) => { const inner = `<div class="kpi-head"><div class="k">${l}${tip ? `<span class="info-tip" title="${esc(tip)}" aria-label="${esc(tip)}">i</span>` : ""}</div>${ico ? `<span class="kpi-ico" aria-hidden="true">${ico}</span>` : ""}</div><b class="kpi-val">${v}</b><div class="kpi-sub">${sub || ""}</div>`; return typeof flt === "string" ? `<a href="${flt}" class="glass pan kl kpi-card">${inner}</a>` : `<${flt ? 'button type="button" data-f=\'' + esc(JSON.stringify(flt)) + "'" : "div"} class="glass pan kpi-card${flt ? " kl" : ""}" style="text-align:left">${inner}</${flt ? "button" : "div"}>`; };
    $("#v").innerHTML = `<div class="tools"><select id="fy">${yrs.map((y) => `<option ${y === D.year ? "selected" : ""}>${y}</option>`).join("")}</select>${sel("fu", D.options.org.map((x) => [x, x]), F.org, "ការិយាល័យ/អង្គភាពទាំងអស់")}${sel("fl", D.options.site, F.site, "រោងចក្រ/ទីតាំងទាំងអស់")}${sel("fs", D.options.section.map((x) => [x, x]), F.section, "ផ្នែកទាំងអស់")}${sel("ft", Object.entries(N.EMP_TYPE_LABEL), F.type, "ប្រភេទទាំងអស់")}${sel("fg", [["ប្រុស", "ប្រុស"], ["ស្រី", "ស្រី"]], F.gender, "ភេទទាំងអស់")}${sel("fa", [["active", "កំពុងបម្រើការងារ"], ["archived", "Archive"], ["all", "ទាំងអស់"]], D.status, "")}<button class="btn alt" id="fc">សម្អាត Filter</button></div>
     <div class="k" style="margin-bottom:8px">ព័ត៌មានបុគ្គលិក (អាយុ, ឆ្នាំបម្រើការងារ, និវត្តន៍) គណនាត្រឹមថ្ងៃនេះ · ឆ្នាំ ${D.year} ប៉ះពាល់តែពិន្ទុ, វត្តមាន, ជនឆ្នើម · ចុចកាត/ជួរ ដើម្បីបើកបញ្ជីបុគ្គលិកដែលត្រូវគ្នា</div>
     ${actionBar}
     <div class="grid kpi-grid">${card("បុគ្គលិកសរុប", K.total, `ស្រី ${K.female} នាក់`, {}, "👥")}${card("បុគ្គលិកកិច្ចសន្យា", K.contract, "ពី Prefix ID", { type: "contract" }, "📝")}${card("ជិតចូលនិវត្តន៍", K.retiring, `ក្នុង ${D.threshold} ឆ្នាំ`, { retireWithin: D.threshold }, "🌅", D.retirementRule)}${card("អត្រាវត្តមាន", nd(K.attendanceRate, "%"), attSub, "#att", "🗓")}${card("ជនឆ្នើម", K.outstandingEver, `ធ្លាប់ទទួលបាន · ឆ្នាំ ${D.year}: ${K.outstandingYear}<br>មធ្យម: ${nd(K.outstandingScoreAvg)} · អតិ: ${nd(K.outstandingScoreMax)} · អប្ប: ${nd(K.outstandingScoreMin)}`, "#awards", "⭐")}${card("មេដាយការងារ", K.medalTotal, `បុគ្គលិក ${K.medalEmployees} នាក់<br>ឆ្នាំ ${D.year}: ${K.medalYear}`, "#awards", "🏅")}<button type="button" id="eduCard" class="glass pan kl kpi-card"><div class="kpi-head"><div class="k">កម្រិតវប្បធម៌</div><span class="kpi-ico" aria-hidden="true">🎓</span></div><b class="kpi-val">${D.dist.education.length ? K.total - D.unspecified.education : nd(null)}</b><div class="kpi-sub">${D.dist.education.slice(0, 3).map((b) => `${esc(b.label)}: ${b.n}`).join("<br>")}${D.unspecified.education ? `<br>មិនមានទិន្នន័យ: ${D.unspecified.education} នាក់` : ""}</div></button></div>
     ${dqBar}
     <div class="two" style="margin-top:12px"><div class="glass pan"><b>តាមនាយកដ្ឋាន/អង្គភាព</b>${chartBox(D.dist.office, "office", "hbar")}</div><div class="glass pan"><b>តាមភេទ</b>${chartBox(D.dist.gender, "gender", "doughnut", 180)}<b style="display:block;margin-top:14px">តាមក្រុមអាយុ</b>${chartBox(D.dist.age, "age", "bar", 185)}</div></div>
     <div class="two" style="margin-top:12px"><div class="glass pan" id="eduPan"><b>កម្រិតវប្បធម៌</b>${chartBox(D.dist.education, "education", "hbar")}<div class="k" style="margin-top:6px">មិនមានទិន្នន័យ: ${D.unspecified.education} នាក់</div></div><div class="glass pan"><b>ប្រភេទបុគ្គលិក</b>${chartBox(D.dist.type, "type", "doughnut", 175)}<b style="display:block;margin-top:12px">ថ្នាក់បុគ្គលិក (A/B/C)</b>${chartBox(D.dist.staffClass, "staffClass", "bar", 160)}<div class="k" style="margin-top:4px">មិនមានទិន្នន័យ: ${D.unspecified.staffClass} នាក់</div><b style="display:block;margin-top:12px">ក្របខណ្ឌ</b>${chartBox(D.dist.framework, "framework", "hbar")}</div></div>
     <div class="two" style="margin-top:12px"><div class="glass pan"><b>ឆ្នាំបម្រើការងារ</b>${chartBox(D.dist.service, "service", "bar", 200)}</div><div class="glass pan"><b>ព្យាករណ៍និវត្តន៍ (5 ឆ្នាំ)</b>${chartBox(D.dist.retirement, "retirement", "bar", 200)}</div></div>
     <div class="two" style="margin-top:12px"><div class="glass pan"><b>ទិដ្ឋភាពការអនុវត្តការងារ ${D.year}</b><div class="grid" style="margin-top:8px"><div class="glass pan"><div class="k">មធ្យមពិន្ទុ (Calculated)</div><b style="font-size:1.4rem">${nd(D.perf.avg)}</b></div><div class="glass pan"><div class="k">បានវាយតម្លៃ</div><b style="font-size:1.4rem">${D.perf.evaluated}</b></div></div><a href="#perf">ព័ត៌មានលម្អិត →</a></div>
     <div class="glass pan"><b>ការជូនដំណឹង HR</b><div class="tw"><table><tbody>${nf.map((n) => `<tr><td><span class="chip ${n.priority === "high" ? "er" : "wa"}">${n.priority === "high" ? "ខ្ពស់" : "មធ្យម"}</span></td><td>${esc(n.title)}</td><td><a href="${esc(n.link)}">បើក</a></td></tr>`).join("") || '<tr><td class="k">No Data — គ្មានការជូនដំណឹង</td></tr>'}</tbody></table></div><a href="#notif">ទាំងអស់ →</a></div></div>`;
    const set = (id, k, num) => ($("#" + id).onchange = () => { F[k] = num ? +$("#" + id).value : $("#" + id).value; U().views.home(); }); set("fy", "year", true); $("#fu").onchange = () => { F.org = $("#fu").value; F.site = ""; U().views.home(); }; set("fl", "site"); set("fs", "section"); set("ft", "type"); set("fg", "gender"); set("fa", "status");
    $("#eduCard").onclick = () => $("#eduPan").scrollIntoView({ behavior: "smooth", block: "center" });
    $("#fc").onclick = () => { F = { year: 0, org: "", site: "", section: "", type: "", gender: "", status: "active" }; U().views.home(); };
    const base = () => Object.fromEntries(Object.entries({ org: F.org, site: F.site, section: F.section, type: F.type, gender: F.gender }).filter(([, v]) => v));
    $("#v").querySelectorAll("button[data-f]").forEach((b) => (b.onclick = () => U().openDirectory(Object.assign(base(), JSON.parse(b.dataset.f)))));
    $("#v").querySelectorAll("[data-d]").forEach((r) => (r.onclick = () => U().openDirectory(Object.assign(base(), D.dist[r.dataset.d][+r.dataset.i].filter))));
    [["office", "hbar"], ["gender", "doughnut"], ["age", "bar"], ["education", "hbar"], ["type", "doughnut"], ["staffClass", "bar"], ["framework", "hbar"], ["service", "bar"], ["retirement", "bar"]].forEach(([id, kind]) => mountChart(D.dist[id], id, kind, (i) => U().openDirectory(Object.assign(base(), D.dist[id][i].filter))));
  };
})();
