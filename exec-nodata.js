// រោងចក្រដែលគ្មានទិន្នន័យក្នុងរយៈពេលដែលជ្រើស ត្រូវបង្ហាញ "គ្មានទិន្នន័យ" (មិនប្រើតម្លៃសរុបជំនួស)
// ដាក់ក្រោយ <script> ធំ មុន </body>
(function () {
  const css = document.createElement('style');
  css.textContent = '.tab-panel.nd > :not(.no-print):not(.nd-msg){display:none!important}.nd-msg{padding:40px 16px;text-align:center;font-weight:700;opacity:.7}';
  document.head.appendChild(css);

  const has = y => Boolean(RAW_DB[y]?.plants?.[state.plant]);
  const missing = () => state.plant !== 'TOTAL' && !has(state.year);

  function mark(tab, on) {
    const panel = document.getElementById('tab-' + tab);
    let msg = panel.querySelector('.nd-msg');
    if (!msg) { msg = document.createElement('p'); msg.className = 'nd-msg'; panel.appendChild(msg); }
    panel.classList.toggle('nd', on);
    msg.hidden = !on;
    const name = PLANT_NAMES[state.plant]?.[state.lang] || state.plant;
    msg.textContent = state.lang === 'km' ? `គ្មានទិន្នន័យសម្រាប់ ${name} ក្នុងរយៈពេលនេះ` : `No data for ${name} in this period`;
  }

  // រក្សារោងចក្រដែលបានជ្រើស ទោះឆ្នាំនោះគ្មានវាក៏ដោយ
  const fillSelect = populatePlantSelect;
  populatePlantSelect = function () {
    const want = state.plant;
    fillSelect();
    const sel = document.getElementById('plantSelect');
    const listed = new Set([...sel.options].map(o => o.value));
    const all = new Set(Object.values(RAW_DB).flatMap(y => Object.keys(y.plants)));
    all.forEach(k => { if (!listed.has(k)) sel.add(new Option(PLANT_NAMES[k]?.[state.lang] || k, k)); });
    sel.value = state.plant = want;
  };

  function guard(render, tab, range) {
    return function () {
      const [from, to] = range();
      const ranged = Boolean(from || to);
      if (state.plant === 'TOTAL') { mark(tab, false); return render(); }
      const years = Object.keys(RAW_DB).sort().filter(y => has(y) && (ranged
        ? y >= (from || '0000').slice(0, 4) && y <= (to || '9999').slice(0, 4)
        : y === state.year));
      mark(tab, !years.length);
      if (!years.length) return;
      if (!ranged) return render();
      // ចន្លោះច្រើនឆ្នាំ៖ លាក់ឆ្នាំដែលគ្មានរោងចក្រនេះ ដើម្បីកុំឱ្យតម្លៃសរុបលេចចូល
      const db = RAW_DB, year = state.year;
      RAW_DB = Object.fromEntries(Object.entries(db).map(([y, v]) =>
        [y, years.includes(y) ? v : { plants: { TOTAL: {} }, monthly: {}, daily: [] }]));
      state.year = years[years.length - 1];
      try { return render(); } finally { RAW_DB = db; state.year = year; }
    };
  }

  // ===== ផ្ទាំងវត្ថុធាតុដើម៖ គណនាពីកំណត់ត្រាប្រចាំថ្ងៃតែក្នុងរយៈពេល និងរោងចក្រដែលជ្រើស (គ្មានតម្លៃសរុបជំនួស) =====
  const CHEMS = ['pac', 'cl_gas', 'naclo', 'lime', 'cl_pow'];
  const CARDS = [['resElec', 'resElecIntensity', 'elec', 'kWh', 'Wh/m³', 1], ['resPac', 'resPacIntensity', 'pac', 'Kg', 'g/m³', 2],
    ['resClGas', 'resClGasRate', 'cl_gas', 'Kg', 'g/m³', 2], ['resNaclo', 'resNacloRate', 'naclo', 'Kg', 'g/m³', 2],
    ['resLime', 'resLimeRate', 'lime', 'Kg', 'g/m³', 2], ['resClPow', 'resClPowRate', 'cl_pow', 'Kg', 'g/m³', 2]];
  const KEYS = ['clean', 'plan', 'elec', 'elec_plan', ...CHEMS, ...CHEMS.map(k => k + '_plan')];
  const per = (kg, m3, dp) => kg > 0 && m3 > 0 ? Number((kg * 1000 / m3).toFixed(dp)) : 0;

  function dayRow(yd, r) {
    if (state.plant === 'TOTAL') return r;
    if (r.by_plant) return r.by_plant[state.plant] || {};
    // ឆ្នាំដែលគ្មានទិន្នន័យតាមរោងចក្រប្រចាំថ្ងៃ (2020)៖ ប៉ាន់តាមសមាមាត្រប្រចាំខែ
    const m = String(r.m), total = yd.monthly.TOTAL?.[m]?.clean || 0;
    const share = total > 0 ? (yd.monthly[state.plant]?.[m]?.clean || 0) / total : 0;
    return { clean: Math.round((r.clean || 0) * share), pac: Math.round((r.pac || 0) * share), elec: Math.round((r.elec || 0) * share) };
  }

  function periodResources() {
    const ranged = Boolean(state.resFromDate || state.resToDate);
    const active = getActiveMonths();
    const from = state.resFromDate || '2020-01-01', to = state.resToDate || '2026-12-31';
    const zero = () => Object.fromEntries(KEYS.map(k => [k, 0]));
    const sum = zero(), months = {};
    const inPeriod = r => ranged ? r.d >= from && r.d <= to : state.day ? r.d === state.day : active.includes(r.m);
    (ranged ? Object.keys(RAW_DB).sort() : [state.year]).forEach(y => (RAW_DB[y].daily || []).forEach(r => {
      if (!inPeriod(r)) return;
      const row = dayRow(RAW_DB[y], r), b = months[r.d.slice(0, 7)] ||= zero();
      KEYS.forEach(k => { sum[k] += row[k] || 0; b[k] += row[k] || 0; });
    }));
    const set = (id, text) => { document.getElementById(id).textContent = text; };
    const qty = (v, unit) => v > 0 ? `${fmt(Math.round(v))} ${unit}` : 'N/A';
    CARDS.forEach(([id, rate, k, unit, iu, dp]) => {
      const act = sum[k], plan = sum[k + '_plan'];
      const a = per(act, sum.clean, dp), p = per(plan, sum.plan, dp);
      set(id + 'Val', qty(act, unit));
      set(id + 'Plan', qty(plan, unit));
      set(id + 'AvgActual', a ? `${a.toFixed(dp)} ${iu}` : 'N/A');
      set(id + 'AvgPlan', p ? `${p.toFixed(dp)} ${iu}` : 'N/A');
      set(rate, act > 0 && plan > 0 ? `${(act / plan * 100).toFixed(2)}%` : 'N/A');
    });
    // ក្រាហ្វ៖ ចន្លោះកាលបរិច្ឆេទ បង្ហាញ YYYY-MM ក្រៅពីនោះ បង្ហាញឈ្មោះខែ
    const keys = ranged ? Object.keys(months).sort() : active.map(m => `${state.year}-${String(m).padStart(2, '0')}`);
    const labels = ranged ? keys : active.map(m => (state.lang === 'km' ? MONTHS_KH : MONTHS_EN)[m - 1]);
    keys.forEach(k => { months[k] ||= zero(); });
    buildChemSingleChart(labels, keys.map(m => {
      const b = months[m];
      return { byChem: Object.fromEntries(CHEMS.map(k => [k, {
        actKg: b[k], actG: per(b[k], b.clean, 2), planKg: b[k + '_plan'], planG: per(b[k + '_plan'], b.plan, 2) }])) };
    }), state.resChem || 'all');
    buildElecChart(labels, keys.map(m => {
      const b = months[m];
      return { elec: b.elec, elecPlan: b.elec_plan, clean: b.clean, wh: per(b.elec, b.clean, 1), whPlan: per(b.elec_plan, b.plan, 1) };
    }));
  }

  const resources = renderResources;
  renderResources = function () {
    resources();
    periodResources();
  };

  const none = () => ['', ''];
  renderOverview = guard(renderOverview, 'overview', () => [state.fromDate, state.toDate]);
  renderHydro = guard(renderHydro, 'hydro', () => [state.hydroFromDate, state.hydroToDate]);
  renderResources = guard(renderResources, 'resources', () => [state.resFromDate, state.resToDate]);
  renderPlants = guard(renderPlants, 'plants', none);
  renderCompare = guard(renderCompare, 'compare', none);
  renderDaily = guard(renderDaily, 'daily', none);

  const daily = getFilteredDaily;   // ការពារ CSV export ផង
  getFilteredDaily = () => missing() ? [] : daily();
})();
