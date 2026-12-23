/* =========================================================
   FICHE COACH (1.6.0) : identité, rang, niveaux, boussole, statistiques
   ========================================================= */
const CO=()=>DB.coach;
const w3=(f,m,i)=>({f,m,i})[CO().genre||'i']??i;
/* échelle des niveaux : ancienneté équivalente d'un coach régulier (années), par niveau.
   Chaque statistique est rapportée au rythme annuel d'un coach régulier : niveau = ancienneté qu'il lui faudrait pour l'atteindre. */
const LVY=[[0,0],[1,1/52],[5,1/12],[10,2/12],[15,4/12],[20,.5],[25,1],[30,1.5],[40,3],[50,5],[60,8],[70,12],[80,17],[90,23],[100,30]];
const yAt=L=>{for(let i=1;i<LVY.length;i++)if(L<=LVY[i][0]){const[a,ya]=LVY[i-1],[b,yb]=LVY[i];return ya+(yb-ya)*(L-a)/(b-a)}return 30};
/* rythme d'un coach régulier : [1re année, croisière (atteinte en 2 ans de montée progressive)] */
const RAMP={h:[300,300],conv:[60,60],pers:[36,30],ses:[80,200],delib:[400,100],suph:[24,12],inv:[80,100],prop:[12,12],cli:[6,10]};
const cumY=(V1,Vs,t)=>t<=1?V1*t:t<=3?V1+V1*(t-1)+(Vs-V1)*(t-1)**2/4:3*V1+(Vs-V1)+Vs*(t-3);
/* CA : paliers symboliques jusqu'à 5 000 € cumulés, puis meilleur CA sur 12 mois glissants */
const CAP=[[0,0],[2,1],[3,100],[4,200],[5,500],[6,800],[7,1000],[8,1500],[10,3000],[12,5000],[15,10000],[20,20000],[25,30000],[28,45000],[33,60000],[40,80000],[50,100000],[60,120000],[70,150000],[80,180000],[90,220000],[100,300000]];
const interpT=(T,L)=>{for(let i=1;i<T.length;i++)if(L<=T[i][0]){const[a,va]=T[i-1],[b,vb]=T[i];return va+(vb-va)*(L-a)/(b-a)}return T.at(-1)[1]};
const CURVES={};Object.entries(RAMP).forEach(([k,[a,b]])=>CURVES[k]=Array.from({length:101},(_,L)=>cumY(a,b,yAt(L))));CURVES.ca=Array.from({length:101},(_,L)=>interpT(CAP,L));
function lvlOf(v,k){const c=CURVES[k];v=+v||0;if(v<=0)return{L:0,pct:0,next:c[1],cont:0};let L=0;while(L<100&&c[L+1]<=v+1e-9)L++;
 const lo=c[L],hi=c[Math.min(100,L+1)],fr=L>=100?0:Math.max(0,Math.min(1,(v-lo)/(hi-lo)));
 const loD=Math.ceil(lo-1e-9),hiD=Math.ceil(hi-1e-9),fd=hiD>loD?Math.max(0,Math.min(1,(v-loD)/(hiD-loD))):fr;return{L,pct:L>=100?100:Math.round(fd*100),next:hi,cont:L+fr}}
function caInfo(A){const cum=A.reduce((s,e)=>s+(+e.eur||0),0)+avN('ca');
 if(cum<5000){const x=lvlOf(cum,'ca');return{l:'CA cumulé',v:cum,x,nx:`prochain palier : ${fmtV(x.next,' €')} €`}}
 const S=[...A].sort(byDate),win=d=>S.filter(e=>e.date>addDays(d,-365)&&e.date<=d).reduce((s,e)=>s+(+e.eur||0),0);
 const rec=Math.max(0,...S.map(e=>win(e.date))),cur=win(today()),y=lvlOf(rec,'ca'),x=y.L<12?{L:12,pct:0,next:CURVES.ca[13],cont:12}:y;
 return{l:'CA sur 12 mois · ton record',v:rec,x,nx:`actuellement ${fmtV(cur,' €')} € (≈ ${fmtV(cur/12,' €')} € par mois) · niveau suivant à ${fmtV(x.next,' €')} €`}}
const rowLvl=r=>r[4]?.x||lvlOf(r[1],r[2]);
const RANGS=[[0,'Débutante','Débutant','Débutant·e'],[10,'Apprentie','Apprenti','Apprenti·e'],[20,'Praticienne','Praticien','Praticien·ne'],[30,'Praticienne confirmée','Praticien confirmé','Praticien·ne confirmé·e'],
 [40,'Praticienne aguerrie','Praticien aguerri','Praticien·ne aguerri·e'],[50,'Experte','Expert','Expert·e'],[60,'Experte reconnue','Expert reconnu','Expert·e reconnu·e'],[70,'Coach de référence','Coach de référence','Coach de référence'],
 [80,'Mentore','Mentor','Mentor·e'],[90,'Élite','Élite','Élite'],[100,'Légende','Légende','Légende']];
const rangOf=L=>{let r=RANGS[0];RANGS.forEach(x=>{if(L>=x[0])r=x});return w3(r[1],r[2],r[3])};
const MOL=[...(LANG==='en'?MOL_EN:MOL_FR)];
const moisAn=d=>d?MOL[+d.slice(5,7)-1]+' '+d.slice(0,4):'';
const firstCoachDate=()=>E().filter(e=>COACH.includes(e.type)).map(e=>e.date).sort()[0]||'';
function ageOf(d){if(!d)return null;const t=today();let a=+t.slice(0,4)-+d.slice(0,4);if(t.slice(5)<d.slice(5))a--;return a>=0&&a<120?a:null}
function anneesTxt(d){if(!d)return'';const ms=new Date(today()+'T12:00:00Z')-new Date(d+'T12:00:00Z'),y=ms/864e5/365.25;if(y<0)return'';
 if(y<1){const m=Math.max(1,Math.round(y*12));return `${m} mois de coaching`}const v=Math.floor(y*10)/10;return `${n1(v)} ${v<2?'année':'années'} de coaching`}
const fmtV=(v,u)=>u==' h'&&v<10?n1(v):Math.round(v).toLocaleString(LOC);
function coachStats(){const all=E(),c=t=>all.filter(e=>t.includes(e.type)),A=c(['proposition']).filter(e=>e.statut=='acceptee'&&+e.eur>0),CA=caInfo(A);
 return[{t:'Coacher beaucoup',c:'#822239',cj:'#F0124F',s:[['Heures de coaching',H(c(COACH))+avN('h'),'h',' h'],['Conversations',c(['conversation']).length+avN('conv'),'conv',''],['Séances',c(['session']).length+avN('ses'),'ses',''],['Personnes coachées',new Set(c(COACH).filter(e=>e.pid!=null).map(e=>e.pid)).size+avN('pers'),'pers','']]},
  {t:'Pratiquer délibérément',c:'#2F8C93',cj:'#00C2CC',s:[['Pratique délibérée',H(c(DELIB))+avN('delib'),'delib',' h'],['Supervision',H(c(['supervision']))+avN('suph'),'suph',' h']]},
  {t:"Développer l'activité",c:'#508AA8',cj:'#1186FF',s:[['Invitations',c(['invitation']).length+avN('inv'),'inv',''],['Propositions',c(['proposition']).filter(e=>+e.eur>0).length+avN('prop'),'prop',''],['Clients et renouvellements',A.length+avN('cli'),'cli',''],[CA.l,CA.v,'ca',' €',CA],...fcRow()]}]}
/* 3.0.0 : Facultés commerciales (XP des rencontres réseau, invitations et propositions, transferts compris), courbe commune des XP */
function fcRow(){const f=fcMet();if(!f)return[];const v=Math.max(0,xpTotals()[f.id]||0),x=xpLvl(v);
 return[[f.l,v,'fcxp',' XP',{x:{...x,cont:x.L+x.pct/100},nx:x.L>=100?'niveau maximum':`niveau suivant à ${fmtN(x.next)} XP`}]]}
/* niveau global = moyenne des niveaux des statistiques déjà saisies (une statistique entre dans la moyenne à sa première saisie) */
function coachLevel(){const L=coachStats().flatMap(g=>g.s).filter(r=>+r[1]>0).map(r=>rowLvl(r).cont),m=L.length?L.reduce((a,b)=>a+b,0)/L.length:0,n=Math.min(100,Math.floor(m+1e-9));return{L:n,pct:n>=100?100:Math.round((m-n)*100),moy:m}}

/* ---------- 3.5.0 : badge « volumes renseignés dans les saisies » ----------
   Écusson doré : plein quand toutes les heures (coaching, pratique délibérée, supervision) viennent de saisies (manuelles ou import CSV),
   sinon rempli d'or de bas en haut selon la part renseignée. Aucun texte à côté : l'information est dans l'infobulle. Pas de badge sans heure. */
