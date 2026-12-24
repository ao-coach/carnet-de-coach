/* =========================================================
   REPÈRES DU TRANSCRIPT (4.5.0) : les grands temps d'une séance, nommés à la main (+) ou collés en liste (LLM).
   Rangés dans le fichier de la séance, à part du transcript : c.p = [[secondes, nom], …] (04b-textes.js).
   ========================================================= */
/* une ligne = une heure et un nom ; tolère [ ], gras, puces, numéros, plages « de – à », tableaux.
   Rend {ok: [[s, nom]], ko: [lignes sans heure valable]} ; max = fin de la séance, en secondes */
const RPH='(?:(\\d{1,2}):)?(\\d{1,3}):(\\d{2})(?:[.,]\\d{1,3})?',RPL=new RegExp(`[\\[(|*_\`\\s]*(?<![\\d:])${RPH}(?![\\d:])(?:[\\])*_\`\\s]*(?:-|–|—|→|à|to)[\\[(*_\`\\s]*${RPH.replace(/\((?!\?)/g,'(?:')}(?![\\d:]))?[\\])|*_\`\\s]*`);/* i18n-ok : expression régulière */
function repParse(txt,max){const ok=[],ko=[];String(txt||'').split(/\r?\n/).forEach(l=>{if(!l.trim()||/^[\s|:*_-]+$/.test(l))return;const m=l.match(RPL),s=m?(+m[1]||0)*3600+ +m[2]*60+ +m[3]:0;
  if(!m||s>max+60){ko.push(l.trim());return}
  const a=l.slice(0,m.index).replace(/^[\s|#>*•·–—-]+/,'').replace(/^\d+\s*[.)|]?\s*$|^\d+\s*[.)|]\s*/,''),z=l.slice(m.index+m[0].length),
   n=[a,z].map(x=>x.replace(/\*\*|__|`/g,'').replace(/^[\s|:.•→>–—-]+|[\s|:–—-]+$/g,'')).filter(Boolean).join(' ').replace(/\s*\|\s*/g,' · ').trim();
  if(n)ok.push([s,n.slice(0,80)]);else ko.push(l.trim())});return{ok,ko}}
/* le repère se pose sur la réplique la plus proche ; H = heures du texte, croissantes ou non */
const repSnap=(s,H)=>H.reduce((b,h)=>Math.abs(h-s)<Math.abs(b-s)?h:b,H[0]);
/* liste posée sur le texte ; deux noms tombés sur la même réplique sont réunis */
function repFit(L,H){const M=new Map();if(H.length)L.forEach(([s,n])=>{const h=repSnap(s,H),o=M.get(h);M.set(h,!o||o===n?n:(o+' · '+n).slice(0,80))});return repClean([...M])}
const repText=L=>L.map(([s,n])=>`${pad(s/3600|0)}${hms(s).slice(-6)} ${n}`).join('\n');
const repAsk=()=>TR("Voici la transcription d'une séance de coaching. Découpe-la en 5 à 10 grands temps.")+'\n'+TR('Réponds uniquement par une liste, une ligne par temps, sans introduction ni conclusion, sous cette forme exacte :')+'\n00:12:34 '+TR('Titre court')+'\n'+TR("L'heure est celle de la première réplique du temps, recopiée telle quelle depuis la transcription. Le titre fait 6 mots au plus.");
/* titres des repères dans un transcript affiché (trRows) */
function repHeads(vue,L,f){vue.querySelectorAll('.rep').forEach(x=>x.remove());if(!L.length)return;const T=[...vue.querySelectorAll('.trt[data-s]')],M=new Map();T.forEach(e=>{if(!M.has(+e.dataset.s))M.set(+e.dataset.s,e)});if(!T.length)return;const H=[...M.keys()];
 L.forEach(([s,n],i)=>{const e=M.get(repSnap(s,H)),d=document.createElement('div');d.className='rep';d.dataset.r=s;d.innerHTML=`<span class="rno">${i+1}</span><button type="button" class="rti">${esc(f?f(n):n)}</button>`;e.before(d)})}
/* bande des grands temps : un bloc par repère, large comme sa durée ; o = {dur, name(n), go(s)} */
function repBand(el,L,o){el.innerHTML='';if(!L.length||!o.dur)return;const W=el.clientWidth||600,B=(L[0][0]>30?[[0,null]]:[]).concat(L),x=s=>`calc(8px + (100% - 16px) * ${Math.min(1,s/o.dur)})`;
 B.forEach(([s,n],i)=>{const a=i?s:0,z=Math.max(a,Math.min(o.dur,i+1<B.length?B[i+1][0]:o.dur)),k=L.findIndex(r=>r[0]===s&&n!=null),w=(z-a)/o.dur*(W-16),b=document.createElement('button');b.type='button';b.dataset.k=k;b.className=n==null?'vd':'rc'+k%4;b.style.left=x(a);b.style.width=`max(12px,calc((100% - 16px) * ${(z-a)/o.dur} - 2px))`;
  const t=n==null?TR('Avant le premier repère'):o.name(n);if(w<54){b.classList.add('pt');b.textContent=n==null?'':k+1}else{const c=document.createElement('span');c.textContent=(n==null?'':k+1+'. ')+t;b.append(c)}
  b.setAttribute('aria-label',`${t}, ${hms(a)}`);const off=()=>el.querySelector('.bul')?.remove(),on=()=>{off();const u=document.createElement('div');u.className='bul';u.innerHTML=`${esc(t)}<small>${hms(s)} · ${Math.max(1,Math.round((z-a)/60))} min</small>`;el.append(u);const h=u.offsetWidth/2,c=8+(a+z)/2/o.dur*(W-16);u.style.left=Math.max(h,Math.min(W-h,c))+'px'};
  b.onmouseenter=b.onfocus=on;b.onmouseleave=b.onblur=off;b.onclick=()=>{off();o.go(s)};el.append(b)})}
function repLit(el,L,v){let k=-1;L.forEach((r,i)=>{if(r[0]<=v)k=i});if(el.dataset.on===String(k)&&el.querySelector('.on'))return;el.dataset.on=k;el.querySelectorAll('button').forEach(b=>{const on=+b.dataset.k===k;b.classList.toggle('on',on);on?b.setAttribute('aria-current','true'):b.removeAttribute('aria-current')})}
/* répliques d'un transcript : HTML à partir de trParse */
function trRows(TO){const V=[];return TO.map(x=>{if(x.h!=null)return`<h2 class="u">${esc(x.h)}</h2>`;let c='';if(x.w!=null){const f=pli(x.w).t;c=f=='coach'?'co':/^(\[|client|coache)/.test(f)?'cl':'v'+((V.includes(f)?V.indexOf(f):V.push(f)-1)%4)}
  return`<div class="trt"${x.s!=null?' data-s="'+x.s+'"':''}>${x.s!=null?`<span class="ts">${pad(x.s/3600|0)}${hms(x.s).slice(-6)}</span>`:''}${x.w!=null?`<span class="qui ${c}">${esc(x.w)}</span> `:''}<span class="u">${esc(x.x)}</span></div>`}).join('')}
