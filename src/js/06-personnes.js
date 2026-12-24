/* =========================================================
   PERSONNES (CRM léger) : étape, fiche, photo, relances
   ========================================================= */
const ETAPES=[['invite','Invité·e'],['conversation','En conversation'],['proposition','Proposition envoyée'],['client','Client.e'],['termine','Accompagnement terminé'],['perdu','Sans suite'],['superviseur','Superviseur.e']];
const ETL={...Object.fromEntries(ETAPES),reseau:'Contact réseau'};
const ETC={invite:'#B5915A',reseau:'#9A9DA1',conversation:'#2F8C93',proposition:'var(--afb)',client:'var(--am)',termine:'var(--jet)',perdu:'#C9727B',superviseur:'#8B78A8'};
const pEntries=pid=>E().filter(e=>e.pid==pid).sort((a,b)=>a.date.localeCompare(b.date));
/* 3.3.0 : un débrief n'est pas un échange avec la personne : il ne compte ni comme dernier contact, ni pour la relance au rythme */
const lastContact=pid=>pEntries(pid).filter(e=>e.date<=today()&&e.type!='debrief').at(-1)||null;
/* étape proposée automatiquement à partir des saisies */
/* contrat en cours d'une personne : dernière proposition acceptée */
const addMonths=(d,m)=>{const x=new Date(d+'T12:00:00Z');x.setUTCMonth(x.getUTCMonth()+(+m||0));return x.toISOString().slice(0,10)};
function contractOf(pid,e0){const A=pEntries(pid).filter(e=>e.type=='proposition'&&e.statut=='acceptee');if(!A.length)return null;const e=e0||A.at(-1),debut=e.debut||e.date,
 fin=e.engagement_mois?addMonths(debut,e.engagement_mois):null,S=pEntries(pid).filter(x=>x.type=='session'&&x.date>=debut&&(!fin||x.date<=fin));
 return{e,debut,fin,prevues:+e.seances||null,faites:S.length,eur:+e.eur||0}}
/* alerte « bilan ou renouvellement » : une seule fois par contrat (identifié par la proposition acceptée) */
function endWinStart(K){let s=K.fin?addDays(K.fin,-21):null;
 if(K.prevues){const S=pEntries(K.e.pid).filter(x=>x.type=='session'&&x.date>=K.debut&&(!K.fin||x.date<=K.fin)),x=S[K.prevues-2],d=x?x.date:K.debut;if(!s||d<s)s=d}
 return !s||s<K.debut?K.debut:s}
function bilanDone(p,K){if(p.bilanFait!=null)return String(p.bilanFait)===String(K.e.id);
 /* carnets antérieurs à la 2.3.1 : bilan déjà planifié. 3.2.1 : chaque action de bilan ne vaut que pour un contrat ; les contrats précédents
    prennent d'abord la leur (la première à partir du début de leur fenêtre, au plus 45 jours après leur fin), pour qu'un renouvellement
    signé avant la date de l'ancien bilan ne masque pas l'alerte du nouveau contrat */
 const acts=DB.actions.filter(a=>String(a.pid)===String(p.id)&&/^\s*(Bilan \/ renouvellement|Review \/ renewal)/i.test(a.a||'')).sort((a,b)=>(a.d||'').localeCompare(b.d||'')),used=new Set();
 for(const e of pEntries(p.id).filter(x=>x.type=='proposition'&&x.statut=='acceptee')){const Ki=String(e.id)===String(K.e.id)?K:contractOf(p.id,e),s=endWinStart(Ki),last=Ki===K,hi=!last&&Ki.fin?addDays(Ki.fin,45):null;
  const a=acts.find(a=>!used.has(a)&&(a.d||'')>=s&&(!hi||(a.d||'')<=hi));if(last)return !!a;if(a)used.add(a)}
 return false}
function contractTxt(K){if(!K)return'';return `${K.prevues?`${K.faites}/${K.prevues} séances`:`${pl(K.faites,'séance')}`}${K.fin?` · fin ${K.fin<today()?'le ':'prévue le '}${dShort(K.fin)}`:''}`}
function contractBar(K){if(!K?.prevues)return'';const p=Math.min(100,K.faites/K.prevues*100);return `<div class="bar" style="margin-top:4px"><b style="width:${p}%;background:var(--am)"></b></div>`}
/* 2.4.0 : une personne n'entre dans le pipeline qu'avec une invitation, une conversation, une séance, une proposition ou une supervision ;
   sinon (rencontres réseau seulement, ou aucune saisie) c'est un contact réseau, hors pipeline */
const PIPE_T=()=>['invitation','proposition','supervision',...COACH];
function autoStage(pid){const L=pEntries(pid),PT=PIPE_T();if(!L.some(e=>PT.includes(e.type)))return'reseau';const P=L.filter(e=>e.type=='proposition'),last=L.at(-1).date;
 if(L.some(e=>e.type=='supervision')&&!P.some(e=>e.statut=='acceptee'))return'superviseur';
 if(P.some(e=>e.statut=='acceptee')){const K=contractOf(pid);
  if(K.fin){if(K.fin>=today()||L.some(e=>e.date>K.fin&&COACH.includes(e.type)))return'client';return'termine'}
  return last<addDays(today(),-120)?'termine':'client'}
 if(P.some(e=>e.statut=='attente'))return'proposition';
 if(P.length&&P.every(e=>e.statut=='refusee')&&!L.some(e=>e.date>P.at(-1).date))return'perdu';
 if(L.some(e=>COACH.includes(e.type)))return'conversation';
 return L.some(e=>e.type=='invitation')?'invite':'reseau'}
/* une étape choisie à la main reste valable tant qu'aucune nouvelle saisie n'arrive ensuite */
function stageOf(p){const a=autoStage(p.id);if(p.etape?.v){const at=p.etape.at.slice(0,10);if(!pEntries(p.id).some(e=>e.date>at))return p.etape.v}return a}
const stagePill=st=>`<span class="stp" style="background:${ETC[st]}">${ETL[st]}</span>`;
function avatar(p,sz){const ini=(p?.nom||'?').split(/\s+/).map(w=>w[0]).join('').slice(0,2).toUpperCase(),h=[...(p?.nom||'')].reduce((a,c)=>a+c.charCodeAt(0),0);
 const bg=PAL[h%PAL.length]||'#999';
 return p?.photo?`<img class="av" src="${p.photo}" style="width:${sz}px;height:${sz}px" alt="">`:`<span class="av" style="width:${sz}px;height:${sz}px;font-size:${Math.round(sz*.38)}px;background:${bg};color:${tc(bg)}">${esc(ini)}</span>`}
const openActs=pid=>DB.actions.filter(a=>a.pid==pid&&a.s=='encours').sort((a,b)=>(a.d||'9').localeCompare(b.d||'9'));
const pById=id=>DB.personnes.find(x=>String(x.id)===String(id));

/* ---------- 2.4.0 : réseau (cercles, proximité, rythme de contact) ---------- */
const RYTHMES=[[1,'Tous les mois'],[3,'Tous les 3 mois'],[6,'Tous les 6 mois'],[12,'Une fois par an'],[0,'Pas de relance']];
const RYL={1:'tous les mois',3:'tous les 3 mois',6:'tous les 6 mois',12:'une fois par an'};
const RYM={1:"plus d'un mois",3:'plus de 3 mois',6:'plus de 6 mois',12:"plus d'un an"};
const PROX=[['proche','Proche'],['regulier','Régulier'],['occasionnel','Occasionnel']];
const rythmeOf=p=>p.rythme==null?3:(+p.rythme||0);
const REP=()=>Math.max(1,+CFG().crm.reporter||14);
const dayDiff=(a,b)=>Math.round((new Date(b+'T12:00:00Z')-new Date(a+'T12:00:00Z'))/864e5);
const dLong=s=>{if(!s)return'';const[y,m,d]=s.split('-');return LANG==='en'?`${+d} ${MOL[m-1]} ${y}`:`${+d==1?'1er':+d} ${MOL[m-1]} ${y}`};
/* prochain contact conseillé : dernier contact + rythme */
function nextContact(p){const r=rythmeOf(p),l=lastContact(p.id);return{r,l,next:r&&l?addMonths(l.date,r):null}}
const CRCOL=['#2F8C93','#C8553D','#8B78A8','#508AA8','#C9973F','#6E8C6A','#B5677D','#5D7A99'];
const crCol=c=>CRCOL[[...fold(c)].reduce((a,x)=>a+x.charCodeAt(0),0)%CRCOL.length];
const crPill=(c,x)=>`<span class="crp" style="--c:${crCol(c)}">${esc(c)}${x?`<i data-crx="${esc(c)}" title="Retirer ce cercle">✕</i>`:''}</span>`;
function allCercles(){const m=new Map();DB.personnes.forEach(p=>(p.cercles||[]).forEach(c=>{const k=fold(c);if(!m.has(k))m.set(k,{c,n:0});m.get(k).n++}));return[...m.values()].sort((a,b)=>b.n-a.n||byName(a.c,b.c))}

/* ---------- à relancer (tableau de bord, onglet Personnes) ---------- */
function relItems(){const t=today(),soon=addDays(t,7),seuil=+CFG().crm.froid||30,items=[];
 DB.actions.filter(a=>a.s=='encours'&&a.pid!=null&&a.d&&a.d<=soon).forEach(a=>{const p=pById(a.pid);if(p)items.push({k:'act',p,a,late:a.d<t,ord:a.d})});
 const withProp=new Set();
 E().filter(e=>e.type=='proposition'&&e.statut=='attente'&&e.pid!=null&&!(e.snz&&e.snz>t)).forEach(e=>{const p=pById(e.pid);if(!p||p.archive||openActs(p.id).length)return;
  withProp.add(p.id);const days=Math.max(0,Math.round((new Date(t)-new Date(e.date))/864e5));items.push({k:'prop',p,e,days,late:days>=14,ord:'0'+e.date})});
 DB.personnes.filter(p=>!p.archive&&!withProp.has(p.id)&&!(p.snooze&&p.snooze>t)&&['conversation','proposition'].includes(stageOf(p))&&!openActs(p.id).length).forEach(p=>{
  const l=lastContact(p.id),days=l?Math.round((new Date(t)-new Date(l.date))/864e5):999;if(days>=seuil&&days<=365)items.push({k:'cold',p,days,ord:'0'+String(9999-days).padStart(4,'0')})});
 DB.personnes.filter(p=>!p.archive&&!(p.snoozeK&&p.snoozeK>t)&&!openActs(p.id).length).forEach(p=>{const K=contractOf(p.id);if(!K||bilanDone(p,K))return;
  const nearEnd=K.fin&&K.fin<=addDays(t,21)&&K.fin>=addDays(t,-45),lastSes=K.prevues&&K.faites>=K.prevues-1&&(!K.fin||K.fin>=t);
  if(nearEnd||lastSes)items.push({k:'end',p,K,late:!!K.fin&&K.fin<t,ord:'1'+(K.fin||t)})});
 /* 2.4.0 : rythme de contact dépassé (une personne n'apparaît qu'une fois dans la liste) */
 const has=new Set(items.map(x=>String(x.p.id)));
 DB.personnes.filter(p=>!p.archive&&!has.has(String(p.id))&&!openActs(p.id).length&&!(p.relance_report&&p.relance_report>t)&&stageOf(p)!='perdu').forEach(p=>{
  const N=nextContact(p);if(!N.next||N.next>t)return;items.push({k:'ryt',p,N,days:dayDiff(N.l.date,t),ord:'2'+N.next})});
 return items.sort((x,y)=>(y.late?1:0)-(x.late?1:0)||x.ord.localeCompare(y.ord))}