let BDGN=0;/* i18n-ok : tracé SVG */
/* i18n-ok : phrases à nombres de badgeTip dans I18N_EN */
function badgeSVG(J,sz){if(!J||J.pct==null)return'';const id='bdg'+(++BDGN),p=J.full?100:Math.max(0,Math.min(99,J.pct)),sh='M16 2l11 4v9c0 7-5 12-11 15C10 27 5 22 5 15V6z',y=30-28*p/100;/* i18n-ok : tracé SVG */
 return `<svg class="bdg" width="${sz}" height="${sz}" viewBox="0 0 32 32" aria-hidden="true"><defs><linearGradient id="${id}g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#F7E7B0"/><stop offset=".45" stop-color="#D9A93F"/><stop offset="1" stop-color="#8E6418"/></linearGradient><clipPath id="${id}c"><rect x="0" y="${y.toFixed(1)}" width="32" height="32"/></clipPath></defs>
  <path d="${sh}" fill="${J.full?`url(#${id}g)`:'#EFE8D6'}" stroke="#7A5512" stroke-width="1.2"/>${J.full?'':`<path d="${sh}" fill="url(#${id}g)" clip-path="url(#${id}c)"/>`}${J.full?'<path d="M11 16l3.5 3.5L21.5 12" stroke="#4A3206" stroke-width="2.8" fill="none" stroke-linecap="round" stroke-linejoin="round"/>':''}</svg>`}
const badgeTip=J=>/* i18n-ok */J.full?`${fmtV(J.hs,' h')} h, toutes renseignées dans les saisies : aucun volume déclaré.`:`${J.pct} % de tes heures sont renseignées dans les saisies (${fmtV(J.hs,' h')} h saisies, ${fmtV(J.hd,' h')} h déclarées).`;
function badgeHTML(sz){const J=avJust();if(J.pct==null)return'';return `<span class="cfbadge${J.full?' full':''}" data-avgo title="${esc(badgeTip(J))}" role="img" aria-label="${esc(badgeTip(J))}">${badgeSVG(J,sz)}</span>`}

/* ---------- rendu de la fiche ---------- */
function coachHTML(){const C=CO(),jeu=C.theme=='jeu',me=coachLevel(),rk=rangOf(me.L),deb=C.debut||firstCoachDate(),age=ageOf(C.naissance);
 const nom=C.nom||'Ton nom',ini=(C.nom||'?').split(/\s+/).map(w=>w[0]).join('').slice(0,2).toUpperCase();
 const meta=[C.titre,age!=null?age+' ans':'',deb?`${anneesTxt(deb)} (depuis ${moisAn(deb)})`:''].filter(Boolean).map(esc).join(' · ');
 const PLUS='<button class="cfplus" data-coedit title="Modifier">+</button>';
 const chips=a=>(a||[]).filter(x=>x&&x.trim()).map(x=>`<span class="chip0">${esc(x)}</span>`).join(jeu?'':' · ');
 const photo=C.photo?`<img src="${C.photo}" alt="">`:`<span>${esc(ini)}</span>`;
 let ring='';if(jeu){const sz=146,sw=8,r=(sz-sw)/2,cc=2*Math.PI*r;ring=`<svg width="${sz}" height="${sz}" class="cfring"><defs><linearGradient id="cfrg" x1="0" x2="1"><stop offset="0" stop-color="#C9973F"/><stop offset="1" stop-color="#F1DCA4"/></linearGradient></defs><circle cx="${sz/2}" cy="${sz/2}" r="${r}" fill="none" stroke="rgba(255,255,255,.12)" stroke-width="${sw}"/><circle cx="${sz/2}" cy="${sz/2}" r="${r}" fill="none" stroke="url(#cfrg)" stroke-width="${sw}" stroke-dasharray="${cc*me.pct/100} ${cc}" stroke-linecap="round" transform="rotate(-90 ${sz/2} ${sz/2})"/></svg>`}
 const lvlTxt=`${jeu?'':badgeHTML(15)}<span class="cflvn">Niveau ${me.L>=100?100:me.L}</span>${me.L>=100?'':` · moyenne de tes statistiques · niveau suivant : ${me.L+1}`}`;
 const head=`<div class="cfhd">
  <div class="cfav">${ring}<div class="cfph" data-coedit title="Modifier mon profil">${photo}</div>${jeu?`<span class="cflb"><span class="o"><span class="i">${badgeHTML(19)}<span>Niveau ${me.L}</span></span></span></span>`:''}</div>
  <div class="cfid"><div class="cfnm ${C.nom?'':'ph'}">${esc(nom)}</div>${meta?`<div class="cfmeta">${meta}</div>`:''}${C.pitch?`<div class="cfpitch">« ${esc(C.pitch)} »</div>`:`<div class="cfpitch ph" data-coedit>Ton micro-pitch, en une phrase…</div>`}</div>
  <button class="cfedit" data-coedit title="Modifier mon profil" aria-label="Modifier mon profil"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/></svg></button>
  <div class="cfrk">${miniHTML()}<div class="m-jeu"><small>Rang</small><b>${esc(rk)}</b><div class="cflvl">${lvlTxt}</div><div class="cfbar"><i style="width:${me.pct}%"></i></div></div></div>
  <div class="cfcv"><span><span class="k">${jeu?'Diplômes':'Formation'}</span>${chips(C.formation)||'<em>à compléter</em>'}${PLUS}</span><span><span class="k">Parcours</span>${chips(C.parcours)||'<em>à compléter</em>'}${PLUS}</span></div></div>`;
 return `<div class="cf ${jeu?'jeu':'pro'}">${head}${realisHTML(jeu)}${affinitesHTML(jeu)}</div>`}
/* 4.0.0 : les statistiques détaillées passent dans Piloter › Suivi d'activité (carte « Tes niveaux », module ④) */
function statsHTML(jeu){const G=coachStats();
 return `<div class="cf ${jeu?'jeu':'pro'} cfstats"><div class="cfpanel cfstp"><div class="cfsh">Statistiques <span>depuis le début · chaque niveau correspond au rythme d'un coach régulier · ton niveau global est la moyenne des statistiques déjà saisies</span></div><div class="cfst">${G.map(gr=>{const col=jeu?gr.cj:gr.c,GS=gr.s.filter(r=>+r[1]>0),lv=GS.length?Math.round(GS.reduce((a,r)=>a+rowLvl(r).L,0)/GS.length):0;
  return `<div class="cfsg" style="--c:${col}"><h4>${jeu?'<i class="dot"></i>':''}${gr.t}${jeu?`<em>moy. Niv. ${lv}</em>`:''}</h4>${gr.s.map(r=>{const[l,v,f,u,M]=r,x=rowLvl(r);
   return `<div class="cfr"><span class="l">${l}</span><span class="vv"><span class="v">${fmtV(v,u)}${u}</span><span class="lv">Niv. ${x.L}</span></span><span class="bb"><i style="width:${Math.max(3,x.pct)}%"></i></span><span class="nx">${x.L>=100?'niveau maximum':!(+v>0)?'pas encore de saisie : hors moyenne':M?.nx||`niveau suivant à ${fmtV(Math.ceil(x.next-1e-9),u)}${u}`}</span></div>`}).join('')}</div>`}).join('')}</div></div></div>`}
/* 4.0.0 : micro-résumé (ce qu'on montre de son activité), au-dessus du niveau */
function miniHTML(){const G=coachStats(),r=(g,i)=>G[g].s[i];const it=(x,t)=>`<span><b data-noi18n>${fmtV(x[1],x[3])}${x[3]}</b> <i>${t}</i></span>`;
 return `<div class="cfmini">${it(r(0,0),'de coaching')}${MOD('competences')?it(r(1,0),'de pratique délibérée'):''}${it(r(0,1),+r(0,1)[1]>1?'conversations':'conversation')}</div>`}
function renderCoach(){const C=CO();
 $('coEmpty').classList.toggle('hide',!!C.nom);
 $('coFiche').innerHTML=coachHTML();const R=$('coFiche');
 R.querySelectorAll('[data-coedit]').forEach(b=>b.onclick=()=>openCoEdit());R.querySelectorAll('[data-covic]').forEach(b=>b.onclick=()=>openVic(null));R.querySelectorAll('[data-vicd]').forEach(b=>b.onclick=()=>openVicD(+b.dataset.vicd));
 R.querySelectorAll('[data-hfall]').forEach(b=>b.onclick=()=>{HFALL=!HFALL;renderCoach()});
 R.querySelectorAll('[data-avgo]').forEach(b=>b.onclick=e=>{e.stopPropagation();openAvSet()});
}
$('coEmptyBtn').onclick=()=>openCoEdit();
$('logoBox').onclick=()=>{goTab('coach');window.scrollTo({top:0,behavior:'smooth'})};$('logoBox').title='Ma fiche de coach';

/* ---------- modifier le profil ---------- */
let CRT=null;
function openCoEdit(sec){renderCoEdit();$('coM').classList.add('show');if(typeof sec=='string'){const el=$('coS_'+sec);if(el)setTimeout(()=>el.scrollIntoView({behavior:'smooth',block:'start'}),60)}}
function renderCoEdit(){const C=CO(),fc=firstCoachDate();
 const list=k=>(C[k]||[]).map((x,i)=>`<div class="colr"><input class="fin" data-li="${k}" data-i="${i}" value="${esc(x)}"><button class="ibtn del" data-lx="${k}" data-i="${i}" title="Retirer">✕</button></div>`).join('');
 $('coB').innerHTML=`<div class="cophr"><div class="coph">${C.photo?`<img src="${C.photo}" alt="">`:'<span>Photo</span>'}</div><div><button class="btn2" id="coPh">${C.photo?'Changer la photo':'Ajouter une photo'}</button>${C.photo?' <button class="btn2 warn" id="coPhDel">Retirer</button>':''}</div></div>
  <div class="field"><label>Nom</label><input class="fin" data-co="nom" value="${esc(C.nom||'')}" placeholder="Prénom Nom"></div>
  <div class="field"><label>Titre</label><input class="fin" data-co="titre" value="${esc(C.titre||'')}" placeholder="Ton titre de coach"></div>
  <div class="two2"><div class="field"><label>Date de naissance</label><input type="date" class="fin" data-co="naissance" value="${esc(C.naissance||'')}"></div>
   <div class="field"><label>Début du coaching</label><input type="date" class="fin" data-co="debut" value="${esc(C.debut||'')}"><div class="hint" style="margin:4px 0 0">${fc?`Vide = ta première séance enregistrée (${dShort(fc)})`:'Vide = ta première séance enregistrée'}</div></div></div>
  <div class="field"><label>Micro-pitch</label><textarea class="fin" data-co="pitch" rows="2" placeholder="En une phrase : qui tu accompagnes, et vers quoi">${esc(C.pitch||'')}</textarea></div>
  <div class="field"><label>Accord des libellés</label><select class="sel" data-co="genre" style="margin-left:0">${[['f','Féminin (Praticienne confirmée)'],['m','Masculin (Praticien confirmé)'],['i','Inclusif (Praticien·ne confirmé·e)']].map(([v,l])=>`<option value="${v}" ${(C.genre||'i')==v?'selected':''}>${l}</option>`).join('')}</select></div>
  <div class="lab2" style="margin:14px 0 6px">Formation, diplômes et certifications</div>${list('formation')}<button class="addl" data-la="formation" style="margin-top:4px">+ Ajouter une formation</button>
  <div class="lab2" style="margin:14px 0 6px">Parcours</div>${list('parcours')}<button class="addl" data-la="parcours" style="margin-top:4px">+ Ajouter une expérience</button>
  <div class="lab2" id="coS_vic" style="margin:20px 0 4px">Mes victoires</div><div class="hint" style="margin:0 0 8px">Les réussites que l'outil ne peut pas compter seul : une promotion obtenue par un client, un premier dirigeant accompagné, une recommandation… Elles s'ajoutent à tes hauts faits.</div>
  ${(C.victoires||[]).map((v,i)=>`<div class="vli"><span class="vth" style="${v.img?`background-image:url('${v.img}')`:''}">${v.img?'':'★'}</span><div><b>${esc(v.t||'Sans titre')}</b><span>${TIERS[v.tier||'or']}${v.d?' · '+dShort(v.d):''}${v.desc?' · '+esc(v.desc.slice(0,60))+(v.desc.length>60?'…':''):''}</span></div><button class="lnk0" data-ve="${i}">modifier</button></div>`).join('')}
  <button class="addl" id="coVicAdd" style="margin-top:4px">+ Ajouter une victoire</button>
  <div class="lab2" id="coS_hist" style="margin:20px 0 4px">Reprendre ton historique</div>
  <div class="hint" style="margin:0 0 8px">Tu coachais avant d'utiliser l'outil ? Importe tes saisies depuis un tableur, ou déclare tes volumes année par année : tout se fait dans Paramètres, carte « Ton expérience avant l'outil ».${avB()?` <span>Aujourd'hui :</span> ${avHoursTxt()}.`:''}</div>
  <button class="btn2" id="coAvGo">Reprendre mon expérience</button>`;
 const B=$('coB');
 B.querySelectorAll('[data-co]').forEach(i=>i[i.tagName=='SELECT'?'onchange':'oninput']=()=>{C[i.dataset.co]=i.value;if(i.dataset.co=='nom')C.nom=i.value;touch()});
 B.querySelectorAll('[data-li]').forEach(i=>i.oninput=()=>{C[i.dataset.li][+i.dataset.i]=i.value;touch()});
 B.querySelectorAll('[data-lx]').forEach(b=>b.onclick=()=>{C[b.dataset.lx].splice(+b.dataset.i,1);touch();renderCoEdit()});
 B.querySelectorAll('[data-la]').forEach(b=>b.onclick=()=>{const k=b.dataset.la;C[k]=C[k]||[];C[k].push('');renderCoEdit();const L=B.querySelectorAll(`[data-li="${k}"]`);L[L.length-1]?.focus()});
 B.querySelectorAll('[data-ve]').forEach(b=>b.onclick=()=>openVic(+b.dataset.ve));
 B.querySelectorAll('[data-vd]').forEach(i=>i.onchange=()=>{C.victoires[+i.dataset.vd].d=i.value;touch()});
 B.querySelectorAll('[data-vr]').forEach(i=>i.onchange=()=>{C.victoires[+i.dataset.vr].tier=i.value;touch()});
 B.querySelectorAll('[data-vx]').forEach(b=>b.onclick=()=>{C.victoires.splice(+b.dataset.vx,1);touch();renderCoEdit()});
 $('coVicAdd').onclick=()=>openVic(null);
 $('coAvGo').onclick=()=>{$('coX').click();openAvSet()};
 $('coPh').onclick=()=>$('coFile').click();const d=$('coPhDel');if(d)d.onclick=()=>{delete C.photo;touch();renderCoEdit()}}
$('coFile').onchange=e=>{const f=e.target.files[0];e.target.value='';if(!f)return;const fr=new FileReader();fr.onload=()=>{const im=new Image();im.onload=()=>{CRT='coach';CR.img=im;CR.z=1;CR.ox=0;CR.oy=0;$('crZoom').value=1;crDraw($('crCv'),300,true);$('cropM').classList.add('show')};im.onerror=()=>toast('Image non reconnue');im.src=fr.result};fr.readAsDataURL(f)};
$('coX').onclick=()=>{const C=CO();['formation','parcours'].forEach(k=>C[k]=(C[k]||[]).map(x=>x.trim()).filter(Boolean));C.victoires=(C.victoires||[]).filter(v=>(v.t||'').trim());['nom','titre','pitch'].forEach(k=>{if(C[k])C[k]=C[k].trim()});touch();$('coM').classList.remove('show');renderAll()};
$('coOk').onclick=()=>$('coX').click();

/* =========================================================
   1.7.0 : développement de l'activité (Métriques), hauts faits, affinités, reprise de l'historique
   ========================================================= */
const AV=()=>CO().avant||{};
const avN=k=>+AV()[k]||0;

/* ---------- 3.5.0 : ton expérience avant l'outil (Paramètres et parcours de démarrage) ----------
   Un seul formulaire, avFormHTML(ctx) : ctx 'wiz' (parcours : trois champs d'heures, les autres volumes repliés) ou 'set' (Paramètres).
   Les valeurs s'écrivent directement dans coach.avant ; avSync recalcule les totaux recopiés et la date « jusqu'au ». */
const AVF=[['h','Heures de coaching','Coaching (h)'],['delib','Heures de pratique délibérée, supervision comprise','Pratique délibérée (h)'],['suph','Heures de supervision','dont supervision (h)'],
 ['ses','Séances sous contrat','Séances'],['conv','Conversations (sessions offertes)','Conversations'],['pers','Personnes coachées','Personnes'],['sup','Supervisions (nombre)','Supervisions'],
 ['inv','Invitations','Invitations'],['prop','Propositions','Propositions'],['cli','Contrats signés (renouvellements compris)','Contrats'],['ca','CA signé (€)','CA (€)']];
let AVALL=false;
const avYearN=y=>E().filter(e=>e.date.startsWith(y)).length;
/* années proposées : de « depuis » à la première année qui a des saisies (les suivantes sont suivies dans le carnet), plus celles déjà déclarées */
function avYears(){const a=AV(),cy=+today().slice(0,4),Y=Object.keys(a.annees||{}).map(Number),d=+(a.depuis||0)||(Y.length?Math.min(...Y):0);if(!d)return[];
 const f=+(E().map(e=>e.date).sort()[0]||'').slice(0,4)||cy,end=Math.max(Math.min(cy,Math.max(f,d)),...Y),out=[];for(let y=Math.max(1970,Math.min(d,cy));y<=end;y++)out.push(String(y));return out}
/* heures renseignées dans les saisies et heures déclarées (badge) */
function avJust(){const all=E(),hs=H(all.filter(e=>COACH.includes(e.type)||DELIB.includes(e.type))),a=AV(),hd=avNum(a.h)+Math.max(avNum(a.delib),avNum(a.suph)),t=hs+hd;
 return{hs,hd,pct:t>0?Math.floor(hs/t*100+1e-9):null,full:hs>0&&hd===0}}
/* i18n-ok : les phrases à nombres (avertissement, règle des XP) sont dans I18N_EN sous leur forme {0} */
function avFormHTML(ctx){if(isObj(CO().avant))avSync(CO().avant,E());const a=AV(),wiz=ctx==='wiz',F=AVF.filter((f,i)=>i<3||AVALL),Y=avYears(),cy=today().slice(0,4),mode=a.mode==='tot'?'tot':'an';
 const yopt=sel=>{let o='';for(let y=+cy;y>=+cy-40;y--)o+=`<option value="${y}" ${String(y)===String(sel)?'selected':''}>${y}</option>`;return o};
 const inp=(v,at)=>`<input class="fin" type="number" min="0" step="any" ${at} value="${v?esc(v):''}">`;
 const none=!avB()&&!Object.keys(a.annees||{}).length&&!AVK.some(k=>avNum(a[k])),deb=wiz||none||a.debute?`<div class="avdeb"><label class="avch ${a.debute?'on':''}"><input type="radio" name="avdeb" value="0" ${a.debute?'checked':''}> Je débute</label><label class="avch ${a.debute?'':'on'}"><input type="radio" name="avdeb" value="1" ${a.debute?'':'checked'}> Depuis <select class="sel" data-avdep>${yopt(a.depuis||Y[0]||cy)}</select></label></div>`:'';
 if(a.debute)return deb+(wiz?'':'<div class="hint" style="margin:0">Tu débutes : rien à déclarer. Ton carnet commence avec ta première saisie.</div>');
 const seg=`<div class="seg avmode"><button type="button" data-avm="an" class="${mode==='an'?'on':''}">Par année</button><button type="button" data-avm="tot" class="${mode==='tot'?'on':''}">Un seul total</button></div>`;
 const head=`<tr><th>${mode==='an'?'Année':''}</th>${F.map(f=>`<th title="${esc(f[1])}">${f[2]}</th>`).join('')}<th>XP de pratique</th></tr>`;
 let body='';
 if(mode==='an'){if(!wiz&&!Y.length)body=`<tr><td colspan="${F.length+2}"><label class="avdep0">Tu coaches depuis <select class="sel" data-avdep><option value="">—</option>${yopt('')}</select></label></td></tr>`;
  body+=Y.map(y=>{const o=a.annees?.[y]||{},n=avYearN(y);return `<tr${n?' class="avhw"':''}><td><b>${y}</b></td>${F.map(f=>`<td>${inp(o[f[0]],`data-avy="${y}" data-avk="${f[0]}"`)}</td>`).join('')}<td class="avxp" data-avxp="${y}">${num(avBudget(o))}</td></tr>${n?`<tr class="avwr"><td colspan="${F.length+2}"><div class="avw">⚠ ${pl(n,'saisie')} déjà dans ton carnet : déclare seulement le reste</div><!-- i18n-ok --></td></tr>`:''}`}).join('');
  if(Y.length)body+=`<tr class="avtot"><td>Total</td>${F.map(f=>`<td data-avt="${f[0]}">${num(avNum(a[f[0]]))}</td>`).join('')}<td class="avxp" data-avxpt>${num(avBudget(a))} XP</td></tr>`}
 else body=`<tr><td><label class="avdt">Jusqu'au <input class="fin" type="date" data-avdate value="${esc(a.date||'')}"></label></td>${F.map(f=>`<td>${inp(a[f[0]],`data-avk="${f[0]}"`)}</td>`).join('')}<td class="avxp" data-avxpt>${num(avBudget(a))} XP</td></tr>`;
 return `${deb}${seg}<div class="tscroll"><table class="pt tight avtab"><thead>${head}</thead><tbody>${body}</tbody></table></div><!-- i18n-ok -->
  <button type="button" class="lnk0" data-avall>${AVALL?'Seulement les heures':'+ Tous les volumes (séances, conversations, personnes, invitations, propositions, contrats, CA)'}</button>
  <div class="hint" style="margin:6px 0 0">${mode==='tot'?'Un seul total : tes niveaux et tes XP sont justes, mais le Suivi d\'activité ne peut rien montrer année par année.':'Un ordre de grandeur suffit. Les années vides sont ignorées.<!-- i18n-ok -->'} Les XP suivent la règle des saisies : 10 min = 1 XP, × 2 pour le coaching, × 1 pour la pratique délibérée, × 3 pour la supervision.<!-- i18n-ok --></div>
  ${wiz?'':`<div class="hint" style="margin:6px 0 0">Ces volumes comptent dans tes niveaux, ton rang, tes hauts faits, les totaux des bandeaux et le Suivi d'activité (marqués « avant l'outil ») ; leurs XP t'attendent dans « XP à répartir ». Aucune saisie n'est créée.</div>
  ${(()=>{const J=avJust();return J.pct==null?'':`<div class="avjust">${badgeSVG(J,18)}<span>${J.full?'Toutes tes heures sont renseignées dans les saisies : aucun volume déclaré.':`${J.pct} % de tes heures sont renseignées dans les saisies (${fmtV(J.hs,' h')} h saisies, ${fmtV(J.hd,' h')} h déclarées). Pour atteindre 100 %, importe ton historique en CSV à la place des volumes déclarés.`}</span></div><!-- i18n-ok -->`})()}`}`}
/* rafraîchit les totaux et les XP sans refaire le tableau (le champ en cours garde le focus) */
function avRefresh(box){const a=AV();box.querySelectorAll('[data-avxp]').forEach(td=>td.textContent=num(avBudget(a.annees?.[td.dataset.avxp]||{})));
 box.querySelectorAll('[data-avt]').forEach(td=>td.textContent=num(avNum(a[td.dataset.avt])));box.querySelectorAll('[data-avxpt]').forEach(td=>td.textContent=num(avBudget(a))+' XP')}
function avBind(box,rerender){const C=CO();if(!isObj(C.avant))C.avant={};const a=C.avant,save=()=>{CELQUIET=Date.now();avSync(a,E());touch()};
 box.querySelectorAll('[data-avy]').forEach(i=>i.oninput=()=>{const y=i.dataset.avy,k=i.dataset.avk;a.annees=isObj(a.annees)?a.annees:{};const o=a.annees[y]=a.annees[y]||{};const v=avNum(i.value);if(v)o[k]=v;else delete o[k];a.mode='an';save();avRefresh(box)});
 box.querySelectorAll('[data-avk]:not([data-avy])').forEach(i=>i.oninput=()=>{const k=i.dataset.avk,v=avNum(i.value);if(v)a[k]=v;else delete a[k];a.mode='tot';save();avRefresh(box)});
 box.querySelectorAll('[data-avdate]').forEach(i=>i.onchange=()=>{if(i.value)a.date=i.value;else delete a.date;save()});
 box.querySelectorAll('[data-avdep]').forEach(s=>s.onchange=()=>{if(s.value)a.depuis=s.value;else delete a.depuis;delete a.debute;if(!C.debut&&s.value)C.debut=s.value+'-01-01';save();rerender()});
 box.querySelectorAll('[name=avdeb]').forEach(r=>r.onchange=()=>{if(r.value==='0')a.debute=true;else{delete a.debute;if(!a.depuis)a.depuis=String(+today().slice(0,4)-1)}save();rerender()});
 box.querySelectorAll('[data-avm]').forEach(b=>b.onclick=()=>{const m=b.dataset.avm;if(m===(a.mode==='tot'?'tot':'an'))return;
  if(m==='tot'){a.mode='tot';avSync(a,E());/* les totaux des années deviennent le total, les années restent gardées */}
  else{a.mode='an';if(!a.annees||!Object.keys(a.annees).length){const y=(a.date||today()).slice(0,4);a.annees={[y]:Object.fromEntries(AVK.filter(k=>avNum(a[k])).map(k=>[k,avNum(a[k])]))};a.depuis=a.depuis||y}}
  save();rerender()});
 box.querySelectorAll('[data-avall]').forEach(b=>b.onclick=()=>{AVALL=!AVALL;rerender()})}
function renderAvSet(){const b=$('setAvB');if(!b||!DB)return;b.innerHTML=`<div class="hint" style="margin:0 0 10px">Deux façons de reprendre ton historique : <b>importer tes saisies</b> depuis un tableur (Excel : « Enregistrer sous » CSV ; colonnes Date, Type, Durée, Personne, Commentaire, Montant, Statut ; elles deviennent de vraies saisies), ou <b>déclarer tes volumes</b> année par année.</div>
 <div style="display:flex;gap:8px;flex-wrap:wrap;margin:0 0 12px"><button class="btn2" id="avCsvM">Télécharger le modèle CSV</button><button class="btn2" id="avCsvI">Importer un fichier CSV</button>${avB()&&MOD('competences')?'<button class="btn2" id="avRep">Répartir les XP</button>':''}</div>${avFormHTML('set')}`;
 $('avCsvM').onclick=csvModel;$('avCsvI').onclick=()=>$('csvFile').click();if($('avRep'))$('avRep').onclick=openAvR;avBind(b,renderAvSet)}
function openAvSet(){goTab('settings');const c=$('setAv');if(c&&c.classList.contains('closed')){c.classList.remove('closed');foldSet('setAv',true)}renderAvSet();setTimeout(()=>c&&c.scrollIntoView({behavior:'smooth',block:'start'}),60)}

/* ---------- Métriques : développer ton activité ---------- */
let BVIEW='fun';
/* 3.0.0 : Facultés commerciales de l'année (XP de 0 à 5 par rencontre réseau, invitation ou proposition)
   3.2.6 : la tuile dit combien de saisies ont été évaluées ; la moyenne porte sur elles seules */
function aisCom(L){const f=fcMet();if(!f)return null;const V=L.filter(e=>isCom(e.type)&&e.xp&&e.xp[f.id]!=null);
 return{n:V.length,xp:V.reduce((s,e)=>s+(+e.xp[f.id]||0),0),N:L.filter(e=>isCom(e.type)).length,l:f.l}}
function bizYear(y){const L=E().filter(e=>e.date.startsWith(y)),P=f=>new Set(L.filter(e=>f(e)&&e.pid!=null).map(e=>e.pid)).size;
 const acc=L.filter(e=>e.type=='proposition'&&e.statut=='acceptee'&&+e.eur>0);
 return{inv:L.filter(e=>e.type=='invitation').length,conv:P(e=>e.type=='conversation'),prop:P(e=>e.type=='proposition'&&+e.eur>0),cli:P(e=>e.type=='proposition'&&e.statut=='acceptee'&&+e.eur>0),
  ca:acc.reduce((s,e)=>s+(+e.eur||0),0),nacc:acc.length,ac:aisCom(L),non:L.filter(e=>(e.type=='invitation'&&e.non)||(e.type=='proposition'&&e.statut=='refusee')).length}}
const rate=(a,b)=>b>0&&a<=b?Math.round(a/b*100):null;
function renderBiz(){const y=YSEL||today().slice(0,4),py=String(+y-1),B=bizYear(y),Pv=bizYear(py),box=$('bizBox');if(!box)return;
 $('bizView').innerHTML=`<button data-v="fun" class="${BVIEW=='fun'?'on':''}">Entonnoir</button><button data-v="mois" class="${BVIEW=='mois'?'on':''}">Par mois</button>`;
 $('bizView').querySelectorAll('button').forEach(b=>b.onclick=()=>{BVIEW=b.dataset.v;renderBiz()});
 const col=k=>TM[k]?.c||'#999',ST=[['inv','Invitations','invitation',col('invitation')],['conv','Personnes en conversation','conversation',col('conversation')],['prop','Personnes avec une proposition','proposition',col('proposition')],['cli','Clients signés','',CFG().couleurs.accent]];
 /* 3.2.6 : entonnoir à l'horizontale, étapes de gauche à droite (hauteur proportionnelle), taux entre deux étapes ; tuiles en ligne dessous */
 if(BVIEW=='fun'){const mx=Math.max(1,...ST.map(s=>B[s[0]]));
  const top=[],bot=[];ST.forEach((s,i)=>{const v=B[s[0]],h=v?Math.max(6,Math.round(v/mx*130)):3,r=i?rate(v,B[ST[i-1][0]]):null,pr=i?rate(Pv[s[0]],Pv[ST[i-1][0]]):null;
   if(i){top.push(`<div class="bzt"><b>→ ${r!=null?r+' %':'—'}</b>${pr!=null?`<span>(${pr} % en ${py})</span>`:''}</div>`);bot.push('<div></div>')}
   top.push(`<div class="bzc"><b>${v}</b><i style="height:${h}px;background:${s[3]}"></i></div>`);bot.push(`<div class="bzcl">${s[1]}</div>`)});
  const rows=top.join('')+bot.join('');
  const glob=rate(B.cli,B.inv)??rate(B.cli,B.conv),gl=rate(B.cli,B.inv)!=null?'des invitations':'des conversations';
  box.innerHTML=`<div class="bzg"><div class="bzh">${rows}</div><div class="bzk">
   <div><small>Transformation</small><b>${glob!=null?glob+' %':'—'}</b><span>${glob!=null?gl+' deviennent des clients':'pas encore de données'}</span></div>
   <div><small>CA signé ${y}</small><b>${eur(B.ca)}</b><span>${Pv.ca?`${eur(Pv.ca)} en ${py}`:'&nbsp;'}</span></div>
   <div><small>Panier moyen</small><b>${B.nacc?eur(B.ca/B.nacc):'—'}</b><span>${B.nacc?pl(B.nacc,'contrat')+' signé'+(B.nacc>1?'s':''):'&nbsp;'}</span></div>
   ${B.ac&&MOD('activite')?`<div><small>${esc(B.ac.l)}</small><b>${num(B.ac.xp)}<span style="font-size:15px;color:var(--grey)"> XP</span></b><span>${B.ac.N?(B.ac.n?`${B.ac.n} évaluée${B.ac.n>1?'s':''} sur ${pl(B.ac.N,'rencontre')}, invitations et propositions · ${n1(B.ac.xp/B.ac.n)} XP en moyenne par évaluation`:`aucune évaluée sur ${pl(B.ac.N,'rencontre')}, invitations et propositions`):'de 0 à 5 XP après chaque rencontre réseau, invitation ou proposition'}</span></div>`:''}
   <div class="bznon"><small>Non reçus ${y}</small><b>${B.non}</b><span>${B.non?'chaque non prouve que tu as proposé':'invitations déclinées et propositions refusées'}</span></div></div></div>
   ${(()=>{const o=avOfYear(y);if(!o)return'';const P=[['inv','invitation'],['prop','proposition'],['cli','contrat signé','contrats signés']].filter(([k])=>avNum(o[k])).map(([k,s,p])=>`${fmtN(avNum(o[k]))} ${avNum(o[k])>1?(p||s+'s'):s}`);if(avNum(o.ca))P.push(`${eur(avNum(o.ca))} de CA`);/* i18n-ok : « {0} contrat(s) signé(s) » dans I18N_EN */return P.length?`<div class="hint avbz" style="margin:8px 0 0"><span>Avant l'outil, déclaré pour ${y} :</span> ${P.map(t=>`<span>${t}</span>`).join(' · ')}</div>`:''})()}
   ${!B.inv&&avOfYear(y)&&!E().some(e=>e.date.startsWith(y))?'':!B.inv?'<div class="hint" style="margin:8px 0 0">Enregistre tes invitations (type Invitation) pour voir le premier taux de l\'entonnoir.</div>':'<div class="hint" style="margin:8px 0 0">Les taux comparent des personnes distinctes sur l\'année ; « — » quand l\'étape précédente n\'est pas renseignée.</div>'}`;return}
 /* par mois */
 const W=Math.max(420,Math.round(box.getBoundingClientRect().width||720)),Hh=250,l=30,b=26,top=14,step=(W-l-10)/12,cur=today();
 const S2=[['Invitations',col('invitation'),(m)=>m.filter(e=>e.type=='invitation').length],['Conversations',col('conversation'),m=>m.filter(e=>e.type=='conversation').length],['Propositions',col('proposition'),m=>m.filter(e=>e.type=='proposition'&&+e.eur>0).length],['Signatures',CFG().couleurs.accent,m=>m.filter(e=>e.type=='proposition'&&e.statut=='acceptee'&&+e.eur>0).length]];
 const D=MO.map((_,i)=>{const m=E().filter(e=>e.date.startsWith(y+'-'+pad(i+1)));return S2.map(s=>s[2](m))}),mx=Math.max(1,...D.flat()),max=Math.max(4,Math.ceil(mx/(mx>20?5:2))*(mx>20?5:2)),bw=Math.max(3,Math.min(13,step*.8/4-2));let g='';
 for(let k=0;k<=4;k++){const v=Math.round(max*k/4),yy=Hh-b-(v/max)*(Hh-b-top);g+=`<line x1="${l}" x2="${W-6}" y1="${yy}" y2="${yy}" stroke="#EEE"/><text x="${l-6}" y="${yy+4}" text-anchor="end">${v}</text>`}
 D.forEach((row,i)=>{const x0=l+i*step+(step-(bw+2)*4)/2,isCur=y==cur.slice(0,4)&&i==+cur.slice(5,7)-1;g+=`<text x="${l+i*step+step/2}" y="${Hh-8}" text-anchor="middle" style="${isCur?'fill:var(--jet);font-weight:800':''}">${MO[i]}</text>`;
  row.forEach((v,j)=>{const h=v/max*(Hh-b-top);if(v)g+=`<rect x="${x0+j*(bw+2)}" y="${Hh-b-h}" width="${bw}" height="${h}" rx="2" fill="${S2[j][1]}"><title>${MO[i]} · ${S2[j][0]} : ${v}</title></rect>`})});
 box.innerHTML=`<div class="legend">${S2.map(s=>`<span><i style="background:${s[1]}"></i>${s[0]}</span>`).join('')}</div><svg viewBox="0 0 ${W} ${Hh}" width="100%" height="${Hh}">${g}</svg>`}

/* ---------- hauts faits ---------- */
const TIERS={br:'Bronze',ar:'Argent',or:'Or',lg:'Légendaire'};
const kfmt=n=>n>=1000&&n%1000==0?(n/1000)+'k':String(n);
const HF=[
 {k:'ses',ic:t=>t==1?'1':kfmt(t),l:t=>t==1?'Première séance':`${fmtN(t)} séances`,th:[[1,'br'],[50,'ar'],[100,'ar'],[250,'or'],[500,'lg']]},
 {k:'h',ic:t=>kfmt(t)+'h',l:t=>`${fmtN(t)} h de coaching`,th:[[10,'br'],[50,'br'],[100,'ar'],[250,'ar'],[500,'or'],[1000,'or'],[2500,'lg'],[5000,'lg'],[10000,'lg']]},
 {k:'pers',ic:t=>t,l:t=>`${t} personnes coachées`,th:[[5,'br'],[10,'ar'],[25,'ar'],[50,'or'],[100,'lg']]},
 {k:'cli',ic:t=>t==1?'€':t,l:t=>t==1?'Premier contrat':`${t} clients payants`,th:[[1,'br'],[5,'ar'],[10,'ar'],[20,'or'],[50,'lg']]},
 {k:'ca',ic:t=>kfmt(t)+'€',l:t=>`${fmtN(t)} € de CA signé`,th:[[1000,'br'],[10000,'ar'],[50000,'or'],[100000,'lg']]},
 {k:'wk',ic:t=>t,l:t=>`${t} semaines d'affilée`,th:[[4,'br'],[8,'ar'],[12,'ar'],[26,'or'],[52,'lg']]},
 {k:'delib',ic:t=>kfmt(t)+'h',l:t=>`${fmtN(t)} h de pratique délibérée`,th:[[10,'br'],[50,'ar'],[100,'or'],[250,'lg']]},
 {k:'sup',ic:t=>t==1?'S':t,l:t=>t==1?'Première supervision':`${t} supervisions`,th:[[1,'br'],[10,'ar'],[25,'or']]},
 {k:'inv',ic:t=>t,l:t=>`${t} invitations`,th:[[10,'br'],[50,'ar'],[100,'or'],[250,'lg']]},
 {k:'non',ic:t=>t==1?'NON':t,l:t=>t==1?'Premier non':`${t} non reçus`,th:[[1,'br'],[10,'br'],[25,'ar'],[50,'or'],[100,'lg']]},
 /* 3.0.0 : XP de pratique */
 {k:'xp',ic:t=>kfmt(t),l:t=>`${fmtN(t)} XP de pratique`,th:[[100,'br'],[500,'ar'],[1000,'or'],[5000,'lg'],[10000,'lg']]},
 {k:'xpl',ic:t=>'N'+t,l:t=>`Niveau ${t} dans une compétence`,th:[[5,'ar'],[10,'or'],[20,'lg']]}];
const fmtN=n=>Math.round(n).toLocaleString(LOC);
function weekKey(d){const x=new Date(d+'T12:00:00Z');x.setUTCDate(x.getUTCDate()-((x.getUTCDay()+6)%7));return x.toISOString().slice(0,10)}
function hautsFaits(){const A=AV(),v={ses:avN('ses'),h:avN('h'),pers:0,cli:0,ca:avN('ca'),wk:0,delib:avN('delib'),sup:avN('sup'),inv:avN('inv'),non:0,xp:0,xpl:0},persA=avN('pers'),cliA=avN('cli');
 const XT={},XF=[...XFERS()].sort((a,b)=>(a.date||'').localeCompare(b.date||''));let xi=0;
 const xpMax=()=>{v.xpl=Math.max(v.xpl,...Object.values(XT).map(x=>xpLvl(x).L),0)},xfUntil=d=>{while(xi<XF.length&&(XF[xi].date||'')<=d){const t=XF[xi++];XT[t.de]=(XT[t.de]||0)-t.xp;XT[t.vers]=(XT[t.vers]||0)+t.xp}xpMax()};
 const P=new Set(),C=new Set(),Wk=new Set(),got=[],done={};const AD=A.date||'';
 const check=d=>HF.forEach(f=>f.th.forEach(([t,tier])=>{const key=f.k+t;if(!done[key]&&v[f.k]>=t){done[key]=1;got.push({k:key,ic:f.ic(t),t:f.l(t),d,tier,auto:1})}}));
 v.pers=persA;v.cli=cliA;
 /* 3.5.0 : XP d'avant l'outil (répartis ou non) */
 v.xp=avB();Object.entries(avXp()).forEach(([k,x])=>XT[k]=(XT[k]||0)+x);xpMax();check(AD||'avant');
 [...E()].sort(byDate).forEach(e=>{
  if(COACH.includes(e.type)){v.h+=(e.dur||0)/60;if(e.pid!=null){P.add(e.pid);v.pers=persA+P.size}
   const w=weekKey(e.date);if(!Wk.has(w)){Wk.add(w);let n=0,k=w;while(Wk.has(k)){n++;k=addDays(k,-7)}v.wk=Math.max(v.wk,n)}}
  if(e.type=='session')v.ses++;
  if(DELIB.includes(e.type))v.delib+=(e.dur||0)/60;
  if(e.type=='supervision')v.sup++;
  if(e.type=='invitation')v.inv++;
  if((e.type=='invitation'&&e.non)||(e.type=='proposition'&&e.statut=='refusee'))v.non++;
  if(e.type=='proposition'&&e.statut=='acceptee'&&+e.eur>0){v.ca+=+e.eur;if(e.pid!=null){C.add(e.pid);v.cli=cliA+C.size}}
  v.xp+=xpEarned(e);if(e.xp)Object.entries(e.xp).forEach(([k,x])=>XT[k]=(XT[k]||0)+(+x||0));xfUntil(e.date);
  check(e.date)});
 if(xi<XF.length){xfUntil('9999');check(XF.at(-1).date||today())}
 const acq=PD().lib.filter(a=>a.st=='acquise').sort((a,b)=>(a.maj||'').localeCompare(b.maj||''));
 if(acq.length)got.push({k:'acq1',ic:'★',t:'Première action acquise',d:(acq[0].maj||'').slice(0,10)||today(),tier:'ar',auto:1});
 if(acq.length>=5)got.push({k:'acq5',ic:'★',t:'5 actions acquises',d:(acq[4].maj||'').slice(0,10)||today(),tier:'or',auto:1});
 (CO().victoires||[]).forEach((x,i)=>{if(x.t&&x.t.trim())got.push({k:'v'+x.id,ic:'★',t:x.t.trim(),d:x.d||today(),tier:x.tier||'or',man:1,img:x.img,idx:i})});
 Object.entries((DB.prefs.q&&DB.prefs.q.ch)||{}).forEach(([c,d])=>{const C=CHAP.find(x=>x.k==c);if(C)got.push({k:'ch_'+c,ic:'✓',t:'Carnet de route : '+C.hf,d,tier:'br',auto:1})});
 got.sort((a,b)=>(b.d=='avant'?'0':b.d).localeCompare(a.d=='avant'?'0':a.d));
 const todo=[];HF.forEach(f=>{const nx=f.th.find(([t])=>!done[f.k+t]);if(!nx)return;const[t,tier]=nx,cur=v[f.k];todo.push({ic:f.ic(t),t:f.l(t),tier,p:cur/t,rest:t-cur,u:f.k=='h'||f.k=='delib'?' h':f.k=='ca'?' €':f.k=='xp'?' XP':'',k:f.k})});
 todo.sort((a,b)=>b.p-a.p);
 const lim=addDays(today(),-30);got.forEach(x=>x.nw=x.d!='avant'&&x.d>=lim);
 return{got,todo:todo.slice(0,3)}}
const restTxt=x=>x.k=='wk'?`encore ${x.rest} semaine${x.rest>1?'s':''}`:x.k=='xpl'?`encore ${x.rest} niveau${x.rest>1?'x':''}`:`encore ${fmtN(Math.ceil(x.rest))}${x.u}`;
const dTxt=d=>d=='avant'?'avant l\'outil':dShort(d);
let HFALL=false;
/* 4.0.0 : les hauts faits (motivation personnelle) sans les victoires, montrées à part ; affichés à la demande */
function hautsFaitsHTML(jeu){const H=hautsFaits(),got=H.got.filter(x=>!x.man),todo=H.todo;
 if(jeu){const show=got;
  return `<div class="hfg">${show.map(x=>`<div class="hfc t-${x.tier} ${x.man?'clk':''}" ${x.man?`data-vicd="${x.idx}"`:''}><span class="ic" ${x.img?`style="background:url('${x.img}') center/cover"`:''}>${x.img?'':esc(String(x.ic))}</span><div><b>${esc(x.t)}${x.nw?'<span class="hfnw">NOUVEAU</span>':''}</b><span>${x.d=='avant'?'Avant l\'outil':'Débloqué le '+dShort(x.d)}${x.man?' · victoire':''}</span></div><em>${TIERS[x.tier]}</em></div>`).join('')}
   ${todo.map(x=>`<div class="hfc t-lk"><span class="ic">${esc(String(x.ic))}</span><div><b>${esc(x.t)}</b><span>${restTxt(x)}</span><i class="hfp"><i style="width:${Math.round(x.p*100)}%"></i></i></div><em>À venir</em></div>`).join('')}</div>
   ${!got.length?'<div class="hint" style="margin-top:8px">Tes premiers hauts faits arrivent avec ta première séance enregistrée.</div>':''}`}
 /* thème professionnel : frise proportionnelle au temps */
 const dd=got.filter(x=>x.d!='avant'),av=got.filter(x=>x.d=='avant');let h='',y=0,prev=null;const t=d=>{const[a,b]=d.split('-');return +a*12+(+b-1)};
 const yl=(yr,yy)=>`<div class="yl" style="top:${yy}px"></div><div class="yr" style="top:${yy+2}px">${yr}</div>`;
 dd.forEach(x=>{const yr=x.d.slice(0,4);if(prev===null){h+=yl(yr,0);y=12}else{const gap=Math.max(24,(t(prev)-t(x.d))*4.5);if(prev.slice(0,4)!=yr){y+=22;h+=yl(yr,y);y+=Math.max(9,gap-22)}else y+=gap}
  h+=`<div class="it ${x.man?'clk':''}" ${x.man?`data-vicd="${x.idx}"`:''} style="top:${y}px"><span class="d">${dShort(x.d)}</span><span class="k"><i class="${x.man?'m':''} t-${x.tier}"></i></span><span class="t">${esc(x.t)}<small>${TIERS[x.tier].toLowerCase()}${x.man?' · victoire':''}</small></span></div>`;prev=x.d});
 av.forEach(x=>{y+=prev===null&&!h?12:24;if(!h.includes('avant l')){h+=yl('avant l\'outil',y-12)}h+=`<div class="it" style="top:${y}px"><span class="d">—</span><span class="k"><i class="t-${x.tier}"></i></span><span class="t">${esc(x.t)}<small>${TIERS[x.tier].toLowerCase()}</small></span></div>`;prev=prev||'0000-01'});
 return `${todo.length?`<div class="hfup">À venir : ${todo.map(x=>`${esc(x.t)} (${restTxt(x)})`).join(' · ')}</div>`:''}
  ${got.length?`<div class="tlw"><div class="tlp" style="height:${y+34}px"><div class="ax"></div>${h}</div></div>`:'<div class="hint">Tes premiers hauts faits arrivent avec ta première séance enregistrée.</div>'}`}
/* 4.0.0 : Réalisations = d'abord les victoires (ce qu'on montre avec fierté), puis les hauts faits à la demande */
function realisHTML(jeu){const C=CO(),V=(C.victoires||[]).map((v,i)=>({...v,i})).filter(v=>(v.t||'').trim()).sort((a,b)=>(b.d||'').localeCompare(a.d||'')),nHF=hautsFaits().got.filter(x=>!x.man).length;
 const card=v=>`<button class="vcard t-${v.tier||'or'}" data-vicd="${v.i}"><span class="vci" ${v.img?`style="background-image:url('${v.img}')"`:''}>${v.img?'':'★'}</span><span class="vct"><span class="vck">${TIERS[v.tier||'or']}${v.d?` · <i data-noi18n>${dShort(v.d)}</i>`:''}</span><b data-noi18n>${esc(v.t)}</b>${v.desc?`<span class="vcd" data-noi18n>${esc(v.desc)}</span>`:''}</span></button>`;
 return `<div class="cfpanel cfreal m-jeu"><div class="cfsh big">Réalisations <span>tes victoires : les réussites que tu montres avec fierté pour présenter ton activité</span></div>
  <div class="vcards">${V.map(card).join('')}<button class="vcard vadd" data-covic><span class="vci">+</span><span class="vct"><b>Ajouter une victoire</b><span class="vcd">Une promotion obtenue par un client, un premier dirigeant accompagné, une recommandation…</span></span></button></div>
  ${nHF?`<button class="lnk0 hfmore" data-hfall>${HFALL?'Masquer mes hauts faits':`Afficher aussi mes ${nHF} hauts faits`}</button>${HFALL?`<div class="hfwrap">${hautsFaitsHTML(jeu)}</div>`:''}`:''}</div>`}

/* ---------- affinités : public × problématique ---------- */
function affinites(){const hp={};E().filter(e=>COACH.includes(e.type)&&e.pid!=null).forEach(e=>{hp[e.pid]=(hp[e.pid]||0)+(e.dur||0)/60});
 /* 3.3.0 : un client à plusieurs problématiques compte toutes ses heures dans chacune (expérience réelle sur chaque sujet), une seule fois pour son public */
 const cells={},rows={},cols={};let nc=0,multi=0;
 Object.entries(hp).forEach(([pid,h])=>{const p=pById(pid);const pu=String(p?.public||'').trim(),PR=p?prbOf(p):[];if(!pu||!PR.length){nc+=h;return}
  if(PR.length>1)multi++;rows[pu]=(rows[pu]||0)+h;PR.forEach(pr=>{const k=pu+'\u0001'+pr;cells[k]=(cells[k]||0)+h;cols[pr]=(cols[pr]||0)+h})});
 const R=Object.keys(rows).sort((a,b)=>rows[b]-rows[a]).slice(0,5),C=Object.keys(cols).sort((a,b)=>cols[b]-cols[a]).slice(0,5);
 return{R,C,rows,cols,cell:(r,c)=>cells[r+'\u0001'+c]||0,nc,multi}}
function affinitesHTML(jeu){const A=affinites(),SP=50;
 const head=`<div class="cfsh big">Affinités <span>heures de coaching par public et par problématique · spécialité à partir de ${SP} h</span></div>`;
 if(!A.R.length)return `<div class="cfpanel">${head}<div class="hint" style="margin:0">Renseigne le <b>public</b> et la <b>problématique</b> dans la fiche de tes clients (onglet Personnes) : tes affinités et tes spécialités apparaîtront ici.${A.nc?` ${fmtV(A.nc,' h')} h de coaching ne sont pas encore classées.`:''}</div></div>`;
 const ft=[A.multi?(A.multi>1?`${A.multi} clients ont plusieurs problématiques : leurs heures comptent dans chacune.`:'1 client a plusieurs problématiques : ses heures comptent dans chacune.'):'',
  A.nc?`${fmtV(A.nc,' h')} h de coaching pas encore classées : renseigne le public et la problématique de ces clients.`:''].filter(Boolean);
 const foot=ft.length?`<div class="hint" style="margin:8px 0 0">${ft.join('<br>')}</div>`:'';
 const nsp=A.R.reduce((s,r)=>s+A.C.filter(c=>A.cell(r,c)>=SP).length,0);
 if(!jeu){const mx=Math.max(1,...A.R.flatMap(r=>A.C.map(c=>A.cell(r,c))));
  return `<div class="cfpanel">${head}<table class="hm"><tr><th></th>${A.C.map(c=>`<th>${esc(c)}</th>`).join('')}<th>Total</th></tr>
   ${A.R.map(r=>`<tr><th class="r">${esc(r)}</th>${A.C.map(c=>{const h=A.cell(r,c),a=h?.08+.62*h/mx:0;return `<td style="background:${h?`rgba(46,94,100,${a.toFixed(2)})`:'#F6F5F8'};color:${a>.42?'#fff':'#1F2A2C'}">${h?fmtV(h,' h')+' h'+(h>=SP?' ✓':''):'—'}</td>`}).join('')}<td class="tot">${fmtV(A.rows[r],' h')} h</td></tr>`).join('')}
   <tr><th class="r">Total</th>${A.C.map(c=>`<td class="tot">${fmtV(A.cols[c],' h')} h</td>`).join('')}<td></td></tr></table>
   <div class="hint" style="margin:8px 0 0">✓ = spécialité (${SP} h et plus) · ${nsp} spécialité${nsp>1?'s':''}</div>${foot}</div>`}
 const W=150+125*A.C.length,y0=58,rh=72,x0=150,cw=125;let g=`<defs><radialGradient id="afB" cx="35%" cy="30%" r="75%"><stop offset="0" stop-color="#fff" stop-opacity=".9"/><stop offset=".4" stop-color="#6FA6C2"/><stop offset="1" stop-color="#3B7391"/></radialGradient><radialGradient id="afO" cx="35%" cy="30%" r="75%"><stop offset="0" stop-color="#FFF6D8"/><stop offset=".45" stop-color="#E2B54E"/><stop offset="1" stop-color="#A57A28"/></radialGradient></defs>`;
 A.C.forEach((c,j)=>{const ct=A.cols[c];g+=`<text x="${x0+cw*j+cw/2}" y="22" text-anchor="middle" style="font-size:12px;font-weight:800;fill:#E8EFEF">${esc((c=TR(c)).length>18?c.slice(0,17)+'…':c)}</text><text x="${x0+cw*j+cw/2}" y="38" text-anchor="middle" style="font-size:11px;font-weight:800;fill:${ct>=SP?'#D9B66A':'#9DB5B8'}">${fmtV(ct,' h')} h</text>`});
 A.R.forEach((r,i)=>{const rt=A.rows[r],y=y0+rh*i+rh/2;g+=`<line x1="10" x2="${x0+cw*A.C.length}" y1="${y0+rh*i}" y2="${y0+rh*i}" stroke="rgba(255,255,255,.08)"/><text x="10" y="${y-2}" style="font-size:12.5px;font-weight:800;fill:#E8EFEF">${esc(r.length>18?r.slice(0,17)+'…':r)}</text><text x="10" y="${y+14}" style="font-size:11px;font-weight:800;fill:${rt>=SP?'#D9B66A':'#9DB5B8'}">${fmtV(rt,' h')} h</text>`;
  A.C.forEach((c,j)=>{const h=A.cell(r,c);if(!h)return;const rr=Math.max(5,Math.min(34,Math.sqrt(h)*2.9)),x=x0+cw*j+cw/2,big=rr>16;g+=`<circle cx="${x}" cy="${y}" r="${rr}" fill="url(#${h>=SP?'afO':'afB'})"/><text x="${x}" y="${big?y+4:y-rr-6}" text-anchor="middle" style="font-size:${big?12:10}px;font-weight:900;fill:${big?(h>=SP?'#4A3206':'#fff'):'#E8EFEF'}">${fmtV(h,' h')}</text>`})});
 return `<div class="cfpanel">${head}<div style="max-width:${Math.min(760,W)}px"><svg viewBox="0 0 ${W} ${y0+rh*A.R.length+6}" width="100%" style="font-family:Nunito,sans-serif">${g}</svg></div><div class="hint" style="margin:6px 0 0;color:#9DB5B8">or = spécialité (${SP} h et plus) · ${nsp} spécialité${nsp>1?'s':''}</div>${foot.replace('class="hint"','class="hint" style="color:#9DB5B8"')}</div>`}

/* ---------- reprise de l'historique : import CSV ---------- */
const norm=s=>String(s||'').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/[^a-z0-9]/g,'');
function parseCSV(t){t=t.replace(/^﻿/,'');const l1=t.split(/\r?\n/)[0]||'',sep=(l1.match(/;/g)||[]).length>=(l1.match(/,/g)||[]).length?';':(l1.includes('\t')?'\t':',');
 const rows=[];let row=[],cell='',q=false;for(let i=0;i<t.length;i++){const c=t[i];if(q){if(c=='"'){if(t[i+1]=='"'){cell+='"';i++}else q=false}else cell+=c}
  else if(c=='"')q=true;else if(c==sep){row.push(cell);cell=''}else if(c=='\n'||c=='\r'){if(c=='\r'&&t[i+1]=='\n')i++;row.push(cell);rows.push(row);row=[];cell=''}else cell+=c}
 if(cell||row.length){row.push(cell);rows.push(row)}return rows.filter(r=>r.some(x=>String(x).trim()))}
function parseDateFR(s){s=String(s||'').trim();let m;if(!s)return null;
 if(m=s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/))return `${m[1]}-${pad(+m[2])}-${pad(+m[3])}`;
 if(m=s.match(/^(\d{1,2})[\/.\-](\d{1,2})[\/.\-](\d{2,4})/)){const y=m[3].length==2?'20'+m[3]:m[3];return `${y}-${pad(+m[2])}-${pad(+m[1])}`}
 if(/^\d{5}(\.\d+)?$/.test(s)){const d=new Date(Date.UTC(1899,11,30)+Math.floor(+s)*864e5);return d.toISOString().slice(0,10)}
 return null}
