/* ---------- 4.1.0 : langage d'influence (module ⑤) ----------
   DB.influence = {items, els, der, mid, aff}
   items : {id, t:'c' citation | 'm' métaphore | 'h' histoire, txt, aut (auteur ou source), note, ti (titre d'histoire), el:{idÉlément: texte ; vak : lettres VAKOG},
            vu (affichages à l'ouverture), rac (fois racontée), racd (dernière date), xpEl (éléments déjà comptés en XP : jamais recomptés), cree, maj}
   els : éléments d'histoire réglables {id, l, k:'txt'|'vak', off (masqué : le texte reste dans chaque histoire)}
   der : identifiants des derniers éléments affichés à l'ouverture (5 au plus) ; mid : compétence qui reçoit les XP ; aff : affichage à l'ouverture.
   Suppression : supprimes.i[id]. Une histoire racontée ou écrite crée une saisie « Entraînement » (pratique délibérée) liée par e.inf. */
const INF_ELS=[{id:'ctx',l:'Contexte',k:'txt'},{id:'dec',l:'Déclencheur',k:'txt'},{id:'take',l:'Takeaway',k:'txt'},{id:'vak',l:'VAKOG',k:'vak'},{id:'use',l:'Usage',k:'txt'}];
const INF_VAK=[['V','Visuel'],['A','Auditif'],['K','Kinesthésique'],['O','Olfactif'],['G','Gustatif']];
const INF_T={c:'Citation',m:'Métaphore',h:'Histoire'};
function infMigrate(d){const I=isObj(d.influence)?d.influence:{};
 I.items=(Array.isArray(I.items)?I.items:[]).filter(x=>isObj(x)&&x.id!=null&&['c','m','h'].includes(x.t)&&!d.supprimes?.i?.[String(x.id)]);
 I.items.forEach(x=>{x.vu=Math.max(0,Math.round(+x.vu||0));x.rac=Math.max(0,Math.round(+x.rac||0));if(!isObj(x.el))x.el={};if(!Array.isArray(x.xpEl))x.xpEl=[]});
 if(!Array.isArray(I.els)||!I.els.some(isObj))I.els=INF_ELS.map(e=>({...e}));
 I.els=I.els.filter(e=>isObj(e)&&e.id!=null&&String(e.l||'').trim()).map(e=>({...e,k:e.k=='vak'?'vak':'txt'}));
 I.der=(Array.isArray(I.der)?I.der:[]).map(String).slice(-5);
 if(I.aff==null)I.aff=true;I.aff=!!I.aff;if(I.mid===undefined)I.mid=null;
 d.influence=I;
 /* 4.3.1 : histoires écrites déjà enregistrées (reconnues à leur texte d'origine) : hors heures ; durée et XP inchangés */
 (d.entrees||[]).forEach(e=>{if(e&&e.hh==null&&e.type=='entrainement'&&e.inf!=null&&/^(Histoire écrite|Story written) ?: /.test(e.com||''))e.hh=true})}/* i18n-ok : textes enregistrés */
/* après la fusion section par section (m3) : rien ne revient de ce qui a été supprimé ; compteurs et éléments comptés en XP au plus haut */
function infMergeFix(R,A,B,sup){const all=[...(A?.items||[]),...(B?.items||[])].filter(isObj);
 R.items=(Array.isArray(R.items)?R.items:[]).filter(x=>isObj(x)&&!sup[String(x.id)]);
 R.items.forEach(x=>{const S=all.filter(y=>String(y.id)===String(x.id));
  x.vu=Math.max(0,...S.map(y=>+y.vu||0));x.rac=Math.max(0,...S.map(y=>+y.rac||0));
  const rd=S.map(y=>y.racd||'').sort().pop();if(rd)x.racd=rd;
  x.xpEl=[...new Set(S.flatMap(y=>Array.isArray(y.xpEl)?y.xpEl.map(String):[]))]});
 R.der=(Array.isArray(R.der)?R.der:[]).map(String).filter((v,i,a)=>a.indexOf(v)===i).slice(-5)}

