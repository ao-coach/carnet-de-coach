/* =========================================================
   ANNUAIRE DES PROFESSIONNELS (4.3.0) : onglet « Pro » de la fiche, orientations,
   vue Annuaire de Personnes (« Vers qui orienter ? »), vues Thématique et Métier du Réseau.
   Données :
   - p.pro = {on, quoi, met:[], app:[], th:[], aff:{a,c,p} (0 à 5), why} : fiche pro de la personne
     (on = dans l'annuaire ; décocher garde le reste) ;
   - DB.orient = [{id, date, sens:'env'|'recu', pro:pid, qui:pid|null, lib, th, com, maj}] : cartes d'orientation,
     registre de suppression supprimes.o. Une orientation reçue pour une personne qui a une fiche,
     c'est aussi son « recommandé·e par » : comptée une seule fois.
   Ajouts seulement : une version antérieure lit le carnet et garde ces champs (version_schema inchangé).
   ========================================================= */
const PROK=['met','app','th'];
const PROL={met:'Métiers',app:'Approches',th:'Thématiques'},PRO1={met:'métier',app:'approche',th:'thématique'};
const PROAX=[['a',"Approche de l'accompagnement"],['c','Complémentarité avec moi'],['p','Affinité personnelle']];
const isPro=p=>!!(p&&p.pro&&p.pro.on);
/* normalisation (migration, fusion) : listes en étiquettes sans « ; » ni « , », affinités entières de 0 à 5 */
function proNorm(p){const P=p.pro;if(P==null)return;if(typeof P!='object'||Array.isArray(P)){delete p.pro;return}
 P.on=!!P.on;['quoi','why'].forEach(k=>{if(P[k]==null)delete P[k];else P[k]=String(P[k])});
 PROK.forEach(k=>{const L=prbSplit(P[k]);if(L.length)P[k]=L;else delete P[k]});
 const A=isObj(P.aff)?P.aff:{},o={};PROAX.forEach(([k])=>{const v=Math.max(0,Math.min(5,Math.round(+A[k]||0)));if(v)o[k]=v});
 if(Object.keys(o).length)P.aff=o;else delete P.aff}
function oriNorm(L,P){const ids=new Set((P||[]).map(p=>String(p.id))),seen=new Set();
 return(Array.isArray(L)?L:[]).filter(o=>o&&typeof o=='object'&&o.id!=null&&o.pro!=null&&ids.has(String(o.pro))&&/^\d{4}-\d\d-\d\d$/.test(String(o.date||''))&&!seen.has(String(o.id))&&seen.add(String(o.id)))
  .map(o=>{o.sens=o.sens=='recu'?'recu':'env';if(o.qui!=null&&(!ids.has(String(o.qui))||String(o.qui)===String(o.pro)))o.qui=null;
   ['lib','th','com'].forEach(k=>{if(o[k]==null||!String(o[k]).trim())delete o[k];else o[k]=String(o[k])});return o})}
function annMigrate(d){d.personnes.forEach(proNorm);d.supprimes.o=isObj(d.supprimes.o)?d.supprimes.o:{};
 d.orient=oriNorm(d.orient,d.personnes).filter(o=>!d.supprimes.o[String(o.id)])}
/* fusion : cartes réunies par identifiant (renumérotées si deux cartes différentes ont le même), personnes suivies
   dans leurs renumérotations ; une carte dont le professionnel a été supprimé disparaît, la personne orientée devient anonyme */
function annMerge(R,O,remap,sup,mergeList){const rm=v=>v!=null&&remap[v]!=null?remap[v]:v;
 R.orient=mergeList(Array.isArray(R.orient)?R.orient:[],(Array.isArray(O.orient)?O.orient:[]).map(o=>({...o,pro:rm(o.pro),qui:rm(o.qui)})),'o',
  (r,x)=>r.date===x.date&&r.sens===x.sens&&String(r.pro)===String(x.pro)&&String(r.qui??'')===String(x.qui??'')&&(r.lib||'')===(x.lib||''));
 R.orient=oriNorm(R.orient,R.personnes)}
