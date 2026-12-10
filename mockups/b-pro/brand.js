/* ATHLOS · Marca del club
   Cada club solo personaliza dos cosas: su logo y sus colores institucionales.
   Al subir el logo, la app propone los colores a partir de él (se pueden ajustar).
   Tipografías, distribución y colores de estado (asistencia, alertas) no cambian,
   para que la app se lea igual de clara en todos los clubes. */
(function(){
const AX=window.AX,esc=AX.esc||(t=>String(t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])));
const DEF={c1:'#FF6B1A',c2:'#FF3D7F',logo:null,auto:true,pal:[]};
AX.seedHooks.push(S=>{if(!S.brand)S.brand=Object.assign({},DEF,AX.BRAND_SEED||{})});

/* ---------- color ---------- */
const hx=h=>{h=h.replace('#','');if(h.length===3)h=h.split('').map(c=>c+c).join('');return[0,2,4].map(i=>parseInt(h.substr(i,2),16))};
const toHex=(r,g,b)=>'#'+[r,g,b].map(v=>Math.max(0,Math.min(255,Math.round(v))).toString(16).padStart(2,'0')).join('').toUpperCase();
function hsl(r,g,b){r/=255;g/=255;b/=255;const M=Math.max(r,g,b),m=Math.min(r,g,b),l=(M+m)/2;let h=0,s=0;if(M!==m){const d=M-m;s=l>.5?d/(2-M-m):d/(M+m);h=M===r?(g-b)/d+(g<b?6:0):M===g?(b-r)/d+2:(r-g)/d+4;h*=60}return[h,s,l]}
function fromHsl(h,s,l){h=((h%360)+360)%360;const k=n=>(n+h/30)%12,a=s*Math.min(l,1-l),f=n=>l-a*Math.max(-1,Math.min(k(n)-3,9-k(n),1));return toHex(f(0)*255,f(8)*255,f(4)*255)}
const lum=h=>{const[r,g,b]=hx(h).map(v=>{v/=255;return v<=.03928?v/12.92:Math.pow((v+.055)/1.055,2.4)});return .2126*r+.7152*g+.0722*b};
const contrast=(a,b)=>{const x=lum(a),y=lum(b);return(Math.max(x,y)+.05)/(Math.min(x,y)+.05)};
const ink=(c1,c2)=>{const w=Math.min(contrast(c1,'#FFFFFF'),contrast(c2,'#FFFFFF')),d=Math.min(contrast(c1,'#0A0A0C'),contrast(c2,'#0A0A0C'));return d>w?'#0A0A0C':'#FFFFFF'};
/* Color secundario cuando el logo tiene un solo color: misma familia, tono vecino y más profundo */
const derive=c=>{const[h,s,l]=hsl(...hx(c));return fromHsl(h+28,Math.min(1,s*1.05),Math.max(.32,l-.14))};
/* Sobre el fondo oscuro de la app el color principal debe verse: si es muy oscuro se aclara */
const visible=c=>{const[h,s,l]=hsl(...hx(c));return contrast(c,'#141418')<3?fromHsl(h,s,Math.min(.62,l+.25)):c};

