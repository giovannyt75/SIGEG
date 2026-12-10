/* ATHLOS v2 · módulo Bienestar, Formatos, Asistente IA y Permisos */
(function(){
const AX=window.AX;if(!AX)return;
AX.V=AX.V||{};AX.A=AX.A||{};AX.NAV=AX.NAV||[];AX.seedHooks=AX.seedHooks||[];AX.ui=AX.ui||{};
const esc=s=>AX.esc(s);
const $=s=>document.querySelector(s);
const NC=c=>c.normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase().replace(/[-_/]/,' ').charAt(0)||' ';
const N=s=>[...String(s??'')].map(NC).join('');
const reEsc=s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
const num=s=>parseFloat(String(s).replace(',','.'));
const r1=x=>Math.round(x*10)/10,r2=x=>Math.round(x*100)/100;
const fmtN=x=>typeof x==='number'?x.toLocaleString('es-CO',{maximumFractionDigits:2}):x;
const today=()=>AX.today();
const ic=n=>AX.ic?AX.ic(n):'';

/* ---------------- Áreas, roles, formatos ---------------- */
const AREAS=['Psicología','Nutrición','Fisioterapia','Preparación física'];
const AREA_KEY={'Psicología':'psy','Nutrición':'nut','Fisioterapia':'fis','Preparación física':'pf'};
const AREA_COLOR={'Psicología':'c-b','Nutrición':'c-l','Fisioterapia':'c-r','Preparación física':'c-o'};
const ROLE_LABEL={super:'Superadmin',dir:'Directivo',coord:'Coordinador',coach:'Entrenador',psy:'Psicóloga',nut:'Nutricionista',fis:'Fisioterapeuta',pf:'Prep. físico',adm:'Tesorería',parent:'Acudiente',athlete:'Deportista',org:'Org. torneos',ref:'Árbitro',scorer:'Planillero',partner:'Partner'};
const LV={fill:'Llenar',view:'Ver completo',rc:'Resumen',none:'Sin acceso'};
const LVS={fill:'Llenar',view:'Ver',rc:'Resumen',none:'—'};
const PROFS=[['psicologia@halcones.demo','Paula Rincón','psy'],['nutricion@halcones.demo','Camila Torres','nut'],['fisio@halcones.demo','Óscar Ramírez','fis'],['prepfisica@halcones.demo','Andrés Gil','pf'],['coach@halcones.demo','Carlos Mejía','coach'],['coordinacion@halcones.demo','Coordinación deportiva','coord']];

const fl=(k,l,t,o)=>Object.assign({k,l,t},o||{});
function baseFormats(){return [
 {id:'P1',name:'Valoración psicológica inicial',area:'Psicología',ver:1,desc:'Primera evaluación del deportista: motivo, contexto, recursos y riesgos.',fields:[
  fl('motivo','Motivo de consulta','textarea',{s:1,kw:['motivo']}),
  fl('antecedentes','Antecedentes personales y familiares','textarea',{s:1,opt:1,kw:['antecedentes']}),
  fl('contexto','Contexto escolar y familiar','textarea',{s:1,opt:1,kw:['contexto']}),
  fl('motivacion','Motivación deportiva','scale',{min:1,max:5,kw:['motivacion']}),
  fl('autoconfianza','Autoconfianza','scale',{min:1,max:5,kw:['autoconfianza']}),
  fl('error','Manejo del error','select',{o:['Adaptativo','Evitativo','Reactivo'],kw:['error']}),
  fl('riesgo','Factores de riesgo (autolesión, consumo, violencia)','select',{o:['No','Sí'],s:1,kw:['riesgo']}),
  fl('impresion','Impresión profesional','textarea',{s:1,kw:['impresion']}),
  fl('estado','Estado','select',{o:['Apto','Apto con seguimiento','En intervención'],rc:1,kw:['estado']}),
  fl('recos','Recomendaciones para el entrenador','textarea',{rc:1,kw:['recomendacion','pautas']})]},
 {id:'P2',name:'Seguimiento de sesión psicológica',area:'Psicología',ver:1,desc:'Registro breve de cada sesión.',fields:[
  fl('fecha','Fecha','date',{auto:1}),
  fl('nsesion','Número de sesión','number',{min:1,max:60,kw:['sesion numero','numero de sesion','sesion']}),
  fl('temas','Temas trabajados','textarea',{s:1,kw:['temas']}),
  fl('tecnica','Técnica','select',{o:['Respiración','Visualización','Diálogo interno','Establecimiento de metas'],kw:['tecnica']}),
  fl('avance','Avance','scale',{min:1,max:5,kw:['avance']}),
  fl('tareas','Tareas','text',{opt:1,kw:['tareas','tarea']}),
  fl('proxima','Próxima cita','date',{kw:['proxima','cita']}),
  fl('asistio','Asistió','select',{o:['Sí','No'],rc:1,kw:['asistio']}),
  fl('pautas','Pautas para el entrenador','textarea',{rc:1,kw:['pautas']})]},
 {id:'P3',name:'Ansiedad competitiva (CSAI-2 abreviada)',area:'Psicología',ver:1,desc:'9 ítems de 1 (nada) a 4 (mucho) antes de competir. El entrenador solo ve el semáforo.',fields:[
  fl('cog1','Me preocupa no rendir bien','scale',{min:1,max:4,kw:['preocupa']}),
  fl('cog2','Dudo de mí antes de competir','scale',{min:1,max:4,kw:['dudo']}),
  fl('cog3','Me cuesta concentrarme','scale',{min:1,max:4,kw:['concentr']}),
  fl('som1','Siento tensión en el cuerpo','scale',{min:1,max:4,kw:['tension']}),
  fl('som2','Siento el estómago revuelto','scale',{min:1,max:4,kw:['estomago']}),
  fl('som3','El corazón se me acelera','scale',{min:1,max:4,kw:['corazon']}),
  fl('conf1','Confío en que rendiré bien','scale',{min:1,max:4,kw:['confio']}),
  fl('conf2','Me siento seguro bajo presión','scale',{min:1,max:4,kw:['seguro']}),
  fl('conf3','Sé que puedo cumplir mis metas','scale',{min:1,max:4,kw:['metas']}),
  fl('animo','Ánimo pre-competencia','scale',{min:1,max:5,kw:['animo']}),
  fl('cogT','Ansiedad cognitiva (3-12)','calc',{calc:'cogT',s:1}),
  fl('somT','Ansiedad somática (3-12)','calc',{calc:'somT',s:1}),
  fl('confT','Autoconfianza (3-12)','calc',{calc:'confT',s:1}),
  fl('sem','Semáforo','calc',{calc:'csem',rc:1})]},
 {id:'N1',name:'Valoración nutricional y antropométrica',area:'Nutrición',ver:1,desc:'IMC y z-IMC/edad se calculan solos (aproximación demo de tablas OMS 5-19 años).',fields:[
  fl('peso','Peso','number',{unit:'kg',min:15,max:150,s:1,kw:['peso']}),
  fl('talla','Talla','number',{unit:'cm',min:90,max:220,kw:['talla','estatura']}),
  fl('imc','IMC','calc',{unit:'kg/m²',calc:'imc',s:1}),
  fl('zimc','IMC/edad (z)','calc',{calc:'zimc',s:1}),
  fl('clasif','Clasificación','calc',{calc:'clasif',s:1}),
  fl('ptri','Pliegue tricipital','number',{unit:'mm',min:2,max:60,s:1,kw:['tricipital','triceps']}),
  fl('psub','Pliegue subescapular','number',{unit:'mm',min:2,max:60,s:1,kw:['subescapular']}),
  fl('cintura','Perímetro de cintura','number',{unit:'cm',min:35,max:150,s:1,kw:['cintura']}),
  fl('madur','Estadio de maduración','select',{o:['Pre-PHV','Peri-PHV','Post-PHV'],s:1,kw:['maduracion','phv']}),
  fl('menarquia','Menarquia','date',{s:1,opt:1,kw:['menarquia']}),
  fl('alergias','Patologías y alergias','textarea',{rc:1,kw:['alergias','alergia','patologias']}),
  fl('tca','Cribado de conductas alimentarias de riesgo','select',{o:['Sin riesgo','Riesgo bajo','Riesgo: remitir'],s:1,kw:['cribado','conducta']}),
  fl('estado','Estado nutricional general','select',{o:['Adecuado','En seguimiento','Requiere intervención'],rc:1,kw:['estado']})]},
 {id:'N2',name:'Recordatorio de 24 horas',area:'Nutrición',ver:1,desc:'Lo que comió el deportista el día anterior.',fields:[
  fl('fecha','Fecha','date',{auto:1}),
  fl('alimentos','Alimentos y cantidades','textarea',{kw:['alimentos','comio']}),
  fl('kcal','Energía','number',{unit:'kcal',min:500,max:6000,kw:['calorias','kcal']}),
  fl('cho','Carbohidratos','number',{unit:'g',min:0,max:900,kw:['carbohidratos','cho']}),
  fl('pro','Proteína','number',{unit:'g',min:0,max:400,kw:['proteina']}),
  fl('gra','Grasa','number',{unit:'g',min:0,max:300,kw:['grasa']}),
  fl('agua','Agua','number',{unit:'ml',min:0,max:6000,kw:['agua']}),
  fl('pre','Comió pre-entreno','select',{o:['Sí','No'],kw:['pre entreno','preentreno']}),
  fl('cumple','Carbohidratos pre-entreno','calc',{calc:'cumple',rc:1})]},
 {id:'N3',name:'Plan de hidratación',area:'Nutrición',ver:1,desc:'Pérdida de peso y tasa de sudoración en una sesión.',fields:[
  fl('pre','Peso antes','number',{unit:'kg',min:15,max:150,s:1,kw:['peso antes','antes']}),
  fl('post','Peso después','number',{unit:'kg',min:15,max:150,s:1,kw:['peso despues','despues']}),
  fl('dur','Duración','number',{unit:'min',min:10,max:300,kw:['duracion','duro']}),
  fl('liq','Líquido ingerido','number',{unit:'ml',min:0,max:5000,kw:['tomo','liquido','bebio']}),
  fl('orina','Color de orina (1-8)','scale',{min:1,max:8,kw:['orina']}),
  fl('perdida','Pérdida de peso','calc',{unit:'%',calc:'perdida',s:1}),
  fl('sudor','Tasa de sudoración','calc',{unit:'L/h',calc:'sudor'}),
  fl('ml15','Tomar cada 15 min','calc',{unit:'ml',calc:'ml15',rc:1}),
  fl('electro','Bebida con electrolitos','calc',{calc:'electro',rc:1})]},
 {id:'N4',name:'Seguimiento nutricional',area:'Nutrición',ver:1,desc:'Control de peso, adherencia y ajustes del plan.',fields:[
  fl('fecha','Fecha','date',{auto:1}),
  fl('peso','Peso','number',{unit:'kg',min:15,max:150,s:1,kw:['peso']}),
  fl('var','Variación vs línea base','calc',{unit:'%',calc:'varpeso',s:1}),
  fl('intencional','¿El cambio de peso era buscado?','select',{o:['Sí','No'],s:1,kw:['intencional','buscada','buscado']}),
  fl('adherencia','Adherencia al plan','scale',{min:1,max:5,rc:1,kw:['adherencia']}),
  fl('gi','Síntomas gastrointestinales','select',{o:['Ninguno','Distensión','Náusea','Diarrea','Estreñimiento'],kw:['sintomas','gastro']}),
  fl('ajustes','Ajustes al plan','textarea',{rc:1,kw:['ajustes','ajuste']}),
  fl('proxima','Próxima cita','date',{kw:['proxima','cita']}),
  fl('cribado','Cribado de conducta alimentaria','select',{o:['No','Sí, en consulta'],s:1,kw:['cribado']})]},
 {id:'F1',name:'Valoración fisioterapéutica',area:'Fisioterapia',ver:1,desc:'Movilidad, control motor y aptitud para entrenar.',fields:[
  fl('antecedentes','Antecedentes de lesión','textarea',{opt:1,kw:['antecedentes']}),
  fl('romt','Rango de movimiento tobillo','number',{unit:'°',min:0,max:80,kw:['tobillo']}),
  fl('romc','Rango de movimiento cadera','number',{unit:'°',min:0,max:140,kw:['cadera']}),
  fl('fms','Test FMS (0-21)','scale',{min:0,max:21,kw:['fms']}),
  fl('ybal','Y-Balance asimetría','number',{unit:'%',min:0,max:50,kw:['asimetria','y balance']}),
  fl('cmj','Salto CMJ','number',{unit:'cm',min:5,max:80,kw:['cmj','salto']}),
  fl('dolor','Dolor EVA (0-10)','scale',{min:0,max:10,kw:['dolor','eva']}),
  fl('hallazgos','Hallazgos','textarea',{s:1,kw:['hallazgos']}),
  fl('aptitud','Aptitud','select',{o:['Apto','Restringido','No apto'],rc:1,kw:['aptitud']}),
  fl('restr','Restricciones','text',{rc:1,opt:1,kw:['restricciones','restriccion']})]},
 {id:'F2',name:'Reporte de lesión',area:'Fisioterapia',ver:1,desc:'Registro de lesión y fase de vuelta al juego (RTP).',fields:[
  fl('fecha','Fecha','date',{auto:1}),
  fl('mec','Mecanismo','select',{o:['Contacto','No contacto','Sobreuso'],kw:['mecanismo']}),
  fl('region','Región','select',{o:['Tobillo','Rodilla','Muslo','Cadera','Espalda','Hombro','Mano/dedos','Cabeza'],kw:['region','zona']}),
  fl('grav','Gravedad','select',{o:['Leve (<7 días)','Moderada (8-28 días)','Grave (>28 días)'],kw:['gravedad']}),
  fl('dolor','Dolor (0-10)','scale',{min:0,max:10,kw:['dolor']}),
  fl('dx','Diagnóstico','text',{s:1,kw:['diagnostico']}),
  fl('remision','Remisión médica','select',{o:['No','Sí'],kw:['remision','remite']}),
  fl('retorno','Fecha estimada de retorno','date',{rc:1,kw:['retorno','regreso']}),
  fl('rtp','Fase RTP','select',{o:['Fase 1','Fase 2','Fase 3','Fase 4','Fase 5'],rc:1,kw:['fase']}),
  fl('restr','Restricciones','text',{rc:1,kw:['restricciones','restriccion']})]},
 {id:'PF1',name:'Control de carga',area:'Preparación física',ver:1,desc:'Carga = RPE × minutos. ACWR = carga aguda (7 días) / crónica (28 días).',fields:[
  fl('fecha','Fecha','date',{auto:1}),
  fl('tipo','Tipo de sesión','select',{o:['Técnica','Táctica','Física','Partido','Recuperación'],rc:1,kw:['tipo','sesion']}),
  fl('dur','Duración','number',{unit:'min',min:10,max:240,rc:1,kw:['duracion','minutos']}),
  fl('rpe','RPE (0-10)','scale',{min:0,max:10,rc:1,kw:['rpe','esfuerzo']}),
  fl('carga','Carga','calc',{unit:'UA',calc:'carga',rc:1}),
  fl('acwr','ACWR','calc',{calc:'acwr',rc:1})]},
 {id:'PF2',name:'Wellness diario',area:'Preparación física',ver:1,desc:'Lo llena el deportista en menos de 60 segundos. Escalas 1-5 (5 = muy bien).',fields:[
  fl('sueno','Horas de sueño','number',{unit:'h',min:2,max:14,kw:['durmio','horas']}),
  fl('calidad','Méxicodad del sueño','scale',{min:1,max:5,kw:['calidad']}),
  fl('fatiga','Fatiga (5 = fresco)','scale',{min:1,max:5,kw:['fatiga']}),
  fl('dolor','Dolor muscular (5 = sin dolor)','scale',{min:1,max:5,kw:['dolor']}),
  fl('estres','Estrés (5 = tranquilo)','scale',{min:1,max:5,kw:['estres']}),
  fl('animo','Ánimo','scale',{min:1,max:5,kw:['animo']}),
  fl('total','Total wellness (5-25)','calc',{calc:'wtotal',rc:1}),
  fl('sem','Semáforo','calc',{calc:'wsem',rc:1}),
  fl('coment','Comentario','text',{s:1,opt:1,kw:['comentario']})]}
];}

/* ---------------- Cálculos deterministas ---------------- */
const BMI_MED={5:15.3,6:15.3,7:15.5,8:15.7,9:16.0,10:16.4,11:16.9,12:17.5,13:18.2,14:19.0,15:19.8,16:20.5,17:21.1,18:21.7,19:22.2};
function ageOf(S,aid){const a=(S.athletes||[]).find(x=>x.id===aid);if(!a||!a.birth)return null;try{return AX.age(a.birth)}catch(e){return null}}
function subsOf(S,aid,fids){return (S.subs||[]).filter(s=>s.aid===aid&&fids.includes(s.fid)).sort((a,b)=>(a.d+(a.t||'')).localeCompare(b.d+(b.t||'')))}
const CALC={
 imc:v=>v.peso&&v.talla?r1(v.peso/((v.talla/100)**2)):null,
 zimc:(v,c)=>{const imc=CALC.imc(v),age=ageOf(c.S,c.aid);if(imc==null||age==null)return null;const m=BMI_MED[Math.max(5,Math.min(19,age))];return r2((imc-m)/(m*0.13))},
 clasif:(v,c)=>{const z=CALC.zimc(v,c);if(z==null)return null;return z<-2?'Delgadez':z>2?'Obesidad':z>1?'Sobrepeso':'Normal'},
 varpeso:(v,c)=>{if(!v.peso)return null;const prev=subsOf(c.S,c.aid,['N1','N4']).filter(s=>s.id!==c.sid&&s.v&&s.v.peso);if(!prev.length)return null;const b=prev[0].v.peso;return r1((v.peso-b)/b*100)},
 perdida:v=>v.pre&&v.post?r2((v.pre-v.post)/v.pre*100):null,
 sudor:v=>v.pre&&v.post&&v.dur?r2(((v.pre-v.post)+(v.liq||0)/1000)/(v.dur/60)):null,
 ml15:v=>{const s=CALC.sudor(v);return s==null?null:Math.max(100,Math.round(s*1000/4/10)*10)},
 electro:v=>{const s=CALC.sudor(v);if(s==null)return null;return (v.dur>=60||s>=1)?'Sí, con electrolitos':'Agua es suficiente'},
 cumple:v=>v.pre?(v.pre==='Sí'?'Cumple':'No cumple'):null,
 carga:v=>v.rpe!=null&&v.dur?v.rpe*v.dur:null,
 acwr:(v,c)=>{const d=v.fecha||today(),cur=CALC.carga(v)||0;const dd=x=>(new Date(d)-new Date(x))/864e5;const L=subsOf(c.S,c.aid,['PF1']).filter(s=>s.id!==c.sid&&dd(s.v.fecha||s.d)>=0);if(!L.length||dd(L[0].v.fecha||L[0].d)<21)return null;let ac=cur,ch=cur;L.forEach(s=>{const k=dd(s.v.fecha||s.d),l=s.v.carga||0;if(k>=0&&k<7)ac+=l;if(k>=0&&k<28)ch+=l});ch=ch/4;return ch>0?r2(ac/ch):null},
 wtotal:v=>['calidad','fatiga','dolor','estres','animo'].every(k=>v[k]!=null)?['calidad','fatiga','dolor','estres','animo'].reduce((a,k)=>a+(+v[k]),0):null,
 wsem:v=>{const t=CALC.wtotal(v);return t==null?null:t>=18?'Verde':t>=13?'Amarillo':'Rojo'},
 cogT:v=>['cog1','cog2','cog3'].every(k=>v[k]!=null)?(+v.cog1)+(+v.cog2)+(+v.cog3):null,
 somT:v=>['som1','som2','som3'].every(k=>v[k]!=null)?(+v.som1)+(+v.som2)+(+v.som3):null,
 confT:v=>['conf1','conf2','conf3'].every(k=>v[k]!=null)?(+v.conf1)+(+v.conf2)+(+v.conf3):null,
 csem:v=>{const c=CALC.cogT(v),s=CALC.somT(v);if(c==null||s==null)return null;return (c>=10||s>=10)?'Rojo':(c>=8||s>=8)?'Amarillo':'Verde'}
};
function computeCalcs(f,v,aid,S,sid){f.fields.filter(x=>x.t==='calc').forEach(x=>{let r=null;try{r=CALC[x.calc]?CALC[x.calc](v,{aid,S,sid}):null}catch(e){r=null}v[x.k]=(typeof r==='number'&&!isFinite(r))?null:r});return v}

/* ---------------- Alertas ---------------- */
function evalAlerts(sub,S){
 const f=(S.formats||[]).find(x=>x.id===sub.fid);if(!f)return [];const v=sub.v||{},out=[];
 const add=(lvl,area,txt,coach)=>out.push({id:AX.uid('WA'),aid:sub.aid,fid:sub.fid,sid:sub.id,lvl,area,txt,coach:coach||null,d:sub.d,h:sub.t||'',acc:null});
 if((f.id==='N4'||f.id==='N1')&&v.var!=null&&(v.var<=-5||(v.var<=-2&&v.intencional==='No')))add('Alta','Nutrición','Pérdida de peso de '+fmtN(v.var)+'% no intencional','Seguimiento nutricional en curso');
 if(f.id==='N1'&&v.zimc!=null&&(v.zimc<-2||v.zimc>2))add('Media','Nutrición','z-IMC/edad fuera de rango ('+fmtN(v.zimc)+')',null);
 if(f.id==='N3'&&((v.perdida!=null&&v.perdida>2)||(v.orina!=null&&v.orina>=6)))add('Media','Nutrición','Deshidratación: pérdida '+fmtN(v.perdida)+'% · orina '+v.orina+'/8','Asegurar hidratación: '+(v.ml15||150)+' ml cada 15 min');
 if(f.id==='PF2'){const L=subsOf(S,sub.aid,['PF2']).filter(s=>s.id!==sub.id&&s.d<=sub.d).concat([sub]).slice(-3);const low=s=>{const x=s.v||{};return (x.total!=null&&x.total<=12)||['calidad','fatiga','dolor','estres','animo'].some(k=>x[k]!=null&&x[k]<=2)};
  if(L.length===3&&L.every(low))add('Alta','Preparación física','Wellness bajo 3 días seguidos (último total '+v.total+'/25)','Bajar carga y conversar con el deportista');
  if(L.length===3&&L.every(low)&&((v.estres!=null&&v.estres<=2)||(v.animo!=null&&v.animo<=2)))add('Media','Psicología','Estrés o ánimo bajo sostenido en wellness',null)}
 if((f.id==='F1'||f.id==='F2')&&((v.dolor!=null&&v.dolor>=6)||f.id==='F2'))add('Alta','Fisioterapia',(f.id==='F2'?'Lesión nueva: '+(v.region||'')+' · ':'')+'dolor '+v.dolor+'/10','No apto hasta valoración de fisioterapia');
 if(f.id==='PF1'&&v.acwr!=null&&(v.acwr>1.5||v.acwr<0.8))add('Media','Preparación física','ACWR '+fmtN(v.acwr)+(v.acwr>1.5?' (riesgo por pico de carga)':' (subcarga)'),'Revisar la carga de la semana');
 if(f.id==='P3'&&v.cogT!=null&&v.cogT>=10)add('Media','Psicología','Ansiedad cognitiva alta antes de competir ('+v.cogT+'/12)',null);
 if(f.id==='P1'&&v.riesgo==='Sí')add('Crítica','Psicología','Factor de riesgo marcado: activar protocolo y ruta institucional','Protocolo activado por Psicología (sin detalle clínico)');
 return out;
}

/* ---------------- Semilla ---------------- */
function defaultGrants(){
 const F=baseFormats().map(f=>f.id),by=(pfx,lv)=>Object.fromEntries(F.map(id=>[id,id.startsWith(pfx)?lv:null]));
 const mk=(fn)=>Object.fromEntries(F.map(id=>[id,fn(id)]));
 const area=id=>id.startsWith('PF')?'pf':id[0]==='P'?'psy':id[0]==='N'?'nut':'fis';
 return {
  dir:mk(()=> 'rc'),coord:mk(id=>area(id)==='pf'?'view':'rc'),
  coach:mk(id=>id==='PF1'?'fill':id==='PF2'?'view':'rc'),
  psy:mk(id=>area(id)==='psy'?'fill':area(id)==='pf'?'view':'rc'),
  nut:mk(id=>area(id)==='nut'?'fill':area(id)==='pf'?'view':'rc'),
  fis:mk(id=>area(id)==='fis'?'fill':area(id)==='pf'?'view':'rc'),
  pf:mk(id=>area(id)==='pf'?'fill':'rc'),
  adm:mk(()=>'none'),parent:mk(()=> 'rc'),athlete:mk(id=>id==='PF2'?'fill':'rc'),
  org:mk(()=>'none'),ref:mk(()=>'none'),scorer:mk(()=>'none'),partner:mk(()=>'none')};
}
function seedSubs(S){
 S.subs=[];const D=n=>AX.addDays(today(),-n);
 const mk=(aid,fid,ago,by,v,src)=>{const f=S.formats.find(x=>x.id===fid);const sub={id:AX.uid('SB'),aid,fid,ver:1,d:D(ago),t:['08:40','10:15','16:20','17:45','18:30'][ago%5],by,src:src||'manual',v:Object.assign({},v)};if(f.fields.some(x=>x.k==='fecha'))sub.v.fecha=sub.d;computeCalcs(f,sub.v,aid,S,sub.id);S.subs.push(sub);return sub};
 const all=[];
 all.push(mk('D1','N1',60,'Camila Torres',{peso:50.1,talla:160,ptri:12,psub:9,cintura:65,madur:'Peri-PHV',alergias:'Ninguna conocida',tca:'Sin riesgo',estado:'Adecuado'}));
 all.push(mk('D1','P1',40,'Paula Rincón',{motivo:'Ansiedad antes de los partidos y bloqueo en tiros libres',antecedentes:'Sin antecedentes relevantes',contexto:'Buen rendimiento escolar; cambios familiares recientes',motivacion:4,autoconfianza:3,error:'Evitativo',riesgo:'No',impresion:'Ansiedad competitiva moderada, sin factores de riesgo',estado:'Apto con seguimiento',recos:'Dar retroalimentación individual, no en público. Permitir su rutina de respiración antes de los tiros libres.'}));
 [[27,5],[24,6],[20,5],[17,6],[13,6],[10,5],[6,7],[3,8],[1,8]].forEach(([d,r],i)=>all.push(mk('D1','PF1',d,'Andrés Gil',{tipo:['Técnica','Táctica','Física'][i%3],dur:90,rpe:r})));
 all.push(mk('D1','P2',14,'Paula Rincón',{nsesion:5,temas:'Manejo del error tras fallar tiros',tecnica:'Visualización',avance:4,tareas:'Rutina 4-7-8 antes de cada tiro libre',proxima:AX.addDays(today(),6),asistio:'Sí',pautas:'Recordarle la rutina antes de los tiros libres'}));
 all.push(mk('D1','P3',5,'Paula Rincón',{cog1:4,cog2:3,cog3:3,som1:3,som2:2,som3:3,conf1:2,conf2:2,conf3:3,animo:3},'ia'));
 all.push(mk('D1','PF2',3,'Samuel Gómez (autorreporte)',{sueno:6,calidad:2,fatiga:2,dolor:3,estres:2,animo:3,coment:'Semana de exámenes'}));
 all.push(mk('D1','PF2',2,'Samuel Gómez (autorreporte)',{sueno:6.5,calidad:2,fatiga:3,dolor:2,estres:2,animo:3}));
 all.push(mk('D1','PF2',1,'Samuel Gómez (autorreporte)',{sueno:6,calidad:2,fatiga:2,dolor:2,estres:2,animo:2,coment:'Cansado, muchos exámenes'}));
 all.push(mk('D1','N4',2,'Camila Torres',{peso:47.4,intencional:'No',adherencia:3,gi:'Ninguno',ajustes:'Agregar pre-entreno (banano con yogur) y 500 ml extra de agua',proxima:AX.addDays(today(),12),cribado:'Sí, en consulta'},'ia'));
 all.push(mk('D2','N1',15,'Camila Torres',{peso:30.5,talla:136,ptri:10,psub:7,cintura:56,madur:'Pre-PHV',alergias:'Alergia leve al maní',tca:'Sin riesgo',estado:'Adecuado'}));
 all.push(mk('D3','F1',30,'Óscar Ramírez',{antecedentes:'Sin lesiones previas',romt:40,romc:44,fms:16,ybal:4,cmj:33,dolor:0,hallazgos:'Buen control motor',aptitud:'Apto',restr:''}));
 all.push(mk('D3','F2',3,'Óscar Ramírez',{mec:'No contacto',region:'Tobillo',grav:'Moderada (8-28 días)',dolor:7,dx:'Esguince grado II de ligamento lateral externo',remision:'Sí',retorno:AX.addDays(today(),18),rtp:'Fase 2',restr:'Sin saltos ni carrera por 10 días'},'ia'));
 all.push(mk('D5','F1',4,'Óscar Ramírez',{antecedentes:'Molestia recurrente en tobillo derecho',romt:31,romc:40,fms:13,ybal:9,cmj:35,dolor:3,hallazgos:'Inestabilidad leve en aterrizaje unipodal',aptitud:'Restringido',restr:'Sin saltos 7 días; propiocepción diaria'}));
 all.push(mk('D6','N1',20,'Camila Torres',{peso:52,talla:158,ptri:14,psub:10,cintura:66,madur:'Post-PHV',alergias:'Ninguna',tca:'Sin riesgo',estado:'Adecuado'}));
 all.push(mk('D6','N3',1,'Camila Torres',{pre:52.4,post:51.1,dur:90,liq:400,orina:6}));
 all.push(mk('D4','PF2',1,'Isabella Castaño (autorreporte)',{sueno:8.5,calidad:4,fatiga:4,dolor:4,estres:4,animo:5}));
 all.push(mk('D7','PF1',2,'Andrés Gil',{tipo:'Física',dur:75,rpe:6}));
 all.push(mk('D9','P3',6,'Paula Rincón',{cog1:2,cog2:2,cog3:2,som1:2,som2:1,som3:2,conf1:3,conf2:3,conf3:4,animo:4}));
 S.wAlerts=[];all.sort((a,b)=>a.d.localeCompare(b.d)).forEach(s=>S.wAlerts.push(...evalAlerts(s,S)));
 S.wAlerts.forEach(a=>{if(a.d<AX.addDays(today(),-2))a.acc={by:'Paula Rincón',at:a.d}});
}
AX.seedHooks.push(S=>{
 if(!S.formats)S.formats=baseFormats();
 if(!S.grants)S.grants=defaultGrants();
 if(!S.userGrants)S.userGrants={'nutricion@halcones.demo':{F2:'view'},'coach@halcones.demo':{P3:'none'}};
 if(!S.subs)seedSubs(S);
 if(!S.wAlerts)S.wAlerts=[];
});

/* ---------------- Accesos ---------------- */
const fmt=id=>(AX.S.formats||[]).find(f=>f.id===id);
function fmtAccess(fid,role,email){
 const S=AX.S||{},explicit=role!=null;role=role||AX.role();
 if(!explicit&&!email){const u=AX.user&&AX.user();email=u&&u.email}
 if(role==='super')return 'fill';
 const ug=email&&S.userGrants&&S.userGrants[email]&&S.userGrants[email][fid];if(ug)return ug;
 const g=S.grants&&S.grants[role]&&S.grants[role][fid];return g||'none';
}
const fieldVisible=(field,acc)=>acc==='fill'||acc==='view'?true:acc==='rc'?!!field.rc:false;
function latestSub(aid,fid){return (AX.S.subs||[]).filter(s=>s.aid===aid&&s.fid===fid).sort((a,b)=>(b.d+(b.t||'')).localeCompare(a.d+(a.t||'')))[0]||null}
AX.fmtAccess=fmtAccess;AX.fieldVisible=fieldVisible;AX.latestSub=latestSub;AX.formatList=()=>AX.S.formats||[];

function showVal(field,v){
 if(v==null||v==='')return '<span class="mut">—</span>';
 if(field.t==='date')return esc(AX.fDate(v));
 if(field.t==='scale')return '<span class="num">'+esc(fmtN(v))+'</span><span class="mut">/'+field.max+'</span>';
 if(field.k==='sem'||field.k==='csem'){const c=v==='Verde'?'lime':v==='Amarillo'?'warn':'bad';return AX.badge(v,c)}
 if(typeof v==='number')return '<span class="num">'+esc(fmtN(v))+(field.unit?' '+esc(field.unit):'')+'</span>';
 return esc(v);
}
function fieldRows(f,sub,acc,limit){
 let rows=[],hidden=0;
 f.fields.forEach(x=>{if(fieldVisible(x,acc))rows.push(`<div class="fm-row"><span>${esc(x.l)}${x.s?' <span class="sens">Sensible</span>':''}</span><b>${showVal(x,sub.v[x.k])}</b></div>`);else hidden++});
 const more=limit&&rows.length>limit?rows.length-limit:0;if(limit)rows=rows.slice(0,limit);
 return `<div class="fm-fields">${rows.join('')}${more?`<div class="note">+${more} campos más</div>`:''}${hidden?`<span class="locked">Reservado · ${esc(f.area)} (${hidden} campo${hidden>1?'s':''})</span>`:''}</div>`;
}
function wellSection(aid,role,email){
 const explicit=role!=null,r=role||AX.role(),S=AX.S;
 const isSup=r==='super';
 if(isSup){AX.ui.fm_logged=AX.ui.fm_logged||{};if(!AX.ui.fm_logged[aid]){AX.ui.fm_logged[aid]=1;const a=AX.ath(aid);AX.log('Acceso de pruebas (superadmin) a bienestar de '+(a?a.name:aid))}}
 const accOf=fid=>explicit?fmtAccess(fid,r,email):fmtAccess(fid);
 const own=!explicit||r===AX.role();
 /* 1. Reunir todas las interacciones visibles para este rol */
 const items=[];let reserved=0;
 (S.subs||[]).filter(s=>s.aid===aid).forEach(s=>{const f=fmt(s.fid);if(!f)return;const acc=accOf(s.fid);if(acc==='none'){reserved++;return}
  items.push({kind:'sub',id:s.id,d:s.d,t:s.t||'',area:f.area,title:f.name,by:s.by,src:s.src,acc,sum:tlSummary(f,s,acc),body:fieldRows(f,s,acc),fid:f.id})});
 if(AX.gactItems)AX.gactItems(aid,r).forEach(g=>items.push(Object.assign({kind:'gact'},g)));
 (S.wAlerts||[]).filter(a=>a.aid===aid).forEach(a=>{const txt=canSeeAlert(a,r);if(!txt)return;items.push({kind:'alert',id:a.id,d:a.d,t:'',area:a.area,title:'Alerta '+a.lvl.toLowerCase(),by:a.acc?'Atendida por '+a.acc.by:'Sin atender',sum:txt,lvl:a.lvl,acc:a.acc,body:''})});
 const areas=[...new Set(AREAS.concat((S.formats||[]).map(f=>f.area)))];
 const fa=AX.ui.fm_tl||'';
 const L=items.filter(i=>!fa||i.area===fa).sort((a,b)=>(b.d+b.t).localeCompare(a.d+a.t));
 /* 2. Cabecera: filtros por área y nuevo registro */
 const cnt=a=>items.filter(i=>i.area===a&&i.kind!=='alert').length;
 const chips=`<div class="tl-f"><button class="chip${!fa?' on':''}" data-act="fm_tlf" data-id="">Todo · ${items.filter(i=>i.kind!=='alert').length}</button>${areas.filter(a=>cnt(a)).map(a=>`<button class="chip${fa===a?' on':''}" data-act="fm_tlf" data-id="${esc(a)}"><i class="tl-dot" style="background:${AREA_HEX[a]||'var(--b)'}"></i>${esc(a)} · ${cnt(a)}</button>`).join('')}</div>`;
 const fillable=own?(S.formats||[]).filter(f=>accOf(f.id)==='fill'):[];
 const newBar=fillable.length?`<details class="tl-new"><summary class="btn pri">${ic('mic')} Nuevo registro con asistente IA</summary><div class="tl-newl">${fillable.map(f=>`<button class="chip" data-act="fm_assist" data-id="${esc(aid)}|${esc(f.id)}"><i class="tl-dot" style="background:${AREA_HEX[f.area]||'var(--b)'}"></i>${esc(f.name)}</button>`).join('')}</div></details>`:'';
 /* 3. Línea de tiempo agrupada por mes */
 let month='',html='';const lim=AX.ui.fm_tlN||12;
 L.slice(0,lim).forEach(i=>{const m=i.d.slice(0,7);if(m!==month){month=m;html+=`<div class="tl-m">${esc(MONTHS[+m.slice(5,7)-1])} ${esc(m.slice(0,4))}</div>`}
  const col=i.kind==='alert'?(i.lvl==='Crítica'||i.lvl==='Alta'?'var(--r)':'#f5b324'):AREA_HEX[i.area]||'var(--b)';
  const tag=i.kind==='gact'?AX.badge('Grupal','blue'):i.kind==='alert'?AX.badge(i.acc?'Atendida':'Pendiente',i.acc?'lime':'warn'):i.src==='ia'?AX.badge('IA','pri'):'';
  const acts=i.kind==='sub'?`<div class="acts">${own?`<button class="btn sm" data-act="fm_view" data-id="${esc(i.id)}">${ic('eye')} Ver en ventana</button>`:''}${own&&i.acc==='fill'?`<button class="btn sm ghost" data-act="fm_assist" data-id="${esc(aid)}|${esc(i.fid)}">Nuevo seguimiento</button>`:''}</div>`:i.kind==='gact'&&own?`<div class="acts"><button class="btn sm" data-act="g_view" data-id="${esc(i.id)}">${ic('eye')} Ver actividad completa</button></div>`:'';
  const inner=`<div class="tl-d"><b>${esc(i.d.slice(8,10))}</b><small>${esc(MONTHS[+i.d.slice(5,7)-1].slice(0,3))}</small></div><span class="tl-n" style="--c:${col}"></span><div class="tl-c"><div class="tl-h"><b>${esc(i.title)}</b>${tag}${i.acc==='rc'?AX.badge('Resumen','blue'):''}</div><small class="mut">${esc(i.area)}${i.t?' · '+esc(i.t):''}${i.by?' · '+esc(i.by):''}</small>${i.sum?`<div class="tl-s">${i.sum}</div>`:''}</div>`;
  html+=i.body||acts?`<details class="tl-it"><summary>${inner}<span class="tl-x">${ic('chevron')||'›'}</span></summary><div class="tl-b">${i.body||''}${acts}</div></details>`:`<div class="tl-it tl-flat"><div class="tl-sum">${inner}</div></div>`});
 const empty=`<div class="empty">${fa?'Sin registros de '+esc(fa)+' para este rol.':'Aún no hay registros de bienestar visibles para este rol.'}</div>`;
 return `${isSup?'<div class="sim">Acceso de pruebas de superadministrador: ves todos los campos sensibles y cada consulta queda en auditoría.</div>':''}
 <div class="tl-top"><div><h3 style="margin:0">Historial de bienestar</h3><small class="mut">Del más reciente al más antiguo. Toca una interacción para ver su contenido.</small></div>${newBar}</div>${chips}
 <div class="tl">${L.length?html:empty}</div>${L.length>lim?`<div class="acts" style="justify-content:center"><button class="btn" data-act="fm_tlmore">Ver anteriores (${L.length-lim} más)</button></div>`:''}${reserved?`<p class="note">${ic('lock')} ${reserved} registro(s) de áreas reservadas no se muestran para este rol.</p>`:''}`;
}
const AREA_HEX={'Psicología':'var(--b)','Nutrición':'var(--l)','Fisioterapia':'var(--r)','Preparación física':'var(--o)'};
/* Resumen de una línea: primero lo que forma el resumen (rc); si no, la primera opción o escala visible */
function tlSummary(f,s,acc){
 const vis=f.fields.filter(x=>fieldVisible(x,acc)&&s.v[x.k]!=null&&s.v[x.k]!=='');
 const pick=vis.filter(x=>x.rc&&x.t!=='textarea').concat(vis.filter(x=>!x.rc&&(x.t==='select'||x.t==='scale'||x.t==='calc'))).slice(0,2);
 const txt=pick.map(x=>`<span>${esc(x.l)}: <b>${showVal(x,s.v[x.k])}</b></span>`).join('');
 const hidden=f.fields.filter(x=>!fieldVisible(x,acc)).length;
 return txt+(hidden&&!txt?`<span class="mut">${ic('lock')} Contenido reservado al profesional</span>`:'');
}
AX.A.fm_tlf=k=>{AX.ui.fm_tl=k;AX.ui.fm_tlN=12;AX.render()};
AX.A.fm_tlmore=()=>{AX.ui.fm_tlN=(AX.ui.fm_tlN||12)+12;AX.render()};
const TL_CSS=`
.tl-top{display:flex;justify-content:space-between;align-items:flex-start;gap:10px;flex-wrap:wrap;margin-bottom:10px}
.tl-new{position:relative}.tl-new>summary{list-style:none}.tl-new>summary::-webkit-details-marker{display:none}
.tl-newl{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px;max-width:560px}
.tl-f{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:6px}
.tl-dot{display:inline-block;width:9px;height:9px;border-radius:50%;margin-right:6px;vertical-align:middle}
.tl{position:relative;display:grid;gap:8px;padding-left:0}
.tl:before{content:"";position:absolute;left:61px;top:6px;bottom:6px;width:2px;background:linear-gradient(var(--line),var(--line))}
.tl-m{margin:12px 0 2px 84px;font-family:var(--fd);font-size:20px;letter-spacing:.04em;color:var(--mut);text-transform:uppercase}
.tl-it{position:relative}
.tl-it>summary,.tl-sum{list-style:none;display:grid;grid-template-columns:44px 34px minmax(0,1fr) 20px;align-items:start;gap:0;cursor:pointer;padding:10px 10px 10px 0;border-radius:14px;transition:background .15s}
.tl-flat .tl-sum{cursor:default;grid-template-columns:44px 34px minmax(0,1fr)}
.tl-it>summary::-webkit-details-marker{display:none}
.tl-it>summary:hover{background:var(--s2)}
.tl-it[open]>summary{background:var(--s2)}
.tl-d{display:grid;justify-items:center;line-height:1}.tl-d b{font-family:var(--fd);font-size:26px;font-weight:400}.tl-d small{font-size:11px;color:var(--mut);text-transform:uppercase}
.tl-n{width:16px;height:16px;border-radius:50%;background:var(--c);margin:8px auto 0;box-shadow:0 0 0 4px var(--bg),0 0 14px var(--c);position:relative;z-index:1}
.tl-c{display:grid;gap:3px;min-width:0}
.tl-h{display:flex;gap:6px;align-items:center;flex-wrap:wrap}
.tl-s{display:flex;flex-wrap:wrap;gap:4px 14px;font-size:13px;color:var(--mut)}.tl-s b{color:var(--ink);font-weight:600}
.tl-x{color:var(--mut);transition:transform .2s;margin-top:6px;font-size:18px;line-height:1}
.tl-it[open] .tl-x{transform:rotate(90deg)}
.tl-b{margin:6px 0 6px 78px;padding:12px;border:1px solid var(--line);border-left:3px solid var(--o);border-radius:12px;background:var(--s1);display:grid;gap:8px;animation:pop .2s ease-out}
@media(max-width:560px){.tl:before{left:47px}.tl-it>summary,.tl-sum{grid-template-columns:36px 24px minmax(0,1fr) 16px}.tl-m{margin-left:66px}.tl-b{margin-left:0}.tl-d b{font-size:22px}}
`;
(function(){const s=document.createElement('style');s.textContent=TL_CSS;document.head.appendChild(s)})();
AX.wellSection=wellSection;

function canSeeAlert(a,r){
 r=r||AX.role();
 if(r==='super')return a.txt;
 const mine={psy:'Psicología',nut:'Nutrición',fis:'Fisioterapia',pf:'Preparación física'}[r];
 if(mine&&(a.area===mine||(r==='pf'&&a.area==='Fisioterapia')))return a.txt;
 if(['coach','coord','dir','pf','fis','nut','psy'].includes(r))return a.coach;
 return null;
}
AX.wellAlerts=aid=>(AX.S.wAlerts||[]).filter(a=>(!aid||a.aid===aid)&&!a.acc).map(a=>Object.assign({},a,{shown:canSeeAlert(a)})).filter(a=>a.shown);

/* ---------------- Estilos del módulo ---------------- */
(function css(){if(document.getElementById('fm-css'))return;const st=document.createElement('style');st.id='fm-css';st.textContent=`
.fm-fields{display:grid;gap:0}
.fm-row{display:flex;justify-content:space-between;gap:12px;padding:6px 0;border-bottom:1px solid var(--line);font-size:14px}
.fm-row>span{color:var(--mut)}
.fm-row b{font-weight:600;text-align:right;overflow-wrap:anywhere}
.fm-item{display:grid;gap:6px;padding:10px 0;border-bottom:1px dashed var(--line)}
.fm-item:last-child{border-bottom:0}
.fm-ih{display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap}
.fm-chat{height:min(34vh,330px);min-height:180px}
.fm-prog{display:flex;align-items:center;gap:10px;font-size:13px;color:var(--mut)}
.fm-prog .track{flex:1}
.fm-wave{display:inline-flex;gap:3px;align-items:center;height:22px;padding:0 6px}
.fm-wave i{width:3px;height:6px;background:var(--o);border-radius:2px;animation:fmw .8s ease-in-out infinite}
.fm-wave i:nth-child(2){animation-delay:.1s}.fm-wave i:nth-child(3){animation-delay:.2s}.fm-wave i:nth-child(4){animation-delay:.3s}.fm-wave i:nth-child(5){animation-delay:.4s}
@keyframes fmw{0%,100%{height:5px}50%{height:22px}}
@media(prefers-reduced-motion:reduce){.fm-wave i{animation:none;height:12px}}
.fm-sum{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:12px;margin-top:6px}
.fm-sum>div{background:var(--s1);border:1px solid var(--line);border-radius:12px;padding:10px}
@media(max-width:620px){.fm-sum{grid-template-columns:1fr}}
.fm-fixes{display:flex;flex-wrap:wrap;gap:6px;margin-top:6px}
.fm-mtx td,.fm-mtx th{white-space:nowrap;text-align:center}
.fm-mtx td:first-child,.fm-mtx th:first-child{text-align:left;position:sticky;left:0;background:var(--s1);z-index:1}
.fm-mtx select{font-size:13px;background:var(--s2);color:var(--ink);border:1px solid var(--line);border-radius:6px;padding:4px 6px}
.fm-mtx select.lv-fill{border-color:var(--o);color:var(--o)}
.fm-mtx select.lv-view{border-color:var(--b);color:var(--b)}
.fm-mtx select.lv-rc{border-color:var(--l);color:var(--l)}
.fm-mtx select.lv-none{color:var(--mut)}
.fm-rows{display:grid;gap:8px}
.fm-r{display:grid;grid-template-columns:minmax(0,2fr) minmax(0,1fr) minmax(0,1fr) minmax(0,2fr) auto auto auto;gap:6px;align-items:center;padding:8px;border:1px solid var(--line);border-radius:10px;background:var(--s1)}
.fm-r input,.fm-r select{width:100%;font-size:14px;background:var(--bg);color:var(--ink);border:1px solid var(--line);border-radius:8px;padding:7px 8px}
.fm-r label{display:flex;gap:4px;align-items:center;font-size:12px;color:var(--mut);white-space:nowrap}
@media(max-width:760px){.fm-r{grid-template-columns:minmax(0,1fr) minmax(0,1fr)}.fm-r .fm-rl{grid-column:1/-1}.fm-r .fm-ro{grid-column:1/-1}}
.fm-sl{display:grid;gap:8px;padding:14px;border:1px solid var(--line);border-radius:16px;background:var(--s1)}
.fm-sl .fm-slh{display:flex;justify-content:space-between;align-items:baseline;gap:10px}
.fm-sl .v{font-family:var(--fd);font-size:40px;line-height:1;color:var(--o)}
.fm-sl input[type=range]{width:100%;height:44px;accent-color:var(--o);cursor:pointer}
.fm-sl small{display:flex;justify-content:space-between;color:var(--mut);font-size:12px}
.fm-total{display:flex;align-items:center;gap:16px;flex-wrap:wrap}
.fm-total .big{font-size:72px;line-height:.9}
.fm-wbars{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:6px;align-items:end;height:110px}
.fm-wbars div{display:grid;gap:4px;justify-items:center;font-size:11px;color:var(--mut);height:100%;align-content:end}
.fm-wbars i{width:100%;max-width:34px;border-radius:6px 6px 2px 2px;background:var(--s2);display:block}
`;document.head.appendChild(st)})();

/* ---------------- Ayudas de captura: preguntas naturales, controles dinámicos y sugerencias por especialidad ---------------- */
const A5=(a,b,c,d,e)=>[a,b,c,d,e];
const PAIN={0:'Sin dolor',1:'Muy leve',2:'Leve',3:'Leve',4:'Moderado',5:'Moderado',6:'Moderado',7:'Intenso',8:'Intenso',9:'Muy intenso',10:'El peor dolor'};
const CR10={0:'Reposo',1:'Muy, muy fácil',2:'Fácil',3:'Moderado',4:'Algo duro',5:'Duro',6:'Duro',7:'Muy duro',8:'Muy duro',9:'Casi máximo',10:'Máximo'};
const CSAI=['Nada','Algo','Bastante','Mucho'];
const URINE=['#F7F4D9','#F3EEAE','#ECE27F','#E3CF55','#D7B936','#C69C24','#B2801B','#946316'];
const META={
 'P1.motivo':{q:n=>`¿Por qué llega ${n} a consulta?`,sug:['Ansiedad antes de los partidos','Bloqueo en tiros libres o jugadas decisivas','Dificultad para concentrarse','Desmotivación con el deporte','Conflictos con compañeros o entrenador','Bajo rendimiento en competencia','Remitido por el entrenador','Solicitud de la familia','Valoración de ingreso']},
 'P1.antecedentes':{q:n=>`¿Qué antecedentes personales o familiares de ${n} son relevantes?`,sug:['Sin antecedentes relevantes','Separación de los padres','Duelo reciente','Cambio de colegio o ciudad','Acoso escolar','Diagnóstico de TDAH','Ansiedad o depresión diagnosticada','Atención psicológica previa','Lesión deportiva importante','Antecedentes familiares de salud mental']},
 'P1.contexto':{q:n=>`¿Cómo es el contexto escolar y familiar de ${n}?`,sug:['Buen rendimiento escolar','Bajo rendimiento escolar','Vive con ambos padres','Vive con un solo acudiente','Red de apoyo fuerte','Alta presión familiar por el deporte','Poco tiempo libre por estudio y deporte','Buena relación con el grupo']},
 'P1.motivacion':{q:n=>`¿Qué tan motivado(a) ves a ${n} con el baloncesto?`,an:A5('Nada','Poco','Normal','Motivado','Muy motivado')},
 'P1.autoconfianza':{q:n=>`¿Cómo está la confianza de ${n} en sí mismo(a)?`,an:A5('Muy baja','Baja','Media','Alta','Muy alta')},
 'P1.error':{q:n=>`Cuando ${n} se equivoca, ¿cómo reacciona?`,desc:{'Adaptativo':'Aprende y sigue jugando','Evitativo':'Deja de pedir el balón o de tirar','Reactivo':'Se enoja, discute o se frustra'}},
 'P1.riesgo':{q:n=>`¿Identificas factores de riesgo en ${n} (autolesión, consumo, violencia)?`,desc:{'Sí':'Se activa el protocolo y se alerta al profesional responsable'}},
 'P1.impresion':{q:()=>'¿Cuál es tu impresión profesional?',sug:['Recursos de afrontamiento adecuados','Baja tolerancia a la frustración','Alta autoexigencia','Ansiedad competitiva moderada','Buen soporte familiar','Requiere seguimiento quincenal']},
 'P1.estado':{ord:1,q:n=>`¿En qué estado queda ${n}?`,desc:{'Apto':'Puede entrenar y competir sin restricciones','Apto con seguimiento':'Entrena normal y sigue en sesiones','En intervención':'Plan de intervención activo'}},
 'P1.recos':{q:()=>'¿Qué le recomiendas al entrenador?',sug:['Reforzar el esfuerzo, no solo el resultado','Dar instrucciones cortas y concretas','Corregir en privado, felicitar en público','Permitir su rutina de respiración antes del tiro libre','Darle un rol de liderazgo en el grupo','Avisar a psicología si nota cambios de ánimo']},
 'P2.nsesion':{q:()=>'¿Qué número de sesión es?',next:1},
 'P2.temas':{q:()=>'¿Qué temas trabajaron en la sesión?',sug:['Manejo de la ansiedad','Rutina antes de competir','Diálogo interno','Manejo del error','Relación con el entrenador','Metas de la temporada','Concentración','Presión de la familia']},
 'P2.tecnica':{q:()=>'¿Qué técnica usaron principalmente?'},
 'P2.avance':{q:n=>`¿Cuánto avanzó ${n} en esta sesión?`,an:A5('Sin avance','Poco','Algo','Bueno','Excelente')},
 'P2.tareas':{q:()=>'¿Qué tarea le dejas para la casa?',sug:['Respiración 4-4-6 cada noche','Diario de emociones después de cada partido','Visualización de 5 minutos antes de dormir','Escribir 3 metas de la semana','Rutina antes de cada tiro libre']},
 'P2.proxima':{q:()=>'¿Cuándo es la próxima cita?'},
 'P2.asistio':{q:n=>`¿${n} asistió a la sesión?`},
 'P2.pautas':{q:()=>'¿Qué pautas le das al entrenador?',sug:['Recordarle su rutina antes de los tiros libres','Evitar correcciones en público','Reforzar el esfuerzo','Sin cambios en el manejo','Darle minutos en partidos cerrados']},
 'P3.animo':{an:A5('Muy bajo','Bajo','Normal','Bueno','Muy bueno')},
 'N1.peso':{q:n=>`¿Cuánto pesa ${n} hoy?`,smin:20,smax:100,step:0.1,last:1},
 'N1.talla':{q:n=>`¿Cuánto mide ${n}?`,smin:110,smax:210,step:0.5,last:1},
 'N1.ptri':{q:()=>'¿Cuánto mide el pliegue tricipital?',smin:3,smax:40,step:0.5,last:1},
 'N1.psub':{q:()=>'¿Cuánto mide el pliegue subescapular?',smin:3,smax:40,step:0.5,last:1},
 'N1.cintura':{q:()=>'¿Cuál es el perímetro de cintura?',smin:40,smax:120,step:0.5,last:1},
 'N1.madur':{ord:1,q:n=>`¿En qué momento de la maduración está ${n}?`,desc:{'Pre-PHV':'Antes del estirón de crecimiento','Peri-PHV':'En pleno estirón: cuidar la carga y los saltos','Post-PHV':'Ya pasó el estirón'}},
 'N1.alergias':{q:n=>`¿${n} tiene patologías o alergias?`,sug:['Ninguna conocida','Intolerancia a la lactosa','Celiaquía (gluten)','Alergia al maní o frutos secos','Alergia a mariscos','Alergia al huevo','Asma','Anemia','Diabetes tipo 1']},
 'N1.tca':{ord:1,q:()=>'¿Qué arrojó el cribado de conductas alimentarias?',desc:{'Sin riesgo':'Sin señales de alarma','Riesgo bajo':'Vigilar en próximos controles','Riesgo: remitir':'Remitir y alertar al profesional responsable'}},
 'N1.estado':{ord:1,q:n=>`En general, ¿cómo está la nutrición de ${n}?`},
 'N2.alimentos':{q:n=>`¿Qué comió ${n} ayer? Cuéntalo por comidas.`,sug:['Desayuno: arepa con huevo y chocolate','Desayuno: pan con queso y jugo','Media mañana: fruta','Almuerzo: arroz, pollo, ensalada y jugo','Algo: pan o galletas','Cena: pasta con carne','Bebidas azucaradas o gaseosa','Comida rápida']},
 'N2.kcal':{smin:800,smax:5000,step:50},'N2.cho':{smin:50,smax:700,step:5},'N2.pro':{smin:20,smax:250,step:1},'N2.gra':{smin:10,smax:200,step:1},
 'N2.agua':{q:()=>'¿Cuánta agua tomó en el día?',smin:0,smax:4000,step:100,quick:[500,1000,1500,2000,2500]},
 'N2.pre':{q:n=>`¿${n} comió algo antes de entrenar?`},
 'N3.pre':{q:()=>'¿Cuánto pesaba antes de la sesión?',smin:20,smax:100,step:0.1,last:'peso'},
 'N3.post':{q:()=>'¿Y cuánto pesó al terminar?',smin:20,smax:100,step:0.1,from:'pre'},
 'N3.dur':{q:()=>'¿Cuántos minutos duró la sesión?',smin:15,smax:180,step:5,quick:[60,75,90,120]},
 'N3.liq':{q:()=>'¿Cuánto líquido tomó durante la sesión?',smin:0,smax:3000,step:50,quick:[250,500,750,1000]},
 'N3.orina':{q:()=>'¿De qué color estaba la orina? Toca el color más parecido.',sw:URINE,an:{1:'Bien hidratado',2:'Bien hidratado',3:'Bien hidratado',4:'Deshidratación leve',5:'Deshidratación leve',6:'Deshidratado',7:'Deshidratado',8:'Muy deshidratado'},pol:'lo'},
 'N4.peso':{q:n=>`¿Cuánto pesa ${n} hoy?`,smin:20,smax:100,step:0.1,last:1},
 'N4.intencional':{q:()=>'¿El cambio de peso era buscado?'},
 'N4.adherencia':{q:n=>`¿Qué tanto ha cumplido ${n} el plan de alimentación?`,an:A5('Nada','Poco','A medias','Casi todo','Todo')},
 'N4.ajustes':{q:()=>'¿Qué ajustes le haces al plan?',sug:['Mantener el plan actual','Aumentar carbohidratos antes de entrenar','Agregar merienda después de entrenar','Reducir bebidas azucaradas','Plan de hidratación para partidos','Remitir a medicina']},
 'F1.antecedentes':{q:n=>`¿Qué lesiones ha tenido ${n}?`,sug:['Sin lesiones previas','Esguince de tobillo','Dolor de rodilla (Osgood-Schlatter)','Dolor de talón (Sever)','Lesión de dedos de la mano','Dolor lumbar','Fractura previa','Cirugía previa']},
 'F1.romt':{q:()=>'¿Cuántos grados de dorsiflexión de tobillo tiene (test de lunge)?',smin:10,smax:60,step:1,last:1},
 'F1.romc':{q:()=>'¿Cuántos grados de rango de cadera midió?',smin:10,smax:140,step:1,last:1},
 'F1.fms':{q:n=>`¿Cuál fue el puntaje total de ${n} en el FMS?`,zones:[[0,14,'Mayor riesgo de lesión','lo'],[15,17,'Aceptable','mid'],[18,21,'Óptimo','hi']]},
 'F1.ybal':{q:()=>'¿Cuánta asimetría hubo entre piernas en el Y-Balance?',smin:0,smax:20,step:0.5},
 'F1.cmj':{q:()=>'¿Cuántos centímetros saltó en el CMJ?',smin:10,smax:60,step:0.5,last:1},
 'F1.dolor':{q:n=>`¿${n} tiene dolor hoy? Del 0 al 10, ¿cuánto?`,an:PAIN,pol:'lo'},
 'F1.hallazgos':{q:()=>'¿Qué encontraste en la valoración?',sug:['Sin hallazgos relevantes','Dorsiflexión de tobillo limitada','Valgo dinámico de rodilla','Déficit de control del core','Asimetría entre piernas','Acortamiento de isquiotibiales','Déficit de control en aterrizaje']},
 'F1.aptitud':{ord:1,q:n=>`¿${n} puede entrenar?`,desc:{'Apto':'Entrena sin restricciones','Restringido':'Entrena con las restricciones indicadas','No apto':'No entrena hasta nueva valoración'},pol:'lo'},
 'F1.restr':{q:()=>'¿Tiene alguna restricción?',sug:['Ninguna','Sin saltos','Sin contacto','Solo trabajo técnico','Vendaje funcional','Reducir volumen al 50 %','Propiocepción preventiva']},
 'F2.mec':{q:()=>'¿Cómo se lesionó?',desc:{'Contacto':'Choque con otro jugador u objeto','No contacto':'Al caer, girar o frenar','Sobreuso':'Molestia que fue apareciendo'}},
 'F2.region':{q:()=>'¿En qué parte del cuerpo?'},
 'F2.grav':{ord:1,q:()=>'¿Qué tan grave es? (por días estimados sin jugar)'},
 'F2.dolor':{q:()=>'¿Cuánto dolor tiene del 0 al 10?',an:PAIN,pol:'lo'},
 'F2.dx':{q:()=>'¿Cuál es el diagnóstico?',sug:['Esguince lateral de tobillo grado I','Esguince de tobillo grado II','Contusión de cuádriceps','Tendinopatía rotuliana','Luxación de dedo','Distensión de isquiotibiales','Dolor lumbar mecánico']},
 'F2.remision':{q:()=>'¿Lo remites a medicina?'},
 'F2.retorno':{q:()=>'¿Para cuándo estimas el regreso?'},
 'F2.rtp':{ord:1,q:n=>`¿En qué fase del regreso al juego está ${n}?`,desc:{'Fase 1':'Control del dolor y movilidad','Fase 2':'Fuerza y control motor','Fase 3':'Carrera y trabajo específico sin contacto','Fase 4':'Entrenamiento completo con contacto','Fase 5':'Competencia'}},
 'F2.restr':{q:()=>'¿Qué restricciones tiene mientras tanto?',sug:['Sin saltos','Sin carrera','Sin contacto','Solo tren superior','Vendaje funcional','Hielo después de entrenar']},
 'PF1.tipo':{q:()=>'¿Qué tipo de sesión fue?'},
 'PF1.dur':{q:()=>'¿Cuántos minutos duró?',smin:15,smax:180,step:5,quick:[60,75,90,120]},
 'PF1.rpe':{q:n=>`¿Qué tan dura fue la sesión para ${n}? (escala de esfuerzo de 0 a 10)`,an:CR10,pol:'lo'},
 'PF2.sueno':{q:()=>'¿Cuántas horas dormiste anoche?',smin:3,smax:12,step:0.5,ref:'Recomendado: 9 a 12 h hasta los 12 años; 8 a 10 h de 13 a 18 años'},
 'PF2.calidad':{q:()=>'¿Cómo dormiste?',an:A5('Muy mal','Mal','Normal','Bien','Excelente')},
 'PF2.fatiga':{q:()=>'¿Qué tan cansado te sientes?',an:A5('Agotado','Cansado','Normal','Fresco','Muy fresco')},
 'PF2.dolor':{q:()=>'¿Te duelen los músculos?',an:A5('Mucho dolor','Dolor','Algo','Poco','Nada')},
 'PF2.estres':{q:()=>'¿Qué tan estresado estás?',an:A5('Muy estresado','Estresado','Normal','Tranquilo','Muy tranquilo')},
 'PF2.animo':{q:()=>'¿Cómo está tu ánimo?',an:A5('Muy bajo','Bajo','Normal','Bueno','Excelente')}
};
['cog1','cog2','cog3','som1','som2','som3'].forEach(k=>META['P3.'+k]={an:CSAI,pol:'lo'});
['conf1','conf2','conf3'].forEach(k=>META['P3.'+k]={an:CSAI});
/* Lo definido en el propio formato (generador) manda sobre la base */
function meta(f,x){const m=Object.assign({},META[f.id+'.'+x.k]||{});if(x.an&&x.an.length)m.an=x.an;if(x.sug&&x.sug.length)m.sug=x.sug;if(x.ord)m.ord=1;if(x.q)m.q=x.q;return m}
const fname=aid=>{const a=AX.ath(aid);return a?a.name.split(' ')[0]:'el deportista'};
function anLabel(m,x,v){if(!m.an||v==null)return '';if(Array.isArray(m.an))return m.an[v-(x.min||0)]||'';return m.an[v]||''}
function lastVal(aid,f,x,m){
 const key=typeof m.last==='string'?m.last:x.k;
 const L=(AX.S.subs||[]).filter(s=>s.aid===aid&&s.v&&s.v[key]!=null).filter(s=>{const g=fmt(s.fid);const y=g&&g.fields.find(z=>z.k===key);return y&&(y.unit||'')===(x.unit||'')}).sort((a,b)=>(b.d+(b.t||'')).localeCompare(a.d+(a.t||'')));
 return L[0]?{v:L[0].v[key],d:L[0].d}:null}
/* Pregunta en lenguaje natural + cómo responder */
function question(f,x,aid){
 const m=meta(f,x),n=fname(aid);
 let q=m.q?(typeof m.q==='function'?m.q(n):m.q):x.t==='scale'?`¿En qué nivel está «${x.l.toLowerCase()}»?`:x.t==='number'?`¿Cuál es el valor de «${x.l.toLowerCase()}»?`:x.t==='date'?`¿${x.l}?`:x.t==='select'?`¿${x.l}?`:`Cuéntame: ${x.l.toLowerCase()}.`;
 let how='';
 if(x.t==='scale'){const lo=anLabel(m,x,x.min),hi=anLabel(m,x,x.max);how=m.sw?'Toca el color.':`Toca un valor de ${x.min}${lo?' ('+lo.toLowerCase()+')':''} a ${x.max}${hi?' ('+hi.toLowerCase()+')':''}.`}
 if(x.t==='number')how=`Usa la barra o escribe el número${x.unit?' en '+x.unit:''}.`;
 if(x.t==='select')how=m.ord?'Toca el punto de la barra que corresponda.':'Toca una opción.';
 if(x.t==='date')how='Toca una fecha rápida o dime, por ejemplo, «en 14 días».';
 if((x.t==='textarea'||x.t==='text')&&m.sug)how=`Te propongo lo más frecuente en ${f.area.toLowerCase()}: toca lo que aplique y luego «Usar», o dicta con tus palabras.`;
 else if(x.t==='textarea'||x.t==='text')how='Escribe o dicta con tus palabras.';
 return {q,how};
}
const hue=(m,x,v)=>{const t=(v-(x.min||0))/(((x.max||1)-(x.min||0))||1),g=m.pol==='lo'?1-t:t;return `hsl(${Math.round(8+g*82)} 92% 56%)`};
/* Control dinámico de un campo. mode: 'chat' (responde al tocar) | 'form' (guarda en borrador) */
function ctlHTML(f,x,v,mode,aid){
 const m=meta(f,x),k=esc(x.k),id='fm-ff-'+k,pk=val=>`data-act="fm_pk" data-id="${k}|${esc(String(val))}"`;
 if(x.t==='scale'){
  const span=x.max-x.min;
  if(m.sw){return `<div class="fm-sw">${m.sw.map((c,i)=>{const val=x.min+i;return `<button type="button" class="${v==val?'on':''}" style="background:${c}" ${pk(val)} aria-label="${val}"><b>${val}</b></button>`}).join('')}</div><div class="fm-cap">${v!=null?`<b>${esc(v)}</b> · ${esc(anLabel(m,x,+v))}`:'1 = muy clara · 8 = muy oscura'}</div>`}
  if(span>10){const val=v!=null?+v:Math.round((x.min+x.max)/2);const z=(m.zones||[]).find(z=>val>=z[0]&&val<=z[1]);
   return `<div class="fm-sl"><div class="fm-slh"><span class="v" id="${id}-o">${val}</span><span id="${id}-z" class="mut">${z?esc(z[2]):''}</span></div><input type="range" data-fk="${k}" data-z='${esc(JSON.stringify(m.zones||[]))}' id="${id}" min="${x.min}" max="${x.max}" step="1" value="${val}">
   ${m.zones?`<div class="fm-zones">${m.zones.map(z=>`<i style="flex:${z[1]-z[0]+1};background:${z[3]==='lo'?'var(--r)':z[3]==='hi'?'var(--l)':'#f5b324'}"></i>`).join('')}</div><small>${m.zones.map(z=>`<span>${z[0]}–${z[1]} ${esc(z[2])}</span>`).join('')}</small>`:`<small><span>${x.min}</span><span>${x.max}</span></small>`}
   ${mode==='chat'?`<button type="button" class="btn pri" data-act="fm_usenum" data-id="${k}" id="${id}-use">Registrar ${val}</button>`:''}</div>`}
  const vals=[];for(let i=x.min;i<=x.max;i++)vals.push(i);
  return `<div class="fm-scale" style="--n:${vals.length}">${vals.map(i=>{const lab=anLabel(m,x,i),show=Array.isArray(m.an)||!m.an||[x.min,x.max,Math.round((x.min+x.max)/2)].includes(i)||lab!==anLabel(m,x,i-1);return `<button type="button" class="${v==i?'on':''}" style="--c:${hue(m,x,i)}" ${pk(i)}><b>${i}</b>${lab&&vals.length<=6?`<small>${esc(lab)}</small>`:''}</button>`}).join('')}</div>
  <div class="fm-cap">${v!=null?`<b>${esc(v)}</b>${anLabel(m,x,+v)?' · '+esc(anLabel(m,x,+v)):''}`:m.an?`${x.min} = ${esc(anLabel(m,x,x.min))} · ${x.max} = ${esc(anLabel(m,x,x.max))}`:'Toca un valor'}</div>`;
 }
 if(x.t==='number'){
  const lv=m.last?lastVal(aid,f,x,m):null,from=m.from&&AX.ui.fm_chat?AX.ui.fm_chat.vals[m.from]:null;
  let nx=null;if(m.next){const L=(AX.S.subs||[]).filter(s=>s.aid===aid&&s.fid===f.id&&s.v&&s.v[x.k]!=null).map(s=>+s.v[x.k]);nx=L.length?Math.max(...L)+1:1}
  const lo=m.smin??x.min??0,hi=m.smax??x.max??100,step=m.step||1;
  const start=v!=null&&v!==''?+v:nx!=null?nx:lv?+lv.v:from!=null?+from:Math.round(((lo+hi)/2)/step)*step;
  const u=x.unit?esc(x.unit):'';
  return `<div class="fm-num"><div class="fm-numh"><button type="button" class="iconbtn" data-act="fm_nstep" data-id="${k}|-${step}" aria-label="Menos">−</button><input type="number" inputmode="decimal" id="${id}" data-fk="${k}" value="${start}" min="${x.min??''}" max="${x.max??''}" step="${step}"><span class="u">${u}</span><button type="button" class="iconbtn" data-act="fm_nstep" data-id="${k}|${step}" aria-label="Más">+</button></div>
  <input type="range" data-fk="${k}" id="${id}-r" min="${lo}" max="${hi}" step="${step}" value="${Math.min(hi,Math.max(lo,start))}"><small class="fm-mm"><span>${lo} ${u}</span><span>${hi} ${u}</span></small>
  ${m.quick?`<div class="fm-chips">${m.quick.map(q=>`<button type="button" class="chip" data-act="fm_nset" data-id="${k}|${q}">${q} ${u}</button>`).join('')}</div>`:''}
  ${lv?`<div class="note">Último registro: <b>${esc(fmtN(+lv.v))} ${u}</b> el ${esc(AX.fDate(lv.d))}. Ajusta desde ahí.</div>`:''}${nx!=null?`<div class="note">Sugerido: <b>${nx}</b>, la siguiente a la última registrada.</div>`:''}${from!=null&&!lv?`<div class="note">Partimos del valor anterior (${esc(fmtN(+from))} ${u}).</div>`:''}
  ${m.ref?`<div class="note">${ic('target')} ${esc(m.ref)}</div>`:''}<div class="fm-warn" id="${id}-w"></div>
  ${mode==='chat'?`<button type="button" class="btn pri" data-act="fm_usenum" data-id="${k}" id="${id}-use">Registrar ${esc(fmtN(start))} ${u}</button>`:''}</div>`;
 }
 if(x.t==='select'){
  if(m.ord||x.o.length>2&&/^Fase \d/.test(x.o[0])){const idx=x.o.indexOf(v);
   return `<div class="fm-steps" style="--n:${x.o.length}">${x.o.map((o,i)=>`<button type="button" class="${i<=idx?'done':''}${i===idx?' on':''}" ${pk(o)}><i></i><span>${esc(o)}</span></button>`).join('')}</div>
   <div class="fm-cap">${idx>=0?`<b>${esc(v)}</b>${m.desc&&m.desc[v]?' · '+esc(m.desc[v]):''}`:'Toca el punto que corresponda'}</div>`}
  return `<div class="fm-opts">${x.o.map(o=>`<button type="button" class="${v===o?'on':''}" ${pk(o)}><b>${esc(o)}</b>${m.desc&&m.desc[o]?`<small>${esc(m.desc[o])}</small>`:''}</button>`).join('')}</div>`;
 }
 if(x.t==='date'){
  const fut=/prox|retorno/.test(x.k),T=today();
  const q=fut?[['En 7 días',7],['En 14 días',14],['En 21 días',21],['En 1 mes',30]]:[['Hoy',0],['Ayer',-1]];
  return `<div class="fm-chips">${q.map(([l,d])=>{const dv=AX.addDays(T,d);return `<button type="button" class="chip${v===dv?' on':''}" ${pk(dv)}>${l}<small class="mut"> · ${esc(AX.fDate(dv))}</small></button>`}).join('')}</div>
  ${mode==='form'?`<input type="date" id="${id}" data-fk="${k}" value="${esc(v||'')}" class="fm-date">`:''}`;
 }
 /* texto */
 const st=AX.ui.fm_chat,pick=(st&&st.pick&&st.pick[x.k])||[];
 const lv=lastVal(aid,f,x,{});
 const on=s=>mode==='form'?String(v||'').includes(s):pick.includes(s);
 return `${m.sug?`<div class="fm-chips">${m.sug.map((s,i)=>`<button type="button" class="chip${on(s)?' on':''}" data-act="fm_tg" data-id="${k}|${i}">${on(s)?ic('check')+' ':''}${esc(s)}</button>`).join('')}</div>`:''}
 ${lv&&lv.d!==today()?`<button type="button" class="chip fm-last" data-act="fm_last" data-id="${k}">${ic('clock')} Repetir lo del ${esc(AX.fDate(lv.d))}: «${esc(String(lv.v).slice(0,60))}${String(lv.v).length>60?'…':''}»</button>`:''}
 ${mode==='form'?(x.t==='textarea'?`<textarea id="${id}" data-fk="${k}" rows="3" placeholder="Escribe, dicta o toca las sugerencias">${esc(v||'')}</textarea>`:`<input id="${id}" data-fk="${k}" value="${esc(v||'')}" placeholder="Escribe o toca una sugerencia">`)
 :pick.length?`<div class="acts"><button type="button" class="btn pri" data-act="fm_usesel" data-id="${k}">${ic('check')} Usar ${pick.length} seleccionada(s)</button></div>`:''}`;
}
const CTL_CSS=`
.fm-ctl{display:grid;gap:8px;padding:12px;border:1px solid color-mix(in srgb,var(--o) 35%,transparent);border-radius:16px;background:linear-gradient(180deg,color-mix(in srgb,var(--o) 8%,transparent),transparent 70%),var(--s1)}
.fm-ctl .fm-how{font-size:12.5px;color:var(--mut)}
.fm-scale{display:grid;grid-template-columns:repeat(var(--n),minmax(0,1fr));gap:6px}
.fm-scale button{display:grid;gap:2px;justify-items:center;padding:10px 2px 8px;border-radius:12px;border:1px solid var(--line);border-bottom:4px solid var(--c);background:var(--s2);color:var(--ink);cursor:pointer;min-height:48px;transition:transform .12s}
.fm-scale button b{font-family:var(--fd);font-size:24px;font-weight:400;line-height:1}
.fm-scale button small{font-size:10.5px;color:var(--mut);line-height:1.15;text-align:center}
.fm-scale button:hover{transform:translateY(-2px)}
.fm-scale button.on{background:var(--c);color:#111;border-color:var(--c);transform:translateY(-2px);box-shadow:0 6px 18px rgba(0,0,0,.4)}
.fm-scale button.on small{color:#111}
.fm-cap{font-size:13.5px;color:var(--mut)}.fm-cap b{color:var(--ink)}
.fm-sw{display:grid;grid-template-columns:repeat(8,minmax(0,1fr));gap:6px}
.fm-sw button{height:52px;border-radius:12px;border:2px solid transparent;cursor:pointer;color:#3a2a00;font-weight:800}
.fm-sw button.on{border-color:var(--o);box-shadow:0 0 0 3px color-mix(in srgb,var(--o) 40%,transparent);transform:translateY(-2px)}
.fm-zones{display:flex;gap:3px;height:6px}.fm-zones i{border-radius:4px;opacity:.85}
.fm-steps{display:grid;grid-template-columns:repeat(var(--n),minmax(0,1fr));position:relative;padding-top:4px}
.fm-steps:before{content:"";position:absolute;left:calc(50%/var(--n));right:calc(50%/var(--n));top:17px;height:4px;background:var(--line);border-radius:4px}
.fm-steps button{position:relative;display:grid;justify-items:center;gap:6px;background:none;border:0;color:var(--mut);cursor:pointer;padding:0 2px;font-size:12.5px;font-weight:600;text-align:center}
.fm-steps button i{width:26px;height:26px;border-radius:50%;background:var(--s2);border:3px solid var(--line);z-index:1;transition:.15s}
.fm-steps button.done i{background:var(--o);border-color:var(--o)}
.fm-steps button.done:not(.on) i{opacity:.55}
.fm-steps button.on{color:var(--ink)}.fm-steps button.on i{transform:scale(1.25);box-shadow:0 0 0 5px color-mix(in srgb,var(--o) 25%,transparent)}
.fm-steps button.done:after{content:"";position:absolute;top:13px;right:50%;width:100%;height:4px;background:var(--o);opacity:.55}
.fm-steps button:first-child:after{display:none}
.fm-opts{display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:6px}
.fm-opts button{display:grid;gap:2px;text-align:left;padding:10px 12px;border-radius:12px;border:1px solid var(--line);background:var(--s2);color:var(--ink);cursor:pointer;min-height:46px}
.fm-opts button small{color:var(--mut);font-size:11.5px;line-height:1.2}
.fm-opts button.on{border-color:var(--o);background:color-mix(in srgb,var(--o) 16%,transparent);box-shadow:inset 0 0 0 1px var(--o)}
.fm-num{display:grid;gap:8px}
.fm-numh{display:grid;grid-template-columns:44px minmax(0,1fr) auto 44px;gap:8px;align-items:center}
.fm-numh input{font-family:var(--fd);font-size:34px;text-align:center;background:var(--bg);color:var(--ink);border:1px solid var(--line);border-radius:12px;padding:4px 6px;width:100%}
.fm-numh .u{color:var(--mut);font-weight:700}
.fm-numh .iconbtn{font-size:22px;height:44px;width:44px}
.fm-num input[type=range]{width:100%;accent-color:var(--o);height:30px}
.fm-mm{display:flex;justify-content:space-between;color:var(--mut);font-size:11.5px;margin-top:-6px}
.fm-warn{font-size:12.5px;color:#f5b324}.fm-warn:empty{display:none}
.fm-chips{display:flex;flex-wrap:wrap;gap:6px}
.fm-chips .chip{min-height:38px}
.fm-last{border-style:dashed}
.fm-date{background:var(--bg);color:var(--ink);border:1px solid var(--line);border-radius:10px;padding:8px}
.fm-fl{display:grid;gap:8px;padding:12px 0;border-bottom:1px dashed var(--line)}
.fm-fl>b{font-size:14px}
.fm-fl textarea,.fm-fl>input:not([type=range]){width:100%;background:var(--bg);color:var(--ink);border:1px solid var(--line);border-radius:10px;padding:10px;font:inherit}.fm-fl .fm-how{font-size:12px;color:var(--mut)}
@media(max-width:520px){.fm-scale button small{display:none}.fm-steps button span{font-size:11px}}
`;
(function(){const s=document.createElement('style');s.textContent=CTL_CSS;document.head.appendChild(s)})();

/* ---------------- Asistente IA conversacional ---------------- */
const MONTHS=['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre'];
function parseDate(T,future){
 const t=today();
 if(/\bhoy\b/.test(T))return t;
 if(/\bmanana\b/.test(T))return AX.addDays(t,1);
 let m=T.match(/en (\d{1,3}) dias/);if(m)return AX.addDays(t,+m[1]);
 m=T.match(/(\d{1,2}) de (enero|febrero|marzo|abril|mayo|junio|julio|agosto|septiembre|octubre|noviembre|diciembre)(?: de (\d{4}))?/);
 const mk=(y,mo,d)=>{let s=y+'-'+String(mo).padStart(2,'0')+'-'+String(d).padStart(2,'0');if(future&&s<AX.addDays(t,-31))s=(+y+1)+s.slice(4);return s};
 if(m)return mk(m[3]||t.slice(0,4),MONTHS.indexOf(m[2])+1,+m[1]);
 m=T.match(/\b(\d{1,2})\/(\d{1,2})(?:\/(\d{2,4}))?/);
 if(m&&+m[2]>=1&&+m[2]<=12&&+m[1]>=1&&+m[1]<=31){let y=m[3]?(m[3].length===2?'20'+m[3]:m[3]):t.slice(0,4);return mk(y,+m[2],+m[1])}
 return null;
}
const kwsOf=x=>(x.kw&&x.kw.length?x.kw:N(x.l).split(/[^a-z]+/).filter(w=>w.length>=4&&!['para','como','antes','desde'].includes(w))).map(N);
const optKey=o=>N(o).split('(')[0].trim();
function matchSelect(x,T,adjOnly){
 const opts=x.o||[],kws=kwsOf(x);let best=null;
 // adyacencia palabra clave ↔ opción
 for(const kw of kws){for(const o of opts){const ok=reEsc(optKey(o));const a=new RegExp(reEsc(kw)+'[^.;]{0,16}?\\b'+ok+'\\b'),b=new RegExp('\\b'+ok+'\\b[^.;,]{0,7}'+reEsc(kw));if(a.test(T)||b.test(T)){if(!best||optKey(o).length>optKey(best).length)best=o}}}
 if(best||adjOnly)return best;
 for(const o of opts){const ok=optKey(o);if(ok.length>=4&&new RegExp('\\b'+reEsc(ok)+'\\b').test(T)){if(!best||ok.length>optKey(best).length)best=o}}
 return best;
}
function extract(T,raw,f,st,got){
 f.fields.forEach(x=>{
  if(x.t==='calc'||st.vals[x.k]!=null||got[x.k]!==undefined)return;
  const kws=kwsOf(x);
  if(x.t==='number'||x.t==='scale'){for(const kw of kws){const m=T.match(new RegExp(reEsc(kw)+'[^0-9,.;]{0,16}?(\\d+(?:[.,]\\d+)?)'));if(m){got[x.k]=num(m[1]);break}}}
  else if(x.t==='select'){const o=matchSelect(x,T,false);if(o)got[x.k]=o}
  else if(x.t==='date'){for(const kw of kws){const i=T.indexOf(kw);if(i>=0){const d=parseDate(T.slice(i,i+45),/prox|retorno/.test(x.k));if(d){got[x.k]=d;break}}}}
  else{for(const kw of kws){const m=new RegExp(reEsc(kw)+'[^:.]{0,25}:\\s*([^.;]+)').exec(T);if(m){const st0=m.index+m[0].length-m[1].length;const sv=raw.slice(st0,st0+m[1].length).trim();got[x.k]=sv.charAt(0).toUpperCase()+sv.slice(1);break}}}
 });
}
function direct(x,raw,T,other){
 if(x.t==='number'||x.t==='scale'){if(other)return null;const m=T.match(/(\d+(?:[.,]\d+)?)/);return m?num(m[1]):null}
 if(x.t==='select'){const o=matchSelect(x,T,false);if(o)return o;const short=(x.o||[]).find(o=>new RegExp('^\\s*'+reEsc(optKey(o))+'\\b').test(T));if(short)return short;const n=T.match(/^\s*(\d)\s*$/);return n&&x.o[+n[1]-1]||null}
 if(x.t==='date')return parseDate(T,/prox|retorno/.test(x.k));
 if(other)return null;const v=raw.trim();return v||null;
}
const DICT={
 P1:'Motivo de consulta: ansiedad antes de los partidos y bloqueo en tiros libres. Antecedentes: sin antecedentes relevantes. Contexto: buen rendimiento escolar, cambios familiares recientes. Motivación 4, autoconfianza 3, manejo del error evitativo, riesgo no. Impresión: ansiedad competitiva moderada, sin riesgo. Estado apto con seguimiento. Recomendación: dar retroalimentación individual, no en público.',
 P2:'Sesión número 6. Temas: manejo del error después de fallar tiros. Técnica visualización. Avance 4. Tareas: rutina de respiración antes de cada tiro libre. Próxima cita 20 de diciembre. Asistió sí. Pautas: recordarle la rutina antes de los tiros libres.',
 P3:'Preocupa 3, dudo 3, concentración 2, tensión 3, estómago 2, corazón 3, confío 2, seguro 2, metas 3, ánimo 3.',
 N1:'Peso 48,6 kilos, talla 162 centímetros, pliegue tricipital 11, subescapular 8, cintura 64. Maduración peri PHV. Alergias: ninguna conocida. Cribado sin riesgo. Estado adecuado.',
 N2:'Alimentos: arepa con huevo y chocolate al desayuno, arroz con pollo al almuerzo, pan en la tarde y pasta en la cena. Calorías 2350, carbohidratos 310, proteína 85, grasa 70, agua 1500. Pre entreno no.',
 N3:'Peso antes 50,2, después 49,3, duración 90 minutos, tomó 600 mililitros, orina 5.',
 N4:'Pesó 48,2. No era buscada, pérdida no intencional. Adherencia 3, se salta la merienda. Síntomas ninguno. Ajustes: agregar pre entreno de banano con yogur y 500 ml extra de agua. Próxima cita 20 de diciembre. Cribado sí, en consulta.',
 F1:'Antecedentes: esguince de tobillo derecho hace un año. Tobillo 38 grados, cadera 42 grados, FMS 15, asimetría 6, salto 31, dolor 2. Hallazgos: leve déficit de control en aterrizaje unipodal. Aptitud apto. Restricciones: ninguna, propiocepción preventiva.',
 F2:'Mecanismo no contacto, al caer de un rebote. Región tobillo. Gravedad moderada. Dolor 6. Diagnóstico: esguince grado II de ligamento lateral externo. Remisión sí. Retorno 28 de diciembre. Fase 2. Restricciones: sin saltos ni carrera por 10 días.',
 PF1:'Sesión táctica, duración 90 minutos, RPE 7.',
 PF2:'Durmió 7 horas, calidad 3, fatiga 2, dolor 3, estrés 2, ánimo 3. Comentario: semana de exámenes.'
};
const SAMPTXT={motivo:'Dificultad para concentrarse en partidos cerrados',antecedentes:'Sin antecedentes relevantes',contexto:'Vive con la madre y un hermano; buen rendimiento escolar',impresion:'Recursos de afrontamiento adecuados',recos:'Reforzar logros en público y corregir en privado',temas:'Confianza después de errores',tareas:'Diario de tres logros por entrenamiento',pautas:'Usar palabras clave positivas en los tiempos muertos',alimentos:'Desayuno: huevos y arepa; almuerzo: arroz, frijol y carne; cena: pasta con pollo',alergias:'Ninguna conocida',ajustes:'Aumentar fruta pre-entreno',hallazgos:'Sin hallazgos relevantes',restr:'Ninguna',dx:'Contusión leve',coment:'Todo bien'};
function sampleAnswer(x){
 if(x.t==='number'){const mid=x.min!=null&&x.max!=null?(x.min+x.max)/2:10;const v=x.unit==='kg'?48.5:x.unit==='cm'?(x.k==='cintura'?64:x.k==='cmj'?30:160):x.unit==='min'?75:x.unit==='ml'?500:x.unit==='h'?8:Math.round(mid);return String(v).replace('.',',')+(x.unit?' '+x.unit:'')}
 if(x.t==='scale')return String(Math.round(((x.min||1)+(x.max||5))/2+0.4));
 if(x.t==='select')return x.o[x.o.length>2?1:0];
 if(x.t==='date')return /prox|retorno/.test(x.k)?'en 14 días':'hoy';
 return SAMPTXT[x.k]||'Sin novedad relevante';
}
const inputFields=f=>f.fields.filter(x=>x.t!=='calc');
function chatHTML(){
 const st=AX.ui.fm_chat,f=fmt(st.fid),a=AX.ath(st.aid)||{name:st.aid};
 const tot=inputFields(f).length,done=inputFields(f).filter(x=>st.vals[x.k]!=null).length;
 const cx=st.cur&&!st.summary?f.fields.find(y=>y.k===st.cur):null,qq=cx?question(f,cx,st.aid):null;
 const body=st.mode==='form'?formModeHTML(f,st):`<div class="chat fm-chat" id="fm-chat">${st.msgs.map(m=>`<div class="msg ${m.who}">${m.html}</div>`).join('')}</div>
 ${cx?`<div class="fm-ctl"><div class="fm-how">${esc(qq.how)}</div>${ctlHTML(f,cx,null,'chat',st.aid)}</div>`:''}
 ${st.summary?'':`<div class="chatbar"><button class="iconbtn" data-act="fm_mic" title="Dictar (simulado)" aria-label="Dictar">${st.listening?'<span class="fm-wave"><i></i><i></i><i></i><i></i><i></i></span>':ic('mic')}</button><input id="fm-in" placeholder="${st.listening?'Escuchando…':'Escribe o dicta la respuesta'}" autocomplete="off"><button class="btn pri" data-act="fm_send">${ic('send')}</button></div>
 <div class="acts"><button class="btn sm ghost" data-act="fm_skip">Saltar campo</button><button class="btn sm ghost" data-act="fm_fixlist">Corregir</button><button class="btn sm ghost" data-act="fm_mode">Modo formulario</button></div>`}`;
 return `<div style="display:grid;gap:10px"><div class="fm-ih"><span class="who" style="display:flex;gap:10px;align-items:center">${AX.av(a.id||st.aid,a.name)}<span><b>${esc(a.name)}</b><br><small class="mut">${esc(f.name)} · ${esc(f.area)} · versión ${f.ver||1}</small></span></span>${AX.badge('Asistente IA','pri')}</div>
 <div class="fm-prog"><span class="num">${done}/${tot}</span><div class="track xp"><i style="width:${tot?done/tot*100:0}%"></i></div><span>campos</span></div>${body}</div>`;
}
function paint(){const box=$('#fm-box');if(!box)return;const prevIn=$('#fm-in')?$('#fm-in').value:'';const sc=box.parentElement;const top=sc?sc.scrollTop:0;
 box.innerHTML=chatHTML();if(sc)sc.scrollTop=top;const c=$('#fm-chat');if(c)c.scrollTop=c.scrollHeight;const i=$('#fm-in');
 if(i){i.value=prevIn;i.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();AX.A.fm_send()}})}
 box.oninput=e=>ctlSync(e.target);box.onchange=e=>ctlSync(e.target);}