/* orientations d'un professionnel : envoyées (cartes) et reçues (cartes + « recommandé·e par » ce pro, sans doublon) */
function oriOf(pid){const k=String(pid),C=(DB.orient||[]).filter(o=>String(o.pro)===k);
 const env=C.filter(o=>o.sens=='env'),rc=C.filter(o=>o.sens=='recu'),R=[],seen=new Set();
 rc.forEach(o=>{if(o.qui!=null)seen.add(String(o.qui));R.push({o,date:o.date,qui:o.qui})});
 DB.personnes.forEach(x=>{if(x.reco_par&&String(x.reco_par.pid)===k&&!seen.has(String(x.id)))R.push({o:null,date:pEntries(x.id)[0]?.date||'',qui:x.id,rp:1})});
 return{env,recu:R}}
/* toutes les orientations datées d'une année (indicateur) */
function oriYear(Y){let e=0,r=0;DB.personnes.filter(isPro).forEach(p=>{const O=oriOf(p.id);e+=O.env.filter(o=>!Y||o.date.startsWith(Y)).length;r+=O.recu.filter(x=>!Y||(x.date||'').startsWith(Y)).length});return{e,r}}
/* orientations vécues par une personne (repères de sa fiche) */
const oriFor=pid=>(DB.orient||[]).filter(o=>o.qui!=null&&String(o.qui)===String(pid));
/* valeurs déjà utilisées d'une liste (les plus fréquentes d'abord) ; les thématiques partagent le vocabulaire des problématiques */
function proVals(k){const m=new Map(),add=c=>{const f=fold(c);if(!m.has(f))m.set(f,{c,n:0});return m.get(f)};
 DB.personnes.forEach(p=>(p.pro?.[k]||[]).forEach(c=>add(c).n++));if(k=='th')DB.personnes.forEach(p=>prbOf(p).forEach(c=>add(c)));
 return[...m.values()].sort((a,b)=>b.n-a.n||byName(a.c,b.c))}
const affSum=p=>PROAX.reduce((s,[k])=>s+(+p.pro?.aff?.[k]||0),0);

/* ---------- choix d'une étiquette (métier, approche, thématique) : valeurs déjà utilisées, ou création ; « A; B » en ajoute plusieurs ---------- */
function tagOpen(anchor,k,mine,add){pkClose();const el=document.createElement('div');el.className='ppk';
 el.innerHTML=`<input class="fin ppq" placeholder="${k=='met'?'Chercher ou créer un métier…':k=='app'?'Chercher ou créer une approche…':'Chercher ou créer une thématique…'}" autocomplete="off" spellcheck="false"><div class="ppl"></div>`;document.body.appendChild(el);
 PK.el=el;PK.anchor=anchor;PK.cfg={};PK.inp=el.querySelector('.ppq');PK.items=[];PK.i=0;const inp=PK.inp;
 const pick=v=>{const V=proVals(k),L=prbSplit(v).map(x=>{const ex=V.find(c=>fold(c.c)===fold(x));return ex?ex.c:x});if(!L.length)return;pkClose();add(L)};
 const draw=()=>{const raw=inp.value.trim(),q=fold(raw.replace(/[;,]/g,' ')),M=new Set(mine().map(fold)),multi=/[;,]/.test(raw),V=proVals(k);
  const L=multi?[]:V.filter(c=>!M.has(fold(c.c))&&(!q||fold(c.c).includes(q))).slice(0,8),exact=q&&V.some(c=>fold(c.c)===q);
  PK.items=[...L.map(c=>c.c),...(q&&!exact?[raw]:[])];if(PK.i>=PK.items.length)PK.i=0;
  el.querySelector('.ppl').innerHTML=L.map((c,n)=>`<button type="button" class="ppi ${n==PK.i?'on':''}" data-n="${n}"><span>${esc(c.c)}</span><small>${c.n?pl(c.n,'pro'):'problématique'}</small></button>`).join('')
   +(q&&!exact?`<button type="button" class="ppi new ${L.length==PK.i?'on':''}" data-n="${L.length}"><span>${multi?'+ Ajouter':'+ Créer'}</span><span data-noi18n>« ${esc(prbSplit(raw).join(' » « '))} »</span></button>`:'')
   +(!PK.items.length?`<div class="ppe">${k=='met'?'Tape un métier : psychologue, hypnothérapeute, coach…':k=='app'?'Tape une approche : TCC, orienté solution, systémique…':'Tape une thématique : confiance en soi, burn-out…'}</div>`:'');
  el.querySelectorAll('.ppi').forEach(b=>{b.onpointerdown=e=>e.preventDefault();b.onclick=()=>pick(PK.items[+b.dataset.n])});pkPos()};
 inp.oninput=()=>{PK.i=0;draw()};
 inp.onkeydown=e=>{const n=PK.items.length;if(e.key=='ArrowDown'||e.key=='ArrowUp'){e.preventDefault();if(n){PK.i=(PK.i+(e.key=='ArrowDown'?1:-1)+n)%n;draw()}}
  else if(e.key=='Enter'){e.preventDefault();if(n)pick(PK.items[PK.i]);else pick(inp.value)}else if(e.key=='Escape'){e.preventDefault();e.stopPropagation();pkClose()}};
 draw();inp.focus()}
