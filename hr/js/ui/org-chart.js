/* PRD-HR V8 — រចនាសម្ព័ន្ធចាត់តាំង (តាម Organization_Chart_PSMD.docx)
   ទីតាំងប្រអប់/ខ្សែ ជា px @96dpi លើក្រដាស A3 ផ្ដេក។ រូបភាព និងការកែអក្សរ រក្សាទុកក្នុង system_settings (មិនដាក់ក្នុង Code)។ */
(function () {
  const N = PRDHR, $ = (s) => document.querySelector(s), U = () => N.ui, esc = (s) => U().esc(s);
  const DATA = {"titles":[{"b":[133.3,45.3,1321.3,56.0],"text":"រចនាសម្ព័ន្ធចាត់តាំង","pt":22.0},{"b":[133.3,104.0,1321.3,56.0],"text":"នាយកដ្ឋានគ្រប់គ្រងប្រព័ន្ធផលិតកម្ម","pt":22.0},{"b":[133.3,162.7,1321.3,37.3],"text":"Organization Chart of Production System Management Department","pt":18.0}],"lines":[[918.9,332.0,2.7,309.3],[413.9,405.3,1012.8,2.7],[413.9,405.3,2.7,56.0],[1171.5,405.3,2.7,56.0],[1424.0,405.3,2.7,196.0],[413.9,552.0,2.7,16.0],[37.3,565.3,507.7,2.7],[413.9,552.0,2.7,16.0],[37.3,565.3,2.7,336.0],[37.3,645.3,20.0,2.7],[37.3,772.0,20.0,2.7],[37.3,898.7,20.0,2.7],[289.9,565.3,2.7,336.0],[289.9,645.3,20.0,2.7],[289.9,772.0,20.0,2.7],[289.9,898.7,20.0,2.7],[542.4,565.3,2.7,336.0],[542.4,645.3,20.0,2.7],[542.4,772.0,20.0,2.7],[542.4,898.7,20.0,2.7],[918.9,692.0,2.7,56.0],[1171.5,552.0,2.7,222.7],[918.9,369.3,102.7,2.7]],"nodes":[{"id":"director","box":[766.9,233.3,306.7,106.7],"photo":[774.9,248.0,55.7,77.3],"text":[834.6,236.0,235.0,101.3],"pt":10.5,"t":["ប្រធាននាយកដ្ឋាន","Director","លោក កែម កានវិចិត្រ","Mr. KEM KANVICHETH"]},{"id":"admin","box":[1020.3,344.0,226.7,53.3],"photo":[1028.3,353.3,25.0,34.7],"text":[1057.2,346.7,185.7,48.0],"pt":8.5,"t":["រដ្ឋបាលសរុប និងធូបាត់","","",""]},{"id":"deputy_1","box":[268.5,460.0,293.3,98.7],"photo":[276.5,470.7,55.7,77.3],"text":[336.2,462.7,221.7,93.3],"pt":10.0,"t":["អនុប្រធាននាយកដ្ឋាន","Deputy Director","លោក សាក់ កុយ","Mr. SAK KOY"]},{"id":"deputy_2","box":[1026.1,460.0,293.3,98.7],"photo":[1034.1,470.7,55.7,77.3],"text":[1093.8,462.7,221.7,93.3],"pt":10.0,"t":["អនុប្រធាននាយកដ្ឋាន","Deputy Director","លោក លន់ ផានិត","Mr. LON PHANITH"]},{"id":"bkg","box":[49.3,600.0,226.7,101.3],"photo":[57.3,612.0,55.7,77.3],"text":[117.0,602.7,155.0,96.0],"pt":8.5,"t":["ប្រធានរោងចក្រ បាក់ខែង","Chief of BKG WTP","លោក ឈឹម ម៉ាក់ស៊ីដេត","Mr. CHHIM MAKSIDETH"]},{"id":"nrt","box":[301.9,600.0,226.7,101.3],"photo":[309.9,612.0,55.7,77.3],"text":[369.5,602.7,155.0,96.0],"pt":8.5,"t":["ប្រធានរោងចក្រ និរោធ","Chief of NRT WTP","លោក វឿន វុទ្ធី","Mr. VOEUN VUTHY"]},{"id":"tbk","box":[554.4,600.0,226.7,101.3],"photo":[562.4,612.0,55.7,77.3],"text":[622.1,602.7,155.0,96.0],"pt":8.5,"t":["ប្រធានរោងចក្រ ត្បូងឃ្មុំ","Chief of TBK WTP","លោក យូន រតនៈ","Mr. YUN RATHANAK"]},{"id":"lab_chief","box":[806.9,600.0,226.7,101.3],"photo":[814.9,612.0,55.7,77.3],"text":[874.6,602.7,155.0,96.0],"pt":8.5,"t":["ប្រធានមន្ទីរពិសោធន៍ទឹក","Chief of Laboratory","លោក កែវ ហេង","Mr. KEO HENG"]},{"id":"mech_chief","box":[1059.5,600.0,226.7,101.3],"photo":[1067.5,612.0,55.7,77.3],"text":[1127.1,602.7,155.0,96.0],"pt":8.0,"t":["ប្រធានការិយាល័យមេកានិក និងអគ្គិសនី","Chief of Mechanical and Electrical Office","លោក ជួក សាណ្ដោស","Mr. CHOUK SANDOS"]},{"id":"assistant","box":[1312.0,600.0,226.7,101.3],"photo":[1320.0,612.0,55.7,77.3],"text":[1379.7,602.7,155.0,96.0],"pt":8.5,"t":["ជំនួយការនាយកដ្ឋាន","Department's Assistant","លោក ម៉ុន ធីតូ","Mr. MON TITO"]},{"id":"ppr","box":[49.3,726.7,226.7,101.3],"photo":[57.3,738.7,55.7,77.3],"text":[117.0,729.3,155.0,96.0],"pt":8.5,"t":["ប្រធានរោងចក្រភូមិព្រែក","Chief of PPR WTP","លោក ជ្រុន លឹមគា","Mr. CHRUN LIMKEA"]},{"id":"ccm","box":[301.9,726.7,226.7,101.3],"photo":[309.9,738.7,55.7,77.3],"text":[369.5,729.3,155.0,96.0],"pt":8.5,"t":["អនុប្រធានរោងចក្រចំការមន","Vice-Chief of CCM WTP","លោក ព្រាប សីហា","Mr. PREAP SEYHA"]},{"id":"mc","box":[554.4,726.7,226.7,101.3],"photo":[562.4,738.7,55.7,77.3],"text":[622.1,729.3,155.0,96.0],"pt":8.5,"t":["ប្រធានរោងចក្រ ម្ដេច","Chief of MC WTP","លោក ឡុង ឈូន","Mr. LONG CHHON"]},{"id":"lab_vice","box":[806.9,726.7,226.7,101.3],"photo":[814.9,738.7,55.7,77.3],"text":[874.6,729.3,155.0,96.0],"pt":8.5,"t":["អនុប្រធានមន្ទីរពិសោធន៍ទឹក","Vice-Chief of Laboratory","លោកស្រី គី មុនីចរិយា",""]},{"id":"mech_vice","box":[1059.5,726.7,226.7,101.3],"photo":[1067.5,738.7,55.7,77.3],"text":[1127.1,729.3,155.0,96.0],"pt":8.0,"t":["អនុប្រធានការិយាល័យមេកានិក និងអគ្គិសនី","Vice-Chief of Mechanical and Electrical Office","លោក ចឹក មាឃ","Mr. CHEK MEAK"]},{"id":"ccw","box":[49.3,853.3,226.7,101.3],"photo":[57.3,865.3,55.7,77.3],"text":[117.0,856.0,155.0,96.0],"pt":8.5,"t":["ប្រធានរោងចក្រជ្រោយចង្វារ","Chief of CCW WTP","លោក សែន គឹមសុង","Mr. SEN KIMSONG"]},{"id":"bth","box":[301.9,853.3,226.7,101.3],"photo":[309.9,865.3,55.7,77.3],"text":[369.5,856.0,155.0,96.0],"pt":8.5,"t":["អនុប្រធានរោងចក្របឹងធំ","Vice-Chief of BTH WTP","ខាន់ វិចិត្រ","Mr. KHAN VICHET"]},{"id":"takhmau","box":[554.4,853.3,226.7,101.3],"photo":[562.4,865.3,55.7,77.3],"text":[622.1,856.0,155.0,96.0],"pt":9.0,"t":["អនុប្រធានរោងចក្រ តាខ្មៅ","","",""]}]};
  const PW = 1587.7, PH = 1122.7, TEXT_KEY = "orgchart_text", PHOTO_KEY = (id) => "orgchart_photo_" + id, MAX_LEN = 45000; // ក្រឡា Google Sheet ទទួលបាន 50,000 តួ
  const list = U().views.org; // ទំព័រចាស់ (តាមបញ្ជីបុគ្គលិក)
  let mode = "chart", zoom = 0;
  const PLANTS = ["bkg", "nrt", "tbk", "ppr", "ccm", "mc", "ccw", "bth", "takhmau"];

  /* Icon និងរបារប៊ូតុងរួមសម្រាប់ Chart ទាំងពីរ */
  const svg = (d) => `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  const ICON = {
    back: svg('<path d="M19 12H5M12 19l-7-7 7-7"/>'), minus: svg('<path d="M5 12h14"/>'), plus: svg('<path d="M12 5v14M5 12h14"/>'),
    fit: svg('<path d="M8 3H3v5M16 3h5v5M8 21H3v-5M16 21h5v-5"/>'), print: svg('<path d="M6 9V3h12v6M6 18H4a1 1 0 0 1-1-1v-6a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v6a1 1 0 0 1-1 1h-2"/><path d="M7 14h10v7H7z"/>'),
    upload: svg('<path d="M12 15V4M7 9l5-5 5 5M4 20h16"/>'), chart: svg('<path d="M9 3h6v5H9zM3 16h6v5H3zM15 16h6v5h-6zM12 8v4M6 16v-4h12v4"/>'), list: svg('<path d="M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01"/>'),
  };
  const zoomHTML = (m, f, p) => `<div class="tb-seg" role="group" aria-label="ពង្រីក បង្រួម"><button type="button" class="tb" id="${m}" title="បង្រួម" aria-label="បង្រួម">${ICON.minus}</button><button type="button" class="tb" id="${f}">${ICON.fit}<span>ពេញអេក្រង់</span></button><button type="button" class="tb" id="${p}" title="ពង្រីក" aria-label="ពង្រីក">${ICON.plus}</button></div>`;

  const css = document.createElement("style");
  css.textContent = `.oc-bar{display:flex;gap:8px;flex-wrap:wrap;margin-bottom:10px;align-items:center}
  .oc-bar .tb,.oc-bar .tb-select,.oc-bar .tb-count{height:38px;box-sizing:border-box;margin:0;font:500 13px/1 'Siemreap','Khmer OS Siemreap',system-ui,sans-serif}
  .oc-bar .tb{display:inline-flex;align-items:center;justify-content:center;gap:7px;min-width:38px;padding:0 13px;border:1px solid var(--bd);border-radius:10px;background:var(--bg2);color:var(--tx);box-shadow:none;white-space:nowrap;cursor:pointer;transition:background .15s,border-color .15s}
  .oc-bar .tb:hover{border-color:var(--ac);color:var(--ac)}.oc-bar .tb:focus-visible,.oc-bar .tb:focus-within,.oc-bar .tb-select:focus-visible{outline:2px solid var(--ac);outline-offset:2px}.oc-bar .tb:disabled{opacity:.5;cursor:wait}
  .oc-bar .tb.pri{background:var(--ac);border-color:var(--ac);color:#fff}.oc-bar .tb.pri:hover{filter:brightness(1.08);color:#fff}
  .oc-bar .tb.danger{color:var(--er)}.oc-bar .tb.danger:hover{border-color:var(--er)}
  .oc-bar .tb-select{width:auto;min-width:170px;padding:0 32px 0 12px;border:1px solid var(--bd);border-radius:10px;background-color:var(--bg2);color:var(--tx)}
  .oc-bar .tb-count{display:inline-flex;align-items:center;padding:0 12px;border-radius:19px;background:color-mix(in srgb,var(--ac) 12%,transparent);color:var(--ac);white-space:nowrap}
  .oc-bar .tb-space{flex:1 1 0;min-width:0}
  .tb-seg{display:inline-flex;border:1px solid var(--bd);border-radius:10px;overflow:hidden;background:var(--bg2)}.tb-seg .tb{border:0;border-radius:0;height:36px}.tb-seg .tb+.tb{border-left:1px solid var(--bd)}.tb-seg .tb.on{background:var(--ac);color:#fff}.tb-seg .tb:focus-visible{outline-offset:-3px}
  @media(max-width:760px){.oc-bar .tb-space{display:none}.oc-bar .tb-select{flex:1;min-width:0}}
  .oc-wrap{overflow:auto;background:#fff;border:1px solid var(--bd);border-radius:12px}.oc-size{position:relative;overflow:hidden}
  .oc-page{position:absolute;left:0;top:0;width:${PW}px;height:${PH}px;transform-origin:0 0;background:#fff;color:#14195A;font-family:'Times New Roman','Khmer OS Siemreap','Siemreap',serif}
  .oc-page div,.oc-page .oc-box{position:absolute;box-sizing:border-box}.oc-title{display:flex;align-items:center;justify-content:center;color:#C00000;font-weight:700;white-space:nowrap;font-family:'Times New Roman','Khmer OS Muol Light','Moul',serif}
  .oc-line{background:#14195A}.oc-page .oc-box{border:2px solid #B8942E;background:#fff;padding:0;margin:0;border-radius:0;box-shadow:none;cursor:default}.oc-page.edit .oc-box{cursor:pointer}.oc-page.edit .oc-box:hover,.oc-page.edit .oc-box:focus-visible{outline:3px solid #2563eb}
  .oc-photo{border:1px solid #BFBFBF;overflow:hidden}.oc-photo.has{border:0}.oc-photo img{width:100%;height:100%;object-fit:cover;display:block}
  .oc-text{display:flex;flex-direction:column;justify-content:center;text-align:center;line-height:1.35;overflow:visible;pointer-events:none}.oc-text span{display:block}
  .oc-page .oc-go{position:absolute;left:50%;bottom:-13px;transform:translateX(-50%);width:44px;height:22px;padding:0;border:2px solid #B8942E;border-radius:11px;background:#14195A;color:#fff;font-size:11px;line-height:1;cursor:pointer;z-index:2}.oc-out .oc-go{display:none}
  .oc-dlg label{display:block;margin-top:8px}.oc-dlg input{width:100%;box-sizing:border-box}
  @media print{@page{size:A3 landscape;margin:0}body.oc-print>*{display:none!important}body.oc-print>.oc-out{display:block!important}body.oc-print .oc-out,body.oc-print .oc-out *{visibility:visible!important}body.oc-print{margin:0!important;padding:0!important;min-height:0!important;background:#fff!important}html:has(body.oc-print){background:#fff!important}.oc-out{width:420mm;height:296mm;overflow:hidden}.oc-out .oc-page{position:relative;transform:none!important;-webkit-print-color-adjust:exact;print-color-adjust:exact}}`;
  document.head.appendChild(css);

  const at = (b) => `left:${b[0]}px;top:${b[1]}px;width:${b[2]}px;height:${b[3]}px`;
  const textOf = (n, edits) => (edits[n.id] || n.t);

  function pageHTML(edits, photos) {
    const titles = DATA.titles.map((t) => `<div class="oc-title" style="${at(t.b)};font-size:${t.pt}pt">${esc(t.text)}</div>`).join("");
    const lines = DATA.lines.map((b) => `<div class="oc-line" style="${at(b)}"></div>`).join("");
    const nodes = DATA.nodes.map((n) => {
      const t = textOf(n, edits), img = photos[n.id], [x, y] = n.box, rel = (b) => [b[0] - x - 2, b[1] - y - 2, b[2], b[3]];
      return `<div class="oc-box" data-id="${n.id}" style="${at(n.box)}">
        <div class="oc-photo${img ? " has" : ""}" style="${at(rel(n.photo))}">${img ? `<img src="${esc(img)}" alt="${esc(t[3] || t[2] || t[0])}">` : ""}</div>
        <div class="oc-text" style="${at(rel(n.text))};font-size:${n.pt}pt${n.pt <= 8 ? ";line-height:1.22" : ""}">${t.map((s, i) => (s ? `<span style="${i === 3 ? "font-weight:700" : ""}">${esc(s)}</span>` : "")).join("")}</div>${PLANTS.includes(n.id) ? `<button type="button" class="oc-go" data-go="${n.id}" title="មើលរចនាសម្ព័ន្ធរោងចក្រ" aria-label="មើលរចនាសម្ព័ន្ធ ${esc(t[0])}">▼</button>` : ""}</div>`;
    }).join("");
    return titles + lines + nodes;
  }

  async function load() {
    const { A } = U(), edits = await A.set.get(TEXT_KEY, {}), photos = {};
    for (const n of DATA.nodes) { const v = await A.set.get(PHOTO_KEY(n.id), ""); if (/^data:image\/(jpeg|png);base64,[A-Za-z0-9+/=]+$/.test(v)) photos[n.id] = v; }
    return { edits: edits || {}, photos };
  }

  /* មិនប្រើ A.set.set ព្រោះវាចម្លងរូប base64 ទាំងចាស់ទាំងថ្មីចូល Audit Log */
  async function save(key, value, note) {
    const { A, user } = U(), u = user(); N.policy.assert(u, "manageSettings");
    await A.p.put("system_settings", { key, value, updated_at: N.clock.nowISO(), updated_by: u.id || u.role });
    await A.audit.log({ user: u, action: "setting-change", module: "settings", note: note || key });
  }

  /* បង្រួមរូបឲ្យតូចល្មមដាក់ក្នុងក្រឡាមួយ (កាត់តាមសមាមាត្រ 3:4) */
  function shrink(src) {
    return new Promise((ok, no) => {
      const im = new Image();
      im.onerror = () => no(new Error("អានរូបភាពមិនបាន (ប្រើ JPG ឬ PNG)"));
      im.onload = () => {
        const R = 3 / 4, sw = Math.min(im.width, im.height * R), sh = sw / R, c = document.createElement("canvas");
        for (const [w, q] of [[240, 0.85], [210, 0.8], [180, 0.75], [150, 0.7]]) {
          c.width = w; c.height = w / R; const g = c.getContext("2d"); g.fillStyle = "#fff"; g.fillRect(0, 0, w, c.height);
          g.drawImage(im, (im.width - sw) / 2, (im.height - sh) / 2, sw, sh, 0, 0, w, c.height);
          const out = c.toDataURL("image/jpeg", q); if (out.length <= MAX_LEN) return ok(out);
        }
        no(new Error("រូបភាពធំពេក"));
      };
      im.src = src;
    });
  }
  const readURL = (f) => new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = no; r.readAsDataURL(f); });

  function editNode(n, edits, photos) {
    const t = textOf(n, edits), d = document.createElement("dialog"); let photo = photos[n.id] || "", changed = false;
    d.className = "oc-dlg";
    d.innerHTML = `<h3>${esc(t[3] || t[2] || t[0])}</h3>
      <label>រូបភាព<input type="file" accept="image/jpeg,image/png" id="ocf"></label>
      <div class="oc-bar" style="margin:8px 0 0;align-items:flex-end"><img id="ocv" alt="" style="width:72px;height:96px;object-fit:cover;border:1px solid var(--bd)"><button type="button" id="ocx" class="tb">លុបរូប</button></div>
      ${["តួនាទី (ខ្មែរ)", "តួនាទី (អង់គ្លេស)", "ឈ្មោះ (ខ្មែរ)", "ឈ្មោះ (អង់គ្លេស)"].map((l, i) => `<label>${l}<input data-i="${i}" maxlength="90" value="${esc(t[i] || "").replace(/"/g, "&quot;")}"></label>`).join("")}
      <div class="oc-bar" style="margin:14px 0 0"><button type="button" class="tb pri" id="ocs">រក្សាទុក</button><button type="button" class="tb" id="occ">បោះបង់</button></div>`;
    document.body.appendChild(d);
    const q = (s) => d.querySelector(s), preview = () => { if (photo) q("#ocv").src = photo; else q("#ocv").removeAttribute("src"); };
    preview();
    q("#ocf").onchange = async (e) => { const f = e.target.files[0]; if (!f) return; try { photo = await shrink(await readURL(f)); changed = true; preview(); } catch (err) { U().toast(err.message, true); } };
    q("#ocx").onclick = () => { photo = ""; changed = true; q("#ocf").value = ""; preview(); };
    q("#occ").onclick = () => d.close();
    d.onclose = () => d.remove();
    q("#ocs").onclick = async () => {
      const vals = [...d.querySelectorAll("input[data-i]")].map((i) => i.value.trim()), btn = q("#ocs"); btn.disabled = true;
      try {
        if (changed) await save(PHOTO_KEY(n.id), photo, "orgchart photo " + n.id);
        if (vals.join("\n") !== t.join("\n")) await save(TEXT_KEY, Object.assign({}, await U().A.set.get(TEXT_KEY, {}), { [n.id]: vals }), "orgchart text " + n.id);
        d.close(); U().toast("បានរក្សាទុក"); U().views.org();
      } catch (err) { btn.disabled = false; U().toast("រក្សាទុកមិនបាន៖ " + err.message, true); }
    };
    d.showModal();
  }

  async function importPhotos(file) {
    const j = JSON.parse(await file.text()); if (j.type !== "psmd-orgchart-photos") throw new Error("មិនមែនជាឯកសាររូបភាពរចនាសម្ព័ន្ធ");
    let k = 0;
    for (const n of DATA.nodes) if (/^data:image\/(jpeg|png);base64,/.test(j.photos[n.id] || "")) { await save(PHOTO_KEY(n.id), await shrink(j.photos[n.id]), "orgchart photo " + n.id); k++; U().toast(`កំពុងនាំចូលរូប ${k}…`); }
    return k;
  }

  N.oc = { scaleCentered, ICON, zoomHTML, save, shrink, readURL, textOf, DATA, TEXT_KEY };
  /* ពង្រីក/បង្រួមដោយរក្សាចំណុចកណ្តាលអេក្រង់ · បើ Chart តូចជាងប្រអប់ ដាក់កណ្តាល */
  function scaleCentered(wrap, size, page, w, h, s) {
    const mid = (wrap.scrollLeft + wrap.clientWidth / 2) / (wrap.scrollWidth || 1);
    page.style.transform = `scale(${s})`; size.style.width = w * s + "px"; size.style.height = h * s + "px"; size.style.margin = "0 auto";
    wrap.scrollLeft = mid * wrap.scrollWidth - wrap.clientWidth / 2;
  }
  const toggle = () => `<div class="tb-seg" role="group">${[["chart", ICON.chart, "រចនាសម្ព័ន្ធចាត់តាំង"], ["list", ICON.list, "តាមបញ្ជីបុគ្គលិក"]].map(([m, i, l]) => `<button type="button" data-m="${m}" class="tb${mode === m ? " on" : ""}" aria-pressed="${mode === m}">${i}<span>${l}</span></button>`).join("")}</div>`;
  const bindToggle = (el) => el.querySelectorAll("[data-m]").forEach((b) => (b.onclick = () => { mode = b.dataset.m; U().views.org(); }));

  U().views.org = async function () {
    if (mode === "list") {
      await list();
      const bar = document.createElement("div"); bar.className = "oc-bar"; bar.innerHTML = toggle(); $("#v").prepend(bar); bindToggle(bar); return;
    }
    $("#ttl").textContent = "រចនាសម្ព័ន្ធអង្គភាព"; $("#crumb").textContent = "មនុស្ស › រចនាសម្ព័ន្ធ";
    const { edits, photos } = await load(), can = U().can("manageSettings");
    if (location.hash !== "#org") return;
    $("#v").innerHTML = `<div class="oc-bar">${toggle()}<span class="tb-space"></span>${zoomHTML("ocm", "ocfit", "ocp")}
      <button type="button" class="tb" id="ocpr">${ICON.print}<span>បោះពុម្ព / PDF</span></button>
      ${can ? `<label class="tb pri">${ICON.upload}<span>នាំចូលរូបភាព</span><input type="file" accept=".json,application/json" id="ocim" hidden></label>` : ""}</div>
      ${can ? '<div class="k" style="margin-bottom:6px">ចុចលើប្រអប់ណាមួយ ដើម្បីបញ្ចូលរូបភាព ឬកែឈ្មោះ</div>' : ""}
      <div class="oc-wrap"><div class="oc-size"><div class="oc-page${can ? " edit" : ""}">${pageHTML(edits, photos)}</div></div></div>`;
    const wrap = $(".oc-wrap"), size = $(".oc-size"), page = $(".oc-page");
    const fit = () => { const s = zoom || Math.min(1, wrap.clientWidth / PW) || 1; scaleCentered(wrap, size, page, PW, PH, s); return s; };
    fit(); window.onresize = () => { if (document.contains(page)) fit(); };
    $("#ocm").onclick = () => { zoom = Math.max(0.2, fit() - 0.15); fit(); };
    $("#ocp").onclick = () => { zoom = Math.min(2, fit() + 0.15); fit(); };
    $("#ocfit").onclick = () => { zoom = 0; fit(); };
    $("#ocpr").onclick = () => {
      const o = document.createElement("div"); o.className = "oc-out"; o.style.display = "none"; o.innerHTML = `<div class="oc-page">${pageHTML(edits, photos)}</div>`; document.body.appendChild(o); document.body.classList.add("oc-print");
      addEventListener("afterprint", () => { o.remove(); document.body.classList.remove("oc-print"); }, { once: true }); setTimeout(() => print(), 100);
    };
    bindToggle($("#v"));
    page.querySelectorAll(".oc-go").forEach((g) => { g.onclick = (e) => { e.stopPropagation(); location.hash = "#plant/" + g.dataset.go; }; g.onkeydown = (e) => e.stopPropagation(); });
    if (!can) return;
    page.querySelectorAll(".oc-box").forEach((b) => { b.tabIndex = 0; b.setAttribute("role", "button"); const go = () => editNode(DATA.nodes.find((n) => n.id === b.dataset.id), edits, photos); b.onclick = go; b.onkeydown = (e) => { if (e.key === "Enter") go(); }; });
    $("#ocim").onchange = async (e) => { const f = e.target.files[0]; if (!f) return; try { const k = await importPhotos(f); U().toast(`បាននាំចូលរូប ${k}`); } catch (err) { U().toast("នាំចូលមិនបាន៖ " + err.message, true); } U().views.org(); };
  };
})();