function ctlSync(el){const k=el&&el.dataset&&el.dataset.fk;if(!k)return;const st=AX.ui.fm_chat;if(!st)return;const f=fmt(st.fid),x=f.fields.find(y=>y.k===k);if(!x)return;
 const id='fm-ff-'+k,n=document.getElementById(id),r=document.getElementById(id+'-r'),v=el.value;
 if(x.t==='number'){if(el===r&&n)n.value=v;if(el===n&&r&&v!=='')r.value=v;const val=num(v);const w=document.getElementById(id+'-w');if(w)w.textContent=isNaN(val)?'':(x.min!=null&&val<x.min)||(x.max!=null&&val>x.max)?'Fuera del rango permitido ('+x.min+'–'+x.max+' '+(x.unit||'')+')':'';
  const u=document.getElementById(id+'-use');if(u)u.textContent='Registrar '+(isNaN(val)?'':fmtN(val))+' '+(x.unit||'')}
 if(x.t==='scale'){const o=document.getElementById(id+'-o');if(o)o.textContent=v;const zs=JSON.parse(el.dataset.z||'[]'),z=zs.find(z=>+v>=z[0]&&+v<=z[1]),zz=document.getElementById(id+'-z');if(zz)zz.textContent=z?z[2]:'';const u=document.getElementById(id+'-use');if(u)u.textContent='Registrar '+v}
 if(st.mode==='form'){st.draft=st.draft||{};st.draft[k]=(x.t==='number'||x.t==='scale')?(v===''?null:num(v)):v}}