const proPill=(k,v,x)=>`<span class="crp prt-${k}">${esc(v)}${x?`<i data-tgx="${esc(v)}" title="Retirer">✕</i>`:''}</span>`;
const affDots=v=>`<span class="praffd">${[1,2,3,4,5].map(i=>`<i class="${i<=v?'on':''}"></i>`).join('')}</span>`;

/* ---------- onglet Pro de la fiche ---------- */
function renderFichePro(p,mk){const rf=()=>renderFichePro(p,mk),P=()=>p.pro||(p.pro={on:false}),on=isPro(p);
 $('pfPT').classList.toggle('on2',on);
 $('pfProOn').checked=on;$('pfProOn').onchange=e=>{P().on=e.target.checked;if(!e.target.checked&&!PROK.some(k=>p.pro[k]?.length)&&!p.pro.quoi&&!p.pro.why&&!p.pro.aff)delete p.pro;mk();rf()};
 $('pfProH').classList.toggle('hide',on);$('pfProB').classList.toggle('hide',!on);
 [['pfProQ','quoi'],['pfProW','why']].forEach(([id,k])=>{$(id).value=p.pro?.[k]||'';$(id).oninput=e=>{const v=e.target.value;if(v.trim())P()[k]=v;else if(p.pro)delete p.pro[k];mk()}});
 PROK.forEach(k=>{const id={met:'pfProMet',app:'pfProApp',th:'pfProTh'}[k],L=p.pro?.[k]||[];
  $(id).innerHTML=L.map(v=>proPill(k,v,1)).join('')+`<button type="button" class="cradd" data-tga="${k}">+ ${PRO1[k]}</button>`;
  $(id).querySelectorAll('[data-tgx]').forEach(i=>i.onclick=()=>{const R=L.filter(v=>v!==i.dataset.tgx);if(R.length)p.pro[k]=R;else delete p.pro[k];mk();rf()});
  $(id).querySelector('[data-tga]').onclick=e=>tagOpen(e.currentTarget,k,()=>p.pro?.[k]||[],add=>{P()[k]=prbSplit([...(p.pro[k]||[]),...add]);mk();rf()})});
 $('pfProAff').innerHTML=PROAX.map(([k,l])=>{const v=+p.pro?.aff?.[k]||0;return `<div class="praffr"><span>${l}</span><span class="praffb" role="group">${[1,2,3,4,5].map(i=>`<button type="button" class="${i<=v?'on':''}" data-af="${k}" data-v="${i}" title="${i} / 5"></button>`).join('')}</span></div>`}).join('');
 $('pfProAff').querySelectorAll('[data-af]').forEach(b=>b.onclick=()=>{const A={...(P().aff||{})},k=b.dataset.af,v=+b.dataset.v;if(+A[k]===v)delete A[k];else A[k]=v;if(Object.keys(A).length)p.pro.aff=A;else delete p.pro.aff;mk();rf()});
 /* orientations avec ce professionnel */
 const O=oriOf(p.id),n=O.env.length+O.recu.length;$('pfProO').classList.toggle('hide',!on&&!n);
 const L=[...O.env.map(o=>({o,date:o.date,qui:o.qui,s:'env'})),...O.recu.map(x=>({...x,s:'recu'}))].sort((a,b)=>(b.date||'').localeCompare(a.date||''));
 $('pfOri').innerHTML=`<div class="oric"><div><b>${O.env.length}</b>${O.env.length>1?'envoyées':'envoyée'}</div><div><b>${O.recu.length}</b>${O.recu.length>1?'reçues':'reçue'}</div>
  <div class="orib"><button type="button" class="btn2" data-on="env">→ J'ai orienté quelqu'un vers ${esc(netFirst(p))}</button><button type="button" class="btn2" data-on="recu">← ${esc(netFirst(p))} m'a envoyé quelqu'un</button></div></div>`
  +L.map(x=>{const q=x.qui!=null?pById(x.qui):null,who=q?esc(q.nom):x.o?.lib?esc(x.o.lib):'<i>anonyme</i>';
   return `<button type="button" class="oril ${x.s}" ${x.o?`data-oe="${esc(x.o.id)}"`:`data-og="${esc(x.qui)}"`}><span class="s">${x.s=='env'?'→':'←'}</span><b>${x.date?dShort(x.date):'—'}</b><span>${who}${x.o?.th?` · <span class="crp prt-th">${esc(x.o.th)}</span>`:''}${x.o?.com?` <small>· ${esc(x.o.com)}</small>`:''}${x.rp?' <small>· recommandé·e par cette personne</small>':''}</span></button>`}).join('');
 $('pfOri').querySelectorAll('[data-on]').forEach(b=>b.onclick=()=>oriOpen({sens:b.dataset.on,pro:p.id},renderFiche));
 $('pfOri').querySelectorAll('[data-oe]').forEach(b=>b.onclick=()=>{const o=DB.orient.find(x=>String(x.id)===b.dataset.oe);if(o)oriOpen(o,renderFiche)});
 $('pfOri').querySelectorAll('[data-og]').forEach(b=>b.onclick=()=>openFiche(b.dataset.og));
 /* orientations vécues par cette personne (onglet Situation) */
 const C=oriFor(p.id).sort((a,b)=>b.date.localeCompare(a.date)),showC=!isPro(p)||C.length;$('pfOriC').classList.toggle('hide',!showC);
 if(showC){$('pfOriC').innerHTML=`<div class="pflab2">Orientations</div>`+C.map(o=>{const r=pById(o.pro);return `<button type="button" class="oril ${o.sens}" data-oe="${esc(o.id)}"><span class="s">${o.sens=='env'?'→':'←'}</span><b>${dShort(o.date)}</b><span>${o.sens=='env'?'Orienté·e vers':'Envoyé·e par'} ${esc(r?.nom||'?')}${o.th?` · <span class="crp prt-th">${esc(o.th)}</span>`:''}</span></button>`}).join('')
  +`<div class="orib"><button type="button" class="btn2" id="pfOriFind">Vers qui orienter ?</button><button type="button" class="lnk0" id="pfOriAdd">+ Noter une orientation</button></div>`;
  $('pfOriC').querySelectorAll('[data-oe]').forEach(b=>b.onclick=()=>{const o=DB.orient.find(x=>String(x.id)===b.dataset.oe);if(o)oriOpen(o,renderFiche)});
  $('pfOriAdd').onclick=()=>oriOpen({sens:'env',qui:p.id},renderFiche);
  $('pfOriFind').onclick=()=>annFind(p);}}

