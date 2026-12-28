/* Adapter: Lab Team app inside PSMD-Digital. Login = PSMD-Digital session (Staff_List), data = Lab Apps Script. */
(function(){
 if(window.claude&&window.claude.use)return;
 const C=window.WQ_CONFIG||{};
 const token=()=>{try{return sessionStorage.getItem("chem_session")||localStorage.getItem("psmd_digital_session_v1")||""}catch(e){return""}};
 try{localStorage.removeItem("wq_sess")}catch(e){}   /* login ចាស់ (ឈ្មោះ + លេខកូដក្រុម) */
 const api=async body=>{
  const r=await fetch(C.API_URL,{method:"POST",headers:{"Content-Type":"text/plain;charset=utf-8"},body:JSON.stringify(Object.assign({session:token()},body))});
  const j=await r.json();if(!j.ok)throw Object.assign(new Error(j.error||"error"),{code:j.error||"error"});return j};
 let loginP=null;
 const login=()=>loginP||(loginP=token()?api({action:"login"}).catch(e=>{console.warn("PSMD login:",e.code||e.message);loginP=null;return null}):Promise.resolve(null));
 const cache={},subs={},rev={};
 const snap=n=>({docs:Object.entries(cache[n]||{}).map(([id,data])=>({id,data:()=>data}))});
 const notify=n=>(subs[n]||[]).forEach(w=>{try{w.cb(snap(n))}catch(e){console.error(e)}});
 async function poll(n,lim){
  try{const j=await api({action:"list",col:n,rev:rev[n],limit:lim});
   if(j.unchanged)return;rev[n]=j.rev;cache[n]={};j.docs.forEach(d=>cache[n][d.id]=d.data);notify(n)}
  catch(e){(subs[n]||[]).forEach(w=>w.err&&w.err(e))}}
 let timer=null;
 const ensure=()=>{if(!timer)timer=setInterval(()=>{if(document.hidden)return;Object.keys(subs).forEach(n=>subs[n].length&&poll(n,subs[n][0].lim))},C.POLL_MS||6000)};
 const db={collection:n=>{const w={lim:null};const o={
  orderBy:()=>o,limit:k=>{w.lim=k;return o},
  doc:id=>({set:async data=>{try{await api({action:"set",col:n,id,data})}catch(e){const M={not_lab:"មានតែបុគ្គលិក Lab ទេ ដែលអាចបញ្ចូលទិន្នន័យ",no_signature:"សូមចុះហត្ថលេខាក្នុង PSMD-Digital ជាមុន (ហត្ថលេខារបស់ខ្ញុំ)"};if(M[e.code])alert(M[e.code]);throw e}(cache[n]=cache[n]||{})[id]=data;notify(n);rev[n]=null;return{id,data}}}),
  onSnapshot:(cb,err)=>{const s=Object.assign(w,{cb,err});(subs[n]=subs[n]||[]).push(s);poll(n,w.lim);ensure();return()=>{subs[n]=subs[n].filter(x=>x!==s)}}};return o}};
 const dl={save:async({filename,data})=>{const b=data instanceof Blob?data:new Blob([data],{type:/\.csv$/i.test(filename)?"text/csv;charset=utf-8":/\.html?$/i.test(filename)?"text/html;charset=utf-8":"application/octet-stream"});
  const a=document.createElement("a");a.href=URL.createObjectURL(b);a.download=filename;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},1500)}};
 window.labSigners=async id=>(await api({action:"signers",id})).signers;
 window.claude={use:async n=>{if(n==="downloads")return dl;const me=await login();if(!me)return null;
  if(n==="user")return{id:async()=>me.name,canEdit:async()=>me.role==="admin",isLab:async()=>me.lab===true,profiles:async ids=>Object.fromEntries(ids.map(i=>[i,{name:i}]))};
  return n==="db"?db:null}};
})();