const CSVH={date:['date','jour'],type:['type','typedactivite','activite','typedentretien'],dur:['duree','dur','temps','heures','duration','time'],pers:['personne','client','cliente','coache','nom','prenomnom','personnecoachee'],
 com:['commentaire','cequonavu','commentaires','theme'],notes:['notes','note','notessurlentretien'],eur:['montant','eur','prix','montanteur'],stat:['statut','status','etat']};
function csvModel(){download('modele-import-saisies.csv','﻿Date;Type;Durée;Personne;Commentaire;Notes;Montant;Statut\n','text/csv')}
async function importCsv(file){let rows;try{rows=parseCSV(await file.text())}catch(e){toast('Fichier CSV illisible');return}
 if(rows.length<2){toast('Le fichier ne contient aucune ligne de saisie');return}
 const hd=rows[0].map(norm),ix={};Object.entries(CSVH).forEach(([k,al])=>{const i=hd.findIndex(h=>al.includes(h));if(i>=0)ix[k]=i});
 if(ix.date==null||ix.type==null){toast('Colonnes « Date » et « Type » introuvables : pars du modèle');return}
 const tmap={};T.forEach(t=>{tmap[norm(t.l)]=t.k;tmap[norm(t.k)]=t.k});Object.assign(tmap,{seance:'session',sessions:'session',seances:'session',conv:'conversation',supervisions:'supervision',invitations:'invitation'});
 const out=[],bad=[],dup=new Set(E().map(e=>`${e.date}|${e.type}|${norm(pname(e.pid))}`));let ndup=0;const newP=new Set();
 rows.slice(1).forEach((r,n)=>{const d=parseDateFR(r[ix.date]),k=tmap[norm(r[ix.type])];if(!d||!k){bad.push(n+2);return}
  const pn=ix.pers!=null?String(r[ix.pers]||'').trim():'',key=`${d}|${k}|${norm(pn)}`;if(dup.has(key)){ndup++;return}dup.add(key);
  const dv=ix.dur!=null?parseDur(r[ix.dur]):null;out.push({d,k,pn,dur:dv!=null?dv:TM[k].d,com:ix.com!=null?String(r[ix.com]||'').trim():'',notes:ix.notes!=null?String(r[ix.notes]||'').trim():'',eur:ix.eur!=null?+String(r[ix.eur]||'').replace(/[^\d,.-]/g,'').replace(',','.')||0:0,st:ix.stat!=null?norm(r[ix.stat]):''});
  if(pn&&!DB.personnes.some(p=>byName(p.nom,pn)==0))newP.add(pn.toLowerCase())});
 if(!out.length){toast(`Aucune saisie à importer${ndup?` (${ndup} déjà présente${ndup>1?'s':''})`:''}${bad.length?` · ${bad.length} ligne${bad.length>1?'s':''} non reconnue${bad.length>1?'s':''}`:''}`);return}
 if(!confirm(`${out.length} saisie${out.length>1?'s':''} à importer, du ${dShort(out.map(x=>x.d).sort()[0])} au ${dShort(out.map(x=>x.d).sort().at(-1))}.${newP.size?`\n${newP.size} nouvelle${newP.size>1?'s':''} personne${newP.size>1?'s':''} sera créée${newP.size>1?'s':''}.`:''}${ndup?`\n${ndup} ligne${ndup>1?'s':''} déjà présente${ndup>1?'s':''} ignorée${ndup>1?'s':''}.`:''}${bad.length?`\nLignes non reconnues (date ou type) : ${bad.slice(0,12).join(', ')}${bad.length>12?'…':''}.`:''}\n\nImporter ?`))return;
 const now=new Date().toISOString();out.forEach(x=>{let pid=null;if(x.pn){let p=DB.personnes.find(q=>byName(q.nom,x.pn)==0);if(!p){p={id:nextId(DB.personnes),nom:x.pn,maj:now};DB.personnes.push(p)}pid=p.id}
  const e={id:nextId(E()),maj:now,date:x.d,type:x.k,dur:x.dur,pid:TM[x.k].p?pid:null,com:x.com,...(x.notes?{notes:x.notes}:{}),cr:false,syn:false,imp:1};
  if(x.k=='proposition'){e.eur=x.eur;e.engagement_mois=3;e.statut=/accept|sign|gagn|oui/.test(x.st)?'acceptee':/refus|perdu|non/.test(x.st)?'refusee':'attente'}
  E().push(e)});
 touch();renderAll();toast(`${out.length} saisie${out.length>1?'s':''} importée${out.length>1?'s':''}`)}