function relWhat(x){return x.k=='prop'?`Proposition de <b>${eur(x.e.eur)}</b>${x.e.engagement_mois?` · ${x.e.engagement_mois} mois`:''}${x.e.seances?` · ${x.e.seances} séances`:''} envoyée le ${dShort(x.e.date)} : où en est-elle ?`
  :x.k=='act'?esc(x.a.a||'Action'):x.k=='end'?`Accompagnement ${x.late?'terminé':'bientôt terminé'} (${contractTxt(x.K)}) : bilan ou renouvellement ?`
  :x.k=='ryt'?`Relance au rythme : ${RYM[x.N.r]} sans nouvelles.`:'Pas de nouvelles depuis un moment : une relance ?'}
function relWhen(x){return x.k=='prop'?`En attente depuis ${x.days} j`:x.k=='act'?(x.late?'En retard · ':'')+dShort(x.a.d):x.k=='end'?(x.K.fin?`Fin ${x.late?'le':'prévue le'} ${dShort(x.K.fin)}`:'Dernière séance prévue'):`Sans contact depuis ${x.days>900?'toujours':x.days+' j'}`}
let REL=[];
function renderRel(R=$('relList'),N=$('relN'),max){const I=relItems();REL=I;N.textContent=I.length||'';
 R.innerHTML=I.slice(0,max||I.length).map((x,i)=>`<div class="rel" data-k="${x.k}">${avatar(x.p,36)}<div><span class="who" data-pf="${x.p.id}">${esc(x.p.nom)}</span> ${stagePill(stageOf(x.p))}
  <div class="what">${relWhat(x)}</div>${x.k=='ryt'?`<div class="meta">${(x.p.cercles||[]).map(c=>crPill(c)).join('')}<span>· ${RYL[x.N.r]}</span></div>${x.p.sujet?`<div class="sj"><b>À reprendre :</b> ${esc(x.p.sujet)}</div>`:''}`:''}</div>
  <div style="text-align:right"><div class="when ${x.late||x.k=='cold'||x.k=='ryt'?'late':''}">${relWhen(x)}</div>
  <div class="btns" style="justify-content:flex-end;margin-top:4px">${x.k=='prop'?`<button class="btn2" data-pacc="${x.e.id}">Acceptée</button><button class="btn2" data-pref="${x.e.id}">Refusée</button>`:x.k=='end'?`<button class="btn2" data-bilan="${x.p.id}">Planifier le bilan</button>`:x.k=='ryt'?`<button class="btn2" data-prep="${x.p.id}">Préparer</button>`:''}<button class="btn2 tr" data-trt="${i}">Traiter</button></div></div></div>`).join('')
  ||'<div class="empty">Rien à relancer pour l\'instant.</div>';
 R.querySelectorAll('[data-pf]').forEach(b=>b.onclick=()=>openFiche(b.dataset.pf));
 const eById=id=>E().find(x=>String(x.id)===String(id));
 R.querySelectorAll('[data-pacc]').forEach(b=>b.onclick=()=>{const e=eById(b.dataset.pacc);e.statut='acceptee';e.maj=new Date().toISOString();touch();renderAll();toast('Proposition acceptée : contrat enregistré','Ouvrir la fiche',()=>openFiche(e.pid))});
 R.querySelectorAll('[data-pref]').forEach(b=>b.onclick=()=>{const e=eById(b.dataset.pref),old=e.statut;e.statut='refusee';e.maj=new Date().toISOString();touch();renderAll();toast('Proposition refusée','Annuler',()=>{e.statut=old;e.maj=new Date().toISOString();touch();renderAll()})});
 R.querySelectorAll('[data-bilan]').forEach(b=>b.onclick=()=>{const p=pById(b.dataset.bilan),K=contractOf(p.id),d=K?.fin&&K.fin>today()?(K.fin<addDays(today(),7)?K.fin:addDays(today(),7)):addDays(today(),2);
  const now=new Date().toISOString();if(K){p.bilanFait=K.e.id;p.maj=now}
  DB.actions.push({id:nextId(DB.actions),p:'Relance',a:`Bilan / renouvellement avec ${p.nom.split(' ')[0]}`,d,r:'',s:'encours',pid:p.id,maj:now});touch();renderAll();toast('Bilan planifié')});
 R.querySelectorAll('[data-prep]').forEach(b=>b.onclick=()=>openFiche(b.dataset.prep,'notes',true));
 R.querySelectorAll('[data-trt]').forEach(b=>b.onclick=()=>openTrt(REL[+b.dataset.trt]))}

/* ---------- 2.4.0 : fenêtre « Traiter » ---------- */
const TRT={x:null,ch:null,d:null};
const trDays=(n,l)=>{const d=addDays(today(),n);return{d,l,s:dShort(d)}};
function openTrt(x){if(!x)return;TRT.x=x;TRT.ch=null;TRT.d=null;$('trCom').value='';renderTrt();$('trM').classList.add('show')}
function closeTrt(){$('trM').classList.remove('show');TRT.x=null}
function renderTrt(){const x=TRT.x;if(!x)return;const p=x.p,t=today(),act=x.k=='act',rep=REP();
 $('trTitle').textContent=act?"Traiter l'action":'Traiter la relance';
 const sub=act?`<b>${esc(x.a.a||'Action')}</b><br>${esc(p.nom)} · prévue le ${dShort(x.a.d)}${x.a.d<t?` · <span class="late">en retard de ${dayDiff(x.a.d,t)} j</span>`:''}`
  :`<b>${esc(p.nom)}</b> ${stagePill(stageOf(p))}<br>${x.k=='ryt'?`Rythme : ${RYL[x.N.r]} · sans contact depuis ${x.days} j (${dShort(x.N.l.date)})`:x.k=='cold'?`Sans contact depuis ${x.days>900?'toujours':x.days+' j'}`:x.k=='prop'?`Proposition envoyée le ${dShort(x.e.date)} · en attente depuis ${x.days} j`:relWhen(x)}`;
 $('trSub').innerHTML=sub;
 const B=(k,l,s,cls='')=>`<button type="button" class="trb ${cls} ${TRT.ch==k?'on':''}" data-ch="${k}">${l}${s?`<small>${s}</small>`:''}</button>`;
 let done='';
 if(act)done=B('done','✓ Faite','','ok big')+B('cancel','Annulée','','ko big');
 else if(x.k=='ryt'||x.k=='cold')done=`<button type="button" class="trb ok big" data-fait="1">✓ Fait : enregistrer l'échange…</button><div class="trprev">Ouvre « Enregistrer un temps » prérempli : ${x.k=='ryt'?'Rencontre réseau':'Conversation'}, ${esc(p.nom)}, aujourd'hui.</div>`;
 $('trDone').innerHTML=done;$('trDoneS').classList.toggle('hide',!done);
 const D=[trDays(2,'+2 j'),trDays(7,'+1 sem.'),{d:addMonths(t,1),l:'+1 mois',s:dShort(addMonths(t,1))}];
 $('trRe').innerHTML=D.map(o=>B('d:'+o.d,o.l,o.s)).join('')+`<input class="fin" type="date" id="trDate" value="${TRT.ch=='date'?TRT.d:''}" min="${t}">`;
 $('trReH').textContent=act?"Nouvelle date de l'action.":x.k=='prop'?'Reporte le rappel de cette proposition à cette date.':x.k=='end'?'Reporte cette alerte à cette date.':`Crée l'action « Relancer ${p.nom.split(' ')[0]} » à cette date.`;
 const later=trDays(rep,'Plus tard');
 $('trLater').innerHTML=B('later','Plus tard',`+${rep} j · ${later.s}`)+`<span class="hint" style="margin:0">${act?'reporte la date de l\'action':x.k=='ryt'?`rappel suspendu jusqu'au ${later.s}, rythme inchangé`:'rappel suspendu'}</span>`;
 $('trComH').innerHTML=act?"Ajouté, daté, à « Résultat » de l'action.":'Remplace « Prochain sujet à évoquer » de la personne.'+(p.sujet?` Actuellement : <i>${esc(p.sujet)}</i>`:'');
 $('trDel').textContent=act?"Supprimer l'action":x.k=='ryt'?'Ne plus relancer':x.k=='cold'?'Classer sans suite':'';
 $('trDel').classList.toggle('hide',!['act','ryt','cold'].includes(x.k));$('trDel').className=act?'btn2 danger':'lnk';$('trDel').classList.toggle('hide',!['act','ryt','cold'].includes(x.k));
 $('trM').querySelectorAll('[data-ch]').forEach(b=>b.onclick=()=>{const c=b.dataset.ch;if(TRT.ch==c){TRT.ch=null;TRT.d=null}else if(c.startsWith('d:')){TRT.ch=c;TRT.d=c.slice(2)}else{TRT.ch=c;TRT.d=null}renderTrt()});
 $('trDate').onchange=e=>{if(e.target.value){TRT.ch='date';TRT.d=e.target.value}else if(TRT.ch=='date'){TRT.ch=null;TRT.d=null}renderTrt()};
 const f=$('trM').querySelector('[data-fait]');if(f)f.onclick=()=>{closeTrt();S.pid=p.id;openM(x.k=='ryt'?'reseau':'conversation')}}
function saveTrt(){const x=TRT.x;if(!x)return;const p=x.p,now=new Date().toISOString(),t=today(),com=$('trCom').value.trim(),ch=TRT.ch;
 if(!ch&&!com){toast('Choisis une issue, ou écris un commentaire');return}
 const d=ch=='later'?addDays(t,REP()):TRT.d;let msg='';
 if(x.k=='act'){const a=x.a;
  if(ch=='done'){a.s='realisee';msg='Action réalisée ✓'}else if(ch=='cancel'){a.s='annulee';msg='Action annulée'}else if(d){a.d=d;msg=`Action reportée au ${dShort(d)}`}
  if(com){const[y,m,j]=t.split('-');a.r=(a.r?a.r+' · ':'')+`${LANG==='en'?`${m}/${j}`:`${j}/${m}`} : ${com}`}a.maj=now}
 else{
  if(d){if(ch=='later'){if(x.k=='prop')x.e.snz=d;else if(x.k=='end')p.snoozeK=d;else if(x.k=='cold')p.snooze=d;else p.relance_report=d;msg=`Rappel reporté au ${dShort(d)}`}
   else if(x.k=='prop'){x.e.snz=d;msg=`Rappel reporté au ${dShort(d)}`}else if(x.k=='end'){p.snoozeK=d;msg=`Rappel reporté au ${dShort(d)}`}
   else{DB.actions.push({id:nextId(DB.actions),p:'Relance',a:`Relancer ${p.nom.split(' ')[0]}`,d,r:'',s:'encours',pid:p.id,maj:now});msg=`Relance planifiée le ${dShort(d)}`}
   if(x.k=='prop')x.e.maj=now}
  if(com)p.sujet=com;p.maj=now}
 touch();closeTrt();renderAll();toast(msg||'Prochain sujet enregistré')}
$('trClose').onclick=closeTrt;$('trCancel').onclick=closeTrt;$('trOk').onclick=saveTrt;$('trM').onclick=e=>{if(e.target==$('trM'))closeTrt()};
$('trDel').onclick=()=>{const x=TRT.x;if(!x)return;const p=x.p,now=new Date().toISOString();
 if(x.k=='act'){const a=x.a,L=DB.actions,idx=L.indexOf(a);if(idx<0)return;L.splice(idx,1);DB.supprimes.a[a.id]=now;const X=planDelLib(a);touch();closeTrt();renderAll();
  toast(X.msg,'Annuler',()=>{const M=DB.actions;if(M.some(y=>String(y.id)===String(a.id)))return;X.undo();M.splice(Math.min(idx,M.length),0,a);delete DB.supprimes.a[a.id];touch();renderAll()});return}
 if(x.k=='ryt'){const old=p.rythme;p.rythme=0;p.maj=now;qFlag('rythme');touch();closeTrt();renderAll();toast(`${p.nom} : plus de relance au rythme`,'Annuler',()=>{p.rythme=old;p.maj=new Date().toISOString();touch();renderAll()});return}
 if(x.k=='cold'){p.etape={v:'perdu',at:now};p.maj=now;touch();closeTrt();renderAll();toast(`${p.nom} classé « Sans suite »`)}};

