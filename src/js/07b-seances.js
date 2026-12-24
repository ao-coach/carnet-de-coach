/* =========================================================
   SUIVI DES SÉANCES (4.2.0) : accords, engagements, pistes, auto-modélisation,
   notes d'entretien (titres, séparateurs, repliables), « Préparer la séance »,
   notes de supervision libres et archives (voir aussi renderSupPrep / attachSup)
   Données : DB.suivi = [{id,k,t,pid,eid,le,st,clos?,cid?,sup?,sid?,maj}] ; k = eng | piste | amel | diff | rea | note ;
   st = ouvert | exploree | laissee | vu | archive (engagements : voir 07a-suivi-modele.js). Trame des accords : config.accords ;
   accords prévus pour la prochaine séance : p.accords ; accords de la séance : e.accords.
   ========================================================= */
const SUK=['eng','piste','amel','diff','rea','note'];
const SU=()=>DB.suivi||(DB.suivi=[]);
const suId=()=>'s'+Date.now().toString(36)+Math.random().toString(36).slice(2,7);
/* i18n-ok : trame proposée, donnée du carnet (créée dans la langue de l'interface) */
const accDef=()=>typeof LANG!=='undefined'&&LANG==='en'?"Session length and end time\nConfidentiality\nGoal of the session: what do you want to leave with?\nRoles: you choose the topic, I ask the questions\nAt the end: one concrete commitment"/* i18n-ok */
 :"Durée de la séance et heure de fin\nConfidentialité\nObjectif de la séance : qu'est-ce que tu veux en repartir ?\nRôles : tu choisis le sujet, je pose les questions\nEn fin de séance : un engagement concret";/* i18n-ok */
/* types de saisie avec suivi de séance : Séance par défaut, réglable par type (Paramètres › Suivi des séances) ; module ① */
const SUIVI=k=>{if(!MOD('coacher')||!TM[k]?.p)return false;const v=CFG().types[k]?.suivi;return v==null?k=='session'||k=='conversation':!!v};
const samePid=(a,b)=>a!=null&&b!=null&&String(a)===String(b);
const suOpen=(pid,k)=>SU().filter(x=>x.k==k&&samePid(x.pid,pid)&&suIsOpen(x)).sort((a,b)=>(a.le||'').localeCompare(b.le||'')||String(a.id).localeCompare(String(b.id)));
const suEntries=pid=>E().filter(e=>samePid(e.pid,pid)&&SUIVI(e.type)).sort(byDate);
/* les séances proprement dites : une conversation ne compte que si elle est cochée dans les Paramètres */
const seEntries=pid=>suEntries(pid).filter(e=>e.type!='conversation'||CFG().types.conversation?.suivi===true);
/* nombre de séances passées depuis que l'élément est ouvert */
const suRep=x=>E().filter(e=>samePid(e.pid,x.pid)&&SUIVI(e.type)&&e.date>(x.le||'')&&String(e.id)!==String(x.eid)).length;
const SUST={piste:[['exploree','Explorée'],['laissee','Laissée']],amel:[['vu','Vu']]};
/* suppression d'une personne : ses engagements et pistes partent (registre supprimes.s) ; tes propres notes (auto-modélisation) restent, sans personne */
function suPerDel(D,pid,now){if(!Array.isArray(D.suivi))return;const S=D.supprimes||(D.supprimes={});S.s=S.s||{};
 D.suivi=D.suivi.filter(x=>{if(x.pid==null||String(x.pid)!==String(pid))return true;
  if(x.k=='eng'||x.k=='piste'){S.s[String(x.id)]=S.s[String(x.id)]||now||new Date().toISOString();return false}
  x.pid=null;x.psup=true;if(now)x.maj=now;return true});
 suPerDel44(D,pid,now)}
function suClose(x,st,e){x.st=st;x.clos=e?e.date:today();if(e)x.cid=e.id;else delete x.cid;x.maj=new Date().toISOString()}

/* ---------- notes d'entretien : conventions de texte ----------
   ---  séparateur · # ## ### titres · ▸ Titre repliable (replié), ▾ Titre (déplié), contenu = bloc indenté ·
   ▸ # Titre : titre repliable, contenu = lignes jusqu'au titre suivant de même niveau ou de niveau supérieur, ou au séparateur ---
   - liste · **gras**. Le texte stocké est celui qu'on tape : rien n'est converti. */
