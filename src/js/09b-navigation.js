/* ---------- 4.0.0 : navigation en trois espaces ----------
   Les vues internes gardent leur nom (dash, metrics, list, people, reseau, pd, coach, settings, about) : goTab(vue)
   marche partout (missions, visite, nouveautés). Chaque vue est rangée dans un espace ; Progresser découpe la vue pd
   en trois pages (pd, pdxp, pdsup). Aujourd'hui (today) ouvre le carnet. Mon profil (coach), Paramètres et À propos
   sont hors espaces : avatar, logo et menu ⚙. */
const NAVSP=[{k:'today',l:"Aujourd'hui",v:['today']},{k:'pil',l:'Piloter',v:['dash','metrics','list']},{k:'rel',l:'Relations',v:['people','relancer','reseau']},{k:'pro',l:'Progresser',v:['pd','pdxp','pdsup','inf']}];
const NAVV={today:['today',"Aujourd'hui"],dash:['dash','Tableau de bord'],metrics:['metrics',"Suivi d'activité"],list:['list','Mes saisies'],people:['people','Personnes'],relancer:['relancer','À relancer'],reseau:['reseau','Réseau'],
 pd:['pd','Compétences'],pdxp:['pd','XP de pratique'],pdsup:['pd','Supervision'],inf:['inf','Influence'],coach:['coach','Mon profil'],settings:['settings','Paramètres'],about:['about','À propos']};
const NAVDIV=[...new Set(Object.values(NAVV).map(x=>x[0]))];
const NAVLAST={};
const navOk=v=>!(MODTAB[v]&&!MOD(MODTAB[v]));
const navSpOf=v=>NAVSP.find(s=>s.v.includes(v));
const navViews=s=>s.v.filter(navOk);
function goTab(t){
 const sp=NAVSP.find(s=>s.k==t);if(sp){const V=navViews(sp);t=V.includes(NAVLAST[sp.k])?NAVLAST[sp.k]:(V[0]||'today')}
 if(!NAVV[t])t='today';
 TAB=t;document.body.dataset.tab=TAB;const s=navSpOf(t);if(s)NAVLAST[s.k]=t;
 if(TAB=='metrics')qFlag('metrics');if(TAB=='reseau'){qFlag('reseau');if(typeof netOpen=='function')netOpen()}
 NAVDIV.forEach(id=>$(id).classList.toggle('hide',id!=NAVV[TAB][0]));
 $('pd').dataset.sub=TAB;
 navMenus(false);if(TAB=='about')renderAbout();renderAll()}
function navUI(){if(!DB)return;const cur=navSpOf(TAB);
 $('spTabs').querySelectorAll('[data-sp]').forEach(b=>{const s=NAVSP.find(x=>x.k==b.dataset.sp);b.classList.toggle('hide',!navViews(s).length);b.classList.toggle('on',s===cur)});
 const date=`<span data-noi18n>${new Date().toLocaleDateString(LANG=='en'?'en-GB':'fr-FR',{weekday:'long',day:'numeric',month:'long'})}</span>`;
 const V=cur&&cur.k!='today'?navViews(cur):[TAB];
 $('subtabs').innerHTML=V.map(v=>`<button class="${v==TAB?'on':''}" data-goto="${v}">${NAVV[v][1]}</button>`).join('')+(TAB=='today'?`<span class="sbdate">${date}</span>`:'');
 const C=CO(),ini=(C.nom||'?').split(/\s+/).map(w=>w[0]).join('').slice(0,2).toUpperCase();
 $('avBtn').innerHTML=C.photo?`<img src="${C.photo}" alt="">`:`<span>${esc(ini)}</span>`;$('avBtn').classList.toggle('on',TAB=='coach');
 /* 4.1.0 : niveau et rang du coach à côté de l'avatar (module ④ Le jeu) */
 {const b=$('avLvl'),on=MOD('jeu');b.classList.toggle('hide',!on);if(on){let L=0,r='';try{L=coachLevel().L;r=rangOf(L)}catch(e){}b.innerHTML=`<b>Niv. ${L}</b><small>${esc(r)}</small>`}}
 document.querySelectorAll('#subtabs [data-goto]').forEach(b=>b.onclick=()=>{goTab(b.dataset.goto);scrollTo(0,0)})}
$('spTabs').querySelectorAll('[data-sp]').forEach(b=>b.onclick=()=>{goTab(b.dataset.sp);scrollTo(0,0)});
$('avBtn').onclick=$('avLvl').onclick=()=>{goTab('coach');scrollTo(0,0)};
document.querySelectorAll('[data-goto]').forEach(b=>b.onclick=()=>{goTab(b.dataset.goto);scrollTo(0,0)});
/* menu ⚙ : Paramètres, À propos, Nouveautés, site, dossier, exports (les liens du pied restent) */
function navMenus(gear){const g=$('gearMenu');g.classList.toggle('hide',!gear);$('gearBtn').classList.toggle('on',!!gear)}
$('gearBtn').onclick=e=>{e.stopPropagation();if(!DB)return;const open=$('gearMenu').classList.contains('hide');$('modMenu').classList.add('hide');$('modBtn').classList.remove('on');navMenus(open)};
$('gearMenu').querySelectorAll('[data-gm]').forEach(b=>b.onclick=()=>{const k=b.dataset.gm;navMenus(false);
 if(k=='settings'||k=='about'){goTab(k);scrollTo(0,0)}else if(k=='news')openNews(0,true);else $(k).click()});