const say=(who,html)=>AX.ui.fm_chat.msgs.push({who,html});
function nextField(){const st=AX.ui.fm_chat,f=fmt(st.fid);return inputFields(f).find(x=>st.vals[x.k]==null&&!st.skipped.includes(x.k))}
function askText(x){
 const st=AX.ui.fm_chat,f=fmt(st.fid),qq=question(f,x,st.aid);
 let h=(x.s?ic('lock')+' ':'')+'<b>'+esc(qq.q)+'</b>';
 if(x.t==='number'&&x.unit)h+=' <small class="mut">('+esc(x.unit)+')</small>';
 if(x.s)h+='<br><small class="mut">Dato sensible: no lo verá el entrenador.</small>';
 if(x.opt)h+='<br><small class="mut">Opcional: puedes saltarlo.</small>';
 return h;
}
function askNext(){
 const st=AX.ui.fm_chat,x=nextField();
 if(!x){st.cur=null;return summary()}
 st.cur=x.k;say('ai',['Ahora: ','Sigamos con ','Dime '][st.msgs.length%3]+askText(x));
}
function summary(){
 const st=AX.ui.fm_chat,f=fmt(st.fid);computeCalcs(f,st.vals,st.aid,AX.S,null);st.summary=true;
 const all=f.fields.map(x=>`<div class="fm-row"><span>${x.s?ic('lock')+' ':''}${esc(x.l)}</span><b>${showVal(x,st.vals[x.k])}</b></div>`).join('');
 const rc=f.fields.filter(x=>x.rc).map(x=>`<div class="fm-row"><span>${esc(x.l)}</span><b>${showVal(x,st.vals[x.k])}</b></div>`).join('')||'<p class="note">Este formato no comparte resumen con el entrenador.</p>';
 say('ai',`Listo. Revisa antes de guardar: no guardo nada sin tu confirmación.<div class="fm-sum"><div><b>Registro completo</b>${all}</div><div><b>Lo que verá el entrenador</b>${rc}<p class="note">Los campos con candado quedan cifrados y solo los ve quien tenga acceso completo.</p></div></div><div class="acts" style="margin-top:10px"><button class="btn pri" data-act="fm_save">${ic('check')} Confirmar y guardar</button><button class="btn" data-act="fm_fixlist">Corregir un campo</button></div>`);
}
function startChat(aid,fid,mode){
 const f=fmt(fid),a=AX.ath(aid),u=AX.user&&AX.user()||{name:''};
 const vals={};f.fields.forEach(x=>{if(x.auto&&x.t==='date')vals[x.k]=today()});
 AX.ui.fm_chat={aid,fid,vals,msgs:[],skipped:[],cur:null,mode:mode||'chat',summary:false,listening:false};
 say('ai',`Hola, ${esc((u.name||'').split(' ')[0])}. Vamos a llenar <b>${esc(f.name)}</b> de <b>${esc(a?a.name:aid)}</b>. ${esc(f.desc||'')}<br>Puedes dictar todo de una vez o responder lo que te pregunte. Los campos con ${ic('lock')} son sensibles.`);
 askNext();
}
function openAssistant(aid,fid){
 const f=fmt(fid),a=AX.ath(aid);if(!f){AX.toast('Formato no encontrado');return}
 const acc=fmtAccess(fid);if(acc!=='fill'){AX.toast('No tienes permiso para llenar este formato');return}
 const ck=AREA_KEY[f.area];if(a&&(a.consents||a.cons)&&ck&&(a.consents||a.cons)[ck]===false){AX.openModal('Sin consentimiento vigente',`<div class="locked">No hay consentimiento vigente del acudiente para ${esc(f.area)}. No se puede capturar información de este formato hasta que se renueve.</div>`);return}
 startChat(aid,fid);
 AX.openModal('Asistente IA · '+f.name,'<div id="fm-box"></div>');paint();
}
AX.openAssistant=openAssistant;