/* ---------- carte d'orientation ---------- */
const ORI={o:null,d:null,after:null};
function oriOpen(o,after){pkClose();const isNew=!o.id;ORI.o=isNew?null:o;ORI.after=after;
 ORI.d={sens:o.sens||'env',date:o.date||today(),pro:o.pro??null,qui:o.qui??null,lib:o.lib||'',th:o.th||'',com:o.com||''};
 $('oriDel').classList.toggle('hide',isNew);$('oriD').value=ORI.d.date;$('oriL').value=ORI.d.lib;$('oriTh').value=ORI.d.th;$('oriC').value=ORI.d.com;
 oriDraw();$('oriM').classList.add('show')}
function oriPerson(box,key,ph,boost){const d=ORI.d,v=d[key]!=null?pById(d[key]):null;
 if(v){box.innerHTML=`<span class="rpv">${avatar(v,26)}<span class="nm">${esc(v.nom)}</span><i data-x title="Retirer">✕</i></span>`;box.querySelector('[data-x]').onclick=()=>{d[key]=null;oriDraw()};return}
 box.innerHTML=`<input class="fin" placeholder="${ph}" autocomplete="off">`;const q=box.querySelector('input');
 const cfg=()=>({input:1,cur:null,boost:boost(),onPick:id=>{const o=key=='pro'?d.qui:d.pro;if(o!=null&&String(o)===String(id)){toast('Choisis une autre personne');return}d[key]=id;oriDraw()}});
 q.oninput=()=>{PK.i=0;if(q.value.trim())pkOpen(q,cfg());else pkClose()};q.onfocus=()=>{if(q.value.trim())pkOpen(q,cfg())};q.onkeydown=e=>{if(PK.el&&PK.inp===q)pkKey(e)}}