/* ---------- imagen ---------- */
const loadImg=src=>new Promise((ok,ko)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=ko;i.src=src});
function canvasOf(im,max){const r=Math.min(1,max/Math.max(im.naturalWidth||max,im.naturalHeight||max)),w=Math.max(1,Math.round((im.naturalWidth||max)*r)),h=Math.max(1,Math.round((im.naturalHeight||max)*r));const c=document.createElement('canvas');c.width=w;c.height=h;c.getContext('2d').drawImage(im,0,0,w,h);return c}
/* Paleta del logo: agrupa por tono los píxeles con color (ignora transparentes, negros, blancos y grises) */
async function palette(src){
 const c=canvasOf(await loadImg(src),120),d=c.getContext('2d').getImageData(0,0,c.width,c.height).data,B={};
 for(let i=0;i<d.length;i+=4){if(d[i+3]<140)continue;const[h,sat,l]=hsl(d[i],d[i+1],d[i+2]);if(sat<.3||l<.16||l>.9)continue;
  const k=Math.round(h/15)%24,ch=Math.max(d[i],d[i+1],d[i+2])-Math.min(d[i],d[i+1],d[i+2]);(B[k]=B[k]||[]).push([d[i],d[i+1],d[i+2],ch])}
 /* peso de cada tono = cuánto color aporta; su color representativo = el cuarto más vivo de sus píxeles (evita el borde difuminado) */
 const L=Object.entries(B).map(([k,px])=>{px.sort((a,b)=>b[3]-a[3]);const top=px.slice(0,Math.max(1,Math.ceil(px.length/4))),m=j=>top.reduce((a,p)=>a+p[j],0)/top.length;return{h:+k*15,w:px.reduce((a,p)=>a+p[3],0),hex:toHex(m(0),m(1),m(2))}});
 const tot=L.reduce((a,o)=>a+o.w,0)||1;
 return L.map(o=>({h:o.h,share:o.w/tot,hex:o.hex})).filter(x=>x.share>.03).sort((a,b)=>b.share-a.share).slice(0,5);
}
function pick(pal){if(!pal.length)return null;const c1=visible(pal[0].hex),o=pal.find(x=>Math.min(Math.abs(x.h-pal[0].h),360-Math.abs(x.h-pal[0].h))>=40&&x.share>.08);return{c1,c2:o?o.hex:derive(c1),single:!o}}
/* Quita un fondo sólido: si las esquinas son del mismo color, borra desde los bordes los píxeles parecidos */
async function clean(src){
 const im=await loadImg(src),c=canvasOf(im,480),x=c.getContext('2d'),W=c.width,H=c.height,D=x.getImageData(0,0,W,H),d=D.data;
 const at=(px,py)=>(py*W+px)*4,cs=[at(0,0),at(W-1,0),at(0,H-1),at(W-1,H-1)];
 if(cs.some(i=>d[i+3]<200))return{src:c.toDataURL('image/png'),removed:false};
 const ref=[0,1,2].map(j=>cs.reduce((a,i)=>a+d[i+j],0)/4),dist=i=>Math.hypot(d[i]-ref[0],d[i+1]-ref[1],d[i+2]-ref[2]);
 if(cs.some(i=>dist(i)>40))return{src:c.toDataURL('image/png'),removed:false};
 const seen=new Uint8Array(W*H),st=[];for(let px=0;px<W;px++){st.push(px,(H-1)*W+px)}for(let py=0;py<H;py++){st.push(py*W,py*W+W-1)}
 while(st.length){const p=st.pop();if(seen[p])continue;seen[p]=1;const i=p*4,dd=dist(i);if(dd>70)continue;d[i+3]=dd<38?0:Math.round(255*(dd-38)/32);const px=p%W,py=(p/W)|0;if(px>0)st.push(p-1);if(px<W-1)st.push(p+1);if(py>0)st.push(p-W);if(py<H-1)st.push(p+W)}
 x.putImageData(D,0,0);return{src:c.toDataURL('image/png'),removed:true};
}

/* ---------- aplicar ---------- */
function apply(){const S=AX.S;if(!S)return;const b=S.brand||DEF,R=document.documentElement.style;
 R.setProperty('--o',b.c1);R.setProperty('--o2',b.c2);R.setProperty('--on',ink(b.c1,b.c2));
 document.querySelectorAll('.clubmark').forEach(e=>{e.innerHTML=b.logo?`<img src="${esc(b.logo)}" alt="Logo del club">`:''})}
AX.brandApply=apply;
AX.brandImg=()=>{const b=AX.S&&AX.S.brand;return b&&b.logo?`<img class="clublogo" src="${esc(b.logo)}" alt="Logo del club">`:''};
const boot=AX.boot;AX.boot=()=>{boot();apply();autoFromLogo()};
/* Si el club trae logo pero aún no tiene colores definidos, se toman del logo */
async function autoFromLogo(){const b=AX.S.brand;if(!b.logo||!b.auto||b.pal&&b.pal.length)return;try{b.pal=await palette(b.logo);const p=pick(b.pal);if(p){b.c1=p.c1;b.c2=p.c2}AX.save&&AX.save();apply();AX.render&&AX.render()}catch(e){}}