/* ---------- page Progresser › Influence : registre ---------- */
const INF=()=>DB.influence;
let INFF='all',INFE=null;
const infId=()=>'i'+Date.now().toString(36)+Math.random().toString(36).slice(2,6);
const infEls=()=>INF().els.filter(e=>!e.off);
const infFill=(x,e)=>String(x.el?.[e.id]||'').trim()!=='';
/* un élément ajouté rejoint le peloton : il démarre au plus petit compteur des autres éléments de même famille */
function infPeloton(t){const L=INF().items.filter(x=>t=='h'?x.t=='h':x.t!='h');return L.length?Math.min(...L.map(x=>t=='h'?x.rac:x.vu)):0}
function infAdd(o){const x={id:infId(),t:o.t,txt:'',aut:'',note:'',el:{},vu:0,rac:0,xpEl:[],cree:today(),...o,maj:new Date().toISOString()};
 if(x.t=='h')x.rac=infPeloton('h');else x.vu=infPeloton(x.t);INF().items.push(x);return x}
function renderInf(){const box=$('infC');if(!box||!DB)return;const I=INF(),L=I.items,n=t=>L.filter(x=>x.t==t).length;
 const F=INFF=='all'?L:L.filter(x=>x.t==INFF),cut=s=>{s=String(s||'');return s.length>110?s.slice(0,108)+'…':s};
 const row=x=>`<tr data-inf="${esc(x.id)}"><td><span class="infk infk-${x.t}">${INF_T[x.t]}</span></td>
  <td class="${x.t=='h'?'':'infq'}">${x.t=='h'?`<b data-noi18n>${esc(x.ti||'')}</b>${x.ti?'':'<b>Sans titre</b>'}`:`<span data-noi18n>${LANG=='en'?'“':'« '}${esc(cut(x.txt))}${LANG=='en'?'”':' »'}</span>`}</td><td data-noi18n>${esc(x.aut||'')}</td>
  <td class="num">${x.t=='h'?'–':x.vu}</td><td class="num">${x.t=='h'?(x.rac?`${x.rac}${x.racd?' · '+dShort(x.racd):''}`:'0'):'–'}</td>
  <td class="infact"><button class="ibtn" data-ied="${esc(x.id)}" title="Modifier">✎</button><button class="ibtn" data-idel="${esc(x.id)}" title="Supprimer">🗑</button></td></tr>`;
 box.innerHTML=`<div class="infhead"><span class="seg" id="infSeg" style="margin-left:0">${[['all','Tout',L.length],['c','Citations',n('c')],['m','Métaphores',n('m')],['h','Histoires',n('h')]].map(([k,l,c])=>`<button data-if="${k}" class="${INFF==k?'on':''}">${l} (${c})</button>`).join('')}</span>
  <span class="infbtns"><button class="btn2" data-inew="c">+ Citation</button><button class="btn2" data-inew="m">+ Métaphore</button><button class="btn2" data-inew="h">+ Histoire</button>${n('h')?'<button class="btn2" id="infDraw">🎲 Tirer une histoire</button>':''}</span></div>
  ${F.length?`<table class="inftab"><thead><tr><th>Type</th><th>Texte ou titre</th><th>Auteur · source</th><th class="num">Vu</th><th class="num">Racontée</th><th></th></tr></thead><tbody>${F.map(row).join('')}</tbody></table>`
   :`<p class="hint">${L.length?'Rien dans cette catégorie pour l\'instant.':'Ton registre est vide. Ajoute les citations, métaphores et histoires qui te servent en séance : une citation ou une métaphore s\'affiche à chaque ouverture du carnet.'}</p>`}
  <div class="hint">« Vu » : nombre d'affichages à l'ouverture du carnet. Un élément ajouté démarre au plus petit compteur des autres : il rejoint le peloton, sans repasser en boucle.</div>
  <div class="infopts"><label class="small"><input type="checkbox" id="infAff" ${I.aff?'checked':''}> Afficher une citation ou une métaphore à l'ouverture du carnet</label>
  ${MOD('competences')?`<label class="small">XP d'entraînement vers ${infMetSel('infMidP')}</label>`:''}
  <span class="infbtns"><button class="btn2" id="infPaste">Coller une liste</button>${n('c')?'':'<button class="btn2" id="infSeed">Ajouter 10 citations de départ</button>'}<button class="btn2" id="infElsB">Éléments d'histoire…</button></span></div>`;
 box.querySelectorAll('[data-if]').forEach(b=>b.onclick=()=>{INFF=b.dataset.if;renderInf()});
 box.querySelectorAll('[data-inew]').forEach(b=>b.onclick=()=>infEdit(null,b.dataset.inew));
 box.querySelectorAll('[data-ied]').forEach(b=>b.onclick=ev=>{ev.stopPropagation();infEdit(b.dataset.ied)});
 box.querySelectorAll('tr[data-inf]').forEach(tr=>tr.onclick=()=>infEdit(tr.dataset.inf));
 box.querySelectorAll('[data-idel]').forEach(b=>b.onclick=ev=>{ev.stopPropagation();infDel(b.dataset.idel)});
 $('infAff').onchange=()=>{INF().aff=$('infAff').checked;touch()};if($('infMidP'))$('infMidP').onchange=()=>{INF().mid=$('infMidP').value||null;touch()};
 $('infPaste').onclick=infPasteOpen;$('infElsB').onclick=infElsOpen;if($('infSeed'))$('infSeed').onclick=infSeed;if($('infDraw'))$('infDraw').onclick=()=>infDraw()}