/* ---------- onglet Personnes ---------- */
const PF={st:'',q:'',arch:false,view:'pipe'};
function renderPipe(base){const t=today(),q=PF.q.trim().toLowerCase();
 const L=base.filter(x=>x.st!='reseau'&&(!q||[x.p.nom,x.p.titre,x.p.provenance,x.p.notes,x.p.site,...(x.p.cercles||[])].join(' ').toLowerCase().includes(q)));
 $('ppPipe').innerHTML=ETAPES.map(([k,l])=>{const C=L.filter(x=>x.st==k),tot=k=='proposition'?C.reduce((s,x)=>s+pEntries(x.p.id).filter(e=>e.type=='proposition'&&e.statut=='attente').reduce((a,e)=>a+(+e.eur||0),0),0):k=='client'?C.reduce((s,x)=>s+(contractOf(x.p.id)?.eur||0),0):0;
  return `<div class="pcol" data-col="${k}"><div class="pch"><span class="dot" style="background:${ETC[k]}"></span>${l}<span class="n">${C.length}</span></div>${tot?`<div class="pct">${eur(tot)}</div>`:''}
   ${C.map(({p,last,next})=>{const K=contractOf(p.id),pend=pEntries(p.id).filter(e=>e.type=='proposition'&&e.statut=='attente').reduce((a,e)=>a+(+e.eur||0),0);
    return `<div class="pcard" draggable="true" data-pid="${p.id}"><div class="pch2">${avatar(p,46)}<div class="pn">${esc(p.nom)}</div></div>
     ${p.titre?`<div class="pt2">${esc(p.titre)}</div>`:''}
     ${k=='client'&&K?`<div class="pt2"><b>${contractTxt(K)}</b></div>${contractBar(K)}`:''}${k=='proposition'&&pend?`<div class="pt2"><b>${eur(pend)}</b> en attente</div>`:''}
     <div class="pt2 pl ${next&&next.d&&next.d<t?'late':''}"><span>${next?'→ '+esc(next.a||'Action')+(next.d?' · '+dShort(next.d):''):last?'Dernier contact '+dShort(last.date):''}</span>${p.site?`<a class="psite" href="${esc(webUrl(p.site))}" target="_blank" rel="noopener" title="${esc(webHost(p.site))}">${SVGI.web}</a>`:''}</div></div>`}).join('')||'<div class="pempty">—</div>'}</div>`}).join('');
 let dragP=null;
 $('ppPipe').querySelectorAll('.pcard').forEach(c=>{c.onclick=e=>{if(e.target.closest('a'))return;openFiche(c.dataset.pid)};c.ondragstart=e=>{dragP=c.dataset.pid;c.classList.add('drag');try{e.dataTransfer.setData('text/plain',dragP)}catch(_){}};c.ondragend=()=>c.classList.remove('drag')});
 $('ppPipe').querySelectorAll('.pcol').forEach(col=>{col.ondragover=e=>{e.preventDefault();col.classList.add('over')};col.ondragleave=e=>{if(!col.contains(e.relatedTarget))col.classList.remove('over')};
  col.ondrop=e=>{e.preventDefault();col.classList.remove('over');const p=pById(dragP);dragP=null;if(!p)return;const k=col.dataset.col;
   p.etape=k==autoStage(p.id)?null:{v:k,at:new Date().toISOString()};p.maj=new Date().toISOString();touch();renderPeople();toast(`${p.nom} : ${ETL[k]}`)}})}
function renderPeople(){if(!MOD('activite'))PF.view='pipe';const t=today();
 $('ppView').querySelectorAll('button').forEach(b=>{b.classList.toggle('on',b.dataset.v==PF.view);b.onclick=()=>{PF.view=b.dataset.v;renderPeople()}});
 $('ppList').classList.toggle('hide',PF.view!='list');$('ppPipe').classList.toggle('hide',PF.view!='pipe');$('ppAnn').classList.toggle('hide',PF.view!='ann');$('ppSt').classList.toggle('hide',PF.view!='list');
 const base=DB.personnes.filter(p=>PF.arch?p.archive:!p.archive).map(p=>({p,st:stageOf(p),last:lastContact(p.id),next:openActs(p.id)[0]}));
 $('ppSt').innerHTML=[['','Toutes']].concat(ETAPES,[['reseau','Contact réseau']]).map(([k,l])=>{const n=k?base.filter(x=>x.st==k).length:base.length;return `<button class="chip ${PF.st==k?'on':''}" data-st="${k}">${l} <small>${n}</small></button>`}).join('');
 $('ppSt').querySelectorAll('[data-st]').forEach(b=>b.onclick=()=>{PF.st=b.dataset.st;renderPeople()});
 const q=PF.q.trim().toLowerCase();
 const L=base.filter(x=>(!PF.st||x.st==PF.st)&&(!q||[x.p.nom,x.p.titre,x.p.provenance,x.p.notes,x.p.site,...(x.p.cercles||[])].join(' ').toLowerCase().includes(q)))
  .sort((a,b)=>(a.next?0:1)-(b.next?0:1)||(a.next?.d||'').localeCompare(b.next?.d||'')||(b.last?.date||'').localeCompare(a.last?.date||'')||byName(a.p.nom,b.p.nom));
 $('ppList').innerHTML=L.map(({p,st,last,next})=>`<div class="ppc" data-pf="${p.id}"><div class="top">${avatar(p,38)}<div class="tx"><div class="nm">${esc(p.nom)}</div><div class="r2">${stagePill(st)}${isPro(p)&&MOD('activite')?'<span class="probadge">Pro</span>':''}${p.provenance?`<span class="ti">via ${esc(p.provenance)}</span>`:''}</div>
  ${p.titre||p.site?`<div class="ti">${p.titre?esc(p.titre):''}${p.titre&&p.site?' · ':''}${siteLink(p)}</div>`:''}</div></div>
  <div class="ln">Dernier contact : <b>${last?dShort(last.date)+' · '+esc(TM[last.type]?.l||''):'—'}</b></div>
  ${st=='client'&&contractOf(p.id)?`<div class="ln">Contrat : <b>${contractTxt(contractOf(p.id))}</b>${contractBar(contractOf(p.id))}</div>`:''}
  <div class="ln ${next&&next.d&&next.d<t?'late':''}">Prochaine action : <b>${next?esc(next.a||'Action')+(next.d?' · '+dShort(next.d):''):'—'}</b></div></div>`).join('')||'<div class="empty">Personne pour ces critères.</div>';
 $('ppList').querySelectorAll('[data-pf]').forEach(c=>c.onclick=e=>{if(e.target.closest('a'))return;openFiche(c.dataset.pf)});
 if(PF.view=='pipe')renderPipe(base);if(PF.view=='ann')renderAnn();
 /* 2.4.0 : contacts réseau et personnes sans saisie, hors pipeline */
 const out=base.filter(x=>x.st=='reseau'),nw=out.filter(x=>pEntries(x.p.id).length).length,ns=out.length-nw,o=$('ppOut');
 o.classList.toggle('hide',PF.view!='pipe'||!out.length);
 if(out.length){const qm=q?out.filter(x=>[x.p.nom,x.p.titre,x.p.provenance,x.p.notes,x.p.site,...(x.p.cercles||[])].join(' ').toLowerCase().includes(q)):[];
  o.innerHTML=`<span>Hors pipeline :${nw?` <b>${pl(nw,'contact réseau').replace('contact réseaus','contacts réseau')}</b>`:''}${nw&&ns?' et':''}${ns?` <b>${ns>1?ns+' personnes sans saisie':'1 personne sans saisie'}</b>`:''}, trouvables par la recherche ci-dessus.</span>${!MOD('activite')?'':'<button class="lnk" id="ppOutL">Les afficher en liste</button>'}`
   +(qm.length?`<div style="flex-basis:100%;display:flex;flex-wrap:wrap;gap:6px">${qm.map(x=>`<button class="chip" data-pf="${x.p.id}">${esc(x.p.nom)}</button>`).join('')}</div>`:'');
  o.querySelectorAll('[data-pf]').forEach(b=>b.onclick=()=>openFiche(b.dataset.pf));
  if($('ppOutL'))$('ppOutL').onclick=()=>{PF.view='list';PF.st='reseau';renderPeople()}}}
$('ppQ').oninput=e=>{PF.q=e.target.value;renderPeople()};
$('ppArch').onchange=e=>{PF.arch=e.target.checked;renderPeople()};
$('ppNew').onclick=()=>{const p={id:nextId(DB.personnes),nom:'Nouvelle personne',maj:new Date().toISOString()};DB.personnes.push(p);touch();openFiche(p.id);setTimeout(()=>$('pfNom').select(),60)};

/* ---------- fiche personne ---------- */
let PFID=null;
/* téléphone lisible : 0123456789 → 01 23 45 67 89 ; +33123456789 → +33 1 23 45 67 89 */
function fmtTel(v){const raw=String(v||'').trim();if(!raw)return'';const plus=raw.startsWith('+')||raw.startsWith('00'),d=raw.replace(/\D/g,'').replace(/^00/,'');
 if(d.length<6||d.length>15)return raw;const pairs=x=>{const o=x.length%2?[x[0]]:[];for(let i=x.length%2;i<x.length;i+=2)o.push(x.slice(i,i+2));return o.join(' ')};
 if(!plus)return pairs(d);const cl=/^(1|7)/.test(d)?1:/^(35|37|38|42|50|59|67|68|69|85|88|96|97|99)/.test(d)?3:2;return '+'+d.slice(0,cl)+' '+pairs(d.slice(cl))}
const SVGI={mail:'<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/></svg>',
 web:'<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/></svg>',
 tel:'<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/></svg>'};