/* ---------- vista ---------- */
const st={msg:''};
AX.NAV.push({view:'brand',label:'Marca del club',icon:'sparkle',group:'Plataforma',roles:['super','dir']});
const CSS=`
.clublogo{height:46px;width:auto;max-width:96px;object-fit:contain;flex:none}
.clubmark:empty{display:none}.clubmark.big img{width:min(220px,50vw);max-height:200px;object-fit:contain;filter:drop-shadow(0 0 24px color-mix(in srgb,var(--o) 35%,transparent))}
.clubmark.big:not(:empty)+.logo{font-size:18px;opacity:.85}.clubmark.big:not(:empty)+.logo i{width:18px;height:18px}
.br-g{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:16px}
.br-logo{display:grid;grid-template-columns:1fr 1fr;gap:10px}
.br-box{border-radius:16px;min-height:170px;display:grid;place-items:center;padding:16px;border:1px solid var(--line)}
.br-box img{max-width:100%;max-height:150px;object-fit:contain}.br-box.dk{background:#0A0A0C}.br-box.lt{background:#F4F4F6}
.br-box.chk{background:repeating-conic-gradient(#2a2a33 0 25%,#1b1b22 0 50%) 0 0/18px 18px}
.br-up{position:relative;overflow:hidden}.br-up input{position:absolute;inset:0;opacity:0;cursor:pointer}
.br-c{display:grid;grid-template-columns:auto 1fr auto;gap:10px;align-items:center;padding:10px;border:1px solid var(--line);border-radius:14px;background:var(--s2)}
.br-c input[type=color]{width:52px;height:44px;border:0;padding:0;background:none;cursor:pointer;border-radius:10px}
.br-c b{font-family:var(--fm);font-size:14px}.br-c small{display:block;color:var(--mut)}
.br-pal{display:flex;gap:8px;flex-wrap:wrap}.br-pal button{width:40px;height:40px;border-radius:12px;border:2px solid var(--line);cursor:pointer}
.br-pal button:hover{transform:scale(1.08)}
.br-prev{border-radius:20px;padding:18px;background:radial-gradient(420px 220px at 90% 0%,color-mix(in srgb,var(--o) 35%,transparent),transparent 70%),var(--s1);border:1px solid var(--line);display:grid;gap:12px}
.br-prev .row{display:flex;gap:10px;flex-wrap:wrap;align-items:center}
.br-hero{border-radius:16px;padding:16px;background:var(--grad);color:var(--on);display:flex;gap:14px;align-items:center}
.br-hero img{height:56px;width:auto;max-width:90px;object-fit:contain}.br-hero b{font-family:var(--fd);font-size:28px;font-weight:400;line-height:1}
.br-ok{font-size:12.5px;color:var(--mut)}
@media(max-width:860px){.br-g{grid-template-columns:1fr}}
@media(max-width:760px){.clublogo{height:38px;max-width:70px}}`;
{const el=document.createElement('style');el.textContent=CSS;document.head.appendChild(el)}
AX.V.brand=()=>{const b=AX.S.brand;
 const sw=(k,t,sub)=>`<label class="br-c"><input type="color" data-k="${k}" value="${b[k]}"><span><b>${b[k]}</b><small>${t}</small></span><small class="mut">${sub}</small></label>`;
 return AX.head('Marca del club','Solo se personalizan el logo y los colores institucionales. El resto de la app se mantiene igual para todos los clubes.')+`
 <div class="br-g"><div class="card c-o" style="display:grid;gap:14px"><div class="ch"><h3>1 · Logo</h3>${b.logo?'<button class="btn sm" data-act="br_del">Quitar logo</button>':''}</div>
  ${b.logo?`<div class="br-logo"><div class="br-box dk"><img src="${esc(b.logo)}" alt="Logo sobre fondo oscuro"></div><div class="br-box chk"><img src="${esc(b.logo)}" alt="Logo sin fondo"></div></div>`
   :`<div class="br-box chk"><p class="mut" style="text-align:center">Aún no hay logo.<br>Sube un PNG, JPG o SVG.</p></div>`}
  <div class="row" style="display:flex;gap:10px;flex-wrap:wrap"><label class="btn pri br-up">${b.logo?'Cambiar logo':'Subir logo'}<input type="file" id="brf" accept="image/png,image/jpeg,image/webp,image/svg+xml"></label></div>
  <p class="note">Si el logo trae un fondo de un solo color, la app lo quita sola. Lo ideal es un PNG sin fondo o un SVG.${st.msg?'<br><b>'+esc(st.msg)+'</b>':''}</p></div>
 <div class="card c-l" style="display:grid;gap:12px"><div class="ch"><h3>2 · Colores institucionales</h3>${b.logo?'<button class="btn sm" data-act="br_auto">Tomar del logo</button>':''}</div>
  ${sw('c1','Principal','Botones, menú activo, resaltados')}${sw('c2','Secundario','Degradados y acentos')}
  ${b.pal&&b.pal.length?`<div><small class="mut">Colores encontrados en el logo · toca uno para usarlo como principal</small><div class="br-pal" style="margin-top:6px">${b.pal.map(p=>`<button style="background:${p.hex}" title="${p.hex} · ${Math.round(p.share*100)} %" data-act="br_pal" data-id="${p.hex}"></button>`).join('')}</div></div>`:''}
  ${b.pal&&b.pal.length===1?'<p class="note">El logo tiene un solo color institucional; el secundario se generó en la misma familia de color.</p>':''}
  <button class="btn sm" data-act="br_reset" style="justify-self:start">Volver a los colores de ATHLOS</button></div></div>
 <div class="card" style="margin-top:16px;display:grid;gap:10px"><h3>Así se verá</h3><div class="br-prev">
  <div class="br-hero">${b.logo?`<img src="${esc(b.logo)}" alt="">`:''}<div><b>¡Hola, Samuel!</b><div>Nivel 3 · 1.840 XP</div></div></div>
  <div class="row"><button class="btn pri">Registrar sesión</button><button class="btn">Secundario</button><span class="badge" style="background:color-mix(in srgb,var(--o) 18%,transparent);color:var(--o)">Activo</span><span class="badge lime">Presente</span><span class="badge red">Alerta</span></div>
  <p class="br-ok">El texto sobre los botones se pone en ${ink(b.c1,b.c2)==='#FFFFFF'?'blanco':'negro'} automáticamente para que se lea bien (contraste ${contrast(b.c1,ink(b.c1,b.c2)).toFixed(1)}:1). Verde de asistencia y rojo de alertas no cambian con la marca.</p></div></div>`};