function infDel(id){const I=INF(),i=I.items.findIndex(x=>String(x.id)===String(id));if(i<0)return;const x=I.items[i];
 askBox({t:`Supprimer cet élément ?`,h:`<b>${INF_T[x.t]}</b> · <span data-noi18n>${esc(x.t=='h'?x.ti||'':String(x.txt||'').slice(0,80))}</span><br>Les saisies d'entraînement déjà enregistrées restent. Tu pourras encore revenir en arrière juste après.`,ok:'Supprimer'},
  ()=>{I.items.splice(i,1);DB.supprimes.i=DB.supprimes.i||{};DB.supprimes.i[x.id]=new Date().toISOString();touch();renderInf();
   toast('Élément supprimé','Annuler',()=>{I.items.splice(i,0,x);delete DB.supprimes.i[x.id];touch();renderInf()})})}
/* fenêtre commune : fiche, éléments d'histoire, liste collée, tirage */
const infOpen=(t,h,w)=>{$('infT').textContent=t;$('infB').innerHTML=h;$('infM').querySelector('.modal').style.width=`min(${w||620}px,100%)`;$('infM').classList.add('show');$('infM').querySelector('.modal').scrollTop=0};
const infClose=()=>{$('infM').classList.remove('show');INFE=null};
$('infX').onclick=infClose;$('infM').onclick=e=>{if(e.target===$('infM'))infClose()};
function infVakHTML(v){v=String(v||'');return `<span class="infvak">${INF_VAK.map(([k,l])=>`<button type="button" data-vak="${k}" class="${v.includes(k)?'on':''}">${l}</button>`).join('')}</span>`}
function infEdit(id,t){const x=id!=null?INF().items.find(y=>String(y.id)===String(id)):null;if(id!=null&&!x)return;t=x?x.t:t;INFE={id:x?x.id:null,t};
 const v=k=>esc(x?.[k]||''),E2=x?.el||{};
 const body=t=='h'?`<label class="lab">Titre</label><input id="infTi" value="${v('ti')}" placeholder="Le titre qui te la rappelle">
  ${infEls().map(e=>`<label class="lab">${esc(e.l)}</label>${e.k=='vak'?`<div data-iel="${esc(e.id)}" data-k="vak">${infVakHTML(E2[e.id])}</div>`:`<textarea data-iel="${esc(e.id)}" rows="2">${esc(E2[e.id]||'')}</textarea>`}`).join('')}
  <label class="lab">Source <small>· facultatif</small></label><input id="infAut" value="${v('aut')}" placeholder="Personnelle, livre, film…">`
  :`<label class="lab">${t=='c'?'Citation':'Métaphore'}</label><textarea id="infTxt" rows="3" placeholder="${t=='c'?'Le texte, sans les guillemets':'Ta métaphore'}">${v('txt')}</textarea>
  <label class="lab">${t=='c'?'Auteur':'Source'} <small>${t=='c'?'':'· facultatif'}</small></label><input id="infAut" value="${v('aut')}" placeholder="${t=='c'?'Qui l\'a dit ou écrit':'D\'où elle vient'}">`;
 infOpen(`${x?'Modifier':'Ajouter'} : ${INF_T[t].toLowerCase()}`,`${body}<label class="lab">Note <small>· facultatif</small></label><textarea id="infNote" rows="2" placeholder="Quand t'en servir, ce qu'elle t'évoque…">${v('note')}</textarea>
  ${t=='h'?'<div class="hint">Chaque élément rempli pour la première fois rapporte 1 XP de pratique délibérée (une saisie « Entraînement »). Le modifier ensuite n\'en rapporte pas d\'autre.</div>':''}
  <div class="trfoot">${x?'<button class="btn2" id="infDelB">Supprimer</button>':''}<button class="save" id="infSave">Enregistrer</button></div>`);
 $('infB').querySelectorAll('[data-vak]').forEach(b=>b.onclick=()=>b.classList.toggle('on'));
 if($('infDelB'))$('infDelB').onclick=()=>{infClose();infDel(x.id)};
 $('infSave').onclick=infSave;setTimeout(()=>($('infTi')||$('infTxt'))?.focus(),40)}
