/* =========================================================
   SUIVI DES SÉANCES (4.2.0) : accords, engagements, pistes, auto-modélisation,
   notes d'entretien (titres, séparateurs, repliables), « Préparer la séance »,
   notes de supervision libres et archives (voir aussi renderSupPrep / attachSup)
   Données : DB.suivi = [{id,k,t,pid,eid,le,st,clos?,cid?,sup?,sid?,maj}] ; k = eng | piste | amel | diff | rea | note ;
   st = ouvert | fait | abandonne | exploree | laissee | vu | archive. Trame des accords : config.accords ;
   accords prévus pour la prochaine séance : p.accords ; accords de la séance : e.accords.
   ========================================================= */
const SUK=['eng','piste','amel','diff','rea','note'];
const SU=()=>DB.suivi||(DB.suivi=[]);
const suId=()=>'s'+Date.now().toString(36)+Math.random().toString(36).slice(2,7);
/* i18n-ok : trame proposée, donnée du carnet (créée dans la langue de l'interface) */
const accDef=()=>typeof LANG!=='undefined'&&LANG==='en'?"Session length and end time\nConfidentiality\nGoal of the session: what do you want to leave with?\nRoles: you choose the topic, I ask the questions\nAt the end: one concrete commitment"/* i18n-ok */
 :"Durée de la séance et heure de fin\nConfidentialité\nObjectif de la séance : qu'est-ce que tu veux en repartir ?\nRôles : tu choisis le sujet, je pose les questions\nEn fin de séance : un engagement concret";/* i18n-ok */
