/* PRD-HR V8 — រចនាសម្ព័ន្ធចាត់តាំងតាមរោងចក្រ (#plant/<id>)
   ទិន្នន័យ៖ system_settings → plant_chart_<id> (ក្រុម/បុគ្គលិក), plantphoto_<id>_<person> (រូប)។ គ្មានឈ្មោះបុគ្គលិកក្នុង Code ទេ។ */
(function () {
  const N = PRDHR, $ = (s) => document.querySelector(s), U = () => N.ui, esc = (s) => U().esc(s);
  const { scaleCentered, ICON, zoomHTML, save, shrink, readURL, textOf, DATA, TEXT_KEY } = N.oc;
  const PLANTS = { bkg: "បាក់ខែង", nrt: "និរោធ", tbk: "ត្បូងឃ្មុំ", ppr: "ភូមិព្រែក", ccm: "ចំការមន", mc: "ម្ដេច", ccw: "ជ្រោយចង្វារ", bth: "បឹងធំ", takhmau: "តាខ្មៅ" };
  const EN = { bkg: "Bakheng Water Treatment Plant", nrt: "Nirodh Water Treatment Plant", ccm: "Chamcar Mon Water Treatment Plant", takhmau: "Ta Khmau WTP" };
  const GROUPS = [["t1", "ក្រុមទី ១", "Team No.1", 1], ["t2", "ក្រុមទី ២", "Team No.2", 1], ["t3", "ក្រុមទី ៣", "Team No.3", 1], ["t4", "ក្រុមទី ៤", "Team No.4", 1],
    ["clean", "ក្រុមសម្អាតទូទៅ", "CLEANING TEAM", 2], ["chem1", "ក្រុមលាយវត្ថុធាតុដើម ជំហាន១", "CHEMICAL TEAM PHASE I", 2], ["clar", "ក្រុមដុសសម្អាតអាងរង-អាងច្រោះ", "CLARIFIER-FILTER CLEANING TEAM", 2],
    ["chem2", "ក្រុមលាយវត្ថុធាតុដើម ជំហាន២", "CHEMICAL TEAM PHASE II", 2], ["mach", "ក្រុមសម្អាតគ្រឿងចក្រ", "MACHINE CLEANING TEAM", 2]];
  const ROLES = [["", ""], ["ប្រធានរោងចក្រ", "CHIEF OF WTP"], ["អនុប្រធានរោងចក្រ", "VICE CHIEF OF WTP"], ["ប្រធានក្រុម", "TEAM LEADER"], ["អនុប្រធានក្រុម", "VICE TEAM LEADER"]];
  const CHART = (p) => "plant_chart_" + p, PHOTO = (p, id) => `plantphoto_${p}_${id}`, OK = /^data:image\/(jpeg|png);base64,[A-Za-z0-9+/=]+$/;
  const uid = () => "x" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  let zoom = 0;

  const css = document.createElement("style");
  css.textContent = `.pc-page{position:absolute;left:0;top:0;transform-origin:0 0;background:#fff;color:#14195A;padding:20px;box-sizing:border-box;text-align:center;font-family:'Times New Roman','Khmer OS Siemreap','Siemreap',serif;width:max-content}
  .pc-page h1{margin:0;color:#0000E0;font:400 26px/1.8 'Khmer OS Muol Light','Moul',serif}.pc-page h2{margin:0 0 18px;color:#0000E0;font-size:30px}
  .pc-v{width:2px;height:16px;background:#111;margin:0 auto}
  .pc-card{display:flex;gap:4px;align-items:stretch;width:220px;min-height:76px;margin:0 auto;padding:3px;box-sizing:border-box;border:1px solid #111;border-radius:8px;background:#fff;position:relative;font:inherit;color:inherit}
  .pc-card .ph{width:52px;flex:none;border:1px solid #2F5597;border-radius:5px;overflow:hidden}.pc-card .ph img{width:100%;height:100%;object-fit:cover;display:block}
  .pc-card .tx{flex:1;background:#0000D8;color:#fff;border-radius:6px;display:flex;flex-direction:column;justify-content:center;font-size:11.5px;line-height:1.45;padding:3px;overflow-wrap:anywhere}.pc-card .tx b{display:block}
  .pc-lead .pc-card{width:270px;min-height:90px}.pc-lead .ph{width:64px}
  .pc-row{display:flex;justify-content:center;align-items:flex-start;position:relative}.pc-row.trunk::after{content:"";position:absolute;left:50%;top:0;bottom:-16px;width:2px;margin-left:-1px;background:#111}
  .pc-col{width:240px;position:relative;padding-top:16px;z-index:1}.pc-col::before{content:"";position:absolute;top:0;left:0;right:0;height:2px;background:#111}.pc-col:first-child::before{left:50%}.pc-col:last-child::before{right:50%}.pc-col:only-child::before{display:none}
  .pc-col::after{content:"";position:absolute;top:0;left:50%;width:2px;margin-left:-1px;height:16px;background:#111}
  .pc-group{width:180px;min-height:58px;margin:0 auto;border:1px solid #4a5bd0;border-radius:10px;background:#C5E0B3;color:#000;display:flex;flex-direction:column;justify-content:center;font:12px/1.5 'Times New Roman','Siemreap',serif;padding:4px;box-sizing:border-box}
  .pc-add{display:block;margin:10px auto 0;border:1px dashed #2F5597;border-radius:8px;background:#fff;color:#2F5597;padding:5px 14px;cursor:pointer;font:12px 'Siemreap',serif}
  .pc-page.edit button.pc-card,.pc-page.edit button.pc-group{cursor:pointer}.pc-page.edit button.pc-card:hover,.pc-page.edit button.pc-group:hover{outline:3px solid #f59e0b}
  .oc-out .pc-page{position:relative}.oc-out .pc-add{display:none}
  .oc-dlg select{width:100%;box-sizing:border-box}`;
  document.head.appendChild(css);

  /* Chart លំនាំដើម៖ ប្រធាន/អនុប្រធានយកពី Chart នាយកដ្ឋាន · ក្រុមទទេ */
  async function template(p) {
    const edits = await U().A.set.get(TEXT_KEY, {}), node = DATA.nodes.find((n) => n.id === p), t = textOf(node, edits || {});
    const vice = /^អនុប្រធាន/.test(t[0]);
    const leaders = [{ id: "chief", t: ["ប្រធានរោងចក្រ", "CHIEF OF WTP", "", ""] }, { id: "vice", t: ["អនុប្រធានរោងចក្រ", "VICE CHIEF OF WTP", "", ""] }];
    if (p !== "bkg") { const l = leaders[vice ? 1 : 0]; l.t[2] = t[2]; l.t[3] = t[3]; }
    return { leaders, groups: GROUPS.map(([id, km, en, row]) => ({ id, km, en, row, members: [] })) };
  }
  async function loadChart(p) { return (await U().A.set.get(CHART(p), null)) || template(p); }

  /* អានទិន្នន័យថ្មីបំផុតពី Server មុនកែ ដើម្បីកុំសរសេរជាន់អ្នកផ្សេង */
  async function mutate(p, fn) {
    const { A } = U(); if (A.p.refresh) await A.p.refresh("system_settings");
    const c = await loadChart(p); fn(c);
    if (JSON.stringify(c).length > 45000) throw new Error("ចំនួនបុគ្គលិកលើសទំហំដែលក្រឡាមួយអាចផ្ទុក");
    await save(CHART(p), c, "plant chart " + p);
  }

  const card = (x, img, can) => `<${can ? 'button type="button"' : "div"} class="pc-card" data-id="${esc(x.id)}"><span class="ph">${img ? `<img src="${esc(img)}" alt="${esc(x.t[3] || x.t[2])}">` : ""}</span>
    <span class="tx">${x.t[0] ? `<span>${esc(x.t[0])}</span>` : ""}${x.t[1] ? `<b>${esc(x.t[1])}</b>` : ""}${x.t[2] ? `<span>${esc(x.t[2])}</span>` : ""}${x.t[3] ? `<b>${esc(x.t[3])}</b>` : ""}</span></${can ? "button" : "div"}>`;

  function pageHTML(p, c, photos, can) {
    const tag = can ? 'button type="button"' : "div", end = can ? "button" : "div";
    const rows = [1, 2].map((r) => c.groups.filter((g) => g.row === r)).filter((r) => r.length);
    return `<h1>រចនាសម្ព័ន្ធចាត់តាំងរោងចក្រផលិតទឹកស្អាត${PLANTS[p]}</h1><h2>Organization Chart of ${EN[p] || p.toUpperCase() + " WTP"}</h2>
      <div class="pc-lead">${c.leaders.map((x, i) => (i ? '<div class="pc-v"></div>' : "") + card(x, photos[x.id], can)).join("")}</div><div class="pc-v"></div>
      ${rows.map((r, i) => `<div class="pc-row${i < rows.length - 1 ? " trunk" : ""}">${r.map((g) => `<div class="pc-col"><${tag} class="pc-group" data-g="${esc(g.id)}"><span>${esc(g.km)}</span><span>${esc(g.en)}</span></${end}>
        ${g.members.map((m) => '<div class="pc-v"></div>' + card(m, photos[m.id], can)).join("")}${can ? `<button type="button" class="pc-add" data-add="${esc(g.id)}">➕ បន្ថែមបុគ្គលិក</button>` : ""}</div>`).join("")}</div>${i < rows.length - 1 ? '<div class="pc-v"></div>' : ""}`).join("")}`;
  }

  function dialog(html) {
    const d = document.createElement("dialog"); d.className = "oc-dlg"; d.dataset.p = location.hash.split("/")[1]; d.innerHTML = html; document.body.appendChild(d); d.onclose = () => d.remove(); d.showModal(); return d;
  }
  const field = (label, name, value) => `<label>${label}<input name="${name}" maxlength="90" value="${esc(value || "").replace(/"/g, "&quot;")}"></label>`;
  const buttons = (del) => `<div class="oc-bar" style="margin:14px 0 0"><button type="button" class="tb pri" data-a="save">រក្សាទុក</button><button type="button" class="tb" data-a="close">បោះបង់</button>${del ? `<span class="tb-space"></span><button type="button" class="tb danger" data-a="del">${del}</button>` : ""}</div>`;
  async function run(d, fn) {
    const bs = d.querySelectorAll("button"); bs.forEach((b) => (b.disabled = true));
    try { await fn(); d.close(); U().toast("បានរក្សាទុក"); U().views["plant/" + d.dataset.p](); } catch (e) { bs.forEach((b) => (b.disabled = false)); U().toast("រក្សាទុកមិនបាន៖ " + e.message, true); }
  }

  /* person = null → បន្ថែមថ្មី */
  function editPerson(p, c, person, gid, photos) {
    const lead = person && c.leaders.some((x) => x.id === person.id), t = person ? person.t : ["", "", "", ""];
    let photo = (person && photos[person.id]) || "", changed = false;
    const d = dialog(`<h3>${person ? "កែព័ត៌មានបុគ្គលិក" : "បន្ថែមបុគ្គលិក"}</h3>
      <label>រូបភាព<input type="file" accept="image/jpeg,image/png" name="file"></label>
      <div class="oc-bar" style="margin:8px 0 0;align-items:flex-end"><img alt="" style="width:72px;height:96px;object-fit:cover;border:1px solid var(--bd)"><button type="button" class="tb" data-a="nophoto">លុបរូប</button></div>
      ${field("ឈ្មោះ (ខ្មែរ)", "t2", t[2])}${field("ឈ្មោះ (អង់គ្លេស)", "t3", t[3])}
      <label>ជ្រើសតួនាទី<select name="role">${ROLES.map((r, i) => `<option value="${i}">${r[0] || "បុគ្គលិក"}</option>`).join("")}<option value="" ${ROLES.some((r) => r[0] === t[0]) ? "" : "selected"}>ផ្សេងៗ (វាយខាងក្រោម)</option></select></label>
      ${field("តួនាទី (ខ្មែរ)", "t0", t[0])}${field("តួនាទី (អង់គ្លេស)", "t1", t[1])}
      ${lead ? "" : `<label>ក្រុម<select name="group">${c.groups.map((g) => `<option value="${esc(g.id)}" ${g.id === gid ? "selected" : ""}>${esc(g.km)}</option>`).join("")}</select></label>`}
      ${buttons(person && !lead ? "លុបបុគ្គលិក" : "")}`);
    const el = (n) => d.querySelector(`[name="${n}"]`), img = d.querySelector("img"), show = () => { if (photo) img.src = photo; else img.removeAttribute("src"); };
    show(); const i0 = ROLES.findIndex((r) => r[0] === t[0]); if (i0 >= 0) el("role").value = i0;
    el("role").onchange = () => { const r = ROLES[el("role").value]; if (r && el("role").value !== "") { el("t0").value = r[0]; el("t1").value = r[1]; } };
    el("file").onchange = async () => { const f = el("file").files[0]; if (!f) return; try { photo = await shrink(await readURL(f)); changed = true; show(); } catch (e) { U().toast(e.message, true); } };
    d.querySelector('[data-a="nophoto"]').onclick = () => { photo = ""; changed = true; el("file").value = ""; show(); };
    d.querySelector('[data-a="close"]').onclick = () => d.close();
    d.querySelector('[data-a="save"]').onclick = () => {
      const vals = [0, 1, 2, 3].map((i) => el("t" + i).value.trim());
      if (!lead && !vals[2] && !vals[3]) return U().toast("សូមបញ្ចូលឈ្មោះ", true);
      const id = person ? person.id : uid(), to = lead ? null : el("group").value;
      run(d, async () => {
        if (changed) await save(PHOTO(p, id), photo, "plant photo " + p);
        await mutate(p, (x) => {
          const l = x.leaders.find((y) => y.id === id); if (l) { l.t = vals; return; }
          const dest = x.groups.find((g) => g.id === to); if (!dest) throw new Error("ក្រុមនេះត្រូវបានលុបហើយ");
          const from = x.groups.find((g) => g.members.some((m) => m.id === id));
          if (from === dest) dest.members.find((m) => m.id === id).t = vals;
          else { if (person && !from) throw new Error("បុគ្គលិកនេះត្រូវបានលុបហើយ"); if (from) from.members = from.members.filter((m) => m.id !== id); dest.members.push({ id, t: vals }); }
        });
      });
    };
    const del = d.querySelector('[data-a="del"]');
    if (del) del.onclick = () => { if (confirm("លុប «" + (t[2] || t[3]) + "» ចេញពី Chart?")) run(d, async () => { await mutate(p, (x) => x.groups.forEach((g) => (g.members = g.members.filter((m) => m.id !== person.id)))); await save(PHOTO(p, person.id), "", "plant photo removed " + p); }); };
  }

  /* g = null → ក្រុមថ្មី */
  function editGroup(p, g) {
    const d = dialog(`<h3>${g ? "កែក្រុម" : "បន្ថែមក្រុម"}</h3>${field("ឈ្មោះក្រុម (ខ្មែរ)", "km", g && g.km)}${field("ឈ្មោះក្រុម (អង់គ្លេស)", "en", g && g.en)}
      <label>ជួរ<select name="row"><option value="1">ជួរទី ១</option><option value="2" ${!g || g.row === 2 ? "selected" : ""}>ជួរទី ២</option></select></label>${buttons(g ? "លុបក្រុម" : "")}`);
    const el = (n) => d.querySelector(`[name="${n}"]`);
    d.querySelector('[data-a="close"]').onclick = () => d.close();
    d.querySelector('[data-a="save"]').onclick = () => {
      const v = { km: el("km").value.trim(), en: el("en").value.trim(), row: +el("row").value }; if (!v.km) return U().toast("សូមបញ្ចូលឈ្មោះក្រុម", true);
      run(d, () => mutate(p, (x) => { const y = g && x.groups.find((z) => z.id === g.id); if (y) Object.assign(y, v); else x.groups.push(Object.assign({ id: uid(), members: [] }, v)); }));
    };
    const del = d.querySelector('[data-a="del"]');
    if (del) del.onclick = () => { if (g.members.length) return U().toast("សូមលុប ឬប្តូរក្រុមបុគ្គលិកទាំងអស់ចេញសិន", true); run(d, () => mutate(p, (x) => (x.groups = x.groups.filter((z) => z.id !== g.id)))); };
  }

  async function importFile(p, file) {
    const j = JSON.parse(await file.text()), c = j.chart;
    if (j.type !== "psmd-plant-chart" || !c || !Array.isArray(c.groups) || !Array.isArray(c.leaders)) throw new Error("មិនមែនជាឯកសារបុគ្គលិករោងចក្រ");
    if (j.plant !== p) throw new Error("ឯកសារនេះសម្រាប់រោងចក្រផ្សេង");
    if ((await U().A.set.get(CHART(p), null)) && !confirm("ការនាំចូលនឹងជំនួស Chart ដែលមានស្រាប់។ បន្ត?")) return false;
    const ids = c.leaders.concat(...c.groups.map((g) => g.members)).map((m) => m.id);
    let k = 0;
    for (const id of ids) if (OK.test((j.photos || {})[id] || "")) { await save(PHOTO(p, id), j.photos[id], "plant photo " + p); U().toast(`កំពុងនាំចូលរូប ${++k}…`); }
    await save(CHART(p), c, "plant chart import " + p);
    return true;
  }

  Object.keys(PLANTS).forEach((p) => (U().views["plant/" + p] = async function () {
    const { A } = U(), can = U().can("manageSettings"), c = await loadChart(p), photos = {};
    for (const m of c.leaders.concat(...c.groups.map((g) => g.members))) { const v = await A.set.get(PHOTO(p, m.id), ""); if (OK.test(v)) photos[m.id] = v; }
    if (location.hash !== "#plant/" + p) return;
    const count = c.groups.reduce((s, g) => s + g.members.length, 0) + c.leaders.filter((x) => x.t[2] || x.t[3]).length;
    $("#ttl").textContent = "រោងចក្រ" + PLANTS[p]; $("#crumb").textContent = "មនុស្ស › រចនាសម្ព័ន្ធ › រោងចក្រ" + PLANTS[p];
    $("#v").innerHTML = `<div class="oc-bar"><button type="button" class="tb" id="pcback" title="ត្រឡប់ក្រោយ" aria-label="ត្រឡប់ក្រោយ">${ICON.back}</button><select id="pcsel" class="tb-select" aria-label="ជ្រើសរោងចក្រ">${Object.entries(PLANTS).map(([k, n]) => `<option value="${k}" ${k === p ? "selected" : ""}>រោងចក្រ${n}</option>`).join("")}</select><span class="tb-count">បុគ្គលិក ${count} នាក់</span>
      <span class="tb-space"></span>${zoomHTML("pcm", "pcfit", "pcp")}<button type="button" class="tb" id="pcpr">${ICON.print}<span>បោះពុម្ព / PDF</span></button>
      ${can ? `<label class="tb">${ICON.upload}<span>នាំចូល</span><input type="file" accept=".json,application/json" id="pcim" hidden></label><button type="button" class="tb pri" id="pcg">${ICON.plus}<span>បន្ថែមក្រុម</span></button>` : ""}</div>
      ${can ? '<div class="k" style="margin-bottom:6px">ចុចលើបុគ្គលិក ឬក្រុម ដើម្បីកែ ឬលុប</div>' : ""}
      <div class="oc-wrap"><div class="oc-size"><div class="pc-page${can ? " edit" : ""}">${pageHTML(p, c, photos, can)}</div></div></div>`;
    const wrap = $("#v .oc-wrap"), size = $("#v .oc-size"), page = $("#v .pc-page");
    const fit = () => { const w = page.offsetWidth, s = zoom || Math.min(1, wrap.clientWidth / w) || 1; scaleCentered(wrap, size, page, w, page.offsetHeight, s); return s; };
    fit(); window.onresize = () => { if (document.contains(page)) fit(); };
    if (document.fonts) document.fonts.ready.then(() => { if (document.contains(page)) fit(); });
    $("#pcback").onclick = () => (location.hash = "#org");
    $("#pcsel").onchange = () => (location.hash = "#plant/" + $("#pcsel").value);
    $("#pcm").onclick = () => { zoom = Math.max(0.2, fit() - 0.15); fit(); };
    $("#pcp").onclick = () => { zoom = Math.min(2, fit() + 0.15); fit(); };
    $("#pcfit").onclick = () => { zoom = 0; fit(); };
    $("#pcpr").onclick = () => {
      const o = document.createElement("div"); o.className = "oc-out"; o.style.display = "none"; o.innerHTML = `<div class="pc-page">${pageHTML(p, c, photos, false)}</div>`; document.body.appendChild(o); document.body.classList.add("oc-print");
      const st = document.createElement("style"), s = Math.min(1, 1122 / page.offsetWidth, 1580 / page.offsetHeight);
      st.textContent = `@media print{@page{size:A3 portrait;margin:0}.oc-out{width:297mm!important;height:419mm!important}.oc-out .pc-page{zoom:${s};margin:0 auto;-webkit-print-color-adjust:exact;print-color-adjust:exact}}`; document.head.appendChild(st);
      addEventListener("afterprint", () => { o.remove(); st.remove(); document.body.classList.remove("oc-print"); }, { once: true }); setTimeout(() => print(), 100);
    };
    if (!can) return;
    $("#pcg").onclick = () => editGroup(p, null);
    $("#pcim").onchange = async (e) => { const f = e.target.files[0]; if (!f) return; try { if (await importFile(p, f)) U().toast("បាននាំចូល"); } catch (err) { U().toast("នាំចូលមិនបាន៖ " + err.message, true); } U().views["plant/" + p](); };
    page.onclick = (e) => {
      const b = e.target.closest("button"); if (!b) return;
      if (b.dataset.add) return editPerson(p, c, null, b.dataset.add, photos);
      if (b.dataset.g) return editGroup(p, c.groups.find((g) => g.id === b.dataset.g));
      const g = c.groups.find((x) => x.members.some((m) => m.id === b.dataset.id)), m = c.leaders.concat(...c.groups.map((x) => x.members)).find((x) => x.id === b.dataset.id);
      if (m) editPerson(p, c, m, g && g.id, photos);
    };
  }));
})();