$('csvFile').onchange=e=>{const f=e.target.files[0];e.target.value='';if(f)importCsv(f)};
$('impCsv').onclick=()=>$('csvFile').click();

/* ---------- 3.2.0 : modules à la carte (remplacent le mode simplifié de la 1.8.0) ----------
   prefs.modules = {coacher, competences, activite, jeu} ; aucun module = Essentiel (= ancien simplifié), tous = Tout (= ancien complet).
   Un module désactivé est seulement masqué : aucune donnée n'est touchée, et ce qu'il masque ne signale rien.
   prefs.simple reste écrit (true seulement en Essentiel) pour une application plus ancienne. Sans prefs.modules : comportement d'avant (simple). */
const MODS=['coacher','competences','activite','jeu','influence'];
const MODTAB={dash:'coacher',pd:'competences',pdxp:'competences',pdsup:'competences',reseau:'activite',inf:'influence'};
const MODL={coacher:['① Coacher beaucoup','Tableau de bord, indicateurs, objectif prioritaire, plan d\'action.'],
 competences:['② Affûter mes compétences','Pratique délibérée, XP de pratique, boussole, supervision.'],
 activite:['③ Créer mon activité','Réseau, proximité, Facultés commerciales, entonnoir, coûts et taux horaire, vue Liste.'],
 jeu:['④ Le jeu','Fiche de coach, rang, hauts faits, célébrations.'],
 influence:['⑤ Langage d\'influence','Citations, métaphores et histoires ; une citation à l\'ouverture du carnet ; entraînement à raconter.']};