function processText(raw){
 const st=AX.ui.fm_chat,f=fmt(st.fid),T=N(raw),got={},bad=[];
 extract(T,raw,f,st,got);
 const cur=f.fields.find(x=>x.k===st.cur);
 if(cur&&got[cur.k]===undefined&&st.vals[cur.k]==null){const v=direct(cur,raw,T,Object.keys(got).length>0);if(v!=null)got[cur.k]=v}
 Object.keys(got).forEach(k=>{const x=f.fields.find(y=>y.k===k);const v=got[k];if((x.t==='number'||x.t==='scale')&&((x.min!=null&&v<x.min)||(x.max!=null&&v>x.max))){bad.push(`<b>${esc(x.l)}</b>: ${esc(fmtN(v))}${x.unit?' '+esc(x.unit):''} está fuera de rango (${x.min}–${x.max}). ¿Lo revisas?`);delete got[k]}});
report(got,bad,cur);
}
function report(got,bad,cur){
 const st=AX.ui.fm_chat,f=fmt(st.fid);
 Object.assign(st.vals,got);
 const before={};f.fields.filter(x=>x.t==='calc').forEach(x=>before[x.k]=st.vals[x.k]);
 computeCalcs(f,st.vals,st.aid,AX.S,null);
 const parts=Object.keys(got).map(k=>{const x=f.fields.find(y=>y.k===k);return esc(x.l.toLowerCase())+' '+showVal(x,got[k])});
 const calcs=f.fields.filter(x=>x.t==='calc'&&st.vals[x.k]!=null&&st.vals[x.k]!==before[x.k]).map(x=>esc(x.l)+' '+showVal(x,st.vals[x.k]));
 let msg='';
 if(parts.length)msg+='Registro '+parts.join(', ')+'.';
 if(calcs.length)msg+='<br>Calculo: '+calcs.join(' · ')+'.';
 if(st.vals.var!=null&&got.peso!=null&&st.vals.var<0)msg+='<br>La variación respecto a la línea base es '+esc(fmtN(st.vals.var))+'%.';
 if(bad.length)msg+=(msg?'<br>':'')+bad.join('<br>');
 if(!parts.length&&!bad.length&&cur)msg='No logré identificar un valor para <b>'+esc(cur.l)+'</b>. '+(cur.t==='select'?'Elige una opción: '+cur.o.map(esc).join(', ')+'.':'¿Me lo repites?');
 say('ai',msg||'Entendido.');
 if(parts.length||!cur)askNext();else if(bad.length&&cur){/* vuelve a preguntar el mismo */}
}
AX._fmDry=(aid,fid,text)=>{startChat(aid,fid);processText(text);const st=AX.ui.fm_chat;AX.ui.fm_chat=null;return {vals:st.vals,next:st.cur,msgs:st.msgs.map(m=>m.html)}};
AX.A.fm_assist=id=>{const [aid,fid]=String(id).split('|');openAssistant(aid,fid)};
AX.A.fm_send=()=>{const i=$('#fm-in');if(!i)return;const t=i.value.trim();if(!t)return;say('me',esc(t));i.value='';processText(t);paint()};
AX.A.fm_mic=()=>{
 const st=AX.ui.fm_chat;if(!st||st.listening||st.summary)return;
 const f=fmt(st.fid),filled=inputFields(f).filter(x=>st.vals[x.k]!=null&&!x.auto).length,cur=f.fields.find(x=>x.k===st.cur);
 const text=filled===0&&DICT[f.id]?DICT[f.id]:cur?sampleAnswer(cur):'';
 if(!text)return;st.listening=true;paint();
 setTimeout(()=>{if(AX.ui.fm_chat!==st)return;st.listening=false;paint();const i=$('#fm-in');if(!i)return;let n=0;const tm=setInterval(()=>{if(!document.body.contains(i)){clearInterval(tm);return}n+=4;i.value=text.slice(0,n);if(n>=text.length){clearInterval(tm);AX.A.fm_send()}},14)},1100);
};
AX.A.fm_skip=()=>{const st=AX.ui.fm_chat;if(!st)return;const f=fmt(st.fid),x=f.fields.find(y=>y.k===st.cur);if(!x)return;if(!x.opt){say('ai','<b>'+esc(x.l)+'</b> es obligatorio en este formato; no puedo saltarlo.');paint();return}st.skipped.push(x.k);say('ai','Dejo <b>'+esc(x.l)+'</b> en blanco.');askNext();paint()};
AX.A.fm_fixlist=()=>{const st=AX.ui.fm_chat;if(!st)return;const f=fmt(st.fid);const filled=inputFields(f).filter(x=>st.vals[x.k]!=null);if(!filled.length){say('ai','Aún no hay campos para corregir.');paint();return}say('ai','¿Qué campo corrijo?<div class="fm-fixes">'+filled.map(x=>`<button class="chip" data-act="fm_fix" data-id="${esc(x.k)}">${esc(x.l)}</button>`).join('')+'</div>');paint()};
AX.A.fm_fix=k=>{const st=AX.ui.fm_chat;if(!st)return;const f=fmt(st.fid),x=f.fields.find(y=>y.k===k);if(!x)return;st.vals[k]=null;st.summary=false;st.skipped=st.skipped.filter(s=>s!==k);computeCalcs(f,st.vals,st.aid,AX.S,null);st.cur=k;say('ai','Corrijamos: '+askText(x));paint()};
AX.A.fm_mode=()=>{const st=AX.ui.fm_chat;if(!st)return;st.mode=st.mode==='form'?'chat':'form';st.draft=st.mode==='form'?Object.assign({},st.vals):null;paint()};
function formModeHTML(f,st){
 st.draft=st.draft||Object.assign({},st.vals);
 return `<div id="fm-form" style="display:grid;gap:0">${inputFields(f).map(x=>{const qq=question(f,x,st.aid);
  return `<div class="fm-fl"><b>${x.s?ic('lock')+' ':''}${esc(x.l)}${x.unit?' <small class="mut">('+esc(x.unit)+')</small>':''}${x.opt?' <small class="mut">opcional</small>':''}</b><span class="fm-how">${esc(qq.q)} ${esc(qq.how)}</span>${ctlHTML(f,x,st.draft[x.k],'form',st.aid)}</div>`}).join('')}
 <p class="err" id="fm-ferr" style="color:var(--r)"></p><div class="acts"><button type="button" class="btn" data-act="fm_mode">Volver al chat</button><button type="button" class="btn pri" data-act="fm_formok">Revisar</button></div></div>`;
}
AX.A.fm_formok=()=>{const st=AX.ui.fm_chat,f=fmt(st.fid);document.querySelectorAll('#fm-form [data-fk]').forEach(el=>{if(!/-r$/.test(el.id))ctlSync(el)});const d=st.draft||{};const v={};let err='';
 inputFields(f).forEach(x=>{let val=d[x.k];if(val==null||val===''){if(!x.opt&&!err)err='Falta: '+x.l;v[x.k]=null;return}if(x.t==='number'||x.t==='scale'){val=num(val);if((x.min!=null&&val<x.min)||(x.max!=null&&val>x.max)){if(!err)err=x.l+' fuera de rango ('+x.min+'–'+x.max+')'}}v[x.k]=val});
 if(err){$('#fm-ferr').textContent=err;return}
 Object.assign(st.vals,v);st.mode='chat';st.summary=false;st.draft=null;say('me','(Formulario manual completado)');summary();paint()};
