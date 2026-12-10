/* ATHLOS mockup v2 — módulo Torneos (baloncesto) */
(function(){
'use strict';
const X=window.AX;
if(!X){console.warn('ATHLOS: AX no disponible, tour.js no se carga');return;}

/* ---------- utilidades ---------- */
const esc=s=>X.esc(s);
const ic=n=>{try{return X.ic(n)||''}catch(e){return ''}};
const rngF=seed=>{try{if(X.rng)return X.rng(seed)}catch(e){}let s=(seed%2147483647)||1;return()=>(s=s*16807%2147483647)/2147483647};
const today=()=>X.today();
const addDays=(d,n)=>X.addDays(d,n);
const nowStr=()=>X.today()+' '+X.now();
const fD=d=>{try{return X.fDate(d)}catch(e){return d}};
const badge=(t,k)=>X.badge?X.badge(t,k):`<span class="badge ${k||''}">${esc(t)}</span>`;
const isSup=()=>{try{return !!X.isSuper()}catch(e){return false}};
const role=()=>{try{return X.role()}catch(e){return ''}};
const user=()=>{try{return X.user()||{}}catch(e){return {}}};
const MANAGE=['org','dir','coord'];
const canManage=()=>isSup()||MANAGE.includes(role());
const isMesa=()=>['ref','scorer'].includes(role());
const S=()=>X.S;
const ui=()=>X.ui||(X.ui={});
const TIMES=['08:00','09:30','11:00','12:30','14:00','15:30','17:00','18:30'];
const MESA={arbitro:{l:'Árbitro',p:'ARB',r:'ref'},planillero:{l:'Planillero',p:'PLA',r:'scorer'},estadistico:{l:'Estadístico',p:'EST',r:'scorer'},comisario:{l:'Comisario',p:'COM',r:'ref'}};
const AWARDS=[['campeon','Campeón'],['sub','Subcampeón'],['tercero','Tercer puesto'],['mvp','MVP'],['anotador','Máximo anotador'],['defensor','Mejor defensor'],['fairplay','Juego limpio']];
const FMT={gc:'Grupos + cruces',liga:'Liga (todos contra todos)',ko:'Eliminación directa'};
const KIND={P2:'score',P3:'score',FT:'score',M2:'score',M3:'score',MFT:'score',PF:'score',TO:'score',RO:'stat',RD:'stat',AST:'stat',STL:'stat',BLK:'stat',TOV:'stat',TEC:'ref',ANT:'ref'};
const EVL={P2:'+2 anotado',P3:'+3 anotado',FT:'+1 tiro libre',M2:'Fallo de 2',M3:'Fallo de 3',MFT:'Tiro libre fallado',RO:'Rebote ofensivo',RD:'Rebote defensivo',AST:'Asistencia',STL:'Robo',BLK:'Tapón',TOV:'Pérdida',PF:'Falta personal',TO:'Tiempo muerto',TEC:'Falta técnica',ANT:'Falta antideportiva',VOID:'Anulación'};

/* estilos propios del módulo */
if(!document.getElementById('tr-style')){const st=document.createElement('style');st.id='tr-style';st.textContent=`
.tr-m{display:grid;grid-template-columns:minmax(0,1fr) auto minmax(0,1fr);gap:8px;align-items:center;padding:10px 12px;border:1px solid var(--line);border-radius:12px;background:var(--s1)}
.tr-m .h{text-align:right;font-weight:600}.tr-m .a{font-weight:600}
.tr-m .w{color:var(--l)}
.tr-m .sc{font-family:var(--fm);font-size:18px;font-weight:700;text-align:center;min-width:78px;white-space:nowrap}
.tr-mw{display:grid;gap:6px}
.tr-meta{display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap;font-size:12px;color:var(--mut)}
.tr-bracket{display:grid;grid-auto-flow:column;grid-auto-columns:minmax(230px,1fr);gap:18px;overflow-x:auto;padding-bottom:6px}
.tr-round{display:grid;gap:12px;align-content:space-around}
.tr-round h3{font-family:var(--fd);font-size:22px;letter-spacing:.03em;margin:0}
.tr-slot{border:1px dashed var(--line);border-radius:12px;padding:12px;color:var(--mut);font-size:13px}
.tr-champ{background:var(--grad);color:var(--on);border-radius:16px;padding:18px;display:grid;gap:6px;justify-items:start}
.tr-champ .big{color:#fff}
.tr-draw{display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:12px}
.tr-grp{border:1px solid var(--line);border-radius:14px;padding:12px;background:var(--s1);display:grid;gap:6px;align-content:start;min-height:150px}
.tr-grp h3{font-family:var(--fd);font-size:26px;margin:0;color:var(--o)}
.tr-tm{padding:7px 10px;border-radius:10px;background:var(--s2);display:flex;justify-content:space-between;gap:6px;font-size:14px}
.tr-tm.new{outline:2px solid var(--l)}
.tr-pot{display:flex;flex-wrap:wrap;gap:6px}
.tr-sheet{display:grid;gap:14px}
.tr-board{display:grid;grid-template-columns:minmax(0,1fr) auto minmax(0,1fr);gap:12px;align-items:center;text-align:center}
.tr-board .tn{font-family:var(--fd);font-size:clamp(20px,4vw,30px);letter-spacing:.02em;line-height:1}
.tr-board .score{font-size:clamp(40px,9vw,72px)}
.tr-clock{font-family:var(--fm);font-size:clamp(24px,5vw,34px);color:var(--l)}
.tr-pls{display:grid;gap:6px}
.tr-pl{display:grid;grid-template-columns:40px minmax(0,1fr) auto auto;gap:8px;align-items:center;padding:8px 10px;border-radius:10px;border:1px solid var(--line);background:var(--s1);cursor:pointer;text-align:left;color:var(--ink);font:inherit;width:100%}
.tr-pl:hover{border-color:var(--mut)}
.tr-pl.on{border-color:var(--o);box-shadow:0 0 0 1px var(--o) inset;background:var(--s2)}
.tr-pl .n{font-family:var(--fm);font-weight:700;color:var(--o)}
.tr-pl.out{opacity:.5}
.tr-acts{display:grid;grid-template-columns:repeat(auto-fill,minmax(84px,1fr));gap:8px}
.tr-acts .btn{justify-content:center;min-height:48px}
.tr-log{display:grid;gap:4px;max-height:320px;overflow:auto}
.tr-ev{display:grid;grid-template-columns:auto minmax(0,1fr) auto;gap:8px;align-items:center;font-size:13px;padding:6px 8px;border-radius:8px;background:var(--s1)}
.tr-ev.void{opacity:.45;text-decoration:line-through}
.tr-qr{width:132px;height:132px;background:#fff;border-radius:10px;padding:8px;flex:none}
.tr-acc{display:flex;gap:14px;align-items:center;flex-wrap:wrap}
.tr-aw{display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:12px}
.tr-aw .card{justify-items:start}
.tr-aw .who{font-family:var(--fd);font-size:28px;line-height:1;letter-spacing:.02em}
.tr-pod{display:grid;grid-template-columns:1fr 1.2fr 1fr;align-items:end;gap:10px;text-align:center}
.tr-pod div{border-radius:14px 14px 4px 4px;padding:14px 8px;display:grid;gap:4px}
.tr-pod .p1{background:var(--grad);color:var(--on);min-height:170px}
.tr-pod .p2{background:var(--s2);min-height:130px}
.tr-pod .p3{background:var(--s1);min-height:105px;border:1px solid var(--line)}
.tr-pod b{font-family:var(--fd);font-size:22px;line-height:1.05}
.tr-hero{display:grid;gap:8px}
.tr-q{color:var(--l);font-weight:700}
@media(max-width:600px){.tr-m{grid-template-columns:minmax(0,1fr) auto minmax(0,1fr);padding:9px}.tr-m .sc{min-width:60px;font-size:16px}.tr-board .score{font-size:44px}}
`;document.head.appendChild(st);}

/* ---------- nombres y plantillas ---------- */
const FN=['Andrés','Juan','Miguel','Sebastián','Nicolás','Daniel','Alejandro','David','Felipe','Julián','Mateo','Simón','Tomás','Emilio','Jerónimo','Martín','Esteban','Diego','Gabriel','Lucas','Kevin','Brayan','Iván','Santiago','Camilo','Óscar'];
const LN=['García','Martínez','López','Rodríguez','Hernández','Gómez','Díaz','Moreno','Rojas','Vargas','Castro','Ortiz','Ramírez','Torres','Muñoz','Suárez','Mejía','Ríos','Cardona','Restrepo','Quintero','Álvarez','Zapata','Valencia','Ospina','Arango'];
const NUMS=[4,5,6,7,8,9,10,11,12,13,14,15,21,23,30,33];
function genPlayers(rng,tid,n,from){
  const used=new Set(),out=[];
  (from||[]).slice(0,12).forEach((a,i)=>{let num=+a.num||NUMS[i%NUMS.length];while(used.has(num))num++;used.add(num);out.push({id:tid+'_'+(a.id||i),num,name:a.name,aid:a.id||null})});
  let k=0;
  while(out.length<n){let num=NUMS[Math.floor(rng()*NUMS.length)];while(used.has(num))num=(num+1)%100;used.add(num);out.push({id:tid+'_g'+(k++),num,name:FN[Math.floor(rng()*FN.length)]+' '+LN[Math.floor(rng()*LN.length)]})}
  return out;
}
function mkTeam(St,rng,name,club,seed,n,from){
  const id=X.uid?X.uid('TM'):('TM'+Math.random().toString(36).slice(2,7));
  St.tteams[id]={id,name,club:club||name,seed:!!seed,players:genPlayers(rng,id,n||11,from)};
  return id;
}
const team=id=>(S().tteams||{})[id];
const tname=id=>team(id)?team(id).name:'Por definir';
const shortN=n=>{const p=String(n||'').split(' ');return p.length>1?p[0]+' '+p[1].charAt(0)+'.':p[0]};

/* ---------- estadística ---------- */
const zero=()=>({p2m:0,p2a:0,p3m:0,p3a:0,ftm:0,fta:0,ro:0,rd:0,ast:0,stl:0,blk:0,tov:0,pf:0,tec:0,min:0});
const pts=L=>2*L.p2m+3*L.p3m+L.ftm;
const reb=L=>L.ro+L.rd;
const val=L=>pts(L)+reb(L)+L.ast+L.stl+L.blk-((L.p2a-L.p2m)+(L.p3a-L.p3m)+(L.fta-L.ftm))-L.tov;
const played=L=>L.min>0||L.p2a+L.p3a+L.fta+L.ro+L.rd+L.ast+L.stl+L.blk+L.tov+L.pf>0;
function genBase(rng,tm,target){
  const ps=tm.players.slice(0,11),b={},w=ps.map((p,i)=>i<5?3.2:i<8?1.6:0.6);
  ps.forEach((p,i)=>{const L=zero();L.min=i<5?22+Math.floor(rng()*9):i<8?8+Math.floor(rng()*9):(rng()<.6?2+Math.floor(rng()*6):0);b[p.id]=L});
  const tot=w.reduce((s,x)=>s+x,0),pick=()=>{let r=rng()*tot;for(let i=0;i<ps.length;i++){r-=w[i];if(r<=0)return ps[i]}return ps[0]};
  let rem=target,guard=0;
  while(rem>0&&guard++<400){const p=pick(),L=b[p.id];if(!L.min)L.min=4;const r=rng();
    if(rem>=3&&r<.18){L.p3m++;L.p3a++;rem-=3}else if(rem>=2&&r<.86){L.p2m++;L.p2a++;rem-=2}else{L.ftm++;L.fta++;rem-=1}}
  ps.forEach((p,i)=>{const L=b[p.id];if(!L.min)return;const k=w[i]/3.2;
    L.p2a+=Math.round(L.p2m*(.6+rng()*.8));L.p3a+=Math.round(L.p3m*(1+rng()*1.4))+(rng()<.3?1:0);L.fta+=Math.round(L.ftm*(.25+rng()*.5));
    L.rd=Math.floor(rng()*6*k);L.ro=Math.floor(rng()*3*k);L.ast=Math.floor(rng()*4*k);L.stl=Math.floor(rng()*3*k);L.blk=rng()<.35?Math.floor(rng()*3*k):0;L.tov=Math.floor(rng()*3.2*k);L.pf=Math.floor(rng()*4.2)});
  return b;
}
function box(m){
  const b={};
  [m.home,m.away].forEach(tid=>{const tm=team(tid);if(tm)tm.players.forEach(p=>{b[p.id]=Object.assign(zero(),(m.base&&m.base[p.id])||{})})});
  const ev=m.events||[],voided=new Set(ev.filter(e=>e.type==='VOID').map(e=>e.target));
  ev.forEach(e=>{if(e.type==='VOID'||voided.has(e.id)||!e.pid||!b[e.pid])return;const L=b[e.pid];
    switch(e.type){case 'P2':L.p2m++;L.p2a++;break;case 'P3':L.p3m++;L.p3a++;break;case 'FT':L.ftm++;L.fta++;break;case 'M2':L.p2a++;break;case 'M3':L.p3a++;break;case 'MFT':L.fta++;break;
      case 'RO':L.ro++;break;case 'RD':L.rd++;break;case 'AST':L.ast++;break;case 'STL':L.stl++;break;case 'BLK':L.blk++;break;case 'TOV':L.tov++;break;case 'PF':L.pf++;break;case 'TEC':case 'ANT':L.pf++;L.tec++;break}});
  return b;
}
function teamPts(m,tid,b){const tm=team(tid);if(!tm)return 0;b=b||box(m);return tm.players.reduce((s,p)=>s+(b[p.id]?pts(b[p.id]):0),0)}
function score(m){if(m.wo)return m.wo==='home'?[0,20]:[20,0];if(m.bye)return [0,0];const b=box(m);return [teamPts(m,m.home,b),teamPts(m,m.away,b)]}
function winner(m){if(m.bye)return m.home;if(m.status!=='closed')return null;const [h,a]=score(m);return h>a?m.home:a>h?m.away:null}
function loser(m){const w=winner(m);return w?(w===m.home?m.away:m.home):null}

/* ---------- fixture y tabla ---------- */
function berger(teams){const t=teams.slice();if(t.length%2)t.push(null);const n=t.length,R=[];for(let r=0;r<n-1;r++){const pr=[];for(let i=0;i<n/2;i++){const a=t[i],b=t[n-1-i];if(a&&b)pr.push(r%2?[b,a]:[a,b])}R.push(pr);t.splice(1,0,t.pop())}return R}
function mkMatch(t,o){return Object.assign({id:X.uid?X.uid('MT'):'MT'+Math.random().toString(36).slice(2,8),status:'pend',events:[],seq:0,period:1,clock:600,base:null,refPin:'1234'},o)}
function scheduleGroups(t){
  t.matches=t.matches.filter(m=>m.stage!=='grupo');
  const rounds={};
  t.groups.forEach(g=>berger(g.teams).forEach((pr,r)=>{(rounds[r]=rounds[r]||[]).push(...pr.map(p=>({g:g.n,p})))}));
  Object.keys(rounds).forEach(r=>{rounds[r].forEach((x,k)=>{const c=t.courts.length||1;t.matches.push(mkMatch(t,{stage:'grupo',group:x.g,round:+r+1,home:x.p[0],away:x.p[1],date:addDays(t.start,(+r)*7),time:TIMES[Math.floor(k/c)%TIMES.length],court:t.courts[k%c]||'Cancha 1'}))})});
}
function rows(teams,ms){const R={};teams.forEach(id=>R[id]={id,pj:0,pg:0,pp:0,pf:0,pc:0,pts:0});
  ms.forEach(m=>{if(m.status!=='closed'||!R[m.home]||!R[m.away])return;const [h,a]=score(m),H=R[m.home],A=R[m.away];H.pj++;A.pj++;H.pf+=h;H.pc+=a;A.pf+=a;A.pc+=h;
    if(h>a){H.pg++;A.pp++;H.pts+=2;A.pts+=m.wo==='away'?0:1}else{A.pg++;H.pp++;A.pts+=2;H.pts+=m.wo==='home'?0:1}});return R}
function standings(t,gname){
  const g=(t.groups||[]).find(x=>x.n===gname);if(!g)return [];
  const ms=t.matches.filter(m=>m.stage==='grupo'&&m.group===gname),all=rows(g.teams,ms);
  const lot=id=>(t.lot&&t.lot[id]!=null)?t.lot[id]:99;
  let arr=g.teams.slice().sort((a,b)=>all[b].pts-all[a].pts);const note={};
  let i=0;while(i<arr.length){let j=i;while(j+1<arr.length&&all[arr[j+1]].pts===all[arr[i]].pts)j++;
    if(j>i){const tie=arr.slice(i,j+1),mini=rows(tie,ms.filter(m=>tie.includes(m.home)&&tie.includes(m.away)));
      tie.sort((a,b)=>mini[b].pts-mini[a].pts||(mini[b].pf-mini[b].pc)-(mini[a].pf-mini[a].pc)||mini[b].pf-mini[a].pf||(all[b].pf-all[b].pc)-(all[a].pf-all[a].pc)||all[b].pf-all[a].pf||lot(a)-lot(b));
      if(all[tie[0]].pj)tie.forEach(id=>note[id]='desempate FIBA: enfrentamiento directo');arr.splice(i,tie.length,...tie)}i=j+1}
  return arr.map(id=>Object.assign({},all[id],{note:note[id]||''}));
}
const groupDone=t=>t.matches.filter(m=>m.stage==='grupo').length>0&&t.matches.filter(m=>m.stage==='grupo').every(m=>m.status==='closed');
const koMs=t=>t.matches.filter(m=>m.stage==='ko');
const roundLabel=(n)=>n===1?'Final':n===2?'Semifinal':n===4?'Cuartos de final':n===8?'Octavos de final':'Ronda';
function lastDate(t){return t.matches.reduce((d,m)=>m.date>d?m.date:d,t.start)}
function addKoRound(t,pairs,r){const d=addDays(lastDate(t),t.matches.length?1:0);pairs.forEach((p,k)=>{const c=t.courts.length||1;t.matches.push(mkMatch(t,{stage:'ko',round:r,slot:k,home:p[0],away:p[1],date:d,time:TIMES[Math.floor(k/c)+2]||'16:00',court:t.courts[k%c]||'Cancha 1',bye:!p[1],status:p[1]?'pend':'closed'}))})}
function advance(t){
  let changed=false;
  if(t.fmt==='gc'&&groupDone(t)&&!koMs(t).length){
    const st={};t.groups.forEach(g=>st[g.n]=standings(t,g.n).map(r=>r.id));const G=t.groups.map(g=>g.n);let pairs;
    if(G.length>=4)pairs=[[st[G[0]][0],st[G[1]][1]],[st[G[1]][0],st[G[0]][1]],[st[G[2]][0],st[G[3]][1]],[st[G[3]][0],st[G[2]][1]]];
    else pairs=[[st[G[0]][0],st[G[1]][1]],[st[G[1]][0],st[G[0]][1]]];
    addKoRound(t,pairs,1);t.status='cruces';changed=true;X.toast&&X.toast('Fase de grupos cerrada: cruces generados');
  }
  const ko=koMs(t);if(ko.length){const R=Math.max(...ko.map(m=>m.round)),cur=ko.filter(m=>m.round===R);
    if(cur.every(m=>winner(m))){
      if(cur.length>1){const w=cur.sort((a,b)=>a.slot-b.slot).map(winner),pairs=[];for(let i=0;i<w.length;i+=2)pairs.push([w[i],w[i+1]]);addKoRound(t,pairs,R+1);
        if(cur.length===2&&t.third){const l=cur.map(loser);if(l[0]&&l[1])t.matches.push(mkMatch(t,{stage:'tercero',round:R+1,home:l[0],away:l[1],date:addDays(lastDate(t),0),time:'14:00',court:t.courts[1]||t.courts[0]||'Cancha 1'}))}changed=true}
      else{const th=t.matches.find(m=>m.stage==='tercero');if(!th||th.status==='closed'){if(t.status!=='finalizado'){t.status='finalizado';changed=true;X.toast&&X.toast('¡Torneo finalizado! Campeón: '+tname(winner(cur[0])))}}}
    }}
  if(t.fmt==='liga'&&groupDone(t)&&t.status!=='finalizado'){t.status='finalizado';changed=true}
  return changed;
}
function podium(t){
  if(t.fmt==='liga'){const s=standings(t,t.groups[0]&&t.groups[0].n);return groupDone(t)?[s[0]&&s[0].id,s[1]&&s[1].id,s[2]&&s[2].id]:[]}
  const ko=koMs(t);if(!ko.length)return [];const R=Math.max(...ko.map(m=>m.round)),f=ko.filter(m=>m.round===R);
  if(f.length!==1||!winner(f[0]))return [];const th=t.matches.find(m=>m.stage==='tercero');
  return [winner(f[0]),loser(f[0]),th&&winner(th)];
}

/* ---------- líderes y premios ---------- */
function agg(t){
  const P={},T={};
  t.matches.filter(m=>m.status==='closed'&&!m.bye&&!m.wo).forEach(m=>{const b=box(m);
    [m.home,m.away].forEach(tid=>{const tm=team(tid);if(!tm)return;const TT=T[tid]=T[tid]||{id:tid,g:0,pf:0,pc:0,reb:0,ast:0,fouls:0,tec:0};TT.g++;const [h,a]=score(m);TT.pf+=tid===m.home?h:a;TT.pc+=tid===m.home?a:h;
      tm.players.forEach(p=>{const L=b[p.id];if(!L)return;TT.reb+=reb(L);TT.ast+=L.ast;TT.fouls+=L.pf;TT.tec+=L.tec;if(!played(L))return;
        const A=P[p.id]=P[p.id]||{id:p.id,name:p.name,num:p.num,tid,g:0,pts:0,reb:0,rd:0,ast:0,stl:0,blk:0,val:0,tpm:0};A.g++;A.pts+=pts(L);A.reb+=reb(L);A.rd+=L.rd;A.ast+=L.ast;A.stl+=L.stl;A.blk+=L.blk;A.val+=val(L);A.tpm+=L.p3m})})});
  return {P:Object.values(P),T:Object.values(T)};
}
function awards(t){
  const {P,T}=agg(t),out={},pod=podium(t),gp=id=>((T.find(x=>x.id===id)||{}).g||0);
  if(pod[0])out.campeon={who:tname(pod[0]),sub:'Trofeo y medallas'};if(pod[1])out.sub={who:tname(pod[1]),sub:'Trofeo y medallas'};if(pod[2])out.tercero={who:tname(pod[2]),sub:'Medallas'};
  const elig=P.filter(p=>p.g>=Math.max(1,Math.ceil(gp(p.tid)*.6)));
  const best=(arr,f)=>arr.slice().sort((a,b)=>f(b)-f(a))[0];
  const mvp=best(elig,p=>p.val/p.g);if(mvp)out.mvp={who:mvp.name,sub:`#${mvp.num} ${tname(mvp.tid)} · VAL ${(mvp.val/mvp.g).toFixed(1)} por partido`};
  const sc=best(P,p=>p.pts);if(sc)out.anotador={who:sc.name,sub:`${sc.pts} puntos · ${(sc.pts/sc.g).toFixed(1)} por partido`};
  const df=best(elig,p=>(p.stl+p.blk+p.rd)/p.g);if(df)out.defensor={who:df.name,sub:`${df.stl} robos · ${df.blk} tapones · ${df.rd} reb. def.`};
  const fp=T.filter(x=>x.g).sort((a,b)=>(a.fouls/a.g+a.tec*3)-(b.fouls/b.g+b.tec*3))[0];if(fp)out.fairplay={who:tname(fp.id),sub:`${(fp.fouls/fp.g).toFixed(1)} faltas por partido · ${fp.tec} técnicas`};
  return out;
}

/* ---------- semilla ---------- */
X.seedHooks=X.seedHooks||[];
X.seedHooks.push(St=>{
  if(St.tours)return;
  const rng=rngF(20261206),T=today();St.tteams=St.tteams||{};St.mesa=St.mesa||[];St.tours=[];
  const u14=(St.athletes||[]).filter(a=>{try{return X.catOf(a.birth)==='U14'}catch(e){return false}});
  const t1T=[['Halcones U14','Club Halcones',1,u14],['Toros Cali','Toros',1],['Panteras Palmira','Panteras'],['Cóndores Tuluá','Cóndores'],['Linces Jamundí','Linces'],['Delfines Buenaventura','Delfines'],['Águilas Yumbo','Águilas'],['Titanes Buga','Titanes']].map(x=>mkTeam(St,rng,x[0],x[1],x[2],11,x[3]));
  const t1={id:'T1',name:'Copa Halcones U14',cat:'U14',fmt:'gc',ngroups:2,third:true,start:addDays(T,-14),venue:'Coliseo Halcones · Sede Norte',courts:['Cancha 1','Cancha 2'],owner:'club',status:'grupos',teams:t1T,
    groups:[{n:'A',teams:[t1T[0],t1T[2],t1T[4],t1T[6]]},{n:'B',teams:[t1T[1],t1T[3],t1T[5],t1T[7]]}],lot:{},matches:[],awards:{campeon:1,sub:1,tercero:1,mvp:1,anotador:1,defensor:1,fairplay:1},prize:'Trofeo, medallas y balón oficial firmado para el MVP',pub:true};
  t1T.forEach((id,i)=>t1.lot[id]=i);
  const old=St.tours;St.tours=[t1];
  scheduleGroups.call(null,t1);
  t1.matches.forEach(m=>{if(m.round<=2){const h=48+Math.floor(rng()*30);let a=42+Math.floor(rng()*30);if(a===h)a++;m.base=Object.assign(genBase(rng,team(m.home),h),genBase(rng,team(m.away),a));m.status='closed';m.signed={by:'Ricardo Lozano',at:m.date+' '+m.time}}});
  const r3=t1.matches.filter(m=>m.round===3);
  const hm=r3.find(m=>m.home===t1T[0]||m.away===t1T[0])||r3[0];hm.time='18:00';hm.court='Cancha 1';
  const live=r3.find(m=>m!==hm);
  if(live){live.status='live';live.period=2;live.clock=312;live.time='16:30';const ph=team(live.home).players,pa=team(live.away).players;
    const seq=[['h','P2',0],['a','RD',1],['a','P3',2],['h','M2',1],['h','RO',3],['h','P2',3],['a','PF',4],['h','FT',0],['h','FT',0],['a','P2',1],['h','AST',2],['h','P3',2],['a','TOV',0],['h','STL',4],['h','P2',4],['a','P2',3]];
    seq.forEach(([s,ty,i],k)=>{const p=(s==='h'?ph:pa)[i];live.events.push({id:'ev'+k+'_'+live.id,seq:k+1,type:ty,team:s,pid:p.id,period:k<9?1:2,clock:k<9?'0'+(9-k)+':1'+(k%6):'0'+(7-(k-9)%7)+':4'+(k%5),ts:T+' 16:'+(31+k),by:'Laura Méndez'})});live.seq=seq.length}
  St.mesa.push({code:'ARB-001',pin:'1234',role:'arbitro',name:'Ricardo Lozano',matchId:hm.id,tourId:'T1',exp:T+' 23:59',demo:true,revoked:false,created:T},
               {code:'PLA-001',pin:'4821',role:'planillero',name:'Laura Méndez',matchId:hm.id,tourId:'T1',exp:T+' 23:59',demo:true,revoked:false,created:T});
  /* U12 en inscripción */
  const t2T=[['Halcones U12 A','Club Halcones',1],['Halcones U12 B','Club Halcones'],['Toros Cali U12','Toros',1],['Toros Cali U12 B','Toros'],['Panteras Palmira U12','Panteras'],['Linces Jamundí U12','Linces'],['Cóndores Tuluá U12','Cóndores'],['Gacelas Candelaria U12','Gacelas']].map(x=>mkTeam(St,rng,x[0],x[1],x[2],10));
  St.tours.push({id:'T2',name:'Copa de Integración U12',cat:'U12',fmt:'gc',ngroups:2,third:true,start:addDays(T,14),venue:'Coliseo Halcones · Sede Sur',courts:['Cancha 1','Cancha 2'],owner:'club',status:'inscripcion',teams:t2T,groups:[],lot:{},matches:[],awards:{campeon:1,sub:1,tercero:1,mvp:1,anotador:1,defensor:0,fairplay:1},prize:'Medallas para todos los participantes',pub:false});
  /* organizador externo: eliminación directa U16 */
  const t3T=[['Águilas U16','Águilas',1],['Titanes U16','Titanes',1],['Cobras U16','Cobras'],['Halcones U16','Club Halcones'],['Leones U16','Leones'],['Tiburones U16','Tiburones'],['Jaguares U16','Jaguares'],['Búhos U16','Búhos']].map(x=>mkTeam(St,rng,x[0],x[1],x[2],11));
  const t3={id:'T3',name:'Torneo Jueces del Valle U16',cat:'U16',fmt:'ko',ngroups:0,third:true,start:addDays(T,-3),venue:'Coliseo El Pueblo · Cali',courts:['Cancha central','Cancha auxiliar'],owner:'org',status:'cruces',teams:t3T,groups:[],lot:{},matches:[],awards:{campeon:1,sub:1,tercero:1,mvp:1,anotador:1,defensor:1,fairplay:1},prize:'Trofeos y bolsa de premios para los tres primeros',pub:true};
  t3T.forEach((id,i)=>t3.lot[id]=i);
  addKoRound(t3,[[t3T[0],t3T[7]],[t3T[3],t3T[4]],[t3T[1],t3T[6]],[t3T[2],t3T[5]]],1);
  t3.matches.forEach((m,k)=>{m.date=addDays(T,-3);if(k<2){const h=55+Math.floor(rng()*25);let a=45+Math.floor(rng()*25);if(a===h)a+=3;m.base=Object.assign(genBase(rng,team(m.home),h),genBase(rng,team(m.away),a));m.status='closed';m.signed={by:'Colegio de Jueces',at:m.date}}});
  St.tours.push(t3);
  if(old&&old.length)St.tours.push(...old);
});

/* ---------- acceso de mesa ---------- */
function accessFor(code){code=String(code||'').trim().toUpperCase();return (S().mesa||[]).find(a=>a.code===code)}
const valid=a=>a&&!a.revoked&&(a.demo||a.exp>=nowStr());
X.matchLogin=function(code){
  const a=accessFor(code);if(!valid(a))return null;const t=(S().tours||[]).find(x=>x.id===a.tourId),m=t&&t.matches.find(x=>x.id===a.matchId);if(!m)return null;
  return {email:'mesa+'+a.code,name:a.name,role:MESA[a.role].r,title:MESA[a.role].l+' · '+t.name,matchId:a.matchId,tourId:a.tourId,mesaRole:a.role,pin:a.pin};
};
function mesaCan(k){
  if(isSup()||MANAGE.includes(role()))return true;
  if(!isMesa())return false;const mr=user().mesaRole;
  const P={planillero:['score'],estadistico:['stat'],arbitro:['ref','sign'],comisario:['reopen','wo','sign']};
  return (P[mr]||[]).includes(k);
}
function qrSvg(code){const r=rngF([...code].reduce((s,c)=>s*31+c.charCodeAt(0),7)%2147483647||7),N=21,c=[];
  const fin=(x,y)=>`<rect x="${x}" y="${y}" width="7" height="7" fill="#111"/><rect x="${x+1}" y="${y+1}" width="5" height="5" fill="#fff"/><rect x="${x+2}" y="${y+2}" width="3" height="3" fill="#111"/>`;
  for(let y=0;y<N;y++)for(let x=0;x<N;x++){if((x<8&&y<8)||(x>N-9&&y<8)||(x<8&&y>N-9))continue;if(r()>.5)c.push(`<rect x="${x}" y="${y}" width="1" height="1" fill="#111"/>`)}
  return `<svg class="tr-qr" viewBox="0 0 ${N} ${N}" shape-rendering="crispEdges" role="img" aria-label="Código QR de acceso ${esc(code)}">${c.join('')}${fin(0,0)}${fin(N-7,0)}${fin(0,N-7)}</svg>`}

/* ---------- consultas ---------- */
const tours=()=>S().tours||[];
const visibleTours=()=>tours().filter(t=>isSup()?true:role()==='org'?t.owner==='org':t.owner==='club');
const curT=()=>tours().find(t=>t.id===ui().t_id);
function findMatch(mid){for(const t of tours()){const m=t.matches.find(x=>x.id===mid);if(m)return {t,m}}return {}}
const stageLabel=(t,m)=>m.stage==='grupo'?'Grupo '+m.group+' · fecha '+m.round:m.stage==='tercero'?'Tercer puesto':roundLabel(koMs(t).filter(x=>x.round===m.round).length);
const fmtClock=s=>{s=Math.max(0,Math.round(s||0));return String(Math.floor(s/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0')};
const perLabel=p=>p<=4?'Periodo '+p:'Prórroga '+(p-4);

function matchRow(t,m,opts){
  opts=opts||{};const [h,a]=score(m),w=winner(m),st=m.status;
  const sc=m.bye?'—':st==='pend'?'vs':`${h} - ${a}`;
  const stB=m.bye?badge('Pasa directo'):m.wo?badge('W.O.','warn'):st==='live'?badge('En vivo','lime'):st==='closed'?badge('Final','ok'):badge('Programado');
  const acts=[];
  if(!m.bye&&!opts.ro){if(canManage()||st!=='pend')acts.push(`<button class="btn sm ${st==='live'?'lime':''}" data-act="t_sheet" data-id="${m.id}">${ic('clipboard')} ${st==='closed'?'Acta':canManage()?'Planilla':'Ver'}</button>`);
    if(st==='pend'&&(canManage()||mesaCan('wo')))acts.push(`<button class="btn sm ghost" data-act="t_wo" data-id="${m.id}">W.O.</button>`)}
  return `<div class="tr-mw"><div class="tr-meta"><span>${esc(opts.label||stageLabel(t,m))}</span><span>${esc(fD(m.date))} · ${esc(m.time||'')} · ${esc(m.court||'')}</span></div>
  <div class="tr-m"><span class="h ${w&&w===m.home?'w':''}">${esc(tname(m.home))}</span><span class="sc">${sc}</span><span class="a ${w&&w===m.away?'w':''}">${m.bye?'<span class="mut">descansa</span>':esc(tname(m.away))}</span></div>
  <div class="tr-meta"><span>${stB}${m.signed?' <span class="mut">Acta firmada</span>':''}</span><span class="acts">${acts.join('')}</span></div></div>`;
}

/* ---------- NAV ---------- */
X.NAV=X.NAV||[];
X.NAV.push({view:'tournaments',label:'Torneos',icon:'trophy',group:'Torneos',roles:['super','dir','coord','coach','org','ref','scorer']});

/* ---------- vista: lista ---------- */
X.V.tournaments=()=>{
  if(isMesa())return mesaHome();
  const L=visibleTours(),orgT=tours().filter(t=>t.owner==='org'),orgPlayed=orgT.reduce((s,t)=>s+t.matches.filter(m=>m.status==='closed'&&!m.bye).length,0);
  const live=[];L.forEach(t=>t.matches.filter(m=>m.status==='live').forEach(m=>live.push({t,m})));
  const next=[];L.forEach(t=>t.matches.filter(m=>m.status==='pend'&&!m.bye&&m.date>=today()).forEach(m=>next.push({t,m})));next.sort((a,b)=>(a.m.date+a.m.time).localeCompare(b.m.date+b.m.time));
  const usage=role()==='org'||isSup()?`<div class="kpis">${X.kpi('Partidos registrados',orgPlayed,'en tus torneos','o')}${X.kpi('Consumo del mes','USD '+Math.max(29,orgPlayed*1.5).toFixed(2).replace('.',','),'USD 1,50 por partido · mínimo USD 29','b')}${X.kpi('Plan alternativo','USD 99','suscripción con 150 partidos')}${X.kpi('Torneos activos',orgT.filter(t=>t.status!=='finalizado').length)}</div>`:'';
  return X.head(role()==='org'?'Torneos · Colegio de Jueces del Valle':'Torneos','Crea torneos de baloncesto, sortea grupos, lleva la planilla en vivo y premia automáticamente.',canManage()?`<button class="btn pri" data-act="t_new">${ic('plus')} Nuevo torneo</button>`:'')+usage+
  (live.length||next.length?`<div class="card hero court c-o"><div class="tr-hero"><div class="ch"><h2>${live.length?'En vivo ahora':'Próximo partido'}</h2>${live.length?badge('En vivo','lime'):''}</div>${(live.length?live:next).slice(0,2).map(x=>matchRow(x.t,x.m,{label:x.t.name+' · '+stageLabel(x.t,x.m)})).join('')}</div></div>`:'')+
  `<div class="g2">${L.map(t=>{const tot=t.matches.filter(m=>!m.bye).length,pl=t.matches.filter(m=>m.status==='closed'&&!m.bye).length,pod=podium(t);
    const stTxt={inscripcion:['Inscripción abierta','warn'],grupos:['Fase de grupos','blue'],cruces:['Eliminatorias','pri'],finalizado:['Finalizado','ok']}[t.status]||[t.status];
    return `<div class="card c-${t.status==='finalizado'?'l':t.status==='inscripcion'?'b':'o'}" data-act="t_open" data-id="${t.id}" style="cursor:pointer"><div class="ch"><h3>${esc(t.name)}</h3>${badge(stTxt[0],stTxt[1])}</div>
    <p class="mut">${esc(t.cat)} · ${esc(FMT[t.fmt])}${t.fmt==='gc'?' ('+t.ngroups+' grupos)':''} · ${t.teams.length} equipos${isSup()?' · '+(t.owner==='org'?'organizador externo':'club'):''}</p>
    <p class="note">${ic('map')} ${esc(t.venue)}</p>
    <div class="track"><i style="width:${tot?Math.round(pl/tot*100):0}%"></i></div><div class="ch"><small class="mut">${pl} de ${tot} partidos jugados</small>${pod[0]?`<small class="tr-q">${ic('trophy')} ${esc(tname(pod[0]))}</small>`:''}</div></div>`}).join('')||'<p class="empty">Aún no hay torneos. Crea el primero.</p>'}</div>`;
};
function mesaHome(){
  const u=user(),{t,m}=findMatch(u.matchId);
  if(!t)return X.head('Mesa de control','Tu acceso no tiene un partido asignado o fue revocado.');
  const desc={planillero:'Registras puntos, faltas, tiempos muertos y cambios en tiempo real.',estadistico:'Registras rebotes, asistencias, robos, tapones y pérdidas.',arbitro:'Registras técnicas y antideportivas y firmas el acta final con tu PIN.',comisario:'Supervisas, resuelves incidencias, declaras W.O. y puedes reabrir actas (queda auditado).'}[u.mesaRole]||'';
  return X.head('Hola, '+(u.name||'').split(' ')[0],`${esc(MESA[u.mesaRole]?MESA[u.mesaRole].l:'Mesa')} · acceso temporal solo para este partido`)+
  `<div class="card hero court c-o">${matchRow(t,m,{label:t.name+' · '+stageLabel(t,m),ro:true})}<button class="btn pri lg" data-act="t_sheet" data-id="${m.id}">${ic('clipboard')} Abrir planilla</button></div>
  <div class="card c-b"><h3>Tus permisos</h3><p>${esc(desc)}</p><p class="note">${ic('wifioff')} La planilla funciona sin conexión: los eventos se guardan en el dispositivo y se sincronizan al volver la señal.</p></div>`;
}

/* ---------- vista: detalle ---------- */
X.V.tour=()=>{
  const t=curT();if(!t)return '<p class="empty">Torneo no encontrado.</p>';
  const tabs=[['equipos','Equipos'],['sorteo',t.fmt==='liga'?'Calendario base':'Sorteo']];
  if(t.fmt!=='ko')tabs.push(['grupos',t.fmt==='liga'?'Tabla':'Grupos y tabla']);
  if(t.fmt!=='liga')tabs.push(['cuadro','Cuadro final']);
  tabs.push(['calendario','Calendario'],['stats','Estadísticas'],['premios','Premiación']);
  if(canManage())tabs.push(['accesos','Accesos de mesa']);
  tabs.push(['publica','Vista pública']);
  const tab=tabs.some(x=>x[0]===ui().t_tab)?ui().t_tab:(t.status==='inscripcion'?'sorteo':t.fmt==='ko'?'cuadro':'grupos');
  const body={equipos:tabTeams,sorteo:tabDraw,grupos:tabGroups,cuadro:tabBracket,calendario:tabCal,stats:tabStats,premios:tabAwards,accesos:tabAccess,publica:tabPublic}[tab](t);
  return `<div class="card hero court"><div class="ch"><div><h1>${esc(t.name)}</h1><p class="mut">${esc(t.cat)} · ${esc(FMT[t.fmt])}${t.fmt==='gc'?' · '+t.ngroups+' grupos':''}${t.third?' · con partido por el 3er puesto':''} · ${esc(t.venue)}</p></div>
  <div class="acts"><button class="btn" data-act="t_back">Volver</button>${canManage()?`<button class="btn ${t.pub?'':'pri'}" data-act="t_pub" data-id="${t.id}">${ic('eye')} ${t.pub?'Despublicar':'Publicar'}</button>`:''}</div></div>
  <p class="note">${ic('trophy')} ${esc(t.prize||'Premiación por definir')}</p></div>
  <div class="tabs">${tabs.map(([k,l])=>`<button class="${k===tab?'on':''}" data-act="t_tab" data-id="${k}">${l}</button>`).join('')}</div>${body}`;
};
X.V._tour=()=>{const d=ui().t_draw;clearInterval(ui().t_div);if(d&&d.running){ui().t_div=setInterval(()=>{const el=document.getElementById('tr-draw');const dd=ui().t_draw;if(!el||!dd){clearInterval(ui().t_div);return}dd.shown++;if(dd.shown>=dd.seq.length){dd.shown=dd.seq.length;dd.running=false;clearInterval(ui().t_div)}X.render()},750)}};

function tabTeams(t){
  const open=t.status==='inscripcion'&&canManage(),sel=ui().t_team;
  return `<div class="card c-b"><div class="ch"><h3>${t.teams.length} equipos inscritos</h3>${open?`<button class="btn sm pri" data-act="t_addTeam" data-id="${t.id}">${ic('plus')} Inscribir equipo</button>`:''}</div>
  ${t.status!=='inscripcion'?'<p class="note">La inscripción está cerrada porque el sorteo ya se realizó.</p>':'<p class="note">Marca cabezas de serie: se ubican primero, una por grupo. Dos equipos del mismo club no caen en el mismo grupo.</p>'}
  <div class="list">${t.teams.map(id=>{const tm=team(id);if(!tm)return '';return `<div class="li" style="display:grid;gap:8px"><div class="ch"><span><b>${esc(tm.name)}</b> <span class="mut">· ${esc(tm.club)}</span> ${tm.seed?badge('Cabeza de serie','pri'):''}</span>
    <span class="acts"><button class="btn sm ghost" data-act="t_team" data-id="${id}">${tm.players.length} jugadores</button>${open?`<button class="btn sm" data-act="t_seed" data-id="${id}">${tm.seed?'Quitar cabeza':'Cabeza de serie'}</button><button class="btn sm ghost" data-act="t_delTeam" data-id="${id}">${ic('x')}</button>`:''}</span></div>
    ${sel===id?`<div class="scroll"><table class="t"><thead><tr><th>#</th><th>Jugador</th></tr></thead><tbody>${tm.players.map(p=>`<tr><td class="num mono">${p.num}</td><td>${esc(p.name)}${p.aid?' '+badge('Club','lime'):''}</td></tr>`).join('')}</tbody></table></div>${canManage()?`<button class="btn sm" data-act="t_addPlayer" data-id="${id}">${ic('plus')} Agregar jugador</button>`:''}`:''}</div>`}).join('')}</div></div>`;
}
function tabDraw(t){
  if(t.status!=='inscripcion'){
    if(t.fmt==='ko')return `<div class="card"><h3>Sorteo realizado</h3><p class="mut">Cuadro inicial con cabezas de serie en extremos opuestos. Consulta la pestaña Cuadro final.</p></div>`;
    return `<div class="card"><h3>Sorteo realizado</h3><div class="tr-draw">${t.groups.map(g=>`<div class="tr-grp"><h3>${t.fmt==='liga'?'Liga':'Grupo '+esc(g.n)}</h3>${g.teams.map(id=>`<div class="tr-tm"><span>${esc(tname(id))}</span>${team(id)&&team(id).seed?badge('CS','pri'):''}</div>`).join('')}</div>`).join('')}</div><p class="note">Calendario generado con el método de Berger. Ver pestaña Calendario.</p></div>`;
  }
  if(!canManage())return '<p class="empty">El sorteo aún no se realiza.</p>';
  if(t.teams.length<3)return '<p class="empty">Inscribe al menos 3 equipos para sortear.</p>';
  if(t.fmt==='liga')return `<div class="card c-o"><h3>Liga todos contra todos</h3><p class="mut">${t.teams.length} equipos · ${t.teams.length*(t.teams.length-1)/2} partidos en ${t.teams.length%2?t.teams.length:t.teams.length-1} fechas (método de Berger).</p><button class="btn pri" data-act="t_liga" data-id="${t.id}">${ic('calendar')} Generar calendario</button></div>`;
  const d=ui().t_draw&&ui().t_draw.tid===t.id?ui().t_draw:null;
  const seeds=t.teams.filter(id=>team(id)&&team(id).seed),rest=t.teams.filter(id=>!(team(id)&&team(id).seed));
  const shownSet=d?d.seq.slice(0,d.shown):[];const placed=new Set(shownSet.map(x=>x.team));
  const pots=`<div class="g2"><div class="card flat"><h3>Bombo 1 · cabezas de serie</h3><div class="tr-pot">${seeds.map(id=>`<span class="chip ${placed.has(id)?'':'on'}">${esc(tname(id))}</span>`).join('')||'<span class="mut">Sin cabezas de serie</span>'}</div></div><div class="card flat"><h3>Bombo 2 · resto</h3><div class="tr-pot">${rest.map(id=>`<span class="chip ${placed.has(id)?'':'on'}">${esc(tname(id))}</span>`).join('')}</div></div></div>`;
  let board='';
  if(d){if(t.fmt==='ko'){const order=d.seq.slice(0,d.shown).map(x=>x.team);board=`<div class="tr-draw" id="tr-draw">${d.pairs.map((p,i)=>`<div class="tr-grp"><h3>Llave ${i+1}</h3>${p.map(id=>`<div class="tr-tm ${order.includes(id)&&order[order.length-1]===id?'new':''}">${order.includes(id)||!id?esc(id?tname(id):'Descansa'):'<span class="mut">…</span>'}</div>`).join('')}</div>`).join('')}</div>`}
    else{const G={};d.groups.forEach(g=>G[g]=[]);shownSet.forEach(x=>G[x.group].push(x.team));const last=shownSet[shownSet.length-1];
      board=`<div class="tr-draw" id="tr-draw">${d.groups.map(g=>`<div class="tr-grp"><h3>Grupo ${g}</h3>${G[g].map(id=>`<div class="tr-tm ${last&&last.team===id?'new':''}"><span>${esc(tname(id))}</span><small class="mut">${esc(team(id).club)}</small></div>`).join('')||'<span class="mut">Esperando…</span>'}</div>`).join('')}</div>`}}
  const done=d&&d.shown>=d.seq.length;
  return `<div class="card c-o"><div class="ch"><h3>Sorteo ${t.fmt==='ko'?'del cuadro':'de fase de grupos'}</h3><span class="acts">${!d?`<button class="btn pri" data-act="t_draw" data-id="${t.id}">${ic('play')} Iniciar sorteo</button>`:done?`<button class="btn" data-act="t_draw" data-id="${t.id}">Repetir sorteo</button><button class="btn lime" data-act="t_drawOk" data-id="${t.id}">${ic('check')} Confirmar y generar calendario</button>`:`<button class="btn" data-act="t_drawSkip">Mostrar todo</button>`}</span></div>
  <p class="note">${t.fmt==='ko'?'Las cabezas de serie van a extremos opuestos del cuadro; si el número de equipos no es potencia de 2, las cabezas descansan en la primera ronda.':`${t.ngroups} grupos. Reglas: una cabeza de serie por grupo, grupos equilibrados y sin dos equipos del mismo club en el mismo grupo.`}</p>${pots}${board}</div>`;
}
function tabGroups(t){
  if(!t.groups.length)return '<p class="empty">Los grupos aparecen después del sorteo.</p>';
  const q=t.fmt==='gc'?2:0;
  return `<div class="${t.groups.length>1?'g2':''}">${t.groups.map(g=>{const s=standings(t,g.n);return `<div class="card c-b"><div class="ch"><h3>${t.fmt==='liga'?'Tabla general':'Grupo '+esc(g.n)}</h3>${q?`<small class="mut">Clasifican ${q}</small>`:''}</div>
  <div class="scroll"><table class="t"><thead><tr><th>#</th><th>Equipo</th><th>PJ</th><th>PG</th><th>PP</th><th>PF</th><th>PC</th><th>Dif</th><th>Pts</th></tr></thead><tbody>${s.map((r,i)=>`<tr><td class="num">${i+1}</td><td><b class="${i<q?'tr-q':''}">${esc(tname(r.id))}</b>${r.note?`<br><small class="mut">${esc(r.note)}</small>`:''}</td><td class="num">${r.pj}</td><td class="num">${r.pg}</td><td class="num">${r.pp}</td><td class="num">${r.pf}</td><td class="num">${r.pc}</td><td class="num">${r.pf-r.pc>0?'+':''}${r.pf-r.pc}</td><td class="num"><b>${r.pts}</b></td></tr>`).join('')}</tbody></table></div>
  <div class="tr-mw">${t.matches.filter(m=>m.stage==='grupo'&&m.group===g.n).map(m=>matchRow(t,m)).join('')}</div></div>`}).join('')}</div>
  <p class="note">Sistema FIBA: victoria 2 puntos, derrota 1, no presentado 0 (20-0). Desempate entre empatados: puntos en enfrentamientos directos, diferencia y tantos anotados entre ellos, diferencia general, tantos anotados y sorteo.</p>`;
}
function tabBracket(t){
  const ko=koMs(t),th=t.matches.find(m=>m.stage==='tercero');
  if(!ko.length){
    if(t.fmt!=='gc'||!t.groups.length)return '<p class="empty">El cuadro aparece después del sorteo.</p>';
    const st={};t.groups.forEach(g=>st[g.n]=standings(t,g.n).map(r=>r.id));const G=t.groups.map(g=>g.n);
    const pr=G.length>=4?[[G[0],G[1]],[G[1],G[0]],[G[2],G[3]],[G[3],G[2]]]:[[G[0],G[1]],[G[1],G[0]]];
    return `<div class="card c-o"><h3>Proyección de cruces con la tabla actual</h3><p class="note">Se confirman automáticamente al cerrar el último partido de grupos.</p><div class="tr-bracket"><div class="tr-round"><h3>${G.length>=4?'Cuartos':'Semifinales'}</h3>${pr.map(p=>`<div class="tr-slot">1${p[0]} <b>${esc(tname(st[p[0]][0]))}</b><br>vs 2${p[1]} <b>${esc(tname(st[p[1]][1]))}</b></div>`).join('')}</div><div class="tr-round"><h3>Final</h3><div class="tr-slot">Ganadores de semifinales</div>${t.third?'<div class="tr-slot">Tercer puesto: perdedores de semifinales</div>':''}</div></div></div>`;
  }
  const R=Math.max(...ko.map(m=>m.round)),first=ko.filter(m=>m.round===1).length;let total=1;while((first/2**(total-1))>1)total++;
  const cols=[];for(let r=1;r<=total;r++){const ms=ko.filter(m=>m.round===r).sort((a,b)=>a.slot-b.slot),n=first/2**(r-1);
    cols.push(`<div class="tr-round"><h3>${roundLabel(n)}</h3>${ms.length?ms.map(m=>matchRow(t,m,{label:roundLabel(n)+' '+(m.slot+1)})).join(''):Array.from({length:n},(_,i)=>`<div class="tr-slot">Por definir · llave ${i+1}</div>`).join('')}${r===total&&th?matchRow(t,th,{label:'Tercer puesto'}):''}</div>`)}
  const pod=podium(t);
  if(pod[0])cols.push(`<div class="tr-round"><h3>Campeón</h3><div class="tr-champ">${ic('trophy')}<div class="big">${esc(tname(pod[0]))}</div><small>Subcampeón: ${esc(tname(pod[1]))}${pod[2]?' · 3.º '+esc(tname(pod[2])):''}</small></div></div>`);
  return `<div class="card c-o"><div class="tr-bracket">${cols.join('')}</div></div>`;
}
function tabCal(t){
  if(!t.matches.length)return '<p class="empty">El calendario se genera con el sorteo.</p>';
  const ds=[...new Set(t.matches.filter(m=>!m.bye).map(m=>m.date))].sort();
  return ds.map(d=>`<div class="card"><div class="ch"><h3 style="text-transform:capitalize">${esc(fD(d))}</h3>${d===today()?badge('Hoy','pri'):''}</div><div class="tr-mw">${t.matches.filter(m=>m.date===d&&!m.bye).sort((a,b)=>(a.time||'').localeCompare(b.time||'')).map(m=>matchRow(t,m)).join('')}</div></div>`).join('');
}
function tabStats(t){
  const {P,T}=agg(t);if(!P.length)return '<p class="empty">Las estadísticas aparecen con el primer partido cerrado.</p>';
  const lead=(k,l)=>{const a=P.slice().sort((x,y)=>y[k]/y.g-x[k]/x.g).slice(0,5);return `<div class="card c-b"><h3>${l}</h3><div class="list">${a.map((p,i)=>`<div class="li"><span><b class="mono">${i+1}.</b> ${esc(p.name)} <small class="mut">#${p.num} · ${esc(tname(p.tid))}</small></span><b class="num mono">${(p[k]/p.g).toFixed(1)}</b></div>`).join('')}</div></div>`};
  return `<div class="g3">${lead('pts','Puntos por partido')}${lead('reb','Rebotes por partido')}${lead('ast','Asistencias por partido')}${lead('stl','Robos por partido')}${lead('blk','Tapones por partido')}${lead('val','Valoración por partido')}</div>
  <div class="card"><h3>Por equipo</h3><div class="scroll"><table class="t stack"><thead><tr><th>Equipo</th><th>PJ</th><th>PTS a favor</th><th>PTS en contra</th><th>REB</th><th>AST</th><th>Faltas</th></tr></thead><tbody>${T.sort((a,b)=>b.pf/b.g-a.pf/a.g).map(x=>`<tr><td data-l="Equipo"><b>${esc(tname(x.id))}</b></td><td data-l="PJ" class="num">${x.g}</td><td data-l="A favor" class="num">${(x.pf/x.g).toFixed(1)}</td><td data-l="En contra" class="num">${(x.pc/x.g).toFixed(1)}</td><td data-l="REB" class="num">${(x.reb/x.g).toFixed(1)}</td><td data-l="AST" class="num">${(x.ast/x.g).toFixed(1)}</td><td data-l="Faltas" class="num">${(x.fouls/x.g).toFixed(1)}</td></tr>`).join('')}</tbody></table></div><p class="note">Valoración = PTS + REB + AST + ROB + TAP − tiros fallados − pérdidas.</p></div>`;
}
function tabAwards(t){
  const aw=awards(t),pod=podium(t);
  return (pod[0]?`<div class="card hero c-o"><h2>Podio</h2><div class="tr-pod"><div class="p2">${ic('medal')}<b>${esc(tname(pod[1]))}</b><small>Subcampeón</small></div><div class="p1">${ic('trophy')}<b>${esc(tname(pod[0]))}</b><small>Campeón</small></div><div class="p3">${ic('medal')}<b>${esc(pod[2]?tname(pod[2]):'—')}</b><small>Tercer puesto</small></div></div></div>`:'')+
  `<div class="tr-aw">${AWARDS.filter(([k])=>t.awards&&t.awards[k]).map(([k,l])=>{const a=aw[k];return `<div class="card ${a?'c-o':''}">${ic(['campeon','sub','tercero'].includes(k)?'trophy':'medal')}<small class="mut">${l}</small><div class="who">${a?esc(a.who):'Por definir'}</div><small class="mut">${a?esc(a.sub):k==='mvp'?'Mayor valoración media con al menos 60% de partidos jugados':'Se calcula al avanzar el torneo'}</small></div>`}).join('')}</div>
  <p class="note">Los premios individuales se calculan en vivo con la planilla oficial. ${pod[0]?'Torneo finalizado: puedes publicar los resultados.':'Campeón, subcampeón y tercer puesto se definen al cerrar las finales.'}</p>`;
}
function tabAccess(t){
  const list=(S().mesa||[]).filter(a=>a.tourId===t.id);
  return `<div class="card c-o"><div class="ch"><h3>Accesos de mesa por partido</h3><button class="btn sm pri" data-act="t_access" data-id="${t.id}">${ic('plus')} Generar acceso</button></div>
  <p class="note">Árbitros, planilleros, estadísticos y comisarios entran sin crear cuenta: escanean el QR o escriben el código en la pantalla de ingreso ("Entrar con código de partido"). El acceso vence 2 horas después del partido y se puede revocar.</p>
  <div class="list">${list.slice().reverse().map(a=>{const {m}=findMatch(a.matchId),ok=valid(a);return `<div class="li"><div class="tr-acc">${qrSvg(a.code)}<div style="display:grid;gap:4px"><b class="mono" style="font-size:20px">${esc(a.code)}</b><span>${esc(MESA[a.role].l)} · ${esc(a.name)}</span><small class="mut">${m?esc(tname(m.home)+' vs '+tname(m.away)+' · '+fD(m.date)+' '+(m.time||'')):'Partido no disponible'}</small><small class="mut">PIN ${a.role==='arbitro'?'para firmar el acta':''}: <b class="mono">${esc(a.pin)}</b> · ${a.demo?'acceso de demostración':'vence '+esc(a.exp)}</small></div></div>
    <span class="acts">${a.revoked?badge('Revocado','bad'):ok?badge('Vigente','ok'):badge('Vencido','warn')}${!a.revoked?`<button class="btn sm ghost" data-act="t_revoke" data-id="${esc(a.code)}">Revocar</button>`:''}</span></div>`}).join('')||'<p class="empty">Aún no hay accesos. Genera uno por partido y rol.</p>'}</div></div>`;
}
function tabPublic(t){
  const slug=t.name.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
  const {P}=agg(t),top=P.slice().sort((a,b)=>b.pts/b.g-a.pts/a.g).slice(0,3);
  const recent=t.matches.filter(m=>!m.bye&&m.status!=='pend').sort((a,b)=>(b.status==='live')-(a.status==='live')||(b.date+b.time).localeCompare(a.date+a.time)).slice(0,4);
  const g=t.groups[0];
  return `<div class="g2"><div class="phone"><div class="ch"><b>${esc(t.name)}</b>${t.matches.some(m=>m.status==='live')?badge('En vivo','lime'):''}</div>
  <h3>Resultados</h3><div class="tr-mw">${recent.map(m=>matchRow(t,m,{ro:true})).join('')||'<p class="mut">Aún sin partidos.</p>'}</div>
  ${g&&t.fmt!=='ko'?`<h3>${t.fmt==='liga'?'Tabla':'Grupo '+esc(g.n)}</h3>${standings(t,g.n).map((r,i)=>`<div class="li"><span>${i+1}. ${esc(tname(r.id))}</span><b class="num mono">${r.pts} pts</b></div>`).join('')}`:''}
  <h3>Líderes en puntos</h3>${top.map(p=>`<div class="li"><span>#${p.num} ${esc(shortN(p.name))} <small class="mut">${esc(tname(p.tid))}</small></span><b class="num mono">${(p.pts/p.g).toFixed(1)}</b></div>`).join('')||'<p class="mut">—</p>'}</div>
  <div class="card c-b"><h3>Portal público para invitados</h3><p class="mut">Familias, equipos visitantes y aficionados siguen resultados, tabla, cuadro y líderes sin crear cuenta.</p><p>${t.pub?`Enlace: <b class="mono" style="overflow-wrap:anywhere">torneos.athlos.demo/${esc(slug)}</b>`:badge('Aún no publicado')}</p><p class="note">${ic('shield')} Protección de menores: solo se muestra nombre corto y número. Sin fotos, documentos ni edades.</p></div></div>`;
}

/* ---------- vista: planilla ---------- */
const curM=()=>findMatch(ui().t_mid);
X.V.sheet=()=>{
  const {t,m}=curM();if(!m)return '<p class="empty">Partido no encontrado.</p>';
  if(isMesa()&&user().matchId!==m.id)return '<p class="empty">Tu acceso no corresponde a este partido.</p>';
  const b=box(m),[h,a]=score(m),closed=m.status==='closed',sel=ui().t_sel||{},off=!!ui().t_off,pend=(m.events||[]).filter(e=>e.pending).length;
  const voided=new Set((m.events||[]).filter(e=>e.type==='VOID').map(e=>e.target));
  const tf=s=>(m.events||[]).filter(e=>e.team===s&&e.period===m.period&&['PF','TEC','ANT'].includes(e.type)&&!voided.has(e.id)).length;
  const tos=s=>(m.events||[]).filter(e=>e.team===s&&e.type==='TO'&&!voided.has(e.id)).length;
  const can=k=>!closed&&mesaCan(k);
  const side=(s,tid)=>{const tm=team(tid);if(!tm)return '';return `<div class="card ${s==='h'?'c-o':'c-b'}"><div class="ch"><h3>${esc(tm.name)}</h3><span class="acts">${tf(s)>=4?badge('Bonus','warn'):''}<small class="mut">Faltas periodo ${tf(s)} · TM ${tos(s)}</small></span></div>
    <div class="tr-pls">${tm.players.map(p=>{const L=b[p.id]||zero(),out=L.pf>=5;return `<button class="tr-pl ${sel.pid===p.id?'on':''} ${out?'out':''}" data-act="t_sel" data-id="${s}|${p.id}" ${closed?'disabled':''}><span class="n">${p.num}</span><span>${esc(shortN(p.name))}${out?' '+badge('5F','bad'):''}</span><b class="mono">${pts(L)}</b><small class="mut mono">${L.pf}F</small></button>`}).join('')}</div>
    ${can('score')?`<button class="btn sm" data-act="t_ev" data-id="TO|${s}">${ic('clock')} Tiempo muerto</button>`:''}</div>`};
  const selP=sel.pid?((team(sel.team==='h'?m.home:m.away)||{players:[]}).players.find(p=>p.id===sel.pid)):null;
  const btn=(ty,l,k,cls)=>can(k)?`<button class="btn ${cls||''}" data-act="t_ev" data-id="${ty}" ${selP?'':'disabled'}>${l}</button>`:'';
  const acts=closed?'':`<div class="card"><div class="ch"><h3>${selP?`#${selP.num} ${esc(selP.name)}`:'Selecciona un jugador'}</h3>${mesaCan('score')||mesaCan('stat')||mesaCan('ref')?'':badge('Solo lectura')}</div>
    <div class="tr-acts">${btn('P2','+2','score','pri')}${btn('P3','+3','score','pri')}${btn('FT','+1 TL','score','pri')}${btn('M2','Fallo 2','score')}${btn('M3','Fallo 3','score')}${btn('MFT','Fallo TL','score')}${btn('PF','Falta','score','danger')}${btn('RO','Reb. of.','stat','blue')}${btn('RD','Reb. def.','stat','blue')}${btn('AST','Asist.','stat','blue')}${btn('STL','Robo','stat','blue')}${btn('BLK','Tapón','stat','blue')}${btn('TOV','Pérdida','stat')}${btn('TEC','Técnica','ref','danger')}${btn('ANT','Antidep.','ref','danger')}</div></div>`;
  const ev=(m.events||[]).filter(e=>e.type!=='VOID').slice().reverse().slice(0,25);
  const pl=pid=>{for(const tid of [m.home,m.away]){const p=(team(tid)||{players:[]}).players.find(x=>x.id===pid);if(p)return p}return null};
  const boxT=tid=>{const tm=team(tid);if(!tm)return '';return `<div class="card"><h3>${esc(tm.name)}</h3><div class="scroll"><table class="t"><thead><tr><th>#</th><th>Jugador</th><th>MIN</th><th>PTS</th><th>2P</th><th>3P</th><th>TL</th><th>REB</th><th>AST</th><th>ROB</th><th>TAP</th><th>PER</th><th>FAL</th><th>VAL</th></tr></thead><tbody>${tm.players.map(p=>{const L=b[p.id]||zero();return `<tr><td class="num mono">${p.num}</td><td>${esc(shortN(p.name))}</td><td class="num">${L.min||'—'}</td><td class="num"><b>${pts(L)}</b></td><td class="num">${L.p2m}-${L.p2a}</td><td class="num">${L.p3m}-${L.p3a}</td><td class="num">${L.ftm}-${L.fta}</td><td class="num">${reb(L)}</td><td class="num">${L.ast}</td><td class="num">${L.stl}</td><td class="num">${L.blk}</td><td class="num">${L.tov}</td><td class="num">${L.pf}</td><td class="num">${val(L)}</td></tr>`}).join('')}</tbody></table></div></div>`};
  return `<div class="ch"><div><h1>Planilla oficial</h1><p class="mut">${esc(t.name)} · ${esc(stageLabel(t,m))} · ${esc(m.court||'')}</p></div><div class="acts">${isMesa()?'':`<button class="btn" data-act="t_back2">Volver</button>`}${isMesa()?badge(MESA[user().mesaRole]?MESA[user().mesaRole].l:'Mesa','blue'):''}</div></div>
  <div class="card hero court c-o"><div class="tr-board"><div><div class="tn">${esc(tname(m.home))}</div><small class="mut">Local</small></div><div><div class="score">${h} : ${a}</div><div class="tr-clock" id="tr-clock">${closed?'FINAL':fmtClock(m.clock)}</div><small class="mut">${closed?'Acta cerrada':esc(perLabel(m.period))}</small></div><div><div class="tn">${esc(tname(m.away))}</div><small class="mut">Visitante</small></div></div>
  ${closed?`<div class="ch"><span>${ic('check')} Acta firmada por ${esc(m.signed?m.signed.by:'—')} · ${esc(m.signed?m.signed.at:'')}</span>${mesaCan('reopen')?`<button class="btn sm ghost" data-act="t_reopen" data-id="${m.id}">Reabrir acta</button>`:''}</div>`:
  `<div class="acts" style="justify-content:center">${can('score')?`<button class="btn ${ui().t_run?'':'lime'}" data-act="t_clock">${ic(ui().t_run?'clock':'play')} ${ui().t_run?'Pausar':'Iniciar reloj'}</button><button class="btn" data-act="t_period">Fin de ${m.period<4?'periodo':'prórroga'}</button>`:''}
  <button class="btn ${off?'danger':''}" data-act="t_off">${ic(off?'wifioff':'wifi')} ${off?'Sin conexión':'En línea'}</button>${mesaCan('sign')?`<button class="btn pri" data-act="t_close" data-id="${m.id}">${ic('check')} Cerrar y firmar acta</button>`:''}</div>
  ${pend||off?`<p class="sim">${off?'Modo sin conexión: los eventos se guardan en este dispositivo. ':''}${pend} evento${pend===1?'':'s'} pendiente${pend===1?'':'s'} de sincronizar.</p>`:''}`}</div>
  ${acts}<div class="g2">${side('h',m.home)}${side('a',m.away)}</div>
  <div class="card"><div class="ch"><h3>Registro de jugadas</h3><small class="mut">Cada jugada es un evento inmutable. Anular crea un evento de corrección.</small></div><div class="tr-log">${ev.map(e=>{const p=pl(e.pid),vd=voided.has(e.id);return `<div class="tr-ev ${vd?'void':''}"><span class="mono mut">${esc(perLabel(e.period).replace('Periodo ','P').replace('Prórroga ','OT'))} ${esc(e.clock||'')}</span><span><b>${esc(EVL[e.type]||e.type)}</b> · ${e.pid&&p?'#'+p.num+' '+esc(shortN(p.name)):esc(tname(e.team==='h'?m.home:m.away))}${e.pending?' '+badge('Pendiente','warn'):''}</span>${!vd&&!closed&&mesaCan(KIND[e.type]||'score')?`<button class="btn sm ghost" data-act="t_void" data-id="${e.id}">Anular</button>`:'<span></span>'}</div>`}).join('')||'<p class="mut">Aún no hay jugadas registradas.</p>'}</div></div>
  <div class="g2">${boxT(m.home)}${boxT(m.away)}</div>`;
};
X.V._sheet=()=>{clearInterval(ui().t_iv);if(!ui().t_run)return;
  ui().t_iv=setInterval(()=>{const el=document.getElementById('tr-clock'),{m}=curM();if(!el||!m||m.status==='closed'){clearInterval(ui().t_iv);ui().t_run=false;return}
    m.clock=Math.max(0,(m.clock||0)-1);el.textContent=fmtClock(m.clock);if(m.clock%10===0)X.save();if(m.clock===0){clearInterval(ui().t_iv);ui().t_run=false;X.save();X.toast('Fin del '+perLabel(m.period).toLowerCase());X.render()}},1000)};

/* ---------- acciones ---------- */
function drawGroups(t){
  const G=Math.max(2,t.ngroups||2),names='ABCDEFGH'.slice(0,G).split(''),shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
  const seeds=shuffle(t.teams.filter(id=>team(id).seed)),rest=shuffle(t.teams.filter(id=>!team(id).seed)),cap=Math.ceil(t.teams.length/G),grp={},seq=[];names.forEach(n=>grp[n]=[]);
  const place=id=>{let c=names.filter(n=>grp[n].length<cap&&!grp[n].some(x=>team(x).club===team(id).club));if(!c.length)c=names.filter(n=>grp[n].length<cap);const mn=Math.min(...c.map(n=>grp[n].length));c=c.filter(n=>grp[n].length===mn);const g=c[Math.floor(Math.random()*c.length)];grp[g].push(id);seq.push({team:id,group:g})};
  seeds.slice(0,G).forEach((id,i)=>{grp[names[i]].push(id);seq.push({team:id,group:names[i]})});
  seeds.slice(G).concat(rest).forEach(place);
  return {tid:t.id,groups:names,seq,grp,shown:0,running:true};
}
function drawKO(t){
  const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
  const order=shuffle(t.teams.filter(id=>team(id).seed)).concat(shuffle(t.teams.filter(id=>!team(id).seed)));let size=1;while(size<order.length)size*=2;
  const pos=[0,1];while(pos.length<size){const n=pos.length*2,nx=[];pos.forEach(p=>{nx.push(p,n-1-p)});pos.splice(0,pos.length,...nx)}
  const slots=new Array(size).fill(null);pos.forEach((p,i)=>{slots[i]=order[p]||null});
  const pairs=[];for(let i=0;i<size;i+=2)pairs.push([slots[i],slots[i+1]]);
  return {tid:t.id,pairs,seq:order.map(id=>({team:id})),shown:0,running:true};
}
const reduced=()=>{try{return matchMedia('(prefers-reduced-motion: reduce)').matches}catch(e){return false}};
function addEvent(type){
  const {t,m}=curM();if(!m||m.status==='closed')return;const sel=ui().t_sel||{};let s=sel.team,pid=sel.pid;
  if(type.startsWith('TO|')){s=type.split('|')[1];pid=null;type='TO'}
  if(!mesaCan(KIND[type]||'score'))return X.toast('Tu rol de mesa no puede registrar esta jugada.');
  if(type!=='TO'&&!pid)return X.toast('Selecciona primero un jugador.');
  if(type==='TO'&&(m.events||[]).filter(e=>e.team===s&&e.type==='TO').length>=5)return X.toast('Sin tiempos muertos disponibles.');
  m.seq=(m.seq||0)+1;if(m.status==='pend')m.status='live';
  m.events.push({id:X.uid?X.uid('ev'):'ev'+Date.now(),seq:m.seq,type,team:s,pid,period:m.period,clock:fmtClock(m.clock),ts:nowStr(),by:user().name||'',pending:!!ui().t_off});
  if(type==='PF'||type==='TEC'||type==='ANT'){const L=box(m)[pid];if(L&&L.pf>=5)X.toast('Jugador con 5 faltas: debe salir del partido.')}
  X.save();X.render();
}
Object.assign(X.A,{
  t_open:id=>{ui().t_id=id;ui().t_tab=null;ui().t_team=null;X.go('tour')},
  t_back:()=>X.go('tournaments'),
  t_back2:()=>{const {t}=curM();if(t)ui().t_id=t.id;X.go('tour')},
  t_tab:k=>{ui().t_tab=k;X.render()},
  t_pub:id=>{const t=tours().find(x=>x.id===id);if(!t)return;t.pub=!t.pub;X.log((t.pub?'Publicó':'Despublicó')+' torneo '+t.name);X.save();X.render();X.toast(t.pub?'Torneo publicado para invitados':'Torneo privado')},
  t_new:()=>X.form({title:'Nuevo torneo de baloncesto',intro:'Formato FIBA: victoria 2, derrota 1. Escribe un equipo por línea: <b>Equipo | Club | s</b> (la "s" marca cabeza de serie).',submit:'Crear torneo',ok:'Torneo creado: realiza el sorteo',fields:[
    {id:'n',label:'Nombre',req:1,value:'Copa Navideña U12'},
    {id:'c',label:'Categoría',type:'select',options:['U8','U10','U12','U14','U16','U18'],value:'U12',half:1},{id:'f',label:'Formato',type:'select',options:[['gc2','Grupos + cruces (2 grupos)'],['gc4','Grupos + cruces (4 grupos)'],['liga','Liga todos contra todos'],['ko','Eliminación directa']],half:1},
    {id:'d',label:'Fecha de inicio',type:'date',value:addDays(today(),10),half:1},{id:'th',label:'Partido por el 3er puesto',type:'select',options:[['1','Sí'],['0','No']],half:1},
    {id:'v',label:'Sede',value:'Coliseo Halcones · Sede Norte',half:1},{id:'k',label:'Canchas (separadas por coma)',value:'Cancha 1, Cancha 2',half:1},
    {id:'tm',label:'Equipos',type:'textarea',req:1,value:'Halcones U12 | Club Halcones | s\nToros Cali | Toros | s\nPanteras Palmira | Panteras\nLinces Jamundí | Linces\nCóndores Tuluá | Cóndores\nDelfines Buenaventura | Delfines\nÁguilas Yumbo | Águilas\nHalcones U12 B | Club Halcones'},
    {id:'pz',label:'Premios del torneo (texto)',value:'Trofeo y medallas para los tres primeros; balón firmado para el MVP'},
    {type:'html',html:'<p class="note">Premios automáticos:</p>'},
    ...AWARDS.map(([k,l])=>({id:'aw_'+k,label:l,type:'check',value:1}))],
    onSubmit:v=>{const lines=v.tm.split('\n').map(x=>x.trim()).filter(Boolean);const names=new Set();const parsed=[];
      for(const ln of lines){const [n,c,s]=ln.split('|').map(x=>(x||'').trim());if(!n)continue;if(names.has(n.toLowerCase()))return 'Equipo repetido: '+n;names.add(n.toLowerCase());parsed.push([n,c||n,/^s/i.test(s||'')])}
      const fmt=v.f==='liga'?'liga':v.f==='ko'?'ko':'gc',ng=v.f==='gc4'?4:fmt==='gc'?2:0;
      if(parsed.length<3)return 'Ingresa al menos 3 equipos.';if(fmt==='gc'&&parsed.length<ng*2)return 'Con '+ng+' grupos necesitas al menos '+(ng*2)+' equipos.';
      const rng=rngF(Date.now()%100000);const ids=parsed.map(p=>mkTeam(S(),rng,p[0],p[1],p[2],10));
      const aw={};AWARDS.forEach(([k])=>aw[k]=v['aw_'+k]?1:0);
      const t={id:X.uid?X.uid('T'):'T'+Date.now(),name:v.n,cat:v.c,fmt,ngroups:ng,third:v.th==='1',start:v.d,venue:v.v,courts:v.k.split(',').map(x=>x.trim()).filter(Boolean),owner:role()==='org'?'org':'club',status:'inscripcion',teams:ids,groups:[],lot:{},matches:[],awards:aw,prize:v.pz,pub:false};
      S().tours.push(t);ui().t_id=t.id;ui().t_tab='sorteo';ui().t_draw=null;X.log('Creó torneo '+v.n+' ('+FMT[fmt]+')');setTimeout(()=>X.go('tour'),0)}}),
  t_addTeam:tid=>{const t=tours().find(x=>x.id===tid);X.form({title:'Inscribir equipo',ok:'Equipo inscrito',fields:[{id:'n',label:'Nombre del equipo',req:1},{id:'c',label:'Club',req:1},{id:'s',label:'Cabeza de serie',type:'check'},{id:'p',label:'Jugadores a generar (demo)',type:'number',min:5,max:15,value:10}],
    onSubmit:v=>{if(t.teams.some(id=>tname(id).toLowerCase()===v.n.toLowerCase()))return 'Ya existe un equipo con ese nombre.';t.teams.push(mkTeam(S(),rngF(Date.now()%9999),v.n,v.c,v.s,Math.min(15,Math.max(5,+v.p||10))));X.log('Inscribió '+v.n+' en '+t.name)}})},
  t_seed:id=>{const tm=team(id);if(tm){tm.seed=!tm.seed;X.save();X.render()}},
  t_delTeam:id=>{const t=curT();if(!t)return;X.openModal('Retirar equipo',`<p>¿Retirar a <b>${esc(tname(id))}</b> del torneo?</p>`,`<button class="btn" data-act="close">Cancelar</button><button class="btn danger" data-act="t_delTeamOk" data-id="${id}">Retirar</button>`)},
  t_delTeamOk:id=>{const t=curT();t.teams=t.teams.filter(x=>x!==id);X.log('Retiró equipo '+tname(id));X.closeModal();X.save();X.render()},
  t_team:id=>{ui().t_team=ui().t_team===id?null:id;X.render()},
  t_addPlayer:id=>{const tm=team(id);X.form({title:'Agregar jugador · '+tm.name,ok:'Jugador agregado',fields:[{id:'n',label:'Nombre',req:1,half:1},{id:'num',label:'Número',type:'number',min:0,max:99,req:1,half:1}],
    onSubmit:v=>{if(tm.players.some(p=>p.num===+v.num))return 'Ese número ya está en uso.';if(tm.players.length>=15)return 'Máximo 15 jugadores por planilla.';tm.players.push({id:id+'_m'+Date.now(),num:+v.num,name:v.n})}})},
  t_draw:id=>{const t=tours().find(x=>x.id===id);ui().t_draw=t.fmt==='ko'?drawKO(t):drawGroups(t);if(reduced()){ui().t_draw.shown=ui().t_draw.seq.length;ui().t_draw.running=false}X.render()},
  t_drawSkip:()=>{const d=ui().t_draw;if(d){d.shown=d.seq.length;d.running=false}X.render()},
  t_drawOk:id=>{const t=tours().find(x=>x.id===id),d=ui().t_draw;if(!d||d.tid!==id)return;t.lot={};d.seq.forEach((x,i)=>t.lot[x.team]=i);
    if(t.fmt==='ko'){t.matches=[];addKoRound(t,d.pairs,1);t.matches.forEach(m=>m.date=t.start);t.status='cruces';advance(t)}
    else{t.groups=d.groups.map(n=>({n,teams:d.grp[n]}));scheduleGroups(t);t.status='grupos'}
    ui().t_draw=null;ui().t_tab=t.fmt==='ko'?'cuadro':'grupos';X.log('Confirmó sorteo de '+t.name);X.save();X.render();X.toast('Sorteo confirmado: calendario generado')},
  t_liga:id=>{const t=tours().find(x=>x.id===id);t.groups=[{n:'Liga',teams:t.teams.slice()}];t.teams.forEach((x,i)=>t.lot[x]=i);scheduleGroups(t);t.status='grupos';ui().t_tab='grupos';X.log('Generó calendario de liga '+t.name);X.save();X.render();X.toast('Calendario de liga generado')},
  t_sheet:mid=>{ui().t_mid=mid;ui().t_sel=null;ui().t_run=false;X.go('sheet')},
  t_sel:id=>{const [team,pid]=id.split('|');ui().t_sel={team,pid};X.render()},
  t_ev:addEvent,
  t_void:eid=>{const {m}=curM();if(!m)return;const e=m.events.find(x=>x.id===eid);if(!e)return;if(!mesaCan(KIND[e.type]||'score'))return X.toast('Tu rol no puede anular esta jugada.');
    m.seq=(m.seq||0)+1;m.events.push({id:X.uid?X.uid('ev'):'ev'+Date.now(),seq:m.seq,type:'VOID',target:eid,team:e.team,period:m.period,clock:fmtClock(m.clock),ts:nowStr(),by:user().name||'',pending:!!ui().t_off});X.log('Anuló jugada '+(EVL[e.type]||e.type));X.save();X.render()},
  t_clock:()=>{ui().t_run=!ui().t_run;X.save();X.render()},
  t_period:()=>{const {m}=curM();if(!m)return;ui().t_run=false;if(m.period>=4){const [h,a]=score(m);if(h!==a)return X.toast('Fin del tiempo reglamentario: cierra y firma el acta.')}m.period++;m.clock=m.period>4?300:600;X.save();X.render();X.toast(perLabel(m.period))},
  t_off:()=>{const {m}=curM();ui().t_off=!ui().t_off;if(!ui().t_off&&m){const n=m.events.filter(e=>e.pending).length;m.events.forEach(e=>delete e.pending);X.save();X.toast(n?n+' eventos sincronizados sin duplicados':'Conexión restablecida')}X.render()},
  t_close:mid=>{const {t,m}=findMatch(mid);if(!m)return;const [h,a]=score(m);if(h===a)return X.toast('No hay empate en baloncesto: juega la prórroga.');
    if(m.events.some(e=>e.pending))return X.toast('Sincroniza los eventos pendientes antes de cerrar el acta.');
    const u=user();X.form({title:'Cerrar y firmar acta',intro:`Resultado final: <b>${esc(tname(m.home))} ${h} - ${a} ${esc(tname(m.away))}</b>. Al firmar se congela el partido y se actualizan tabla, cuadro y premios.`,submit:'Firmar acta',ok:'Acta cerrada y firmada',fields:[{id:'p',label:'PIN del árbitro',type:'password',req:1,ph:'4 dígitos'},{type:'html',html:m.refPin==='1234'?'<p class="sim">PIN de demostración del árbitro: 1234</p>':''}],
      onSubmit:v=>{if(v.p!==m.refPin)return 'PIN incorrecto.';ui().t_run=false;m.status='closed';m.signed={by:(MESA[u.mesaRole]&&u.mesaRole==='arbitro'?u.name:(S().mesa||[]).filter(x=>x.matchId===m.id&&x.role==='arbitro').map(x=>x.name)[0])||'Árbitro principal',at:nowStr()};
        X.log('Cerró acta '+tname(m.home)+' '+h+'-'+a+' '+tname(m.away));try{X.alertTo('staff','Resultado final '+t.name+': '+tname(m.home)+' '+h+'-'+a+' '+tname(m.away))}catch(e){}advance(t)}})},
  t_reopen:mid=>{const {m}=findMatch(mid);X.form({title:'Reabrir acta',intro:'Solo el comisario u organizador. Queda en auditoría.',submit:'Reabrir',ok:'Acta reabierta',fields:[{id:'r',label:'Motivo',req:1,value:'Corrección de anotación en el último periodo'}],
    onSubmit:v=>{const {t}=findMatch(mid);if(t&&m.stage==='ko'&&(koMs(t).some(x=>x.round>m.round)||t.matches.some(x=>x.stage==='tercero'&&x.round>m.round)))return 'La siguiente ronda ya fue generada con este resultado.';if(t&&m.stage==='grupo'&&koMs(t).length)return 'Los cruces ya fueron generados con este resultado.';m.status='live';m.signed=null;if(t&&t.status==='finalizado')t.status=t.fmt==='liga'?'grupos':'cruces';X.log('Reabrió acta ('+v.r+')')}})},
  t_wo:mid=>{const {t,m}=findMatch(mid);X.form({title:'Declarar W.O.',intro:'El equipo ausente pierde 0-20 y suma 0 puntos de clasificación.',submit:'Declarar',ok:'W.O. registrado',fields:[{id:'w',label:'Equipo que no se presentó',type:'select',options:[['home',tname(m.home)],['away',tname(m.away)]]},{id:'r',label:'Observación',value:'No se presentó 15 minutos después de la hora oficial'}],
    onSubmit:v=>{m.wo=v.w;m.status='closed';m.signed={by:user().name||'Comisario',at:nowStr()};X.log('Declaró W.O. en '+tname(m.home)+' vs '+tname(m.away)+' ('+v.r+')');advance(t)}})},
  t_access:tid=>{const t=tours().find(x=>x.id===tid),ms=t.matches.filter(m=>m.status!=='closed'&&!m.bye);if(!ms.length)return X.toast('No hay partidos pendientes para asignar.');
    X.form({title:'Generar acceso de mesa',intro:'El acceso es temporal, solo para el partido elegido, y vence 2 horas después.',submit:'Generar',ok:'Acceso generado',fields:[{id:'m',label:'Partido',type:'select',options:ms.map(m=>[m.id,tname(m.home)+' vs '+tname(m.away)+' · '+fD(m.date)+' '+(m.time||'')])},{id:'r',label:'Rol',type:'select',options:Object.keys(MESA).map(k=>[k,MESA[k].l]),half:1},{id:'n',label:'Nombre de la persona',req:1,half:1}],
      onSubmit:v=>{const m=t.matches.find(x=>x.id===v.m);let code;do{code=MESA[v.r].p+'-'+String(Math.floor(100+Math.random()*900))}while(accessFor(code));const pin=String(Math.floor(1000+Math.random()*9000));
        const [hh,mm]=(m.time||'18:00').split(':').map(Number),eh=Math.min(23,hh+4);const exp=m.date+' '+String(eh).padStart(2,'0')+':'+(eh===23?'59':String(mm).padStart(2,'0'));
        S().mesa.push({code,pin,role:v.r,name:v.n,matchId:m.id,tourId:t.id,exp,demo:false,revoked:false,created:today()});if(v.r==='arbitro')m.refPin=pin;X.log('Generó acceso '+code+' ('+MESA[v.r].l+') para '+tname(m.home)+' vs '+tname(m.away))}})},
  t_revoke:code=>{const a=accessFor(code);if(!a)return;a.revoked=true;X.log('Revocó acceso de mesa '+code);X.save();X.render();X.toast('Acceso '+code+' revocado')}
});
})();