const nIn=s=>esc(s).replace(/\*\*(.+?)\*\*/g,'<b>$1</b>');
const nInd=l=>l.match(/^[ \t]*/)[0].replace(/\t/g,'  ').length;
const nHd=t=>{const m=t.match(/^(#{1,3})\s+(.*)$/);return m?{n:m[1].length,t:m[2]}:null};
function nDe(x,n){let c=0,j=0;while(j<x.length&&c<n&&(x[j]==' '||x[j]=='\t')){c+=x[j]=='\t'?2:1;j++}return x.slice(j)}
function nRender(L){let h='',i=0,ul=false;const cl=()=>{if(ul){h+='</ul>';ul=false}};
 while(i<L.length){const l=L[i],t=l.trim();
  if(/^-{3,}$/.test(t)){cl();h+='<hr>';i++;continue}
  const g=t.match(/^([▸▾])\s*(.*)$/);
  if(g){cl();const hd=nHd(g[2]),me=nInd(l),B=[];i++;
   if(hd){while(i<L.length){const m2=L[i].trim().match(/^(?:[▸▾]\s*)?(#{1,3})\s/);if(((m2&&m2[1].length<=hd.n)||/^-{3,}$/.test(L[i].trim()))&&nInd(L[i])<=me)break;B.push(L[i]);i++}}
   else while(i<L.length&&(!L[i].trim()||nInd(L[i])>me)){B.push(L[i]);i++}
   while(B.length&&!B[B.length-1].trim())B.pop();
   const ws=B.filter(x=>x.trim()).map(nInd),mi=ws.length?Math.min(...ws):0;
   h+=`<details class="ntg"${g[1]=='▾'?' open':''}><summary${hd?` class="nh${hd.n}"`:''}>${nIn(hd?hd.t:g[2])||'&nbsp;'}</summary><div class="ntb">${nRender(B.map(x=>x.trim()?nDe(x,mi):''))}</div></details>`;continue}
  const hd=nHd(t);if(hd){cl();h+=`<div class="nh${hd.n}">${nIn(hd.t)}</div>`;i++;continue}
  if(/^[-•]\s/.test(t)){if(!ul){h+='<ul>';ul=true}h+=`<li>${nIn(t.slice(2))}</li>`;i++;continue}
  cl();h+=t?`<div class="nl">${nIn(t)}</div>`:'<div class="nbk"></div>';i++}
 cl();return h}
const notesHTML=txt=>`<div class="nrd">${nRender(String(txt||'').replace(/\r/g,'').split('\n'))}</div>`;
/* ---------- « Préparer la séance » ---------- */
/* retours de supervision dont la remarque ou la note vient d'une saisie avec cette personne */
function prepRetours(pid){const R=[];E().forEach(s=>(s.retours||[]).forEach(x=>{if(!(x.t||'').trim())return;
  let src=null,lab='';if(x.si!=null){const it=SU().find(y=>String(y.id)===String(x.si));if(!it||!samePid(it.pid,pid))return;src=E().find(y=>String(y.id)===String(it.eid));lab=SULAB[it.k]||''}
  else{src=E().find(y=>String(y.id)===String(x.eid));if(!src||!samePid(src.pid,pid))return;const m=mById(x.mid);lab=m?.l||''}
  R.push({d:s.date,t:x.t,lab,src})}));return R.sort((a,b)=>b.d.localeCompare(a.d))}
const SUSTL={nondem:'Non démarré',cours:'En cours',termine:'Terminé',abandonne:'Abandonné',exploree:'Explorée',laissee:'Laissée',vu:'Vu'};
const SULAB={eng:'Engagement',piste:'Piste',amel:'À améliorer',diff:'Difficile',rea:'Réussite, essai, apprentissage',note:'Note libre'};
/* bouton de la fiche personne : personne qui a déjà eu une séance suivie, ou client en cours */
function prsBtn(p){const b=$('pfPrep');if(!b)return;const on=!!p&&MOD('coacher')&&!p.archive&&(seEntries(p.id).length>0||stageOf(p)=='client');b.classList.toggle('hide',!on);if(on)b.onclick=()=>openPrep(p.id)}
/* 4.3.1 : fiche personne, onglet Situation : engagements et pistes encore ouverts (lecture seule, même pour une personne archivée) */
function renderFicheSu(p){const b=$('pfSuC');if(!b)return;const L=MOD('coacher')?[...suOpen(p.id,'eng'),...suOpen(p.id,'piste')]:[];b.classList.toggle('hide',!L.length);
 b.innerHTML=L.length?`<div class="pflab2">Engagements et pistes ouverts</div>`+L.map(x=>`<div class="pdq"><span><b class="sek">${SULAB[x.k]}</b> <span data-noi18n>${esc(x.t)}</span>${x.moi?' <span class="moi">Moi</span>':''}${x.le?`<small class="sele">le ${dShort(x.le)}</small>`:''}</span></div>`).join(''):''}
/* carte d'Aujourd'hui : clients en cours, puis personnes suivies avec un élément ouvert ; celui vu il y a le plus longtemps d'abord.
   4.3.1 : pas les anciens clients (accompagnement terminé, sans suite) ; leurs éléments ouverts se voient sur leur fiche */
function renderTdSea(){const c=$('tdSea');if(!c)return;const P=MOD('coacher')?DB.personnes.filter(p=>!p.archive&&(stageOf(p)=='client'||(!['termine','perdu'].includes(stageOf(p))&&seEntries(p.id).length&&suOpen(p.id,'eng').length+suOpen(p.id,'piste').length))):[];
 c.classList.toggle('hide',!P.length);if(!P.length){c.innerHTML='';return}
 const R=P.map(p=>{const L=seEntries(p.id);return{p,d:L.length?L[L.length-1].date:'',n:suOpen(p.id,'eng').length,q:suOpen(p.id,'piste').length}}).sort((a,b)=>a.d.localeCompare(b.d)||byName(a.p.nom,b.p.nom));
 c.innerHTML=`<h2>Préparer une séance</h2>`+R.slice(0,5).map(r=>`<button type="button" class="tdse" data-prp="${esc(r.p.id)}"><b data-noi18n>${esc(r.p.nom)}</b><span><span>${r.d?`dernière séance le ${dShort(r.d)}`:'pas encore de séance'}</span>${r.n?` · <span>${pl(r.n,'engagement')}</span>`:''}${r.q?` · <span>${pl(r.q,'piste')}</span>`:''}</span></button>`).join('')+(R.length>5?`<div class="hint" style="margin:6px 0 0">Les autres : depuis leur fiche, « Préparer la séance ».</div>`:'');
 c.querySelectorAll('[data-prp]').forEach(b=>b.onclick=()=>openPrep(b.dataset.prp))}
/* ---------- Paramètres › Suivi des séances : trame des accords, types de saisie suivis ---------- */
const seaSum=()=>{const n=T.filter(t=>SUIVI(t.k)).length;return `${n>1?n+' types suivis':n?'1 type suivi':'aucun type suivi'} · trame des accords`};/* i18n-ok : « {0} type(s) suivi(s) · trame des accords » dans I18N_EN */
function renderSetSea(){const b=$('setSeaB');if(!b)return;const C=CFG(),TP=T.filter(t=>t.p);
 b.innerHTML=`<div class="field"><label>Trame des accords</label><div><div class="hint" style="margin:0 0 6px">Ce que tu rappelles en début de séance. Elle est proposée dans « Accords par défaut », ligne par ligne ou en entier. Ce que tu gardes revient ensuite à chaque séance avec cette personne.</div>
  <textarea class="fin pdta" id="setAcc" rows="4">${esc(C.accords||'')}</textarea>${C.accords!==accDef()?'<button type="button" class="lnk0 addr" id="setAcc0" style="margin-left:0">Reprendre la trame proposée</button>':''}</div></div>
  <div class="field"><label>Types de saisie avec suivi de séance</label><div><div class="hint" style="margin:0 0 6px">Onglet Notes en trois temps (avant, pendant, après) et auto-modélisation dans l'onglet Débrief.</div>
  <div class="chips">${TP.map(t=>`<label class="cb" style="margin:0 14px 4px 0"><input type="checkbox" data-sst="${esc(t.k)}" ${SUIVI(t.k)?'checked':''}><span>${esc(t.l)}</span></label>`).join('')}</div></div></div>`;
 const ta=$('setAcc');fitTA(ta);ta.oninput=()=>{fitTA(ta);C.accords=ta.value;touch()};ta.onblur=()=>{renderSetSea();foldSums()};
 $('setAcc0')?.addEventListener('click',()=>{C.accords=accDef();touch();renderSetSea()});
 b.querySelectorAll('[data-sst]').forEach(c=>c.onchange=()=>{const k=c.dataset.sst;C.types[k]=C.types[k]||{};C.types[k].suivi=c.checked;touch();foldSums()})}