function oriDraw(){const d=ORI.d,pro=d.pro!=null?pById(d.pro):null;
 $('oriT').textContent=d.sens=='env'?'J\'ai orienté quelqu\'un':'On m\'a envoyé quelqu\'un';
 $('oriPL').textContent=d.sens=='env'?'Vers quel professionnel':'Quel professionnel';
 $('oriS').querySelectorAll('[data-os]').forEach(b=>{b.classList.toggle('on',b.dataset.os==d.sens);b.onclick=()=>{d.sens=b.dataset.os;oriDraw()}});
 oriPerson($('oriP'),'pro','Rechercher un professionnel…',()=>DB.personnes.filter(isPro).map(p=>p.id));
 oriPerson($('oriQ'),'qui','Rechercher une personne…',()=>[]);$('oriL').classList.toggle('hide',d.qui!=null);
 const T=pro?.pro?.th||[];$('oriThS').innerHTML=T.filter(t=>fold(t)!==fold($('oriTh').value)).map(t=>`<button type="button" class="crp prt-th" data-ot="${esc(t)}">${esc(t)}</button>`).join('');
 $('oriThS').querySelectorAll('[data-ot]').forEach(b=>b.onclick=()=>{$('oriTh').value=b.dataset.ot;oriDraw()})}
function oriClose(){pkClose();$('oriM').classList.remove('show');ORI.o=ORI.d=null}
$('oriX').onclick=oriClose;$('oriM').onclick=e=>{if(e.target==$('oriM'))oriClose()};
$('oriOk').onclick=()=>{const d=ORI.d;if(!d)return;if(d.pro==null){toast('Choisis le professionnel');$('oriP').querySelector('input')?.focus();return}
 const date=$('oriD').value||today(),now=new Date().toISOString(),pro=pById(d.pro),o=ORI.o||{id:nextId(DB.orient=DB.orient||[])};
 Object.assign(o,{date,sens:d.sens,pro:d.pro,qui:d.qui,maj:now});
 [['lib',d.qui==null?$('oriL').value:''],['th',$('oriTh').value],['com',$('oriC').value]].forEach(([k,v])=>{v=String(v||'').replace(/\s+/g,' ').trim();if(v)o[k]=v;else delete o[k]});
 if(!ORI.o)DB.orient.push(o);
 /* le professionnel choisi rejoint l'annuaire ; une personne envoyée par lui est aussi « recommandée par » lui, si rien n'est encore noté */
 if(pro&&!isPro(pro)){pro.pro={...(pro.pro||{}),on:true};pro.maj=now;toast(`${pro.nom} rejoint ton annuaire`)}
 const q=d.qui!=null?pById(d.qui):null;if(d.sens=='recu'&&q&&!q.reco_par){q.reco_par={pid:d.pro,mode:'reco'};q.maj=now}
 touch();const after=ORI.after;oriClose();if(after)after()};
$('oriDel').onclick=()=>{const o=ORI.o;if(!o)return;const L=DB.orient,i=L.indexOf(o),after=ORI.after;if(i<0)return;L.splice(i,1);DB.supprimes.o=DB.supprimes.o||{};DB.supprimes.o[String(o.id)]=new Date().toISOString();touch();oriClose();if(after)after();
 toast('Orientation supprimée','Annuler',()=>{if(DB.orient.some(x=>String(x.id)===String(o.id)))return;DB.orient.splice(Math.min(i,DB.orient.length),0,o);delete DB.supprimes.o[String(o.id)];touch();if(after)after()})};

/* ---------- vue Annuaire de Personnes : « Vers qui orienter ? » ----------
   Filtres : au moins une valeur cochée dans chaque liste où l'on a coché (ou dans une liste, et entre les listes).
   Tri : thématiques cochées couvertes, puis affinités, puis nom. Les professionnels archivés n'y sont pas. */