function infSave(){const S=INFE;if(!S)return;const val=i=>($(i)?.value||'').trim();
 const o={aut:val('infAut'),note:val('infNote')};
 if(S.t=='h'){o.ti=val('infTi');const el={};$('infB').querySelectorAll('[data-iel]').forEach(n=>{const k=n.dataset.iel;el[k]=n.dataset.k=='vak'?[...n.querySelectorAll('[data-vak].on')].map(b=>b.dataset.vak).join(''):n.value.trim()});o.el=el;
  if(!o.ti){toast('Donne un titre à ton histoire');return}}
 else{o.txt=val('infTxt').replace(/^[«"“\s]+|[»"”\s]+$/g,'');if(!o.txt){toast(S.t=='c'?'Écris la citation':'Écris la métaphore');return}if(S.t=='c'&&!o.aut){toast('Indique l\'auteur de la citation');return}}
 let x=S.id!=null?INF().items.find(y=>String(y.id)===String(S.id)):null;
 if(x){if(o.el)o.el={...x.el,...o.el};Object.assign(x,o,{maj:new Date().toISOString()})}else x=infAdd({t:S.t,...o});
 const xp=S.t=='h'?infXpWritten(x):0;
 infClose();touch();renderAll();toast(`${INF_T[S.t]} enregistrée${xp?` · +${xp} XP`:''}`)}
/* ---------- XP d'entraînement : une saisie « Entraînement » (pratique délibérée, 10 min = 1 XP) ----------
   Histoire écrite : 10 min par élément rempli pour la première fois (1 XP chacun) ; x.xpEl garde les éléments déjà comptés, jamais recomptés ;
   e.hh : ces minutes donnent des XP mais ne comptent pas dans les heures (4.3.1)
   (modifier, vider puis remplir à nouveau ne rapporte rien). Histoire racontée : durée choisie, 5 min par défaut (1 XP).
   Les XP vont à la compétence INF().mid si le module ② est affiché ; sinon ils attendent dans « XP à répartir ». */