/* acciones de los controles */
function commit(k,val,label){const st=AX.ui.fm_chat;if(!st)return;const f=fmt(st.fid),x=f.fields.find(y=>y.k===k);if(!x)return;
 if(st.mode==='form'){st.draft=st.draft||{};st.draft[k]=val;paint();return}
 if((x.t==='number'||x.t==='scale')&&((x.min!=null&&val<x.min)||(x.max!=null&&val>x.max))){say('ai',`<b>${esc(x.l)}</b>: ${esc(fmtN(val))} está fuera de rango (${x.min}–${x.max}). ¿Lo revisas?`);paint();return}
 say('me',esc(label!=null?label:String(val)));st.vals[k]=null;report({[k]:val},[],x);if(st.pick)delete st.pick[k];paint()}
AX.A.fm_pk=id=>{const i=id.indexOf('|'),k=id.slice(0,i),raw=id.slice(i+1);const st=AX.ui.fm_chat;if(!st)return;const f=fmt(st.fid),x=f.fields.find(y=>y.k===k);if(!x)return;
 let val=raw,label=raw;if(x.t==='scale'){val=+raw;const a=anLabel(meta(f,x),x,val);label=raw+(a?' · '+a:'')}if(x.t==='date')label=AX.fDate(raw);commit(k,val,label)};
