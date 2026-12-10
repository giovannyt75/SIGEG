/* ATHLOS mockup v2 — Actividades grupales de los profesionales (talleres, charlas, sesiones grupales) */
(function(){
const AX=window.AX;if(!AX)return;
const esc=s=>AX.esc(s),ic=n=>AX.ic(n),$=s=>document.querySelector(s);
const AREAS=['Psicología','Nutrición','Fisioterapia','Preparación física'];
const AKEY={'Psicología':'psy','Nutrición':'nut','Fisioterapia':'fis','Preparación física':'pf'};
const ROLE_AREA={psy:'Psicología',nut:'Nutrición',fis:'Fisioterapia',pf:'Preparación física'};
const CONS={'Psicología':'psy','Nutrición':'nut','Fisioterapia':'fis'};
const COLOR={'Psicología':'c-b','Nutrición':'c-l','Fisioterapia':'c-r','Preparación física':'c-o'};
const TYPES={
 'Psicología':['Taller psicoeducativo','Entrenamiento mental (respiración, visualización)','Dinámica de cohesión de equipo','Charla para acudientes'],
 'Nutrición':['Charla nutricional','Taller de hidratación y lonchera','Tamizaje grupal de peso y talla','Charla para acudientes'],
 'Fisioterapia':['Sesión de prevención de lesiones','Charla de higiene postural','Tamizaje funcional grupal','Charla para acudientes'],
 'Preparación física':['Sesión grupal de fuerza y acondicionamiento','Evaluación física grupal','Charla de recuperación y sueño']
};
const AUD={dep:'Deportistas',acu:'Acudientes',amb:'Deportistas y acudientes'};
const ST={P:'Presente',A:'Ausente',E:'Excusa'};
const XP=15;

/* ---------- semilla ---------- */
AX.seedHooks.push(S=>{
 if(S.gacts)return;
 const T=AX.today(),u14=(S.athletes||[]).filter(a=>AX.catOf(a.birth)==='U14'),n3=(S.athletes||[]).filter(a=>a.level==='N3');
 const att=(L,abs)=>Object.fromEntries(L.map((a,i)=>[a.id,i===abs?'A':i===abs+1?'E':'P']));
 const fn=a=>a?a.name.split(' ')[0]:'';
 S.gacts=[
  {id:'GA1',area:'Psicología',type:'Taller psicoeducativo',title:'Manejo de la presión en finales cerrados',d:AX.addDays(T,-2),h:'17:30',dur:60,aud:'dep',grp:'cat:U14',aids:u14.map(a=>a.id),att:att(u14,3),
   obj:'Que el grupo tenga una rutina para calmarse antes de un tiro libre o una jugada decisiva.',
   topics:['Qué pasa en el cuerpo bajo presión','Respiración 4-4-6','Rutina de 3 pasos antes del tiro libre'],
   tasks:['Practicar la respiración 4-4-6 cada noche durante una semana'],
   priv:'El grupo reconoce la presión de los padres en la tribuna como el factor que más los afecta. Conviene una charla para acudientes.',
   notes:u14[2]?{[u14[2].id]:fn(u14[2])+' estuvo callado y se notó tenso al hablar de errores; programar seguimiento individual.'}:{},
   sat:4.6,by:'Paula Rincón',src:'ia',mis:true},
  {id:'GA2',area:'Nutrición',type:'Taller de hidratación y lonchera',title:'Hidratación y lonchera para el día de torneo',d:AX.addDays(T,-6),h:'18:00',dur:45,aud:'amb',grp:'cat:U14',aids:u14.map(a=>a.id),att:att(u14,5),
   obj:'Que cada familia arme la lonchera y el plan de hidratación de un día con 2 partidos.',
   topics:['Cuánto tomar antes, durante y después','Qué comer entre partidos','Lectura de etiquetas de bebidas'],
   tasks:['Traer el próximo sábado la lonchera armada para revisión'],
   priv:'Tres familias preguntaron por suplementos; ninguno se recomienda a esta edad.',notes:{},sat:4.8,by:'Camila Torres',src:'manual',mis:false,acuAtt:Math.max(1,u14.length-3)},
  {id:'GA3',area:'Fisioterapia',type:'Sesión de prevención de lesiones',title:'Propiocepción y tobillo sano',d:AX.addDays(T,-9),h:'16:30',dur:40,aud:'dep',grp:'lvl:N3',aids:n3.map(a=>a.id),att:att(n3,9),
   obj:'Rutina de 10 minutos de equilibrio y saltos para reducir esguinces.',
   topics:['Equilibrio en una pierna','Aterrizaje con rodillas alineadas','Rutina de calentamiento preventivo'],
   tasks:['Hacer la rutina de 10 minutos antes de cada entrenamiento'],
   priv:'',notes:n3[0]?{[n3[0].id]:'Aterriza con valgo de rodilla derecha; revisar en valoración individual.'}:{},sat:4.3,by:'Óscar Ramírez',src:'ia',mis:true}
 ];
});

/* ---------- utilidades ---------- */
const S=()=>AX.S;
const myArea=()=>ROLE_AREA[AX.role()]||null;
const canCreate=()=>AX.isSuper()||!!myArea();
/* ¿Puede ver la parte reservada (observación general y notas individuales)? Solo el profesional del área (o superadmin). */
const canPriv=(g,r)=>{r=r||AX.role();return r==='super'||ROLE_AREA[r]===g.area||(r==='pf'&&g.area==='Fisioterapia')};
const grpLabel=k=>!k?'—':k.startsWith('cat:')?'Categoría '+k.slice(4):k.startsWith('lvl:')?'Nivel '+k.slice(4):'Selección manual';
const membersOf=k=>{const L=AX.visibleAthletes?AX.visibleAthletes():S().athletes;if(!k)return [];if(k.startsWith('cat:'))return L.filter(a=>AX.catOf(a.birth)===k.slice(4));if(k.startsWith('lvl:'))return L.filter(a=>a.level===k.slice(4));return []};
const pres=g=>Object.values(g.att||{}).filter(x=>x==='P').length;
const hasCons=(a,area)=>{const k=CONS[area];if(!k)return true;const c=a.consents||a.cons||{};return !!c[k]};

/* ---------- lista ---------- */
AX.V.gacts=()=>{
 const r=AX.role(),fa=AX.ui.g_fa||'',ar=myArea();
 const L=(S().gacts||[]).filter(g=>!fa||g.area===fa).sort((a,b)=>(b.d+b.h).localeCompare(a.d+a.h));
 const month=AX.today().slice(0,7),mm=(S().gacts||[]).filter(g=>g.d.slice(0,7)===month);
 const tot=AX.sum(mm.map(g=>Object.keys(g.att||{}).length)),pr=AX.sum(mm.map(pres));
 const sat=mm.filter(g=>g.sat);
 return AX.head('Actividades grupales','Talleres, charlas y sesiones grupales de psicología, nutrición, fisioterapia y preparación física. Un solo registro alimenta la ficha de cada asistente.',canCreate()?`<button class="btn pri" data-act="g_new">${ic('plus')} Nueva actividad grupal</button>`:'')+
 `<div class="kpis">${AX.kpi('Actividades este mes',mm.length,'todas las áreas','o')}${AX.kpi('Participaciones',pr,tot?Math.round(pr/tot*100)+'% de asistencia':'—','l')}${AX.kpi('Satisfacción',sat.length?(AX.sum(sat.map(g=>g.sat))/sat.length).toFixed(1)+' / 5':'—','encuesta a deportistas','b')}${AX.kpi('Con compromisos',mm.filter(g=>(g.tasks||[]).length).length,'enviados como misión')}</div>
 <div class="seg" style="margin-bottom:12px">${[['','Todas'],...AREAS.map(a=>[a,a])].map(([k,l])=>`<button class="${k===fa?'on':''}" data-act="g_fa" data-id="${esc(k)}">${esc(l)}</button>`).join('')}</div>
 ${L.length?`<div class="g2">${L.map(card).join('')}</div>`:'<div class="empty">Aún no hay actividades grupales en esta área.</div>'}
 <p class="note">${ar||AX.isSuper()?'Los temas, la asistencia y los compromisos son visibles para entrenadores, coordinación y familias. La observación reservada y las notas individuales solo las ve el profesional del área.':'Ves la asistencia, los temas y los compromisos. Las observaciones clínicas quedan reservadas al profesional del área.'}</p>`;
};
function card(g){const n=Object.keys(g.att||{}).length,p=pres(g);
 return `<div class="card ${COLOR[g.area]||'c-b'}"><div class="ch"><span>${AX.badge(g.area,'blue')} ${g.src==='ia'?AX.badge('Asistente IA','pri'):''}</span><small class="mut">${esc(AX.fDate(g.d))} · ${esc(g.h)} · ${g.dur} min</small></div>
 <h3 style="margin:8px 0 2px">${esc(g.title)}</h3><small class="mut">${esc(g.type)} · ${esc(grpLabel(g.grp))} · ${esc(AUD[g.aud])} · ${esc(g.by)}</small>
 <div style="margin:10px 0 4px" class="ch"><b class="mono">${p}/${n} presentes</b>${g.acuAtt?`<small class="mut">${g.acuAtt} acudientes</small>`:''}</div><div class="track"><i style="width:${n?Math.round(p/n*100):0}%"></i></div>
 ${(g.tasks||[]).length?`<p style="margin:10px 0 0"><small class="mut">Compromiso:</small> ${esc(g.tasks[0])}</p>`:''}
 <div class="acts" style="margin-top:10px"><button class="btn sm" data-act="g_view" data-id="${esc(g.id)}">${ic('eye')} Ver detalle</button></div></div>`}
AX.A.g_fa=k=>{AX.ui.g_fa=k;AX.render()};

/* ---------- detalle ---------- */
function detailHTML(g,r){
 const L=Object.entries(g.att||{}).map(([aid,s])=>[AX.ath(aid),s]).filter(x=>x[0]);
 const priv=canPriv(g,r);
 return `<p class="mut">${esc(g.type)} · ${esc(AX.fDate(g.d))} ${esc(g.h)} · ${g.dur} min · ${esc(grpLabel(g.grp))} · ${esc(AUD[g.aud])}</p>
 <p><b>Objetivo:</b> ${esc(g.obj||'—')}</p>
 <h4>Temas tratados</h4><ul>${(g.topics||[]).map(t=>`<li>${esc(t)}</li>`).join('')||'<li class="mut">—</li>'}</ul>
 <h4>Compromisos del grupo</h4><ul>${(g.tasks||[]).map(t=>`<li>${esc(t)}${g.mis?' '+AX.badge('Enviado como misión','lime'):''}</li>`).join('')||'<li class="mut">—</li>'}</ul>
 <h4>Asistencia (${pres(g)}/${L.length})</h4><div class="list">${L.map(([a,s])=>`<div class="li"><span class="who">${AX.av(a.id,a.name)}${esc(a.name)}</span>${AX.badge(ST[s],s==='P'?'ok':s==='E'?'warn':'bad')}</div>`).join('')}</div>
 ${priv?`<h4 style="margin-top:14px">${ic('lock')} Reservado al profesional <span class="sens">Sensible</span></h4><p>${esc(g.priv||'Sin observación reservada.')}</p>
 ${Object.keys(g.notes||{}).length?`<div class="list">${Object.entries(g.notes).map(([aid,t])=>{const a=AX.ath(aid);return `<div class="li"><span><b>${esc(a?a.name:aid)}</b><br><small>${esc(t)}</small></span></div>`}).join('')}</div>`:''}`
 :`<div class="locked" style="margin-top:12px">${ic('lock')} La observación reservada y las notas individuales solo las ve ${esc(g.area==='Psicología'?'la psicóloga':'el profesional de '+g.area.toLowerCase())}.</div>`}`;
}
AX.A.g_view=id=>{const g=(S().gacts||[]).find(x=>x.id===id);if(!g)return;if(canPriv(g))AX.log('Consultó la actividad grupal "'+g.title+'" con datos reservados');AX.openModal(g.title,detailHTML(g))};

/* ---------- asistente de registro (4 pasos) ---------- */
AX.A.g_new=()=>{
 const ar=myArea()||'Psicología';
 AX.ui.g_w={step:1,area:ar,type:TYPES[ar][0],title:'',d:AX.today(),h:AX.now(),dur:60,aud:'dep',grp:'cat:U14',obj:'',att:{},acuAtt:0,dict:'',topics:[],tasks:[],priv:'',notes:{},mis:true,src:'manual'};
 AX.go('gact');
};
AX.V.gact=()=>{
 const w=AX.ui.g_w;if(!w)return AX.head('Actividad grupal')+'<div class="empty">No hay un registro en curso. <button class="btn pri" data-act="g_new">Empezar</button></div>';
 const steps=['Planear','Asistencia','Registro IA','Confirmar'];
 const bar=`<div class="tabs">${steps.map((s,i)=>`<button class="${w.step===i+1?'on':''}" data-act="g_step" data-id="${i+1}">${s}</button>`).join('')}</div>`;
 let b='';
 if(w.step===1)b=step1(w);if(w.step===2)b=step2(w);if(w.step===3)b=step3(w);if(w.step===4)b=step4(w);
 return AX.head('Nueva actividad grupal',`${esc(w.area)} · un registro para todo el grupo`,`<button class="btn ghost" data-act="go" data-id="gacts">Cancelar</button>`)+bar+b;
};
function step1(w){
 const areaSel=AX.isSuper()?`<label class="f">Área<select id="g-area">${AREAS.map(a=>`<option${a===w.area?' selected':''}>${esc(a)}</option>`).join('')}</select></label>`:`<label class="f">Área<input value="${esc(w.area)}" disabled></label>`;
 const cats=['U8','U10','U12','U14','U16','U18'].filter(c=>membersOf('cat:'+c).length),lv=['N1','N2','N3','N4','N5'].filter(l=>membersOf('lvl:'+l).length);
 return `<div class="card c-o"><div class="fr">${areaSel}<label class="f">Tipo de actividad<select id="g-type">${TYPES[w.area].map(t=>`<option${t===w.type?' selected':''}>${esc(t)}</option>`).join('')}</select></label></div>
 <label class="f">Título<input id="g-title" value="${esc(w.title)}" placeholder="Ej.: Manejo de la presión en finales cerrados"></label>
 <div class="fr"><label class="f">Fecha<input id="g-d" type="date" value="${esc(w.d)}"></label><label class="f">Hora<input id="g-h" type="time" value="${esc(w.h)}"></label></div>
 <div class="fr"><label class="f">Duración (min)<input id="g-dur" type="number" min="10" max="240" value="${w.dur}"></label><label class="f">Dirigida a<select id="g-aud">${Object.entries(AUD).map(([k,l])=>`<option value="${k}"${k===w.aud?' selected':''}>${l}</option>`).join('')}</select></label></div>
 <p style="margin:10px 0 6px"><b>Grupo</b> <small class="mut">la lista de asistencia se arma sola</small></p>
 <div style="display:flex;gap:6px;flex-wrap:wrap">${cats.map(c=>`<button class="chip${w.grp==='cat:'+c?' on':''}" data-act="g_grp" data-id="cat:${c}">${c} · ${membersOf('cat:'+c).length}</button>`).join('')}${lv.map(l=>`<button class="chip${w.grp==='lvl:'+l?' on':''}" data-act="g_grp" data-id="lvl:${l}">Nivel ${l} · ${membersOf('lvl:'+l).length}</button>`).join('')}</div>
 <label class="f" style="margin-top:12px">Objetivo<textarea id="g-obj" rows="2" placeholder="Qué debe lograr el grupo">${esc(w.obj)}</textarea></label>
 <div class="acts"><button class="btn pri lg" data-act="g_step" data-id="2">Siguiente: asistencia</button></div></div>`;
}
function step2(w){
 const L=membersOf(w.grp);L.forEach(a=>{if(!w.att[a.id])w.att[a.id]='P'});
 Object.keys(w.att).forEach(k=>{if(!L.some(a=>a.id===k))delete w.att[k]});
 const sc=L.filter(a=>!hasCons(a,w.area)).length;
 return `<div class="card c-l"><div class="ch"><h3>${esc(grpLabel(w.grp))} · ${L.length} deportistas</h3><span class="acts"><button class="btn sm lime" data-act="g_allP">Todos presentes</button></span></div>
 ${sc?`<div class="sim">${sc} deportista(s) sin autorización de la familia para ${esc(w.area)}: pueden participar en la actividad grupal, pero no se les puede escribir nota individual.</div>`:''}
 <div class="list">${L.map(a=>`<div class="li"><span class="who">${AX.av(a.id,a.name)}<span><b>${esc(a.name)}</b>${hasCons(a,w.area)?'':'<br><small class="mut">Sin autorización para notas individuales</small>'}</span></span><span class="seg">${Object.entries(ST).map(([k,l])=>`<button class="${w.att[a.id]===k?'on':''}" data-act="g_att" data-id="${a.id}|${k}" aria-label="${l}">${k}</button>`).join('')}</span></div>`).join('')||'<p class="empty">El grupo no tiene deportistas visibles.</p>'}</div>
 ${w.aud!=='dep'?`<label class="f" style="margin-top:10px">Acudientes que asistieron<input id="g-acu" type="number" min="0" max="${L.length}" value="${w.acuAtt||0}"></label>`:''}
 <p class="note">P presente · A ausente · E excusa. También se puede tomar con el QR de la sede: quien lo escanea durante la actividad queda presente.</p>
 <div class="acts"><button class="btn" data-act="g_step" data-id="1">Atrás</button><button class="btn pri lg" data-act="g_step" data-id="3">Siguiente: registro</button></div></div>`;
}
function sampleText(w){
 const P=membersOf(w.grp).filter(a=>w.att[a.id]==='P'),f=i=>P[i]?P[i].name.split(' ')[0]:'el grupo';
 const T={
  'Psicología':`Trabajamos qué pasa en el cuerpo bajo presión. Practicamos la respiración 4-4-6 y una rutina de 3 pasos antes del tiro libre. ${f(0)} y ${f(1)} participaron mucho y contaron cómo se sienten cuando van perdiendo. ${f(2)} estuvo callado y se le notó tenso, conviene seguimiento individual. Compromiso: practicar la respiración cada noche durante una semana.`,
  'Nutrición':`Revisamos cuánta agua tomar antes, durante y después del partido. Vimos qué comer entre dos partidos el mismo día. ${f(0)} contó que no desayuna antes de entrenar, conviene seguimiento individual. Compromiso: traer el sábado la lonchera armada para revisarla.`,
  'Fisioterapia':`Explicamos cómo aterrizar con las rodillas alineadas. Hicimos ejercicios de equilibrio en una pierna. ${f(0)} refiere molestia en el tobillo derecho, conviene valoración individual. Compromiso: hacer la rutina de 10 minutos antes de cada entrenamiento.`,
  'Preparación física':`Trabajamos fuerza de tren inferior con peso corporal. Revisamos la técnica de sentadilla y zancada. ${f(0)} y ${f(1)} mejoraron mucho la técnica. Compromiso: 3 series de 12 sentadillas en casa, tres veces por semana.`};
 return T[w.area];
}
function step3(w){
 const P=membersOf(w.grp).filter(a=>w.att[a.id]==='P');
 return `<div class="card c-b"><h3>${ic('mic')} Cuéntale al asistente cómo fue la actividad</h3><p class="mut">Habla o escribe con naturalidad. La IA separa temas, compromisos, la observación reservada y las notas para deportistas que menciones. Tú confirmas antes de guardar.</p>
 <textarea id="g-dict" rows="5" placeholder="Ej.: Trabajamos la respiración antes del tiro libre…">${esc(w.dict)}</textarea>
 <div class="acts"><button class="btn" data-act="g_mic">${ic('mic')} Dictar (simulado)</button><button class="btn pri" data-act="g_ai">${ic('bolt')} Organizar con IA</button></div></div>
 ${w.topics.length||w.tasks.length||w.priv?`<div class="card c-o"><h3>Lo que entendió la IA <small class="mut">puedes editarlo</small></h3>
 <label class="f">Temas tratados (uno por línea) · visible para entrenador y familias<textarea id="g-topics" rows="3">${esc(w.topics.join('\n'))}</textarea></label>
 <label class="f">Compromisos del grupo (uno por línea) · visible para todos<textarea id="g-tasks" rows="2">${esc(w.tasks.join('\n'))}</textarea></label>
 <label class="chk"><input type="checkbox" id="g-mis"${w.mis?' checked':''}> Enviar los compromisos como misión a los asistentes (+30 XP al cumplirla)</label>
 <label class="f">Observación general reservada <span class="sens">Sensible</span><textarea id="g-priv" rows="2">${esc(w.priv)}</textarea></label>
 <p style="margin:10px 0 4px"><b>Notas individuales</b> <span class="sens">Sensible</span> <small class="mut">quedan en la ficha de cada deportista</small></p>
 ${P.map(a=>{const ok=hasCons(a,w.area);return ok&&w.notes[a.id]!=null?`<label class="f">${esc(a.name)}<textarea data-gn="${a.id}" rows="2">${esc(w.notes[a.id])}</textarea></label>`:''}).join('')}
 <div style="display:flex;gap:6px;flex-wrap:wrap">${P.filter(a=>hasCons(a,w.area)&&w.notes[a.id]==null).map(a=>`<button class="chip" data-act="g_addnote" data-id="${a.id}">${ic('plus')} ${esc(a.name.split(' ')[0])}</button>`).join('')}</div></div>`:''}
 <div class="acts"><button class="btn" data-act="g_step" data-id="2">Atrás</button><button class="btn pri lg" data-act="g_step" data-id="4">Revisar y confirmar</button></div>`;
}
function step4(w){
 const P=membersOf(w.grp).filter(a=>w.att[a.id]==='P'),n=Object.keys(w.att).length,nn=Object.keys(w.notes).filter(k=>w.notes[k]).length;
 const box=(t,c,body)=>`<div class="card ${c}"><h3>${t}</h3>${body}</div>`;
 return `<div class="g2">
 ${box('Entrenador y coordinación','c-o',`<p><b>${esc(w.title||w.type)}</b> · ${esc(w.area)}</p><p>${P.length}/${n} presentes</p><ul>${w.topics.map(t=>`<li>${esc(t)}</li>`).join('')}</ul>${w.tasks.length?`<p><small class="mut">Compromiso:</small> ${esc(w.tasks[0])}</p>`:''}<div class="locked">${ic('lock')} Observación y notas individuales ocultas</div>`)}
 ${box('Familia (en su celular)','c-l',`<div class="msg ai" style="max-width:none">${esc(P[0]?P[0].name.split(' ')[0]:'Tu hijo')} asistió a “${esc(w.title||w.type)}” (${esc(w.area)}).${w.tasks.length?' Compromiso para casa: '+esc(w.tasks[0])+'.':''}</div><p class="note">A los ausentes les llega: “No asistió; pide el material al club”.</p>`)}
 ${box('Deportista','c-b',`<p>${AX.badge('+'+XP+' XP por asistir','lime')} ${w.mis&&w.tasks.length?AX.badge('Nueva misión','pri'):''}</p><p class="mut">Encuesta de 1 toque: ¿te sirvió la actividad?</p>`)}
 ${box(esc(w.area)+' (tú)','c-r',`<p>Todo el registro, incluida la observación reservada${nn?' y '+nn+' nota(s) individual(es) que irán a la ficha de cada deportista':''}.</p>${/seguimiento|valoraci[oó]n individual/i.test(Object.values(w.notes).join(' '))?'<p>'+AX.badge('Se creará una alerta de seguimiento','warn')+'</p>':''}`)}
 </div><div class="acts"><button class="btn" data-act="g_step" data-id="3">Atrás</button><button class="btn lime lg" data-act="g_save">${ic('check')} Guardar actividad</button></div>`;
}
function readInputs(){const w=AX.ui.g_w;if(!w)return;const v=id=>{const e=$('#'+id);return e?e.value:null};
 if(w.step===1){const a=v('g-area');if(a&&a!==w.area){w.area=a;w.type=TYPES[a][0]}else{const t=v('g-type');if(t)w.type=t}
  ['title','d','h','obj','aud'].forEach(k=>{const x=v('g-'+k);if(x!=null)w[k]=x});const du=v('g-dur');if(du)w.dur=Math.max(10,Math.min(240,+du||60))}
 if(w.step===2){const x=v('g-acu');if(x!=null)w.acuAtt=Math.max(0,+x||0)}
 if(w.step===3){const d=v('g-dict');if(d!=null)w.dict=d;const t=v('g-topics');if(t!=null)w.topics=t.split('\n').map(s=>s.trim()).filter(Boolean);const k=v('g-tasks');if(k!=null)w.tasks=k.split('\n').map(s=>s.trim()).filter(Boolean);const p=v('g-priv');if(p!=null)w.priv=p;const m=$('#g-mis');if(m)w.mis=m.checked;document.querySelectorAll('[data-gn]').forEach(e=>{w.notes[e.dataset.gn]=e.value})}
}
AX.V._gact=()=>{const a=$('#g-area');if(a)a.onchange=()=>{readInputs();AX.render()}};
AX.A.g_step=s=>{const w=AX.ui.g_w;if(!w)return;readInputs();s=+s;
 if(s>1&&!w.title.trim()){w.title=w.type}
 if(s>2&&!Object.values(w.att).some(x=>x==='P')){AX.toast('Marca al menos un asistente');w.step=2;AX.render();return}
 w.step=s;AX.render(true)};
AX.A.g_grp=k=>{readInputs();AX.ui.g_w.grp=k;AX.ui.g_w.att={};AX.render()};
AX.A.g_att=id=>{const [a,s]=id.split('|');readInputs();AX.ui.g_w.att[a]=s;AX.render()};
AX.A.g_allP=()=>{const w=AX.ui.g_w;Object.keys(w.att).forEach(k=>w.att[k]='P');AX.render()};
AX.A.g_addnote=aid=>{readInputs();AX.ui.g_w.notes[aid]='';AX.render()};
AX.A.g_mic=()=>{readInputs();const w=AX.ui.g_w;w.dict=sampleText(w);AX.render();AX.toast('Dictado transcrito')};
AX.A.g_ai=()=>{readInputs();const w=AX.ui.g_w,txt=(w.dict||'').trim();if(!txt){AX.toast('Primero dicta o escribe cómo fue la actividad');return}
 const P=membersOf(w.grp).filter(a=>w.att[a.id]==='P');
 const sent=txt.split(/(?<=[.!?])\s+/).map(s=>s.trim()).filter(Boolean);
 const topics=[],tasks=[],notes={},priv=[];
 sent.forEach(s=>{
  if(/^(compromiso|tarea)\s*:/i.test(s)||/\b(deben|tarea|compromiso)\b/i.test(s)){tasks.push(s.replace(/^(compromiso|tarea)\s*:\s*/i,'').replace(/\.$/,''));return}
  const who=P.filter(a=>new RegExp('(^|[^\\p{L}])'+a.name.split(' ')[0]+'(?![\\p{L}])','iu').test(s));
  if(who.length){const sens=/seguimiento|callad|tens|molestia|dolor|no desayuna|triste|ansie|valoraci/i.test(s);
   if(sens)who.forEach(a=>{if(hasCons(a,w.area))notes[a.id]=s});else priv.push(s);return}
  topics.push(s.replace(/\.$/,''));
 });
 w.topics=topics;w.tasks=tasks;w.priv=priv.join(' ');w.notes=Object.assign({},w.notes,notes);w.src='ia';AX.render();
 AX.toast('Listo: '+topics.length+' temas, '+tasks.length+' compromiso(s), '+Object.keys(notes).length+' nota(s) individual(es)');
};
AX.A.g_save=()=>{const w=AX.ui.g_w;if(!w)return;const u=AX.user()||{name:'—'};
 const notes={};Object.entries(w.notes).forEach(([k,v])=>{if(v&&v.trim())notes[k]=v.trim()});
 const g={id:AX.uid('GA'),area:w.area,type:w.type,title:w.title||w.type,d:w.d,h:w.h,dur:w.dur,aud:w.aud,grp:w.grp,aids:Object.keys(w.att),att:Object.assign({},w.att),obj:w.obj,topics:w.topics,tasks:w.tasks,priv:w.priv,notes,by:u.name,src:w.src,mis:w.mis&&w.tasks.length>0,acuAtt:w.aud!=='dep'?w.acuAtt:0,sat:null};
 const s=AX.S;s.gacts=s.gacts||[];s.gacts.unshift(g);
 Object.entries(g.att).forEach(([aid,st])=>{const a=AX.ath(aid);if(!a)return;
  if(st==='P'){AX.addXP(aid,XP,'Actividad grupal: '+g.title);AX.alertTo(a.pid,a.name.split(' ')[0]+' asistió a “'+g.title+'” ('+g.area+')'+(g.tasks[0]?'. Compromiso: '+g.tasks[0]:''))}
  else AX.alertTo(a.pid,a.name.split(' ')[0]+' no asistió a “'+g.title+'” ('+g.area+'). Pide el material al club.')});
 if(g.mis){const due=AX.addDays(AX.today(),7);const pres=Object.keys(g.att).filter(k=>g.att[k]==='P');
  const to=g.grp.startsWith('cat:')&&pres.length===Object.keys(g.att).length?g.grp:null;
  (to?[to]:pres).forEach(t=>s.missions.unshift({id:AX.uid('M'),t:g.tasks[0],desc:'Compromiso del taller “'+g.title+'” ('+g.area+')',xp:30,to:t,due,by:u.name,done:{}}))}
 Object.entries(notes).forEach(([aid,t])=>{if(/seguimiento|valoraci[oó]n individual/i.test(t)){s.wAlerts=s.wAlerts||[];s.wAlerts.push({id:AX.uid('WA'),aid,area:g.area,lvl:'Media',d:g.d,txt:'Seguimiento individual tras actividad grupal: '+t,coach:'Programar cita individual con '+g.area.toLowerCase()})}});
 AX.log('Registró actividad grupal "'+g.title+'" ('+g.area+', '+pres(g)+' asistentes)');
 AX.ui.g_w=null;AX.save();AX.go('gacts');AX.toast('Actividad guardada · +'+XP+' XP para '+pres(g)+' asistentes');
};

/* ---------- en la línea de tiempo de bienestar de la ficha ---------- */
AX.gactItems=(aid,role)=>{const r=role||AX.role();return (S().gacts||[]).filter(g=>g.att&&g.att[aid]).map(g=>{const st=g.att[aid],note=g.notes&&g.notes[aid];
 const body=`<div class="fm-fields"><div class="fm-row"><span>Asistencia</span><b>${AX.badge(ST[st],st==='P'?'ok':st==='E'?'warn':'bad')}</b></div><div class="fm-row"><span>Grupo</span><b>${esc(grpLabel(g.grp))} · ${pres(g)}/${Object.keys(g.att).length} presentes</b></div>${(g.topics||[]).length?`<div class="fm-row"><span>Temas</span><b>${esc(g.topics.join(' · '))}</b></div>`:''}${(g.tasks||[]).length?`<div class="fm-row"><span>Compromiso</span><b>${esc(g.tasks[0])}</b></div>`:''}</div>${note?(canPriv(g,r)?`<div class="fm-row"><span>${ic('lock')} Nota individual <span class="sens">Sensible</span></span><b>${esc(note)}</b></div>`:'<span class="locked">Nota individual reservada al profesional</span>'):''}`;
 return {id:g.id,d:g.d,t:g.h||'',area:g.area,title:g.title,by:g.by,sum:`<span>${esc(g.type)}</span><span>${AX.badge(ST[st],st==='P'?'ok':st==='E'?'warn':'bad')}</span>`,body}})};
AX.NAV.push({view:'gacts',label:'Actividades grupales',icon:'users',group:'Bienestar',roles:['super','dir','coord','coach','psy','nut','fis','pf']});
})();