const IS_TOUCH=(()=>{try{return matchMedia('(pointer:coarse)').matches}catch(e){return false}})();
/* frise des échanges : jj/mm au-dessus, année au milieu de son segment */
function timelineSVG(all,W=520,ori=[]){if(!all.length)return '<div class="hint" style="margin:4px 0 0">Aucun échange pour l\'instant.</div>';
 const ms=d=>new Date(d+'T12:00:00').getTime(),t0=ms(all[0].date),t1=Math.max(ms(today()),ms(all.at(-1).date),t0+864e5),l=14,r=W-14,x=d=>l+(ms(d)-t0)/(t1-t0)*(r-l),y=34;let g=`<line x1="${l}" x2="${r}" y1="${y}" y2="${y}" stroke="#ECEAF0" stroke-width="3" stroke-linecap="round"/>`;
 const y0=+all[0].date.slice(0,4),y1=+new Date(t1).getFullYear();
 for(let a=y0;a<=y1;a++){const s=Math.max(t0,ms(a+'-01-01')),e=Math.min(t1,ms((a+1)+'-01-01'));if(e<=s)continue;const xs=l+(s-t0)/(t1-t0)*(r-l),xe=l+(e-t0)/(t1-t0)*(r-l);
  if(a>y0)g+=`<line x1="${xs}" x2="${xs}" y1="${y-8}" y2="${y+8}" stroke="#C9CBCE"/>`;if(xe-xs>26)g+=`<text x="${(xs+xe)/2}" y="${y+19}" text-anchor="middle" font-size="10" fill="#B5B7BA">${a}</text>`}
 /* pastilles : les types les moins importants d'abord, pour que le n° 1 (ex. Session) soit dessiné au-dessus */
 const rk=k=>{const i=STACK.indexOf(k);return i<0?99:i};
 [...all].sort((a,b)=>rk(b.type)-rk(a.type)||a.date.localeCompare(b.date)).forEach(e=>{const xx=x(e.date),c=TM[e.type]?.c||'#ccc';g+=`<circle cx="${xx}" cy="${y}" r="5.5" fill="${c}" stroke="#fff" stroke-width="1.5"><title>${dShort(e.date)} · ${esc(TM[e.type]?.l||e.type)}${e.com?' · '+esc(e.com):''}</title></circle>`});
 /* 4.3.0 : orientations, en losanges dorés au-dessus de la ligne */
 ori.forEach(o=>{const xx=Math.min(r,Math.max(l,x(o.date))),yy=y-4;g+=`<path d="M${xx} ${yy-6}L${xx+5} ${yy}L${xx} ${yy+6}L${xx-5} ${yy}Z" fill="#D9B66A" stroke="#fff" stroke-width="1.2"><title>${dShort(o.date)} · ${o.sens=='env'?'Orientation envoyée':'Orientation reçue'}</title></path>`});
 let last=-99;all.forEach(e=>{const xx=x(e.date),tx=Math.min(r-12,Math.max(l+12,xx));
  if(tx-last>=36){g+=`<text x="${tx}" y="${y-11}" text-anchor="middle" font-size="10" fill="#797D81">${e.date.slice(8,10)}/${e.date.slice(5,7)}</text>`;last=tx}});
 return `<svg viewBox="0 0 ${W} 56" width="100%" style="font-family:Nunito,sans-serif;display:block">${g}</svg>`}
/* 3.0.0 : XP investis avec cette personne, par compétence (barres rapportées à la compétence la plus fournie) */
function aisBlock(all){const G=xpGain(all),M=metrics().filter(m=>m.actif||(G[m.id]||0)>0),mx=Math.max(0,...M.map(m=>G[m.id]||0));
  if(!mx)return '<div class="hint" style="margin:0">Aucun XP investi avec cette personne pour l\'instant.</div>';
  return M.filter(m=>(G[m.id]||0)>0).sort((a,b)=>(G[b.id]||0)-(G[a.id]||0)).map(m=>{const v=G[m.id]||0;
  return `<div class="ar"><span title="${esc(m.l)}">${esc(m.l)}</span><div class="bar"><b style="width:${v/mx*100}%"></b></div><b>${num(v)} XP</b></div>`}).join('')}
const webUrl=v=>!v?'':/^https?:\/\//i.test(v.trim())?v.trim():'https://'+v.trim().replace(/^\/+/,'');
const webHost=v=>{try{return new URL(webUrl(v)).hostname.replace(/^www\./,'')}catch(e){return v}};
const siteLink=p=>p?.site?`<a class="site" href="${esc(webUrl(p.site))}" target="_blank" rel="noopener">${esc(webHost(p.site))} ↗</a>`:'';
/* 3.3.0 : onglets Situation (par défaut) · Contact · Notes · Contrat (seulement s'il existe une proposition) */
let PFTAB='sit';
function openFiche(id,tab,focusSujet){PFID=pById(id)?.id;if(PFID==null)return;PFTAB=tab||'sit';NFF='';qFlag('fiche');if(PFTAB=='notes')qFlag('notes');pfAvMenu(false);renderFiche();$('pfM').classList.add('show');$('pfM').querySelector('.modal').scrollTop=0;pfTL();
 if(focusSujet)setTimeout(()=>{const s=$('pfSujet');s.focus();s.setSelectionRange(s.value.length,s.value.length)},60)}
function pfTab(k){if(k=='kon'&&$('pfKT').classList.contains('hide')||k=='pro'&&!MOD('activite'))k='sit';PFTAB=k;if(k=='notes')qFlag('notes');$('pfTabs').querySelectorAll('[data-pt]').forEach(b=>b.classList.toggle('on',b.dataset.pt==k));$('pfM').querySelectorAll('.pftab').forEach(x=>x.classList.toggle('on',x.dataset.pt==k))}
$('pfTabs').querySelectorAll('[data-pt]').forEach(b=>b.onclick=()=>pfTab(b.dataset.pt));
/* 4.3.1 : la page derrière n'est refaite que si quelque chose a changé, une fois l'animation de fermeture finie ;
   si une fiche est rouverte entre-temps, ce sera à sa fermeture */
function closeFiche(){pfAvMenu(false);$('pfM').classList.remove('show');PFID=null;clearTimeout(closeFiche.t);
 if(RSTALE)closeFiche.t=setTimeout(()=>{if(RSTALE&&!$('pfM').classList.contains('show'))renderAll()},230)}
/* frise de l'en-tête : les échanges avec la personne, sans les débriefs (dessinée à la largeur réelle, une fois la fiche affichée) */
const pfTLE=pid=>pEntries(pid).filter(e=>e.type!='debrief');
function pfTL(){const p=pById(PFID);if(!p)return;const L=pfTLE(p.id),nd=pEntries(p.id).length-L.length,w=$('pfTL').clientWidth;
 const OR=MOD('activite')?(DB.orient||[]).filter(o=>String(o.qui)===String(p.id)||String(o.pro)===String(p.id)):[];
 $('pfTL').innerHTML=timelineSVG(L,w>200?Math.round(w):760,OR);
 $('pfTLn').textContent=L.length?(L.length>1?`${L.length} échanges`:'1 échange')+(nd?' · hors débriefs':''):'';
 const C={};L.forEach(e=>C[e.type]=(C[e.type]||0)+1);
 $('pfTLL').innerHTML=Object.keys(C).sort((a,b)=>C[b]-C[a]||(TM[a]?.l||a).localeCompare(TM[b]?.l||b)).map(k=>`<span><i style="background:${TM[k]?.c||'#ccc'}"></i>${esc(TM[k]?.l||k)} <b>${C[k]}</b></span>`).join('')+(OR.length&&L.length?`<span><i class="orik"></i>Orientation <b>${OR.length}</b></span>`:'')}
addEventListener('resize',()=>{if(PFID!=null&&$('pfM').classList.contains('show')){clearTimeout(pfTL.t);pfTL.t=setTimeout(pfTL,150)}});
/* photo : sans photo, le clic ouvre le choix du fichier ; avec photo, un petit menu Changer / Retirer */
function pfAvMenu(v){$('pfAvM').classList.toggle('show',!!v)}
function renderFiche(){const p=pById(PFID);if(!p)return;const mk=()=>{p.maj=new Date().toISOString();touch()};
 $('pfTitle').textContent='Fiche';
 const ini=(p.nom||'?').split(/\s+/).map(w=>w[0]).join('').slice(0,2).toUpperCase();
 $('pfAv').style.backgroundImage=p.photo?`url("${p.photo}")`:'';$('pfAv').textContent=p.photo?'':ini;$('pfAv').style.background=p.photo?'':PAL[[...(p.nom||'')].reduce((a,c)=>a+c.charCodeAt(0),0)%PAL.length];
 if(p.photo){$('pfAv').style.backgroundImage=`url("${p.photo}")`;$('pfAv').style.backgroundSize='cover'}
 $('pfPhDel').classList.toggle('hide',!p.photo);
 [['pfNom','nom'],['pfTit','titre'],['pfTel','tel'],['pfMail','email'],['pfWeb','site'],['pfSrc','provenance'],['pfPub','public'],['pfNotes','notes'],['pfSujet','sujet']].forEach(([id,k])=>{$(id).value=p[k]||'';
  $(id).oninput=e=>{p[k]=e.target.value;if(k=='nom'&&!p.nom.trim())return;mk();if(['email','site','tel'].includes(k))links()}});
 $('pfTel').value=fmtTel(p.tel);$('pfTel').onchange=e=>{const f=fmtTel(e.target.value);if(f!==e.target.value){e.target.value=f;p.tel=f;mk()}};
 $('pfNom').onchange=e=>{if(!e.target.value.trim()){p.nom='Sans nom';e.target.value=p.nom;mk()}};
 /* 3.3.0 : une icône devant chaque coordonnée, cliquable quand elle est remplie (appel : sur écran tactile) */
 const links=()=>{$('pfMailI').innerHTML=p.email?`<a href="mailto:${esc(p.email)}" title="Écrire un e-mail">${SVGI.mail}</a>`:SVGI.mail;
  $('pfWebI').innerHTML=p.site?`<a href="${esc(webUrl(p.site))}" target="_blank" rel="noopener" title="Voir le site">${SVGI.web}</a>`:SVGI.web;
  $('pfTelI').innerHTML=p.tel&&IS_TOUCH?`<a href="tel:${esc(p.tel.replace(/[^\d+]/g,''))}" title="Appeler">${SVGI.tel}</a>`:SVGI.tel;
  [['pfMailI',p.email],['pfWebI',p.site],['pfTelI',p.tel]].forEach(([i,v])=>$(i).classList.toggle('on',!!(v&&String(v).trim())))};links();
 [['pfSrc','provenance'],['pfPub','public']].forEach(([id,k])=>{const inp=$(id),M=$(id+'M'),vals=()=>[...new Set(DB.personnes.filter(x=>x!==p).map(x=>String(x[k]||'').trim()).filter(Boolean))].sort(byName);
  const show=all=>{const q=all?'':inp.value.trim().toLowerCase(),V=vals().filter(v=>!q||v.toLowerCase().includes(q));
   M.innerHTML=V.length?V.map(v=>`<div data-v="${esc(v)}">${esc(v)}</div>`).join(''):`<div class="e">${vals().length?'Aucune valeur proche : la tienne sera ajoutée':'Pas encore de valeur : la première sera proposée ensuite'}</div>`;M.classList.add('show');
   M.querySelectorAll('[data-v]').forEach(d=>d.onmousedown=ev=>{ev.preventDefault();inp.value=d.dataset.v;p[k]=d.dataset.v;mk();M.classList.remove('show')})};
  inp.parentNode.querySelector('.cmbb').onmousedown=ev=>{ev.preventDefault();M.classList.contains('show')?M.classList.remove('show'):(inp.focus(),show(true))};
  inp.onfocus=()=>show(!inp.value.trim());inp.addEventListener('input',()=>show(false));inp.onblur=()=>setTimeout(()=>M.classList.remove('show'),120);
  inp.onkeydown=ev=>{if(ev.key=='Escape')M.classList.remove('show')}});
 [['pfRecIn','reco_in'],['pfRecAsk','reco_dem']].forEach(([id,k])=>{$(id).checked=!!p[k];$(id).onchange=e=>{if(e.target.checked)p[k]=true;else delete p[k];mk()}});
 const auto=autoStage(p.id),cur=stageOf(p),manual=p.etape?.v&&cur==p.etape.v;
 $('pfEt').innerHTML=`<option value="">Automatique : ${ETL[auto]}</option>`+ETAPES.map(([k,l])=>`<option value="${k}" ${manual&&k==cur?'selected':''}>${l}</option>`).join('');
 $('pfEt').onchange=e=>{p.etape=e.target.value?{v:e.target.value,at:new Date().toISOString()}:null;mk()};
 const A=openActs(p.id),t=today();
 $('pfActs').innerHTML=A.map(a=>`<div class="pfa"><div class="ck" data-adone="${a.id}" title="Marquer comme réalisée">✓</div><span>${esc(a.a||'Action')}</span><span class="d ${a.d&&a.d<t?'late':''}">${a.d?dShort(a.d):'sans date'}</span></div>`).join('')||'<div class="hint" style="margin:0">Aucune action prévue.</div>';
 $('pfActs').querySelectorAll('[data-adone]').forEach(c=>c.onclick=()=>{const a=DB.actions.find(x=>String(x.id)===c.dataset.adone);a.s='realisee';a.maj=new Date().toISOString();touch();renderFiche();toast('Action réalisée ✓')});
 $('pfADate').value=addDays(t,7);$('pfANew').value='';
 $('pfAAdd').onclick=()=>{const txt=$('pfANew').value.trim();if(!txt){$('pfANew').focus();return}
  DB.actions.push({id:nextId(DB.actions),p:'Relance',a:txt,d:$('pfADate').value||'',r:'',s:'encours',pid:p.id,maj:new Date().toISOString()});touch();renderFiche()};
 $('pfANew').onkeydown=e=>{if(e.key=='Enter')$('pfAAdd').click()};
 const all=pEntries(p.id),st=stats(all),l=lastContact(p.id);
 $('pfSum').innerHTML=[[l?dShort(l.date):'—','dernier contact'],[n1(st.h)+' h','de coaching'],[all.filter(e=>e.type=='conversation').length,'conversations'],[all.filter(e=>e.type=='session').length,'sessions'],[st.ca?eur(st.ca):'—','contrat'],[pfTLE(p.id)[0]?dShort(pfTLE(p.id)[0].date):'—','premier contact']].map(([v,k])=>`<div><b>${v}</b>${k}</div>`).join('');
 if($('pfM').classList.contains('show'))pfTL();$('pfAis').innerHTML=aisBlock(all);
 $('pfKT').classList.toggle('hide',!all.some(e=>e.type=='proposition'));
 const K=contractOf(p.id);$('pfKS').classList.toggle('hide',!K);
 /* 3.3.0 : onglet Contrat, toutes les propositions (la plus récente d'abord) ; un clic ouvre la fiche de la saisie */
 const PR=all.filter(e=>e.type=='proposition').reverse(),SC={acceptee:'a',refusee:'r',attente:'w'};
 $('pfKP').innerHTML=PR.map(e=>`<button type="button" class="pfkr" data-kpe="${esc(e.id)}" title="Ouvrir la saisie"><span>${dShort(e.date)}</span><span>${[e.seances?pl(+e.seances,'séance'):'',e.engagement_mois?e.engagement_mois+' mois':''].filter(Boolean).join(' · ')||'—'}${K&&e===K.e?' <small>· contrat en cours</small>':''}</span><b>${eur(+e.eur||0)}</b><span class="kst ${SC[e.statut||'attente']||'w'}">${STAT[e.statut||'attente']||''}</span></button>`).join('')
  +(PR.length?'<div class="hint" style="margin:8px 0 0">Clique sur une proposition pour ouvrir sa saisie : montant, statut, séances.</div>':'');
 $('pfKP').querySelectorAll('[data-kpe]').forEach(b=>b.onclick=()=>openPdEdit(b.dataset.kpe,'k'));
 if(K){$('pfK').innerHTML=`<div class="pfk"><div><b>${eur(K.eur)}</b>${K.e.engagement_mois?` · ${K.e.engagement_mois} mois`:''} · ${contractTxt(K)}${contractBar(K)}</div>
   <label class="pflab">Début<input class="fin" type="date" id="pfKD" value="${K.debut}"></label><label class="pflab">Séances prévues<input class="fin" type="number" min="1" id="pfKN" value="${K.prevues||''}" placeholder="—"></label>
   <label class="pflab">Durée<select class="fin" id="pfKM">${[1,2,3,4,5,6,9,12].map(m=>`<option value="${m}" ${m==K.e.engagement_mois?'selected':''}>${m} mois</option>`).join('')}</select></label></div>`;
  const up=()=>{K.e.maj=new Date().toISOString();touch();clearTimeout(up.t);up.t=setTimeout(renderFiche,0)};
  $('pfKD').onchange=e=>{K.e.debut=e.target.value||K.e.date;up()};$('pfKN').onchange=e=>{K.e.seances=+e.target.value||null;up()};$('pfKM').onchange=e=>{K.e.engagement_mois=+e.target.value;up()}}
 pfTab(PFTAB);renderFicheNet(p,mk);renderFichePro(p,mk);prsBtn(p);renderFicheSu(p);
 $('pfArch').textContent=p.archive?'Réactiver':'Archiver';
 $('pfArch').onclick=()=>{p.archive=!p.archive;mk();renderFiche();toast(p.archive?`${p.nom} archivé`:`${p.nom} réactivé`)};
 $('pfSeeE').onclick=()=>{const id=p.id;closeFiche();F.p.clear();F.p.add(id);goTab('list')};
 $('pfDel').onclick=()=>delPerson(p)}