const ANN={f:{th:new Set(),met:new Set(),app:new Set()},from:null};
function annList(){return DB.personnes.filter(p=>isPro(p)&&!p.archive)}
function renderAnn(){const P=annList(),q=fold(PF.q),F=ANN.f,from=ANN.from!=null?pById(ANN.from):null;if(!from)ANN.from=null;
 const has=(p,k,v)=>(p.pro[k]||[]).some(x=>fold(x)===v);
 const L=P.filter(p=>PROK.every(k=>!F[k].size||[...F[k]].some(v=>has(p,k,v)))&&(!q||fold([p.nom,p.titre,p.pro.quoi,p.pro.why,...PROK.flatMap(k=>p.pro[k]||[])].join(' ')).includes(q)))
  .map(p=>({p,m:[...F.th].filter(v=>has(p,'th',v)).length,a:affSum(p),O:oriOf(p.id)})).sort((a,b)=>b.m-a.m||b.a-a.a||byName(a.p.nom,b.p.nom));
 /* étiquettes proposées : celles des professionnels (les plus fréquentes d'abord), plus celles cochées */
 const chips=k=>{const V=proVals(k).filter(c=>c.n||F[k].has(fold(c.c)));if(!V.length)return'';
  return `<div class="chips annf"><span class="annl">${PROL[k]}</span>${V.map(c=>`<button class="chip ${F[k].has(fold(c.c))?'on':''}" data-af="${k}" data-v="${esc(fold(c.c))}">${esc(c.c)} <small>${c.n}</small></button>`).join('')}</div>`};
 const any=PROK.some(k=>F[k].size);
 $('ppAnn').innerHTML=!P.length?`<div class="empty">Ton annuaire est vide. Pour y ajouter quelqu'un, ouvre sa fiche, onglet <b>Pro</b>, et coche « Dans mon annuaire des professionnels ».</div>`
  :(from?`<div class="annfrom">${avatar(from,26)}<span>Vers qui orienter <b>${esc(from.nom)}</b> ? Ses problématiques sont cochées.</span><button type="button" class="lnk" id="annFromX">Effacer</button></div>`:'')
  +PROK.map(chips).reverse().join('')+(any&&!from?`<button type="button" class="lnk annclr" id="annClr">Tout décocher</button>`:'')
  +`<div class="annn">${L.length===P.length?pl(P.length,'professionnel'):`${L.length} sur ${P.length}`}</div>`
  +(L.length?`<div class="annt">${L.map(({p,O})=>`<div class="annr" data-pf="${p.id}">
   <div class="annp">${avatar(p,38)}<div><div class="nm">${esc(p.nom)}</div>${p.pro.quoi||p.titre?`<div class="ti">${esc(p.pro.quoi||p.titre)}</div>`:''}</div></div>
   <div class="annc">${(p.pro.met||[]).map(v=>proPill('met',v)).join('')}${(p.pro.app||[]).map(v=>proPill('app',v)).join('')}</div>
   <div class="annc">${(p.pro.th||[]).map(v=>`<span class="crp prt-th ${F.th.has(fold(v))?'hit':''}">${esc(v)}</span>`).join('')}</div>
   <div class="anna" title="${PROAX.map(([k,l])=>`${l} : ${+p.pro.aff?.[k]||0} / 5`).join('\n')}">${PROAX.map(([k])=>affDots(+p.pro.aff?.[k]||0)).join('')}</div>
   <div class="anno" title="Orientations envoyées / reçues">→ ${O.env.length} · ← ${O.recu.length}</div>
   <button type="button" class="btn2" data-ao="${p.id}">→ Orienter</button></div>`).join('')}</div>`:`<div class="empty">Aucun professionnel pour ces critères.${any?' <button type="button" class="lnk" id="annAll">Voir tout l\'annuaire</button>':''}</div>`);
 $('ppAnn').querySelectorAll('[data-af]').forEach(b=>b.onclick=()=>{const S=F[b.dataset.af],v=b.dataset.v;S.has(v)?S.delete(v):S.add(v);renderAnn()});
 $('ppAnn').querySelectorAll('[data-pf]').forEach(r=>r.onclick=e=>{if(e.target.closest('button'))return;openFiche(r.dataset.pf,'pro')});
 $('ppAnn').querySelectorAll('[data-ao]').forEach(b=>b.onclick=()=>oriOpen({sens:'env',pro:pById(b.dataset.ao)?.id,qui:ANN.from},()=>{renderPeople()}));
 if($('annAll'))$('annAll').onclick=()=>{PROK.forEach(k=>F[k].clear());renderAnn()};
 if($('annClr'))$('annClr').onclick=()=>{PROK.forEach(k=>F[k].clear());renderAnn()};
 if($('annFromX'))$('annFromX').onclick=()=>{ANN.from=null;PROK.forEach(k=>F[k].clear());renderAnn()}}