AX.V._brand=()=>{const f=document.getElementById('brf');if(f)f.onchange=async()=>{const file=f.files[0];if(!file)return;
  if(file.size>3e6){st.msg='El archivo pesa más de 3 MB. Usa una versión más liviana.';AX.render();return}
  const url=await new Promise(ok=>{const r=new FileReader();r.onload=()=>ok(r.result);r.readAsDataURL(file)});
  try{const isSvg=/svg/.test(file.type);let src=url,removed=false;if(!isSvg){const c=await clean(url);src=c.src;removed=c.removed}
   const b=AX.S.brand;b.logo=src;b.pal=await palette(src);const p=pick(b.pal);if(p){b.c1=p.c1;b.c2=p.c2}b.auto=false;
   st.msg=(removed?'Se quitó el fondo del logo. ':'')+(p?'Los colores se tomaron del logo; puedes ajustarlos.':'El logo no tiene colores definidos (es blanco, negro o gris); elige los colores a mano.');
   AX.log&&AX.log('Actualizó el logo del club');AX.save();AX.render()}catch(e){st.msg='No se pudo leer la imagen.';AX.render()}};
 document.querySelectorAll('.br-c input[type=color]').forEach(i=>{i.oninput=()=>{AX.S.brand[i.dataset.k]=i.value.toUpperCase();i.nextElementSibling.querySelector('b').textContent=i.value.toUpperCase();apply()};i.onchange=()=>{AX.log&&AX.log('Cambió colores institucionales');AX.save();AX.render()}})};
Object.assign(AX.A,{
 br_auto:async()=>{const b=AX.S.brand;b.pal=await palette(b.logo);const p=pick(b.pal);if(p){b.c1=p.c1;b.c2=p.c2;st.msg='Colores tomados del logo.'}else st.msg='El logo no tiene colores definidos.';AX.save();AX.render()},
 br_pal:id=>{const b=AX.S.brand;b.c1=visible(id);const o=(b.pal||[]).find(p=>p.hex!==id);b.c2=o&&Math.abs(hsl(...hx(o.hex))[0]-hsl(...hx(id))[0])>=40?o.hex:derive(b.c1);AX.save();AX.render()},
 br_reset:()=>{const b=AX.S.brand;b.c1=DEF.c1;b.c2=DEF.c2;st.msg='';AX.save();AX.render()},
 br_del:()=>{const b=AX.S.brand;b.logo=null;b.pal=[];st.msg='';AX.save();AX.render()}
});
})();