const MOD=k=>{const p=DB&&DB.prefs;if(!p)return true;const m=p.modules;return m&&typeof m=='object'?!!m[k]:!p.simple};
const ESS=()=>!MODS.some(MOD);
const modsAll=v=>Object.fromEntries(MODS.map(k=>[k,!!v]));
const modLbl=()=>{const n=MODS.filter(MOD).length;return n==0?'Essentiel':n==MODS.length?'Tout':pl(n,'module')};
/* change les modules ; quest=true : un module activé au quotidien accomplit la mission « Activer un module » */
function setMods(o,quest){if(!DB)return;const was=Object.fromEntries(MODS.map(k=>[k,MOD(k)]));DB.prefs.modules=Object.fromEntries(MODS.map(k=>[k,!!o[k]]));
 DB.prefs.simple=!MODS.some(k=>o[k]);DB.prefs.modules_maj=new Date().toISOString();if(quest&&MODS.some(k=>o[k]&&!was[k]))qFlag('mod');touch();applyMode()}
function modListHTML(cls){return MODS.map(k=>`<label class="${cls}"><input type="checkbox" data-mod="${k}" ${MOD(k)?'checked':''}><span><b>${MODL[k][0]}</b><small>${MODL[k][1]}</small></span></label>`).join('')}
function modShortHTML(){const e=ESS(),t=MODS.every(MOD);return `<button type="button" class="btn2 ${e?'on':''}" data-mods="0">Essentiel</button><button type="button" class="btn2 ${t?'on':''}" data-mods="1">Tout</button>`}
function modBind(box,after){box.querySelectorAll('[data-mod]').forEach(i=>i.onchange=()=>{const o=Object.fromEntries(MODS.map(k=>[k,MOD(k)]));o[i.dataset.mod]=i.checked;setMods(o,true);renderAll();if(after)after();toast(i.checked?'Module affiché.':'Module masqué : rien n\'est perdu.')});
 box.querySelectorAll('[data-mods]').forEach(b=>b.onclick=()=>{const v=b.dataset.mods=='1';setMods(modsAll(v),true);renderAll();if(after)after();toast(v?'Tout : tous les modules sont affichés.':'Essentiel : le suivi de tes entretiens et de tes personnes. Rien n\'est perdu.')})}
