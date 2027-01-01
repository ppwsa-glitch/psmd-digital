/* សមត្ថភាពផលិត៖ ទាញ និងកែទិន្នន័យ (ប៊ូតុងកែ បង្ហាញតែពេល Server ប្រាប់ថាជា Admin) */
(function () {
  const $ = id => document.getElementById(id);
  const btn = $('capEditBtn'), box = $('capEditor');
  if (!btn || !box) return;
  document.head.insertAdjacentHTML('beforeend', `<style>
#capEditBtn{border:1px solid #ffffff80;background:#ffffff26;color:#fff;border-radius:10px;padding:6px 12px;font-size:12px;font-weight:700}
#capEditor{margin-top:12px;border:1px solid #cbd5e1;border-radius:12px;padding:12px;font-size:12px}
#capEditor .w{overflow-x:auto}#capEditor table{border-collapse:collapse}#capEditor th,#capEditor td{padding:3px;text-align:center;white-space:nowrap}
#capEditor input{border:1px solid #cbd5e1;border-radius:6px;padding:4px 6px;background:transparent;color:inherit;width:92px;text-align:right}
#capEditor input[type=text]{width:72px;text-align:left}#capEditor input[type=color]{width:34px;height:28px;padding:2px}
#capEditor button{border:1px solid #cbd5e1;border-radius:8px;padding:5px 10px;font-weight:700}
#capEditor .act{display:flex;flex-wrap:wrap;gap:8px;margin-top:10px;align-items:center}
#capEditor .save{background:#0284c7;border-color:#0284c7;color:#fff}</style>`);

  let rev = 0, draft;
  const snapshot = () => ({ years: [...CAP_YEARS], plants: CAP_PLANTS.map(p => [p[0], p[1], [...p[2]]]) });
  const apply = d => {
    if (!d || !Array.isArray(d.years) || !d.years.length || !Array.isArray(d.plants) || !d.plants.length) return;
    CAP_YEARS = d.years; CAP_PLANTS = d.plants; renderCapacity();
  };
  const el = (tag, props, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids); return e; };
  const button = (text, onclick, cls) => el('button', { type: 'button', textContent: text, onclick, className: cls || '' });

  function draw(msg) {
    const head = el('tr', {}, el('th', { textContent: 'រោងចក្រ' }), el('th', { textContent: 'ពណ៌' }),
      ...draft.years.map(y => el('th', { textContent: y })), el('th'));
    const rows = draft.plants.map((p, i) => el('tr', {},
      el('td', {}, el('input', { type: 'text', value: p[0], maxLength: 12, oninput: e => p[0] = e.target.value.trim() })),
      el('td', {}, el('input', { type: 'color', value: p[1], oninput: e => p[1] = e.target.value })),
      ...p[2].map((v, j) => el('td', {}, el('input', { type: 'number', min: 0, step: 'any', value: v, oninput: e => p[2][j] = Number(e.target.value) || 0 }))),
      el('td', {}, button('✕', () => { if (confirm(`លុបរោងចក្រ ${p[0]}?`)) { draft.plants.splice(i, 1); draw(); } }))));
    const save = button('រក្សាទុក', async () => {
      const names = draft.plants.map(p => p[0]);
      if (!names.length || names.some(n => !n) || new Set(names).size !== names.length) return draw('ឈ្មោះរោងចក្រមិនអាចទទេ ឬស្ទួនគ្នាទេ។');
      if (draft.plants.some(p => p[2].some(v => v < 0))) return draw('តួលេខមិនអាចតូចជាងសូន្យទេ។');
      save.disabled = true; save.textContent = 'កំពុងរក្សាទុក…';
      try {
        const r = await execCall('capSet', { rev, data: draft });
        if (!r.ok) return draw(r.error === 'conflict' ? 'មានអ្នកផ្សេងបានកែមុន។ សូមបិទ ហើយបើកទំព័រម្តងទៀត។'
          : r.error === 'permission_denied' ? 'អ្នកមិនមានសិទ្ធិកែទិន្នន័យនេះទេ។' : 'រក្សាទុកមិនបាន៖ ' + r.error);
        rev = r.rev; apply(draft); box.hidden = true;
      } catch { draw('មិនអាចភ្ជាប់ទៅ Server បានទេ។'); }
    }, 'save');
    box.replaceChildren(
      el('div', { className: 'w' }, el('table', {}, el('thead', {}, head), el('tbody', {}, ...rows))),
      el('div', { className: 'act' },
        button('+ រោងចក្រ', () => { draft.plants.push(['', '#14b8a6', draft.years.map(() => 0)]); draw(); }),
        button('+ ឆ្នាំ', () => { const n = draft.years.length - 1; draft.years.push(draft.years[n] + 1); draft.plants.forEach(p => p[2].push(p[2][n])); draw(); }),
        button('− ឆ្នាំចុងក្រោយ', () => { if (draft.years.length > 1 && confirm(`លុបឆ្នាំ ${draft.years[draft.years.length - 1]}?`)) { draft.years.pop(); draft.plants.forEach(p => p[2].pop()); draw(); } }),
        save, button('បោះបង់', () => box.hidden = true),
        el('span', { textContent: msg || 'ឯកតា៖ m³/ថ្ងៃ', style: msg ? 'color:#dc2626;font-weight:700' : '' })));
  }
  btn.onclick = () => { if (box.hidden) { draft = snapshot(); draw(); } box.hidden = !box.hidden; };

  execCall('capGet', {}).then(r => {
    if (!r || !r.ok) return;   // Server មិនទាន់ដំឡើង Capacity.gs៖ ប្រើតួលេខដើម
    rev = r.rev || 0; apply(r.data); btn.hidden = !r.canEdit;
  }).catch(() => {});
})();
