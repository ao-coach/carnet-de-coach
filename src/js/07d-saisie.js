/* =========================================================
   SAISIE EN ONGLETS (4.4.0) : une seule fiche pour créer, modifier et préparer.
   S = ce qui est saisi ; S.pers[id] = ce qui dépend de la personne (accords, focus, plan, ce qui a changé, engagements, pistes,
   modélisation globale) : changer de personne ne mélange jamais deux suivis. SF = état de la fenêtre :
   {mode: new | edit | prep, e: saisie modifiée, dr: brouillon, tab, …}. Rien n'est écrit dans les saisies avant « Enregistrer » ;
   le brouillon (DB.brouillons) passe par touch(), donc par l'enregistrement normal du carnet, chiffré s'il l'est.
   S.tx (4.5.0) : fichier des textes de la séance, son identifiant seulement ; en modification, c'est SF.e.tx.
   Ajouter un onglet : une ligne dans SFTABS, une <section class="sfp" data-p="p4"> et sa fonction de rendu.
   ========================================================= */
const SFTX=['acc','focus','plan','chg'],AMK=[['rea','Réussite, essai, apprentissage',"Ce qui s'est bien passé, ce que j'ai testé, ce que j'ai appris et veux retenir…"],['diff','Ce qui a été difficile','Où je me suis senti en difficulté…'],['amel','À améliorer la prochaine fois','Ce que je ferai autrement à la prochaine séance…']];
const sfBlank=(type,dur)=>({type:type||'session',date:today(),dur:dur??60,pid:null,psup:false,com:'',notes:'',cr:false,syn:false,eur:'',seances:'',cdur:3,statut:'attente',non:false,gratuit:false,cout:'',join:true,
 xp:{},pa:{},rem:{},fcom:'',ret:[],pers:{},foc:{},neng:[],npis:[],pend:{eng:'',pis:''},quiMoi:false,rea:[{t:'',sup:false}],diff:[{t:'',sup:true}],amel:[{t:''}],del:[],tx:null});
const S=sfBlank();let SF=null,NEWP=[],MREC=[],SFT=null,SFLAST='session';
const J1=x=>JSON.parse(JSON.stringify(x)),sfKey=pid=>pid==null?'':String(pid),flat1=t=>String(t||'').replace(/\s*\n+\s*/g,' ').trim();
const sfData=()=>{const o={...S};delete o._B;return J1(o)};
const sfFull=()=>SUIVI(S.type)&&S.pid!=null;
/* une seule page : annexe ; proposition : Facultés commerciales dans Saisie, pas d'onglet Débrief */
const sfOne=()=>S.type=='annexe';
const SFTABS=[
 {p:'p1',l:'Saisie',on:()=>SF.mode!='prep',draw:()=>sfDraw1()},
 {p:'p2',l:'Notes',on:()=>SF.mode=='prep'||!sfOne(),draw:()=>sfDraw2()},
 {p:'p3',l:'Débrief',on:()=>SF.mode!='prep'&&!sfOne()&&S.type!='proposition'&&(sfFull()||!!pdHTML()),draw:()=>sfDraw3()},
 /* 4.5.0 : textes gardés dans un fichier à part (07e-documents.js) */
 {p:'p4',l:'Résumé',on:()=>dxOn(),draw:()=>docTab('r')},
 {p:'p5',l:'Transcript',on:()=>dxOn(),draw:()=>docTab('t')}];

/* ---------- partie propre à la personne ---------- */
function ppNew(pid){const P={acc:'',focus:'',plan:'',chg:'',ej:{},pj:{},glob:null,gk:'',am:[],prep:null,pm:'',pb:null,o:{}},e=SF.e;
 if(SF.mode=='edit'){if(sfKey(pid)===sfKey(e.pid??null)){P.acc=e.accords||'';P.focus=e.focus||'';P.plan=e.plan||'';P.chg=e.chg||'';
   SU().forEach(x=>{const l=x.k=='eng'&&engLine(x,e.id);if(l)P.ej[x.id]={s:l.st,c:l.c||''};if(x.k=='piste'&&String(x.eid)!==String(e.id)&&x.cid!=null&&String(x.cid)===String(e.id))P.pj[x.id]=x.st})}
  SFTX.forEach(k=>P.o[k]=P[k]);return P}
 if(pid!=null){const p=pById(pid);if(p&&typeof p.accords=='string'&&p.accords!==(CFG().accords||''))P.acc=p.accords}
 SFTX.forEach(k=>P.o[k]=P[k]);if(pid!=null){ppAmel(P,pid);if(SF.mode=='new')ppPrep(P,pid)}return P}
/* « À améliorer » de la dernière séance : une ligne dans Focus à prévoir, une seule fois */
function ppAmel(P,pid){suOpen(pid,'amel').forEach(x=>{if(P.am.includes(x.id))return;P.am.push(x.id);const same=P.focus===P.o.focus,l='- '+flat1(x.t);if(focLines(P.focus).includes(flat1(x.t)))return;
  P.focus=P.focus.trim()?P.focus.replace(/\s+$/,'')+'\n'+l:l;if(same)P.o.focus=P.focus})}
/* la préparation gardée arrive dans la saisie ; si elle a changé depuis, ses ajouts complètent ce qui est déjà écrit */
function ppPrep(P,pid){const b=prepOfP(pid),Q=b&&b.d.pers&&b.d.pers[sfKey(pid)];if(!Q||P.pm===b.maj)return;const o=P.pb||P.o,am=P.focus===o.focus;
 SFTX.forEach(k=>{const n=Q[k]||'';if(P[k]===o[k]){P[k]=n;P.o[k]=n}else if(n.trim()&&n!==o[k]&&n!==P[k])P[k]=P[k].trim()?P[k]+'\n'+n:n});
 P.am=am?[...(Q.am||[])]:[...new Set([...P.am,...(Q.am||[])])];ppAmel(P,pid);P.pb=Object.fromEntries(SFTX.map(k=>[k,Q[k]||'']));
 P.ej={...(Q.ej||{}),...P.ej};P.pj={...(Q.pj||{}),...P.pj};if(P.glob==null&&Q.glob!=null){P.glob=Q.glob;P.gk=Q.gk}P.prep=b.id;P.pm=b.maj}
