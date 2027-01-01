/* ផ្ទាំងសង្ខេប 3D — ប្រើ Filter ដើមរបស់ executive.html (state, RAW_DB) */
(function(){
const NAME={NRD:"Nirodh",PPR:"Phum Prek",CCW:"CCW",BKG:"BKG",CCM:"CCM",TKM:"TKM",BTH:"BTH",MLE:"MLECH",TBK:"TBK"},MAT=[["pac","PAC"],["lime","Lime"],["cl_gas","Cl Gas"],["cl_pow","Cl Powder"],["naclo","NaClO"]];
const f=(v,d=0)=>isFinite(v)?(+v).toLocaleString("en-US",{maximumFractionDigits:d}):"–",div=(a,b)=>b>0?a/b:NaN,sh=n=>Intl.NumberFormat("en",{notation:"compact",maximumFractionDigits:2}).format(n||0);
let WQ={},at=new Date();
const css=`#ps{display:grid;gap:14px;grid-template-columns:repeat(12,1fr);margin:12px 0}#ps .c{grid-column:span 4;background:linear-gradient(160deg,#fff,#f4f7fd);border:1px solid #e2e8f0;border-radius:18px;padding:14px;box-shadow:0 1px 0 #fff inset,0 10px 24px -10px #1e3a8a40;min-width:0;color:#0f172a}#ps .s{grid-column:span 3}#ps h3{font-size:12.5px;font-weight:800;text-transform:uppercase;display:flex;justify-content:space-between;gap:6px;margin:0 0 8px}#ps svg{width:100%;height:auto;font-size:10px;overflow:visible}#ps .r{display:flex;justify-content:space-between;gap:6px;font-size:12px}#ps b.n{font-size:15px}#ps button{border:1px solid #cbd5e1;border-radius:8px;padding:2px 8px;font-size:11px;background:#fff;text-transform:none}#ps .b{height:10px;border-radius:5px;margin:2px 0;box-shadow:0 3px 5px #0f172a33,0 2px 0 #fff8 inset}#ps .live{grid-column:1/-1;font-size:12px;color:#047857}@media(max-width:1100px){#ps .c{grid-column:span 6}}@media(max-width:700px){#ps .c{grid-column:span 12}}#tab-overview>:not(#dashDateRangeBar):not(#ps){display:none!important}`;
const grad=(id,a,b)=>`<linearGradient id="${id}" x1="0" x2="1"><stop offset="0" stop-color="${b}"/><stop offset=".35" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`;
const DEFS=`<svg width="0" height="0" style="position:absolute"><defs>${grad("gA","#7dd3fc","#0284c7")}${grad("gP","#cbd5e1","#64748b")}${grad("gG","#6ee7b7","#059669")}${grad("gB","#a5b4fc","#3b4fd8")}<filter id="sd" x="-30%" y="-30%" width="160%" height="170%"><feDropShadow dx="0" dy="4" stdDeviation="3" flood-opacity=".25"/></filter></defs></svg>`;
function metrics(yd,k){
 if(!(state.fromDate||state.toDate))return getPlantPeriodMetrics(yd,k);
 const o={};Object.values(RAW_DB).forEach(y=>(y.daily||[]).forEach(r=>{if(r.d<(state.fromDate||"0")||r.d>(state.toDate||"9999"))return;const s=k==="TOTAL"?r:r.by_plant&&r.by_plant[k];if(s)for(const x in s)if(typeof s[x]==="number")o[x]=(o[x]||0)+s[x]}));return o}
function ring(p,u){const C=(r,w,g,v)=>`<circle cx="70" cy="66" r="${r}" fill="none" stroke="#e8edf5" stroke-width="${w}"/><circle cx="70" cy="66" r="${r}" fill="none" stroke="url(#${g})" stroke-width="${w}" stroke-linecap="round" filter="url(#sd)" stroke-dasharray="${Math.max(0,Math.min(v||0,100))/100*6.283*r} 999" transform="rotate(-90 70 66)"/>`;
 return `<svg viewBox="0 0 140 134" style="max-width:190px;display:block;margin:auto">${C(56,12,u,p)}${C(42,7,u,p)}<text x="70" y="73" text-anchor="middle" style="font-size:24px;font-weight:800">${f(p)}%</text></svg>`}
const kpi=(t,p,g,a,b,note)=>`<div class="c s"><h3>${t}</h3>${ring(p,g)}<div class="r"><div>Actual:<br><b class="n">${a}</b></div><div style="text-align:right">Planning:<br><b class="n">${b}</b></div></div><div class="r" style="margin-top:8px;border-top:1px solid #e2e8f0;padding-top:6px;color:#047857;font-weight:700">${note}</div></div>`;
const pill=(x,y,t,c="#10b981")=>`<g filter="url(#sd)"><rect x="${x-16}" y="${y-9}" width="32" height="14" rx="4" fill="${c}"/><text x="${x}" y="${y+1.5}" text-anchor="middle" fill="#fff" font-weight="700" style="font-size:9px">${t}</text></g>`;
const bar=(x,h,g)=>h>0?`<g filter="url(#sd)"><rect x="${x}" y="${190-h}" width="12" height="${h}" fill="url(#${g})"/><ellipse cx="${x+6}" cy="${190-h}" rx="6" ry="2.5" fill="url(#${g})" stroke="#fff" stroke-width=".6"/></g>`:"";
const line=(p,c,w=2.5)=>`<polyline fill="none" stroke="${c}" stroke-width="${w}" filter="url(#sd)" points="${p.join(" ")}"/>`;
const dot=(x,y,c)=>`<circle cx="${x}" cy="${y}" r="4" fill="${c}" stroke="#fff" stroke-width="1.5" filter="url(#sd)"/>`;
function chart(t,rows,area,tab,sel){const W=430,s=W/Math.max(1,rows.length),max=Math.max(1,...rows.flatMap(r=>[r.a,r.p])),pc=rows.map(r=>div(r.a,r.p)*100),pm=Math.max(100,...pc.filter(isFinite));
 const x=i=>s*(i+.5),Y=v=>190-v/max*140,P=i=>175-(pc[i]||0)/pm*140;
 let g=rows.map((r,i)=>`<g opacity="${sel&&sel!==r.k?.35:1}"><title>${r.n}: ${f(r.a)} / ${f(r.p)}</title>${area?"":bar(x(i)-13,r.a/max*140,"gA")+bar(x(i)+1,r.p/max*140,"gP")}<text x="${x(i)}" y="205" text-anchor="middle">${r.n}</text><text x="${x(i)}" y="217" text-anchor="middle" fill="#64748b">${sh(r.a)}</text></g>`).join("");
 if(area){const a=rows.map((r,i)=>x(i)+","+Y(r.a));g+=`<polygon fill="#3b82f6" opacity=".18" points="${x(0)},190 ${a.join(" ")} ${x(rows.length-1)},190"/>`+line(rows.map((r,i)=>x(i)+","+Y(r.p)),"#94a3b8")+line(a,"#3b82f6",3)+rows.map((r,i)=>dot(x(i),Y(r.p),"#94a3b8")+dot(x(i),Y(r.a),"#3b82f6")+(isFinite(pc[i])?pill(x(i),Y(Math.max(r.a,r.p))-14,f(pc[i])+"%","#0ea5e9"):"")).join("")}
 else{const q=rows.map((r,i)=>i).filter(i=>isFinite(pc[i]));g+=line(q.map(i=>x(i)+","+P(i)),"#10b981")+q.map(i=>dot(x(i),P(i),"#10b981")+pill(x(i),P(i)-13,f(pc[i])+"%")).join("")}
 return `<div class="c"><h3><span>${t}</span><button onclick="goTab('${tab}')">View Details</button></h3><div style="font-size:11px;color:#64748b;text-align:right">● Actual ● Planning ● %</div><svg viewBox="0 0 ${W} 222">${g}</svg></div>`}
function water(months){const P=["PPR","NRD","CCW","CCM","BKG"],C=["#2563eb","#f59e0b","#94a3b8","#ef4444","#14b8a6"],H=["Temp °C","pH","Turbidity","Conduct.","FAC"];
 const inR=ym=>state.fromDate||state.toDate?ym>=(state.fromDate||"0").slice(0,7)&&ym<=(state.toDate||"9999").slice(0,7):ym.slice(0,4)===String(state.year)&&months.includes(+ym.slice(5));
 const V=P.map(p=>H.map((_,j)=>{let s=0,n=0;for(const ym in WQ)if(inR(ym)&&WQ[ym][p]){s+=WQ[ym][p][j][0];n+=WQ[ym][p][j][1]}return n?s/n:null}));
 const rows=P.map((p,i)=>i).filter(i=>V[i].some(v=>v!=null));
 if(!rows.length)return `<div class="c s"><h3>Water Quality (Treated)</h3><small>គ្មានទិន្នន័យ Lab សម្រាប់ Filter នេះ</small></div>`;
 const dip=[0,8,34,-6,-14];
 return `<div class="c s"><h3>Water Quality (Treated)</h3><div style="font-size:11px">${rows.map(i=>`<span style="color:${C[i]}">■</span> ${NAME[P[i]]} `).join("")}</div><svg viewBox="0 0 280 250">${rows.map((i,k)=>{const y=j=>42+k*36+dip[j];return line(H.map((_,j)=>(28+j*56)+","+y(j)),C[i])+H.map((_,j)=>dot(28+j*56,y(j),C[i])+`<text x="${28+j*56}" y="${y(j)-7}" text-anchor="middle">${f(V[i][j],2)}</text>`).join("")}).join("")}${H.map((h,j)=>`<text x="${28+j*56}" y="246" text-anchor="middle">${h}</text>`).join("")}</svg></div>`}
function draw(){
 const yd=RAW_DB[state.year];if(!yd)return;
 let el=document.getElementById("ps");if(!el){document.head.insertAdjacentHTML("beforeend",`<style>${css}</style>`);el=document.createElement("div");el.id="ps";document.getElementById("tab-overview").appendChild(el)}
 const k=yd.plants[state.plant]?state.plant:"TOTAL",t=metrics(yd,k),wa=div(t.elec*1000,t.clean),wp=div(t.elec_plan*1000,t.plan);
 const plants=Object.keys(yd.plants).filter(p=>p!=="TOTAL").map(p=>({p,m:metrics(yd,p)})).filter(o=>o.m.clean||o.m.plan).sort((a,b)=>(b.m.clean||0)-(a.m.clean||0));
 const by=(a,b)=>plants.map(o=>({k:o.p,n:NAME[o.p]||o.p,a:o.m[a]||0,p:o.m[b]||0}));
 const mats=MAT.map(([x,n])=>({n,a:t[x]||0,p:t[x+"_plan"]||0,ga:div((t[x]||0)*1000,t.clean),gp:div((t[x+"_plan"]||0)*1000,t.plan)})),gm=Math.max(.01,...mats.flatMap(m=>[m.ga||0,m.gp||0])),sel=k==="TOTAL"?"":k;
 el.innerHTML=DEFS+`<div class="live">● Live · ធ្វើបច្ចុប្បន្នភាព ${at.toLocaleTimeString("en-GB")} · រៀងរាល់ ៥ នាទី</div>`
 +kpi("Production Efficiency (%)",div(t.clean,t.plan)*100,"gG",f(t.clean)+" m³",f(t.plan)+" m³",f(div(t.clean,t.plan)*100)+"% Achieved")
 +kpi("Electricity (Wh/m³)",div(wa,wp)*100,"gB",f(wa),f(wp),`${f(div(wa,wp)*100)}% of Plan <span style="color:${wa>wp?"#dc2626":"#047857"}">${wa>wp?"+":""}${f((wa/wp-1)*100,1)}% vs Plan</span>`)
 +water(getActiveMonths())
 +`<div class="c s"><h3>Raw Material / m³ (g/m³)</h3>${mats.map((m,i)=>`<div style="margin:8px 0"><div class="r"><span>0${i+1}. ${m.n}</span><small>${f(m.ga,2)} / ${f(m.gp,2)}</small></div><div class="b" style="width:${(m.ga||0)/gm*100}%;background:linear-gradient(#7dd3fc,#0284c7)"></div><div class="b" style="width:${(m.gp||0)/gm*100}%;background:linear-gradient(#64809f,#1e3a5f)"></div></div>`).join("")}<small>Actual / Planning</small></div>`
 +chart("Water Supply by WTP (m³)",by("clean","plan"),true,"plants",sel)+chart("Electricity by WTP (kWh)",by("elec","elec_plan"),false,"resources",sel)+chart("Raw Material (Kg)",mats,false,"resources")}
const old=window.renderOverview;window.renderOverview=function(){old.apply(this,arguments);try{draw()}catch(e){console.error("summary",e)}};
fetch("wq-summary.json",{cache:"no-cache"}).then(r=>r.json()).then(j=>{WQ=j;draw()}).catch(()=>{});
try{draw()}catch(e){}
setInterval(async()=>{if(document.hidden)return;try{const r=await loadExecData();if(r.db&&r.src==="live"){RAW_DB=r.db;at=new Date();renderAll()}}catch(e){}},300000);
})();
