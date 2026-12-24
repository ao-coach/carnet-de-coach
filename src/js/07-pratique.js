/* =========================================================
   PRATIQUE DÉLIBÉRÉE (1.5.0) : boussole de pratique (XP depuis 3.0.0), focus, actions,
   remarques par compétence, préparation de la supervision
   ========================================================= */
const PD=()=>DB.pd;
const mById=id=>metrics().find(m=>String(m.id)===String(id));
const PAST={cours:'en cours',pause:'en pause',acquise:'★ acquise'};
const MAXF=3,MAXA=3;
const actTypes=a=>a.types&&a.types.length?a.types:COACH;
const actsCours=()=>PD().lib.filter(a=>a.st=='cours');
const byDate=(a,b)=>a.date.localeCompare(b.date)||a.id-b.id;
function actRes(a,n=10){const all=E().filter(e=>e.pa&&e.pa[a.id]!=null).sort(byDate).map(e=>e.pa[a.id]),last=all.slice(-n);
 return{last,n:all.length,pct:last.length?Math.round(last.reduce((s,v)=>s+v,0)/2/last.length*100):null}}
function aisNow(mid){const s=E().filter(e=>e.ais&&e.ais[mid]).sort(byDate).map(e=>e.ais[mid]);const avg=a=>a.reduce((x,y)=>x+y,0)/a.length;
 const cur=s.slice(-5),pr=s.slice(-10,-5),v=cur.length?avg(cur):null,p=pr.length?avg(pr):null;
 return{s,v,p,tr:v==null||p==null?0:v-p>=.3?1:v-p<=-.3?-1:0}}
/* ---------- 3.0.0 : totaux d'XP (saisies + transferts reçus − transferts donnés) ---------- */
const XFERS=()=>PD().transferts||(PD().transferts=[]);
/* 3.5.0 : XP d'avant l'outil (coach.avant, voir avSync) : comptés dans les totaux des compétences, le total gagné et « à répartir » */
const AVO=()=>DB.coach.avant;
const avB=()=>avBudget(AVO()),avXp=()=>avXpOf(AVO(),metrics()),avLeft=()=>avLeftOf(AVO(),metrics());
const avPutN=()=>Object.values(avXp()).reduce((s,v)=>s+v,0),avNaN=()=>AVO().rep?.m==='na'?avB():0;
function xpTotals(){const T={};Object.entries(avXp()).forEach(([k,v])=>T[k]=v);E().forEach(e=>{if(e.xp)for(const[k,v] of Object.entries(e.xp))T[k]=(T[k]||0)+(+v||0)});
 XFERS().forEach(t=>{T[t.de]=(T[t.de]||0)-(+t.xp||0);T[t.vers]=(T[t.vers]||0)+(+t.xp||0)});return T}