/* 2.4.0 : fiche, onglets Infos et Notes (cercles, proximité, rythme, recommandations, notes des échanges) */
function renderFicheNet(p,mk){const t=today(),all=pEntries(p.id);
 const rf=()=>{renderFicheNet(p,mk)};
 /* cercles */
 $('pfCer').innerHTML=(p.cercles||[]).map(c=>crPill(c,1)).join('')+'<button type="button" class="cradd" id="pfCerAdd">+ cercle</button>';
 $('pfCer').querySelectorAll('[data-crx]').forEach(i=>i.onclick=()=>{p.cercles=(p.cercles||[]).filter(c=>c!==i.dataset.crx);mk();rf()});
 $('pfCerAdd').onclick=()=>crOpen($('pfCerAdd'),p,()=>{mk();rf()});
 /* 3.3.0 : problématiques en étiquettes (chercher ou créer) */
 $('pfPrb').innerHTML=prbOf(p).map(v=>`<span class="crp prp">${esc(v)}<i data-prx="${esc(v)}" title="Retirer cette problématique">✕</i></span>`).join('')+'<button type="button" class="cradd" id="pfPrbAdd">+ problématique</button>';
 $('pfPrb').querySelectorAll('[data-prx]').forEach(i=>i.onclick=()=>{prbSet(p,prbOf(p).filter(v=>v!==i.dataset.prx));mk();rf()});
 $('pfPrbAdd').onclick=()=>prOpen($('pfPrbAdd'),p,()=>{mk();rf()});
 /* proximité et rythme */
 $('pfProx').innerHTML=PROX.map(([k,l])=>`<button type="button" class="${(p.proximite||'regulier')==k?'on':''}" data-px="${k}">${l}</button>`).join('');
 $('pfProx').querySelectorAll('[data-px]').forEach(b=>b.onclick=()=>{p.proximite=b.dataset.px;mk();rf()});
 const r=rythmeOf(p);$('pfRy').innerHTML=RYTHMES.map(([v,l])=>`<option value="${v}" ${v==r?'selected':''}>${l}</option>`).join('');
 $('pfRy').onchange=e=>{p.rythme=+e.target.value;p.relance_report=null;qFlag('rythme');mk();rf()};
 const N=nextContact(p);let nx;
 if(!r)nx='Pas de relance au rythme pour cette personne.';
 else if(!N.l)nx='Aucun échange enregistré : le rythme démarre au premier échange.';
 else{const d=dayDiff(t,N.next),m=Math.round(d/30.4);
  nx=`Dernier contact : <b>${dLong(N.l.date)}</b> (${esc(TM[N.l.type]?.l||'')}) · Prochain contact conseillé : <b>${dLong(N.next)}</b> `+(d<0?`<span class="late">· dépassé de ${-d} j</span>`:d==0?`<span class="late">· aujourd'hui</span>`:d<45?`(dans ${d} j)`:`(dans ${m} mois)`);
  if(p.relance_report&&p.relance_report>t)nx+=` · rappel reporté au ${dShort(p.relance_report)}`}
 $('pfNext').innerHTML=nx;
 /* recommandé·e ou présenté·e par */
 const rp=p.reco_par&&pById(p.reco_par.pid);
 if(rp){$('pfRP').innerHTML=`<span class="rpv">${avatar(rp,26)}<span class="nm" data-go="${rp.id}">${esc(rp.nom)}</span><i data-rpx title="Retirer">✕</i></span><div class="seg"><button type="button" class="${p.reco_par.mode!='presente'?'on':''}" data-rm="reco">Recommandé·e</button><button type="button" class="${p.reco_par.mode=='presente'?'on':''}" data-rm="presente">Présenté·e</button></div>`;
  $('pfRP').querySelector('[data-go]').onclick=()=>openFiche(rp.id);
  $('pfRP').querySelector('[data-rpx]').onclick=()=>{p.reco_par=null;mk();rf()};
  $('pfRP').querySelectorAll('[data-rm]').forEach(b=>b.onclick=()=>{p.reco_par={...p.reco_par,mode:b.dataset.rm};mk();rf()})}
 else{$('pfRP').innerHTML=`<input class="fin" id="pfRPq" placeholder="Rechercher une personne…" autocomplete="off">`;const q=$('pfRPq');
  const cfg=()=>({input:1,cur:null,onPick:id=>{if(String(id)===String(p.id)){toast('Choisis une autre personne');return}p.reco_par={pid:id,mode:'reco'};mk();rf()}});
  q.oninput=()=>{PK.i=0;if(q.value.trim())pkOpen(q,cfg());else pkClose()};q.onfocus=()=>{if(q.value.trim())pkOpen(q,cfg())};
  q.onkeydown=e=>{if(PK.el&&PK.inp===q)pkKey(e)}}
 /* a recommandé ou présenté */
 const RL=DB.personnes.filter(x=>x!==p&&x.reco_par&&String(x.reco_par.pid)===String(p.id)).sort((a,b)=>byName(a.nom,b.nom));
 $('pfRecL').innerHTML=RL.map(x=>`<div>${avatar(x,26)}<span class="nm" data-go="${x.id}">${esc(x.nom)}</span><small>· <span>${x.reco_par.mode=='presente'?'présenté·e':'recommandé·e'}</span> · <span>${ETL[stageOf(x)]}</span></small><i data-rlx="${x.id}" title="Retirer le lien">✕</i></div>`).join('')||'<div class="hint" style="margin:0;font-weight:400">Personne pour l\'instant.</div>';
 $('pfRecL').querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>openFiche(b.dataset.go));
 $('pfRecL').querySelectorAll('[data-rlx]').forEach(b=>b.onclick=()=>{const x=pById(b.dataset.rlx);x.reco_par=null;x.maj=new Date().toISOString();touch();rf()});
 $('pfRecAdd').onclick=()=>pkOpen($('pfRecAdd'),{cur:null,onPick:id=>{const x=pById(id);if(!x||x===p){toast('Choisis une autre personne');return}
  x.reco_par={pid:p.id,mode:'reco'};x.maj=new Date().toISOString();touch();rf()}});
 renderNF(p,all)}
/* 3.3.0 : notes des échanges, une carte par saisie (« Ce qu'on a vu » et « Notes »), de la plus récente à la plus ancienne ;
   filtres par type (types présents, avec leur nombre) ; clic sur la pastille = replier / déplier, état retenu par ce navigateur */