AX.A.fm_usenum=k=>{const st=AX.ui.fm_chat;if(!st)return;const f=fmt(st.fid),x=f.fields.find(y=>y.k===k);const el=document.getElementById('fm-ff-'+k);if(!el||el.value==='')return;const v=num(el.value);if(isNaN(v))return;const a=x.t==='scale'?anLabel(meta(f,x),x,v):'';commit(k,v,fmtN(v)+(x.unit?' '+x.unit:'')+(a?' · '+a:''))};
AX.A.fm_nstep=id=>{const [k,d]=id.split('|');const el=document.getElementById('fm-ff-'+k);if(!el)return;const st=+d,v=(num(el.value)||0)+st;const dec=String(Math.abs(st)).split('.')[1];el.value=dec?v.toFixed(dec.length):String(v);ctlSync(el)};
AX.A.fm_nset=id=>{const [k,v]=id.split('|');const el=document.getElementById('fm-ff-'+k);if(!el)return;el.value=v;ctlSync(el);const st=AX.ui.fm_chat;if(st&&st.mode!=='form')AX.A.fm_usenum(k)};
AX.A.fm_tg=id=>{const [k,i]=id.split('|');const st=AX.ui.fm_chat;if(!st)return;const f=fmt(st.fid),x=f.fields.find(y=>y.k===k),sug=meta(f,x).sug||[],s=sug[+i];if(!s)return;
 if(st.mode==='form'){st.draft=st.draft||{};const el=document.getElementById('fm-ff-'+k);let t=el?el.value:(st.draft[k]||'');const parts=t.split(/;\s*/).map(z=>z.trim()).filter(Boolean);const j=parts.indexOf(s);if(j>=0)parts.splice(j,1);else parts.push(s);st.draft[k]=parts.join('; ');paint();return}
 st.pick=st.pick||{};const L=st.pick[k]||(st.pick[k]=[]);const j=L.indexOf(s);if(j>=0)L.splice(j,1);else L.push(s);paint()};