const infMets=()=>mActive().filter(m=>!m.fc);
const infMid=()=>{const m=INF().mid;return m!=null&&infMets().some(x=>String(x.id)===String(m))?String(m):null};
function infEntry(dur,com,iid,hh){const e={id:nextId(E()),maj:new Date().toISOString(),date:today(),type:'entrainement',dur:Math.max(0,Math.round(+dur||0)),pid:null,com,inf:String(iid),...(hh?{hh:true}:{})};
 const mid=infMid(),B=xpBudget(e);if(MOD('competences')&&mid&&B>0)e.xp={[mid]:B};E().push(e);return B}
function infXpWritten(x){const N=infEls().filter(e=>infFill(x,e)&&!x.xpEl.includes(String(e.id))).map(e=>String(e.id));if(!N.length)return 0;
 x.xpEl=[...x.xpEl,...N];return infEntry(N.length*10,(LANG==='en'?'Story written: ':'Histoire écrite : ')+(x.ti||''),x.id,true)}/* i18n-ok : texte de la saisie, enregistré dans la langue du carnet */
function infMetSel(id){const M=infMets(),m=infMid();return `<select id="${id}"><option value="">${MOD('competences')?'À répartir plus tard':'XP à répartir'}</option>${M.map(x=>`<option value="${esc(x.id)}" ${String(x.id)===m?'selected':''}>${esc(x.l)}</option>`).join('')}</select>`}
const INF_CMP='Langage d\'influence';
function infCmpNew(){const C=CFG(),M=C.metriques,ex=M.find(m=>!m.fc&&fold(m.l)===fold(INF_CMP));if(ex){ex.actif=true;return String(ex.id)}
 const n=[...M.map(m=>m.id),...Object.keys(DB.supprimes?.m||{})].reduce((a,id)=>Math.max(a,+String(id).slice(1)||0),0)+1;M.push({id:'m'+n,l:INF_CMP,actif:true,min:'',max:''});return 'm'+n}

/* ---------- entraînement : tirer une histoire ---------- */
let INFHD=[];
function infDraw(id){const H=INF().items.filter(x=>x.t=='h');if(!H.length)return;
 const x=id?H.find(y=>String(y.id)===String(id))||H[0]:infPick(H,y=>y.rac,INFHD);INFHD=[...INFHD.filter(d=>d!==String(x.id)),String(x.id)].slice(-5);
 const val=e=>{const v=x.el?.[e.id];if(e.k=='vak')return INF_VAK.filter(([k])=>String(v||'').includes(k)).map(([,l])=>l).join(', ');return String(v||'').trim()};
 infOpen('Tirer une histoire',`<div class="hint" style="margin-top:0"><span>${x.rac?`Racontée ${x.rac} fois`:'Jamais racontée'}</span>${x.racd?` · <span>dernière fois :</span> <span data-noi18n>${dShort(x.racd)}</span>`:''}. <span>Raconte-la à voix haute, puis déplie pour vérifier.</span></div>
  <div class="infti" data-noi18n>${esc(x.ti||'')}</div>
  ${infEls().map(e=>{const v=val(e);return `<details class="infd"><summary>${esc(e.l)}</summary>${v?`<div data-noi18n>${esc(v).replace(/\n/g,'<br>')}</div>`:'<div><i class="hint">Pas encore écrit.</i></div>'}</details>`}).join('')}
  <div class="trfoot">${INF().items.filter(y=>y.t=='h').length>1?'<button class="btn2" id="infOther">Une autre</button>':''}<button class="btn2" id="infAll">Tout déplier</button><button class="save" id="infTold">✓ Je l'ai racontée</button></div>
  <div id="infXp"></div>`,640);
 if($('infOther'))$('infOther').onclick=()=>infDraw();
 $('infAll').onclick=()=>{const D=[...$('infB').querySelectorAll('details')],o=!D.every(d=>d.open);D.forEach(d=>d.open=o)};
 $('infTold').onclick=()=>{$('infTold').disabled=true;const d=TM.entrainement?.d||5;
  $('infXp').innerHTML=`<div class="infxp"><b>Histoire racontée</b> · compte dans ta pratique délibérée (saisie « Entraînement »)
   <div class="infxpr"><label><span class="lab">Durée (min)</span><input id="infDur" type="number" min="1" step="1" value="${d}"></label>
   <label><span class="lab">XP vers la compétence</span>${infMetSel('infMid')}</label>${MOD('competences')&&!infMets().some(m=>fold(m.l)===fold(INF_CMP))?'<button class="btn2" id="infCmp">Créer « Langage d\'influence »</button>':''}</div>
   <div class="hint" id="infXpN"></div><div class="trfoot"><button class="btn2" id="infXpNo">Annuler</button><button class="save" id="infXpOk">Enregistrer</button></div></div>`;
  const upd=()=>{const b=Math.round((+$('infDur').value||0)/10);$('infXpN').textContent=b?`+${b} XP`:'Moins de 5 min : pas d\'XP, la saisie compte quand même.'};
  $('infDur').oninput=upd;upd();
  if($('infCmp'))$('infCmp').onclick=()=>{const id=infCmpNew();INF().mid=id;metChanged();touch();$('infMid').outerHTML=infMetSel('infMid');$('infCmp').remove();toast('Compétence « Langage d\'influence » créée')};
  $('infXpNo').onclick=()=>{$('infXp').innerHTML='';$('infTold').disabled=false};
  $('infXpOk').onclick=()=>{INF().mid=$('infMid').value||null;x.rac++;x.racd=today();x.maj=new Date().toISOString();
   const B=infEntry(+$('infDur').value||0,(LANG==='en'?'Story told: ':'Histoire racontée : ')+(x.ti||''),x.id);/* i18n-ok : texte de la saisie */
   infClose();touch();renderAll();toast(`Histoire racontée${B?` · +${B} XP`:''}`)};
  $('infXp').scrollIntoView({block:'nearest'})}}