let NFF='';
const NFK=()=>'cdc-nf:'+(DB?.id||'');
function nfFold(){try{return new Set(JSON.parse(localStorage.getItem(NFK())||'[]').map(String))}catch(e){return new Set()}}
function nfSave(S){try{localStorage.setItem(NFK(),JSON.stringify([...S]))}catch(e){}}
const nfBack=id=>{if(id!=null&&$('pfM').classList.contains('show'))$('pfNF').querySelector(`[data-nfo="${CSS.escape(String(id))}"]`)?.focus({preventScroll:true})};
const hasTxt=v=>!!(v&&String(v).trim());
function renderNF(p,all){const NF=[...all].reverse().filter(e=>hasTxt(e.com)||hasTxt(e.notes)),n=NF.length;
 $('pfNN').textContent=n||'';$('pfNT').title=n?(n>1?`${n} saisies avec au moins une note`:'1 saisie avec au moins une note'):'Aucune saisie avec une note';
 if(!n){$('pfNF').innerHTML='<div class="hint" style="margin:0">Pas encore de notes : elles viennent de tes saisies (« Ce qu\'on a vu » et « Notes »).</div>';return}
 const C={};NF.forEach(e=>C[e.type]=(C[e.type]||0)+1);const T=Object.keys(C).sort((a,b)=>C[b]-C[a]||(TM[a]?.l||a).localeCompare(TM[b]?.l||b));
 if(NFF&&!C[NFF])NFF='';
 const V=NF.filter(e=>!NFF||e.type==NFF),F=nfFold(),anyOpen=V.some(e=>!F.has(String(e.id)));
 const flt=(T.length>1?`<button type="button" class="chip ${!NFF?'on':''}" data-nff="">Tout <small>${n}</small></button>`+T.map(k=>`<button type="button" class="chip ${NFF==k?'on':''}" data-nff="${esc(k)}" style="--c:${TM[k]?.c||'#9A9DA1'}"><i></i>${esc(TM[k]?.l||k)} <small>${C[k]}</small></button>`).join(''):'')
  +`<button type="button" class="lnk nfall" id="pfNFall">${anyOpen?'Tout replier':'Tout déplier'}</button>`;
 const K=(l,x)=>hasTxt(x)?`<div class="t"><span class="k">${l}</span>${esc(x)}</div>`:'';
 $('pfNF').innerHTML=`<div class="nfflt">${flt}</div><div class="nfr">${V.map(e=>{const f=F.has(String(e.id));
  return `<div class="nfi ${f?'fold':''}" style="--c:${TM[e.type]?.c||'#9A9DA1'}"><button type="button" class="nfd" data-nfd="${esc(e.id)}" title="${f?'Déplier cette note':'Replier cette note'}" aria-expanded="${!f}"></button><div class="h"><button type="button" class="nfo" data-nfo="${esc(e.id)}" title="Ouvrir la saisie">${dLong(e.date)} · <span class="ty">${esc(TM[e.type]?.l||'')}</span></button>${f?' <span class="nfz">· repliée</span>':''}</div>${K("Ce qu'on a vu",e.com)}${hasTxt(e.notes)?`<div class="t"><span class="k">Notes</span>${notesHTML(e.notes)}</div>`:''}</div>`}).join('')}</div>`;
 const rf=()=>renderNF(p,all);
 $('pfNF').querySelectorAll('[data-nff]').forEach(b=>b.onclick=()=>{NFF=b.dataset.nff;rf()});
 $('pfNF').querySelectorAll('[data-nfd]').forEach(b=>b.onclick=()=>{const S=nfFold(),k=b.dataset.nfd;S.has(k)?S.delete(k):S.add(k);nfSave(S);rf();$('pfNF').querySelector(`[data-nfd="${CSS.escape(k)}"]`)?.focus()});
 /* 4.3.1 : le titre ouvre la fiche de la saisie, par-dessus ; à la fermeture, retour à ce titre (nfBack) */
 $('pfNF').querySelectorAll('[data-nfo]').forEach(b=>b.onclick=()=>{openPdEdit(b.dataset.nfo,'notes');if(PDE){PDE.nfo=b.dataset.nfo;$('pdeX').focus({preventScroll:true})}});
 $('pfNFall').onclick=()=>{const S=nfFold();V.forEach(e=>anyOpen?S.add(String(e.id)):S.delete(String(e.id)));nfSave(S);rf()}}
/* choix d'un cercle : cercles existants (les plus fournis d'abord), ou création */
function crOpen(anchor,p,done){pkClose();const el=document.createElement('div');el.className='ppk';
 el.innerHTML='<input class="fin ppq" placeholder="Chercher ou créer un cercle…" autocomplete="off" spellcheck="false"><div class="ppl"></div>';document.body.appendChild(el);
 PK.el=el;PK.anchor=anchor;PK.cfg={};PK.inp=el.querySelector('.ppq');PK.items=[];PK.i=0;const inp=PK.inp;
 const pick=v=>{v=String(v||'').replace(/\s+/g,' ').trim();if(!v)return;const ex=allCercles().find(c=>fold(c.c)===fold(v));v=ex?ex.c:v;
  if(!(p.cercles||[]).some(c=>fold(c)===fold(v)))p.cercles=[...(p.cercles||[]),v];pkClose();done()};
 const draw=()=>{const q=fold(inp.value),mine=new Set((p.cercles||[]).map(fold));
  const L=allCercles().filter(c=>!mine.has(fold(c.c))&&(!q||fold(c.c).includes(q))).slice(0,8),exact=q&&allCercles().some(c=>fold(c.c)===q);
  PK.items=[...L.map(c=>c.c),...(q&&!exact?[inp.value.trim()]:[])];if(PK.i>=PK.items.length)PK.i=0;
  el.querySelector('.ppl').innerHTML=L.map((c,n)=>`<button type="button" class="ppi ${n==PK.i?'on':''}" data-n="${n}"><span>${esc(c.c)}</span><small>${pl(c.n,'personne')}</small></button>`).join('')
   +(q&&!exact?`<button type="button" class="ppi new ${L.length==PK.i?'on':''}" data-n="${L.length}"><span>+ Créer le cercle</span><span data-noi18n>« ${esc(inp.value.trim())} »</span></button>`:'')
   +(!PK.items.length?`<div class="ppe">${allCercles().length?'Tape le nom d\'un cercle':'Tape le nom d\'un premier cercle : club, école, anciens collègues…'}</div>`:'');
  el.querySelectorAll('.ppi').forEach(b=>{b.onpointerdown=e=>e.preventDefault();b.onclick=()=>pick(PK.items[+b.dataset.n])});pkPos()};
 inp.oninput=()=>{PK.i=0;draw()};
 inp.onkeydown=e=>{const n=PK.items.length;if(e.key=='ArrowDown'||e.key=='ArrowUp'){e.preventDefault();if(n){PK.i=(PK.i+(e.key=='ArrowDown'?1:-1)+n)%n;draw()}}
  else if(e.key=='Enter'){e.preventDefault();if(n)pick(PK.items[PK.i]);else pick(inp.value)}else if(e.key=='Escape'){e.preventDefault();e.stopPropagation();pkClose()}};
 draw();inp.focus()}
/* 3.3.0 : choix d'une problématique : celles déjà utilisées (les plus fréquentes d'abord), ou création ; « A; B » en ajoute plusieurs */
function allProbls(){const m=new Map();DB.personnes.forEach(p=>prbOf(p).forEach(c=>{const k=fold(c);if(!m.has(k))m.set(k,{c,n:0});m.get(k).n++}));return[...m.values()].sort((a,b)=>b.n-a.n||byName(a.c,b.c))}
function prOpen(anchor,p,done){pkClose();const el=document.createElement('div');el.className='ppk';
 el.innerHTML='<input class="fin ppq" placeholder="Chercher ou créer une problématique…" autocomplete="off" spellcheck="false"><div class="ppl"></div>';document.body.appendChild(el);
 PK.el=el;PK.anchor=anchor;PK.cfg={};PK.inp=el.querySelector('.ppq');PK.items=[];PK.i=0;const inp=PK.inp;
 const pick=v=>{const add=prbSplit(v).map(x=>{const ex=allProbls().find(c=>fold(c.c)===fold(x));return ex?ex.c:x});if(!add.length)return;
  prbSet(p,[...prbOf(p),...add]);pkClose();done()};
 const draw=()=>{const raw=inp.value.trim(),q=fold(raw.replace(/[;,]/g,' ')),mine=new Set(prbOf(p).map(fold)),multi=/[;,]/.test(raw);
  const L=multi?[]:allProbls().filter(c=>!mine.has(fold(c.c))&&(!q||fold(c.c).includes(q))).slice(0,8),exact=q&&allProbls().some(c=>fold(c.c)===q);
  PK.items=[...L.map(c=>c.c),...(q&&!exact?[raw]:[])];if(PK.i>=PK.items.length)PK.i=0;
  el.querySelector('.ppl').innerHTML=L.map((c,n)=>`<button type="button" class="ppi ${n==PK.i?'on':''}" data-n="${n}"><span>${esc(c.c)}</span><small>${pl(c.n,'personne')}</small></button>`).join('')
   +(q&&!exact?`<button type="button" class="ppi new ${L.length==PK.i?'on':''}" data-n="${L.length}"><span>${multi?'+ Ajouter':'+ Créer'}</span><span data-noi18n>« ${esc(prbSplit(raw).join(' » « '))} »</span></button>`:'')
   +(!PK.items.length?`<div class="ppe">${allProbls().length?'Tape une problématique':'Tape une première problématique : légitimité, prise de poste, leadership…'}</div>`:'');
  el.querySelectorAll('.ppi').forEach(b=>{b.onpointerdown=e=>e.preventDefault();b.onclick=()=>pick(PK.items[+b.dataset.n])});pkPos()};
 inp.oninput=()=>{PK.i=0;draw()};
 inp.onkeydown=e=>{const n=PK.items.length;if(e.key=='ArrowDown'||e.key=='ArrowUp'){e.preventDefault();if(n){PK.i=(PK.i+(e.key=='ArrowDown'?1:-1)+n)%n;draw()}}
  else if(e.key=='Enter'){e.preventDefault();if(n)pick(PK.items[PK.i]);else pick(inp.value)}else if(e.key=='Escape'){e.preventDefault();e.stopPropagation();pkClose()}};
 draw();inp.focus()}
function delPerson(p){const n=E().filter(e=>e.pid==p.id).length,en=LANG==='en';
 /* 4.3.1 : ce qui part avec elle (suPerDel et orientations) : engagements et pistes, ouverts ou clos, orientations comme professionnel */
 const cn=k=>(DB.suivi||[]).filter(x=>x.k==k&&String(x.pid)===String(p.id)).length,ne=cn('eng'),np=cn('piste'),no=(DB.orient||[]).filter(o=>String(o.pro)===String(p.id)).length;
 const W=[[ne,'engagement','commitment'],[np,'piste','lead'],[no,'orientation','referral']].filter(x=>x[0]).map(([k,f,g])=>`${k} ${en?g:f}${k>1?'s':''}${f=='orientation'?en?' to this professional':' vers ce professionnel':''}`).join(', ');/* i18n-ok : message construit dans la langue */
 const del=W?(en?`Will be erased: ${W}.\n`:`Seront effacés : ${W}.\n`):'';/* i18n-ok : message construit dans la langue */
 const msg=en?`Delete ${p.nom}?\n\n${n?`${n} entr${n>1?'ies are':'y is'} kept (your hours and statistics do not change), with no person attached.`:'No entry is linked to this person.'}\n${del}This cannot be undone.`
  :`Supprimer ${p.nom} ?\n\n${n?`${n>1?`Ses ${n} saisies sont conservées`:'Sa saisie est conservée'} (tes heures et statistiques ne changent pas), sans personne associée.`:'Aucune saisie ne lui est liée.'}\n${del}Cette action est définitive.`;/* i18n-ok : lignes traduites par confirm */
 if(!confirm(msg))return;const now=new Date().toISOString();
 E().forEach(e=>{if(e.pid==p.id){e.pid=null;e.psup=true;e.maj=now}});(DB.actions||[]).forEach(a=>{if(a.pid==p.id){delete a.pid;a.maj=now}});suPerDel(DB,p.id,now);
 /* 4.3.0 : ses orientations comme professionnel disparaissent ; orientée, elle devient anonyme */
 DB.supprimes.o=DB.supprimes.o||{};DB.orient=(DB.orient||[]).filter(o=>{if(String(o.pro)===String(p.id)){DB.supprimes.o[String(o.id)]=now;return false}if(o.qui!=null&&String(o.qui)===String(p.id)){o.qui=null;o.maj=now}return true});
 DB.personnes=DB.personnes.filter(x=>x.id!==p.id);DB.supprimes.p[String(p.id)]=now;F.p.delete(p.id);touch();
 closeFiche();toast(en?`${p.nom} deleted`:`${p.nom} supprimé·e`)}