AX.A.fm_usesel=k=>{const st=AX.ui.fm_chat;if(!st||!st.pick||!st.pick[k])return;const i=$('#fm-in'),extra=i&&i.value.trim();const t=st.pick[k].concat(extra?[extra]:[]).join('; ');if(i)i.value='';commit(k,t,t)};
AX.A.fm_last=k=>{const st=AX.ui.fm_chat;if(!st)return;const f=fmt(st.fid),x=f.fields.find(y=>y.k===k),lv=lastVal(st.aid,f,x,{});if(!lv)return;commit(k,lv.v,String(lv.v))};
AX.A.fm_save=()=>{
 const st=AX.ui.fm_chat;if(!st)return;const f=fmt(st.fid),u=AX.user&&AX.user()||{name:'—'};
 const sub={id:AX.uid('SB'),aid:st.aid,fid:st.fid,ver:f.ver||1,d:(st.vals.fecha)||today(),t:AX.now(),by:u.name,byEmail:u.email,src:st.msgs.some(m=>m.html==='(Formulario manual completado)')?'manual':'ia',v:Object.assign({},st.vals)};
 computeCalcs(f,sub.v,sub.aid,AX.S,sub.id);
 AX.S.subs.push(sub);
 const al=evalAlerts(sub,AX.S);const a=AX.ath(sub.aid),nm=a?a.name:sub.aid;
 al.forEach(x=>{AX.S.wAlerts.push(x);AX.alertTo('staff',x.lvl+' · '+nm+': '+(x.coach||('alerta de '+x.area+' para el profesional')))});
 AX.log('Registró «'+f.name+'» de '+nm+(sub.src==='ia'?' con asistente IA':' (formulario)'));
 AX.ui.fm_chat=null;AX.closeModal();AX.save();AX.render();
 AX.toast('Registro guardado'+(al.length?' · '+al.length+' alerta'+(al.length>1?'s':'')+' generada'+(al.length>1?'s':''):''));
};
AX.A.fm_hist=id=>{const [aid,fid,r]=String(id).split('|');const f=fmt(fid),acc=fmtAccess(fid,r===AX.role()?undefined:r);const a=AX.ath(aid);
 const L=(AX.S.subs||[]).filter(s=>s.aid===aid&&s.fid===fid).sort((x,y)=>y.d.localeCompare(x.d));
 AX.openModal(f.name+' · '+(a?a.name:aid),`<div class="list">${L.map(s=>`<div class="fm-item"><div class="note">${esc(AX.fDate(s.d))} · ${esc(s.by)}${s.src==='ia'?' · '+AX.badge('IA','pri'):''}</div>${fieldRows(f,s,acc)}</div>`).join('')}</div>`)};
AX.A.fm_view=id=>{const s=(AX.S.subs||[]).find(x=>x.id===id);if(!s)return;const f=fmt(s.fid),a=AX.ath(s.aid),acc=fmtAccess(s.fid);if(acc==='none')return;
 AX.openModal(f.name,`<p class="note">${esc(a?a.name:s.aid)} · ${esc(AX.fDate(s.d))} · ${esc(s.by)}</p>${fieldRows(f,s,acc)}`)};

/* ---------------- Vista Bienestar ---------------- */
function athletesForPicker(){const L=AX.visibleAthletes?AX.visibleAthletes():(AX.S.athletes||[]);return L}
function canFillAny(){return (AX.S.formats||[]).some(f=>fmtAccess(f.id)==='fill')}
AX.V.wellness=()=>{
 const S=AX.S,tab=AX.ui.fm_tab||'reg',r=AX.role();
 const vis=(S.subs||[]).filter(s=>fmtAccess(s.fid)!=='none');
 const month=today().slice(0,7),mine=vis.filter(s=>s.d.slice(0,7)===month);
 const open=(S.wAlerts||[]).filter(a=>!a.acc&&canSeeAlert(a));
 let body='';
 if(tab==='reg')body=regTab(vis);
 if(tab==='al')body=alTab();
 if(tab==='fmt')body=fmtTab();
 if(tab==='mig')body=migTab();
 return AX.head('Bienestar','Formatos del club llenados con asistente IA. Solo ves lo que tu rol permite; cada consulta a datos sensibles queda en auditoría.',canFillAny()?`<button class="btn pri" data-act="fm_new">${ic('mic')} Nuevo registro con IA</button>`:'')+
 `<div class="kpis">${AX.kpi('Registros este mes',mine.length,'visibles para tu rol','o')}${AX.kpi('Llenados con IA',(vis.length?Math.round(vis.filter(s=>s.src==='ia').length/vis.length*100):0)+'%','con confirmación humana','l')}${AX.kpi('Alertas abiertas',open.length,'aceptar en menos de 24 h','b')}${AX.kpi('Formatos',(S.formats||[]).length,'versionados')}</div>
 <div class="tabs">${[['reg','Registros'],['al','Alertas'],['fmt','Generador de formatos'],['mig','Migrar con IA']].map(([k,l])=>`<button class="${k===tab?'on':''}" data-act="fm_tab" data-id="${k}">${l}${k==='al'&&open.length?' ('+open.length+')':''}</button>`).join('')}</div>${body}`;
};
function regTab(vis){
 const fl=AX.ui.fm_f||(AX.ui.fm_f={area:'',aid:''});
 const L=vis.filter(s=>{const f=fmt(s.fid);return f&&(!fl.area||f.area===fl.area)&&(!fl.aid||s.aid===fl.aid)}).sort((a,b)=>(b.d+(b.t||'')).localeCompare(a.d+(a.t||'')));
 const aths=athletesForPicker();
 return `<div class="filters" style="display:flex;gap:8px;flex-wrap:wrap"><select id="fm-fa" class="btn"><option value="">Todas las áreas</option>${AREAS.map(a=>`<option${fl.area===a?' selected':''}>${esc(a)}</option>`).join('')}</select><select id="fm-fd" class="btn"><option value="">Todos los deportistas</option>${aths.map(a=>`<option value="${esc(a.id)}"${fl.aid===a.id?' selected':''}>${esc(a.name)}</option>`).join('')}</select></div>
 ${L.length?`<div class="g2">${L.slice(0,40).map(s=>{const f=fmt(s.fid),a=AX.ath(s.aid),acc=fmtAccess(s.fid);return `<div class="card ${AREA_COLOR[f.area]||'c-b'}"><div class="fm-ih"><span><b>${esc(f.name)}</b><br><small class="mut">${esc(a?a.name:s.aid)} · ${esc(AX.fDate(s.d))} · ${esc(s.by)}</small></span><span class="acts">${s.src==='ia'?AX.badge('IA','pri'):''}${acc==='rc'?AX.badge('Resumen','blue'):''}</span></div>${fieldRows(f,s,acc,5)}<div class="acts"><button class="btn sm" data-act="fm_view" data-id="${esc(s.id)}">${ic('eye')} Ver</button>${acc==='fill'?`<button class="btn sm ghost" data-act="fm_assist" data-id="${esc(s.aid)}|${esc(s.fid)}">Nuevo seguimiento</button>`:''}</div></div>`}).join('')}</div>`:'<div class="empty">No hay registros visibles con estos filtros.</div>'}`;
}
function alTab(){
 const r=AX.role(),L=(AX.S.wAlerts||[]).map(a=>({a,txt:canSeeAlert(a)})).filter(x=>x.txt).sort((x,y)=>(y.a.d).localeCompare(x.a.d));
 if(!L.length)return '<div class="empty">Sin alertas visibles para tu rol.</div>';
 const lim=AX.addDays(today(),-1);
 return `<div class="card c-r"><div class="list">${L.map(({a,txt})=>{const ath=AX.ath(a.aid),late=!a.acc&&a.d<lim;const mineArea=r==='super'||({psy:'Psicología',nut:'Nutrición',fis:'Fisioterapia',pf:'Preparación física'})[r]===a.area||['coord','dir'].includes(r);
  return `<div class="li"><span>${AX.badge(a.lvl,a.lvl==='Crítica'||a.lvl==='Alta'?'bad':'warn')} <b>${esc(ath?ath.name:a.aid)}</b> · ${esc(txt)}<br><small class="mut">${esc(a.area)} · ${esc(AX.fDate(a.d))}${a.acc?' · aceptada por '+esc(a.acc.by):''}</small></span><span class="acts">${a.acc?AX.badge('Atendida','lime'):late?AX.badge('Más de 24 h','bad'):AX.badge('Pendiente','warn')}${!a.acc&&mineArea?`<button class="btn sm lime" data-act="fm_acc" data-id="${esc(a.id)}">Aceptar</button>`:''}</span></div>`}).join('')}</div><p class="note">Las alertas críticas exigen que un profesional las acepte en menos de 24 horas. El entrenador solo ve la indicación operativa, nunca el detalle clínico.</p></div>`;
}
AX.A.fm_acc=id=>{const a=(AX.S.wAlerts||[]).find(x=>x.id===id);if(!a)return;const u=AX.user()||{name:'—'};a.acc={by:u.name,at:today()+' '+AX.now()};AX.log('Aceptó alerta de '+a.area+' ('+a.lvl+')');AX.save();AX.render();AX.toast('Alerta aceptada')};
AX.A.fm_tab=k=>{AX.ui.fm_tab=k;AX.render()};
AX.A.fm_new=()=>{
 const aths=athletesForPicker(),fs=(AX.S.formats||[]).filter(f=>fmtAccess(f.id)==='fill');
 if(!fs.length){AX.toast('Tu rol no tiene formatos asignados para llenar');return}
 AX.form({title:'Nuevo registro con asistente IA',intro:'Elige el deportista y el formato. Solo aparecen los formatos que tu rol puede llenar.',submit:'Abrir asistente',
  fields:[{id:'aid',label:'Deportista',type:'select',options:aths.map(a=>[a.id,a.name]),value:AX.ui.fm_f&&AX.ui.fm_f.aid||''},{id:'fid',label:'Formato',type:'select',options:fs.map(f=>[f.id,f.name+' · '+f.area])}],
  onSubmit:v=>{setTimeout(()=>openAssistant(v.aid,v.fid),30)}});
};
AX.V._wellness=()=>{const a=$('#fm-fa'),d=$('#fm-fd');const up=()=>{AX.ui.fm_f={area:a?a.value:'',aid:d?d.value:''};AX.render()};if(a)a.onchange=up;if(d)d.onchange=up;
 const mt=$('#fm-mtxt');if(mt)mt.oninput=()=>{AX.ui.fm_mtxt=mt.value}};

/* Generador de formatos */
const TYPES=[['text','Texto'],['number','Número'],['scale','Escala'],['select','Opciones'],['textarea','Párrafo'],['date','Fecha']];
function canEditFmt(f){const r=AX.role();return r==='super'||r==='dir'||r==='coord'||(f&&fmtAccess(f.id)==='fill')||(!f&&['psy','nut','fis','pf'].includes(r))}
function fmtTab(){
 const S=AX.S;
 return `<div class="fm-ih"><p class="note">Cada formato es versionado: los registros antiguos conservan su versión. Marca qué campos son sensibles y cuáles forman el resumen que ve el entrenador.</p>${canEditFmt(null)?`<button class="btn pri sm" data-act="fm_edit" data-id="">${ic('plus')} Crear formato</button>`:''}</div>
 <div class="g2">${(S.formats||[]).map(f=>`<div class="card ${AREA_COLOR[f.area]||'c-b'}"><div class="fm-ih"><span><b>${esc(f.name)}</b><br><small class="mut">${esc(f.area)} · versión ${f.ver||1} · ${f.fields.length} campos${f.ai?' · importado con IA':''}</small></span>${canEditFmt(f)?`<button class="btn sm" data-act="fm_edit" data-id="${esc(f.id)}">Editar</button>`:''}</div>
  <div style="display:flex;flex-wrap:wrap;gap:6px">${f.fields.map(x=>`<span class="badge${x.s?' bad':x.rc?' lime':''}">${x.s?ic('lock')+' ':''}${esc(x.l)}</span>`).join('')}</div>
  <small class="mut">${AX.badge('Sensible','bad')} oculto a roles sin acceso · ${AX.badge('Resumen','lime')} visible para el entrenador</small></div>`).join('')}</div>`;
}
function rowHTML(x){x=x||{l:'',t:'text'};const opt=x.t==='select'?(x.o||[]).join(', '):(x.t==='scale'||x.t==='number')&&x.min!=null?x.min+'-'+x.max:'';
 return `<div class="fm-r" data-k="${esc(x.k||'')}"><input class="fm-rl" data-f="l" placeholder="Nombre del campo" value="${esc(x.l)}"><select data-f="t">${TYPES.map(([v,l])=>`<option value="${v}"${v===x.t?' selected':''}>${l}</option>`).join('')}${x.t==='calc'?'<option value="calc" selected>Calculado</option>':''}</select><input data-f="u" placeholder="Unidad" value="${esc(x.unit||'')}"><input class="fm-ro" data-f="o" placeholder="Opciones (A, B, C) o rango 1-5" value="${esc(opt)}"><input class="fm-ro" data-f="h" placeholder="Ayudas para la IA: sugerencias o etiquetas de la escala, separadas por ;" value="${esc((x.t==='scale'?(x.an||[]):(x.sug||[])).join('; '))}"><label><input type="checkbox" data-f="ord"${x.ord?' checked':''}> En orden</label><label><input type="checkbox" data-f="s"${x.s?' checked':''}> Sensible</label><label><input type="checkbox" data-f="rc"${x.rc?' checked':''}> Resumen</label><button type="button" class="btn sm ghost" data-act="fm_delrow" aria-label="Quitar campo">${ic('x')}</button></div>`}
function collectRows(box,old){
 const used=new Set();return [...box.querySelectorAll('.fm-r')].map(r=>{const g=k=>r.querySelector(`[data-f="${k}"]`);const l=g('l').value.trim();if(!l)return null;const t=g('t').value;const oldF=old&&old.fields.find(x=>x.k===r.dataset.k);
  let k=r.dataset.k||N(l).replace(/[^a-z0-9]+/g,'_').replace(/^_|_$/g,'').slice(0,24)||'campo';while(used.has(k))k+='_2';used.add(k);
  const x=Object.assign({},oldF||{},{k,l,t,unit:g('u').value.trim()||undefined,s:g('s').checked?1:0,rc:g('rc').checked?1:0});
  const o=g('o').value.trim();
  if(t==='select')x.o=o.split(',').map(s=>s.trim()).filter(Boolean);else delete x.o;
  if((t==='scale'||t==='number')&&/^\d+(\.\d+)?\s*-\s*\d+(\.\d+)?$/.test(o)){const [a,b]=o.split('-').map(Number);x.min=a;x.max=b}
  if(t==='scale'&&x.min==null){x.min=1;x.max=5}
  if(t!=='calc')delete x.calc;
  const h=(g('h')?g('h').value:'').split(';').map(z=>z.trim()).filter(Boolean);delete x.an;delete x.sug;if(h.length){if(t==='scale')x.an=h;else x.sug=h}
  if(g('ord')&&g('ord').checked)x.ord=1;else delete x.ord;
  if(!x.kw||!oldF)x.kw=undefined;
  return x}).filter(Boolean)}
AX.A.fm_edit=id=>{
 const f=id?fmt(id):null;AX.ui.fm_edit=id||null;
 AX.openModal(f?'Editar formato · versión '+((f.ver||1)+1):'Crear formato',`<div style="display:grid;gap:10px"><div class="fr" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:10px"><label class="f">Nombre<input id="fm-en" value="${esc(f?f.name:'')}" placeholder="Ej. Control de sueño"></label><label class="f">Área<select id="fm-ea">${AREAS.concat(['Medicina deportiva']).map(a=>`<option${f&&f.area===a?' selected':''}>${esc(a)}</option>`).join('')}</select></label></div>
 <label class="f">Descripción<input id="fm-ed" value="${esc(f?f.desc||'':'')}"></label>
 <div class="fm-rows" id="fm-rows">${(f?f.fields:[{l:'',t:'number'},{l:'',t:'select'},{l:'',t:'textarea'}]).map(rowHTML).join('')}</div>
 <button type="button" class="btn sm" data-act="fm_addrow" data-id="fm-rows">${ic('plus')} Agregar campo</button>
 <p class="note">Los campos calculados (IMC, carga, ACWR…) los define ATHLOS con fórmulas fijas; la IA solo los muestra.</p><p id="fm-eerr" style="color:var(--r)"></p></div>`,
 `<button class="btn" data-act="fm_close">Cancelar</button><button class="btn pri" data-act="fm_savefmt" data-id="modal">Guardar ${f?'nueva versión':'formato'}</button>`)};
AX.A.fm_close=()=>AX.closeModal();
AX.A.fm_addrow=box=>{const b=document.getElementById(box||'fm-rows');if(b)b.insertAdjacentHTML('beforeend',rowHTML())};
AX.A.fm_delrow=(id,el)=>{const r=el&&el.closest('.fm-r');if(r)r.remove()};
AX.A.fm_savefmt=src=>{
 const fromMig=src==='mig';
 const name=(fromMig?$('#fm-mn'):$('#fm-en')).value.trim(),area=(fromMig?$('#fm-ma'):$('#fm-ea')).value;
 const old=fromMig?null:(AX.ui.fm_edit?fmt(AX.ui.fm_edit):null);
 const fields=collectRows(document.getElementById(fromMig?'fm-mrows':'fm-rows'),old);
 const err=fromMig?$('#fm-merr'):$('#fm-eerr');
 if(!name){err.textContent='Escribe el nombre del formato.';return}
 if(!fields.length){err.textContent='Agrega al menos un campo.';return}
 const bad=fields.find(x=>x.t==='select'&&!(x.o&&x.o.length>1));if(bad){err.textContent='«'+bad.l+'»: escribe al menos dos opciones separadas por coma.';return}
 if(old){old.name=name;old.area=area;old.desc=($('#fm-ed')||{}).value||old.desc;old.fields=fields;old.ver=(old.ver||1)+1;AX.log('Publicó versión '+old.ver+' del formato «'+name+'»')}
 else{const id='FX'+((AX.S.formats||[]).filter(f=>/^FX/.test(f.id)).length+1);AX.S.formats.push({id,name,area,ver:1,desc:fromMig?'Importado y revisado con IA':(($('#fm-ed')||{}).value||''),fields,ai:fromMig?1:0});
  Object.keys(AX.S.grants).forEach(r=>{const ak=AREA_KEY[area];AX.S.grants[r][id]=r===ak?'fill':['coach','coord','dir','parent'].includes(r)?'rc':['psy','nut','fis','pf'].includes(r)?'rc':r==='athlete'?'rc':'none'});
  AX.log('Creó el formato «'+name+'» ('+area+')'+(fromMig?' importado con IA':''))}
 if(fromMig){AX.ui.fm_mig=null;AX.ui.fm_tab='fmt'}else AX.closeModal();
 AX.save();AX.render();AX.toast(old?'Nueva versión publicada':'Formato creado');
};