function renderModMenu(){const m=$('modMenu');if(!m||m.classList.contains('hide'))return;
 m.innerHTML=`<div class="mmk">Sur quoi tu travailles</div>${modListHTML('mmi')}<div class="mmf">${modShortHTML()}</div><div class="mmh">Le suivi de tes entretiens et de tes personnes (cercles, rythme de contact, « À relancer ») et les niveaux des bandeaux sont toujours là. Un module désactivé est seulement masqué : rien n'est perdu.</div>
 <div class="mmk mmk2">Affichage</div><div class="mmrow"><span>Thème de la fiche et de la pratique</span><span class="seg" id="mmTh"><button type="button" data-th="pro">Professionnel</button><button type="button" data-th="jeu">Jeu vidéo</button></span></div>
 <div class="mmrow"><span>Langue</span><span class="langsw" data-noi18n><button type="button" data-lg="fr">FR</button><button type="button" data-lg="en">EN</button></span></div>`;modBind(m,renderModMenu);
 const th=CO().theme||'pro';m.querySelectorAll('[data-th]').forEach(b=>{b.classList.toggle('on',b.dataset.th==th);b.onclick=()=>{CO().theme=b.dataset.th;touch();renderAll();renderModMenu()}});
 m.querySelectorAll('[data-lg]').forEach(b=>{b.classList.toggle('on',b.dataset.lg===LANG);b.onclick=()=>{m.classList.add('hide');$('modBtn').classList.remove('on');setLang(b.dataset.lg)}})}