$('pfClose').onclick=closeFiche;$('pfOk').onclick=closeFiche;$('pfM').onclick=e=>{if(e.target==$('pfM'))closeFiche()};

/* ---------- photo : recadrage en disque + compression ---------- */
const CR={img:null,z:1,ox:0,oy:0};
function crDraw(cv,size,overlay){const g=cv.getContext('2d'),im=CR.img,b=300/Math.min(im.width,im.height),s=b*CR.z*(size/300),w=im.width*s,h=im.height*s;
 g.fillStyle='#fff';g.fillRect(0,0,size,size);g.drawImage(im,size/2-w/2+CR.ox*size/300,size/2-h/2+CR.oy*size/300,w,h);
 if(overlay){g.fillStyle='rgba(20,20,22,.55)';g.beginPath();g.rect(0,0,size,size);g.arc(size/2,size/2,size/2-6,0,Math.PI*2,true);g.fill('evenodd');
  g.strokeStyle='rgba(255,255,255,.9)';g.lineWidth=2;g.beginPath();g.arc(size/2,size/2,size/2-6,0,Math.PI*2);g.stroke()}}
function crClamp(){const im=CR.img,b=300/Math.min(im.width,im.height),w=im.width*b*CR.z,h=im.height*b*CR.z,mx=Math.max(0,(w-300)/2),my=Math.max(0,(h-300)/2);
 CR.ox=Math.max(-mx,Math.min(mx,CR.ox));CR.oy=Math.max(-my,Math.min(my,CR.oy))}
$('pfPh').onclick=()=>{pfAvMenu(false);$('pfFile').click()};
$('pfAv').onclick=e=>{e.stopPropagation();if(!pById(PFID)?.photo){pfAvMenu(false);$('pfFile').click()}else pfAvMenu(!$('pfAvM').classList.contains('show'))};
$('pfAv').onkeydown=e=>{if(e.key=='Enter'||e.key==' '){e.preventDefault();$('pfAv').click()}};
document.addEventListener('pointerdown',e=>{if($('pfAvM').classList.contains('show')&&!$('pfAvM').contains(e.target)&&e.target!==$('pfAv'))pfAvMenu(false)},true);
$('pfAvM').onkeydown=e=>{if(e.key=='Escape'){e.stopPropagation();pfAvMenu(false);$('pfAv').focus()}};
$('pfPhDel').onclick=()=>{pfAvMenu(false);const p=pById(PFID);delete p.photo;p.maj=new Date().toISOString();touch();renderFiche();toast('Photo retirée')};
$('pfFile').onchange=e=>{CRT=null;const f=e.target.files[0];e.target.value='';if(!f)return;const fr=new FileReader();fr.onload=()=>{const im=new Image();im.onload=()=>{CR.img=im;CR.z=1;CR.ox=0;CR.oy=0;$('crZoom').value=1;crDraw($('crCv'),300,true);$('cropM').classList.add('show')};im.onerror=()=>toast('Image non reconnue');im.src=fr.result};fr.readAsDataURL(f)};
$('crZoom').oninput=e=>{CR.z=+e.target.value;crClamp();crDraw($('crCv'),300,true)};
(()=>{const cv=$('crCv');let d=null;const sc=()=>300/cv.getBoundingClientRect().width;
 cv.onpointerdown=e=>{d={x:e.clientX,y:e.clientY,ox:CR.ox,oy:CR.oy};cv.setPointerCapture(e.pointerId)};
 cv.onpointermove=e=>{if(!d)return;CR.ox=d.ox+(e.clientX-d.x)*sc();CR.oy=d.oy+(e.clientY-d.y)*sc();crClamp();crDraw(cv,300,true)};
 cv.onpointerup=()=>d=null;cv.onwheel=e=>{e.preventDefault();CR.z=Math.max(1,Math.min(4,CR.z*(e.deltaY<0?1.06:.94)));$('crZoom').value=CR.z;crClamp();crDraw(cv,300,true)}})();
$('crOk').onclick=()=>{if(CRT=='vic'){const c=document.createElement('canvas');c.width=c.height=360;crDraw(c,360,false);if(VICE)VICE.v.img=c.toDataURL('image/jpeg',.8);CRT=null;$('cropM').classList.remove('show');if(VICE)renderVic();return}
 if(CRT=='coach'){const c=document.createElement('canvas');c.width=c.height=240;crDraw(c,240,false);CO().photo=c.toDataURL('image/jpeg',.82);CRT=null;touch();$('cropM').classList.remove('show');renderCoEdit();renderAll();toast('Photo enregistrée');return}
 const c=document.createElement('canvas');c.width=c.height=160;crDraw(c,160,false);const p=pById(PFID);
 p.photo=c.toDataURL('image/jpeg',.8);p.maj=new Date().toISOString();touch();$('cropM').classList.remove('show');renderFiche();toast(`Photo enregistrée (${Math.round(p.photo.length*.75/1024)} Ko)`)};
$('crClose').onclick=()=>{CRT=null;$('cropM').classList.remove('show')};

/* ---------- 2.3.0 : choix d'une personne (champ avec suggestions, réutilisé partout) ----------
   Accents et majuscules ignorés ; débuts de mots d'abord, puis le reste ; à rang égal, les personnes récentes.
   « + Créer « … » » quand aucun nom ne correspond exactement. */