/* types de saisie avec suivi de séance : Séance par défaut, réglable par type (Paramètres › Suivi des séances) ; module ① */
const SUIVI=k=>{if(!MOD('coacher')||!TM[k]?.p)return false;const v=CFG().types[k]?.suivi;return v==null?k=='session':!!v};
const samePid=(a,b)=>a!=null&&b!=null&&String(a)===String(b);
const suOpen=(pid,k)=>SU().filter(x=>x.k==k&&samePid(x.pid,pid)&&x.st=='ouvert').sort((a,b)=>(a.le||'').localeCompare(b.le||'')||String(a.id).localeCompare(String(b.id)));
const seEntries=pid=>E().filter(e=>samePid(e.pid,pid)&&SUIVI(e.type)).sort(byDate);
const accFor=pid=>{const p=pById(pid);return p&&typeof p.accords=='string'?p.accords:(CFG().accords||'')};
/* nombre de séances passées depuis que l'élément est ouvert */
const suRep=x=>E().filter(e=>samePid(e.pid,x.pid)&&SUIVI(e.type)&&e.date>(x.le||'')&&String(e.id)!==String(x.eid)).length;
const SUST={eng:[['fait','Fait'],['abandonne','Abandonné']],piste:[['exploree','Explorée'],['laissee','Laissée']],amel:[['vu','Vu']]};
/* suppression d'une personne : ses engagements et pistes partent (registre supprimes.s) ; tes propres notes (auto-modélisation) restent, sans personne */
function suPerDel(D,pid,now){if(!Array.isArray(D.suivi))return;const S=D.supprimes||(D.supprimes={});S.s=S.s||{};
 D.suivi=D.suivi.filter(x=>{if(x.pid==null||String(x.pid)!==String(pid))return true;
  if(x.k=='eng'||x.k=='piste'){S.s[String(x.id)]=S.s[String(x.id)]||now||new Date().toISOString();return false}
  x.pid=null;x.psup=true;if(now)x.maj=now;return true})}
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
/* texte de note : insertion qui garde l'annulation native (Ctrl+Z) */
function ntIns(ta,s,a,b){ta.focus();if(a!=null)ta.setSelectionRange(a,b);if(!document.execCommand||!document.execCommand('insertText',false,s))ta.setRangeText(s,ta.selectionStart,ta.selectionEnd,'end');ta.dispatchEvent(new Event('input',{bubbles:true}))}
const ntLine=ta=>{const v=ta.value,s=ta.selectionStart,a=v.lastIndexOf('\n',s-1)+1,z=v.indexOf('\n',s);return{v,a,z:z<0?v.length:z}};
/* Tab / Maj+Tab : indenter / désindenter les lignes sélectionnées ; Entrée : garde l'indentation (et l'augmente sous un repliable) ; « > » en début de ligne → ▸ */
function ntKey(ev){const ta=ev.target;
 if(ev.key=='Tab'&&!ev.ctrlKey&&!ev.altKey&&!ev.metaKey){ev.preventDefault();const v=ta.value,s=ta.selectionStart,e2=ta.selectionEnd,a=v.lastIndexOf('\n',s-1)+1,zz=v.indexOf('\n',Math.max(s,e2-(e2>s&&v[e2-1]=='\n'?1:0))),z=zz<0?v.length:zz;
  const L=v.slice(a,z).split('\n'),N=L.map(l=>ev.shiftKey?l.replace(/^( {1,2}|\t)/,''):'  '+l).join('\n');if(N===v.slice(a,z))return;
  ntIns(ta,N,a,z);if(L.length>1)ta.setSelectionRange(a,a+N.length);return}
 if(ev.key=='Enter'&&!ev.shiftKey&&!ev.ctrlKey&&!ev.isComposing){const{v,a}=ntLine(ta),s=ta.selectionStart,l=v.slice(a,s),w=l.match(/^[ \t]*/)[0],t=l.trim();
  if(!w&&!/^[▸▾]\s*[^#\s]/.test(t))return;
  ev.preventDefault();if(!t&&w){ntIns(ta,'',a,s);return}/* ligne indentée vide : on remonte d'un niveau */
  ntIns(ta,'\n'+w+(/^[▸▾]\s*[^#\s]/.test(t)?'  ':''))}}
function ntInput(ev){const ta=ev.target,s=ta.selectionStart;if(ev.inputType!='insertText'||ev.data!==' ')return;const{v,a}=ntLine(ta);
 if(/^[ \t]*> $/.test(v.slice(a,s))){const w=v.slice(a,s).match(/^[ \t]*/)[0];ntIns(ta,w+'▸ ',a,s)}}
/* barre d'outils : séparateur, titre (# → ## → ### → rien), repliable (▸ ajouté / retiré), aperçu, grand écran */
const ntBarH=()=>`<div class="ntbar"><button type="button" data-nt="sep" title="Ligne de séparation (---)">― Séparateur</button><button type="button" data-nt="hd" title="Titre : # puis ## puis ###, puis texte normal"># Titre</button><button type="button" data-nt="tg" title="Repliable : ▸ en début de ligne ; le contenu se met en retrait (Tab)">▸ Repliable</button><span class="ntsp"></span><button type="button" data-nt="pv">Aperçu</button><button type="button" data-nt="big" title="Écrire en grand, avec l'aperçu à côté">⤢ Grand écran</button><button type="button" class="ntq" data-nt="help" title="Aide">?</button></div>`;
const NTHELP="--- : séparateur · # Titre, ## Sous-titre, ### Petit titre · ▸ Titre : repliable (replié), ▾ Titre : déplié ; son contenu se met en retrait avec Tab · ▸ # Titre : titre repliable, jusqu'au titre suivant de même niveau ou au séparateur · - liste · **gras** · « > » puis espace en début de ligne donne ▸ · Échap puis Tab pour quitter le champ.";
function ntWire(bar,ta,pv){if(!bar||!ta)return;if(!ta.dataset.ntw){ta.dataset.ntw=1;ta.addEventListener('keydown',ntKey);ta.addEventListener('input',ntInput)}
 const lineOp=f=>{const{v,a,z}=ntLine(ta),l=v.slice(a,z),n=f(l);if(n!==l)ntIns(ta,n,a,z);ta.setSelectionRange(a+n.length,a+n.length)};
 bar.querySelectorAll('[data-nt]').forEach(b=>b.onclick=()=>{const k=b.dataset.nt;
  if(k=='sep'){const{v,a}=ntLine(ta);ntIns(ta,(ta.selectionStart>a&&v.slice(a,ta.selectionStart).trim()?'\n':'')+'---\n')}
  else if(k=='hd')lineOp(l=>{const m=l.match(/^([ \t]*(?:[▸▾]\s*)?)(#{0,3})\s*(.*)$/),n=m[2].length;return m[1]+(n>=3?'':'#'.repeat(n+1)+' ')+m[3]});
  else if(k=='tg')lineOp(l=>{const m=l.match(/^([ \t]*)([▸▾]\s*)?(.*)$/);return m[1]+(m[2]?'':'▸ ')+m[3]});
  else if(k=='pv'){if(!pv)return;const on=pv.classList.toggle('hide');ta.classList.toggle('hide',!on);b.classList.toggle('on',!on);b.textContent=on?'Aperçu':'Modifier';if(!on)pv.innerHTML=ta.value.trim()?notesHTML(ta.value):'<div class="hint" style="margin:0">Rien à afficher.</div>'}
  else if(k=='big')ntBig(ta);
  else if(k=='help')toast(NTHELP)})}
function ntReset(bar,ta,pv){if(pv){pv.classList.add('hide');pv.innerHTML=''}if(ta)ta.classList.remove('hide');const b=bar?.querySelector('[data-nt="pv"]');if(b){b.classList.remove('on');b.textContent='Aperçu'}}
/* grand écran : le texte à gauche, l'aperçu à droite ; « Terminé » recopie dans le champ d'origine */
let NTSRC=null;
function ntBig(ta){NTSRC=ta;const b=$('ntTa');b.value=ta.value;ntWire($('ntBar'),b,null);$('ntPv').innerHTML=notesHTML(b.value);$('ntM').classList.add('show');b.focus();b.setSelectionRange(ta.selectionStart,ta.selectionEnd)}
$('ntTa').addEventListener('input',()=>{$('ntPv').innerHTML=notesHTML($('ntTa').value)});
function ntDone(){if(!NTSRC)return;const ta=NTSRC;NTSRC=null;$('ntM').classList.remove('show');if(ta.value!==$('ntTa').value){ta.value=$('ntTa').value;ta.dispatchEvent(new Event('input',{bubbles:true}))}if(typeof fitTA=='function')fitTA(ta);ta.focus()}
$('ntOk').onclick=ntDone;$('ntX').onclick=ntDone;
$('mNotesBar').innerHTML=ntBarH();ntWire($('mNotesBar'),$('mNotes'),$('mNotesPv'));
$('ntBar').innerHTML=ntBarH();$('ntBar').querySelectorAll('[data-nt="pv"],[data-nt="big"]').forEach(b=>b.remove());

/* ---------- saisie d'une séance : accords, suivi, auto-modélisation ---------- */
const seNew=()=>({pid:undefined,acc:'',cl:{},keep:{},neng:[],npis:[],diff:'',dsup:true,amel:'',rea:'',rsup:false});
let SE=seNew();
function seReset(){SE=seNew()}
function seRender(){const box=$('mSea');if(!box)return;const on=SUIVI(S.type)&&S.pid!=null;box.classList.toggle('hide',!on);if(!on){box.innerHTML='';return}
 if(SE.pid!==S.pid){SE.pid=S.pid;SE.acc=accFor(S.pid);SE.cl={};SE.keep={}}
 const OE=suOpen(S.pid,'eng'),OP=suOpen(S.pid,'piste'),OA=suOpen(S.pid,'amel'),C2=MOD('competences');
 const seg=(x,k)=>`<span class="pdseg">${SUST[k].map(([v,l])=>`<b class="${SE.cl[x.id]===v?'on':''}" data-secl="${esc(x.id)}" data-v="${v}">${l}</b>`).join('')}</span>`;
 const row=(x,k)=>{const r=suRep(x);return `<div class="pdq"><span>${esc(x.t)}${r?` <small class="serep">reporté ${r} fois</small>`:''}</span>${seg(x,k)}</div>`};
 const nl=(arr,k,ph)=>arr.map((t,i)=>`<input class="fin sein" data-sen="${k}" data-i="${i}" value="${esc(t)}" placeholder="${ph}">`).join('');
 let h=`<div class="lab">Accords <span class="lab0">· dits ou prévus en début de séance</span></div><textarea class="fin pdta" data-se="acc" rows="2">${esc(SE.acc)}</textarea>`;
 if(OE.length||OP.length||OA.length){h+=`<div class="lab">Depuis la dernière séance <span class="lab0">· <button type="button" class="lnk0" data-seprep>Préparer la séance ›</button></span></div>`;
  if(OE.length)h+=`<div class="sesub">Engagements</div>`+OE.map(x=>row(x,'eng')).join('');
  if(OP.length)h+=`<div class="sesub">Pistes à explorer</div>`+OP.map(x=>row(x,'piste')).join('');
  if(OA.length)h+=`<div class="sesub">Pour moi · à améliorer</div>`+OA.map(x=>`<div class="pdq"><span>${esc(x.t)}</span><span class="pdseg"><b class="${SE.keep[x.id]?'on':''}" data-sekeep="${esc(x.id)}" title="Le garder pour la séance suivante">Garder</b></span></div>`).join('');
  h+=`<div class="hint" style="margin:4px 0 0">Sans réponse, un engagement ou une piste reste ouvert et revient à la séance suivante. « À améliorer » est considéré comme vu, sauf si tu le gardes.</div>`}
 h+=`<div class="lab">Engagements pris aujourd'hui</div>${nl(SE.neng,'neng',"Ce que la personne s'engage à faire…")}<button type="button" class="lnk0 addr" data-seadd="neng">+ Engagement</button>
  <div class="lab">Pistes à explorer</div>${nl(SE.npis,'npis','Un thème, une question à reprendre…')}<button type="button" class="lnk0 addr" data-seadd="npis">+ Piste</button>
  <div class="lab">Auto-modélisation <span class="lab0">· ma pratique pendant la séance</span></div>
  <div class="sesub">Réussite, essai, apprentissage</div><textarea class="fin pdta" data-se="rea" rows="2" placeholder="Ce qui s'est bien passé, ce que j'ai testé, ce que j'ai appris et veux retenir…">${esc(SE.rea)}</textarea>
  ${C2?`<label class="cb"><input type="checkbox" data-sesup="rsup" ${SE.rsup?'checked':''}><span>Retenir pour la prochaine supervision</span></label>`:''}
  <div class="sesub">Ce qui a été difficile</div><textarea class="fin pdta" data-se="diff" rows="2" placeholder="Où je me suis senti en difficulté…">${esc(SE.diff)}</textarea>
  ${C2?`<label class="cb"><input type="checkbox" data-sesup="dsup" ${SE.dsup?'checked':''}><span>Retenir pour la prochaine supervision</span></label>`:''}
  <div class="sesub">À améliorer la prochaine fois</div><textarea class="fin pdta" data-se="amel" rows="2" placeholder="Ce que je ferai autrement à la prochaine séance…">${esc(SE.amel)}</textarea>
  <div class="hint" style="margin:4px 0 0">Repris dans « Préparer la séance » de la prochaine séance avec cette personne.</div>`;
 box.innerHTML=h;
 box.querySelectorAll('[data-se]').forEach(t=>{fitTA(t);t.oninput=()=>{SE[t.dataset.se]=t.value;fitTA(t)}});
 box.querySelectorAll('[data-sesup]').forEach(c=>c.onchange=()=>{SE[c.dataset.sesup]=c.checked});
 box.querySelectorAll('[data-secl]').forEach(b=>b.onclick=()=>{const k=b.dataset.secl;if(SE.cl[k]===b.dataset.v)delete SE.cl[k];else SE.cl[k]=b.dataset.v;seRender()});
 box.querySelectorAll('[data-sekeep]').forEach(b=>b.onclick=()=>{const k=b.dataset.sekeep;SE.keep[k]=!SE.keep[k];seRender()});
 box.querySelectorAll('[data-sen]').forEach(i=>{i.oninput=()=>{SE[i.dataset.sen][+i.dataset.i]=i.value};
  i.onkeydown=ev=>{if(ev.key=='Enter'){ev.preventDefault();if(i.value.trim())seAdd(i.dataset.sen)}}});
 box.querySelectorAll('[data-seadd]').forEach(b=>b.onclick=()=>seAdd(b.dataset.seadd));
 const pr=box.querySelector('[data-seprep]');if(pr)pr.onclick=()=>openPrep(S.pid,true)}
function seAdd(k){const A=SE[k];if(A.length&&!A[A.length-1].trim()){seRender();$('mSea').querySelector(`[data-sen="${k}"][data-i="${A.length-1}"]`)?.focus();return}
 A.push('');seRender();$('mSea').querySelector(`[data-sen="${k}"][data-i="${A.length-1}"]`)?.focus()}
/* à l'enregistrement de la saisie e : accords, clôtures, nouveaux éléments ; rend le nombre d'éléments créés */
function seSave(e){if(!SUIVI(e.type)||e.pid==null||!samePid(SE.pid,e.pid))return 0;const now=new Date().toISOString(),p=pById(e.pid);let n=0;
 const acc=(SE.acc||'').replace(/\s+$/,'');if(acc.trim())e.accords=acc;
 if(p&&acc!==accFor(p.id)){p.accords=acc;p.maj=now}
 Object.entries(SE.cl).forEach(([id,st])=>{const x=SU().find(y=>String(y.id)===id);if(x&&x.st=='ouvert')suClose(x,st,e)});
 suOpen(e.pid,'amel').forEach(x=>{if(!SE.keep[x.id]&&String(x.eid)!==String(e.id))suClose(x,'vu',e)});
 const mk=(k,t,o)=>{t=String(t||'').trim();if(!t)return;SU().push({id:suId(),k,t,pid:e.pid,eid:e.id,le:e.date,st:'ouvert',...(o||{}),maj:now});n++};
 SE.neng.forEach(t=>mk('eng',t));SE.npis.forEach(t=>mk('piste',t));
 mk('rea',SE.rea,SE.rsup&&MOD('competences')?{sup:true}:null);mk('diff',SE.diff,SE.dsup&&MOD('competences')?{sup:true}:null);mk('amel',SE.amel);
 SE=seNew();return n}

/* ---------- « Préparer la séance » ---------- */
let PRS=null;
function openPrep(pid,fromLog){const p=pById(pid);if(!p)return;qFlag('prep');PRS={pid:p.id,fromLog:!!fromLog,all:false,add:null};renderPrep();$('prsM').classList.add('show');$('prsM').querySelector('.modal').scrollTop=0}
const closePrep=()=>{$('prsM').classList.remove('show');const f=PRS?.fromLog;PRS=null;if(f&&$('ov').classList.contains('show'))seRender();if($('pfM').classList.contains('show')&&PFID!=null)renderFiche();if(!$('today').classList.contains('hide'))renderToday()};
/* retours de supervision dont la remarque ou la note vient d'une saisie avec cette personne */
function prepRetours(pid){const R=[];E().forEach(s=>(s.retours||[]).forEach(x=>{if(!(x.t||'').trim())return;
  let src=null,lab='';if(x.si!=null){const it=SU().find(y=>String(y.id)===String(x.si));if(!it||!samePid(it.pid,pid))return;src=E().find(y=>String(y.id)===String(it.eid));lab=SULAB[it.k]||''}
  else{src=E().find(y=>String(y.id)===String(x.eid));if(!src||!samePid(src.pid,pid))return;const m=mById(x.mid);lab=m?.l||''}
  R.push({d:s.date,t:x.t,lab,src})}));return R.sort((a,b)=>b.d.localeCompare(a.d))}
const SUSTL={fait:'Fait',abandonne:'Abandonné',exploree:'Explorée',laissee:'Laissée',vu:'Vu'};
const SULAB={eng:'Engagement',piste:'Piste',amel:'À améliorer',diff:'Difficile',rea:'Réussite, essai, apprentissage',note:'Note libre'};
function renderPrep(){const p=pById(PRS?.pid);if(!p){$('prsM').classList.remove('show');PRS=null;return}
 const L=seEntries(p.id),last=L[L.length-1],OE=suOpen(p.id,'eng'),OP=suOpen(p.id,'piste'),OA=suOpen(p.id,'amel'),RE=last?SU().filter(x=>x.k=='rea'&&String(x.eid)===String(last.id)):[],RT=prepRetours(p.id);
 $('prsN').textContent=p.nom;$('prsS').textContent=L.length?`${pl(L.length,'séance')} · dernière le ${dShort(last.date)}`:'Première séance';/* i18n-ok : « {0} séance(s) · dernière le {1} » dans I18N_EN */
 const seg=(x,k)=>`<span class="pdseg">${SUST[k].map(([v,l])=>`<b data-prcl="${esc(x.id)}" data-v="${v}">${l}</b>`).join('')}</span>`;
 const row=(x,k)=>{const r=suRep(x);return `<div class="pdq"><span>${esc(x.t)}<small class="sele">${x.le?`<span>le ${dShort(x.le)}</span>`:''}${r?` <span class="serep">reporté ${r} fois</span>`:''}</small></span>${seg(x,k)}</div>`};
 const add=k=>PRS.add===k?`<div class="seadd"><input class="fin" data-pradd="${k}" placeholder="${k=='eng'?"Ce que la personne s'engage à faire…":'Un thème, une question à reprendre…'}"><button type="button" class="btn2" data-prok="${k}">Ajouter</button></div>`:`<button type="button" class="lnk0 addr" data-pradd0="${k}">${k=='eng'?'+ Engagement':'+ Piste'}</button>`;
 const N=[...L].reverse().find(e=>hasTxt(e.notes)||hasTxt(e.com)),RTs=PRS.all?RT:RT.slice(0,3);
 $('prsB').innerHTML=`<div class="lab">Accords <span class="lab0">· prévus pour cette séance</span>${(CFG().accords||'')!==accFor(p.id)?` <button type="button" class="lnk0" data-pracc0>Reprendre la trame</button>`:''}</div>
  <textarea class="fin pdta prsacc" data-pracc rows="3" placeholder="Ce que tu rappelles en début de séance…">${esc(accFor(p.id))}</textarea>
  <div class="lab">Engagements</div>${OE.map(x=>row(x,'eng')).join('')||'<div class="hint" style="margin:0">Aucun engagement ouvert.</div>'}${add('eng')}
  <div class="lab">Pistes à explorer</div>${OP.map(x=>row(x,'piste')).join('')||'<div class="hint" style="margin:0">Aucune piste ouverte.</div>'}${add('piste')}
  ${OA.length||RE.length?`<div class="lab">Pour moi <span class="lab0">· venu de mon auto-modélisation</span></div>${OA.map(x=>`<div class="pdq"><span><b class="sek">À améliorer</b> ${esc(x.t)}</span>${seg(x,'amel')}</div>`).join('')}${RE.map(x=>`<div class="pdq"><span><b class="sek ok">Réussite</b> ${esc(x.t)}</span></div>`).join('')}`:''}
  ${RT.length?`<div class="lab">Retours de supervision liés à cette personne</div>${RTs.map(x=>`<div class="pdq"><span>« ${esc(x.t)} »<small class="sele"><span>supervision du ${dShort(x.d)}</span>${x.lab?` · <span>${esc(x.lab)}</span>`:''}${x.src?` · <span>séance du ${dShort(x.src.date)}</span>`:''}</small></span></div>`).join('')}${RT.length>3?`<button type="button" class="lnk0" data-prall>${PRS.all?'Voir moins':`Voir les ${RT.length} retours`}</button>`:''}`:''}
  ${N?`<div class="lab">Dernières notes <span class="lab0">· ${dShort(N.date)}</span></div>${hasTxt(N.com)?`<div class="prscom">${esc(N.com)}</div>`:''}${hasTxt(N.notes)?notesHTML(N.notes):''}`:''}
  <div class="prsft"><button type="button" class="cta" style="margin:0" data-prgo>${PRS.fromLog?'Revenir à la saisie':'Commencer la saisie de la séance'}</button><button type="button" class="btn2" data-prx>Fermer</button></div>`;
 const B=$('prsB'),now=()=>new Date().toISOString();
 const ta=B.querySelector('[data-pracc]');fitTA(ta);ta.oninput=()=>{fitTA(ta);p.accords=ta.value;p.maj=now();touch()};
 ta.onblur=()=>renderPrep();
 B.querySelector('[data-pracc0]')?.addEventListener('click',()=>{delete p.accords;p.maj=now();touch();renderPrep()});
 B.querySelectorAll('[data-prcl]').forEach(b=>b.onclick=()=>{const x=SU().find(y=>String(y.id)===b.dataset.prcl);if(!x)return;suClose(x,b.dataset.v,null);touch();renderPrep();
  toast('Élément clos','Annuler',()=>{x.st='ouvert';delete x.clos;delete x.cid;x.maj=now();touch();if(PRS)renderPrep()})});
 B.querySelectorAll('[data-pradd0]').forEach(b=>b.onclick=()=>{PRS.add=b.dataset.pradd0;renderPrep();B.querySelector('[data-pradd]')?.focus()});
 const put=k=>{const i=B.querySelector(`[data-pradd="${k}"]`),t=(i?.value||'').trim();if(!t){PRS.add=null;renderPrep();return}
  SU().push({id:suId(),k,t,pid:p.id,eid:null,le:today(),st:'ouvert',maj:now()});touch();renderPrep();B.querySelector(`[data-pradd="${k}"]`)?.focus()};
 B.querySelectorAll('[data-prok]').forEach(b=>b.onclick=()=>put(b.dataset.prok));
 B.querySelectorAll('[data-pradd]').forEach(i=>i.onkeydown=ev=>{if(ev.key=='Enter'){ev.preventDefault();put(i.dataset.pradd)}if(ev.key=='Escape'){ev.preventDefault();ev.stopPropagation();PRS.add=null;renderPrep()}});
 B.querySelector('[data-prall]')?.addEventListener('click',()=>{PRS.all=!PRS.all;renderPrep()});
 B.querySelector('[data-prx]').onclick=closePrep;
 B.querySelector('[data-prgo]').onclick=()=>{const f=PRS.fromLog,pid=p.id,ty=L.length?L[L.length-1].type:'session';closePrep();if(f)return;if($('pfM').classList.contains('show'))closeFiche();openM(ty,pid)}}
$('prsX').onclick=closePrep;$('prsM').onclick=e=>{if(e.target==$('prsM'))closePrep()};
/* Échap : d'abord le grand écran des notes, puis « Préparer la séance » (avant les autres fenêtres) */
document.addEventListener('keydown',e=>{if(e.key!='Escape')return;
 if($('ntM').classList.contains('show')){e.preventDefault();e.stopImmediatePropagation();ntDone();return}
 if($('prsM').classList.contains('show')){e.preventDefault();e.stopImmediatePropagation();closePrep()}},true);
/* bouton de la fiche personne : personne qui a déjà eu une séance suivie, ou client en cours */
function prsBtn(p){const b=$('pfPrep');if(!b)return;const on=!!p&&MOD('coacher')&&!p.archive&&(seEntries(p.id).length>0||stageOf(p)=='client');b.classList.toggle('hide',!on);if(on)b.onclick=()=>openPrep(p.id)}
/* 4.3.1 : fiche personne, onglet Situation : engagements et pistes encore ouverts (lecture seule, même pour une personne archivée) */
function renderFicheSu(p){const b=$('pfSuC');if(!b)return;const L=MOD('coacher')?[...suOpen(p.id,'eng'),...suOpen(p.id,'piste')]:[];b.classList.toggle('hide',!L.length);
 b.innerHTML=L.length?`<div class="pflab2">Engagements et pistes ouverts</div>`+L.map(x=>`<div class="pdq"><span><b class="sek">${SULAB[x.k]}</b> <span data-noi18n>${esc(x.t)}</span>${x.le?`<small class="sele">le ${dShort(x.le)}</small>`:''}</span></div>`).join(''):''}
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
 b.innerHTML=`<div class="field"><label>Trame des accords</label><div><div class="hint" style="margin:0 0 6px">Ce que tu rappelles en début de séance. Elle pré-remplit les accords d'une personne ; tu les ajustes ensuite dans « Préparer la séance » ou dans la saisie.</div>
  <textarea class="fin pdta" id="setAcc" rows="4">${esc(C.accords||'')}</textarea>${C.accords!==accDef()?'<button type="button" class="lnk0 addr" id="setAcc0" style="margin-left:0">Reprendre la trame proposée</button>':''}</div></div>
  <div class="field"><label>Types de saisie avec suivi de séance</label><div><div class="hint" style="margin:0 0 6px">Accords, engagements, pistes à explorer et auto-modélisation dans la saisie.</div>
  <div class="chips">${TP.map(t=>`<label class="cb" style="margin:0 14px 4px 0"><input type="checkbox" data-sst="${esc(t.k)}" ${SUIVI(t.k)?'checked':''}><span>${esc(t.l)}</span></label>`).join('')}</div></div></div>`;
 const ta=$('setAcc');fitTA(ta);ta.oninput=()=>{fitTA(ta);C.accords=ta.value;touch()};ta.onblur=()=>{renderSetSea();foldSums()};
 $('setAcc0')?.addEventListener('click',()=>{C.accords=accDef();touch();renderSetSea()});
 b.querySelectorAll('[data-sst]').forEach(c=>c.onchange=()=>{const k=c.dataset.sst;C.types[k]=C.types[k]||{};C.types[k].suivi=c.checked;touch();foldSums()})}