/* changement de personne : ce qui a été tapé suit la saisie, ce qui venait du suivi de l'autre personne reste chez elle */
function ppCarry(A,B){SFTX.forEach(k=>{const o=SF.mode=='edit'?'':A.o[k]||'';let t=A[k];if(t===o||!t.trim())return;if(o&&t.startsWith(o+'\n'))t=t.slice(o.length+1);A[k]=o;if(B[k]===t)return;B[k]=B[k].trim()?B[k]+'\n'+t:t})}
function sfP(){const k=sfKey(S.pid);if(!S.pers[k]){S.pers[k]=ppNew(S.pid);if(SF)SF.base[k]=JSON.stringify(S.pers[k])}return S.pers[k]}
const focLines=t=>[...new Set(String(t||'').split('\n').map(l=>l.replace(/^[\s▸▾#•-]+/,'').replace(/\*\*(.+?)\*\*/g,'$1').trim()).filter(Boolean))];

/* ---------- ouvrir, fermer ---------- */
function sfFromEntry(e){const it=k=>SU().filter(x=>x.k==k&&String(x.eid)===String(e.id)),d=sfBlank(e.type,e.dur);
 Object.assign(d,{date:e.date,dur:e.dur,pid:e.pid??null,psup:!!e.psup,com:e.com||'',notes:e.notes||'',cr:!!e.cr,syn:!!e.syn,eur:e.eur??'',seances:e.seances??'',cdur:e.engagement_mois||3,statut:e.statut||'attente',non:!!e.non,gratuit:!!e.gratuit,cout:+e.cout>0?e.cout:'',
  xp:{...(e.xp||{})},pa:{...(e.pa||{})},rem:J1(e.rem||{}),fcom:e.fcom||'',ret:J1(e.retours||[]),neng:it('eng').map(x=>({id:x.id,t:x.t,moi:!!x.moi})),npis:it('piste').map(x=>({id:x.id,t:x.t}))});
 AMK.forEach(([k])=>{const L=it(k).map(x=>({id:x.id,t:x.t,sup:!!x.sup}));if(L.length)d[k]=L});
 (e.foc||[]).forEach(f=>{d.foc[f.t]={r:f.r??null,c:f.c||'',k:!!f.k}});return d}
const sfSet=d=>{Object.keys(S).forEach(k=>delete S[k]);Object.assign(S,sfBlank(),J1(d))};
function sfOpen(mode,o){if(SF)closeM(true);pkClose();const b=o.dr||null;SF={mode,e:o.e||null,dr:b?b.id:null,tab:o.tab||(mode=='prep'?'p2':'p1'),refs:{},his:{},base:{},co:null,init:'',back:!!b};
 if(mode=='edit'){sfSet(sfFromEntry(SF.e));sfP();SF.init=JSON.stringify(sfData());SF.moved=!!b&&b.em!==(SF.e.maj||'')}
 else{const t=o.type&&TM[o.type]?o.type:TM[SFLAST]?SFLAST:T[0].k;sfSet(sfBlank(t,TM[t].d));if(o.pid!=null)S.pid=o.pid}
 const z=sfData();['type','date','dur','pid','psup','pers'].forEach(k=>delete z[k]);SF.blank=JSON.stringify(z);
 if(b){sfSet(b.d);Object.entries(S.pers).forEach(([k,P])=>{if(k===''||mode=='edit')return;const p=pById(k);if(!p)return;if(mode=='new')ppPrep(P,p.id);ppAmel(P,p.id)})}
 sfP();$('mPQ').value='';$('mDurX').value='';$('mDurOk').textContent='';ED.eGlob.dataset.v='';
 document.querySelectorAll('#ov .sec').forEach(s=>s.classList.remove('ferme'));['cAvant','gros','cApres'].forEach(i=>$(i).classList.remove('hide'));$('gros').className='gros';
 $('ov').classList.add('show');sfLoad();sfRender();document.querySelectorAll('#ov .sfp').forEach(p=>p.scrollTop=0)}
/* nouvelle saisie : reprend le brouillon en cours s'il y en a un pour cette demande */
const openM=(ty,pid)=>{const t=typeof ty=='string'&&TM[ty]?ty:null,p=pid!=null&&pById(pid)?pById(pid).id:null;
 const b=brLast(b=>b.k=='new'&&(!t||b.d.type===t)&&(p!=null?samePid(b.d.pid,p):!t||b.d.pid==null));sfOpen('new',b?{dr:b}:{type:t,pid:p})};
const SECTAB={infos:'p1',k:'p1',notes:'p2',se:'p2',xp:'p3'};
function openPdEdit(id,sec){const e=E().find(x=>String(x.id)===String(id));if(!e)return;sfOpen('edit',{e,tab:SECTAB[sec||'notes']||'p2',dr:brLast(b=>b.k=='edit'&&String(b.eid)===String(id))})}
function openPrep(pid){const p=pById(pid);if(!p)return;qFlag('prep');const L=suEntries(p.id),l=L[L.length-1];sfOpen('prep',{dr:prepOfP(p.id),pid:p.id,type:l?l.type:'session'})}
/* 4.3.1 : la fiche personne dessous est remise à jour à la même position, sans perdre une action en cours de frappe ; nfo : retour au titre cliqué.
   Rien n'est refait si rien n'a changé ; l'onglet Textes, lui, relit ses fichiers (ils changent sans passer par le carnet) */
function sfAfter(nfo){if(PFID!=null&&$('pfM').classList.contains('show')){if(RSTALE||PFTAB=='txt'){const m=$('pfM').querySelector('.modal'),y=m.scrollTop,a=$('pfANew').value,ad=$('pfADate').value;renderFiche();if(a){$('pfANew').value=a;$('pfADate').value=ad}m.scrollTop=y}nfBack(nfo)}
 if(RSTALE&&!$('today').classList.contains('hide'))renderToday()}
function sfHide(){pkClose();sfStop();docReset();$('ov').classList.remove('show');$('verM').classList.remove('show');SF=null;sfSet(sfBlank());/* rien ne reste à l'écran après la fermeture */
 Object.values(ED).forEach(x=>x.edLoad(''));['mCom','sfTh2'].forEach(i=>$(i).value='');['debB','lEngC','lEngN','lPis','verB','mRet','mPDin','mPropB'].forEach(i=>$(i).innerHTML='');document.querySelectorAll('#ov .ref').forEach(r=>r.innerHTML='')}
function closeM(quiet){if(!SF){$('ov').classList.remove('show');return}
 /* 4.5.0 : un texte en cours de frappe rejoint son fichier avant de fermer */
 if(docDirty()){const s=SF;if(quiet===true)docFlush();else{docFlush().then(ok=>{if(SF!==s)return;if(ok){closeM();if(!SF)toast('Texte gardé : rouvre la saisie pour l\'enregistrer')}else askBox({t:'Fermer sans garder ce texte ?',h:`<span>${txSay(DX?.werr)}.</span> <span>Copie ton texte avant de fermer : il n'est écrit nulle part.</span>`,ok:'Fermer quand même',no:'Revenir au texte'},()=>{Object.values(DOCS).forEach(o=>o.fl=o.val());closeM()})});return}}
 if(READONLY&&sfDirty()&&quiet!==true){askBox({t:'Quitter sans enregistrer ?',h:'Le carnet est en lecture seule : ce que tu as écrit ici sera perdu.',ok:'Quitter sans enregistrer',no:'Revenir à la fiche'},()=>{const n=SF?.nfo;sfHide();nfBack(n)});return}
 sfFlush();const kept=SF.dr,m=SF.mode,nfo=SF.nfo;sfHide();if(quiet===true)return;if(DB)sfAfter(nfo);
 if(kept)toast(m=='prep'?'Préparation gardée pour la prochaine séance':m=='edit'?'Modifications gardées en brouillon : rouvre la saisie pour les enregistrer':'Brouillon gardé : « Saisir » le reprend')}

/* ---------- brouillon ---------- */
function sfDirty(){if(!SF)return false;if(SF.mode=='edit')return JSON.stringify(sfData())!==SF.init;
 if(Object.entries(S.pers).some(([k,P])=>JSON.stringify(P)!==SF.base[k]))return true;if(SF.mode=='prep')return !!SF.dr;
 const z=sfData();['type','date','dur','pid','psup','pers'].forEach(k=>delete z[k]);return JSON.stringify(z)!==SF.blank}
const sfStop=()=>{clearTimeout(SFT);SFT=null};
/* au plus une écriture toutes les 8 s pendant la frappe : le fichier du carnet n'est pas réécrit (ni resynchronisé) à chaque pause */
function sfTouch(){if(!SF||SFT)return;SFT=setTimeout(()=>{SFT=null;if(!SF)return;sfFlush();SF.lf=Date.now();sfFoot()},Math.max(1200,(SF.lf||0)+8000-Date.now()))}
/* écrit le brouillon dans le carnet (enregistrement normal, chiffré avec lui) ; rend vrai si quelque chose a été écrit */
function sfFlush(){sfStop();if(!SF||!DB||READONLY)return false;
 if(!sfDirty()){if(!SF.dr)return false;brDel(SF.dr);SF.dr=null;touch();return true}
 const d=sfData(),b=brGet(SF.dr),now=new Date().toISOString();if(b&&JSON.stringify(b.d)===JSON.stringify(d))return false;
 const v={k:SF.mode,pid:S.pid,eid:SF.e?SF.e.id:null,type:S.type,maj:now,d,...(SF.e?{em:SF.e.maj||''}:{})};
 if(b)Object.assign(b,v);else{SF.dr='b'+suId();BRS().push({id:SF.dr,...v})}touch();return true}
document.addEventListener('visibilitychange',()=>{if(document.visibilityState=='hidden'&&SF&&sfFlush()){clearTimeout(saveT);persist()}});
addEventListener('beforeunload',ev=>{if(!SF)return;if(sfFlush()){clearTimeout(saveT);persist();ev.preventDefault();ev.returnValue=''}else if(READONLY&&sfDirty()){ev.preventDefault();ev.returnValue=''}});
function sfDrop(){const m=SF.mode;askBox({t:m=='edit'?'Annuler tes modifications ?':m=='prep'?'Effacer cette préparation ?':'Effacer ce brouillon ?',h:m=='edit'?'La saisie revient à sa version enregistrée.':'Ce que tu as écrit ici sera perdu.',ok:m=='edit'?'Annuler mes modifications':'Effacer',no:'Garder'},()=>{
  const e=SF.e,t=S.type,p=S.pid,tab=SF.tab,nfo=SF.nfo;if(m=='edit')docUndo();else txDrop(DB,S.tx);brDel(SF.dr);touch();sfHide();if(m=='edit'){if(E().includes(e)){sfOpen('edit',{e,tab});SF.nfo=nfo}else sfAfter()}else if(m=='new')sfOpen('new',{type:t,pid:p});else sfAfter()})}

/* ---------- éditeurs ---------- */
const ED={};
[['eAcc','acc','Le cadre de cette séance…'],['eFoc','focus','Ce à quoi tu veux faire attention…'],['ePlan','plan',"Ce que tu prévois d'aborder…"],['eChg','chg','Ce qui est différent depuis la dernière fois, avec ses mots…']].forEach(([id,k,ph])=>{ED[id]=edSetup($(id),{ph,onChange:()=>{if(!SF)return;sfP()[k]=ED[id].edValue();sfTouch()}})});
ED.eNot=edSetup($('eNot'),{ph:'Écris ici. Essaie : « # » puis espace, « > » puis espace, « --- »',onChange:()=>{if(!SF||SF.mode=='prep')return;S.notes=ED.eNot.edValue();sfTouch()}});
ED.eGlob=edSetup($('eGlob'),{ph:'Ce qui reste vrai d\'une séance à l\'autre : fil rouge, croyances, vocabulaire…',onChange:()=>{if(!SF)return;const P=sfP();P.glob=ED.eGlob.edValue();if(!P.gk)P.gk=gKey(S.pid);sfTouch()}});
edBar($('oNot'),ED.eNot);edBar($('oGlob'),ED.eGlob);
const gKey=pid=>{const c=globCur(pid);return c?c.id+'|'+c.maj:'-'};
/* recharge les éditeurs depuis S (ouverture, changement de personne) */
function sfLoad(){const P=sfP(),pr=SF.mode=='prep';ED.eAcc.edLoad(P.acc);ED.eFoc.edLoad(P.focus);ED.ePlan.edLoad(P.plan);ED.eChg.edLoad(P.chg);
 if(pr){const e=sfDern();ED.eNot.edLoad(e?dernTxt(e):'')}else ED.eNot.edLoad(S.notes);ED.eNot.edRO(pr);sfGlob()}
const sfDern=()=>[...suEntries(S.pid)].reverse().find(e=>(!SF.e||(String(e.id)!==String(SF.e.id)&&e.date<=SF.e.date))&&(hasTxt(e.notes)||hasTxt(e.com)))||null;
const dernTxt=e=>[hasTxt(e.com)?'# '+flat1(e.com):'',hasTxt(e.notes)?e.notes:''].filter(Boolean).join('\n');
function sfGlob(){const P=sfP(),pid=S.pid,g=$('nGlob');let t='',ro=false,m='';if(pid!=null){const c=globCur(pid);
  if(SF.mode=='edit'&&!globEditable(pid,SF.e)){ro=true;const v=globAt(pid,SF.e);t=v?v.t:'';m=v?`En lecture : version du ${dShort(v.d)}. La version actuelle se modifie dans la dernière séance ou dans une nouvelle.`:"En lecture : pas encore de modélisation globale à cette date. Elle s'écrit dans la dernière séance ou dans une nouvelle."}
  else{t=P.glob!=null?P.glob:c?c.t:'';if(P.glob!=null&&P.gk&&P.gk!==gKey(pid)&&foldless(P.glob)!==foldless(c?.t))m='Une version plus récente a été enregistrée depuis ce brouillon : compare avec « Versions » avant d\'enregistrer.'}}
 ED.eGlob.edLoad(t);ED.eGlob.edRO(ro);$('oGlob').classList.toggle('hide',ro);g.classList.toggle('hide',!m);g.textContent=m}

/* ---------- rendu commun ---------- */
function sfType(k){if(!SF||!TM[k])return;S.type=k;if(SF.mode!='edit')S.dur=TM[k].d;sfRender();if(SF.mode=='edit')sfOverMsg();sfTouch()}
function sfPid(pid){if(sfKey(pid)===sfKey(S.pid)&&!(S.psup&&pid==null))return;const A=S.pers[sfKey(S.pid)],q=S.pid;
 const go=()=>{S.pid=pid;if(pid!=null)S.psup=false;const B=sfP();if(A&&A!==B)ppCarry(A,B);sfLoad();sfRender();sfTouch()};
 if(A&&q!=null&&A.glob!=null&&foldless(A.glob)!==foldless(globCur(q)?.t))askBox({t:'Changer de personne ?',h:`Tu as modifié la modélisation globale de <b data-noi18n>${esc(pname(q))}</b>. <span>Elle ne suit pas : elle restera dans le brouillon et ne sera pas enregistrée avec cette saisie.</span>`,ok:'Changer',no:'Revenir'},go);else go()}
function sfHead(){const t=TM[S.type]||{l:S.type},pr=SF.mode=='prep',n=S.pid!=null?pname(S.pid):'',N=S.type=='session'&&S.pid!=null?E().filter(e=>e.type=='session'&&samePid(e.pid,S.pid)&&(!SF.e||String(e.id)!==String(SF.e.id))&&(e.date<S.date||(e.date===S.date&&(!SF.e||+e.id<+SF.e.id)))).length+1:0;
 const nth=N?(N==1?'1re séance':`${N}e séance`):'';
 $('sfT').textContent=pr?'Préparer la séance':n?`${t.l} avec ${n}`:t.l;
 $('sfS').innerHTML=(pr?[`<span data-noi18n>${esc(n)}</span>`,nth&&`<span>${nth}</span>`,'<span>ne compte pas encore dans tes heures</span>']:[`<span>${dLong(S.date)}</span>`,+S.dur>0&&`<span>${fmtD(+S.dur)}</span>`,nth&&`<span>${nth}</span>`]).filter(Boolean).join(' · ');
 const L=SFTABS.filter(x=>x.on());if(!L.some(x=>x.p==SF.tab))SF.tab=SF.tab=='p3'&&!pr?'p1':L[0].p;
 $('sfTabs').classList.toggle('hide',L.length<2);$('sfTabs').innerHTML=L.map(x=>`<button type="button" role="tab" id="sfTab_${x.p}" data-tab="${x.p}" aria-selected="${x.p==SF.tab}" tabindex="${x.p==SF.tab?0:-1}" class="${x.p==SF.tab?'on':''}">${SFTABS.indexOf(x)+1} · ${x.l}</button>`).join('');
 $('sfTabs').querySelectorAll('[data-tab]').forEach((b,i,A)=>{b.onclick=()=>sfTab(b.dataset.tab);b.onkeydown=ev=>{const d=ev.key=='ArrowRight'?1:ev.key=='ArrowLeft'?-1:0;if(d){ev.preventDefault();sfTab(L[(i+d+L.length)%L.length].p);$('sfTabs').querySelector('.on').focus()}}});
 document.querySelectorAll('#ov .sfp').forEach(p=>{p.classList.toggle('on',p.dataset.p==SF.tab);p.setAttribute('aria-labelledby','sfTab_'+p.dataset.p)});sfFoot()}
function sfFoot(){if(!SF)return;const pr=SF.mode=='prep';$('sfD').textContent=READONLY?'Lecture seule : rien ne sera enregistré':'Brouillon gardé automatiquement';$('sfDx').classList.toggle('hide',!SF.dr);$('sfDx').textContent=pr?'Effacer la préparation':SF.mode=='edit'?'Annuler mes modifications':'Effacer le brouillon';
 $('sfGo').classList.toggle('hide',!pr);$('mSave').textContent=pr?'Garder ma préparation':'Enregistrer'}
function sfMsg(){const M=[],b=brGet(SF.dr);
 if(SF.back&&b&&SF.mode=='new')M.push(`<span>Brouillon du ${dShort(isoDay(b.maj))} repris.</span>`);
 if(SF.back&&b&&SF.mode=='edit')M.push(`<span>${SF.moved?'Modifications non enregistrées reprises. Cette saisie a aussi été modifiée ailleurs depuis : vérifie avant d\'enregistrer.':'Modifications non enregistrées reprises.'}</span>`);
 if(SF.mode=='new'&&sfP().prep!=null)M.push('<span>Ta préparation est reprise dans cette saisie.</span>');
 if(SF.mode=='new')BRS().filter(x=>x.k=='new'&&String(x.id)!==String(SF.dr)).forEach(x=>M.push(`<span><span>Autre brouillon :</span> <b data-noi18n>${esc([TR(TM[x.d.type]?.l||''),x.d.pid!=null?pname(x.d.pid):'',dShort(x.d.date)].filter(Boolean).join(' · '))}</b> <button type="button" data-brr="${esc(x.id)}">Reprendre</button> <button type="button" data-brx="${esc(x.id)}">Supprimer</button></span>`));
 if(SF.mode=='edit'&&SF.e.hh&&S.type=='entrainement')M.push('<span>Histoire écrite : elle rapporte des XP, mais ne compte pas dans tes heures de pratique.</span>');
 /* 4.5.0 : un texte pas encore enregistré attend dans son onglet */
 if(SF.mode!='prep'&&dxTx()?.b&&(!DX||DX.st!='ok'))M.push(`<span>${dxTx().b=='r'?'Un résumé pas encore enregistré t\'attend dans l\'onglet Résumé.':dxTx().b=='t'?'Un transcript pas encore enregistré t\'attend dans l\'onglet Transcript.':'Un résumé et un transcript pas encore enregistrés t\'attendent dans leurs onglets.'}</span>`);
 const m=$('sfMsg');m.classList.toggle('hide',!M.length);m.innerHTML=M.join('');
 m.querySelectorAll('[data-brr]').forEach(x=>x.onclick=()=>{const b=brGet(x.dataset.brr);if(b)sfOpen('new',{dr:b})});
 m.querySelectorAll('[data-brx]').forEach(x=>x.onclick=()=>askBox({t:'Effacer ce brouillon ?',h:'Ce que tu y avais écrit sera perdu.',ok:'Effacer',no:'Garder'},()=>{txDrop(DB,brGet(x.dataset.brx)?.d?.tx);brDel(x.dataset.brx);touch();if(SF)sfMsg()}))}
const isoDay=s=>{const d=new Date(s);return isNaN(d)?String(s).slice(0,10):`${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`};
/* sur téléphone, la rangée d'onglets défile : l'onglet ouvert reste visible */
function sfTab(p){SF.tab=p;sfRender();const n=$('sfTabs'),b=n.querySelector('.on');if(b)n.scrollLeft=b.offsetLeft-n.offsetLeft-(n.clientWidth-b.offsetWidth)/2}
function sfRender(){if(!SF)return;sfHead();sfMsg();const x=SFTABS.find(x=>x.p==SF.tab);if(x)x.draw()}
/* va à l'onglet d'un champ à corriger */
const sfNeed=(p,sel)=>{if(SFTABS.find(x=>x.p==p&&x.on()))SF.tab=p;else SF.tab=SFTABS.find(x=>x.on()).p;sfRender();const i=sel&&$('ov').querySelector(sel);if(i)i.focus()};

/* ---------- onglet 1 : Saisie ---------- */
function mChips(el,items,cur,cls,cb){$(el).innerHTML=items.map(it=>`<button type="button" class="chip ${cls||''} ${it.v===cur?'on':''}">${esc(it.l)}</button>`).join('');[...$(el).children].forEach((b,i)=>b.onclick=()=>cb(items[i].v))}
function sfDraw1(){const t=TM[S.type]||{l:S.type},ed=SF.mode=='edit';renderTypeChips();$('fDate').value=S.date;
 mChips('mDurs',[...new Set([...DURS.filter(d=>d<150),+S.dur])].filter(d=>d>0).sort((a,b)=>a-b).map(d=>({v:d,l:fmtD(d)})),+S.dur,'',v=>{S.dur=v;$('mDurX').value='';$('mDurOk').textContent='';sfRender();if(ed)sfOverMsg();sfTouch()});
 const sv=S.type=='supervision',rec=[...new Set([...NEWP,...[...E()].sort((a,b)=>b.date.localeCompare(a.date)).filter(e=>e.pid!=null&&(sv?e.type=='supervision':e.type!='supervision')).map(e=>e.pid)])].slice(0,10).filter(id=>pById(id)&&(!pById(id).archive||id===S.pid));
 if(S.pid!=null&&!rec.includes(S.pid))rec.unshift(S.pid);MREC=rec;
 $('mPB').classList.toggle('hide',!t.p&&S.pid==null&&!S.psup);mChips('mPeople',rec.map(id=>({v:id,l:pname(id)})),S.pid,'',v=>sfPid(S.pid===v?null:v));if(S.psup)$('mPeople').insertAdjacentHTML('afterbegin','<span class="hint" style="margin:0;align-self:center">Personne supprimée</span>');
 $('sfThL').innerHTML=SUIVI(S.type)?'Thème de la session <span class="lab0">· une ligne, c\'est aussi le titre de tes notes</span>':"Ce qu'on a vu";sfTheme();
 $('mInv').classList.toggle('hide',S.type!='invitation');$('tNON').classList.toggle('on',!!S.non);
 $('mProp').classList.toggle('hide',!t.prop);if(t.prop)sfProp(ed);
 $('mSup').classList.toggle('hide',!sv);if(sv){const d=+CFG().finances.supDefaut||0;$('mCout').placeholder=d?`Prix moyen : ${d} €`:'Montant €';$('mCout').value=S.gratuit?'':S.cout;$('mCout').disabled=$('mFree').checked=!!S.gratuit}
 const pool=sv&&!ed?supPool().length:0;$('mSupP').classList.toggle('hide',!pool);if(pool){$('mSupJ').checked=S.join;$('mSupL').classList.toggle('hide',!S.join);renderSupPrep('mSupL',true)}
 sfRet();
 /* proposition et annexe : XP et remarques dans la même page */
 const inl=(S.type=='proposition'||sfOne())?pdHTML():'';$('mPDin').innerHTML=inl;if(inl)sfBindPd($('mPDin'),sfDraw1);
 if(sfOne()&&$('bS').parentNode!==$('sfAnx'))$('sfAnx').append($('bS'));if(sfOne())sfNotesBloc()}
/* thème : le même champ dans Saisie et dans Notes ; une ligne, ou plusieurs pour les types à notes longues */
function sfTheme(){const lg=LONGCOM(S.type),ph=SUIVI(S.type)?"Ce qu'on a vu, en une ligne":lg?"Qui, dans quel contexte, ce qui s'est dit, la suite…":'1 ligne : thème, déclic, pattern repéré…';
 ['mCom','sfTh2'].forEach(i=>{const c=$(i);if(c.value!==S.com)c.value=S.com;c.rows=lg&&i=='mCom'?3:1;fitTA(c)});$('mCom').placeholder=ph;$('sfTh2').placeholder=SUIVI(S.type)?'Thème de la session':"Ce qu'on a vu";$('sfTh2').setAttribute('aria-label',$('sfTh2').placeholder)}
['mCom','sfTh2'].forEach(i=>{$(i).onkeydown=e=>{if(e.key=='Enter'&&!LONGCOM(S.type))e.preventDefault()};$(i).oninput=()=>{const c=$(i);if(!LONGCOM(S.type)&&/\n/.test(c.value))c.value=c.value.replace(/\s*\n+\s*/g,' ');S.com=c.value;fitTA(c);sfTouch()}});
function sfProp(ed){const b=$('mPropB');b.innerHTML=`<label class="fsl">Montant<input type="number" class="fin" data-pf="eur" value="${esc(S.eur)}" placeholder="€"></label>
  <label class="fsl">Séances prévues<input type="number" min="1" class="fin" data-pf="seances" value="${esc(S.seances)}" placeholder="—"></label>
  <label class="fsl">Durée d'engagement<select class="fin" data-pf="cdur">${[...new Set([1,2,3,4,5,6,9,12,+S.cdur])].sort((a,b)=>a-b).map(m=>`<option value="${m}" ${m==S.cdur?'selected':''}>${m} mois</option>`).join('')}</select></label>
  ${ed?`<label class="fsl">Statut<select class="fin" data-pf="statut">${Object.keys(STAT).map(s=>`<option value="${s}" ${s==S.statut?'selected':''}>${STAT[s]}</option>`).join('')}</select></label>`:''}`;
 b.querySelectorAll('[data-pf]').forEach(i=>i.oninput=()=>{S[i.dataset.pf]=i.dataset.pf=='cdur'?+i.value:i.value;sfTouch()})}
/* saisie de supervision déjà enregistrée : ce qui y a été travaillé, et ce que j'en retiens */
function sfRet(){const b=$('mRet'),R=S.ret;b.innerHTML=R.length&&MOD('competences')?`<div class="lab">Retours de supervision</div>`+R.map((x,i)=>{const it=x.si!=null?SU().find(y=>String(y.id)===String(x.si)):null,src=E().find(y=>y.id==(it?it.eid:x.eid)),m=mById(x.mid);
  return `<div class="pdfq"><div class="cmh"><b>${x.si!=null?esc(SULAB[it?.k]||'Élément supprimé'):esc(m?.l||DB.supprimes?.m?.[x.mid]?.l||'Compétence supprimée')}</b>${src?` · ${dShort(src.date)} · ${esc(TM[src.type]?.l||src.type)}${src.pid!=null?' · '+esc(pname(src.pid)):''}`:''}</div>${it?`<div class="spx" style="margin-left:0">${esc(it.t)}</div>`:src?.rem?.[x.mid]?.t?`<div class="spx" style="margin-left:0">${esc(src.rem[x.mid].t)}</div>`:''}<textarea class="fin pdta" data-ret="${i}" rows="2" placeholder="Ce que je retiens de la supervision…">${esc(x.t||'')}</textarea></div>`}).join(''):'';
 b.querySelectorAll('[data-ret]').forEach(x=>{fitTA(x);x.oninput=()=>{R[+x.dataset.ret].t=x.value;fitTA(x);sfTouch()}})}
$('fDate').onchange=()=>{if($('fDate').value){S.date=$('fDate').value;sfHead();sfTouch()}};
$('mDurX').oninput=()=>{const v=parseDur($('mDurX').value),o=$('mDurOk');if(!$('mDurX').value.trim()){o.textContent='';o.className='';return}
 if(v&&v>0){S.dur=v;o.textContent='= '+fmtD(v);o.className='';$('mDurs').querySelectorAll('.chip').forEach(c=>c.classList.remove('on'));sfHead();sfTouch()}else{o.textContent='format non reconnu';o.className='bad'}};
$('mDurX').onchange=()=>{if(SF&&SF.mode=='edit')sfOverMsg()};
$('tNON').onclick=()=>{S.non=!S.non;$('tNON').classList.toggle('on',S.non);sfTouch()};
$('mCout').oninput=()=>{S.cout=$('mCout').value;sfTouch()};$('mFree').onchange=()=>{S.gratuit=$('mFree').checked;sfDraw1();sfTouch()};$('mSupJ').onchange=()=>{S.join=$('mSupJ').checked;$('mSupL').classList.toggle('hide',!S.join);sfTouch()};
const mPQcfg=()=>({input:1,boost:[...NEWP,...MREC],cur:S.pid,onPick:(id,created)=>{if(created)NEWP.unshift(id);$('mPQ').value='';pkClose();sfPid(id)}});
$('mPQ').oninput=()=>{PK.i=0;if($('mPQ').value.trim())pkOpen($('mPQ'),mPQcfg());else pkClose()};
$('mPQ').onfocus=()=>{if($('mPQ').value.trim())pkOpen($('mPQ'),mPQcfg())};
$('mPQ').addEventListener('keydown',e=>{if(PK.el&&PK.inp===$('mPQ'))pkKey(e);else if(e.key=='Enter'&&$('mPQ').value.trim()){e.preventDefault();pkOpen($('mPQ'),mPQcfg())}});

/* ---------- onglet 2 : Notes ---------- */
function sfNotesBloc(){const pr=SF.mode=='prep',fu=pr||sfFull(),d=pr?sfDern():null;$('tNot').textContent=pr?'Notes de la dernière séance':fu?'Modélisation de session':'Notes';
 $('sNot').textContent=pr?(d?`· ${dShort(d.date)}, en lecture`:'· pas encore de notes'):'';$('oNot').classList.toggle('hide',pr);$('bDern').classList.toggle('hide',pr||!fu||!sfDern());$('bS').querySelector('[data-g]').classList.toggle('hide',!fu)}
function sfDraw2(){const pr=SF.mode=='prep',fu=pr||sfFull(),t=TM[S.type]||{};if($('bS').parentNode!==$('gros'))$('gros').prepend($('bS'));
 $('sAvant').classList.toggle('hide',!fu);$('sApres').classList.toggle('hide',!fu||pr);$('bG').classList.toggle('hide',!fu);$('sPendant').classList.toggle('nu',!fu);$('sPendant').querySelector('.sh').classList.toggle('hide',!fu);
 if(!fu){$('gros').className='gros g1';$('sPendant').classList.remove('ferme')}else if($('gros').dataset.nu=='1')$('gros').className='gros';$('gros').dataset.nu=fu?'':'1';
 document.querySelector('#ov .sftheme').classList.toggle('hide',pr);document.querySelectorAll('#ov [data-sfck]').forEach(c=>c.classList.toggle('hide',!t.cr));$('sfSyn').checked=!!S.syn;$('sfCr').checked=!!S.cr;
 sfTheme();sfNotesBloc();if(!fu)return;
 $('sGlob').innerHTML=`· <span>suit</span> <span data-noi18n>${esc(pname(S.pid).split(/\s+/)[0]||'')}</span>`;$('bVer').classList.toggle('hide',!globOf(S.pid).length);
 sfRefs();sfEngC();sfEngN();sfPis()}
$('sfSyn').onchange=()=>{S.syn=$('sfSyn').checked;sfTouch()};$('sfCr').onchange=()=>{S.cr=$('sfCr').checked;sfTouch()};
/* repliables de référence, dans les blocs d'Avant */
function refBox(k,title,L,o={}){const r=$('ov').querySelector(`[data-ref="${k}"]`),op=!!SF.refs[k];if(!L.length){r.innerHTML='';return}r.classList.toggle('o',op);
 r.innerHTML=`<button type="button" aria-expanded="${op}">${title}</button>${op?`<ul>${L.map((x,n)=>`<li><span>${x.lab?`<small>${x.lab} · </small>`:''}<span data-noi18n>${esc(x.t)}</span></span>${x.h||''}${o.ed?`<button type="button" data-take="${n}">Reprendre</button>`:''}</li>`).join('')}${o.foot||''}</ul>`:''}`;
 r.firstChild.onclick=()=>{SF.refs[k]=!op;refBox(k,title,L,o);if(o.bind)o.bind(r)};
 r.querySelectorAll('[data-take]').forEach(b=>b.onclick=()=>{ED[o.ed].edAppend('- '+flat1(L[+b.dataset.take].t));b.textContent='Repris';b.disabled=true});if(o.bind)o.bind(r)}
function sfRefs(){const pid=S.pid,P=sfP(),A=(CFG().accords||'').split('\n').map(x=>x.trim()).filter(Boolean),eid=SF.e?SF.e.id:null;
 refBox('acc','Accords par défaut',A.map(t=>({t})),{ed:'eAcc',foot:'<li><button type="button" data-all>Tout reprendre</button></li>',bind:r=>{const b=r.querySelector('[data-all]');if(b)b.onclick=()=>{ED.eAcc.edAppend(A.map(t=>'- '+t).join('\n'));b.textContent='Repris';b.disabled=true}}});
 /* retours liés à cette personne d'abord, puis ceux des trois dernières supervisions */
 const RT=prepRetours(pid).map(x=>({t:x.t,lab:`supervision du ${dShort(x.d)}`})),seen=new Set(RT.map(x=>x.t));
 E().filter(e=>e.type=='supervision'&&(e.retours||[]).length).sort(byDate).slice(-3).reverse().forEach(e=>e.retours.forEach(x=>{const t=(x.t||'').trim();if(t&&!seen.has(t)){seen.add(t);RT.push({t,lab:`supervision du ${dShort(e.date)}`})}}));
 refBox('sup','Notes des dernières supervisions',RT,{ed:'eFoc'});
 const L=suEntries(pid).filter(e=>eid==null||(String(e.id)!==String(eid)&&e.date<=S.date)),la=L[L.length-1];refBox('rea','Réussites de la dernière séance',la?SU().filter(x=>x.k=='rea'&&String(x.eid)===String(la.id)).map(x=>({t:x.t})):[],{ed:'eFoc'});
 const pr=SF.mode=='prep',PI=sfPisL();
 refBox('pis','Pistes des dernières séances',PI.map(x=>({t:x.t,h:pr?`<span class="seg">${pisSeg(x)}</span>`:''})),{ed:'ePlan',bind:r=>pisBind(r)});
 const C=chgOf(pid,eid).reverse();refBox('chg','Recueilli les fois précédentes',C.map(e=>({t:e.chg,lab:dShort(e.date)})),{foot:'<li><button type="button" data-cop>Copier pour un bilan</button></li>',bind:r=>{const b=r.querySelector('[data-cop]');if(b)b.onclick=()=>chgCopy(pid,P.chg)}})}
async function sfCopy(t,m){try{await navigator.clipboard.writeText(t)}catch(e){const a=document.createElement('textarea');a.value=t;document.body.append(a);a.select();document.execCommand('copy');a.remove()}toast(m)}
/* tout « Ce qui a changé » d'une personne, daté, du plus ancien au plus récent ; cur : texte en cours de saisie */
function chgCopy(pid,cur){const L=chgOf(pid,SF&&SF.e?SF.e.id:null).map(e=>({d:e.date,t:e.chg.trim()}));if(hasTxt(cur))L.push({d:S.date,t:cur.trim()});L.sort((a,b)=>a.d.localeCompare(b.d));sfCopy(L.map(x=>`${dLong(x.d)}\n${x.t}`).join('\n\n'),'« Ce qui a changé » : copié')}
/* engagements en cours */
const engNow=x=>{const w=sfP().ej[x.id];return w?w.s:engAt(x,S.date,SF.e?SF.e.id:null)};
function sfEngC(){const b=$('lEngC'),P=sfP(),eid=SF.e?SF.e.id:null,L=engFor(S.pid,S.date,eid),pr=SF.mode=='prep',on=L.filter(x=>!engShut(engNow(x))).length;
 $('nEng').textContent=L.length?`· ${on>1?on+' ouverts':on+' ouvert'}`:'';
 b.innerHTML=(L.map(x=>{const s=engNow(x),H=(x.j||[]).filter(l=>eid==null||String(l.eid)!==String(eid)).map(l=>({...l,d:engD(l)})).sort(engSort).reverse(),o=SF.his[x.id],r=suRep(x);
  return `<div class="eng"><div class="t"><span data-noi18n>${esc(x.t)}</span>${x.moi?'<span class="moi">Moi</span>':''}${!pr&&eid!=null?'':r?` <small class="serep">reporté ${r} fois</small>`:''}</div><span class="seg">${ENGST.map(([v,l])=>`<button type="button" data-es="${esc(x.id)}" data-s="${v}" class="${s==v?'on':''}" aria-pressed="${s==v}">${l}</button>`).join('')}</span>
   <textarea class="fin" rows="1" data-ec="${esc(x.id)}" placeholder="Ce qui s'est passé depuis la dernière séance…">${esc(P.ej[x.id]?.c||'')}</textarea>${H.length?`<button type="button" class="lk" data-eh="${esc(x.id)}" aria-expanded="${!!o}"><span>${o?'▾':'▸'}</span> <span>Au fil des séances (${H.length})</span></button>${o?`<div class="his">${H.map(h=>`<div><b>${dShort(h.d)} · <span>${ENGL[h.st]}</span></b>${h.c?` — <span data-noi18n>${esc(h.c)}</span>`:''}</div>`).join('')}</div>`:''}`:''}</div>`}).join('')||`<div class="hint">Aucun engagement en cours.</div>`)+(pr?engAddH('engP','+ Un engagement, puis Entrée'):'');
 /* i18n-ok */b.querySelectorAll('[data-es]').forEach(z=>z.onclick=()=>{const k=z.dataset.es;P.ej[k]={s:z.dataset.s,c:P.ej[k]?.c||''};sfEngC();sfTouch();b.querySelector(`[data-es="${CSS.escape(k)}"][data-s="${z.dataset.s}"]`)?.focus()});
 b.querySelectorAll('[data-ec]').forEach(t=>{fitTA(t);t.oninput=()=>{const k=t.dataset.ec,x=SU().find(y=>String(y.id)===k);P.ej[k]={s:x?engNow(x):'nondem',c:t.value};fitTA(t);sfTouch()}});
 b.querySelectorAll('[data-eh]').forEach(z=>z.onclick=()=>{SF.his[z.dataset.eh]=!SF.his[z.dataset.eh];sfEngC()});
 if(pr)engAddB(b,'engP',t=>{SU().push({id:suId(),k:'eng',t,pid:S.pid,eid:null,le:today(),st:'nondem',j:[],...(S.quiMoi?{moi:true}:{}),maj:new Date().toISOString()});touch();sfEngC()})}
/* champ d'ajout, avec « à qui est cet engagement » */
const engAddH=(k,ph)=>`<div class="sfadd">${k=='pis'?'':`<span class="seg" title="À qui est cet engagement"><button type="button" data-qm="0" class="${S.quiMoi?'':'on'}" data-noi18n>${esc(pname(S.pid).split(/\s+/)[0]||'')}</button><button type="button" data-qm="1" class="${S.quiMoi?'on':''}">Moi</button></span>`}<input data-add="${k}" value="${esc(k=='engP'?'':S.pend[k]||'')}" placeholder="${ph}" aria-label="${ph}"></div>`;
function engAddB(b,k,add){const i=b.querySelector('[data-add]');b.querySelectorAll('[data-qm]').forEach(z=>z.onclick=()=>{S.quiMoi=z.dataset.qm=='1';b.querySelectorAll('[data-qm]').forEach(y=>y.classList.toggle('on',y===z));i.focus()});
 i.oninput=()=>{if(k!='engP'){S.pend[k]=i.value;sfTouch()}};i.onkeydown=ev=>{if(ev.key!='Enter'||ev.isComposing)return;ev.preventDefault();const t=i.value.trim();if(!t)return;if(k!='engP')S.pend[k]='';add(t);b.querySelector('[data-add]').focus();sfTouch()};
 if(k=='engP')i.onblur=()=>{const t=i.value.trim();if(t&&SF){i.value='';setTimeout(()=>{if(SF)add(t)},150)}}}
/* engagements et pistes nés dans cette saisie : texte modifiable, « Retirer » */
const newRow=(x,i,k)=>`<div class="it"><textarea class="itx" rows="1" data-ni="${i}" aria-label="${k=='eng'?'Engagement':'Piste'}">${esc(x.t)}</textarea>${x.moi?'<span class="moi">Moi</span>':''}<button type="button" class="lk" data-nx="${i}">Retirer</button></div>`;
function newBind(b,A,re){b.querySelectorAll('[data-ni]').forEach(i=>{i.oninput=()=>{A[+i.dataset.ni].t=i.value;sfTouch()};i.onkeydown=ev=>{if(ev.key=='Enter'&&!ev.isComposing){ev.preventDefault();i.blur()}}});b.querySelectorAll('[data-nx]').forEach(z=>z.onclick=()=>{const x=A.splice(+z.dataset.nx,1)[0];if(x&&x.id!=null)S.del.push(x.id);re();sfTouch()})}
function sfEngN(){const b=$('lEngN');b.innerHTML=S.neng.map((x,i)=>newRow(x,i,'eng')).join('')+engAddH('eng','+ Un engagement, puis Entrée');newBind(b,S.neng,sfEngN);engAddB(b,'eng',t=>{S.neng.push({t,moi:S.quiMoi});sfEngN()})}
const sfPisL=()=>{const eid=SF.e?String(SF.e.id):null;return SU().filter(x=>x.k=='piste'&&samePid(x.pid,S.pid)&&String(x.eid)!==eid&&(x.le||'')<=S.date&&(x.st=='ouvert'||(eid!=null&&String(x.cid)===eid))).sort((a,b)=>(a.le||'').localeCompare(b.le||''))};
const pisSt=x=>{const v=sfP().pj[x.id];return v!=null?v:x.st=='ouvert'?'':x.st},pisSeg=x=>SUST.piste.map(([v,l])=>`<button type="button" data-ps="${esc(x.id)}" data-v="${v}" class="${pisSt(x)==v?'on':''}" aria-pressed="${pisSt(x)==v}">${l}</button>`).join('');
const pisBind=r=>r.querySelectorAll('[data-ps]').forEach(b=>b.onclick=()=>{const x=SU().find(y=>String(y.id)===b.dataset.ps);if(!x)return;sfP().pj[x.id]=pisSt(x)==b.dataset.v?'':b.dataset.v;sfRefs();sfPis();sfTouch()});
function sfPis(){const b=$('lPis');b.innerHTML=sfPisL().map(x=>{const r=suRep(x);return `<div class="it"><span data-noi18n>${esc(x.t)}</span>${r&&!SF.e?`<small class="serep">reporté ${r} fois</small>`:''}<span class="seg">${pisSeg(x)}</span></div>`}).join('')+S.npis.map((x,i)=>newRow(x,i,'pis')).join('')+engAddH('pis','+ Un thème à reprendre, puis Entrée');
 pisBind(b);newBind(b,S.npis,sfPis);engAddB(b,'pis',t=>{S.npis.push({t});sfPis()})}
document.querySelectorAll('#ov [data-pli]').forEach(b=>b.onclick=()=>{const h=$(b.dataset.pli).classList.toggle('hide');b.closest('.sec').classList.toggle('ferme',h);b.setAttribute('aria-expanded',!h)});
document.querySelectorAll('#ov [data-g]').forEach(b=>b.onclick=()=>{const G=$('gros'),o=G.classList.contains(b.dataset.g);G.className='gros'+(o?'':' '+b.dataset.g);document.querySelectorAll('#ov [data-g]').forEach(x=>{const on=!o&&x===b;x.title=on?'Revenir à deux blocs':'Agrandir ce bloc';x.classList.toggle('on',on)})});
/* relire : dernières notes, versions de la modélisation globale */
const verClose=()=>{$('verM').classList.remove('show');$('verB').innerHTML=''};$('verX').onclick=verClose;$('verM').onclick=e=>{if(e.target===$('verM'))verClose()};
$('bDern').onclick=()=>{const e=sfDern();if(!e)return;$('verT').textContent='Notes de la dernière séance';$('verB').innerHTML=`<div class="hint" style="margin:2px 0 10px">${dLong(e.date)}</div><div class="vert" data-noi18n>${notesHTML(dernTxt(e))}</div>`;$('verM').classList.add('show')};
function openVer(id){const L=globOf(S.pid).reverse(),c=globCur(S.pid),v=L.find(x=>x.id===id)||c;if(!v)return;$('verT').textContent='Versions de la modélisation globale';
 $('verB').innerHTML=`<div class="verl">${L.map(x=>`<button type="button" class="chip ${x===v?'on':''}" data-vv="${esc(x.id)}"><span>${dShort(x.d)}</span>${x===c?' <small>actuelle</small>':''}</button>`).join('')}</div><div class="vert" data-noi18n>${notesHTML(v.t)}</div>${ED.eGlob.isContentEditable?'<div class="trfoot"><span class="hint" style="margin:0">Reprendre met ce texte dans la modélisation globale. Ctrl+Z revient en arrière.</span><button type="button" class="save" data-vt>Reprendre cette version</button></div>':''}`;
 $('verB').querySelectorAll('[data-vv]').forEach(b=>b.onclick=()=>openVer(b.dataset.vv));const t=$('verB').querySelector('[data-vt]');if(t)t.onclick=()=>{ED.eGlob.edLoad(v.t,true);ED.eGlob.edChg();verClose();ED.eGlob.focus();toast('Version reprise')};$('verM').classList.add('show')}
$('bVer').onclick=()=>openVer();

/* ---------- onglet 3 : Débrief ---------- */
/* pratique délibérée : actions, XP ou Facultés commerciales, remarques par compétence (chaque partie suit son module) */
function pdHTML(){const t=TM[S.type]||{},C2=MOD('competences'),cm=isCom(S.type)&&!!fcMet();if(cm?!MOD('activite')&&!C2:!C2)return '';
 const AC=C2?actsCours().filter(a=>actTypes(a).includes(S.type)):[],M=C2?mActive().filter(m=>!m.fc):[],F=PD().focus.map(String);let h='';
 if(AC.length)h+=`<div class="lab">Actions de pratique délibérée</div>`+AC.map(a=>{const v=S.pa[a.id];return `<div class="pdq"><span>${esc(a.a)}</span><span class="pdseg">${[[2,'Oui'],[1,'En partie'],[0,'Non']].map(([n,l])=>`<b class="${v===n?'on':''}" data-pa="${a.id}" data-n="${n}">${l}</b>`).join('')}</span></div>`}).join('');
 const one=sfOne(),rem=Object.keys(S.rem).length>0;if((cm?MOD('activite'):C2)&&(!one||xpSum(S.xp)>0))h+=xpBlock(S,S.type,S.dur);
 if((t.ais||xpMult(S.type)>0||rem)&&M.length){const L=[...M.filter(m=>F.includes(String(m.id))),...M.filter(m=>!F.includes(String(m.id)))],c=L.find(m=>String(m.id)===String(SF.co)),r=c&&(S.rem[c.id]||{});
  h+=`<div class="lab">Compétences <span class="lab0">· clique pour noter une remarque</span></div><div class="chips">${L.map(m=>{const x=S.rem[m.id];return `<button type="button" class="chip ${c===m?'on':''} ${x&&((x.t||'').trim()||x.sup)?'w':''}" data-co="${esc(m.id)}"><span>${esc(m.l)}</span>${F.includes(String(m.id))?'<small>focus</small>':''}</button>`}).join('')}</div>`;
  if(c)h+=`<div class="pdfq"><textarea class="fin pdta" data-remt="${esc(c.id)}" rows="3" placeholder="Ce que j'ai remarqué sur ${esc(c.l)}…">${esc(r.t||'')}</textarea>${r.sid?`<div class="pdsid">Vue en supervision le ${dShort(E().find(x=>x.id==r.sid)?.date||'')}</div>`:`<label class="cb"><input type="checkbox" data-rems="${esc(c.id)}" ${r.sup?'checked':''}><span>Retenir pour la prochaine supervision</span></label>`}</div>`;
  if(!F.length)h+=`<div class="hint">Choisis jusqu'à 3 compétences à travailler dans l'onglet Pratique délibérée : elles passent en premier ici.</div>`}
 return h}
function sfBindPd(box,re){bindPdForm(box,S,()=>{re();sfTouch()});box.querySelectorAll('textarea').forEach(t=>{fitTA(t);t.addEventListener('input',()=>{fitTA(t);sfTouch()})});box.querySelectorAll('input[type=checkbox]').forEach(c=>c.addEventListener('change',sfTouch));
 box.querySelectorAll('[data-co]').forEach(b=>b.onclick=()=>{SF.co=String(SF.co)===b.dataset.co?null:b.dataset.co;re();box.querySelector('[data-remt]')?.focus()})}
/* focus prévus, plus ceux qui ont une réponse mais ne sont plus écrits dans « Focus à prévoir » */
const focAll=()=>{const L=focLines(sfP().focus);return[...L.map(t=>({t,in:1})),...Object.keys(S.foc).filter(t=>!L.includes(t)&&focHas(S.foc[t])).map(t=>({t}))]};
const focHas=f=>!!f&&(f.r!=null||hasTxt(f.c)||f.k);
const FOCR=[[0,'Pas tenu'],[1,'En partie'],[2,'Tenu']];
function sfDraw3(){const b=$('debB'),fu=sfFull(),C2=MOD('competences'),pd=pdHTML();b.classList.toggle('un',!fu);let L='',R='';
 if(fu){const F=focAll();L+=`<div class="lab">Focus <span class="lab0">· ce que tu avais prévu, et ce qui s'est passé</span></div>`+(F.map((x,i)=>{const f=S.foc[x.t]||{};return `<div class="foc" data-f="${i}"><div class="h"><b data-noi18n>${esc(x.t)}</b><span class="seg">${FOCR.map(([v,l])=>`<button type="button" data-r="${v}" class="${f.r===v?'on':''}" aria-pressed="${f.r===v}">${l}</button>`).join('')}</span></div>${x.in?'':'<div class="pv">N\'est plus écrit dans « Focus à prévoir »</div>'}<textarea class="fin" rows="1" placeholder="Ce que j'ai remarqué…">${esc(f.c||'')}</textarea><label class="cb"><input type="checkbox" ${f.k?'checked':''}><span>Le garder pour la prochaine séance</span></label></div>`}).join('')||`<div class="hint" style="margin:0">Rien de prévu : ce que tu écris dans « Focus à prévoir » (onglet Notes) apparaîtra ici.</div>`);
  R=`<div class="lab">Auto-modélisation <span class="lab0">· ma pratique pendant la séance</span></div>`+AMK.map(([k,l,ph])=>`<div class="am"><div class="sesub">${l}</div>${S[k].map((x,i)=>{const o=x.id!=null?SU().find(y=>String(y.id)===String(x.id)):null;return `<textarea class="fin" data-am="${k}" data-i="${i}" rows="3" placeholder="${ph}">${esc(x.t)}</textarea>${k!='amel'&&C2?(o&&o.sid!=null?`<div class="pdsid">Vue en supervision le ${dShort(E().find(y=>String(y.id)===String(o.sid))?.date||'')}</div>`:`<label class="cb"><input type="checkbox" data-as="${k}" data-i="${i}" ${x.sup?'checked':''}><span>Retenir pour la prochaine supervision</span></label>`):''}`}).join('')}${k=='amel'?'<div class="hint" style="margin:4px 0 0">Revient dans « Focus à prévoir » de la prochaine séance avec cette personne.</div>':''}</div>`).join('');
  b.dataset.n=F.length}
 b.innerHTML=`<div>${L}<div id="debP">${pd}</div></div>${R?`<div>${R}</div>`:''}`;if(pd)sfBindPd($('debP'),sfDraw3);
 const F=fu?focAll():[];b.querySelectorAll('.foc').forEach(d=>{const t=F[+d.dataset.f].t,g=()=>S.foc[t]||(S.foc[t]={r:null,c:'',k:false}),ta=d.querySelector('textarea');fitTA(ta);
  d.querySelectorAll('[data-r]').forEach(z=>z.onclick=()=>{const f=g(),v=+z.dataset.r;f.r=f.r===v?null:v;d.querySelectorAll('[data-r]').forEach(y=>{const on=f.r===+y.dataset.r;y.classList.toggle('on',on);y.setAttribute('aria-pressed',on)});sfTouch()});
  ta.oninput=()=>{g().c=ta.value;fitTA(ta);sfTouch()};d.querySelector('input').onchange=ev=>{g().k=ev.target.checked;sfTouch()}});
 b.querySelectorAll('[data-am]').forEach(t=>{fitTA(t);t.oninput=()=>{S[t.dataset.am][+t.dataset.i].t=t.value;fitTA(t);sfTouch()}});
 b.querySelectorAll('[data-as]').forEach(c=>c.onchange=()=>{S[c.dataset.as][+c.dataset.i].sup=c.checked;sfTouch()})}
/* XP de trop après un changement de durée ou de type (saisie modifiée) */
function sfOver(){if(!SF||!MOD('competences'))return null;const B=Math.round((+S.dur||0)/10)*xpMult(S.type),n=xpSum(S.xp)-B;return n>0?{n,B}:null}
function sfOverMsg(){const o=sfOver();if(o)toast(`La saisie rapporte maintenant ${o.B} XP : retire ${o.n} XP de la répartition`)}
/* 3.2.3 : après un changement fait dans le tableau de Mes saisies */
function xpOverAsk(e){if(!MOD('competences')||xpLeft(e)>=0)return;const B=xpBudget(e),n=-xpLeft(e);
 askBox({t:'Corriger la répartition des XP ?',h:`Avec sa nouvelle durée ou son nouveau type, cette saisie rapporte <b>${B} XP</b>, mais <b>${xpPut(e)} XP</b> sont répartis. Retire ${n} XP : sinon tes compétences gardent des XP que cette saisie ne rapporte plus.`,ok:'Corriger maintenant',no:'Plus tard'},()=>openPdEdit(e.id,'xp'))}

/* ---------- enregistrer ---------- */
/* ce qui manque : {m: message, p: onglet, sel: champ} */
function sfCheck(){const p3=SFTABS[2].on()?'p3':'p1';
 if(!S.date)return{m:'Indique la date de la saisie',p:'p1',sel:'#fDate'};/* une invitation peut rester sans durée (0) */if(S.dur!=null&&!(+S.dur>=0))return{m:'Indique la durée de la saisie',p:'p1',sel:'#mDurX'};
 if(pReq(S.type)&&S.pid==null&&!S.psup)return{m:'Choisis la personne : elle est obligatoire pour ce type de saisie',p:'p1',sel:'#mPQ'};
 const o=sfOver();if(o&&(SF.mode=='edit'||!isCom(S.type)))return{m:`Retire ${o.n} XP de la répartition : la saisie n'en rapporte que ${o.B}`,p:p3};
 /* commentaire des Facultés commerciales : obligatoire ; sur une ancienne saisie, seulement si l'on change leurs XP ou efface le commentaire */
 if(MOD('activite')&&isCom(S.type)&&fcMet()&&!(S.fcom||'').trim()){const f=fcMet(),e=SF.e;if(!e||(+S.xp[f.id]||0)!==xpFcOf(e)||(e.fcom||'').trim())return{m:`${f.l} : écris ce qui a été facile ou difficile`,p:p3,sel:'[data-fcom]'}}
 return null}
const noTail=t=>String(t||'').replace(/^(?:[ \t]*\r?\n)+/,'').replace(/\s+$/,'');
function sfCommit(){const now=new Date().toISOString(),t=TM[S.type]||{},P=sfP(),full=sfFull(),C2=MOD('competences'),AC=MOD('activite');let e=SF.e,isNew=SF.mode!='edit';
 if(!isNew){e=E().find(x=>String(x.id)===String(e.id));if(!e){isNew=true}}/* supprimée ailleurs entre-temps : elle est recréée plutôt que perdue */
 const pd=cleanPd(S);['eng','pis'].forEach(k=>{const v=(S.pend[k]||'').trim();if(v)(k=='eng'?S.neng:S.npis).push({t:v,...(k=='eng'?{moi:S.quiMoi}:{})});S.pend[k]=''});
 if(isNew){e={id:nextId(E()),maj:now,date:S.date,type:S.type,dur:+S.dur,pid:t.p?S.pid:null,com:S.com.trim(),cr:!!t.cr&&S.cr,syn:!!t.cr&&S.syn};if(hasTxt(S.notes))e.notes=noTail(S.notes);if(S.psup&&S.pid==null)e.psup=true;
  if(SF.mode=='edit')['inf','hh'].forEach(k=>{if(SF.e[k]!=null)e[k]=SF.e[k]});/* saisie recréée : son lien avec l'histoire et « hors heures » restent */
  {const x=SF.mode=='edit'?SF.e.tx:S.tx;if(x){e.tx=J1(x);txBack(x)}}
  if(isCom(S.type)?AC:C2){const x=xpClean(S,S.type,S.dur,false);if(x)e.xp=x;if(isCom(S.type)&&(S.fcom||'').trim())e.fcom=S.fcom.trim()}
  if(S.type=='supervision'){if(S.gratuit){e.gratuit=true;e.cout=0}else if(+S.cout>0)e.cout=+S.cout}
  if(S.type=='invitation'&&S.non)e.non=true;if(t.prop){if(+S.seances)e.seances=+S.seances;e.eur=+S.eur||0;e.engagement_mois=+S.cdur||3;e.statut=S.statut||'attente'}
  if(pd.pa)e.pa=pd.pa;if(pd.rem)e.rem=pd.rem;SFTX.forEach(k=>{if(hasTxt(P[k])&&(full||P[k]!==P.o[k]))e[k=='acc'?'accords':k]=noTail(P[k])});
  E().push(e)}
 else{/* seulement ce qui a changé, pour ne rien ajouter aux anciennes saisies */
  const I=JSON.parse(SF.init),ch=k=>JSON.stringify(S[k]??null)!==JSON.stringify(I[k]??null),put=(k,v)=>{if((e[k]??null)!==(v??null))e[k]=v},flag=(k,v)=>{if(v)e[k]=true;else delete e[k]};
  put('date',S.date);put('type',S.type);if(ch('dur'))put('dur',+S.dur);if((S.pid??null)!==(e.pid??null)&&(ch('pid')||S.pid!=null)){e.pid=S.pid;if(S.pid!=null)delete e.psup}
  if(t.cr){if(!!e.cr!==!!S.cr)e.cr=!!S.cr;if(!!e.syn!==!!S.syn)e.syn=!!S.syn}if((e.com||'')!==S.com)e.com=S.com;
  if(S.type=='proposition'){put('statut',S.statut);put('eur',S.eur===''?null:+S.eur);put('engagement_mois',+S.cdur||3);put('seances',S.seances===''?null:+S.seances)}
  if(S.type=='invitation')flag('non',S.non);if(S.type=='supervision'&&AC){flag('gratuit',S.gratuit);put('cout',S.gratuit?0:S.cout===''?null:+S.cout)}
  if((e.notes||'')!==S.notes){if(hasTxt(S.notes))e.notes=noTail(S.notes);else delete e.notes}
  [['acc','accords'],['focus','focus'],['plan','plan'],['chg','chg']].forEach(([k,f])=>{if((e[f]||'')===P[k])return;if(hasTxt(P[k]))e[f]=noTail(P[k]);else delete e[f]});
  if(pd.pa)e.pa=pd.pa;else delete e.pa;if(pd.rem)e.rem=pd.rem;else delete e.rem;if(C2||AC){const x=xpClean(S,S.type,S.dur,true);if(x)e.xp=x;else delete e.xp}
  if(AC){const x=(S.fcom||'').trim();if(x)e.fcom=x;else delete e.fcom}if(S.ret.length)e.retours=S.ret.map(x=>({...x,t:(x.t||'').trim()}));e.maj=now}
 /* focus : réponses et remarques ; « garder » le ramène à la séance suivante */
 const was=new Map((e.foc||[]).map(f=>[f.t,f])),FO=Object.entries(S.foc).filter(([,f])=>focHas(f)).map(([x,f])=>({t:x,...(f.r!=null?{r:f.r}:{}),...(hasTxt(f.c)?{c:f.c.trim()}:{}),...(f.k?{k:true}:{})}));
 if(FO.length)e.foc=FO;else delete e.foc;
 const keep=new Set(FO.filter(f=>f.k).map(f=>f.t));
 /* « à améliorer » repris dans les focus de cette séance : vu, sauf s'il est gardé */
 if(isNew&&full)suOpen(e.pid,'amel').forEach(x=>{if(P.am.includes(x.id)&&!keep.has(flat1(x.t)))suClose(x,'vu',e)});
 FO.forEach(f=>{if(!f.k||was.get(f.t)?.k||suOpen(e.pid,'amel').some(x=>flat1(x.t)===f.t))return;SU().push({id:suId(),k:'amel',t:f.t,pid:e.pid,eid:e.id,le:e.date,st:'ouvert',maj:now})});
 /* engagements : une ligne de journal par saisie ; en modification, seulement les lignes touchées */
 if(e.pid!=null){if(isNew&&full)engFor(e.pid,e.date,e.id).forEach(x=>{const w=P.ej[x.id];engPut(x,e,w?w.s:engAt(x,e.date,e.id),w?w.c:'',now)});
  else SU().forEach(x=>{const w=x.k=='eng'&&samePid(x.pid,e.pid)&&P.ej[x.id];if(!w)return;const l=engLine(x,e.id);if(!l||l.st!==w.s||(l.c||'')!==w.c.trim()||l.d!==e.date)engPut(x,e,w.s,w.c,now)});
  SU().forEach(x=>{const v=x.k=='piste'&&samePid(x.pid,e.pid)?P.pj[x.id]:null;if(v==null)return;if(!v){if(x.st!='ouvert'&&String(x.cid)===String(e.id)){x.st='ouvert';delete x.clos;delete x.cid;x.maj=now}}else if(x.st!==v)suClose(x,v,e)})}
 /* éléments nés dans cette saisie */
 const del=id=>{const i=SU().findIndex(y=>String(y.id)===String(id));if(i<0)return;SU().splice(i,1);DB.supprimes.s=DB.supprimes.s||{};DB.supprimes.s[String(id)]=now;delete PD().prep['s:'+id]};
 const sync=(k,L)=>L.forEach(x=>{const v=String(x.t||'').trim(),o=x.id!=null?SU().find(y=>String(y.id)===String(x.id)):null;if(x.id!=null&&!o)return;
  if(o){if(!v){del(o.id);return}let c=false;if(v!==o.t.trim()){o.t=v;c=true}if('sup' in x&&o.sid==null&&!!o.sup!==!!x.sup){o.sup=!!x.sup;if(o.sup&&o.st=='archive')o.st='ouvert';c=true}if(k!='rea'&&k!='diff'&&k!='amel'&&!samePid(o.pid,e.pid)&&e.pid!=null){o.pid=e.pid;c=true}if(c)o.maj=now;return}
  if(!v||((k=='eng'||k=='piste')&&e.pid==null))return;SU().push({id:suId(),k,t:v,pid:e.pid,eid:e.id,le:e.date,st:k=='eng'?'nondem':'ouvert',...(k=='eng'?{j:[],...(x.moi?{moi:true}:{})}:{}),...(x.sup&&C2?{sup:true}:{}),maj:now})});
 S.del.forEach(del);sync('eng',S.neng);sync('piste',S.npis);AMK.forEach(([k])=>sync(k,S[k]));
 /* accords prévus pour la prochaine séance avec cette personne */
 if(isNew&&full){const p=pById(e.pid),a=noTail(P.acc);if(p&&a!==(p.accords||'')&&(a||hasTxt(p.accords))){p.accords=a;p.maj=now}}
 if(e.pid!=null&&P.glob!=null&&(isNew||globEditable(e.pid,e)))globSave(e.pid,e,P.glob,now);
 brDel(SF.dr);if(isNew&&P.prep!=null)brDel(P.prep);return{e,isNew}}
$('mSave').onclick=()=>{if(!SF)return;if(SF.mode=='prep'){closeM();return}if(READONLY){toast('Lecture seule : cette version de l\'application est périmée. Recharge-la (Ctrl+F5).');return}
 const k=sfCheck();if(k){toast(k.m);sfNeed(k.p,k.sel);return}
 if(docWait()){docCommit(sfSaveGo);return}sfSaveGo()};
function sfSaveGo(){if(!SF)return;sfStop();const join=S.join,{e,isNew}=sfCommit();let n=0;if(isNew&&e.type=='supervision'&&MOD('competences')&&join&&supPool().length)n=attachSup(e);
 const nfo=SF.nfo;if(isNew)SFLAST=e.type;sfHide();touch();
 /* 4.3.1 : sous une fiche personne, la page sera refaite à la fermeture de cette fiche (RSTALE) */
 if(!$('pfM').classList.contains('show')||$('cmpM').classList.contains('show')){renderAll();RSTALE=$('pfM').classList.contains('show')}sfAfter(nfo);if($('xpqM').classList.contains('show'))renderXpQ();
 toast(isNew?`${TM[e.type].l}${e.dur?' · '+fmtD(e.dur):''} enregistrée${n?` · ${n} remarque${n>1?'s':''} jointe${n>1?'s':''}`:''}`:'Saisie mise à jour')}
$('sfGo').onclick=()=>{const p=S.pid,t=S.type;closeM(true);if($('pfM').classList.contains('show'))closeFiche();openM(t,p);SF.tab='p2';sfRender();toast(sfP().prep!=null?'Ta préparation est reprise dans la saisie':'Saisie commencée')};
$('sfDx').onclick=sfDrop;$('openLog').onclick=()=>openM();$('closeLog').onclick=()=>closeM();$('ov').onclick=e=>{if(e.target==$('ov'))closeM()};
/* Échap : la fenêtre du dessus d'abord */
document.addEventListener('keydown',e=>{if(e.key!='Escape'||$('askM').classList.contains('show')||$('cropM').classList.contains('show'))return;
 if($('verM').classList.contains('show')){e.preventDefault();e.stopImmediatePropagation();verClose();return}
 if(SF&&$('ov').classList.contains('show')&&!document.activeElement?.classList?.contains('ed')&&!PK.el){e.preventDefault();e.stopImmediatePropagation();closeM()}},true);

/* ---------- fiche personne : « Ce qui a changé » ---------- */
function renderChg(p){const b=$('pfChg');if(!b)return;const L=p?chgOf(p.id).reverse():[];b.innerHTML=L.length?`<div class="nfflt" style="margin:0 0 4px"><b>Ce qui a changé</b><button type="button" class="lnk nfall" data-cop>Copier pour un bilan</button></div><ul class="chgl">${L.map(e=>`<li><b>${dShort(e.date)}</b> · <span data-noi18n>${esc(e.chg)}</span></li>`).join('')}</ul>`:'';const c=b.querySelector('[data-cop]');if(c)c.onclick=()=>chgCopy(p.id)}