/* 3.2.1 : « Notes longues » réglable par type (Paramètres > Types d'activité) ; sans réglage : la rencontre réseau seulement, comme avant */
const LONGCOM=k=>{const v=DB?CFG().types[k]?.long:null;return v==null?k=='reseau':!!v};
const fitTA=ta=>{if(!ta)return;ta.style.height='auto';if(ta.scrollHeight)ta.style.height=ta.scrollHeight+2+'px'};
const fold=s=>String(s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/\s+/g,' ').trim();
const PSPLIT=/[\s'’.\-]+/;
function pLast(){const m={};E().forEach(e=>{if(e.pid!=null&&(!m[e.pid]||e.date>m[e.pid]))m[e.pid]=e.date});return m}
function pSearch(q,o={}){const Q=fold(q),toks=Q.split(PSPLIT).filter(Boolean),last=pLast(),boost=(o.boost||[]).map(String),L=[];
 DB.personnes.forEach(p=>{const n=fold(p.nom),w=n.split(PSPLIT).filter(Boolean);let r;
  if(!toks.length){if(p.archive&&p.id!=o.cur)return;r=0}
  else if(toks.every(t=>w.some(x=>x.startsWith(t))))r=0;
  else if(n.includes(Q)||toks.every(t=>n.includes(t)))r=1;else return;
  const b=boost.indexOf(String(p.id));L.push({p,r,a:p.archive?1:0,b:b<0?1e9:b,d:last[p.id]||''})});
 L.sort((x,y)=>x.r-y.r||x.a-y.a||x.b-y.b||y.d.localeCompare(x.d)||byName(x.p.nom,y.p.nom));
 return L.map(x=>x.p)}
const PK={el:null,inp:null,anchor:null,cfg:null,items:[],i:0};
function pkClose(){if(!PK.el)return;PK.el.remove();PK.el=null;PK.inp=null;PK.anchor=null;PK.cfg=null}
function pkPos(){if(!PK.el)return;const r=PK.anchor.getBoundingClientRect(),el=PK.el,W=innerWidth,H=innerHeight;
 if(!r.width&&!r.height){pkClose();return}
 el.style.minWidth=Math.max(250,PK.cfg.input?r.width:0)+'px';const w=el.offsetWidth,h=el.offsetHeight;
 el.style.left=Math.max(8,Math.min(r.left,W-w-8))+'px';
 el.style.top=(H-r.bottom<h+12&&r.top>h+12?r.top-h-4:r.bottom+4)+'px'}
function pkRender(){if(!PK.el)return;const c=PK.cfg,q=PK.inp.value.trim(),Q=fold(q);
 const res=pSearch(q,c).slice(0,8),exact=Q&&DB.personnes.some(p=>fold(p.nom)===Q),it=[];
 if(c.none&&!q&&c.cur!=null)it.push({k:'none'});
 res.forEach(p=>it.push({k:'p',p}));if(q&&!exact)it.push({k:'new',v:q.replace(/\s+/g,' ')});
 PK.items=it;if(PK.i>=it.length)PK.i=it.length-1;if(PK.i<0)PK.i=0;
 const qt=v=>LANG==='en'?`“${esc(v)}”`:`« ${esc(v)} »`;
 PK.el.querySelector('.ppl').innerHTML=(!q&&res.length?`<div class="pph">Récentes</div>`:'')+it.map((x,n)=>`<button type="button" class="ppi ${x.k=='new'?'new':x.k=='none'?'none':''} ${x.k=='p'&&x.p.id==c.cur?'cur':''} ${n==PK.i?'on':''}" data-n="${n}">${
  x.k=='none'?'— Aucune personne':x.k=='new'?`<span>+ Créer</span><span data-noi18n>${qt(x.v)}</span>`:`<span>${esc(x.p.nom)}</span>${x.p.archive?'<small>archivée</small>':''}`}</button>`).join('')
  +(!it.length?`<div class="ppe">Tape un prénom ou un nom</div>`:'');
 PK.el.querySelectorAll('.ppi').forEach(b=>{b.onpointerdown=e=>e.preventDefault();b.onclick=()=>pkPick(+b.dataset.n);b.onmouseenter=()=>{PK.i=+b.dataset.n;PK.el.querySelectorAll('.ppi').forEach(x=>x.classList.toggle('on',x===b))}});
 pkPos()}
function pkPick(n){const x=PK.items[n],c=PK.cfg;if(!x||!c)return;let id=null,created=false;
 if(x.k=='p')id=x.p.id;
 else if(x.k=='new'){let p=DB.personnes.find(y=>fold(y.nom)===fold(x.v));if(!p){p={id:nextId(DB.personnes),nom:x.v};DB.personnes.push(p);touch();created=true;toast(`Nouvelle personne : ${p.nom}`)}id=p.id}
 pkClose();c.onPick(id,created)}
function pkKey(e){if(!PK.el)return;const N=PK.items.length;
 if(e.key=='ArrowDown'||e.key=='ArrowUp'){e.preventDefault();if(!N)return;PK.i=(PK.i+(e.key=='ArrowDown'?1:-1)+N)%N;PK.el.querySelectorAll('.ppi').forEach((b,n)=>{b.classList.toggle('on',n==PK.i);if(n==PK.i)b.scrollIntoView({block:'nearest'})})}
 else if(e.key=='Enter'){e.preventDefault();if(N)pkPick(PK.i)}
 else if(e.key=='Escape'){e.stopPropagation();e.preventDefault();const a=PK.anchor,own=!PK.cfg.input;pkClose();if(own)a?.focus?.()}
 else if(e.key=='Tab')pkClose()}
/* anchor : le champ (cfg.input) ou le bouton sous lequel ouvrir une petite fenêtre avec son propre champ */
function pkOpen(anchor,cfg){if(PK.el&&PK.anchor===anchor){if(!cfg.input){pkClose();return}PK.cfg=cfg;pkRender();return}pkClose();
 const el=document.createElement('div');el.className='ppk';el.innerHTML=(cfg.input?'':`<input class="fin ppq" placeholder="Rechercher ou créer une personne…" autocomplete="off" spellcheck="false">`)+'<div class="ppl"></div>';
 document.body.appendChild(el);PK.el=el;PK.anchor=anchor;PK.cfg=cfg;PK.i=0;PK.inp=cfg.input?anchor:el.querySelector('.ppq');
 if(!cfg.input){PK.inp.oninput=()=>{PK.i=0;pkRender()};PK.inp.onkeydown=pkKey;pkRender();PK.inp.focus()}else pkRender()}
document.addEventListener('pointerdown',e=>{if(PK.el&&!PK.el.contains(e.target)&&e.target!==PK.inp&&e.target!==PK.anchor)pkClose()},true);
addEventListener('resize',()=>pkPos());addEventListener('scroll',e=>{if(PK.el&&!PK.el.contains(e.target))pkPos()},true);
$('mPQ').addEventListener('keydown',e=>{if(PK.el&&PK.inp===$('mPQ'))pkKey(e);else if(e.key=='Enter'&&$('mPQ').value.trim()){e.preventDefault();pkOpen($('mPQ'),mPQcfg())}});

/* ---------- popup ---------- */
/* durée libre, sans plafond : 2,5 / 2.5 → 2h30 · 2h30 / 2h / 2 h 30 → 2h30 · 150min / 150 mn / 150m → 2h30 · 1:30 → 1h30 · 14h → 14h · nombre seul : ≤ 10 = heures, sinon minutes */
function parseDur(x){x=String(x||'').trim().toLowerCase().replace(/\s+/g,'');if(!x)return null;let m;
 if(m=x.match(/^(\d+)(?:h|:)(\d{1,2})?(?:min|mn|m)?$/))return +m[1]*60+(+m[2]||0);
 if(m=x.match(/^(\d+(?:[.,]\d+)?)h$/))return Math.round(parseFloat(m[1].replace(',','.'))*60);
 if(m=x.match(/^(\d+)(?:min|mn|m)$/))return +m[1];
 if(m=x.match(/^(\d+(?:[.,]\d+)?)$/)){const v=parseFloat(m[1].replace(',','.'));return v<=10?Math.round(v*60):Math.round(v)}
 return null}
$('mDurX').oninput=()=>{const v=parseDur($('mDurX').value),o=$('mDurOk');if(!$('mDurX').value.trim()){o.textContent='';o.className='';return}
 if(v&&v>0){S.dur=v;o.textContent='= '+fmtD(v);o.className='';$('mDurs').querySelectorAll('.chip').forEach(c=>c.classList.remove('on'));renderModalPd()}else{o.textContent='format non reconnu';o.className='bad'}};
const S={type:'session',dur:90,pid:null,cdur:3,xp:{},fcom:'',pa:{},rem:{}};let NEWP=[],MREC=[];
function mChips(el,items,cur,cls,cb){$(el).innerHTML=items.map(it=>`<button class="chip ${cls||''} ${it.v===cur?'on':''} ${it.add?'add':''}" style="${it.c?`--c:${it.c};--t:${tc(it.c)}`:''}">${esc(it.l)}</button>`).join('');[...$(el).children].forEach((b,i)=>b.onclick=()=>cb(items[i].v))}
function renderModal(){const t=TM[S.type];
 renderTypeChips();
 mChips('mDurs',DURS.filter(d=>d<150).map(d=>({v:d,l:fmtD(d)})),S.dur,'',v=>{S.dur=v;$('mDurX').value='';$('mDurOk').textContent='';renderModal()});
 const recent=[...new Set([...NEWP,...[...E()].sort((a,b)=>b.date.localeCompare(a.date)).filter(e=>e.pid!=null&&(S.type=='supervision'?e.type=='supervision':e.type!='supervision')).map(e=>e.pid)])].slice(0,10);
 const isArch=id=>DB.personnes.find(x=>x.id==id)?.archive;
 for(let i=recent.length-1;i>=0;i--)if(isArch(recent[i])&&recent[i]!==S.pid)recent.splice(i,1);
 if(S.pid!=null&&!recent.includes(S.pid))recent.unshift(S.pid);
 MREC=recent;
 mChips('mPeople',recent.map(id=>({v:id,l:pname(id)})),S.pid,'',v=>{S.pid=S.pid===v?null:v;renderModal()});
 {const c=$('mCom'),lg=LONGCOM(S.type);if(!lg&&/\n/.test(c.value))c.value=c.value.replace(/\s*\n+\s*/g,' · ');
  c.rows=lg?3:1;c.placeholder=lg?"Qui, dans quel contexte, ce qui s'est dit, la suite…":'1 ligne : thème, déclic, pattern repéré…';fitTA(c)}
 mChips('mCdur',[1,2,3,6,9,12].map(n=>({v:n,l:n+' mois'})),S.cdur,'',v=>{S.cdur=v;renderModal()});
 $('mPB').classList.toggle('hide',!t.p);$('mCR').classList.toggle('hide',!t.cr);$('mProp').classList.toggle('hide',!t.prop);$('mInv').classList.toggle('hide',S.type!='invitation');$('mSup').classList.toggle('hide',S.type!='supervision');
 if(S.type=='supervision'){const d=+CFG().finances.supDefaut||0;$('mCout').placeholder=d?`Prix moyen : ${d} €`:'Montant €'}
 renderModalPd();
 const pool=S.type=='supervision'?supPool().length:0;$('mSupP').classList.toggle('hide',!pool);if(pool){$('mSupJ').onchange=()=>$('mSupL').classList.toggle('hide',!$('mSupJ').checked);renderSupPrep('mSupL',true)}
 seRender()}
/* bloc « pratique délibérée » de la saisie : actions, XP de pratique ou Facultés commerciales, remarques (chaque partie suit son module, voir pdForm) */
function renderModalPd(){const pdh=pdForm(S,S.type,S.dur);$('mAis').classList.toggle('hide',!pdh);$('mPD').innerHTML=pdh;bindPdForm($('mPD'),S,renderModalPd)}
/* 2.3.0 : recherche de personne dans la saisie (les boutons gardent les personnes récentes) */
const mPQcfg=()=>({input:1,boost:[...NEWP,...MREC],cur:S.pid,onPick:(id,created)=>{if(created)NEWP.unshift(id);S.pid=id;$('mPQ').value='';pkClose();renderModal()}});
$('mPQ').oninput=()=>{PK.i=0;if($('mPQ').value.trim())pkOpen($('mPQ'),mPQcfg());else pkClose()};
$('mPQ').onfocus=()=>{if($('mPQ').value.trim())pkOpen($('mPQ'),mPQcfg())};
/* « Ce qu'on a vu » : une ligne, ou plusieurs pour les types à notes longues (rencontre réseau) */
$('mCom').onkeydown=e=>{if(e.key=='Enter'&&!LONGCOM(S.type)){e.preventDefault()}};
$('mCom').oninput=()=>{const c=$('mCom');if(!LONGCOM(S.type)&&/\n/.test(c.value))c.value=c.value.replace(/\s*\n+\s*/g,' ');fitTA(c)};
['tCR','tSY','tNON'].forEach(i=>$(i).onclick=()=>$(i).classList.toggle('on'));
const openM=(ty,pid)=>{if(typeof ty=='string'&&TM[ty]){S.type=ty;S.dur=TM[ty].d}if(pid!=null&&pById(pid))S.pid=pById(pid).id;seReset();ntReset($('mNotesBar'),$('mNotes'),$('mNotesPv'));$('fDate').value=today();$('mPQ').value='';$('mDurX').value='';$('mDurOk').textContent='';S.xp={};S.fcom='';S.pa={};S.rem={};$('mSupJ').checked=true;$('mSupL').classList.remove('hide');renderModal();$('ov').classList.add('show')},closeM=()=>{pkClose();$('ov').classList.remove('show')};
$('openLog').onclick=()=>openM();$('closeLog').onclick=closeM;$('ov').onclick=e=>{if(e.target==$('ov'))closeM()};document.addEventListener('keydown',e=>{if(e.key=='Escape'){if($('askM').classList.contains('show'))askClose();else if($('cropM').classList.contains('show')){$('crClose').click()}else if($('vicDM').classList.contains('show'))$('vicDX').click();else if($('vicM').classList.contains('show'))$('vicX').click();else if($('pipeM').classList.contains('show'))$('pipeX').click();else if($('cel3').classList.contains('show'))$('c3ok')?.click();else if($('cel2').classList.contains('show'))$('c2ok')?.click();else if($('metM').classList.contains('show'))$('metX').click();else if($('coM').classList.contains('show'))$('coX').click();else if($('libM').classList.contains('show'))$('libX').click();else if($('pdeM').classList.contains('show'))$('pdeX').click();else if($('xprM').classList.contains('show'))$('xprX').click();else if($('xpqM').classList.contains('show'))$('xpqX').click();else if($('cmpM').classList.contains('show'))$('cmpX').click();else if($('cropM').classList.contains('show'))$('cropM').classList.remove('show');else if($('pfAvM').classList.contains('show'))pfAvMenu(false);else if($('pfM').classList.contains('show'))closeFiche();else closeM()}});
$('mSave').onclick=()=>{const t=TM[S.type];
 if(pReq(S.type)&&S.pid==null){toast('Choisis la personne : elle est obligatoire pour ce type de saisie');return}
 if(MOD('activite')&&isCom(S.type)&&fcMet()&&!(S.fcom||'').trim()){const f=fcMet();toast(`${f.l} : écris ce qui a été facile ou difficile`);const ta=$('mPD').querySelector('[data-fcom]');if(ta)ta.focus();return}
 if(MOD('competences')&&xpSum(S.xp)>Math.round((+S.dur||0)/10)*xpMult(S.type)&&!isCom(S.type)){toast('Plus d\'XP répartis que la saisie n\'en rapporte : retires-en');return}
 const e={id:nextId(E()),maj:new Date().toISOString(),date:$('fDate').value||today(),type:S.type,dur:S.dur,pid:t.p?S.pid:null,com:$('mCom').value.trim(),...($('mNotes').value.trim()?{notes:$('mNotes').value.trim()}:{}),
  cr:!!t.cr&&$('tCR').classList.contains('on'),syn:!!t.cr&&$('tSY').classList.contains('on')};
 if(isCom(S.type)?MOD('activite'):MOD('competences')){const x=xpClean(S,S.type,S.dur,false);if(x)e.xp=x;if(isCom(S.type)&&(S.fcom||'').trim())e.fcom=S.fcom.trim()}
 if(S.type=='supervision'){if($('mFree').checked){e.gratuit=true;e.cout=0}else if($('mCout').value!==''&&+$('mCout').value>0)e.cout=+$('mCout').value;$('mCout').value='';$('mFree').checked=false;$('mCout').disabled=false}
 if(S.type=='invitation'&&$('tNON').classList.contains('on'))e.non=true;$('tNON').classList.remove('on');
 if(t.prop){if(+$('mSea').value)e.seances=+$('mSea').value;$('mSea').value='';e.eur=+$('mEur').value||0;e.engagement_mois=S.cdur;e.statut='attente';$('mEur').value=''}
 {const c=cleanPd(S);if(c.pa)e.pa=c.pa;if(c.rem)e.rem=c.rem}
 let nsup=0;if(MOD('competences')&&S.type=='supervision'&&supPool().length&&$('mSupJ').checked)nsup=attachSup(e);
 E().push(e);seSave(e);$('mCom').value='';$('mNotes').value='';['tCR','tSY'].forEach(i=>$(i).classList.remove('on'));
 closeM();touch();renderAll();toast(`${t.l}${S.dur?' · '+fmtD(S.dur):''} enregistrée${nsup?` · ${nsup} remarque${nsup>1?'s':''} jointe${nsup>1?'s':''}`:''}`)};