function xpGain(L){const T={};L.forEach(e=>{if(e.xp)for(const[k,v] of Object.entries(e.xp))T[k]=(T[k]||0)+(+v||0)});return T}
const xp30=()=>xpGain(range(addDays(today(),-29),today()));
/* XP gagnés par une saisie : budget de pratique + XP de Facultés commerciales */
const xpEarned=e=>xpBudget(e)+xpFcOf(e);
function xpInfo(mid,T,G){T=T||xpTotals();G=G||xp30();const tot=Math.max(0,T[mid]||0);return{tot,d30:G[mid]||0,...xpLvl(tot)}}
const xpAbbr=l=>{const w=String(l||'').split(/[\s'’&\-]+/).filter(x=>x.length>2);return (w.length>1?w.slice(0,2).map(x=>x[0]):[(w[0]||String(l||'?'))[0]]).join('').toUpperCase()};
/* XP à répartir : saisies dont le budget n'est pas entièrement réparti (signalées en mode complet seulement) */
function xpPending(){let n=0,x=0;E().forEach(e=>{if(xpTodo(e)){n++;x+=xpLeft(e)}});const av=avLeft();return{n,x:x+av,av}}
const pendTxt=P=>P.n&&P.av?`${pl(P.n,'saisie')} et ton expérience`:P.av?'ton expérience avant l\'outil':pl(P.n,'saisie');/* i18n-ok : « {0} saisie(s) et ton expérience » dans I18N_EN */
const trTxt=t=>t>0?' ↗':t<0?' ↘':'';
const starsH=(v,cls)=>`<span class="pdst ${cls||''}">${[1,2,3,4,5].map(j=>`<i class="${v!=null&&j<=Math.round(v)?'on':''}">★</i>`).join('')}</span>`;
const dotsH=a=>`<span class="pdots">${a.last.map(v=>`<i class="r${v}"></i>`).join('')}${'<i class="r-"></i>'.repeat(Math.max(0,10-a.last.length))}</span>`;
const typesTxt=a=>actTypes(a).map(k=>TM[k]?.l||k).join(', ').toLowerCase();
/* remarques retenues pour la prochaine supervision */
/* 4.2.0 : avec les éléments du suivi des séances retenus (difficile, réussite) et les notes libres (x.it) */
const SUPK=['diff','rea','note'];
function supPool(){const R=[];E().forEach(e=>{if(!e.rem)return;Object.entries(e.rem).forEach(([mid,r])=>{if(r&&r.sup&&!r.sid)R.push({e,mid,r,key:e.id+':'+mid,d:e.date})})});
 (DB.suivi||[]).forEach(it=>{if(SUPK.includes(it.k)&&it.sup&&!it.sid&&it.st!='archive')R.push({it,e:E().find(y=>String(y.id)===String(it.eid))||null,key:'s:'+it.id,d:it.le||''})});
 return R.sort((a,b)=>b.d.localeCompare(a.d)||(!a.it&&!b.it?b.e.id-a.e.id:0))}
/* archives : remarques et éléments retirés de la préparation (restaurables), notes libres vues en supervision */
function supArch(){const R=[];E().forEach(e=>{if(!e.rem)return;Object.entries(e.rem).forEach(([mid,r])=>{if(r&&r.arch&&!r.sup&&!r.sid)R.push({e,mid,r,key:e.id+':'+mid,d:e.date})})});
 (DB.suivi||[]).forEach(it=>{if(SUPK.includes(it.k)&&(it.st=='archive'||(it.k=='note'&&it.sid)))R.push({it,e:E().find(y=>String(y.id)===String(it.eid))||null,key:'s:'+it.id,d:it.le||''})});
 return R.sort((a,b)=>b.d.localeCompare(a.d))}
const supHead=x=>{const src=x.e?` · ${esc(TM[x.e.type]?.l||x.e.type)}${x.e.pid!=null?' · '+esc(pname(x.e.pid)):''}`:'';
 if(x.it)return `<b>${esc(SULAB[x.it.k]||'')}</b> · ${dShort(x.d)}${src}`;const m=mById(x.mid);return `<b>${esc(m?.l||DB.supprimes?.m?.[x.mid]?.l||'Compétence supprimée')}</b> · ${dShort(x.d)}${src}`};
const supTxt=x=>x.it?x.it.t:x.r.t;
const prepOf=k=>{const P=PD().prep;if(!P[k])P[k]={on:true,t:''};return P[k]};

/* ---------- boussole d'aisance (graphique en toile, regroupé par discipline) ---------- */
const DISC_COL=['#C2416A','#2FA6AD','#4D8FB5','#9374C9','#D08A3C','#5E9E5A','#B5655B'];
function discGroups(M){const G=[];M.forEach(m=>{const d=(m.disc||'').trim();let g=G.find(x=>x.d.toLowerCase()==d.toLowerCase());if(!g){g={d,ms:[]};G.push(g)}g.ms.push(m)});
 let k=0;G.forEach(g=>{g.c=g.d?DISC_COL[k++%DISC_COL.length]:null});return G}
/* 3.0.0 : part des XP par compétence, normalisée sur la plus fournie ; les 30 derniers jours en pointillé (normalisés sur eux-mêmes) */
/* 3.2.1 : la boussole ne montre Facultés commerciales qu'avec le module ③ */
const mBous=()=>mActive().filter(m=>!m.fc||MOD('activite'));
function boussoleSVG(th){th=th||'app';const jeu=th=='jeu',G=discGroups(mBous()),L=G.flatMap(g=>g.ms.map(m=>({m,g})));if(L.length<3)return '';
 const W=820,H=580,cx=W/2,cy=H/2+4,R=185,hasD=G.some(x=>x.d),n=L.length,ang=i=>-Math.PI/2+i*2*Math.PI/n,F=PD().focus.map(String),P=th,T=xpTotals(),G30=xp30();
 const all0=L.map(({m,g})=>({m,g,...xpInfo(m.id,T,G30),f:F.includes(String(m.id))})),mx=Math.max(1,...all0.map(s=>s.tot)),m30=Math.max(0,...all0.map(s=>s.d30));
 const all=all0.map(s=>({...s,v:s.tot>0?s.tot/mx*5:null,v30:m30>0?s.d30/m30*5:0}));const EXT=[];
 const txt=jeu?'#E8EFEF':'var(--jet)',sub=jeu?'#9DB5B8':'#6B7275',grid=jeu?'rgba(255,255,255,.13)':'#E6E3EC',base=jeu?'#2BC1C8':'var(--am)';
 let g=`<defs><linearGradient id="bsw${P}" x1="0" y1="0" x2="1" y2=".35"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".42" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity="${jeu?.3:.55}"/><stop offset=".58" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#fff" stop-opacity="0"/><animateTransform attributeName="gradientTransform" type="translate" values="-1 0;1 0;1 0" keyTimes="0;.55;1" dur="6s" repeatCount="indefinite"/></linearGradient>`;
 if(jeu){g+=`<radialGradient id="pf${P}" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#F1DCA4" stop-opacity=".55"/><stop offset=".6" stop-color="#C2416A" stop-opacity=".35"/><stop offset="1" stop-color="#822239" stop-opacity=".25"/></radialGradient>
  <filter id="gl${P}" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="4" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
  <linearGradient id="pfg${P}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F6E3AE"/><stop offset="1" stop-color="#C9973F"/></linearGradient>
  <filter id="sh${P}" x="-50%" y="-50%" width="200%" height="200%"><feDropShadow dx="0" dy="2" stdDeviation="2.5" flood-color="#000" flood-opacity=".35"/></filter>`;
  G.forEach((gr,i)=>{const c=gr.c||base;g+=`<radialGradient id="nd${P}${i}" cx="35%" cy="30%" r="70%"><stop offset="0" stop-color="#fff"/><stop offset=".35" stop-color="${c}"/><stop offset="1" stop-color="${c}" stop-opacity=".8"/></radialGradient>`})}
 g+='</defs>';
 if(G.some(x=>x.d)){let k=0;G.forEach((gr,gi)=>{const len=gr.ms.length;if(gr.d){const a0=ang(k)-Math.PI/n+.04,a1=ang(k+len-1)+Math.PI/n-.04,rr=R+14,large=(a1-a0)>Math.PI?1:0;
   g+=`<path d="M${cx+Math.cos(a0)*rr} ${cy+Math.sin(a0)*rr} A${rr} ${rr} 0 ${large} 1 ${cx+Math.cos(a1)*rr} ${cy+Math.sin(a1)*rr}" stroke="${gr.c}" stroke-width="${jeu?5:2.5}" fill="none" stroke-linecap="round" ${jeu?`filter="url(#gl${P})"`:''}/>`;
   const am=(a0+a1)/2,rt=R+26,bottom=Math.sin(am)>0.15,p0=bottom?a1:a0,p1=bottom?a0:a1;
   const arcL=rt*(a1-a0),nc=gr.d.length,fs=Math.max(8,Math.min(12.5,(arcL*.94/nc-(nc>14?1:2))/.68)),ls=fs<11?1:2;
   g+=`<path id="ap${P}${gi}" d="M${cx+Math.cos(p0)*rt} ${cy+Math.sin(p0)*rt} A${rt} ${rt} 0 ${large} ${bottom?0:1} ${cx+Math.cos(p1)*rt} ${cy+Math.sin(p1)*rt}" fill="none"/><text dy="${bottom?10:-2}" style="font-size:${fs.toFixed(1)}px;font-weight:900;letter-spacing:${ls}px;fill:${gr.c}"><textPath href="#ap${P}${gi}" startOffset="50%" text-anchor="middle">${esc(gr.d.toUpperCase())}</textPath></text>`}k+=len})}
 [1,2,3,4,5].forEach(r=>{g+=`<polygon points="${all.map((_,i)=>[cx+Math.cos(ang(i))*R*r/5,cy+Math.sin(ang(i))*R*r/5].join(',')).join(' ')}" fill="none" stroke="${grid}"/>`});
 all.forEach((_,i)=>g+=`<line x1="${cx}" y1="${cy}" x2="${cx+Math.cos(ang(i))*R}" y2="${cy+Math.sin(ang(i))*R}" stroke="${grid}"/>`);
 const pts=all.map((s,i)=>[cx+Math.cos(ang(i))*R*(s.v||0)/5,cy+Math.sin(ang(i))*R*(s.v||0)/5]),PP=pts.map(p=>p.join(',')).join(' ');
 g+=jeu?`<polygon points="${PP}" fill="url(#pf${P})" stroke="#D9B66A" stroke-width="2.5" stroke-linejoin="round" filter="url(#gl${P})"/>`:`<polygon points="${PP}" fill="var(--am)" fill-opacity=".1" stroke="var(--am)" stroke-width="2" stroke-linejoin="round"/>`;
 g+=`<polygon points="${PP}" fill="url(#bsw${P})"/>`;
 if(m30>0){const P30=all.map((s,i)=>[cx+Math.cos(ang(i))*R*s.v30/5,cy+Math.sin(ang(i))*R*s.v30/5].join(',')).join(' ');g+=`<polygon points="${P30}" fill="none" stroke="${jeu?'#2BC1C8':'var(--afb)'}" stroke-width="2" stroke-dasharray="6 5" stroke-linejoin="round"><title>30 derniers jours</title></polygon>`}
 all.forEach((s,i)=>{const a=ang(i),[x,y]=pts[i],c=s.g.c||base,gi=G.indexOf(s.g);
  if(s.f)g+=jeu?`<circle cx="${x}" cy="${y}" r="15" fill="none" stroke="#F1DCA4" stroke-width="2" filter="url(#gl${P})"><animate attributeName="stroke-opacity" values="1;.4;1" dur="3s" repeatCount="indefinite"/></circle>`
   :`<circle cx="${x}" cy="${y}" r="11" fill="none" stroke="var(--am)" stroke-width="1.5"><animate attributeName="stroke-opacity" values="1;.4;1" dur="3s" repeatCount="indefinite"/></circle>`;
  g+=jeu?`<circle cx="${x}" cy="${y}" r="${s.v?9:6}" fill="${s.v?`url(#nd${P}${gi})`:'none'}" stroke="${c}" stroke-width="2" ${s.v?`filter="url(#sh${P})"`:'stroke-dasharray="3 3"'}/>`
   :`<circle cx="${x}" cy="${y}" r="${s.v?5.5:4}" fill="${s.v?c:'#fff'}" stroke="${c}" stroke-width="1.5" ${s.v?'':'stroke-dasharray="2 2"'}/>`;
  /* 3.5.0 : étiquettes plus loin du cercle quand les disciplines ont leur arc (le nom en arc ne touche plus la ligne « Niv. ») */
  const lx=cx+Math.cos(a)*(R+62),ly=cy+Math.sin(a)*(R+(hasD?68:54)),an=Math.cos(a)>.25?'start':Math.cos(a)<-.25?'end':'middle';
  /* 3.2.6 : compétence en focus = nom dans une pastille (bordeaux, nom en blanc) ; 3.5.0 : aussi dans le thème du jeu, en doré, à la place de la mention FOCUS */
  const nw=txtW(s.m.l,'800 16px Nunito'),pf=!!s.f,pw=nw+22,px=an=='start'?lx:an=='end'?lx-pw:lx-pw/2,l2y=pf?ly+21:ly+(jeu?15:14);
  g+=`<g class="bslab" data-cmp="${esc(s.m.id)}">`+(pf?`<rect x="${px}" y="${ly-23}" width="${pw}" height="26" rx="13" fill="${jeu?`url(#pfg${P})`:'var(--am)'}"${jeu?` filter="url(#sh${P})"`:''}/><text x="${px+pw/2}" y="${ly-4}" text-anchor="middle" style="font-size:16px;font-weight:800;fill:${jeu?'#3A2A08':'#fff'}">${esc(s.m.l)}</text>`
   :`<text x="${lx}" y="${ly-4}" text-anchor="${an}" style="font-size:16px;font-weight:800;fill:${txt}">${esc(s.m.l)}</text>`);
  const l2=s.tot?`Niv. ${s.L} · ${num(s.tot)} XP`+(jeu&&s.d30?` +${num(s.d30)}`:''):'aucun XP',ew=Math.max(pf?pw:nw,txtW(l2,'800 14.5px Nunito'))*1.08+4;
  EXT.push(an=='start'?[lx,lx+ew]:an=='end'?[lx-ew,lx]:[lx-ew/2,lx+ew/2]);
  if(jeu){g+=`<text x="${lx}" y="${l2y}" text-anchor="${an}" style="font-size:14px;font-weight:800">${s.tot?`<tspan style="fill:#E2B54E">Niv. ${s.L}</tspan><tspan style="fill:#9DB5B8;font-weight:700"> · ${num(s.tot)} XP</tspan>`:'<tspan style="font-size:12px;font-weight:700;fill:#9DB5B8">aucun XP</tspan>'}${s.d30?`<tspan style="font-size:12px;fill:#2BC1C8"> +${num(s.d30)}</tspan>`:''}</text>`;
  }
  else g+=`<text x="${lx}" y="${l2y}" text-anchor="${an}" style="font-size:14.5px;fill:${sub}">${s.tot?`Niv. ${s.L} · ${num(s.tot)} XP`:'aucun XP'}</text>`;
  g+='</g>'});
 /* 3.2.6 : le cadre s'élargit pour ne plus rogner les étiquettes longues */
 const x0=Math.min(0,...EXT.map(e=>e[0]-6)),x1=Math.max(W,...EXT.map(e=>e[1]+6));
 return `<svg viewBox="${x0.toFixed(0)} 0 ${(x1-x0).toFixed(0)} ${H}" width="100%" style="font-family:Nunito,sans-serif;display:block">${g}</svg>`}
/* 3.2.6 : largeur d'un texte (canvas), pour la pastille focus et le cadre de la boussole */
let TXTC=null;function txtW(t,f){try{TXTC=TXTC||document.createElement('canvas').getContext('2d');TXTC.font=f+',sans-serif';return TXTC.measureText(String(t)).width}catch(e){return String(t).length*f.match(/(\d+(\.\d+)?)px/)[1]*.6}}
function boussoleList(){const F=PD().focus.map(String),T=xpTotals(),G30=xp30();return `<div class="bslist">${mBous().map(m=>{const a=xpInfo(m.id,T,G30);return `<button class="bsrow" data-cmp="${esc(m.id)}"><b${F.includes(String(m.id))?' class="fcp"':''}>${esc(m.l)}</b><span class="xpbar"><i style="width:${a.pct}%"></i></span><span>${a.tot?`Niv. ${a.L} · ${num(a.tot)} XP`:'aucun XP'}</span></button>`}).join('')||'<div class="hint">Aucune compétence suivie : <button class="lnk0" data-mets style="text-decoration:underline">ajoute tes compétences</button>.</div>'}</div>`}

/* ---------- onglet Pratique délibérée ---------- */
function pdSideHTML(){const F=PD().focus,M=mActive(),AC=actsCours();
 const fo=M.filter(m=>!F.map(String).includes(String(m.id)));
 return `<div class="pdh">Focus du moment <small>${MAXF} au maximum</small></div>
  <div class="pdfcs">${F.map(id=>{const m=mById(id);return m?`<span class="pdfc"><button class="lnk0" data-cmp="${esc(id)}">${esc(m.l)}</button><b data-unf="${esc(id)}" title="Retirer ce focus">×</b></span>`:''}).join('')}
  ${F.length<MAXF&&fo.length?`<select class="sel pdadd" ><option value="">+ Ajouter un focus</option>${fo.map(m=>`<option value="${esc(m.id)}">${esc(m.l)}</option>`).join('')}</select>`:''}</div>
  ${!F.length?'<div class="hint" style="margin-top:4px">Choisis jusqu\'à 3 compétences à travailler en ce moment : elles apparaîtront en tête de chaque saisie, avec un espace pour noter ce que tu remarques.</div>':''}
  <div class="pdh" style="margin-top:16px">Actions en cours <small>${MAXA} au maximum, vérifiées à chaque saisie concernée</small></div>
  ${AC.map((a,i)=>{const r=actRes(a),m=mById(a.mid);return `<div class="pdac"><span class="an">${i+1}</span><div><b>${esc(a.a)}</b><span class="su">${m?esc(m.l)+' · ':''}${esc(typesTxt(a))}</span>
   <div class="rs">${dotsH(r)}<em>${r.pct!=null?r.pct+' %':'—'}</em><button class="lnk0 chg" data-chg="${a.id}">changer</button><button class="lnk0 chg" data-pause="${a.id}">mettre en pause</button></div></div></div>`}).join('')||'<div class="hint">Aucune action en cours. Une action, c\'est un geste précis et observable que tu décides de tenter à chaque entretien concerné.</div>'}
  ${AC.length?'<div class="pdlg">10 dernières saisies concernées :<i class="r2"></i>oui<i class="r1"></i>en partie<i class="r0"></i>non</div>':''}
  <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:12px">${AC.length<MAXA?'<button class="addl" style="margin:0" data-addact>+ Ajouter une action</button>':''}<button class="btn2" data-lib>Bibliothèque d'actions · ${PD().lib.length}</button></div>`;}
function bindPdSide(R){
 R.querySelectorAll('[data-unf]').forEach(b=>b.onclick=()=>unFocus(b.dataset.unf));
 const af=R.querySelector('.pdadd');if(af)af.onchange=()=>{if(af.value)setFocus(af.value,true)};
 R.querySelectorAll('[data-chg]').forEach(b=>b.onclick=()=>openLib({slot:b.dataset.chg}));
 R.querySelectorAll('[data-pause]').forEach(b=>b.onclick=()=>{const a=PD().lib.find(x=>String(x.id)===b.dataset.pause);if(a){a.st='pause';a.maj=new Date().toISOString();touch();renderAll();toast('Action mise en pause : elle reste dans la bibliothèque')}});
 R.querySelectorAll('[data-addact]').forEach(b=>b.onclick=()=>openLib({}));
 R.querySelectorAll('[data-lib]').forEach(b=>b.onclick=()=>openLib({browse:1}));
 R.querySelectorAll('[data-cmp]').forEach(b=>b.onclick=()=>openCmp(b.dataset.cmp))}
function renderPD(){const M=mBous(),jeu=CO().theme=='jeu';
 /* 4.0.0 : le thème de la fiche (Mon carnet) s'applique aussi à Progresser */
 $('pd').classList.toggle('cf',jeu);$('pd').classList.toggle('jeu',jeu);
 $('pdBous').innerHTML=(M.length>=3?boussoleSVG(jeu?'jeu':'app'):boussoleList())+`<div class="pdleg">Part des XP de chaque compétence, rapportée à la plus fournie · en pointillé : les 30 derniers jours · clique sur une compétence pour voir son historique.</div>`;
 renderXpPanel();
 const side=$('pdSide');side.innerHTML=pdSideHTML();bindPdSide(side);
 $('pdBous').querySelectorAll('[data-cmp]').forEach(b=>b.onclick=()=>openCmp(b.dataset.cmp));
 renderSupPrep('pdSup',false);
 const P=supPool();$('pdSupN').textContent=P.length||'';
}
function setFocus(id,on){const F=PD().focus;id=String(id);
 if(on){if(F.map(String).includes(id))return;if(F.length>=MAXF){toast(`${MAXF} focus maximum : retires-en un d'abord`);renderAll();return}F.push(mById(id)?.id??id)}
 else PD().focus=F.filter(x=>String(x)!==id);
 touch();renderAll()}
function unFocus(id){setFocus(id,false);const L=actsCours().filter(a=>String(a.mid)===String(id));
 if(L.length){L.forEach(a=>{a.st='pause';a.maj=new Date().toISOString()});touch();renderAll();toast(`${L.length>1?L.length+' actions liées mises':'Action liée mise'} en pause : ${L.length>1?'elles restent':'elle reste'} dans la bibliothèque`)}}

/* ---------- préparation de la supervision ---------- */
function renderSupPrep(el,inModal){const P=supPool(),box=$(el);if(!box)return;const now=()=>new Date().toISOString();
 const AR=inModal?[]:supArch(),cnt=()=>{if(!inModal)$('pdSupN').textContent=supPool().length||''};
 const addH=inModal?'':`<div class="spadd"><textarea class="fin pdta" data-spnew rows="1" placeholder="Une note pour la supervision, hors saisie : une question, un doute, une lecture…"></textarea><button type="button" class="btn2" data-spnewok>Ajouter</button></div>`;
 const arH=AR.length?`<details class="sparch"><summary>Archives (${AR.length})</summary>${AR.slice(0,40).map(x=>`<div class="spi arch" data-ak="${esc(x.key)}"><div class="cb" style="margin:0"><span>${supHead(x)}</span>${x.it?.sid?`<span> · vue en supervision le ${dShort(E().find(y=>String(y.id)===String(x.it.sid))?.date||'')}</span>`:''}</div><div class="spx">${esc(supTxt(x)||'')}</div>${x.it?.sid?'':`<button type="button" class="lnk0 addr" data-sprest>Restaurer</button>`}</div>`).join('')}</details>`:'';
 if(!P.length)box.innerHTML=addH+`<div class="hint" style="margin:0">${inModal?'Aucune remarque retenue pour cette supervision.':'Rien de retenu pour l\'instant. Dans une saisie, coche « Retenir pour la prochaine supervision » sous une remarque ou dans l\'auto-modélisation, ou ajoute une note ci-dessus.'}</div>`+arH;
 else{const on=P.filter(x=>prepOf(x.key).on).length;
 box.innerHTML=addH+`<div class="spcnt">${on} élément${on>1?'s':''} retenu${on>1?'s':''} sur ${P.length}</div>`+P.map(x=>{const pr=prepOf(x.key);return `<div class="spi ${pr.on?'':'off'}" data-k="${esc(x.key)}">
  <label class="cb"><input type="checkbox" data-spon ${pr.on?'checked':''}><span>${supHead(x)}</span></label>
  <div class="spx">${esc(supTxt(x)||'')}</div>
  ${pr.on?`<textarea class="fin spt" data-spt rows="2" placeholder="Ce que je retiens de la supervision…">${esc(pr.t)}</textarea>${pr.t.trim()?`<button class="lnk0 addr" data-spact>→ En faire une action</button>`:''}`:''}${inModal?'':`<button type="button" class="lnk0 addr" data-sparch>Archiver</button>`}</div>`}).join('')+
 (inModal?'':`<div style="margin-top:12px;display:flex;gap:10px;align-items:center;flex-wrap:wrap"><button class="cta" style="margin:0" data-supsave>Enregistrer la supervision</button><span class="hint" style="margin:0">Ouvre la saisie de supervision : les éléments cochés et ce que tu en retiens y sont joints. Les éléments décochés vont dans les archives ; les remarques restent aussi dans l'historique de leur compétence.</span></div>`)+arH}
 const byK=k=>P.find(x=>x.key===k)||AR.find(x=>x.key===k);
 box.querySelectorAll('.spi[data-k]').forEach(d=>{const k=d.dataset.k,pr=prepOf(k);
  d.querySelector('[data-spon]').onchange=ev=>{pr.on=ev.target.checked;touch();renderSupPrep(el,inModal);cnt()};
  const t=d.querySelector('[data-spt]');if(t){t.oninput=()=>{pr.t=t.value;touch()};t.onblur=()=>renderSupPrep(el,inModal)}
  const a=d.querySelector('[data-spact]');if(a)a.onclick=()=>{const x=byK(k);openLib({nouveau:1,mid:x&&!x.it?x.mid:undefined,txt:pr.t.trim()})};
  const ar=d.querySelector('[data-sparch]');if(ar)ar.onclick=()=>{const x=byK(k);if(!x)return;if(x.it){x.it.st='archive';x.it.sup=false;x.it.maj=now()}else{x.r.sup=false;x.r.arch=true;x.e.maj=now()}delete PD().prep[k];touch();renderSupPrep(el,inModal);cnt();toast('Archivé')}});
 box.querySelectorAll('.spi[data-ak] [data-sprest]').forEach(b=>b.onclick=()=>{const x=byK(b.closest('.spi').dataset.ak);if(!x)return;
  if(x.it){x.it.st='ouvert';x.it.sup=true;x.it.maj=now()}else{delete x.r.arch;x.r.sup=true;x.e.maj=now()}touch();renderSupPrep(el,inModal);cnt();toast('Restauré dans la préparation')});
 const nw=box.querySelector('[data-spnew]');if(nw){fitTA(nw);nw.oninput=()=>fitTA(nw);
  box.querySelector('[data-spnewok]').onclick=()=>{const v=nw.value.trim();if(!v){nw.focus();return}SU().push({id:suId(),k:'note',t:v,pid:null,eid:null,le:today(),st:'ouvert',sup:true,maj:now()});touch();renderSupPrep(el,inModal);cnt();box.querySelector('[data-spnew]')?.focus()}}
 const s=box.querySelector('[data-supsave]');if(s)s.onclick=()=>openM('supervision')}
/* rattache les remarques retenues à la saisie de supervision e */
function attachSup(e){const P=supPool();if(!P.length)return 0;let n=0;e.retours=[];const now=new Date().toISOString();
 /* 4.2.0 : les éléments décochés vont dans les archives ; une note ou un élément du suivi est joint par son identifiant (si) */
 P.forEach(x=>{const pr=prepOf(x.key);
  if(x.it){if(pr.on){e.retours.push({si:x.it.id,t:(pr.t||'').trim()});x.it.sid=e.id;n++}else{x.it.st='archive';x.it.sup=false}x.it.maj=now}
  else{if(pr.on){e.retours.push({eid:x.e.id,mid:x.mid,t:(pr.t||'').trim()});x.r.sid=e.id;n++}else{x.r.sup=false;x.r.arch=true}x.e.maj=now}
  delete PD().prep[x.key]});
 if(!e.retours.length)delete e.retours;return n}

/* ---------- bloc « pratique délibérée » d'une saisie ---------- */
/* st = {pa:{idAction:2|1|0}, xp:{idComp:XP}, fcom:'…', rem:{idComp:{t,sup,sid?,open?}}} ; dur = durée de la saisie (budget d'XP) */
const xpSum=o=>Object.entries(o||{}).reduce((s,[k,v])=>s+(isFc(k)?0:+v||0),0);
function xpRows(st,list,B){const F=PD().focus.map(String),left=B-xpSum(st.xp);
 return '<div class="xprs">'+list.map(m=>{const v=+st.xp[m.id]||0;return `<div class="xpr"><span class="n">${esc(m.l)}${F.includes(String(m.id))?'<span class="fpill">focus</span>':''}${m.actif?'':' <small>(archivée)</small>'}</span><span class="stp"><button type="button" data-xpm="${esc(m.id)}" data-d="-1" ${v>0?'':'disabled'} aria-label="Retirer un XP">−</button><b>${v}</b><button type="button" data-xpm="${esc(m.id)}" data-d="1" ${left>0?'':'disabled'} aria-label="Ajouter un XP">+</button></span></div>`}).join('')+'</div>'}
function xpBlock(st,type,dur){const mu=xpMult(type),B=Math.round((+dur||0)/10)*mu,fc=fcMet();st._B=B;
 const extra=metrics().filter(m=>!m.fc&&+st.xp[m.id]>0&&(!m.actif||!mu));
 if(isCom(type)&&fc){const v=+st.xp[fc.id]||0;
  return `<div class="lab">${esc(fc.l)} <span class="lab0">· de 0 à 5 XP, selon ton aisance</span></div><div class="fcs">${[0,1,2,3,4,5].map(n=>`<span class="${n==v?'on':''}" data-fcx="${n}">${n}</span>`).join('')}</div>
   <div class="lab">Ce qui a été facile, ce qui a été difficile <span class="lab0">· obligatoire</span></div><textarea class="fin pdta ${(st.fcom||'').trim()?'':'req'}" data-fcom rows="2" placeholder="Où tu as été à l'aise, où tu ne l'as pas été…">${esc(st.fcom||'')}</textarea>
   ${extra.length?`<div class="hint" style="margin:8px 0 4px">Ce type de saisie ne rapporte pas d'XP de pratique : retire ceux-ci.</div>${xpRows(st,extra,0)}`:''}`}
 if(!mu)return `<div class="lab">XP de pratique</div><div class="xpzero">Ce type de saisie ne rapporte pas d'XP de pratique.</div>${extra.length?xpRows(st,extra,0):''}`;
 const F=PD().focus.map(String),M=mActive().filter(m=>!m.fc),L=[...M.filter(m=>F.includes(String(m.id))),...M.filter(m=>!F.includes(String(m.id))),...extra];
 const left=B-xpSum(st.xp),FL=L.filter(m=>m.actif&&F.includes(String(m.id)));
 if(!L.length)return `<div class="lab">XP de pratique</div><div class="hint" style="margin:0">Cette saisie rapporte ${B} XP. <button type="button" class="lnk0" data-mets style="text-decoration:underline">Ajoute tes compétences</button> pour les répartir.</div>`;
 return `<div class="lab">XP de pratique <span class="lab0">· répartis-les entre les compétences travaillées</span></div>
  <div class="xph"><b>${B} XP à répartir</b><small>${fmtD(+dur||0)} · ${esc(TM[type]?.l||type)} ×${mu}</small><span class="xpc ${left==0?'ok':left<0?'over':''}">${left>0?`reste ${left}`:left==0?'tout est réparti ✓':`${-left} de trop`}</span></div>
  ${xpRows(st,L,B)}
  <div class="xpsh">${FL.length?'<button type="button" class="btn2" data-xpall>Tout sur le focus</button>':''}<button type="button" class="btn2" data-xpeq>Répartir également</button>${xpSum(st.xp)?'<button type="button" class="lnk0" data-xp0>Remettre à zéro</button>':''}</div>`}
function pdForm(st,type,dur){const t=TM[type]||{},C2=MOD('competences'),AC=C2?actsCours().filter(a=>actTypes(a).includes(type)):[],M=C2?mActive().filter(m=>!m.fc):[],F=PD().focus.map(String);
 st.xp=st.xp||{};
 /* 3.2.0 : actions, XP et remarques = module ② ; Facultés commerciales = module ③ */
 const cm=isCom(type)&&!!fcMet();if(cm?!MOD('activite')&&!C2:!C2)return '';const FM=M.filter(m=>F.includes(String(m.id))),OM=M.filter(m=>!F.includes(String(m.id)));let h='';
 const remBox=(m,ph)=>{const r=st.rem[m.id]||{};return `<textarea class="fin pdta" data-remt="${esc(m.id)}" rows="3" placeholder="${ph}">${esc(r.t||'')}</textarea>
   ${r.sid?`<div class="pdsid">Vue en supervision le ${dShort(E().find(x=>x.id==r.sid)?.date||'')}</div>`:`<label class="cb"><input type="checkbox" data-rems="${esc(m.id)}" ${r.sup?'checked':''}><span>Retenir pour la prochaine supervision</span></label>`}`};
 if(AC.length)h+=`<div class="lab">Actions de pratique délibérée</div>`+AC.map(a=>{const v=st.pa[a.id];return `<div class="pdq"><span>${esc(a.a)}</span><span class="pdseg">${[[2,'Oui'],[1,'En partie'],[0,'Non']].map(([n,l])=>`<b class="${v===n?'on':''}" data-pa="${a.id}" data-n="${n}">${l}</b>`).join('')}</span></div>`}).join('');
 if(cm?MOD('activite'):C2)h+=xpBlock(st,type,dur);
 if((t.ais||xpMult(type)>0)&&M.length){
  if(FM.length)h+=`<div class="lab">Focus <span class="lab0">· ce que tu remarques, facultatif</span></div>`+FM.map(m=>`<div class="pdfq"><div class="pdfh"><b>${esc(m.l)}</b></div>${remBox(m,'Ce que j\'ai remarqué…')}</div>`).join('');
  else h+=`<div class="lab">Focus</div><div class="hint" style="margin:0">Choisis jusqu'à 3 compétences à travailler dans l'onglet Pratique délibérée : tu pourras noter ici ce que tu remarques sur chacune.</div>`;
  if(OM.length)h+=`<div class="lab">${FM.length?'Remarques · autres compétences':'Remarques'}</div><div class="pdoth">`+OM.map(m=>{const r=st.rem[m.id],op=r&&(r.open||r.t||r.sup);return `<div class="pdoc ${op?'op':''}"><div class="rate"><span>${esc(m.l)}</span></div>
   ${op?`<div class="pdfq sm">${remBox(m,'Ce que j\'ai remarqué sur '+esc(m.l)+'…')}</div>`:`<button class="lnk0 addr" data-remo="${esc(m.id)}">+ Remarque</button>`}</div>`}).join('')+'</div>'}
 return h}
function bindPdForm(box,st,rerender){
 box.querySelectorAll('[data-pa]').forEach(b=>b.onclick=()=>{const k=b.dataset.pa,n=+b.dataset.n;if(st.pa[k]===n)delete st.pa[k];else st.pa[k]=n;rerender()});
 /* 3.0.0 : répartition des XP (jamais au-delà du budget), Facultés commerciales et leur commentaire */
 const B=()=>st._B||0,set=(k,v)=>{if(v>0)st.xp[k]=v;else delete st.xp[k]};
 box.querySelectorAll('[data-xpm]').forEach(b=>b.onclick=()=>{const k=b.dataset.xpm,d=+b.dataset.d,v=+st.xp[k]||0;if(d>0&&xpSum(st.xp)>=B())return;set(mById(k)?.id??k,Math.max(0,v+d));rerender()});
 const share=ids=>{if(!ids.length)return;Object.keys(st.xp).forEach(k=>{if(!isFc(k))delete st.xp[k]});const q=Math.floor(B()/ids.length);let r=B()-q*ids.length;ids.forEach(id=>set(id,q+(r-->0?1:0)));rerender()};
 const F=PD().focus.map(String),M=mActive().filter(m=>!m.fc);
 box.querySelectorAll('[data-xpall]').forEach(b=>b.onclick=()=>share(M.filter(m=>F.includes(String(m.id))).map(m=>m.id)));
 box.querySelectorAll('[data-xpeq]').forEach(b=>b.onclick=()=>share([...M.filter(m=>F.includes(String(m.id))),...M.filter(m=>!F.includes(String(m.id)))].map(m=>m.id)));
 box.querySelectorAll('[data-xp0]').forEach(b=>b.onclick=()=>{Object.keys(st.xp).forEach(k=>{if(!isFc(k))delete st.xp[k]});rerender()});
 box.querySelectorAll('[data-fcx]').forEach(s=>s.onclick=()=>{const f=fcMet();if(f)set(f.id,+s.dataset.fcx);rerender()});
 box.querySelectorAll('[data-fcom]').forEach(t=>t.oninput=()=>{st.fcom=t.value;t.classList.toggle('req',!t.value.trim())});
 box.querySelectorAll('[data-remt]').forEach(t=>t.oninput=()=>{const k=t.dataset.remt;st.rem[k]=st.rem[k]||{};st.rem[k].t=t.value});
 box.querySelectorAll('[data-rems]').forEach(c=>c.onchange=()=>{const k=c.dataset.rems;st.rem[k]=st.rem[k]||{};st.rem[k].sup=c.checked;if(c.checked)delete st.rem[k].arch});
 box.querySelectorAll('[data-remo]').forEach(b=>b.onclick=()=>{const k=b.dataset.remo;st.rem[k]={...(st.rem[k]||{}),open:true};rerender();const t=box.querySelector(`[data-remt="${CSS.escape(k)}"]`);if(t)t.focus()})}
/* XP à enregistrer : Facultés commerciales seulement pour réseau, invitation, proposition ; sinon compétences de pratique, dans la limite du budget.
   keepAll (détail ◎) : rien n'est retiré en silence, un dépassement reste visible pour être corrigé. */
function xpClean(st,type,dur,keepAll){const o={},B=Math.round((+dur||0)/10)*xpMult(type);let left=B;
 Object.entries(st.xp||{}).forEach(([k,v])=>{v=Math.max(0,Math.round(+v||0));if(!v)return;if(isFc(k)){if(isCom(type)||keepAll)o[k]=Math.min(5,v);return}
  if(keepAll){o[k]=v;return}const w=Math.min(v,left);if(w>0){o[k]=w;left-=w}});return Object.keys(o).length?o:null}
function cleanPd(st){const pa=Object.keys(st.pa).length?{...st.pa}:null,rem={};
 Object.entries(st.rem).forEach(([k,r])=>{if(!r)return;const t=(r.t||'').trim();if(t||r.sup||r.sid||r.arch){const o={t};if(r.sup)o.sup=true;if(r.sid)o.sid=r.sid;if(r.arch&&!r.sup&&!r.sid)o.arch=true;rem[k]=o}});
 return{pa,rem:Object.keys(rem).length?rem:null}}
const pdHas=e=>!!(e.notes&&e.notes.trim())||!!(e.pa&&Object.keys(e.pa).length)||!!(e.rem&&Object.keys(e.rem).length)||!!(e.retours&&e.retours.length);

/* ---------- 3.2.2 : fiche de la saisie (remplace « Détails de l'entretien ») ----------
   Sections repliables, affichées selon les modules actifs au moment de la consultation :
   Infos, Notes, XP de pratique, Contrat et coût. Tout se modifie sur un brouillon (PDE.d, PDE.st),
   écrit dans la saisie par « Enregistrer ». Les XP reprennent pdForm / bindPdForm, comme la saisie.
   openPdEdit(id, sec) : sec = section dépliée à l'ouverture (notes par défaut). */
let PDE=null;
const fsK=ty=>ty=='proposition'||ty=='invitation'||(ty=='supervision'&&MOD('activite'));
function openPdEdit(id,sec){const e=E().find(x=>String(x.id)===String(id));if(!e)return;pkClose();
 const d={date:e.date,type:e.type,dur:e.dur,pid:e.pid??null,psup:!!e.psup,cr:!!e.cr,syn:!!e.syn,com:e.com||'',notes:e.notes||'',
  accords:e.accords||'',statut:e.statut||'attente',eur:e.eur??'',engagement_mois:e.engagement_mois||3,seances:e.seances??'',non:!!e.non,gratuit:!!e.gratuit,cout:+e.cout>0?e.cout:''};
 PDE={e,d,st:{pa:{...(e.pa||{})},xp:{...(e.xp||{})},fcom:e.fcom||'',rem:JSON.parse(JSON.stringify(e.rem||{}))},ret:JSON.parse(JSON.stringify(e.retours||[])),su:JSON.parse(JSON.stringify((DB.suivi||[]).filter(x=>String(x.eid)===String(e.id)))),sudel:[],open:new Set([sec||'notes']),durx:false};
 renderPdEdit();PDE.snap=fsSnap();$('pdeM').classList.add('show');const m=$('pdeM').querySelector('.modal');m.scrollTop=0;
 const s=m.querySelector('.fss.op');if(s&&sec&&sec!=='notes')setTimeout(()=>s.scrollIntoView({block:'start',behavior:'smooth'}),60)}
function fsSum(k,xpH){const d=PDE.d;
 if(k==='notes'){const s=(d.com||d.notes||'').replace(/\s+/g,' ').trim();return s?esc(s.length>90?s.slice(0,89)+'…':s):'—'}
 if(k==='xp'){const B=Math.round((+d.dur||0)/10)*xpMult(d.type),l=B-xpSum(PDE.st.xp),f=fcMet(),fv=f?+PDE.st.xp[f.id]||0:0;
  const h=[B?`${B} XP`:'',fv&&isCom(d.type)?`${esc(f.l)} ${fv} XP`:''].filter(Boolean).join(' · ');
  return h+(B?(l>0?` · <small class="na">${l} à répartir</small>`:l<0?` · <small class="xov">${-l} de trop</small>`:' · <small class="ok">tout est réparti ✓</small>'):'')}
 if(k==='k'){if(d.type=='proposition')return `${STAT[d.statut]||'En attente'}${d.eur!==''?' · '+eur(+d.eur):''}${d.engagement_mois?' · '+d.engagement_mois+' mois':''}`;
  if(d.type=='invitation')return d.non?'A dit non':'—';
  if(d.type=='supervision')return d.gratuit?'non payante':`coût ${eur(+d.cout>0?+d.cout:(+CFG().finances.supDefaut||0))}${+d.cout>0?'':' (prix moyen)'}`}
 if(k==='se'){const n=PDE.su.length;return n?pl(n,'élément'):(d.accords||'').trim()?'accords':'—'}/* i18n-ok : « {0} élément(s) » dans I18N_EN */
 return ''}
function fsSec(k,title,body){const op=PDE.open.has(k),sum=op?'':fsSum(k);
 return `<section class="fss ${op?'op':''}" data-fss="${k}"><button type="button" class="fsh" data-fs="${k}" aria-expanded="${op}"><span class="fsc">${op?'▾':'▸'}</span><b>${title}</b>${sum?`<span class="fsum">${sum}</span>`:''}</button>${op?`<div class="fsb">${body}</div>`:''}</section>`}
function renderPdEdit(){const b=$('pdeB'),d=PDE.d,R=PDE.ret,t=TM[d.type]||{l:d.type},C2=MOD('competences');
 $('pdeT').textContent=`${t.l||d.type} · ${dShort(d.date)}${d.pid!=null?' · '+pname(d.pid):''}`;
 const xpH=pdForm(PDE.st,d.type,d.dur)+(R.length&&C2?`<div class="lab">Retours de supervision</div>`+R.map((x,i)=>{const it=x.si!=null?(DB.suivi||[]).find(y=>String(y.id)===String(x.si)):null,src=E().find(y=>y.id==(it?it.eid:x.eid)),m=mById(x.mid);return `<div class="pdfq"><div class="cmh"><b>${x.si!=null?esc(SULAB[it?.k]||'Élément supprimé'):esc(m?.l||DB.supprimes?.m?.[x.mid]?.l||'Compétence supprimée')}</b>${src?` · ${dShort(src.date)} · ${esc(TM[src.type]?.l||src.type)}${src.pid!=null?' · '+esc(pname(src.pid)):''}`:''}</div>${it?`<div class="spx" style="margin-left:0">${esc(it.t)}</div>`:src?.rem?.[x.mid]?.t?`<div class="spx" style="margin-left:0">${esc(src.rem[x.mid].t)}</div>`:''}<textarea class="fin pdta" data-ret="${i}" rows="2" placeholder="Ce que je retiens de la supervision…">${esc(x.t||'')}</textarea></div>`}).join(''):'');
 const has={infos:1,notes:1,xp:!!xpH,k:fsK(d.type),se:1};if(![...PDE.open].some(k=>has[k]))PDE.open.add('notes');
 const pname2=d.pid!=null?esc(pname(d.pid))||'—':d.psup?'Personne supprimée':'—',miss=d.pid==null&&!d.psup&&pReq(d.type);
 const infos=`<div class="fsg">
   <label class="fsl">Date<input type="date" class="fin" data-f="date" value="${esc(d.date)}"></label>
   <label class="fsl">Type<select class="fin" data-f="type">${T.map(x=>`<option value="${x.k}" ${x.k==d.type?'selected':''}>${esc(x.l)}</option>`).join('')}${TM[d.type]?'':`<option value="${esc(d.type)}" selected>${esc(d.type)}</option>`}</select></label>
   <label class="fsl">Durée${PDE.durx?`<input class="fin" data-fdx placeholder="2h30" title="2,5 · 2h30 · 150min">`:`<select class="fin" data-f="dur">${(DURS.includes(+d.dur)?DURS:[+d.dur,...DURS]).map(x=>`<option value="${x}" ${x==d.dur?'selected':''}>${fmtD(x)}</option>`).join('')}<option value="x">Autre…</option></select>`}</label>
   ${t.p||d.pid!=null||d.psup?`<div class="fsl">Personne<button type="button" class="fin fspb${miss?' miss':''}" data-fp title="${miss?'Personne à renseigner':'Changer la personne'}">${pname2}</button></div>`:''}</div>
  ${t.cr?`<div class="two fstg"><div class="tog ${d.cr?'on':''}" data-ft="cr"><b>✓</b>CR envoyé</div><div class="tog ${d.syn?'on':''}" data-ft="syn"><b>✓</b>Synthèse écrite</div></div>`:''}${PDE.e.hh&&d.type=='entrainement'?'<div class="hint" style="margin:8px 0 0">Histoire écrite : elle rapporte des XP, mais ne compte pas dans tes heures de pratique.</div>':''}`;
 const notes=`<div class="lab">Ce qu'on a vu</div><textarea class="fin fsta" data-f="com" rows="1" placeholder="${LONGCOM(d.type)?"Qui, dans quel contexte, ce qui s'est dit, la suite…":'1 ligne : thème, déclic, pattern repéré…'}">${esc(d.com)}</textarea>
  <div class="lab">Notes sur l'entretien</div>${ntBarH()}<textarea class="fin pdta fsta fsn ntx" data-f="notes" rows="8" placeholder="Ce que tu veux garder en mémoire sur cet entretien…">${esc(d.notes)}</textarea><div class="ntpv hide" data-ntpv></div>`;
 /* 4.2.0 : suivi de la séance : accords dits, éléments nés dans cette saisie (texte modifiable, suppression) */
 const hasSe=(SUIVI(d.type)&&d.pid!=null)||PDE.su.length||!!(d.accords||'').trim();
 const se=`<div class="lab">Accords <span class="lab0">· dits ou prévus en début de séance</span></div><textarea class="fin pdta fsta" data-f="accords" rows="2">${esc(d.accords)}</textarea>
  ${PDE.su.length?`<div class="lab">Notés dans cette séance</div>`+PDE.su.map((x,i)=>`<div class="fsse"><span class="sek${x.k=='rea'?' ok':''}">${esc(SULAB[x.k]||x.k)}</span>${x.st!='ouvert'&&x.st!='archive'?`<small class="sele">${esc(SUSTL[x.st]||x.st)}${x.clos?' le '+dShort(x.clos):''}</small>`:''}<div class="fsser"><textarea class="fin pdta fsta" data-su="${i}" rows="1">${esc(x.t)}</textarea><button type="button" class="lnk0 fssed" data-sud="${i}" title="Supprimer" aria-label="Supprimer">✕</button></div></div>`).join(''):'<div class="hint" style="margin:6px 0 0">Les engagements, pistes et notes d\'auto-modélisation se prennent dans la saisie de la séance.</div>'}`;
 let k='';
 if(d.type=='proposition')k=`<div class="fsg"><label class="fsl">Statut<select class="fin" data-f="statut">${Object.keys(STAT).map(s=>`<option value="${s}" ${s==d.statut?'selected':''}>${STAT[s]}</option>`).join('')}</select></label>
   <label class="fsl">Montant<input type="number" class="fin" data-f="eur" value="${esc(d.eur)}" placeholder="€"></label>
   <label class="fsl">Durée d'engagement<select class="fin" data-f="engagement_mois">${[...new Set([1,2,3,4,5,6,9,12,+d.engagement_mois])].sort((a,b)=>a-b).map(m=>`<option value="${m}" ${m==d.engagement_mois?'selected':''}>${m} mois</option>`).join('')}</select></label>
   <label class="fsl">Séances prévues<input type="number" min="1" class="fin" data-f="seances" value="${esc(d.seances)}" placeholder="—"></label></div>`;
 else if(d.type=='invitation')k=`<div class="two fstg"><div class="tog ${d.non?'on':''}" data-ft="non"><b>✓</b>Elle a dit non</div></div>`;
 else if(d.type=='supervision'){const df=+CFG().finances.supDefaut||0;k=`<div class="fsg"><label class="fsl">Coût de cette supervision<input type="number" min="0" class="fin" data-f="cout" value="${esc(d.cout)}" placeholder="${d.gratuit?'—':df?`Prix moyen : ${df} €`:'Montant €'}" ${d.gratuit?'disabled':''}></label>
   <label class="cb fscb"><input type="checkbox" data-fg ${d.gratuit?'checked':''}><span>Supervision non payante</span></label></div>`}
 b.innerHTML=fsSec('infos','Infos',infos)+fsSec('notes','Notes',notes)+(hasSe?fsSec('se','Séance',se):'')+(has.xp?fsSec('xp','XP de pratique',xpH):'')+(has.k?fsSec('k','Contrat et coût',k):'');
 b.querySelectorAll('[data-fs]').forEach(h=>h.onclick=()=>{const s=h.dataset.fs;PDE.open.has(s)?PDE.open.delete(s):PDE.open.add(s);renderPdEdit()});
 const xb=b.querySelector('[data-fss="xp"] .fsb');if(xb)bindPdForm(xb,PDE.st,renderPdEdit);
 b.querySelectorAll('[data-ret]').forEach(x=>x.oninput=()=>{R[+x.dataset.ret].t=x.value});
 b.querySelectorAll('textarea.fsta').forEach(x=>{fitTA(x);x.addEventListener('input',()=>fitTA(x))});
 {const nt=b.querySelector('[data-f="notes"]');if(nt)ntWire(nt.previousElementSibling,nt,b.querySelector('[data-ntpv]'))}
 b.querySelectorAll('[data-su]').forEach(x=>x.oninput=()=>{PDE.su[+x.dataset.su].t=x.value});
 b.querySelectorAll('[data-sud]').forEach(x=>x.onclick=()=>{const it=PDE.su.splice(+x.dataset.sud,1)[0];if(it)PDE.sudel.push(it.id);renderPdEdit()});
 const com=b.querySelector('[data-f="com"]');if(com)com.onkeydown=ev=>{if(ev.key=='Enter'&&!LONGCOM(d.type))ev.preventDefault()};
 b.querySelectorAll('[data-f]').forEach(i=>{const f=i.dataset.f,re=['type','dur','statut','date'].includes(f);
  i[i.tagName=='SELECT'||i.type=='date'?'onchange':'oninput']=()=>{
   if(f=='dur'&&i.value==='x'){PDE.durx=true;renderPdEdit();const x=b.querySelector('[data-fdx]');if(x)x.focus();return}
   let v=i.value;if(f=='com'&&!LONGCOM(d.type)&&/\n/.test(v)){v=v.replace(/\s*\n+\s*/g,' ');i.value=v}
   d[f]=f=='dur'||f=='engagement_mois'?+v:v;if(re)renderPdEdit();if(f=='dur'||f=='type')fsOverMsg()}});
 const dx=b.querySelector('[data-fdx]');if(dx){let ok=false;const done=()=>{if(ok)return;ok=true;const v=parseDur(dx.value);if(v>0)d.dur=v;else if(dx.value.trim())toast('Durée non reconnue : 2,5 · 2h30 · 150min');PDE.durx=false;renderPdEdit();if(v>0)fsOverMsg()};
  dx.onkeydown=ev=>{if(ev.key==='Enter')dx.blur();if(ev.key==='Escape'){ev.stopPropagation();dx.value='';dx.blur()}};dx.onblur=done}
 b.querySelectorAll('[data-ft]').forEach(x=>x.onclick=()=>{const f=x.dataset.ft;d[f]=!d[f];x.classList.toggle('on',d[f])});
 const g=b.querySelector('[data-fg]');if(g)g.onchange=()=>{d.gratuit=g.checked;renderPdEdit()};
 const pb=b.querySelector('[data-fp]');if(pb)pb.onclick=()=>pkOpen(pb,{cur:d.pid,none:!pReq(d.type),onPick:id=>{d.pid=id;if(id!=null)d.psup=false;renderPdEdit()}})}
/* 3.2.3 : XP de trop après un changement de durée ou de type (module ②) : la répartition est à corriger.
   fsOver : dans la fiche (brouillon) ; xpOverAsk : dans Mes saisies, après un changement fait dans le tableau. */
function fsOver(){if(!PDE||!MOD('competences'))return null;const d=PDE.d,B=Math.round((+d.dur||0)/10)*xpMult(d.type),n=xpSum(PDE.st.xp)-B;return n>0?{n,B}:null}
function fsOverMsg(){const o=fsOver();if(!o)return;if(!PDE.open.has('xp')){PDE.open.add('xp');renderPdEdit()}toast(`La saisie rapporte maintenant ${o.B} XP : retire ${o.n} XP de la répartition`)}
function xpOverAsk(e){if(!MOD('competences')||xpLeft(e)>=0)return;const B=xpBudget(e),n=-xpLeft(e);
 askBox({t:'Corriger la répartition des XP ?',h:`Avec sa nouvelle durée ou son nouveau type, cette saisie rapporte <b>${B} XP</b>, mais <b>${xpPut(e)} XP</b> sont répartis. Retire ${n} XP : sinon tes compétences gardent des XP que cette saisie ne rapporte plus.`,ok:'Corriger maintenant',no:'Plus tard'},()=>openPdEdit(e.id,'xp'))}
/* 3.2.3 : quitter une fiche modifiée sans l'enregistrer demande confirmation (✕, Échap, fermeture de la page) */
function fsSnap(){if(!PDE)return '';const d=PDE.d,st=PDE.st;return JSON.stringify([d,xpClean(st,d.type,d.dur,true),(st.fcom||'').trim(),cleanPd(st),PDE.ret.map(x=>(x.t||'').trim()),PDE.su.map(x=>x.t),PDE.sudel])}
const fsDirty=()=>!!PDE&&$('pdeM').classList.contains('show')&&fsSnap()!==PDE.snap;
const fsClose=()=>{const n=PDE?.nfo;pkClose();$('pdeM').classList.remove('show');PDE=null;nfBack(n)};
$('pdeX').onclick=()=>{if(!fsDirty()){fsClose();return}
 askBox({t:'Quitter sans enregistrer ?',h:'Tu as modifié cette fiche. Si tu quittes maintenant, tes modifications seront perdues.',ok:'Quitter sans enregistrer',no:'Revenir à la fiche'},fsClose)};
addEventListener('beforeunload',ev=>{if(fsDirty()){ev.preventDefault();ev.returnValue=''}});
$('pdeS').onclick=()=>{if(!PDE)return;const e=PDE.e,d=PDE.d,c=cleanPd(PDE.st),need=s=>{PDE.open.add(s);renderPdEdit()};
 if(!d.date){toast('Indique la date de la saisie');need('infos');return}
 if(!(+d.dur>0)){toast('Indique la durée de la saisie');need('infos');return}
 if(pReq(d.type)&&d.pid==null&&!d.psup){toast('Choisis la personne : elle est obligatoire pour ce type de saisie');need('infos');return}
 /* 3.2.3 : pas d'enregistrement avec plus d'XP répartis que la saisie n'en rapporte */
 {const o=fsOver();if(o){toast(`Retire ${o.n} XP de la répartition : la saisie n'en rapporte plus que ${o.B}`);need('xp');return}}
 /* commentaire des Facultés commerciales : exigé si l'on change leurs XP ou si l'on efface un commentaire existant (l'historique converti n'en demande pas) */
 if(MOD('activite')&&isCom(d.type)){const f=fcMet(),nv=f?+PDE.st.xp[f.id]||0:0,ov=xpFcOf(e),t=(PDE.st.fcom||'').trim();
  if(!t&&(nv!==ov||(e.fcom||'').trim())){toast(`${f?f.l:'Facultés commerciales'} : écris ce qui a été facile ou difficile`);need('xp');const ta=$('pdeB').querySelector('[data-fcom]');if(ta)ta.focus();return}}
 /* champs de la saisie : seulement ce qui a changé, pour ne rien ajouter aux anciennes saisies */
 const put=(k,v)=>{if((e[k]??null)!==(v??null))e[k]=v},flag=(k,v)=>{if(v)e[k]=true;else delete e[k]};
 put('date',d.date);put('type',d.type);put('dur',+d.dur);
 if(d.pid!==(e.pid??null)){e.pid=d.pid;if(d.pid!=null)delete e.psup}
 if(TM[d.type]?.cr){if(!!e.cr!==d.cr)e.cr=d.cr;if(!!e.syn!==d.syn)e.syn=d.syn}
 if((e.com||'')!==d.com)e.com=d.com;
 if(d.type=='proposition'){put('statut',d.statut);put('eur',d.eur===''?null:+d.eur);put('engagement_mois',+d.engagement_mois||3);put('seances',d.seances===''?null:+d.seances)}
 if(d.type=='invitation')flag('non',d.non);
 {const a=(d.accords||'').replace(/\s+$/,'');if(a.trim())e.accords=a;else delete e.accords;const now=new Date().toISOString();
  PDE.su.forEach(x=>{const o=SU().find(y=>String(y.id)===String(x.id)),t=String(x.t||'').trim();if(o&&t&&o.t!==t){o.t=t;o.maj=now}});
  PDE.sudel.forEach(id=>{const i=SU().findIndex(y=>String(y.id)===String(id));if(i>=0){SU().splice(i,1);DB.supprimes.s=DB.supprimes.s||{};DB.supprimes.s[String(id)]=now;delete PD().prep['s:'+id]}})}
 if(d.type=='supervision'&&MOD('activite')){flag('gratuit',d.gratuit);put('cout',d.cout===''?null:+d.cout)}
 if(c.pa)e.pa=c.pa;else delete e.pa;if(c.rem)e.rem=c.rem;else delete e.rem;if(d.notes.trim())e.notes=d.notes.trim();else delete e.notes;
 if(MOD('competences')||MOD('activite')){const x=xpClean(PDE.st,d.type,d.dur,true);if(x)e.xp=x;else delete e.xp}if(MOD('activite')){const t=(PDE.st.fcom||'').trim();if(t)e.fcom=t;else delete e.fcom}if(PDE.ret.length)e.retours=PDE.ret.map(x=>({...x,t:(x.t||'').trim()}));
 e.maj=new Date().toISOString();touch();const nfo=PDE.nfo;pkClose();$('pdeM').classList.remove('show');PDE=null;
 /* sous une fiche personne, la page sera refaite à la fermeture de cette fiche (RSTALE) */
 if(!$('pfM').classList.contains('show')||$('cmpM').classList.contains('show'))renderAll();if($('xpqM').classList.contains('show'))renderXpQ();
 /* 4.3.1 : la fiche personne dessous est remise à jour à la même position, sans perdre une action en cours de frappe */
 if(PFID!=null&&$('pfM').classList.contains('show')){const m=$('pfM').querySelector('.modal'),y=m.scrollTop,a=$('pfANew').value,ad=$('pfADate').value;renderFiche();if(a){$('pfANew').value=a;$('pfADate').value=ad}m.scrollTop=y;nfBack(nfo)}toast('Saisie mise à jour')};

/* ---------- historique d'une compétence ---------- */
let CMP=null;
function openCmp(id){CMP=String(id);renderCmp();$('cmpM').classList.add('show')}
function renderCmp(){const m=mById(CMP);if(!m){$('cmpM').classList.remove('show');return}
 const a=xpInfo(m.id),F=PD().focus.map(String).includes(String(m.id));
 const sp=`<div class="cmxp"><b>Niv. ${a.L}</b><span class="xpbar"><i style="width:${a.pct}%"></i></span></div>`;
 const acts=PD().lib.filter(x=>String(x.mid)===String(m.id)).sort((x,y)=>(x.st=='cours'?0:1)-(y.st=='cours'?0:1));
 const items=[];E().forEach(e=>{const r=e.rem?.[m.id];if(r&&r.t)items.push({d:e.date,id:e.id,h:`<div class="cmr"><div class="cmh"><b>${dShort(e.date)}</b> · ${esc(TM[e.type]?.l||e.type)}${e.pid!=null?' · '+esc(pname(e.pid)):''}${e.xp?.[m.id]?` · <b>+${e.xp[m.id]} XP</b>`:''}${r.sid?'<em class="cmsup">vue en supervision</em>':r.sup?'<em class="cmsup">retenue pour supervision</em>':''}<button class="lnk0 cmed" data-pde="${e.id}">modifier</button></div><div>${esc(r.t)}</div></div>`});
  (e.retours||[]).forEach(x=>{if(String(x.mid)===String(m.id)&&x.t)items.push({d:e.date,id:e.id+.5,h:`<div class="cmr ret"><div class="cmh">Retour de supervision · <b>${dShort(e.date)}</b>${e.pid!=null?' · '+esc(pname(e.pid)):''}</div><div class="cmrt">${esc(x.t)}</div></div>`})})});
 items.sort((x,y)=>y.d.localeCompare(x.d)||y.id-x.id);
 $('cmpB').innerHTML=`<div class="cmhd"><div><div class="cmn">${esc(m.l)}</div><div class="hint" style="margin:2px 0 0"><b style="color:var(--jet)">${num(a.tot)} XP</b>${a.d30?` · +${num(a.d30)} ces 30 j`:''}${a.L>=100?' · niveau maximum':` · niveau suivant à ${num(a.next)}`}</div></div>${sp}</div>
  <div style="margin-top:10px"><button class="btn2" data-tgf>${F?'Retirer des focus':'Mettre en focus'}</button></div>
  <div class="lab">Actions liées</div>${acts.map(x=>{const r=actRes(x);return `<div class="pdq"><span>${esc(x.a)} <small class="pdstt s-${x.st}">${PAST[x.st]}</small></span><b style="color:var(--afb)">${r.pct!=null?r.pct+' %':'—'}</b></div>`}).join('')||'<div class="hint" style="margin:0">Aucune action liée à cette compétence.</div>'}
  <button class="lnk0 addr" data-newact>+ Nouvelle action pour cette compétence</button>
  <div class="lab">Remarques et retours de supervision <span class="lab0">· du plus récent au plus ancien</span></div>${items.map(x=>x.h).join('')||'<div class="hint" style="margin:0">Aucune remarque pour l\'instant. Elles se notent dans chaque saisie, sous la compétence.</div>'}`;
 $('cmpB').querySelector('[data-tgf]').onclick=()=>{if(F)unFocus(m.id);else setFocus(m.id,true);renderCmp()};
 $('cmpB').querySelector('[data-newact]').onclick=()=>openLib({nouveau:1,mid:m.id});
 $('cmpB').querySelectorAll('[data-pde]').forEach(b=>b.onclick=()=>openPdEdit(b.dataset.pde,'xp'))}
$('cmpX').onclick=()=>{$('cmpM').classList.remove('show');CMP=null;renderAll()};

/* ---------- bibliothèque d'actions ---------- */
let LIBO={};
function openLib(o){LIBO={q:'',...o};if(o.nouveau)LIBO.form={a:o.txt||'',mid:o.mid!=null?String(o.mid):(PD().focus[0]!=null?String(PD().focus[0]):''),types:[...COACH]};renderLib();$('libM').classList.add('show');
 setTimeout(()=>{const i=LIBO.form?$('libA'):$('libQ');if(i)i.focus()},60)}
function canStart(except){return actsCours().filter(a=>String(a.id)!==String(except)).length<MAXA}
function setSt(a,st){if(st=='cours'&&a.st!='cours'&&!canStart(LIBO.slot)){toast(`${MAXA} actions en cours maximum : mets-en une en pause d'abord`);return false}a.st=st;a.maj=new Date().toISOString();return true}
function chooseAct(a){if(LIBO.slot&&String(LIBO.slot)!==String(a.id)){const old=PD().lib.find(x=>String(x.id)===String(LIBO.slot));if(old){old.st='pause';old.maj=new Date().toISOString()}}
 if(a.st!='cours'&&!setSt(a,'cours'))return;touch();$('libM').classList.remove('show');renderAll();toast('Action en cours : elle apparaîtra dans tes saisies')}
function renderLib(){const q=(LIBO.q||'').trim().toLowerCase(),L=PD().lib.filter(a=>!q||a.a.toLowerCase().includes(q)||(mById(a.mid)?.l||'').toLowerCase().includes(q)),pc=a=>{const p=actRes(a).pct;return p==null?-1:p};
 const cur=L.filter(a=>a.st=='cours').sort((a,b)=>pc(a)-pc(b)),oth=L.filter(a=>a.st!='cours').sort((a,b)=>pc(a)-pc(b));
 const row=a=>{const r=actRes(a),m=mById(a.mid);return `<div class="lbi ${a.st=='cours'?'cur':''}" data-id="${a.id}"><div class="lbt" ${LIBO.browse?'':'data-pick'}><b>${esc(a.a)}</b><span>${m?esc(m.l)+' · ':''}${esc(typesTxt(a))} · ${r.n?`utilisée ${r.n} fois · ${r.pct} %`:'jamais utilisée'}</span></div>
  <select class="sel lbs s-${a.st}" data-st>${Object.entries(PAST).map(([k,l])=>`<option value="${k}" ${k==a.st?'selected':''}>${l}</option>`).join('')}</select>${r.n?'':'<button class="lnk0 lbx" data-del title="Supprimer">✕</button>'}</div>`};
 const F=LIBO.form;
 $('libT').textContent=LIBO.slot?'Changer d\'action':LIBO.browse?'Bibliothèque d\'actions':'Ajouter une action';
 $('libB').innerHTML=`${LIBO.browse||!LIBO.slot&&!F?'':''}<input class="fin" id="libQ" placeholder="Rechercher une action ou une compétence…" value="${esc(LIBO.q||'')}">
  ${LIBO.browse?'':`<div class="hint" style="margin:8px 0 0">${LIBO.slot?'Choisis l\'action qui remplace celle-ci : l\'ancienne passe en pause, avec son historique.':'Choisis une action de ta bibliothèque, ou crée-en une.'}</div>`}
  ${cur.length?`<div class="lbg">En cours</div>${cur.map(row).join('')}`:''}${oth.length?`<div class="lbg">Les autres, du taux le plus faible au plus élevé</div>${oth.map(row).join('')}`:''}
  ${!L.length&&q?'<div class="hint">Aucune action ne correspond.</div>':''}${q&&!F&&!PD().lib.some(a=>a.a.trim().toLowerCase()===q)?`<button type="button" class="lbcr" id="libCr"><span>+ Créer</span> <span data-noi18n>« ${esc((LIBO.q||'').trim())} »</span>${L.length?'':'<small>Entrée</small>'}</button>`:''}
  ${F?`<div class="lbnew"><div class="lbg" style="margin-top:0">Nouvelle action</div>
   <textarea class="fin" id="libA" rows="2" placeholder="Un geste précis et observable, à tenter en entretien">${esc(F.a)}</textarea>
   <div class="lab2" style="margin:10px 0 4px">Compétence travaillée</div><select class="sel" id="libMid" style="margin-left:0"><option value="">Aucune en particulier</option>${metrics().filter(m=>m.actif||String(m.id)===F.mid).map(m=>`<option value="${esc(m.id)}" ${String(m.id)===F.mid?'selected':''}>${esc(m.l)}${PD().focus.map(String).includes(String(m.id))?' · focus':''}</option>`).join('')}</select>
   <div class="lab2" style="margin:10px 0 4px">À vérifier dans les saisies de type</div><div class="chips" id="libTy">${T.filter(x=>x.p).map(x=>`<button class="chip ${F.types.includes(x.k)?'on':''}" data-ty="${x.k}">${esc(x.l)}</button>`).join('')}</div>
   <div style="display:flex;gap:10px;margin-top:12px"><button class="cta" style="margin:0" id="libAdd">Ajouter${LIBO.browse?' à la bibliothèque':''}</button><button class="btn2" id="libCancel">Annuler</button></div></div>`
  :q?'':`<button class="addl" id="libNew">+ Nouvelle action</button> <span class="hint" style="margin:0">elle sera ajoutée à la bibliothèque</span>`}`;
 const qi=$('libQ');qi.oninput=()=>{LIBO.q=qi.value;const p=qi.selectionStart;renderLib();const n=$('libQ');n.focus();n.setSelectionRange(p,p)};
 /* 3.2.6 : créer l'action depuis la recherche (ligne « + Créer « … » », Entrée quand rien ne correspond) : formulaire pré-rempli */
 const newForm=t=>{LIBO.form={a:t||'',mid:PD().focus[0]!=null?String(PD().focus[0]):'',types:[...COACH]};renderLib();$('libA').focus()};
 const cr=$('libCr');if(cr)cr.onclick=()=>newForm((LIBO.q||'').trim());
 qi.onkeydown=ev=>{if(ev.key==='Enter'&&!ev.isComposing&&cr&&!L.length){ev.preventDefault();newForm((LIBO.q||'').trim())}};
 $('libB').querySelectorAll('.lbi').forEach(d=>{const a=PD().lib.find(x=>String(x.id)===d.dataset.id);
  const pk=d.querySelector('[data-pick]');if(pk)pk.onclick=()=>chooseAct(a);
  d.querySelector('[data-st]').onchange=ev=>{if(setSt(a,ev.target.value))touch();renderLib();renderAll()};
  const del=d.querySelector('[data-del]');if(del)del.onclick=()=>{const tw=DB.actions.some(x=>String(x.lib)===String(a.id));PD().lib=PD().lib.filter(x=>x!==a);touch();renderLib();renderAll();if(tw)toast('Action supprimée, ici et dans le plan d\'action')}});
 const nw=$('libNew');if(nw)nw.onclick=()=>newForm(LIBO.q||'');
 if(F){$('libA').oninput=()=>F.a=$('libA').value;$('libMid').onchange=()=>F.mid=$('libMid').value;
  $('libTy').querySelectorAll('[data-ty]').forEach(b=>b.onclick=()=>{const k=b.dataset.ty;F.types=F.types.includes(k)?F.types.filter(x=>x!=k):[...F.types,k];renderLib()});
  $('libCancel').onclick=()=>{delete LIBO.form;renderLib()};
  $('libAdd').onclick=()=>{const txt=F.a.trim();if(!txt){toast('Écris l\'action');return}if(!F.types.length){toast('Choisis au moins un type de saisie');return}
   const a={id:nextId(PD().lib),a:txt,mid:F.mid?(mById(F.mid)?.id??F.mid):null,types:[...F.types],st:'pause',cree:today(),maj:new Date().toISOString()};PD().lib.push(a);delete LIBO.form;
   if(LIBO.browse){touch();renderLib();renderAll();toast('Action ajoutée à la bibliothèque');return}
   if(LIBO.slot||canStart())chooseAct(a);else{touch();renderLib();renderAll();toast(`Action ajoutée en pause : ${MAXA} actions sont déjà en cours`)}}}}
$('libX').onclick=()=>{$('libM').classList.remove('show');renderAll()};


/* 3.2.2 : liste des saisies aux XP non répartis (chemin principal pour répartir, depuis le panneau XP).
   Un clic ouvre la fiche sur la section XP ; à l'enregistrement de la fiche, la liste se met à jour. */
const xpOverN=()=>MOD('competences')?E().filter(e=>xpLeft(e)<0).length:0;
/* 3.2.4 : XQD = saisies réparties depuis l'ouverture de la liste : elles y restent, en vert, cliquables, jusqu'à la fermeture */
const XQD=new Set();
function openXpQ(){XQD.clear();XLOT=null;renderXpQ();$('xpqM').classList.add('show')}
/* 3.4.0 : répartition en lot. Filtres type + période, compétences cochées ; seul le reste de chaque saisie est réparti,
   à parts égales, ajouté à ce qui l'est déjà ; le reste de la division tourne d'une saisie à l'autre. Sauvegarde avant, Annuler. */
let XLOT=null;
function lotInit(){const L=E().filter(xpTodo),D=L.map(e=>e.date).filter(Boolean).sort();XLOT={open:false,types:new Set(L.map(e=>e.type)),du:D[0]||'',au:D.at(-1)||'',ids:new Set()}}
const lotCands=()=>E().filter(e=>xpTodo(e)&&XLOT.types.has(e.type)&&(!XLOT.du||e.date>=XLOT.du)&&(!XLOT.au||e.date<=XLOT.au));
const lotIds=()=>mActive().filter(m=>!m.fc&&XLOT.ids.has(String(m.id))).map(m=>m.id);
function lotHTML(){const L=lotCands(),K=lotIds(),X=L.reduce((s,e)=>s+xpLeft(e),0),F=PD().focus.map(String),TY=T.filter(t=>xpMult(t.k)>0&&E().some(e=>e.type===t.k&&xpTodo(e)));
 return `<details class="xlot" ${XLOT.open?'open':''}><summary>Répartir en lot</summary>
  <div class="hint" style="margin:6px 0 0">Seul le reste de chaque saisie est réparti, à parts égales entre les compétences cochées ; ce qui est déjà réparti n'est pas touché.</div>
  <div class="xlr"><span class="l">Types</span><span class="chips">${TY.map(t=>`<button type="button" class="chip ${XLOT.types.has(t.k)?'on':''}" data-lty="${esc(t.k)}">${esc(t.l)}</button>`).join('')}</span></div>
  <div class="xlr"><span class="l">Période</span><span class="xld">du <input type="date" class="fin" id="lotDu" value="${esc(XLOT.du)}"> au <input type="date" class="fin" id="lotAu" value="${esc(XLOT.au)}"></span></div>
  <div class="xlr"><span class="l">Compétences</span><span class="xlc">${mActive().filter(m=>!m.fc).map(m=>`<label class="cb"><input type="checkbox" data-lid="${esc(m.id)}" ${XLOT.ids.has(String(m.id))?'checked':''}><span>${esc(m.l)}${F.includes(String(m.id))?'<span class="fpill">focus</span>':''}</span></label>`).join('')}</span></div>
  <div class="xlp">${!L.length?'Aucune saisie à répartir avec ces filtres.':!K.length?`${pl(L.length,'saisie')} · ${num(X)} XP à répartir : coche au moins une compétence.`:`${pl(L.length,'saisie')} · ${num(X)} XP seront répartis sur ${pl(K.length,'compétence')} (≈ ${num(X/K.length)} chacune).`}</div><!-- i18n-ok : variantes singulier/pluriel de pl() dans I18N_EN -->
  <button type="button" class="cta" style="margin:0" id="lotGo" ${L.length&&K.length?'':'disabled'}>Répartir ${num(X)} XP</button></details>`}
function bindLot(box){const d=box.querySelector('.xlot');if(!d)return;d.ontoggle=()=>{XLOT.open=d.open};
 d.querySelectorAll('[data-lty]').forEach(b=>b.onclick=()=>{const k=b.dataset.lty;XLOT.types.has(k)?XLOT.types.delete(k):XLOT.types.add(k);renderXpQ()});
 [['lotDu','du'],['lotAu','au']].forEach(([id,k])=>{const i=$(id);if(i)i.onchange=()=>{XLOT[k]=i.value;renderXpQ()}});
 d.querySelectorAll('[data-lid]').forEach(c=>c.onchange=()=>{const k=c.dataset.lid;c.checked?XLOT.ids.add(k):XLOT.ids.delete(k);renderXpQ()});
 const g=$('lotGo');if(g)g.onclick=()=>{const L=lotCands(),K=lotIds(),X=L.reduce((s,e)=>s+xpLeft(e),0);if(!L.length||!K.length)return;
  askBox({t:'Répartir en lot ?',h:`<p>${esc(`${num(X)} XP seront répartis sur ${pl(L.length,'saisie')}, à parts égales entre ces compétences :`)}</p><p data-noi18n><b>${esc(K.map(id=>mById(id)?.l).join(', '))}</b></p><p>Une sauvegarde de ton carnet est faite avant ; tu pourras annuler juste après.</p>`,ok:'Répartir'},async()=>{/* i18n-ok : variantes singulier/pluriel de pl() dans I18N_EN */
   if(!await backupBefore('avant-repartition')){toast("Sauvegarde impossible : rien n'a été réparti");return}
   const now=new Date().toISOString(),prev=L.map(e=>[e,e.xp?{...e.xp}:null,e.maj]);let rot=0,tot=0;
   L.forEach(e=>{const left=xpLeft(e);if(left<=0)return;const n=K.length,q=Math.floor(left/n),r=left-q*n;e.xp=e.xp||{};
    for(let j=0;j<n;j++){const id=K[(rot+j)%n],add=q+(j<r?1:0);if(add>0)e.xp[id]=(+e.xp[id]||0)+add}rot=(rot+r)%n;tot+=left;e.maj=now});
   touch();renderAll();renderXpQ();
   toast(`${num(tot)} XP répartis sur ${pl(prev.length,'saisie')}`,'Annuler',()=>{prev.forEach(([e,x,m])=>{if(x)e.xp=x;else delete e.xp;if(m!=null)e.maj=m;else delete e.maj});touch();renderAll();if($('xpqM').classList.contains('show'))renderXpQ()})})}}/* i18n-ok : variantes singulier/pluriel de pl() dans I18N_EN */
function renderXpQ(){const L=E().filter(e=>xpTodo(e)||(xpBudget(e)>0||xpPut(e)>0)&&xpLeft(e)<0||XQD.has(String(e.id))).sort((a,b)=>b.date.localeCompare(a.date)||b.id-a.id),P=xpPending(),ov=xpOverN();
 const cnt=`<div class="xpqc ${P.x?'':'ok'}">${P.x?`<b>${num(P.x)}</b> XP restant à répartir · ${pendTxt(P)}`:'Tout est réparti ✓'}${ov?`<span class="xov"> · <span>${ov>1?`${ov} saisies avec des XP de trop`:'une saisie avec des XP de trop'}</span></span>`:''}</div>`;
 if(!XLOT)lotInit();
 $('xpqB').innerHTML=cnt+(P.x||XLOT.open?lotHTML():'')+(L.length||avB()?`<div class="xpq">${avLine()}${L.map(e=>{const t=TM[e.type]||{l:e.type,c:'#ccc'},dn=xpLeft(e)==0;return `<button type="button" class="xpqi${dn?' dn':''}" data-xq="${e.id}"><span class="d">${dShort(e.date)}</span><span class="tp" style="background:${t.c};color:${tc(t.c)}">${esc(t.l)}</span><span class="w">${e.pid!=null?`<b>${esc(pname(e.pid))}</b>`:''}${e.com?`<small>${esc(e.com)}</small>`:''}</span>${xpLeft(e)<0?`<span class="n xov">${-xpLeft(e)} de trop<small>sur ${xpBudget(e)} XP</small></span>`:dn?`<span class="n ok">✓ réparti<small>${xpBudget(e)} XP</small></span>`:`<span class="n">${xpLeft(e)} à répartir<small>sur ${xpBudget(e)} XP</small></span>`}</button>`}).join('')}</div>`:'');
 $('xpqB').querySelectorAll('[data-xq]').forEach(b=>b.onclick=()=>openXpR(b.dataset.xq));$('xpqB').querySelectorAll('[data-xqav]').forEach(b=>b.onclick=openAvR);bindLot($('xpqB'))}
/* 3.2.4 : petite fenêtre de répartition des XP d'une saisie (depuis la liste des XP en attente) :
   rappel de la saisie, grille XP (xpBlock / bindPdForm, comme la saisie), Enregistrer ; lien vers la fiche complète. */
let XPR=null;
function openXpR(id){const e=E().find(x=>String(x.id)===String(id));if(!e)return;
 XPR={e,st:{pa:{},rem:{},xp:{...(e.xp||{})},fcom:e.fcom||''}};renderXpR();XPR.snap=xprSnap();$('xprM').classList.add('show');$('xprM').querySelector('.modal').scrollTop=0}
const xprSnap=()=>XPR?JSON.stringify([xpClean(XPR.st,XPR.e.type,XPR.e.dur,true),(XPR.st.fcom||'').trim()]):'';
const xprDirty=()=>!!XPR&&$('xprM').classList.contains('show')&&xprSnap()!==XPR.snap;
function renderXpR(){const e=XPR.e,t=TM[e.type]||{l:e.type,c:'#ccc'};
 $('xprT').innerHTML=`<span class="tp" style="background:${t.c};color:${tc(t.c)}">${esc(t.l)}</span><span>${dShort(e.date)} · ${fmtD(+e.dur||0)}${e.pid!=null?` · <b>${esc(pname(e.pid))}</b>`:''}</span>${e.com?`<small>${esc(e.com)}</small>`:''}`;
 const b=$('xprB');b.innerHTML=xpBlock(XPR.st,e.type,e.dur);bindPdForm(b,XPR.st,renderXpR)}
const xprClose=()=>{$('xprM').classList.remove('show');XPR=null};
const xprLeave=go=>{if(!xprDirty()){xprClose();go&&go();return}
 askBox({t:'Quitter sans enregistrer ?',h:'Tu as modifié la répartition de cette saisie. Si tu quittes maintenant, tes modifications seront perdues.',ok:'Quitter sans enregistrer',no:'Revenir à la répartition'},()=>{xprClose();go&&go()})};
$('xprX').onclick=()=>xprLeave();$('xprM').onclick=ev=>{if(ev.target===$('xprM'))xprLeave()};
$('xprF').onclick=()=>{const id=XPR&&XPR.e.id;xprLeave(()=>openPdEdit(id,'xp'))};
addEventListener('beforeunload',ev=>{if(xprDirty()){ev.preventDefault();ev.returnValue=''}});
$('xprS').onclick=()=>{if(!XPR)return;const e=XPR.e,st=XPR.st,B=xpBudget(e),n=xpSum(st.xp)-B;
 if(MOD('competences')&&n>0){toast(`Retire ${n} XP de la répartition : la saisie n'en rapporte que ${B}`);return}
 if(MOD('activite')&&isCom(e.type)){const f=fcMet(),nv=f?+st.xp[f.id]||0:0,t=(st.fcom||'').trim();
  if(!t&&(nv!==xpFcOf(e)||(e.fcom||'').trim())){toast(`${f?f.l:'Facultés commerciales'} : écris ce qui a été facile ou difficile`);const ta=$('xprB').querySelector('[data-fcom]');if(ta)ta.focus();return}
  if(t)e.fcom=t;else delete e.fcom}
 const x=xpClean(st,e.type,e.dur,true);if(x)e.xp=x;else delete e.xp;
 e.maj=new Date().toISOString();touch();xprClose();XQD.add(String(e.id));renderAll();if($('xpqM').classList.contains('show'))renderXpQ();
 toast(xpLeft(e)>0?`Enregistré : il reste ${xpLeft(e)} XP à répartir sur cette saisie`:'XP répartis ✓')};
/* 3.5.0 : ligne « Avant l'outil » de la liste et sa fenêtre de répartition (parts égales, proportions, non attribués) */
function avSpan(){const a=AVO(),Y=Object.keys(a.annees||{}).sort();return a.mode==='an'&&Y.length?(Y[0]===Y.at(-1)?Y[0]:`${Y[0]}–${Y.at(-1)}`):a.date?`→ ${dShort(a.date)}`:'—'}
function avHoursTxt(){const x=avHours(AVO()),P=[];if(x.h)P.push(`${n1(x.h)} h de coaching`);if(x.dx+x.s)P.push(`${n1(x.dx+x.s)} h de pratique délibérée`);if(x.s)P.push(`dont ${n1(x.s)} h de supervision`);return P.map(t=>`<span>${t}</span>`).join(' · ')}/* morceaux traduits un à un */
function avLine(){const B=avB();if(!B)return'';const l=avLeft(),na=AVO().rep?.m==='na';
 return `<button type="button" class="xpqi av${l?'':' dn'}" data-xqav><span class="d">${esc(avSpan())}</span><span class="tp">Avant l'outil</span><span class="w"><b>Ton expérience déclarée</b><small>${avHoursTxt()}</small></span>${l?`<span class="n">${num(l)} à répartir<small>sur ${num(B)} XP</small></span>`:na?`<span class="n ok">non attribués<small>${num(B)} XP</small></span>`:`<span class="n ok">✓ réparti<small>${num(B)} XP</small></span>`}</button>`}
let AVR=null;
const avMets=()=>metrics().filter(m=>m.actif&&!m.fc);
function openAvR(){const r=AVO().rep,M=avMets(),ids=M.map(m=>String(m.id));AVR={m:r?.m||'eg',eg:new Set(),pr:{}};
 if(r&&r.m==='eg')ids.forEach(id=>{if(+r.w[id]>0)AVR.eg.add(id)});if(!AVR.eg.size)ids.forEach(id=>AVR.eg.add(id));
 if(r&&r.m==='pr'){const tw=ids.reduce((s,id)=>s+(+r.w[id]||0),0);if(tw)ids.forEach(id=>{const v=Math.round((+r.w[id]||0)/tw*100);if(v)AVR.pr[id]=v})}
 if(!Object.keys(AVR.pr).length&&ids.length){const q=Math.floor(100/ids.length);ids.forEach((id,i)=>AVR.pr[id]=q+(i<100-q*ids.length?1:0))}
 renderAvR();$('avrM').classList.add('show');$('avrM').querySelector('.modal').scrollTop=0}
const avrRep=()=>AVR.m==='na'?{m:'na',w:{}}:AVR.m==='eg'?{m:'eg',w:Object.fromEntries([...AVR.eg].map(id=>[id,1]))}:{m:'pr',w:Object.fromEntries(Object.entries(AVR.pr).filter(([,v])=>+v>0))};
function renderAvR(){const B=avB(),M=avMets(),X=avXpOf({...AVO(),rep:avrRep()},metrics()),opt=(k,t,s)=>`<label class="cdopt ${AVR.m===k?'on':''}"><input type="radio" name="avrm" value="${k}" ${AVR.m===k?'checked':''}><span><b>${t}</b><small>${s}</small></span></label>`;
 const tp=Object.values(AVR.pr).reduce((s,v)=>s+(+v||0),0);
 $('avrB').innerHTML=`<div class="hint" style="margin:6px 0 12px"><b>${num(B)} XP</b> · ${avHoursTxt()}</div>
  ${opt('eg','À parts égales','entre les compétences cochées')}
  ${AVR.m==='eg'?`<div class="avrc">${M.map(m=>`<label class="cb"><input type="checkbox" data-aveg="${esc(m.id)}" ${AVR.eg.has(String(m.id))?'checked':''}> ${esc(m.l)}</label>`).join('')}<div class="hint">${AVR.eg.size?`${num(Math.round(B/AVR.eg.size))} XP environ par compétence`:'Coche au moins une compétence.'}</div></div>`:''}
  ${opt('pr','Selon des proportions','tu règles la part de chaque compétence')}
  ${AVR.m==='pr'?`<div class="avrp">${M.map(m=>{const id=String(m.id);return `<label class="avrr"><span>${esc(m.l)}</span><input type="range" min="0" max="100" step="5" data-avpr="${esc(id)}" value="${+AVR.pr[id]||0}"><b>${+AVR.pr[id]||0} %</b><small>${num(X[id]||0)} XP</small></label>`}).join('')}
   <div class="hint">${tp===100?'Total : 100 % ✓':tp?`Total : ${tp} % · les parts seront ramenées à 100 %`:'Donne une part à au moins une compétence.'}</div></div>`:''}
  ${opt('na','Ne pas les attribuer','ils comptent dans « XP gagnés en tout » et dans tes hauts faits, pour aucune compétence, et ne te sont plus signalés')}
  <div class="hint" style="margin:10px 0 0">Tu pourras changer d'avis à tout moment ; si tu corriges tes volumes, la répartition suit.</div>`;
 const b=$('avrB');b.querySelectorAll('[name=avrm]').forEach(i=>i.onchange=()=>{AVR.m=i.value;renderAvR()});
 b.querySelectorAll('[data-aveg]').forEach(i=>i.onchange=()=>{const id=i.dataset.aveg;if(i.checked)AVR.eg.add(id);else AVR.eg.delete(id);renderAvR()});
 b.querySelectorAll('[data-avpr]').forEach(i=>{i.oninput=()=>{AVR.pr[i.dataset.avpr]=+i.value;i.closest('.avrr').querySelector('b').textContent=i.value+' %'};i.onchange=()=>renderAvR()})}
$('avrX').onclick=()=>{$('avrM').classList.remove('show');AVR=null};$('avrM').onclick=e=>{if(e.target===$('avrM'))$('avrX').click()};
$('avrE').onclick=()=>{$('avrX').click();$('xpqM').classList.remove('show');openAvSet()};
$('avrS').onclick=()=>{if(!AVR)return;const r=avrRep();if(r.m!=='na'&&!Object.keys(r.w).length){toast(r.m==='eg'?'Coche au moins une compétence':'Donne une part à au moins une compétence');return}
 AVO().rep=r;touch();$('avrX').click();renderAll();if($('xpqM').classList.contains('show'))renderXpQ();toast(r.m==='na'?'XP d\'avant l\'outil laissés non attribués':'XP d\'avant l\'outil répartis ✓')};
$('xpqX').onclick=()=>$('xpqM').classList.remove('show');$('xpqM').onclick=e=>{if(e.target===$('xpqM'))$('xpqX').click()};

/* =========================================================
   3.0.0 : panneau « XP de pratique » (totaux, niveaux, transferts)
   ========================================================= */
let XPT={};
function renderXpPanel(){const box=$('pdXp');if(!box)return;const T=xpTotals(),G30=xp30(),F=PD().focus.map(String),X=XFERS();
 const M=metrics().filter(m=>m.actif||(T[m.id]||0)>0),tot=E().reduce((s,e)=>s+xpEarned(e),0)+avB(),g30=range(addDays(today(),-29),today()).reduce((s,e)=>s+xpEarned(e),0),pend=xpPending();
 /* 3.2.6 : en-tête sur une ligne, trois blocs égaux ; la mention « ne comptent pour aucune compétence » passe en infobulle de la tuile */
 /* 3.2.4 : total décomposé (gagnés = répartis + à répartir ; « de trop » à part) ; la tuile « XP à répartir » ouvre la liste, même à 0 */
 const rep=E().reduce((s,e)=>s+Math.min(xpPut(e),xpBudget(e))+xpFcOf(e),0)+avPutN(),avna=avNaN(),ovx=E().reduce((s,e)=>s+Math.max(0,-xpLeft(e)),0);
 const opt=cur=>metrics().filter(m=>m.actif||(T[m.id]||0)>0||String(m.id)===String(cur)).map(m=>`<option value="${esc(m.id)}" ${String(m.id)===String(cur)?'selected':''}>${esc(m.l)}${m.actif?'':' (archivée)'}</option>`).join('');
 const st=XPT,H=[...X].sort((a,b)=>(b.date||'').localeCompare(a.date||'')||(+b.id||0)-(+a.id||0));
 box.innerHTML=`<div class="xptot"><div><b>${num(tot)} XP</b>gagnés en tout<small class="xpdec"><span>dont ${num(rep)} répartis</span>${pend.x?`<span> · ${num(pend.x)} à répartir</span>`:''}${avna?`<span> · ${num(avna)} non attribués</span>`:''}${ovx?`<span class="xov"> · ${num(ovx)} de trop</span>`:''}</small></div><div><b>+${num(g30)}</b>ces 30 jours</div><button type="button" class="xpqt ${pend.x?'na':'ok'}" data-xpq title="${pend.x?"Ces XP ne comptent pour aucune compétence tant qu'ils ne sont pas répartis. Clique pour ouvrir la liste des saisies.":'Ouvrir la liste des saisies à répartir'}"><b>${num(pend.x)}${pend.x?'<sup class="xpqi" aria-hidden="true">ⓘ</sup>':''}</b><span>${pend.x?`XP à répartir · ${pendTxt(pend)}`:'XP à répartir'}</span><em>${pend.x?'Répartir →':'Tout est réparti ✓'}</em></button></div>
  ${!pend.x&&xpOverN()?`<div class="hint xpqh">${xpOverN()>1?`${xpOverN()} saisies ont plus d'XP répartis qu'elles n'en rapportent.`:"Une saisie a plus d'XP répartis qu'elle n'en rapporte."} <button type="button" class="btn2" data-xpq>Corriger la répartition</button></div>`:''}
  <div class="xpls">${M.map(m=>{const a=xpInfo(m.id,T,G30);return `<button class="xpl" data-cmp="${esc(m.id)}"><span class="t"><b>${F.includes(String(m.id))?`<span class="fcp">${esc(m.l)}</span>`:esc(m.l)}${m.actif?'':' <small>(archivée)</small>'}</b><span class="v">${num(a.tot)} XP · <em>Niv. ${a.L}</em></span></span><span class="xpbar"><i style="width:${a.pct}%"></i></span><span class="s">${a.d30?`+${num(a.d30)} ces 30 j`:'rien ces 30 j'} · ${a.L>=100?'niveau maximum':`niveau suivant à ${num(a.next)}`}</span></button>`}).join('')||'<div class="hint">Aucune compétence suivie.</div>'}</div>
  <details class="xptfw" id="xptfw"${st.open?' open':''}><summary>Transférer des XP <small>${X.length?(X.length>1?`${X.length} transferts`:'1 transfert'):"déplacer des XP déjà gagnés d'une compétence à une autre"}</small></summary>
  <div class="xptf"><span>Transférer</span><input type="number" class="fin" id="xtN" min="1" step="1" value="${esc(st.n||'')}" placeholder="N" style="width:74px"><span>XP de</span><select class="sel" id="xtDe">${opt(st.de)}</select><span>vers</span><select class="sel" id="xtVers">${opt(st.vers)}</select>
   <span class="xpbr"></span><input class="fin" id="xtMot" placeholder="Motif (facultatif)" value="${esc(st.motif||'')}"><button class="cta" id="xtGo" style="margin:0">Transférer</button></div>
  <div class="hint">Un transfert déplace des XP déjà gagnés, sans en créer : utile quand tu fusionnes deux compétences, ou quand un entretien a surtout servi une autre compétence.</div>
  ${H.length?`<div class="lab">Historique des transferts</div><div class="xph2">${H.map(t=>{const A=mById(t.de),B=mById(t.vers),ok=(T[t.vers]||0)>=(+t.xp||0);return `<div><span class="d">${dShort(t.date)}</span><span>${esc(A?.l||'Compétence supprimée')} → ${esc(B?.l||'Compétence supprimée')} · <b>${num(t.xp)} XP</b>${t.motif?' · '+esc(t.motif):''}</span>${ok?`<button class="lnk0" data-xtx="${esc(t.id)}">annuler</button>`:`<span class="hint nox" title="Annulation impossible : la compétence qui a reçu ces XP n'en a plus assez">—</span>`}</div>`}).join('')}</div>`:''}</details>`;
 $('xptfw').ontoggle=e=>{XPT.open=e.target.open};
 box.querySelectorAll('[data-cmp]').forEach(b=>b.onclick=()=>openCmp(b.dataset.cmp));
 box.querySelectorAll('[data-xpq]').forEach(b=>b.onclick=openXpQ);
 if(!st.vers){const f=$('xtDe'),v=$('xtVers');if(f&&v&&v.options.length>1&&v.value===f.value)v.selectedIndex=1}
 const keep=()=>{XPT={open:true,n:$('xtN').value,de:$('xtDe').value,vers:$('xtVers').value,motif:$('xtMot').value}};
 ['xtN','xtDe','xtVers','xtMot'].forEach(id=>{const i=$(id);i.oninput=i.onchange=keep});
 $('xtGo').onclick=()=>{const n=+$('xtN').value,de=$('xtDe').value,vers=$('xtVers').value,A=mById(de),B=mById(vers),T2=xpTotals();
  if(!(n>0)||n!==Math.round(n)){toast('Indique un nombre entier d\'XP à transférer');return}
  if(!A||!B||String(A.id)===String(B.id)){toast('Choisis deux compétences différentes');return}
  const have=Math.max(0,T2[A.id]||0);if(n>have){toast(`${A.l} n'a que ${have} XP : transfert impossible`);return}
  const t={id:nextId(X),date:today(),de:A.id,vers:B.id,xp:n,maj:new Date().toISOString()},mo=$('xtMot').value.trim();if(mo)t.motif=mo;X.push(t);XPT={open:true};
  touch();renderAll();toast(`${n} XP transférés de ${A.l} vers ${B.l}`)};
 box.querySelectorAll('[data-xtx]').forEach(b=>b.onclick=()=>{const i=X.findIndex(t=>String(t.id)===b.dataset.xtx);if(i<0)return;const t=X[i];
  if((xpTotals()[t.vers]||0)<t.xp){toast('Annulation impossible : la compétence qui a reçu ces XP n\'en a plus assez');return}
  X.splice(i,1);DB.supprimes.t=DB.supprimes.t||{};DB.supprimes.t[t.id]=new Date().toISOString();touch();renderAll();toast('Transfert annulé')})}