/* éléments d'histoire réglables (communs au carnet) */
function infElsOpen(){const L=INF().els.map(e=>({...e}));
 const draw=()=>{infOpen('Éléments d\'histoire',`<div class="hint" style="margin-top:0">Les éléments proposés dans chaque histoire. Masquer un élément garde son texte dans les histoires ; renommer ne change pas le texte.</div>
  <div class="infels">${L.map((e,i)=>`<div class="infel"><input data-elv="${i}" value="${esc(e.l)}"><label class="small"><input type="checkbox" data-eloff="${i}" ${e.off?'':'checked'}> affiché</label>
   <button class="ibtn" data-elu="${i}" title="Monter" ${i?'':'disabled'}>↑</button><button class="ibtn" data-eld="${i}" title="Descendre" ${i<L.length-1?'':'disabled'}>↓</button></div>`).join('')}</div>
  <button class="btn2" id="infElAdd">+ Ajouter un élément</button>
  <div class="trfoot"><button class="save" id="infElSave">Enregistrer</button></div>`,520);
  const sync=()=>$('infB').querySelectorAll('[data-elv]').forEach(n=>L[+n.dataset.elv].l=n.value);
  $('infB').querySelectorAll('[data-eloff]').forEach(n=>n.onchange=()=>{L[+n.dataset.eloff].off=!n.checked});
  $('infB').querySelectorAll('[data-elu],[data-eld]').forEach(b=>b.onclick=()=>{sync();const i=+(b.dataset.elu??b.dataset.eld),j=b.dataset.elu!=null?i-1:i+1;[L[i],L[j]]=[L[j],L[i]];draw()});
  $('infElAdd').onclick=()=>{sync();let n=1;while(L.some(e=>e.id=='e'+n))n++;L.push({id:'e'+n,l:'Nouvel élément',k:'txt'});draw()};
  $('infElSave').onclick=()=>{sync();const K=L.filter(e=>String(e.l).trim()).map(e=>({...e,l:String(e.l).trim()}));if(!K.length){toast('Garde au moins un élément');return}
   INF().els=K.map(e=>{const o={id:e.id,l:e.l,k:e.k};if(e.off)o.off=true;return o});touch();infClose();renderInf();toast('Éléments d\'histoire enregistrés')}};
 draw()}