function renderModSet(){const b=$('setModsL');if(!b)return;if($('setModsN'))$('setModsN').textContent=modLbl();b.innerHTML=`<div class="modset">${modListHTML('msi')}</div><div class="mmf">${modShortHTML()}</div>`;modBind(b,renderModSet)}
function applyMode(){const b=document.body;MODS.forEach(k=>b.classList.toggle('no-'+k,!MOD(k)));b.classList.toggle('ess',ESS());
 if($('modLbl'))$('modLbl').textContent=modLbl();
 /* 3.2.1 : Paramètres équilibré quelle que soit la combinaison : une carte restée seule dans sa grille prend toute la largeur */
 document.querySelectorAll('#settings .pgrid').forEach(g=>g.classList.toggle('solo',[...g.children].filter(c=>getComputedStyle(c).display!='none').length==1));
 /* onglet masqué : retour au Suivi d'activité (pas pendant le parcours de démarrage, qui choisit lui-même l'onglet d'arrivée) */
 if(MODTAB[TAB]&&!MOD(MODTAB[TAB])&&$('wiz').classList.contains('hide'))goTab('today')}
$('modBtn').onclick=e=>{e.stopPropagation();if(!DB)return;const m=$('modMenu');m.classList.toggle('hide');$('modBtn').classList.toggle('on',!m.classList.contains('hide'));renderModMenu();
 /* menu calé à droite du bouton, ou à gauche s'il sortirait de l'écran (en-tête replié sur écran étroit) */
 m.style.left=m.style.right='';if(!m.classList.contains('hide')&&m.getBoundingClientRect().left<8){m.style.left='0';m.style.right='auto'}};