/* depuis la fiche d'une personne : l'annuaire, ses problématiques cochées */
function annFind(p){PROK.forEach(k=>ANN.f[k].clear());prbOf(p).forEach(v=>ANN.f.th.add(fold(v)));ANN.from=p.id;PF.view='ann';PF.q='';$('ppQ').value='';closeFiche();goTab('people')}

/* ---------- Réseau, vues Thématique et Métier : panneau « Ce que montre ton annuaire » ----------
   Croisement thématique × métier, trous (problématiques de tes clients que personne ne couvre), orientations de l'année. */
function annSide(D){const A=D.P.filter(x=>!x.off),gl=new Map(D.G.map(g=>[g.k,g])),o=D.v=='th'?'met':'th';
 const G=k=>{const g=gl.get(k);return `<span class="crp" style="--c:${g.c}" data-g="${esc(k)}"${g.sans?'':' data-noi18n'}>${esc(g.l)}</span>`};
 const sec=(t,n,hint,body,empty)=>`<div class="nsec2"><h3>${t}${n?` <span class="cntb">${n}</span>`:''}</h3>${n?`<p class="nhint">${hint}</p><ul>${body}</ul>`:`<p class="nhint">${empty}</p>`}</div>`;
 const fil=NET.fil!=null&&gl.get(NET.fil)?`<div class="nfil"><span>Filtre</span>${G(NET.fil)}<button class="lnk" id="netFilX">Tout afficher</button></div>`:'';
 const GG=D.G.filter(g=>!g.sans).map(g=>{const m=g.m.filter(x=>!x.off),O=new Map();m.forEach(x=>(x.p.pro?.[o]||[]).forEach(v=>{const k=fold(v);if(!O.has(k))O.set(k,v)}));return{g,m,O:[...O.values()].sort(byName)}}).filter(z=>z.m.length);
 /* trous : problématiques des personnes suivies (hors professionnels et archivées) qu'aucune thématique de l'annuaire ne couvre */
 const cov=new Set(DB.personnes.filter(p=>isPro(p)&&!p.archive).flatMap(p=>(p.pro.th||[]).map(fold))),H=new Map();
 DB.personnes.filter(p=>!isPro(p)&&!p.archive).forEach(p=>prbOf(p).forEach(v=>{const k=fold(v);if(cov.has(k))return;if(!H.has(k))H.set(k,{v,n:0});H.get(k).n++}));
 const HL=[...H.values()].sort((a,b)=>b.n-a.n||byName(a.v,b.v)),Y=String(new Date().getFullYear()),X=oriYear(Y);
 return `<h2>Ce que montre ton annuaire</h2>${fil}<div class="nsum"><span>${pl(A.length,'professionnel')}</span><span>${GG.length} ${D.v=='th'?(GG.length>1?'thématiques':'thématique'):(GG.length>1?'métiers':'métier')}</span></div>`
  +sec(D.v=='th'?'Qui, par thématique':'Quoi, par métier',GG.length,D.v=='th'?'Les métiers présents sur chaque thématique : vers qui orienter, selon la demande.':'Les thématiques couvertes par chaque métier de ton annuaire.',
   GG.slice(0,8).map(z=>`<li>${G(z.g.k)} <span>${z.m.length>1?z.m.length+' pros':'1 pro'}</span>${z.O.length?`<span data-noi18n> : ${z.O.map(esc).join(', ')}</span>`:''}</li>`).join('')+(GG.length>8?`<li class="nmore">et ${GG.length-8} autres</li>`:''),
   D.v=='th'?"Aucune thématique pour l'instant : renseigne-les dans l'onglet Pro des fiches.":"Aucun métier pour l'instant : renseigne-les dans l'onglet Pro des fiches.")
  +sec("Trous de l'annuaire",HL.length,'Des problématiques de tes clients et contacts que personne de ton annuaire ne couvre.',
   HL.slice(0,6).map(h=>`<li><span class="crp prt-th" data-noi18n>${esc(h.v)}</span> <span>${h.n>1?h.n+' personnes':'1 personne'}</span></li>`).join('')+(HL.length>6?`<li class="nmore">et ${HL.length-6} autres</li>`:''),
   'Aucun trou : chaque problématique notée a au moins un professionnel.')
  +`<div class="nsec2"><h3>Orientations ${Y}</h3><p class="nhint"><b>${X.e}</b> ${X.e>1?'envoyées':'envoyée'} · <b>${X.r}</b> ${X.r>1?'reçues':'reçue'}</p></div>`}