/* coller une liste : une ligne par élément, « texte — auteur » */
function infPasteOpen(){infOpen('Coller une liste',`<div class="hint" style="margin-top:0">Une ligne par élément. Ce qui suit le dernier tiret (— ou -) est l'auteur ou la source. Les lignes déjà présentes sont ignorées.</div>
 <div class="seg" id="infPT" style="margin:10px 0 0"><button data-pt="c" class="on">Citations</button><button data-pt="m">Métaphores</button></div>
 <textarea id="infPL" rows="9" placeholder="${LANG==='en'?'Know thyself. — Socrates':'Connais-toi toi-même. — Socrate'}"></textarea><div class="hint" id="infPN"></div><!-- i18n-ok : exemple FR ou EN -->
 <div class="trfoot"><button class="save" id="infPS">Ajouter</button></div>`);let T='c';
 const parse=()=>{const have=new Set(INF().items.map(x=>fold(String(x.txt||'')).trim()));const out=[];
  $('infPL').value.split(/\r?\n/).forEach(l=>{l=l.trim();if(!l)return;const m=l.match(/^(.*\S)\s+[—–-]\s+([^—–-]+)$/);let txt=(m?m[1]:l).replace(/^[«"“\s]+|[»"”\s]+$/g,''),aut=m?m[2].trim():'';
   const k=fold(txt).trim();if(!txt||have.has(k))return;have.add(k);out.push({txt,aut})});return out};
 const upd=()=>{const P=parse(),na=P.filter(p=>!p.aut).length;$('infPN').textContent=P.length?`${pl(P.length,'élément')} à ajouter${T=='c'&&na?` · ${na} sans auteur`:''}`:''};/* i18n-ok : clés {0} élément(s) / citation(s) au dictionnaire */
 $('infPT').querySelectorAll('[data-pt]').forEach(b=>b.onclick=()=>{T=b.dataset.pt;$('infPT').querySelectorAll('button').forEach(x=>x.classList.toggle('on',x===b));upd()});
 $('infPL').oninput=upd;
 $('infPS').onclick=()=>{const P=parse();if(!P.length){toast('Rien de nouveau à ajouter');return}P.forEach(p=>infAdd({t:T,...p}));touch();infClose();INFF='all';renderInf();toast(`${pl(P.length,'élément')} ajouté${P.length>1?'s':''}`)}}/* i18n-ok : clés {0} élément(s) / citation(s) au dictionnaire */
/* citations de départ : auteurs du domaine public */
const INF_SEED=[/* [FR, EN, auteur FR, auteur EN] : choisies selon la langue du carnet */
 ["Ce n'est pas parce que les choses sont difficiles que nous n'osons pas, c'est parce que nous n'osons pas qu'elles sont difficiles.","It is not because things are difficult that we do not dare; it is because we do not dare that they are difficult.",'Sénèque','Seneca'],/* i18n-ok */
 ["Ce qui trouble les hommes, ce ne sont pas les choses, mais les jugements qu'ils portent sur les choses.","Men are disturbed not by things, but by the views they take of them.",'Épictète','Epictetus'],/* i18n-ok */
 ["Il n'est point de vent favorable pour celui qui ne sait où il va.","No wind is favourable to the one who does not know where he is going.",'Sénèque','Seneca'],/* i18n-ok */
 ["Chaque homme porte la forme entière de l'humaine condition.","Every man bears the whole form of the human condition.",'Montaigne','Montaigne'],/* i18n-ok */
 ["Connais-toi toi-même.","Know thyself.",'Socrate','Socrates'],/* i18n-ok */
 ["Rien n'est permanent, sauf le changement.","Nothing is permanent except change.",'Héraclite','Heraclitus'],/* i18n-ok */
 ["Le cœur a ses raisons que la raison ne connaît point.","The heart has its reasons which reason knows nothing of.",'Pascal','Pascal'],/* i18n-ok */
 ["Le bonheur de ta vie dépend de la qualité de tes pensées.","The happiness of your life depends upon the quality of your thoughts.",'Marc Aurèle','Marcus Aurelius'],/* i18n-ok */
 ["Deviens ce que tu es.","Become who you are.",'Pindare','Pindar'],/* i18n-ok */
 ["Ce n'est pas que nous ayons peu de temps, c'est que nous en perdons beaucoup.","It is not that we have a short time to live, but that we waste a lot of it.",'Sénèque','Seneca']];/* i18n-ok */