document.addEventListener('click',e=>{const m=$('modMenu');if(m&&!m.classList.contains('hide')&&e.target.isConnected&&!e.target.closest('#modMenu,#modBtn')){m.classList.add('hide');$('modBtn').classList.remove('on')}});
const TORD=['reseau','invitation','conversation','proposition','session','debrief','supervision'];
const TDESC={reseau:"J'ai rencontré une personne de mon réseau (café, événement, appel)",invitation:"J'ai proposé à une personne de découvrir le coaching",conversation:"J'ai fait découvrir mon coaching lors d'une session offerte",proposition:"J'ai proposé un contrat de coaching",
 session:"J'ai coaché lors d'une session sous contrat signé",debrief:"J'ai pris le temps de revenir sur mon entretien (contenu, posture, pratique)",supervision:"Je me suis fait superviser dans ma pratique"};
function renderTypeChips(){const main=TORD.filter(k=>TM[k]),rest=STACK.filter(k=>TM[k]&&!main.includes(k)&&(k!='entrainement'||MOD('influence')||S.type===k)),box=$('mTypes');
 const btn=k=>`<button class="chip type ${k===S.type?'on':''}" data-ty="${k}" style="--c:${TM[k].c};--t:${tc(TM[k].c)}">${esc(TM[k].l)}</button>`;
 if(ESS()){box.className='tylist';box.innerHTML=main.map(k=>`<div class="tyrow">${btn(k)}<span>${TDESC[k]}</span></div>`).join('')+(rest.length?`<div class="tyrest">${rest.map(btn).join('')}</div>`:'')}
 else{box.className='chips tyseq';box.innerHTML=main.map(btn).join('<span class="tysep">›</span>')+(rest.length?'<span class="tybar"></span>'+rest.map(btn).join(''):'')}
 if(!TM[S.type])box.insertAdjacentHTML('beforeend',`<span class="chip on">${esc(S.type)}</span>`);
 box.querySelectorAll('[data-ty]').forEach(b=>b.onclick=()=>sfType(b.dataset.ty))}