$('homeBtn').addEventListener('click',()=>navMenus(false));
document.addEventListener('click',e=>{if(!$('gearMenu').classList.contains('hide')&&e.target.isConnected&&!e.target.closest('#gearMenu,#gearBtn'))navMenus(false)});

/* ---------- Aujourd'hui ---------- */
function durTxt(m){m=Math.round(+m||0);const h=Math.floor(m/60),r=m%60;return h?`${h} h${r?' '+String(r).padStart(2,'0'):''}`:`${r} min`}
function renderToday(){const t=today(),y=t.slice(0,4);renderTdSea();
 bigKPI('kpisT');renderRel($('relList'),$('relN'),4);
 $('tdRelAll').classList.toggle('hide',REL.length<=4);$('tdRelAll').textContent=`Toutes les relances (${REL.length}) ›`;
 const P=DB.priorites.find(p=>p.o),A=DB.actions.filter(a=>a.s=='encours').sort((a,b)=>(a.d||'9').localeCompare(b.d||'9')),nx=A[0],late=A.filter(a=>a.d&&a.d<t).length;
 $('tdPlan').innerHTML=`<h2>Objectif prioritaire</h2>${P?`<div class="tdo" data-noi18n><b>${esc(P.o)}</b>${P.d?`<span>${esc(P.d)}</span>`:''}</div>`:`<div class="hint" style="margin:0">Pas encore d'objectif prioritaire.</div>`}
  <h2 style="margin-top:16px">Prochaine action</h2>${nx?`<div class="tdnx ${nx.d&&nx.d<t?'late':''}">${nx.a?`<b data-noi18n>${esc(nx.a)}</b>`:'<b>Action sans titre</b>'}<span>${nx.d?`<i>${nx.d<t?'en retard · prévue le':'prévue le'}</i> <i data-noi18n>${dShort(nx.d)}</i>`:'<i>sans date</i>'}<i data-noi18n>${nx.pid!=null&&pById(nx.pid)?' · '+esc(pname(nx.pid)):''}${nx.p?' · '+esc(nx.p):''}</i></span></div>`:`<div class="hint" style="margin:0">Aucune action en cours.</div>`}
  <button class="lnk0 tdmore" data-goto="dash">Tout le plan d'action${late?` · ${late} en retard`:''} ›</button>`;
 const L=E().filter(e=>e.date).sort((a,b)=>b.date.localeCompare(a.date))[0];
 $('tdLast').innerHTML=`<h2>Mes saisies</h2>${L?`<div class="tdnx"><b><i>${esc(TM[L.type]?.l||L.type)}</i><i data-noi18n>${L.pid!=null&&pById(L.pid)?' · '+esc(pname(L.pid)):''}</i></b><span><i>dernière saisie</i> · <i data-noi18n>${dShort(L.date)} · ${durTxt(L.dur)}</i></span></div>`:`<div class="hint" style="margin:0">Pas encore de saisie : commence par « + Enregistrer un temps ».</div>`}<button class="lnk0 tdmore" data-goto="list">Voir mes saisies ›</button>`;
 const hY=E().filter(e=>COACH.includes(e.type)&&(e.date||'').startsWith(y)).reduce((a,e)=>a+(+e.dur||0),0)/60,F=PD().focus.map(id=>mById(id)).filter(Boolean);
 const D={pil:[MOD('coacher')&&late?pl(late,'action')+' en retard':fmtH(hY)+' h de coaching en '+y,MOD('coacher')?'Tableau de bord, suivi d\'activité, mes saisies':'Suivi d\'activité, mes saisies'],/* i18n-ok : clés entières « {0} actions en retard », « {0} h de coaching en {1} » */
  rel:[REL.length?REL.length+' à relancer':'Rien à relancer',MOD('activite')?'Personnes et pipeline, à relancer, réseau':'Personnes, à relancer'],
  pro:[F.length?`Focus : <i data-noi18n>${esc(F.map(m=>m.l).join(', '))}</i>`:'Choisis ton focus','Compétences et boussole, XP de pratique, supervision']};
 $('tdDoors').innerHTML=NAVSP.filter(s=>s.k!='today'&&navViews(s).length).map(s=>`<button class="door" data-goto="${s.k}">${$('spTabs').querySelector(`[data-sp=${s.k}] svg`).outerHTML}<b>${s.l}</b><span class="big">${s.k=='pro'?D.pro[0]:esc(D[s.k][0])}</span><small>${D[s.k][1]}</small><em>Entrer ›</em></button>`).join('');
 $('today').querySelectorAll('[data-goto]').forEach(b=>b.onclick=()=>{goTab(b.dataset.goto);scrollTo(0,0)})}
function fmtH(h){return (Math.round(h*10)/10).toLocaleString(LANG=='en'?'en-GB':'fr-FR')}