/* Migrar con IA */
const MIG_SAMPLE=`VALORACIÓN DEL SUEÑO Y RECUPERACIÓN
Deportista: ________
Fecha: ___/___/___
Horas de sueño promedio (h): ____
Hora de acostarse: ____
Uso de pantallas antes de dormir: [ ] Sí [ ] No
Siesta: [ ] Sí [ ] No
Medicamentos para dormir: ________
Antecedentes familiares de trastornos del sueño: ________
Somnolencia diurna (1-5): ____
Recomendaciones para el entrenador: ________`;
function migParse(txt){
 const lines=txt.split('\n').map(l=>l.trim()).filter(Boolean),fields=[];let name='Formato importado';
 lines.forEach((l,i)=>{
  if(i===0&&!/[:_\[]/.test(l)){name=l.charAt(0)+l.slice(1).toLowerCase();return}
  const m=l.match(/^([^:_\[]+?)\s*:?\s*(.*)$/);if(!m)return;let lab=m[1].trim(),rest=m[2]||'';const nl=N(lab);
  if(!lab||/^(nombre|deportista|jugador)/.test(nl))return;
  let x={l:'',t:'text'};
  const opts=[...rest.matchAll(/\[\s*\]\s*([^\[]+)/g)].map(z=>z[1].trim());
  const rg=lab.match(/\((\d+)\s*-\s*(\d+)\)/),un=lab.match(/\((kg|cm|h|ml|min|mm|lpm|%)\)/i);
  if(opts.length){x.t='select';x.o=opts}
  else if(/fecha/.test(nl)||/_\/_/.test(rest)||/\/_/.test(rest))x.t='date';
  else if(rg){x.t='scale';x.min=+rg[1];x.max=+rg[2]}
  else if(un){x.t='number';x.unit=un[1]}
  else if(/recomend|observ|plan|antecedente|nota|coment|hallazg/.test(nl))x.t='textarea';
  x.l=lab.replace(/\s*\([^)]*\)\s*$/,'').replace(/^./,c=>c.toUpperCase());
  if(/medicament|antecedente|diagn|psic|familia|peso|grasa|menarq|riesgo|lesion|consumo/.test(nl))x.s=1;
  if(/recomend|pautas|apto|aptitud|entrenador/.test(nl))x.rc=1;
  fields.push(x)});
 const T=N(txt),area=/psic|animo|ansiedad/.test(T)?'Psicología':/nutri|aliment|comida|peso/.test(T)?'Nutrición':/lesi|dolor|fisio/.test(T)?'Fisioterapia':'Preparación física';
 return {name,area,fields};
}
function migTab(){
 const p=AX.ui.fm_mig;
 return `<div class="g2"><div class="card c-b"><h3>Pega el formato que ya usas</h3><p class="note">Texto de Word, PDF o una foto transcrita. La IA detecta campos, tipos, opciones y rangos, y sugiere qué es sensible. Tú revisas antes de guardar.</p><label class="f">Contenido del formato<textarea id="fm-mtxt" style="min-height:240px">${esc(AX.ui.fm_mtxt??MIG_SAMPLE)}</textarea></label><button class="btn blue" data-act="fm_migrun">${ic('bolt')} Interpretar con IA</button></div>
 <div class="card c-o"><h3>Propuesta de la IA</h3>${p?`<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:10px"><label class="f">Nombre<input id="fm-mn" value="${esc(p.name)}"></label><label class="f">Área<select id="fm-ma">${AREAS.concat(['Medicina deportiva']).map(a=>`<option${a===p.area?' selected':''}>${esc(a)}</option>`).join('')}</select></label></div>
 <p class="note">Detecté ${p.fields.length} campos. “Deportista” se omitió: se vincula solo a la ficha. Revisa tipos, sensibles y resumen.</p><div class="fm-rows" id="fm-mrows">${p.fields.map(rowHTML).join('')}</div><button type="button" class="btn sm" data-act="fm_addrow" data-id="fm-mrows">${ic('plus')} Agregar campo</button><p id="fm-merr" style="color:var(--r)"></p><button class="btn pri" data-act="fm_savefmt" data-id="mig">Guardar formato</button>`:'<div class="empty">Aquí aparecerán los campos detectados.</div>'}</div></div>`;
}
AX.A.fm_migrun=()=>{const t=$('#fm-mtxt');AX.ui.fm_mtxt=t?t.value:MIG_SAMPLE;const p=migParse(AX.ui.fm_mtxt);if(!p.fields.length){AX.toast('No se detectaron campos');return}AX.ui.fm_mig=p;AX.render();AX.toast('La IA detectó '+p.fields.length+' campos')};

/* ---------------- Vista Roles y permisos ---------------- */
const MROLES=['dir','coord','coach','psy','nut','fis','pf','adm','parent','athlete','org','ref','scorer','partner'];
AX.V.perms=()=>{
 const S=AX.S,F=S.formats||[];
 const pu=AX.ui.fm_pu||PROFS[1][0],prof=PROFS.find(p=>p[0]===pu)||PROFS[1];
 const lvSel=(val,attr,extra)=>`<select ${attr} class="lv-${val||'none'}">${extra||''}${Object.keys(LVS).map(k=>`<option value="${k}"${k===val?' selected':''}>${LVS[k]}</option>`).join('')}</select>`;
 const ug=(S.userGrants[pu]||{});
 return AX.head('Roles y permisos','Define qué formatos llena o consulta cada rol y cada profesional. Los campos sensibles se ocultan desde el servidor: no viajan al celular de quien no tiene acceso.')+
 `<div id="fm-perms" style="display:grid;gap:16px">
 <div class="card c-o"><div class="fm-ih"><h3>Matriz rol × formato</h3><span class="acts">${Object.keys(LV).map(k=>`<span class="badge">${LVS[k]}: ${LV[k]}</span>`).join('')}</span></div>
 <div class="scroll"><table class="t fm-mtx"><thead><tr><th>Rol</th>${F.map(f=>`<th title="${esc(f.name)}">${esc(f.id)}<br><small class="mut">${esc(f.area.split(' ')[0])}</small></th>`).join('')}</tr></thead><tbody>
 <tr><td><b>Superadmin</b></td>${F.map(()=>`<td><span class="badge pri">Todo · auditado</span></td>`).join('')}</tr>
 ${MROLES.map(r=>`<tr><td><b>${esc(ROLE_LABEL[r])}</b></td>${F.map(f=>`<td>${lvSel((S.grants[r]||{})[f.id]||'none',`data-fg="${r}|${esc(f.id)}"`)}</td>`).join('')}</tr>`).join('')}
 </tbody></table></div><p class="note">El acudiente y el deportista ven solo lo de su propia familia. El superadministrador de pruebas accede a todo, con registro reforzado en auditoría.</p></div>
 <div class="g21"><div class="card c-b"><div class="fm-ih"><h3>Asignaciones por profesional</h3><select id="fm-pu" class="btn">${PROFS.map(p=>`<option value="${p[0]}"${p[0]===pu?' selected':''}>${esc(p[1])} · ${esc(ROLE_LABEL[p[2]])}</option>`).join('')}</select></div>
 <p class="note">Sobrescribe el permiso del rol solo para esta persona. Ejemplo: dar a la nutricionista lectura del reporte de lesión (F2).</p>
 <div class="scroll"><table class="t stack fm-mtx"><thead><tr><th>Formato</th><th>Según rol</th><th>Asignación personal</th></tr></thead><tbody>${F.map(f=>{const base=(S.grants[prof[2]]||{})[f.id]||'none',own=ug[f.id]||'';return `<tr><td data-l="Formato"><b>${esc(f.name)}</b><br><small class="mut">${esc(f.area)}</small></td><td data-l="Según rol">${AX.badge(LV[base],base==='fill'?'pri':base==='view'?'blue':base==='rc'?'lime':'')}</td><td data-l="Personal">${lvSel(own,`data-fu="${esc(pu)}|${esc(f.id)}"`,`<option value=""${own?'':' selected'}>Según rol</option>`)}</td></tr>`}).join('')}</tbody></table></div></div>
 <div class="card c-l"><h3>Resumen de ${esc(prof[1])}</h3><div class="list">${['fill','view','rc'].map(lv=>{const L=F.filter(f=>fmtAccess(f.id,prof[2],pu)===lv);return `<div class="li" style="display:grid;gap:4px"><b>${LV[lv]} (${L.length})</b><small class="mut">${L.map(f=>esc(f.name)).join(' · ')||'—'}</small></div>`}).join('')}</div></div></div>
 <div class="card c-r"><h3>Campos sensibles por formato</h3><p class="note">Sensible: solo lo ve quien tiene acceso completo; se cifra por campo. Resumen: lo ve el entrenador y quienes tienen acceso de resumen.</p>
 ${F.map(f=>`<details><summary><b>${esc(f.name)}</b> <small class="mut">${f.fields.filter(x=>x.s).length} sensibles · ${f.fields.filter(x=>x.rc).length} en resumen</small></summary><div class="scroll"><table class="t"><thead><tr><th>Campo</th><th>Sensible</th><th>Resumen</th></tr></thead><tbody>${f.fields.map(x=>`<tr><td>${esc(x.l)}</td><td><input type="checkbox" data-fs="${esc(f.id)}|${esc(x.k)}"${x.s?' checked':''} aria-label="Sensible"></td><td><input type="checkbox" data-frc="${esc(f.id)}|${esc(x.k)}"${x.rc?' checked':''} aria-label="Resumen"></td></tr>`).join('')}</tbody></table></div></details>`).join('')}</div>
 </div>`;
};
AX.V._perms=()=>{
 const box=$('#fm-perms');if(!box)return;
 box.addEventListener('change',e=>{const el=e.target,S=AX.S;
  if(el.id==='fm-pu'){AX.ui.fm_pu=el.value;AX.render();return}
  if(el.dataset.fg){const [r,fid]=el.dataset.fg.split('|');S.grants[r]=S.grants[r]||{};S.grants[r][fid]=el.value;AX.log('Permiso de '+ROLE_LABEL[r]+' sobre '+fid+' → '+LV[el.value]);AX.save();el.className='lv-'+el.value;AX.toast(ROLE_LABEL[r]+' · '+fid+': '+LV[el.value]);return}
  if(el.dataset.fu){const [em,fid]=el.dataset.fu.split('|');S.userGrants[em]=S.userGrants[em]||{};if(el.value)S.userGrants[em][fid]=el.value;else delete S.userGrants[em][fid];const p=PROFS.find(x=>x[0]===em);AX.log('Asignación personal de '+(p?p[1]:em)+' sobre '+fid+' → '+(el.value?LV[el.value]:'según rol'));AX.save();AX.render();AX.toast('Asignación actualizada');return}
  if(el.dataset.fs||el.dataset.frc){const key=el.dataset.fs?'s':'rc',[fid,k]=(el.dataset.fs||el.dataset.frc).split('|');const f=fmt(fid),x=f&&f.fields.find(y=>y.k===k);if(!x)return;x[key]=el.checked?1:0;AX.log('Campo «'+x.l+'» de '+f.name+': '+(key==='s'?'sensible':'resumen')+' '+(el.checked?'activado':'desactivado'));AX.save();AX.toast('Campo actualizado')}
 });
};

/* ---------------- Vista Mi wellness (deportista) ---------------- */
const WK=[['sueno','Horas de sueño',4,11,0.5,'4 h','11 h'],['calidad','¿Cómo dormiste?',1,5,1,'Muy mal','Excelente'],['fatiga','¿Qué tan fresco estás?',1,5,1,'Agotado','Muy fresco'],['dolor','Dolor muscular',1,5,1,'Mucho dolor','Sin dolor'],['estres','Estrés',1,5,1,'Muy estresado','Tranquilo'],['animo','Ánimo',1,5,1,'Bajoneado','A tope']];
function wcAid(){const r=AX.role(),u=AX.user()||{};if(r==='athlete'&&u.aid)return u.aid;return AX.ui.fm_wa||(AX.S.athletes&&AX.S.athletes[0]&&AX.S.athletes[0].id)}
function wcTotal(v){return ['calidad','fatiga','dolor','estres','animo'].reduce((a,k)=>a+(+v[k]||0),0)}
function semOf(t){return t>=18?['Verde','lime','Listo para entrenar a tope']:t>=13?['Amarillo','warn','Escucha a tu cuerpo hoy']:['Rojo','bad','Avísale a tu entrenador']}
AX.V.wellcheck=()=>{
 const aid=wcAid(),a=AX.ath(aid)||{name:aid},S=AX.S,T=today();
 const todaySub=(S.subs||[]).find(s=>s.aid===aid&&s.fid==='PF2'&&s.d===T);
 const v=AX.ui.fm_wc&&AX.ui.fm_wc.aid===aid?AX.ui.fm_wc:(AX.ui.fm_wc=Object.assign({aid},todaySub?todaySub.v:{sueno:8,calidad:4,fatiga:4,dolor:4,estres:4,animo:4,coment:''}));
 const editing=!todaySub||AX.ui.fm_wedit;
 const t=wcTotal(v),sm=semOf(t);
 const last=[...Array(7)].map((_,i)=>{const d=AX.addDays(T,i-6),s=(S.subs||[]).find(x=>x.aid===aid&&x.fid==='PF2'&&x.d===d);return {d,t:s?s.v.total:null}});
 const pick=AX.role()==='super'?`<select id="fm-wa" class="btn">${(S.athletes||[]).map(x=>`<option value="${esc(x.id)}"${x.id===aid?' selected':''}>${esc(x.name)}</option>`).join('')}</select>`:'';
 return AX.head('Mi wellness','¿Cómo llegas hoy, '+esc((a.name||'').split(' ')[0])+'? Te toma menos de un minuto y suma <b>+10 XP</b>.',pick)+
 `<div class="card hero court c-o"><div class="fm-total"><span class="big num" id="fm-wt">${t}</span><div><span class="mut">de 25</span><br><span id="fm-ws">${AX.badge(sm[0],sm[1])}</span> <span class="note" id="fm-wm">${esc(sm[2])}</span></div><span style="flex:1"></span>${todaySub&&!editing?`${AX.badge('Listo por hoy','lime')} <button class="btn sm" data-act="fm_wedit">Actualizar</button>`:''}</div></div>
 ${editing?`<div class="g3">${WK.map(([k,l,mn,mx,stp,lo,hi])=>`<div class="fm-sl"><div class="fm-slh"><b>${esc(l)}</b><span class="v num" id="fm-wv-${k}">${esc(String(v[k]).replace('.',','))}</span></div><input type="range" min="${mn}" max="${mx}" step="${stp}" value="${esc(v[k])}" data-wk="${k}" aria-label="${esc(l)}"><small><span>${esc(lo)}</span><span>${esc(hi)}</span></small></div>`).join('')}</div>
 <div class="card"><label class="f">${ic('lock')} ¿Algo que quieras contar? (opcional, solo lo ve tu preparador)<input id="fm-wcom" value="${esc(v.coment||'')}" placeholder="Ej. tengo exámenes esta semana"></label><button class="btn pri lg" data-act="fm_wsave">${ic('check')} ${todaySub?'Actualizar mi wellness':'Enviar y ganar +10 XP'}</button></div>`:''}
 <div class="card c-b"><h3>Tu semana</h3><div class="fm-wbars">${last.map(x=>{const c=x.t==null?'var(--s2)':x.t>=18?'var(--l)':x.t>=13?'#F5B83D':'var(--r)';return `<div><b class="num" style="color:var(--ink)">${x.t??'–'}</b><i style="height:${x.t?Math.max(8,x.t/25*80):6}px;background:${c}"></i><span>${esc(AX.fDate(x.d).split(' ')[0])}</span></div>`}).join('')}</div><p class="note">Si tu wellness está bajo 3 días seguidos, tu preparador recibe un aviso para ajustar la carga.</p></div>`;
};
AX.V._wellcheck=()=>{
 const st=AX.ui.fm_wc;
 document.querySelectorAll('[data-wk]').forEach(r=>r.addEventListener('input',()=>{const k=r.dataset.wk;st[k]=+r.value;const o=document.getElementById('fm-wv-'+k);if(o)o.textContent=String(r.value).replace('.',',');const t=wcTotal(st),sm=semOf(t);$('#fm-wt').textContent=t;$('#fm-ws').innerHTML=AX.badge(sm[0],sm[1]);$('#fm-wm').textContent=sm[2]}));
 const c=$('#fm-wcom');if(c)c.addEventListener('input',()=>{st.coment=c.value});
 const p=$('#fm-wa');if(p)p.onchange=()=>{AX.ui.fm_wa=p.value;AX.ui.fm_wc=null;AX.ui.fm_wedit=false;AX.render()};
};
AX.A.fm_wedit=()=>{AX.ui.fm_wedit=true;AX.render()};
AX.A.fm_wsave=()=>{
 const st=AX.ui.fm_wc,aid=wcAid(),S=AX.S,T=today(),f=fmt('PF2'),a=AX.ath(aid)||{name:aid};
 const v={sueno:st.sueno,calidad:st.calidad,fatiga:st.fatiga,dolor:st.dolor,estres:st.estres,animo:st.animo,coment:(st.coment||'').trim()||null};
 let sub=(S.subs||[]).find(s=>s.aid===aid&&s.fid==='PF2'&&s.d===T);const isNew=!sub;
 if(sub){sub.v=v;sub.t=AX.now()}else{sub={id:AX.uid('SB'),aid,fid:'PF2',ver:f.ver||1,d:T,t:AX.now(),by:a.name+' (autorreporte)',src:'app',v};S.subs.push(sub)}
 computeCalcs(f,sub.v,aid,S,sub.id);
 const al=evalAlerts(sub,S);al.forEach(x=>{if(!S.wAlerts.some(y=>y.sid===sub.id&&y.area===x.area)){S.wAlerts.push(x);AX.alertTo('staff',x.lvl+' · '+a.name+': '+(x.coach||'alerta para el profesional'))}});
 if(isNew){if(AX.addXP)AX.addXP(aid,10,'Wellness diario');if(AX.bumpStreak)AX.bumpStreak(aid)}
 AX.log('Wellness diario de '+a.name+' (total '+sub.v.total+')');
 AX.ui.fm_wedit=false;AX.save();AX.render();AX.toast(isNew?'+10 XP · wellness registrado':'Wellness actualizado');
};

/* ---------------- Menú ---------------- */
AX.NAV.push({view:'wellness',label:'Bienestar',icon:'heart',group:'Bienestar',roles:['super','dir','coord','psy','nut','fis','pf','coach']});
AX.NAV.push({view:'wellcheck',label:'Mi wellness',icon:'heart',group:'Bienestar',roles:['athlete','super']});
AX.NAV.push({view:'perms',label:'Roles y permisos',icon:'shield',group:'Plataforma',roles:['super','dir']});
})();