function infSeed(){const have=new Set(INF().items.map(x=>fold(String(x.txt||'')).trim()));let n=0;
 const en=LANG==='en';INF_SEED.forEach(([f,g,af,ag])=>{const txt=en?g:f,aut=en?ag:af;if(have.has(fold(txt).trim()))return;infAdd({t:'c',txt,aut});n++});touch();renderInf();toast(`${pl(n,'citation')} ajoutée${n>1?'s':''}`)}/* i18n-ok : clés {0} élément(s) / citation(s) au dictionnaire */

/* ---------- plein écran à l'ouverture du carnet ----------
   Seulement quand le carnet s'ouvre alors qu'il était fermé (premier démarrage de l'onglet ou de la fenêtre) : ni au déverrouillage
   après un verrouillage, ni au rechargement de la page dans le même onglet (sessionStorage). Rien d'autre à l'écran ; « Passer » au bout de 3 s.
   Tirage parmi les citations et métaphores : poids = 1 / (1 + vu − vu_min), jamais un des 5 derniers affichés (s'il y en a moins de 6 : tous sauf un). */
let INFBOOT=true;
const INFSK='cdc_inf_vu';
function infPick(L,cnt,der){if(!L.length)return null;const D=(der||[]).map(String),keep=Math.min(5,L.length-1),ex=new Set(keep>0?D.slice(-keep):[]);
 const C=L.filter(x=>!ex.has(String(x.id))),P=C.length?C:L,mn=Math.min(...P.map(cnt)),W=P.map(x=>1/(1+cnt(x)-mn)),S=W.reduce((a,b)=>a+b,0);
 let r=Math.random()*S;for(let i=0;i<P.length;i++){r-=W[i];if(r<=0)return P[i]}return P[P.length-1]}
function infSplashOk(){if(SHOT)return false;try{if(sessionStorage.getItem(INFSK))return false}catch(e){}
 const I=DB?.influence;return !!(DB&&MOD('influence')&&I&&I.aff&&I.items.some(x=>x.t!='h'))}
function infSplash(){const first=INFBOOT;INFBOOT=false;if(!first||!infSplashOk())return Promise.resolve();
 try{sessionStorage.setItem(INFSK,'1')}catch(e){}
 const I=INF(),x=infPick(I.items.filter(y=>y.t!='h'),y=>y.vu,I.der);if(!x)return Promise.resolve();
 if(!READONLY){x.vu++;I.der=[...I.der.filter(d=>d!==String(x.id)),String(x.id)].slice(-5);touch()}
 return new Promise(res=>{const d=document.createElement('div');d.id='infFS';d.className='inffs';
  d.innerHTML=`<span class="inftag">${INF_T[x.t]}</span><blockquote data-noi18n><q>${esc(x.txt)}</q>${x.aut?`<cite>— ${esc(x.aut)}</cite>`:''}</blockquote><button type="button" class="infskip" disabled>Passer</button><span class="infbar"></span>`;
  document.body.appendChild(d);const b=d.querySelector('.infskip');let ok=false;
  const end=()=>{if(!ok)return;document.removeEventListener('keydown',key,true);d.classList.add('out');setTimeout(()=>d.remove(),250);res()};
  const key=e=>{if(e.key=='Enter'||e.key=='Escape'){e.preventDefault();e.stopPropagation();end()}};
  document.addEventListener('keydown',key,true);b.onclick=end;
  setTimeout(()=>{ok=true;b.disabled=false;b.focus()},3000)})}
