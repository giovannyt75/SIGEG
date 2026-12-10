/* ATHLOS · Ayuda que se descubre sola (sin capacitación)
   1. "¿Qué quieres hacer?": el usuario escribe con sus palabras y la app lo lleva a la pantalla y abre la acción.
   2. Recorrido de bienvenida: la primera vez que alguien entra, 5 globos le muestran dónde está cada cosa.
   3. Primeros pasos: una lista corta por rol para aprender haciendo; se marca sola al hacer cada cosa. */
(function(){
const AX=window.AX,esc=AX.esc,ic=n=>AX.ic(n);
const norm=t=>String(t).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'');
const role=()=>AX.role(),me=()=>AX.user()||{};
const H=()=>{const S=AX.S;return S.help||(S.help={tour:{},hide:{},visits:{}})};
const allowed=v=>!v||AX.NAV.some(n=>n.view===v&&(n.roles||[]).includes(role()));

/* ---------- catálogo de tareas: lo que la gente quiere hacer, con las palabras que usaría ---------- */
const T=[
 {t:'Inscribir un deportista',d:'Deportistas → Inscribir',v:'athletes',a:'newAthlete',i:'users',k:'nuevo alumno nino nina jugador matricular matricula inscripcion registrar agregar crear deportista'},
 {t:'Buscar un deportista y ver su ficha',d:'Deportistas → toca el nombre',v:'athletes',i:'user',k:'ficha perfil historial buscar alumno jugador datos'},
 {t:'Registrar la sesión de entrenamiento',d:'Registrar sesión: plan, asistencia y calificación',v:'session',i:'clipboard',k:'entrenamiento clase practica sesion calificar planear'},
 {t:'Tomar asistencia',d:'Asistencia: QR de la sede o lista',v:'attendance',i:'qr',k:'lista presentes faltas llegada asistencia qr'},
 {t:'Subir de nivel a un deportista',d:'Niveles y promoción',v:'levels',i:'stairs',k:'promocion promover subir nivel ascenso pasar'},
 {t:'Hacer una prueba física',d:'Pruebas físicas → Tomar prueba',v:'tests',i:'stopwatch',k:'test prueba medir salto velocidad resistencia fisica'},
 {t:'Enviar una misión o tarea',d:'Misiones y logros → Nueva misión',v:'missions',a:'newMission',i:'target',k:'mision tarea reto deber casa enviar'},
 {t:'Agendar un partido, entrenamiento o reunión',d:'Calendario → Nuevo evento',v:'calendar',a:'newEvent',i:'calendar',k:'evento partido reunion horario agenda calendario cancha programar'},
 {t:'Llenar un formato de bienestar con IA',d:'Bienestar → elige el formato y conversa',v:'wellness',i:'heart',k:'psicologia nutricion fisioterapia consulta valoracion historia formato bienestar asistente ia dictar'},
 {t:'Registrar una actividad grupal',d:'Actividades grupales → Nueva',v:'gacts',a:'g_new',i:'users',k:'taller charla grupo grupal actividad'},
 {t:'Crear un torneo',d:'Torneos → Nuevo torneo',v:'tournaments',a:'t_new',i:'trophy',k:'torneo copa liga campeonato competencia crear'},
 {t:'Cobrar la mensualidad del mes',d:'Facturación → Generar facturas',v:'billing',i:'money',k:'cobrar mensualidad factura facturar cobro recaudo cuota'},
 {t:'Registrar un pago',d:'Facturación → Pagar en la factura',v:'billing',i:'money',k:'pago abono pagar recibo consignacion transferencia'},
 {t:'Dar una beca o un descuento',d:'Descuentos y becas',v:'benefits',i:'star',k:'beca descuento hermanos rebaja cortesia'},
 {t:'Configurar los grupos de entrenamiento',d:'Configuración del club → paso 3',v:'club',step:2,i:'gear',k:'grupos categorias edades dividir iniciales competitivos rama femenil varonil configurar'},
 {t:'Configurar sedes y canchas',d:'Configuración del club → paso 2',v:'club',step:1,i:'gear',k:'sede canchas cancha lugar instalaciones'},
 {t:'Cobrar por anualidad o mensualidad',d:'Configuración del club → paso 4',v:'club',step:3,i:'gear',k:'anualidad anual mensual forma de pago cobro plan descuento anual'},
 {t:'Cambiar el logo y los colores',d:'Marca del club',v:'brand',i:'sparkle',k:'logo colores marca imagen escudo personalizar'},
 {t:'Decidir quién ve cada formato',d:'Roles y permisos',v:'perms',i:'shield',k:'permisos roles acceso quien ve privacidad datos sensibles'},
 {t:'Enviar un comunicado a las familias',d:'Mensajes y PQRS → Nuevo comunicado',v:'comms',a:'newPost',i:'chat',k:'mensaje aviso whatsapp comunicado familias padres'},
 {t:'Vender en la tienda',d:'Tienda e inventario → Venta',v:'store',a:'sell',i:'cart',k:'vender venta uniforme tienda inventario'},
 {t:'Ver cuánto debo y pagar',d:'Pagos',v:'account',i:'money',k:'pagar deuda saldo cuanto debo mensualidad factura'},
 {t:'Ver cómo va mi hijo',d:'Inicio',v:'home',roles:['parent'],i:'heart',k:'hijo hija progreso como va asistencia nivel'},
 {t:'Ver mi camino y mi nivel',d:'Mi camino',v:'path',i:'map',k:'camino nivel xp progreso mapa'},
 {t:'Ver mis misiones',d:'Misiones',v:'mymissions',i:'target',k:'misiones tareas retos'},
 {t:'Contar cómo me siento hoy',d:'Mi wellness',v:'wellcheck',i:'heart',k:'wellness como me siento cansancio dolor sueno'},
 {t:'Ver quién consultó datos sensibles',d:'Auditoría',v:'audit',i:'eye',k:'auditoria quien vio acceso registro'},
 {t:'Ver el recorrido de bienvenida otra vez',d:'Te muestro dónde está cada cosa',run:()=>tour(true),i:'sparkle',k:'recorrido ayuda tutorial como funciona guia empezar'}
];
const tasks=()=>T.filter(x=>(!x.roles||x.roles.includes(role())||role()==='super')&&allowed(x.v));
function run(x){if(x.run){x.run();return}if(x.step!=null&&AX.clubStep)AX.clubStep(x.step);AX.A.go(x.v);if(x.a&&AX.A[x.a])setTimeout(()=>{try{AX.A[x.a]()}catch(e){}},60)}
function search(q){const L=tasks(),w=norm(q).split(/\s+/).filter(s=>s.length>1);if(!w.length)return L.slice(0,7);
 return L.map(x=>{const hay=norm(x.t+' '+x.k+' '+x.d).split(/\s+/);let s=0;w.forEach(t=>{if(hay.some(h=>h===t))s+=3;else if(hay.some(h=>h.startsWith(t)||t.startsWith(h)&&h.length>3))s+=2;else if(hay.some(h=>h.includes(t)))s+=1});return{x,s}}).filter(r=>r.s>0).sort((a,b)=>b.s-a.s).slice(0,7).map(r=>r.x)}

/* ---------- estilos ---------- */
{const el=document.createElement('style');el.textContent=`
.hp-btn{display:flex;align-items:center;gap:8px;min-width:250px;justify-content:flex-start;color:var(--mut);background:var(--s1);border:1px solid var(--line)}
.hp-btn:hover{border-color:var(--o);color:var(--ink)}.hp-btn kbd{margin-left:auto;font:600 11px var(--fm);border:1px solid var(--line);border-radius:6px;padding:1px 6px;color:var(--mut)}
@media(max-width:900px){.hp-btn{min-width:0}.hp-btn span,.hp-btn kbd{display:none}}
.hp-pal{position:fixed;inset:0;z-index:250;background:rgba(0,0,0,.6);display:grid;justify-items:center;align-items:start;padding:10vh 16px 16px;backdrop-filter:blur(3px)}
.hp-box{width:min(640px,100%);background:var(--s1);border:1px solid var(--line);border-radius:20px;box-shadow:0 30px 80px rgba(0,0,0,.6);overflow:hidden}
.hp-in{display:flex;gap:10px;align-items:center;padding:14px 16px;border-bottom:1px solid var(--line)}
.hp-in input{flex:1;background:none;border:0;outline:none;color:var(--ink);font:500 18px Inter,sans-serif}
.hp-res{display:grid;padding:8px;max-height:56vh;overflow:auto}
.hp-res button{display:flex;gap:12px;align-items:center;text-align:left;padding:11px 12px;border-radius:12px;border:0;background:none;color:var(--ink);cursor:pointer;font:inherit}
.hp-res button.on,.hp-res button:hover{background:var(--s2)}.hp-res button .i{width:34px;height:34px;border-radius:10px;display:grid;place-items:center;background:color-mix(in srgb,var(--o) 16%,transparent);color:var(--o);flex:none}
.hp-res b{display:block;font-weight:600}.hp-res small{color:var(--mut)}.hp-res .go{margin-left:auto;color:var(--mut)}
.hp-foot{padding:10px 16px;border-top:1px solid var(--line);font-size:12px;color:var(--mut)}
.hp-none{padding:18px;color:var(--mut);font-size:14px}
.hp-tour{position:fixed;inset:0;z-index:300}
.hp-hole{position:fixed;border-radius:14px;box-shadow:0 0 0 9999px rgba(0,0,0,.68);border:2px solid var(--o);transition:all .25s;pointer-events:none}
.hp-tip{position:fixed;width:min(320px,calc(100vw - 32px));background:var(--s1);border:1px solid var(--o);border-radius:16px;padding:16px;display:grid;gap:8px;box-shadow:0 20px 50px rgba(0,0,0,.5);transition:all .25s}
.hp-tip{align-content:start;height:auto}.hp-tip h4{margin:0;font-family:var(--fd);font-weight:400;font-size:24px;line-height:1}.hp-tip p{margin:0}.hp-tip p{color:var(--mut);font-size:14px;line-height:1.4}
.hp-tip .row{display:flex;gap:8px;align-items:center;margin-top:4px}.hp-tip .row .n{margin-right:auto;font-size:12px;color:var(--mut)}
.hp-start{border:1px solid color-mix(in srgb,var(--o) 50%,var(--line));border-radius:20px;padding:16px 18px;margin-bottom:16px;background:linear-gradient(135deg,color-mix(in srgb,var(--o) 10%,transparent),transparent 60%),var(--s1);display:grid;gap:12px}
.hp-start .ch{display:flex;justify-content:space-between;align-items:center;gap:10px}
.hp-start h3{font-size:17px}.hp-bar{height:6px;border-radius:9px;background:var(--s3);overflow:hidden}.hp-bar i{display:block;height:100%;background:var(--grad);border-radius:9px}
.hp-steps{display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:8px}
.hp-steps button{display:flex;gap:10px;align-items:center;text-align:left;padding:10px 12px;border-radius:14px;border:1px solid var(--line);background:var(--s2);color:var(--ink);cursor:pointer;font:600 13.5px Inter,sans-serif}
.hp-steps button:hover{border-color:var(--o)}.hp-steps button.ok{opacity:.6;text-decoration:line-through;text-decoration-color:var(--mut)}
.hp-steps .c{width:24px;height:24px;border-radius:50%;border:2px solid var(--line);display:grid;place-items:center;flex:none}.hp-steps .ok .c{background:var(--o);border-color:var(--o);color:var(--on)}
.hp-steps .c svg{width:14px;height:14px}
@media(max-width:760px){.hp-start small{display:none}.hp-start{padding:14px}.hp-steps button.ok{display:none}}
`;document.head.appendChild(el)}

/* ---------- 1. ¿Qué quieres hacer? ---------- */
let sel=0;
function openPal(q){closePal();const d=document.createElement('div');d.className='hp-pal';d.id='hppal';
 d.innerHTML=`<div class="hp-box" role="dialog" aria-label="¿Qué quieres hacer?"><div class="hp-in">${ic('sparkle')}<input id="hpq" placeholder="Escribe lo que quieres hacer… ej.: inscribir, cobrar, beca" autocomplete="off" value="${esc(q||'')}"></div><div class="hp-res" id="hpres"></div><div class="hp-foot">Escribe con tus palabras. Enter abre la primera opción · Esc cierra</div></div>`;
 document.body.appendChild(d);d.addEventListener('click',e=>{if(e.target===d)closePal()});
 const i=d.querySelector('#hpq');i.oninput=()=>{sel=0;paint(i.value)};i.onkeydown=e=>{const n=d.querySelectorAll('.hp-res button').length;if(e.key==='ArrowDown'){sel=Math.min(n-1,sel+1);paint(i.value);e.preventDefault()}else if(e.key==='ArrowUp'){sel=Math.max(0,sel-1);paint(i.value);e.preventDefault()}else if(e.key==='Enter'){const b=d.querySelectorAll('.hp-res button')[sel];if(b)b.click()}else if(e.key==='Escape')closePal()};
 sel=0;paint(q||'');setTimeout(()=>i.focus(),20)}
function paint(q){const box=document.getElementById('hpres');if(!box)return;const L=search(q);
 box.innerHTML=(q.trim()?'':'<div class="hp-foot" style="border:0;padding:4px 10px 6px">Lo más usado</div>')+(L.length?L.map((x,i)=>`<button class="${i===sel?'on':''}" data-i="${i}"><span class="i">${ic(x.i||'chevron')}</span><span><b>${esc(x.t)}</b><small>${esc(x.d)}</small></span><span class="go">${ic('chevron')}</span></button>`).join(''):`<div class="hp-none">No encontré "${esc(q)}". Prueba con otra palabra, por ejemplo <b>pago</b>, <b>grupo</b> o <b>sesión</b>.</div>`);
 box.querySelectorAll('button').forEach(b=>b.onclick=()=>{const x=L[+b.dataset.i];closePal();run(x)})}
function closePal(){const d=document.getElementById('hppal');if(d)d.remove()}
AX.helpBtn=()=>`<button class="btn sm hp-btn" data-act="hp_open" aria-label="¿Qué quieres hacer?">${ic('sparkle')}<span>¿Qué quieres hacer?</span><kbd>/</kbd></button>`;
document.addEventListener('keydown',e=>{if(!AX.user||!AX.user())return;const t=e.target,typing=t&&(t.tagName==='INPUT'||t.tagName==='TEXTAREA'||t.tagName==='SELECT'||t.isContentEditable);
 if((e.key==='/'&&!typing)||((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k')){e.preventDefault();openPal('')}});

/* ---------- 2. Recorrido de bienvenida ---------- */
const vis=s=>{const el=[...document.querySelectorAll(s)].find(x=>{const r=x.getBoundingClientRect();return r.width>0&&r.height>0});return el||null};
function steps(){const mob=innerWidth<=760;return[
 {s:'.hp-btn',t:'¿Buscas algo?',d:'Escribe aquí lo que quieres hacer, con tus palabras: "inscribir", "cobrar", "beca"… y te llevo directo. También funciona con la tecla /.'},
 {s:mob?'.bnav':'.nav',t:'Tu menú',d:mob?'Tus secciones están abajo. "Más" muestra el resto. Solo ves lo que tu rol puede usar.':'Aquí están tus secciones. Solo ves lo que tu rol puede usar.'},
 {s:'.hp-start',t:'Tus primeros pasos',d:'Una lista corta para aprender haciendo. Toca un paso y te llevo; se marca sola cuando lo haces.'},
 {s:'#main .ph .btn.pri, #main .btn.pri',t:'El botón de color',d:'En cada pantalla, el botón de color es lo principal que puedes hacer ahí.'},
 {s:'.bell',t:'Tus avisos',d:'Aquí llegan pagos, alertas y misiones. El número dice cuántos no has visto.'}
].filter(x=>vis(x.s))}
function tour(force){const S=AX.S,u=me().email;if(!force&&H().tour[u])return;const L=steps();if(!L.length)return;let i=0;
 document.querySelectorAll('.hp-tour').forEach(x=>x.remove());const ov=document.createElement('div');ov.className='hp-tour';document.body.appendChild(ov);
 const end=()=>{ov.remove();H().tour[u]=1;AX.save();document.removeEventListener('keydown',kd)};
 const kd=e=>{if(e.key==='Escape')end();if(e.key==='ArrowRight'||e.key==='Enter'){e.preventDefault();next()}};document.addEventListener('keydown',kd);
 const next=()=>{i++;if(i>=L.length){end();AX.toast('Listo. Si te pierdes, escribe en "¿Qué quieres hacer?"')}else show()};
 function show(){const st=L[i],el=vis(st.s);if(!el){next();return}el.scrollIntoView({block:'nearest'});const r=el.getBoundingClientRect(),W=innerWidth,Hh=innerHeight,pad=6;
  const tw=Math.min(320,W-32),below=r.bottom+180<Hh,left=Math.max(16,Math.min(W-tw-16,r.left+r.width/2-tw/2)),top=below?Math.min(Hh-200,r.bottom+14):Math.max(16,r.top-14-170);
  ov.innerHTML=`<div class="hp-hole" style="left:${r.left-pad}px;top:${r.top-pad}px;width:${r.width+pad*2}px;height:${Math.min(r.height,Hh)+pad*2}px"></div>
  <div class="hp-tip" style="left:${left}px;top:${top}px"><h4>${esc(st.t)}</h4><p>${esc(st.d)}</p><div class="row"><span class="n">${i+1} de ${L.length}</span><button class="btn sm" data-x="skip">Saltar</button><button class="btn sm pri" data-x="next">${i===L.length-1?'Entendido':'Siguiente'}</button></div></div>`;
  ov.querySelector('[data-x=skip]').onclick=end;ov.querySelector('[data-x=next]').onclick=next}
 show()}
AX.helpTour=tour;

/* ---------- 3. Primeros pasos por rol ---------- */
const did=re=>AX.S.audit.some(x=>x.u===me().name&&re.test(x.a));
const seen=v=>!!H().visits[me().email+':'+v];
const START={
 dir:[['Completa la configuración del club',()=>AX.S.club&&AX.S.club.setupDone,{v:'club'}],['Sube el logo del club',()=>!!(AX.S.brand&&AX.S.brand.logo),{v:'brand'}],['Inscribe a un deportista',()=>did(/^Inscribió/),{v:'athletes',a:'newAthlete'}],['Revisa la facturación del mes',()=>seen('billing'),{v:'billing'}],['Decide quién ve cada formato',()=>seen('perms'),{v:'perms'}]],
 coach:[['Registra una sesión de entrenamiento',()=>did(/^Registró sesión/),{v:'session'}],['Envía una misión a tu grupo',()=>did(/^Creó misión/),{v:'missions',a:'newMission'}],['Haz una prueba física',()=>seen('tests'),{v:'tests'}],['Revisa la ficha de un deportista',()=>seen('ficha'),{v:'athletes'}]],
 prof:[['Llena un formato conversando con la IA',()=>did(/^Registró «/),{v:'wellness'}],['Registra una actividad grupal',()=>did(/^Registró actividad grupal/),{v:'gacts',a:'g_new'}],['Mira la línea de tiempo de un deportista',()=>seen('ficha'),{v:'athletes'}]],
 parent:[['Revisa tus pagos',()=>seen('account'),{v:'account'}],['Mira el calendario',()=>seen('calendar'),{v:'calendar'}],['Revisa la privacidad de tu hijo',()=>seen('privacy'),{v:'privacy'}]],
 athlete:[['Mira tu camino',()=>seen('path'),{v:'path'}],['Revisa tus misiones',()=>seen('mymissions'),{v:'mymissions'}],['Cuenta cómo te sientes hoy',()=>did(/^Wellness diario/)||seen('wellcheck'),{v:'wellcheck'}]]
};
START.super=START.dir;START.coord=START.coach;['psy','nut','fis','pf'].forEach(r=>START[r]=START.prof);
let cur=[];
function startCard(){const r=role(),L=(START[r]||[]).filter(x=>allowed(x[2].v));if(!L.length||H().hide[me().email])return '';
 const ok=L.map(x=>{try{return !!x[1]()}catch(e){return false}}),n=ok.filter(Boolean).length;if(n===L.length)return '';cur=L;
 return `<section class="hp-start"><div class="ch"><div><h3>Primeros pasos · ${n} de ${L.length}</h3><small class="mut">Aprende haciendo: toca un paso y te llevo. Si te pierdes, usa "¿Qué quieres hacer?".</small></div><button class="btn sm" data-act="hp_hide">Ocultar</button></div>
 <div class="hp-bar"><i style="width:${Math.round(n/L.length*100)}%"></i></div>
 <div class="hp-steps">${L.map((x,i)=>`<button class="${ok[i]?'ok':''}" data-act="hp_do" data-id="${i}"><span class="c">${ok[i]?ic('check'):''}</span>${esc(x[0])}</button>`).join('')}</div></section>`}
const home=AX.V.home;AX.V.home=()=>startCard()+home();

/* ---------- registrar visitas y lanzar el recorrido la primera vez ---------- */
const go=AX.A.go,ficha=AX.A.ficha;
AX.A.go=(id,el)=>{if(AX.user())H().visits[me().email+':'+id]=1;return go(id,el)};
if(ficha)AX.A.ficha=(id,el)=>{if(AX.user())H().visits[me().email+':ficha']=1;return ficha(id,el)};
Object.assign(AX.A,{
 hp_open:()=>openPal(''),
 hp_hide:()=>{H().hide[me().email]=1;AX.save();AX.render();AX.toast('Oculto. Lo encuentras escribiendo "recorrido" en ¿Qué quieres hacer?')},
 hp_do:i=>{const x=cur[+i];if(x)run(x[2])}
});
/* El recorrido arranca solo la primera vez de cada usuario (no en pruebas automatizadas) */
const mo=new MutationObserver(()=>{if(!AX.user||!AX.user()||navigator.webdriver)return;const u=me().email;if(H().tour[u]||document.querySelector('.hp-tour'))return;if(document.querySelector('header.top')){clearTimeout(mo.t);mo.t=setTimeout(()=>tour(false),700)}});
mo.observe(document.body,{childList:true,subtree:true});
})();
