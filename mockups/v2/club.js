/* ATHLOS · Configuración del club
   Cada club trabaja distinto: aquí define sus datos, sedes y canchas, grupos de entrenamiento
   (por años de nacimiento, rama, nivel de grupo y si compiten) y cómo cobra (mensualidad, anualidad).
   Un club nuevo ve el asistente de configuración inicial hasta completarlo. */
(function(){
const AX=window.AX,esc=AX.esc;
const Y=new Date().getFullYear();
const RAMA={X:'Mixto',F:'Femenil',M:'Varonil'},TRACK={'':'Todos',ini:'Iniciales',comp:'Competitivos'};
const uidG=()=>'g'+Math.random().toString(36).slice(2,7);
/* Plantillas para arrancar: el club luego ajusta */
const TPL={
 edad:()=>[['U8','U8 Baby',0,7],['U10','U10 Premini',8,9],['U12','U12 Mini',10,11],['U14','U14 Infantil',12,13],['U16','U16 Cadete',14,15],['U18','U18 Juvenil',16,17]].map(([k,n,a,b])=>({k,n,from:Y-b,to:Y-a,rama:'X',track:'',comp:k!=='U8'})),
 anio:()=>Array.from({length:15},(_,i)=>Y-4-i).map(y=>({k:uidG(),n:'Categoría '+y,from:y,to:y,rama:'X',track:'',comp:Y-y>=7})),
 vacio:()=>[]
};
const DEF=()=>({name:'Club Halcones Básquet',city:'',sedes:[{n:'Norte',canchas:2},{n:'Sur',canchas:1}],groups:TPL.edad(),
 billing:{mensual:true,anual:false,descAnual:0,diaPago:10},setupDone:true});

/* ---------- asignación automática de grupo ---------- */
function groupOf(x){const c=AX.S.club;if(!c)return AX.catAge(x&&x.birth||x);
 const a=typeof x==='string'?{birth:x}:x||{},y=Number(String(a.birth||'').slice(0,4));
 const m=c.groups.filter(g=>y>=g.from&&y<=g.to&&(g.rama==='X'||!a.sex||g.rama===a.sex));
 if(!m.length)return '';
 const t=m.find(g=>g.track&&g.track===(a.track||'ini'))||m.find(g=>!g.track)||m[0];return t.k}
AX.groupOf=groupOf;
AX.clubStep=i=>{st&&(st.step=i)};
AX.clubName=()=>AX.S&&AX.S.club&&AX.S.club.name||'Club Halcones Básquet';

/* ---------- semilla (idempotente) ---------- */
AX.seedHooks.push(S=>{
 if(S.club)return;
 const seed=AX.CLUB_SEED;S.club=seed?JSON.parse(JSON.stringify(Object.assign(DEF(),seed))):DEF();delete S.club.remap;
 S.athletes.forEach(a=>{if(!a.sex)a.sex='M';if(!a.track)a.track=(a.skill||0)>=.6?'comp':'ini';if(!a.plan)a.plan='mensual'});
 if(!seed)return;
 /* Datos de demostración: lleva las referencias de la semilla genérica a los grupos y sedes del club */
 const R=seed.remap||{},one=k=>(R[k]||[k])[0],names=S.club.sedes.map(s=>s.n),sd=v=>names.includes(v)||v==='Ambas'||v==='Todas'?v:names[0];
 S.athletes.forEach(a=>{a.sede=sd(a.sede)});
 (S.sessions||[]).forEach(x=>{x.cat=one(x.cat)});
 (S.events||[]).forEach(e=>{if(e.c&&e.c!=='Todas'){const o=e.c;e.c=one(o);if(e.t)e.t=e.t.replace(/U\d+(-U\d+)?/,()=>(S.club.groups.find(g=>g.k===e.c)||{}).n||o)}if(e.s)e.s=sd(e.s)});
 (S.missions||[]).forEach(m=>{if(m.to&&m.to.startsWith('cat:'))m.to='cat:'+one(m.to.slice(4))});
 (S.gacts||[]).forEach(g=>{if(g.grp&&g.grp.startsWith('cat:'))g.grp='cat:'+one(g.grp.slice(4))});
 (S.posts||[]).forEach(p=>{if(R[p.to])p.to=one(p.to)});
 (S.staff||[]).forEach(p=>{if(p&&typeof p==='object'){if(p.sede)p.sede=sd(p.sede);if(p.role)p.role=p.role.replace(/U\d+(-U\d+)?/g,'').replace(/\s+$/,'')}});
 (AX.USERS||[]).forEach(u=>{if(u.cats){u.cats=[...new Set(u.cats.flatMap(k=>R[k]||[k]))];if(u.title)u.title=u.title.replace(/ U\d+.*$/,'')}});
 (seed.plans||[]).forEach(([id,plan,mes])=>{const a=S.athletes.find(x=>x.id===id);if(a){a.plan=plan;a.planMes=mes}});
});
/* Los usuarios no viven en el estado: se ajustan también al cargar un estado guardado */
const boot=AX.boot;AX.boot=()=>{const R=AX.CLUB_SEED&&AX.CLUB_SEED.remap;if(R)(AX.USERS||[]).forEach(u=>{if(u.cats&&u.cats.some(k=>R[k])){u.cats=[...new Set(u.cats.flatMap(k=>R[k]||[k]))];if(u.title)u.title=u.title.replace(/ U\d+.*$/,'')}});boot()};

/* ---------- vista: configuración del club ---------- */
const st={step:0,draft:null,undo:null,try:{y:Y-11,sex:'M',track:'ini'}};
const rule=g=>'Entran: '+(g.from===g.to?'nacidos en '+g.from:'nacidos de '+g.from+' a '+g.to)+' · '+(g.rama==='X'?'niñas y niños':g.rama==='F'?'solo niñas':'solo niños')+(g.track?' · nivel '+(g.track==='ini'?'iniciales':'competitivos'):'')+(g.comp?' · compite':' · no compite');
const STEPS=['Club','Sedes y canchas','Grupos de entrenamiento','Cobro','Marca'];
AX.NAV.push({view:'club',label:'Configuración del club',icon:'gear',group:'Plataforma',roles:['super','dir']});
{const el=document.createElement('style');el.textContent=`
.cl-steps{display:flex;gap:8px;flex-wrap:wrap;margin-bottom:14px}
.cl-steps button{display:flex;gap:8px;align-items:center;padding:8px 14px;border-radius:999px;border:1px solid var(--line);background:var(--s1);color:var(--mut);font:600 13px Inter,sans-serif;cursor:pointer}
.cl-steps button b{width:22px;height:22px;border-radius:50%;display:grid;place-items:center;background:var(--s3);color:var(--ink);font-size:12px}
.cl-steps button.on{border-color:var(--o);color:var(--ink)}.cl-steps button.on b{background:var(--o);color:var(--on)}
.cl-steps button.ok b{background:color-mix(in srgb,var(--o) 30%,transparent)}
.cl-g{display:grid;grid-template-columns:minmax(0,2.3fr) minmax(0,1fr);gap:16px}
.cl-t{width:100%;border-collapse:collapse;font-size:13px}.cl-t th{text-align:left;color:var(--mut);font-weight:600;padding:6px;border-bottom:1px solid var(--line);white-space:nowrap}
.cl-t td{padding:5px 4px;border-bottom:1px solid var(--line);vertical-align:middle}
.cl-t input,.cl-t select{width:100%;background:var(--s2);border:1px solid var(--line);color:var(--ink);border-radius:9px;padding:7px 8px;font:inherit}
.cl-t input[type=number]{width:64px}.cl-t select{min-width:92px}.cl-t input[type=checkbox]{width:18px;height:18px}
.cl-t td.n{min-width:180px}.cl-rule{display:block;font-size:11.5px;color:var(--mut);margin-top:3px;line-height:1.3}
.cl-undo{display:flex;gap:10px;align-items:center;justify-content:space-between;background:var(--s2);border:1px solid var(--line);border-radius:12px;padding:8px 12px;font-size:13px}
.cl-try{display:grid;gap:8px;padding:12px;border-radius:14px;background:var(--s2);border:1px dashed color-mix(in srgb,var(--o) 50%,var(--line))}.cl-try .fr{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px}.cl-try select,.cl-try input{width:100%;background:var(--s1);border:1px solid var(--line);color:var(--ink);border-radius:9px;padding:7px 8px;font:inherit}.cl-try b.res{font-size:15px;color:var(--o)}
.cl-help{font-size:13px;color:var(--mut)}.cl-help summary{cursor:pointer;color:var(--ink);font-weight:600}.cl-help p{margin-top:6px;line-height:1.45}.cl-x{background:none;border:0;color:var(--mut);cursor:pointer;font-size:18px;padding:4px 8px}
.cl-cov{display:grid;gap:6px}.cl-cov .li{display:flex;justify-content:space-between;gap:8px;padding:7px 10px;border-radius:10px;background:var(--s2);font-size:13px}
.cl-warn{border:1px solid var(--y);background:color-mix(in srgb,var(--y) 10%,transparent);border-radius:12px;padding:10px 12px;font-size:13px}
.cl-ban{display:flex;gap:14px;align-items:center;justify-content:space-between;flex-wrap:wrap;border:1px solid var(--o);background:color-mix(in srgb,var(--o) 10%,transparent);border-radius:18px;padding:14px 18px;margin-bottom:16px}
.cl-row{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:12px}
@media(max-width:980px){.cl-g{grid-template-columns:1fr}}
@media(max-width:760px){.cl-t select{min-width:0}.cl-t thead{display:none}.cl-t tr{display:grid;grid-template-columns:1fr 1fr;gap:6px;padding:10px 0;border-bottom:1px solid var(--line)}.cl-t td{border:0;padding:0}.cl-t td.n{grid-column:1/-1;min-width:0}.cl-t td[data-l]::before{content:attr(data-l);display:block;font-size:11px;color:var(--mut)}}
`;document.head.appendChild(el)}
const D=()=>st.draft||(st.draft=JSON.parse(JSON.stringify(AX.S.club)));
/* Cobertura: cuántos deportistas activos caen en cada grupo con la configuración en borrador */
function coverage(c){const S=AX.S,prev=S.club;S.club=c;const by={},none=[],dup=[];
 S.athletes.filter(a=>a.status==='Activo').forEach(a=>{const k=groupOf(a);if(!k)none.push(a);else by[k]=(by[k]||0)+1});
 c.groups.forEach((g,i)=>c.groups.slice(i+1).forEach(h=>{if(g.rama===h.rama&&g.track===h.track&&g.from<=h.to&&h.from<=g.to)dup.push(g.n+' y '+h.n)}));
 S.club=prev;return{by,none,dup}}
function stepClub(c){return `<div class="card c-o" style="display:grid;gap:12px"><h3>Datos del club</h3><div class="cl-row">
 <label class="f">Nombre del club<input data-cf="name" value="${esc(c.name)}"></label>
 <label class="f">Ciudad<input data-cf="city" value="${esc(c.city||'')}" placeholder="Ciudad"></label></div>
 <p class="note">País, moneda y facturación electrónica se eligen en Plataforma → Configuración.</p></div>`}
function stepSedes(c){return `<div class="card c-o" style="display:grid;gap:12px"><div class="ch"><h3>Sedes y canchas</h3><button class="btn sm" data-act="cl_addsede">+ Sede</button></div>
 ${st.undo&&st.undo.k==='sedes'?`<div class="cl-undo"><span>Quitaste la sede «${esc(st.undo.item.n)}».</span><button class="btn sm" data-act="cl_undo">Deshacer</button></div>`:''}<table class="cl-t"><thead><tr><th>Sede</th><th>Canchas</th><th></th></tr></thead><tbody>${c.sedes.map((s,i)=>`<tr><td class="n"><input data-sf="n" data-i="${i}" value="${esc(s.n)}"></td><td data-l="Canchas"><input type="number" min="1" max="12" data-sf="canchas" data-i="${i}" value="${s.canchas}"></td><td>${c.sedes.length>1?`<button class="cl-x" title="Quitar sede" data-act="cl_delsede" data-id="${i}">×</button>`:''}</td></tr>`).join('')}</tbody></table>
 <p class="note">Las canchas se usan en el calendario para repartir horarios por grupo y en los torneos.</p></div>`}
function stepGroups(c){const cv=coverage(c),tot=AX.S.athletes.filter(a=>a.status==='Activo').length;
 return `<div class="cl-g"><div class="card c-o" style="display:grid;gap:12px"><div class="ch"><h3>Grupos de entrenamiento</h3><div class="acts"><button class="btn sm" data-act="cl_addg">+ Grupo</button></div></div>
 <p class="mut" style="font-size:13px">Cada deportista entra solo a su grupo según su año de nacimiento, su rama y su nivel de grupo. Si un grupo se divide en iniciales y competitivos, usa <b>Dividir</b>.</p>
 <details class="cl-help"><summary>¿Cómo se asigna un deportista a su grupo?</summary><p>La app mira 3 datos del deportista: su <b>año de nacimiento</b>, su <b>rama</b> (niña o niño) y su <b>nivel de grupo</b> (iniciales o competitivos, lo elige el entrenador al inscribirlo). Lo pone en el grupo que cumpla los tres. Ejemplo: un niño nacido en 2015, competitivo, entra a "2015 varonil competitivos". Si ningún grupo le sirve, aparece en la lista de la derecha para que lo resuelvas.</p></details>
 ${st.undo&&st.undo.k==='groups'?`<div class="cl-undo"><span>Quitaste «${esc(st.undo.item.n)}».</span><button class="btn sm" data-act="cl_undo">Deshacer</button></div>`:''}
 <div style="overflow-x:auto"><table class="cl-t"><thead><tr><th>Nombre</th><th>Desde</th><th>Hasta</th><th>Rama</th><th title="Si el grupo se divide en iniciales y competitivos">Nivel</th><th title="Los grupos que no compiten no aparecen al inscribir equipos en torneos">Compite</th><th></th></tr></thead><tbody>
 ${c.groups.map((g,i)=>`<tr><td class="n"><input data-gf="n" data-i="${i}" value="${esc(g.n)}" aria-label="Nombre del grupo"><small class="cl-rule">${esc(rule(g))}</small></td>
  <td data-l="Desde (año)"><input type="number" min="1990" max="${Y}" data-gf="from" data-i="${i}" value="${g.from}"></td><td data-l="Hasta (año)"><input type="number" min="1990" max="${Y}" data-gf="to" data-i="${i}" value="${g.to}"></td>
  <td data-l="Rama"><select data-gf="rama" data-i="${i}">${Object.entries(RAMA).map(([k,v])=>`<option value="${k}"${g.rama===k?' selected':''}>${v}</option>`).join('')}</select></td>
  <td data-l="Nivel"><select data-gf="track" data-i="${i}">${Object.entries(TRACK).map(([k,v])=>`<option value="${k}"${(g.track||'')===k?' selected':''}>${v}</option>`).join('')}</select></td>
  <td data-l="Compite"><input type="checkbox" data-gf="comp" data-i="${i}"${g.comp?' checked':''}></td>
  <td style="white-space:nowrap">${g.track?'':`<button class="btn sm" title="Dividir en iniciales y competitivos" data-act="cl_split" data-id="${i}">Dividir</button>`}<button class="cl-x" title="Quitar grupo" data-act="cl_delg" data-id="${i}">×</button></td></tr>`).join('')||'<tr><td colspan="7" class="mut" style="padding:14px">Sin grupos. Agrega uno o usa una plantilla.</td></tr>'}
 </tbody></table></div>
 <div class="acts" style="flex-wrap:wrap"><span class="mut" style="font-size:12.5px">Empezar desde una plantilla:</span><button class="btn sm" data-act="cl_tpl" data-id="edad">Por edad (U8 a U18)</button><button class="btn sm" data-act="cl_tpl" data-id="anio">Un grupo por año de nacimiento</button><button class="btn sm" data-act="cl_tpl" data-id="vacio">Vacío</button></div></div>
 <div class="card c-l" style="display:grid;gap:10px;align-content:start"><h3>Prueba tus reglas</h3>
 <div class="cl-try"><small class="mut">¿A qué grupo iría un deportista…?</small><div class="fr"><input type="number" data-tf="y" value="${st.try.y}" aria-label="Año de nacimiento" title="Año de nacimiento"><select data-tf="sex" aria-label="Rama"><option value="M"${st.try.sex==='M'?' selected':''}>Niño</option><option value="F"${st.try.sex==='F'?' selected':''}>Niña</option></select><select data-tf="track" aria-label="Nivel de grupo"><option value="ini"${st.try.track==='ini'?' selected':''}>Iniciales</option><option value="comp"${st.try.track==='comp'?' selected':''}>Competitivos</option></select></div>
 ${(()=>{const S=AX.S,prev=S.club;S.club=c;const k=groupOf({birth:String(st.try.y),sex:st.try.sex,track:st.try.track});S.club=prev;const g=c.groups.find(x=>x.k===k);return g?`<span>Entraría a <b class="res">${esc(g.n)}</b></span>`:`<span class="mut">Ningún grupo lo recibe. Agrega o amplía uno.</span>`})()}</div>
 <h3 style="margin-top:6px">Así quedan los deportistas</h3>
 <div class="cl-cov">${c.groups.map(g=>`<div class="li"><span>${esc(g.n)}${g.comp?'':' <span class="mut">· no compite</span>'}</span><b class="mono">${cv.by[g.k]||0}</b></div>`).join('')}</div>
 ${cv.none.length?`<div class="cl-warn"><b>${cv.none.length} de ${tot} deportistas sin grupo:</b> ${cv.none.map(a=>esc(a.name)+' ('+a.birth.slice(0,4)+', '+(a.sex==='F'?'femenil':'varonil')+')').join(', ')}. Agrega o amplía un grupo para ellos.</div>`:`<p class="note">Todos los deportistas activos tienen grupo.</p>`}
 ${cv.dup.length?`<div class="cl-warn"><b>Grupos que se cruzan:</b> ${cv.dup.map(esc).join(' · ')}. Un deportista solo puede quedar en uno.</div>`:''}</div></div>`}
function stepBill(c){const b=c.billing,fee=c._fee||AX.S.fee[AX.S.country];return `<div class="card c-o" style="display:grid;gap:14px"><h3>Cómo cobra el club</h3>
 <div class="cl-row"><label class="br-c" style="grid-template-columns:auto 1fr"><input type="checkbox" data-bf="mensual"${b.mensual?' checked':''} style="width:20px;height:20px"><span><b>Mensualidad</b><small>Se factura cada mes</small></span></label>
 <label class="br-c" style="grid-template-columns:auto 1fr"><input type="checkbox" data-bf="anual"${b.anual?' checked':''} style="width:20px;height:20px"><span><b>Anualidad</b><small>Un solo pago al año</small></span></label></div>
 <div class="cl-row"><label class="f">Valor de la mensualidad<input type="number" data-bf="fee" value="${c._fee||fee}"></label>
 ${b.anual?`<label class="f">Descuento por pagar el año (%)<input type="number" min="0" max="50" data-bf="descAnual" value="${b.descAnual||0}"></label>`:''}
 <label class="f">Día límite de pago<input type="number" min="1" max="28" data-bf="diaPago" value="${b.diaPago||10}"></label></div>
 ${b.anual?`<p class="note">Anualidad = 12 mensualidades${b.descAnual?' con '+b.descAnual+' % de descuento':''}: <b>${AX.S.country==='MX'?'MXN ':'COP '}${Math.round(fee*12*(1-(b.descAnual||0)/100)).toLocaleString('es')}</b>. Se factura en el mes en que el deportista se inscribió. Becas y descuentos se aplican igual.</p>`:''}
 ${!b.mensual&&!b.anual?'<div class="cl-warn">Elige al menos una forma de cobro.</div>':''}</div>`}
function stepBrand(){const b=AX.S.brand||{};return `<div class="card c-o" style="display:grid;gap:12px;justify-items:start"><h3>Logo y colores</h3>
 ${b.logo?`<img src="${esc(b.logo)}" alt="Logo del club" style="height:90px;width:auto">`:'<p class="mut">Aún no hay logo.</p>'}
 <p class="mut">El logo y los colores institucionales se configuran en Marca del club. Al subir el logo, la app toma de él los colores.</p>
 <button class="btn" data-act="go" data-id="brand">Ir a Marca del club</button></div>`}
AX.V.club=()=>{const c=D(),dirty=JSON.stringify(c)!==JSON.stringify(AX.S.club);
 return AX.head('Configuración del club',c.setupDone?'Cada club trabaja distinto: ajusta sedes, grupos y forma de cobro cuando lo necesites.':'Configuración inicial: 5 pasos y el club queda listo para inscribir deportistas.',
  `${dirty?'<button class="btn" data-act="cl_cancel">Descartar</button>':''}<button class="btn pri" data-act="cl_save"${dirty||!c.setupDone?'':' disabled'}>${c.setupDone?'Guardar cambios':'Terminar configuración'}</button>`)+
 (c.setupDone?`<p class="note" style="margin:-6px 0 12px">¿Quieres ver cómo lo vive un club nuevo? <button class="btn sm" data-act="cl_new">Ver el asistente de configuración inicial</button></p>`:'')+`<div class="cl-steps">${STEPS.map((n,i)=>`<button class="${i===st.step?'on':i<st.step?'ok':''}" data-act="cl_step" data-id="${i}"><b>${i+1}</b>${n}</button>`).join('')}</div>`+
 [stepClub,stepSedes,stepGroups,stepBill,stepBrand][st.step](c)+
 `<div class="acts" style="margin-top:14px;justify-content:space-between">${st.step?`<button class="btn" data-act="cl_step" data-id="${st.step-1}">Anterior</button>`:'<span></span>'}${st.step<4?`<button class="btn pri" data-act="cl_step" data-id="${st.step+1}">Siguiente</button>`:''}</div>`};
AX.V._club=()=>{const c=D(),up=()=>AX.render();
 document.querySelectorAll('[data-cf]').forEach(i=>i.onchange=()=>{c[i.dataset.cf]=i.value.trim();up()});
 document.querySelectorAll('[data-sf]').forEach(i=>i.onchange=()=>{const s=c.sedes[+i.dataset.i];s[i.dataset.sf]=i.type==='number'?Math.max(1,+i.value||1):i.value.trim()||s.n;up()});
 document.querySelectorAll('[data-gf]').forEach(i=>i.onchange=()=>{const g=c.groups[+i.dataset.i],f=i.dataset.gf;g[f]=i.type==='checkbox'?i.checked:i.type==='number'?+i.value:i.value;if(f==='from'&&g.from>g.to)g.to=g.from;if(f==='to'&&g.to<g.from)g.from=g.to;up()});
 document.querySelectorAll('[data-tf]').forEach(i=>i.onchange=()=>{st.try[i.dataset.tf]=i.type==='number'?+i.value:i.value;up()});
 document.querySelectorAll('[data-bf]').forEach(i=>i.onchange=()=>{const f=i.dataset.bf;if(f==='fee')c._fee=+i.value;else c.billing[f]=i.type==='checkbox'?i.checked:+i.value;up()});
};
Object.assign(AX.A,{
 cl_step:i=>{st.step=+i;st.undo=null;AX.render()},
 cl_addsede:()=>{D().sedes.push({n:'Sede '+(D().sedes.length+1),canchas:1});AX.render()},
 cl_delsede:i=>{const it=D().sedes.splice(+i,1)[0];st.undo={k:'sedes',i:+i,item:it};AX.render()},
 cl_undo:()=>{const u=st.undo;if(u){D()[u.k].splice(u.i,0,u.item);st.undo=null;AX.render()}},
 cl_addg:()=>{D().groups.push({k:uidG(),n:'Nuevo grupo',from:Y-12,to:Y-11,rama:'X',track:'',comp:true});AX.render()},
 cl_delg:i=>{const it=D().groups.splice(+i,1)[0];st.undo={k:'groups',i:+i,item:it};AX.render()},
 cl_split:i=>{const g=D().groups[+i],a=Object.assign({},g,{n:g.n+' iniciales',track:'ini'}),b=Object.assign({},g,{k:uidG(),n:g.n+' competitivos',track:'comp'});D().groups.splice(+i,1,a,b);AX.render()},
 cl_tpl:k=>{D().groups=TPL[k]();AX.render()},
 cl_cancel:()=>{st.draft=null;AX.render()},
 cl_new:()=>{AX.S.club.setupDone=false;st.draft=null;st.step=0;AX.save();AX.render()},
 cl_save:()=>{const c=D(),S=AX.S;if(!c.billing.mensual&&!c.billing.anual){AX.toast('Elige al menos una forma de cobro');return}
  if(c._fee){S.fee[S.country]=c._fee;delete c._fee}
  const was=S.club.setupDone;c.setupDone=true;S.club=c;st.draft=null;
  S.athletes.forEach(a=>{if(!c.billing.anual)a.plan='mensual';else if(!c.billing.mensual)a.plan='anual'});
  AX.log(was?'Actualizó la configuración del club':'Completó la configuración inicial del club');AX.save();AX.render();AX.toast(was?'Configuración guardada':'¡Club listo! Ya puedes inscribir deportistas')}
});
/* Aviso de configuración pendiente en el inicio del directivo y del superadministrador */
AX.clubBanner=()=>{const c=AX.S.club;return c&&!c.setupDone?`<div class="cl-ban"><div><b>Termina la configuración inicial del club</b><div class="mut" style="font-size:13px">Sedes, grupos de entrenamiento, forma de cobro y marca. Toma unos 5 minutos.</div></div><button class="btn pri" data-act="go" data-id="club">Configurar ahora</button></div>`:''};
})();
