/* =========================================================
   ONGLETS RÉSUMÉ ET TRANSCRIPT (4.5.0) : coller, enregistrer, relire, chercher, parcourir, anonymiser.
   Les textes vivent dans un fichier par séance (04b-textes.js). DX = textes de la fenêtre ouverte {st: load | ok | err, c, base, …} ;
   DOCS.r (onglet 4) et DOCS.t (onglet 5). « Enregistrer le transcript » écrit le fichier tout de suite ; un texte en cours de frappe
   est gardé dans ce même fichier (br / bt), jamais dans le brouillon du carnet.
   ========================================================= */
/* ---------- comparaison sans accents ni majuscules ; m = position d'origine de chaque caractère comparé ---------- */
function pli(s){let t='';const m=[];for(let i=0;i<s.length;i++){const c=s.charCodeAt(i);
  if(c<128){t+=c>64&&c<91?String.fromCharCode(c+32):s[i];m.push(i);continue}
  for(const z of s[i].normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().replace(/[’‘]/g,"'").replace('œ','oe').replace('\u00e6','ae').replace(/[\u00a0\u202f]/g,' ')){t+=z;m.push(i)}}
 m.push(s.length);return{t,m}}
function pliFind(F,q){const R=[];let i=0;while((i=F.t.indexOf(q,i))>=0){R.push([F.m[i],F.m[i+q.length-1]+1]);i+=q.length}return R}

/* ---------- lecture d'un transcript ----------
   « **[00:12:34] Coach :** texte », une réplique par paragraphe ; tolère [12:34], l'absence de gras, les lignes sans horodatage ou sans nom.
   Rend [{h}] titres et [{s,w,x}] répliques : s = secondes, w = qui parle, x = texte. Rien n'est écarté. */
const TRHO=/^(\*\*)?\s*\[(?:(\d{1,2}):)?(\d{1,3}):(\d{2})\]\s*(.*)$/,TRW=/^(\*\*)?\s*([^*:]{1,40}?)\s*(\*\*)?\s*:\s*(\*\*)?\s*(.*)$/s,
 TRK=/^(coach|client|cliente|coache|coachee|\[[^\]]+\]|(voix|voice|speaker|locuteur|intervenant|participant)\s*\d*)$/;
function trParse(txt){const L=String(txt||'').replace(/\r/g,'').split('\n').map(l=>l.trim()),N={};
 const cut=l=>{const m=l.match(TRHO);return m?{b:!!m[1],s:(+m[2]||0)*3600+ +m[3]*60+ +m[4],x:m[5]}:{b:/^\*\*/.test(l),s:null,x:l.replace(/^\*\*/,'')}};
 const P=L.map(l=>{if(!l)return null;const h=l.match(/^#+\s+(.*)$/);if(h)return{h:h[1]};const c=cut(l),m=c.x.match(TRW);
  if(m&&/[\p{L}\d]/u.test(m[2])){c.w=m[2];c.k=pli(m[2]).t;c.g=c.b&&!!(m[3]||m[4]);c.y=m[5];N[c.k]=(N[c.k]||0)+1}return c});
 /* un nom suivi de « : » n'est un nom que s'il est connu, écrit en gras, ou revient (« Je voulais dire : … » reste du texte) */
 const who=c=>c.w!=null&&(TRK.test(c.k)||c.g||(N[c.k]>1&&c.k.split(' ').length<4&&/^\p{Lu}/u.test(c.w)));
 const R=[];P.forEach((c,i)=>{if(!c)return;if(c.h!=null){R.push({h:c.h});return}const ok=who(c),x=ok?c.y:c.b&&c.s!=null?c.x.replace(/^\*\*|\*\*$/g,''):c.s==null?L[i]:c.x,z=R[R.length-1];
  if(c.s==null&&!ok&&i&&P[i-1]&&z&&z.h==null){z.x+='\n'+x;return}R.push({...(c.s!=null?{s:c.s}:{}),...(ok?{w:c.w}:{}),x})});return R}
const hms=v=>[v/3600|0,v%3600/60|0,v%60|0].map((x,i)=>i?pad(x):x).join(':');

/* ---------- anonymiser : règles de Transcrire ----------
   une seule passe (un masque posé n'est jamais remplacé) ; e-mails, téléphones et liens d'abord, puis les termes, du plus long au plus court,
   mots entiers, sans tenir compte des accents ni des majuscules ; à égalité, l'écriture exacte l'emporte. Masque vide = garder tel quel. */
const AW='\\p{L}\\p{M}\\p{N}_',ANC=[['[Email]',`(?<![${AW}.+-])[${AW}.+-]+@[${AW}-]+(?:\\.[${AW}-]+)+(?![${AW}])`],
 ['[Téléphone]',`(?<![${AW}])(?:\\+33[\\s.-]?(?:\\(0\\)\\s?)?|0033[\\s.-]?|0)[1-9](?:[\\s.-]?\\d{2}){4}(?!\\d)`],['[URL]',`(?<![${AW}])(?:https?://|www\\.)[^\\s<>\\])"']*[^\\s<>\\])"'.,;:!?…]`]];
const ANV={};{for(let i=0xC0;i<0x1F00;i++){if(i==0x250)i=0x1E00;const c=String.fromCharCode(i),b=c.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase();if(b.length==1&&/[a-z]/.test(b)&&b!==c.toLowerCase())ANV[b]=(ANV[b]||'')+c}}
const anPat=t=>[...t.trim().replace(/\s+/g,' ')].map(c=>{if(c==' ')return'\\s+';if(/['’‘]/.test(c))return"['’‘]";const b=c.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase();return ANV[b]?`[${b}${ANV[b]}]`:c.replace(/[.*+?^${}()|[\]\\\/]/g,'\\$&')}).join('');
const anKey=t=>pli(String(t).trim().replace(/\s+/g,' ')).t;
function anoT(s,L){s=String(s||'').normalize('NFC').replace(/^# Transcription brute - /,'# '+TR('Transcription anonymisée')+' - ');
 const T=(L||[]).filter(x=>x.t.trim()&&x.m.trim()).map(x=>({k:anKey(x.t.normalize('NFC')),t:x.t.trim().normalize('NFC'),m:x.m.trim()})).sort((a,b)=>b.t.length-a.t.length);
 const re=new RegExp([...ANC.map(c=>`(${c[1]})`),...(T.length?[`((?<![${AW}])(?:${T.map(x=>anPat(x.t)).join('|')})(?![${AW}]))`]:[])].join('|'),'giu');
 return s.replace(re,(m,a,b,c)=>{if(a)return ANC[0][0];if(b)return TR(ANC[1][0]);if(c)return TR(ANC[2][0]);const k=anKey(m);return(T.find(x=>x.t===m)||T.find(x=>x.k===k)||{m}).m})}
/* mots courants qui portent souvent une majuscule sans être un nom propre */
const ANCOM=new Set(('coach client cliente madame monsieur mme lundi mardi mercredi jeudi vendredi samedi dimanche janvier fevrier mars avril mai juin juillet aout septembre octobre novembre decembre noel '
 +'bonjour merci oui non bon alors donc voila ouais okay super bref enfin euh bah ben '
 +'monday tuesday wednesday thursday friday saturday sunday january february march april may june july august september october november december christmas yes hello thanks well okay').split(' '));
/* noms propres peut-être oubliés : majuscule ailleurs qu'en début de phrase ; mots qui se suivent réunis (« Nova Conseil ») ; un nom repéré une fois est compté partout */
function anSus(s,L){const kn=new Set((L||[]).flatMap(x=>[anKey(x.t),...anKey(x.t).split(' ')])),W='\\p{Lu}[\\p{L}\\p{M}]{2,}(?:-\\p{Lu}[\\p{L}\\p{M}]+)*',C=new Map();
 let b=s.replace(/\[[^\[\]\n]{1,60}\]/g,m=>'\u0001'.repeat(m.length));const no=w=>ANCOM.has(anKey(w))||kn.has(anKey(w)),add=w=>{const V=w.split(' ');while(V.length&&no(V[0]))V.shift();while(V.length&&no(V[V.length-1]))V.pop();if(V.length&&!V.every(no))C.set(anKey(V.join(' ')),V.join(' '))};
 for(const m of b.matchAll(new RegExp(`(?<![\\p{L}\\p{M}\\p{N}])${W}(?: ${W})*`,'gu'))){const p=b.slice(Math.max(0,m.index-12),m.index),q=p.replace(/[ \t\u00a0\u202f«»“”"(*#▾▸•–—-]+$/,'');
  if(!q||/[.!?:\n…]$/.test(q)||/[«“"]\s*$/.test(p)){const r=m[0].split(' ').slice(1).join(' ');if(r)add(r)}else add(m[0])}
 /* les plus longs d'abord : « Conseil » ne compte pas une deuxième fois ce que « Nova Conseil » a déjà pris */
 return[...C.values()].sort((x,y)=>y.length-x.length).map(w=>{let n=0;b=b.replace(new RegExp(`(?<![${AW}])${w}(?![${AW}])`,'gu'),m=>{n++;return'\u0001'.repeat(m.length)});return{w,n}}).filter(x=>x.n).sort((x,y)=>y.n-x.n||byName(x.w,y.w))}
/* termes de la personne ; tant qu'elle n'en a pas, son prénom et son nom sont proposés */
function anTerms(p=S.pid!=null?pById(S.pid):null){if(!p)return J1(SF.anon||[]);if(Array.isArray(p.anon))return J1(p.anon);
 const [a,...z]=p.nom.trim().split(/\s+/),en=LANG==='en';return[...(a?[{t:a,m:en?'[First name]':'[Prénom]'}]:[]),...(z.length?[{t:z.join(' '),m:en?'[Last name]':'[Nom]'}]:[])]}/* i18n-ok : masques, dans la langue du carnet */
let ANT=null;
function anSave(now){clearTimeout(ANT);ANT=null;if(!DX||!DX.terCh||!DB)return;const go=()=>{ANT=null;if(!DX||!DX.terCh||!DB)return;DX.terCh=false;const L=J1(DX.ter.filter(x=>x.t.trim())),p=DX.pid!=null?pById(DX.pid):null;
  if(!p){if(SF)SF.anon=L;return}if(READONLY||JSON.stringify(p.anon)===JSON.stringify(L))return;p.anon=L;p.maj=new Date().toISOString();touch()};now?go():ANT=setTimeout(go,1500)}

/* ---------- textes de la fenêtre ouverte ---------- */
let DX=null,DXT=null,repo=false;/* repo : liste des repères ouverte, d'une séance à l'autre */
const dxTx=()=>SF.mode=='edit'?SF.e.tx:S.tx;
const dxOn=()=>SF.mode!='prep'&&(SUIVI(S.type)||!!dxTx());
/* la référence part dans le carnet avant le premier texte : un fichier écrit n'est jamais orphelin */
function dxRef(){let t=dxTx();if(t)return t;t={id:txId(),r:false,t:false};if(SF.mode=='edit'){SF.e.tx=t;touch()}else{S.tx=t;sfFlush()}DX.fresh=true;return t}
function dxMark(t,p){let c=false;for(const k in p){const v=p[k];if(k=='b'&&!v){if(t.b){delete t.b;c=true}}else if(t[k]!==v){t[k]=v;c=true}}if(!c||!DB)return;if(SF&&SF.mode!='edit'&&S.tx===t)sfFlush();else touch()}
const dxPend=(c,t)=>['r','t'].filter(k=>c['b'+k]).join('');
async function dxLoad(){const w=DX={st:'load',c:null,base:{},err:null,note:'',pid:null,ter:null},tx=dxTx(),st=txState();docsDraw();
 try{if(!tx){if(st!='ok'&&st!='demo')throw new TxErr(st);w.c=txEmpty()}
  else{const{c,left,got}=await txLoad(tx);if(DX!==w)return;w.c=c;
   if(left.length)w.note='Un autre fichier de cette séance n\'a pas pu être lu : il est gardé, et sera réuni à celui-ci dès qu\'il sera lisible.';
   if(got&&got.length&&!READONLY){await txWrite(tx.id,c);txDrop(DB,{id:got[0],a:got.slice(1)});if(left.length)tx.a=left;else delete tx.a;touch();if(DX!==w)return}
   if(!READONLY)dxMark(tx,{r:!!c.r.trim(),t:!!c.t.trim(),b:dxPend(c)})}
  w.base={r:w.c.rm||'',t:w.c.tm||''};w.st='ok'}
 catch(e){if(DX!==w)return;/* l'état ne change qu'une fois tout prêt à afficher */if(tx&&(e.k=='absent'||e.k=='illisible'))w.cop=await txCopies(tx.id).catch(()=>[]);if(DX!==w)return;w.err=e;w.st='err'}
 docsDraw()}
/* textes en cours de frappe : dans leur fichier, à la place du brouillon ; faux si rien n'a pu être écrit (gardés alors en mémoire) */
async function docFlush(){clearTimeout(DXT);DXT=null;if(!SF||!DX||DX.st!='ok'||READONLY)return true;const w=DX,p={},V=[];
 for(const o of Object.values(DOCS)){if(!o.edit)continue;const v=o.val();if(v===o.fl)continue;const same=v===w.c[o.k];if(same&&!w.c['b'+o.k]){o.fl=v;continue}p['b'+o.k]=same?null:{x:v,b:w.base[o.k]||'',le:new Date().toISOString()};V.push([o,v])}
 if(!V.length)return true;const t=dxRef(),n=dxPend({...w.c,...p});
 try{if(w.fresh&&!DB.demo){w.fresh=false;clearTimeout(saveT);await persist()}await txWrite(t.id,p)}catch(e){await txStash(t.id,p);w.werr=e;if(DX===w)docsNote();return false}
 w.werr=null;Object.assign(w.c,p);if(DX===w)V.forEach(([o,v])=>o.fl=v);dxMark(t,{b:n});if(DX===w)docsNote();return true}
const docDirty=()=>!!SF&&!!DX&&DX.st=='ok'&&Object.values(DOCS).some(o=>o.edit&&o.val()!==o.fl);
function docTouch(){if(!SF||DXT)return;DXT=setTimeout(()=>{DXT=null;const f=()=>{if(DX)DX.lf=Date.now()};docFlush().then(f,f)},Math.max(1200,(DX?.lf||0)+8000-Date.now()))}
/* « Enregistrer le résumé / le transcript » ; then : suite, après confirmation si le texte a changé ailleurs */
async function docSave(o,force,then){const w=DX,k=o.k,v=o.val(),now=new Date().toISOString();if(!w||w.st!='ok'||o.busy)return false;if(READONLY){toast(TXMSG.lecture[0]);return false}
 if(v===w.c[k]&&!w.c['b'+k]){o.mode(false);if(then)then();return true}
 o.busy=true;clearTimeout(DXT);DXT=null;const t=dxRef(),p={[k]:v,[k+'m']:now,['b'+k]:null};
 try{if(w.fresh&&!DB.demo){w.fresh=false;clearTimeout(saveT);await persist()}await txWrite(t.id,p,{base:{[k+'m']:w.base[k]||''},force})}
 catch(e){o.busy=false;if(DX!==w){await txStash(t.id,{['b'+k]:{x:v,b:w.base[k]||'',le:now}});return false}
  if(e.k=='conflit')askBox({t:'Ce texte a changé ailleurs',h:'Il a été modifié dans une autre fenêtre ou sur un autre ordinateur depuis que tu l\'as ouvert. Enregistrer garde ta version ; l\'autre reste dans les sauvegardes.',ok:'Enregistrer ma version',no:'Revenir'},()=>docSave(o,true,then));
  else{w.werr=e;docsNote();toast(txSay(e))}return false}
 o.busy=false;Object.assign(w.c,p);w.base[k]=now;w.werr=null;dxMark(t,{[k]:!!v.trim(),b:dxPend(w.c)});
 if(DX===w){o.fl=v;/* tapé pendant l'écriture : on reste en modification */if(o.val()===v)o.mode(!v.trim());docsNote();sfMsg()}if(then)then();return true}
/* « Enregistrer » la saisie enregistre aussi un texte resté en modification */
const docWait=()=>{if(!SF||SF.mode=='prep')return false;const t=dxTx();if(!DX||DX.st!='ok')return !!(t&&t.b)&&!(DX&&DX.st=='err');return Object.values(DOCS).some(o=>!!DX.c['b'+o.k]||(o.edit&&o.val()!==DX.c[o.k]))};
async function docCommit(then){if(!DX)await dxLoad();if(!SF||!DX)return;if(DX.st=='load')return;if(DX.st!='ok'){SF.tab=(dxTx()?.b||'t')[0]=='r'?'p4':'p5';sfRender();toast(txSay(DX.err));return}
 Object.values(DOCS).forEach(o=>o.draw());/* un texte en attente dans un onglet pas encore ouvert compte aussi */
 const L=Object.values(DOCS).filter(o=>o.edit&&(o.val()!==DX.c[o.k]||DX.c['b'+o.k])),go=i=>{if(i>=L.length)return then();docSave(L[i],false,()=>go(i+1)).then(ok=>{if(!ok&&SF){SF.tab=L[i].p;sfRender()}})};go(0)}
/* « Annuler mes modifications » : les textes en attente partent aussi */
function docUndo(){const t=SF&&dxTx();if(!t||!t.b)return;clearTimeout(DXT);DXT=null;delete t.b;touch();txWrite(t.id,{br:null,bt:null}).catch(()=>{});if(DX&&DX.c)DX.c.br=DX.c.bt=null;Object.values(DOCS).forEach(o=>{o.fl=o.val()})}
/* fermeture de la fenêtre : plus aucun texte à l'écran ni en mémoire */
function docReset(){anSave(true);clearTimeout(DXT);DXT=null;DX=null;Object.values(DOCS).forEach(o=>o.wipe())}
addEventListener('beforeunload',ev=>{if(TXW.size||docDirty()){docFlush();ev.preventDefault();ev.returnValue=''}});
document.addEventListener('visibilitychange',()=>{if(document.visibilityState=='hidden'&&docDirty())docFlush()});

/* ---------- écran ---------- */
/* entoure des passages [a,b] du texte d'un élément */
function wrapR(el,R,mk){const w=document.createTreeWalker(el,NodeFilter.SHOW_TEXT),N=[];let n,p=0;while(n=w.nextNode()){N.push([n,p]);p+=n.data.length}
 for(const[n,o]of N){const s=n.data,z=o+s.length,F=document.createDocumentFragment();let q=0,hit=false;R.forEach(([a,b],i)=>{if(b<=o||a>=z)return;hit=true;const x=Math.max(a-o,0),y=Math.min(b-o,s.length);if(x>q)F.append(s.slice(q,x));const e=mk(i);e.textContent=s.slice(x,y);F.append(e);q=y});if(!hit)continue;if(q<s.length)F.append(s.slice(q));n.replaceWith(F)}}
const DOCS={};
function docMake(k,p,o){const root=document.querySelector(`#ov .sfp[data-p="${p}"]`),q=x=>root.querySelector(x),D={k,p,edit:false,anon:false,fl:'',busy:false,drawn:false};let U=[],H=[],qi=0,TO=[],TP=[],dur=0,auto=0,qT=null,rT=null,col=false,RB='',RM=true;
 root.innerHTML=`<div class="docst hide"></div><div class="docn hide"></div>
 <div class="tb tv"><input class="fin q" type="search" placeholder="Rechercher…" title="Sans tenir compte des accents ni des majuscules" autocomplete="off"><span class="n" aria-live="polite"></span><button type="button" class="btn2 up" aria-label="Occurrence précédente">↑</button><button type="button" class="btn2 dn" aria-label="Occurrence suivante">↓</button><span style="flex:1"></span>${o.tr?'<button type="button" class="btn2 rep0" aria-pressed="false">Repères</button>':''}<button type="button" class="btn2 mod">Modifier</button><button type="button" class="btn2 ano0">Anonymiser</button></div>
 ${o.tr?'<div class="tps tv"><div class="frs"><div class="bnd" data-noi18n></div><div class="rail"><input type="range" min="0" step="1" aria-label="Position dans la séance"><div class="reps" data-noi18n></div></div></div><output data-noi18n></output></div>':''}
 <div class="tb te hide"><span class="hint">${o.aide}</span><span style="flex:1"></span><button type="button" class="btn2 no">Annuler</button><button type="button" class="save ok">${o.ok}</button></div>
 <div class="trw">${o.tr?'<div class="ano rpp hide"></div><div class="tr vue" tabindex="0" data-noi18n></div><textarea class="tr sai hide" aria-label="Transcript" placeholder="Colle ici le transcript…" spellcheck="false"></textarea><button type="button" class="rpl hide" title="Ajouter un repère ici" aria-label="Ajouter un repère ici">+</button>':'<div class="bloc"><div class="bt hide"><b>Résumé</b><span class="r"><span class="outils"></span></span></div><div class="vue" data-noi18n></div></div>'}
 <div class="ano anp hide"><b>Anonymiser</b><div class="hint anh"></div><div class="ter"></div><button type="button" class="lk plus">+ Ajouter un terme</button><div class="lab" style="margin:14px 0 5px">À vérifier <span class="lab0">· noms propres peut-être oubliés, clique pour les masquer</span></div><div class="susp"></div><div class="anb"><button type="button" class="btn2 cop">Copier</button><button type="button" class="btn2 sav">Enregistrer sous…</button></div></div></div>`;
 const vue=q('.vue'),sai=q('.sai'),PL=q('.rpl');if(!o.tr)vue.setAttribute('aria-label',TR('Résumé'));
 if(o.tr)sai.oninput=docTouch;else{edSetup(vue,{ph:'Colle ou écris le résumé ici…',onChange:()=>{if(D.edit)docTouch()}});edBar(q('.outils'),vue)}
 D.val=()=>o.tr?sai.value:vue.edValue();
 const src=()=>DX?.c?.[k]||'',txt=()=>D.anon?anoT(src(),DX.ter):src();
 /* affiche le texte (original ou anonymisé) */
 function rend(keep){if(!DX||DX.st!='ok')return;const top=vue.scrollTop,t=txt();H=[];
  if(o.tr){TO=trParse(t);PL.remove();PL.classList.add('hide');vue.innerHTML=trRows(TO);repHeads(vue,reps(),rnom);
   U=[...vue.querySelectorAll('.u')].map(el=>({el}))}
  else{vue.edLoad(t);vue.edRO(true);U=edKids(vue).filter(l=>l.dataset.k!='hr').map(el=>({el}))}
  if(D.anon)U.forEach(u=>{const R=[...u.el.textContent.matchAll(/\[[^\[\]\n]{1,60}\]/g)].map(m=>[m.index,m.index+m[0].length]);if(R.length)wrapR(u.el,R,()=>{const e=document.createElement('span');e.className='an';return e})});
  if(o.tr){rail();if(repo)rpan()}cherche(true);if(keep)vue.scrollTop=top;else vue.scrollTop=0;if(o.tr)suit()}
 /* recherche : à partir de deux caractères */
 function cherche(stay){H.forEach(h=>{if(!h.u.mk)return;h.u.mk=false;h.u.el.querySelectorAll('mark').forEach(m=>m.replaceWith(...m.childNodes));h.u.el.normalize()});H=[];
  const v=pli(q('.q').value.trim()).t;if(v.length>1)U.forEach(u=>{if(!u.f)u.f=pli(u.el.textContent);const R=pliFind(u.f,v);if(!R.length)return;const b=H.length;R.forEach(()=>H.push({u}));u.mk=true;wrapR(u.el,R,i=>{const e=document.createElement('mark');e.dataset.m=b+i;(H[b+i].els=H[b+i].els||[]).push(e);return e})});
  if(!stay)qi=0;vise(0,stay)}
 function vise(d,stay){const v=q('.q').value.trim();H[qi]?.els?.forEach(e=>e.classList.remove('c'));qi=H.length?((qi+d)%H.length+H.length)%H.length:0;q('.n').textContent=v.length>1?(H.length?`${qi+1} sur ${H.length}`:'Aucun résultat'):'';const h=H[qi];if(!h||!h.els)return;h.els.forEach(e=>e.classList.add('c'));if(stay)return;
  /* dans un repliable replié : on l'ouvre */
  const l=h.els[0].closest('.l.cache');if(l){let x=l;while(l.classList.contains('cache')&&(x=x.previousElementSibling))if(x.dataset.t=='1'&&x.dataset.f=='1'){edSet(x,{f:0});edFold(vue)}}
  const r=h.els[0].getBoundingClientRect(),z=vue.getBoundingClientRect();if(r.top<z.top+20||r.bottom>z.bottom-20)vue.scrollTop+=r.top-z.top-z.height/3}
 /* curseur : repères toutes les 10 minutes, étiquettes espacées selon la place */
 function rail(){const T=TO.filter(x=>x.s!=null);dur=T.reduce((m,x)=>Math.max(m,x.s),0);q('.tps').classList.toggle('vide',!dur);q('.rep0').classList.toggle('hide',!dur);if(!dur)q('.rpp').classList.add('hide');TP=[];if(!dur)return;const R=q('.rail'),i=R.querySelector('input'),n=Math.floor(dur/600);i.max=dur;
  const st=[1,2,3,6,12].find(z=>(R.clientWidth||400)/(dur/600)*z>=46)||12;
  q('.reps').innerHTML=Array.from({length:n+1},(_,m)=>{const t=m*10,l=t<60?(t?t+' min':'0'):`${t/60|0} h${t%60?' '+t%60:''}`;return`<button type="button" tabindex="-1" data-v="${m*600}" title="${l}" style="left:calc(8px + (100% - 16px) * ${m*600/dur})">${m%st?'':l}</button>`}).join('');
  q('.reps').querySelectorAll('button').forEach(b=>b.onclick=()=>{i.value=b.dataset.v;va(+b.dataset.v)});
  const B=q('.bnd'),L=reps();B.dataset.on='';if(L.length)repBand(B,L,{dur,name:rnom,go:va});else B.innerHTML='';B.classList.toggle('hide',!L.length);repLit(B,L,+i.value)}
 const tops=()=>TP.length?TP:TP=[...vue.querySelectorAll('.trt[data-s]')].map(e=>{let y=e.offsetTop,p=e;while((p=p.previousElementSibling)&&(p.classList.contains('rep')||p.classList.contains('red')))if(p.offsetHeight)y=p.offsetTop;return{y,s:+e.dataset.s,e}});
 const lit=v=>{const t=`${hms(v)} / ${hms(dur)}`;q('output').textContent=t;q('.rail input').setAttribute('aria-valuetext',t);repLit(q('.bnd'),reps(),v)};
 /* va au dernier passage commencé avant v */
 function va(v){q('.rail input').value=v;let c=null;tops().forEach(t=>{if(t.s<=v&&(!c||t.s>c.s))c=t});auto=Date.now();lit(v);vue.scrollTop=c?c.y-14:0;const p=vue.querySelector('.trt.ici');if(c&&p!==c.e){p?.classList.remove('ici');c.e.classList.add('ici')}}
 function suit(){if(!dur||Date.now()-auto<250)return;const T=tops();if(!T.length)return;const y=vue.scrollTop+20;let a=0,b=T.length-1;while(a<b){const m=(a+b+1)>>1;if(T[m].y<=y)a=m;else b=m-1}if(vue.scrollTop>0&&vue.scrollTop+vue.clientHeight>=vue.scrollHeight-2)a=T.length-1;D.cur=a;q('.rail input').value=T[a].s;lit(T[a].s)}
 if(o.tr){vue.addEventListener('scroll',suit,{passive:true});const i=q('.rail input');i.oninput=()=>va(+i.value);i.onkeydown=e=>{const d={ArrowRight:1,ArrowUp:1,ArrowLeft:-1,ArrowDown:-1}[e.key];if(!d)return;e.preventDefault();const T=tops();let a=0;T.forEach((t,n)=>{if(t.s<=+i.value)a=n});const t=T[Math.max(0,Math.min(T.length-1,a+d))];if(t){i.value=t.s;va(t.s)}};
  /* + : un seul bouton, posé sur la réplique survolée ou touchée */
  vue.addEventListener('mouseover',e=>{const t=e.target.closest('.trt[data-s]');if(!t||READONLY||D.anon||PL.parentNode===t)return;PL.classList.remove('hide');t.prepend(PL)});
  PL.onclick=()=>red(PL.closest('.trt'));vue.addEventListener('click',e=>{const t=e.target.closest('.rti');if(t&&!READONLY&&!D.anon)red(t.parentNode)});
  q('.rep0').onclick=()=>{repo=!repo;col=false;rpan()};
  new ResizeObserver(()=>{if(!D.edit&&D.drawn&&vue.clientWidth){rail();suit()}}).observe(vue)}
 /* ---------- repères (transcript) ---------- */
 const reps=()=>DX?.c?.p||[],rnom=n=>D.anon?anoT(n,DX.ter):n;
 /* change les repères à partir de ce qui est dans le fichier, puis redessine sans bouger le texte */
 async function repSet(f,msg,undo){const w=DX,t=dxTx();if(!w||w.st!='ok'||!t)return false;if(READONLY){toast(TXMSG.lecture[0]);return false}let L=null;
  try{await txWrite(t.id,c=>({p:L=repClean(f(c.p))}))}catch(e){toast(txSay(e));return false}
  const av=w.c.p;w.c.p=L;if(DX!==w)return true;rdraw();if(msg)toast(msg,undo?'Annuler':undefined,()=>{if(DX===w)repSet(()=>av)});return true}
 function rdraw(){const A=[...vue.querySelectorAll('.trt')].find(e=>e.offsetTop+e.offsetHeight>vue.scrollTop+4),d=A?A.offsetTop-vue.scrollTop:0;vue.querySelector('.red')?.remove();repHeads(vue,reps(),rnom);TP=[];rail();if(A)vue.scrollTop=A.offsetTop-d;suit();rpan()}
 /* nommer un repère sur place : e = réplique (nouveau) ou titre (existant) */
 function red(e){if(!e)return;vue.querySelector('.red')?._end();let h=e;if(!e.classList.contains('rep')){const s=+e.dataset.s;h=[...vue.querySelectorAll('.rep')].find(x=>+x.dataset.r===s)||e}
  const old=h.classList.contains('rep')?reps().find(r=>r[0]===+h.dataset.r):null,s=old?old[0]:+e.dataset.s,b=document.createElement('div');b.className='red';b._end=()=>{b.remove();if(old)h.classList.remove('hide');TP=[]};
  b.innerHTML=`<span class="rh" data-noi18n>${hms(s)}</span><input class="fin" maxlength="80" placeholder="Nom du repère" aria-label="Nom du repère" value="${esc(old?old[1]:'')}"><button type="button" class="save">${old?'Renommer':'Ajouter'}</button>${old?'<button type="button" class="btn2 rrt">Retirer</button>':''}<button type="button" class="btn2 rno0">Annuler</button>`;
  h.before(b);if(old)h.classList.add('hide');TP=[];const i=b.querySelector('input');i.focus({preventScroll:true});i.select();
  const ok=()=>{const n=i.value.trim();if(!n){i.focus();return}if(old&&n===old[1]){b._end();return}repSet(L=>[...L.filter(r=>r[0]!==s),[s,n]])};b.querySelector('.save').onclick=ok;b.querySelector('.rno0').onclick=b._end;if(old)b.querySelector('.rrt').onclick=()=>rdel(s);
  i.onkeydown=ev=>{if(ev.key=='Enter'){ev.preventDefault();ok()}if(ev.key=='Escape'){ev.preventDefault();ev.stopPropagation();b._end()}}}
 const rdel=s=>repSet(L=>L.filter(r=>r[0]!==s),'Repère retiré',true);
 /* liste, à gauche du texte */
 function rpan(){const P=q('.rpp'),on=repo&&!D.edit&&dur>0;P.classList.toggle('hide',!on);q('.rep0').setAttribute('aria-pressed',repo);if(!on)return;const L=reps(),ro=READONLY||D.anon;
  if(col&&!ro){P.innerHTML=`<b>Coller une liste de repères</b><div class="hint">Une ligne par repère : l'heure, puis le nom. Ton LLM peut la préparer à partir du transcript.</div><button type="button" class="btn2 rcs">Copier la consigne pour le LLM</button><textarea class="fin rta" spellcheck="false" aria-label="Liste de repères" placeholder="00:12:34 Le déclic"></textarea><div class="rap"></div>${L.length?`<label class="rrd"><input type="radio" name="rpm" ${RM?'checked':''}> <span>Remplacer les repères actuels</span></label><label class="rrd"><input type="radio" name="rpm" ${RM?'':'checked'}> <span>Les compléter</span></label>`:''}<div class="anb"><button type="button" class="save rpo">Poser les repères</button><button type="button" class="btn2 rre">Retour</button></div>`;
   const A=P.querySelector('.rta'),go=P.querySelector('.rpo'),see=()=>{RB=A.value;const R=repParse(RB,dur);P.querySelector('.rap').innerHTML=(R.ok.length?`<div class="rok">${R.ok.length>1?`${R.ok.length} repères reconnus`:'1 repère reconnu'}</div>`:'')+(R.ko.length?`<div class="docn"><span>${R.ko.length>1?`${R.ko.length} lignes laissées de côté, sans heure valable :`:'1 ligne laissée de côté, sans heure valable :'}</span><span data-noi18n>${esc(R.ko.slice(0,3).join(' / ').slice(0,160))}</span></div>`:'');go.disabled=!R.ok.length};A.value=RB;see();A.oninput=see;
   P.querySelectorAll('[name=rpm]').forEach((r,i)=>r.onchange=()=>RM=!i);P.querySelector('.rcs').onclick=()=>sfCopy(repAsk(),'Consigne copiée : donne-la à ton LLM avec le transcript');P.querySelector('.rre').onclick=()=>{col=false;rpan()};
   go.onclick=()=>{const N=repFit(repParse(RB,dur).ok,[...new Set(TO.filter(x=>x.s!=null).map(x=>x.s))]);if(!N.length)return;go.disabled=true;const was=RB;col=false;RB='';repSet(L=>RM?N:[...L,...N],N.length>1?`${N.length} repères posés`:'1 repère posé',true).then(ok=>{if(!ok&&DX){col=true;RB=was;rpan()}})};return}
  P.innerHTML=`<b>Repères</b>${L.length?'':'<div class="hint">Aucun repère pour l\'instant.</div>'}<div class="rls">${L.map(([s,n],i)=>`<div class="rpr"><button type="button" class="rh" data-g="${i}" title="Y aller"><span data-noi18n>${hms(s)}</span></button>${ro?`<span data-noi18n>${esc(rnom(n))}</span>`:`<input class="fin" data-i="${i}" maxlength="80" value="${esc(n)}" aria-label="Nom du repère"><button type="button" class="rx" data-x="${i}" aria-label="Retirer">✕</button>`}</div>`).join('')}</div><div class="anb">${ro?'':'<button type="button" class="btn2 rcl">Coller une liste</button>'}${L.length?'<button type="button" class="btn2 rcp">Copier la liste</button>':''}</div>${ro?'':'<div class="hint">Pour en ajouter un à la main : passe sur une réplique et clique sur +.</div><button type="button" class="lk rit">+ Repère à la position actuelle</button>'}`;
  P.querySelectorAll('[data-g]').forEach(b=>b.onclick=()=>va(L[+b.dataset.g][0]));P.querySelectorAll('[data-x]').forEach(b=>b.onclick=()=>rdel(L[+b.dataset.x][0]));
  P.querySelectorAll('[data-i]').forEach(b=>{b.onchange=()=>{const[s,n]=L[+b.dataset.i],v=b.value.trim();if(!v||v===n){b.value=n;return}repSet(R=>[...R.filter(r=>r[0]!==s),[s,v]])};b.onkeydown=e=>{if(e.key=='Enter')b.blur()}});
  if(!ro){P.querySelector('.rcl').onclick=()=>{col=true;rpan();q('.rta').focus()};P.querySelector('.rit').onclick=()=>red(tops()[D.cur||0]?.e)}
  if(L.length)P.querySelector('.rcp').onclick=()=>sfCopy(repText(L.map(([s,n])=>[s,rnom(n)])),'Liste copiée')}
 /* lecture ⇄ modification */
 D.mode=(on,text)=>{D.edit=on;root.querySelectorAll('.tv').forEach(x=>x.classList.toggle('hide',on));if(o.tr&&on)q('.rpp').classList.add('hide');q('.te').classList.toggle('hide',!on);if(on){anon(false);const v=text!=null?text:src();if(o.tr)sai.value=v;else{vue.edLoad(v);vue.edRO(false)}D.fl=D.val();q('.no').classList.toggle('hide',!src().trim())}
  if(o.tr){vue.classList.toggle('hide',on);sai.classList.toggle('hide',!on);if(!on)sai.value=''}else q('.bt').classList.toggle('hide',!on);if(!on)rend()};
 function anon(on){if(D.anon===on)return;D.anon=on;q('.anp').classList.toggle('hide',!on);q('.ano0').textContent=on?"Revoir l'original":'Anonymiser';q('.ano0').setAttribute('aria-pressed',on);if(on)ter()}
 q('.q').oninput=()=>{clearTimeout(qT);qT=setTimeout(()=>cherche(),120)};q('.q').onkeydown=e=>{if(e.key=='Enter'){e.preventDefault();if(qT&&!H.length)cherche();else vise(e.shiftKey?-1:1)}};q('.up').onclick=()=>vise(-1);q('.dn').onclick=()=>vise(1);
 q('.mod').onclick=()=>{D.mode(true);docsNote();(o.tr?sai:vue).focus();if(o.tr){sai.setSelectionRange(0,0);sai.scrollTop=0}};q('.ok').onclick=()=>docSave(D).then(ok=>{if(ok&&src().trim())toast('Enregistré, en lecture seule')});
 q('.no').onclick=()=>{const go=()=>{const b='b'+k,t=dxTx();clearTimeout(DXT);DXT=null;DX.base[k]=DX.c[k+'m']||'';if(DX.c[b]){DX.c[b]=null;dxMark(t,{b:dxPend(DX.c)});txWrite(t.id,{[b]:null}).catch(e=>{DX&&(DX.werr=e);docsNote()})}D.bk=false;D.mode(false);docsNote()};if(D.val()===src())go();else askBox({t:'Annuler tes modifications ?',h:'Le texte revient à sa version enregistrée.',ok:'Annuler mes modifications',no:'Revenir'},go)};
 /* termes */
 function ter(){const p=S.pid!=null?pById(S.pid):null;if(!DX.ter||DX.pid!==(S.pid??null)){anSave(true);DX.pid=S.pid??null;DX.ter=anTerms()}
  q('.anh').innerHTML=(p?`<span>Termes gardés dans la fiche de</span> <span data-noi18n>${esc(p.nom.split(/\s+/)[0])}</span><span>, communs au résumé et au transcript, et retenus pour ses prochaines séances.</span>`:'<span>Sans personne liée à la saisie, ces termes ne sont pas retenus.</span>')+' <span>E-mails, téléphones et liens sont masqués d\'office. Un masque vide garde le mot tel quel. L\'original n\'est pas modifié.</span>';
  const b=q('.ter');b.innerHTML=DX.ter.map((t,n)=>`<div class="an2"><input class="fin" data-n="${n}" data-c="t" value="${esc(t.t)}" aria-label="Terme"><span>→</span><input class="fin" data-n="${n}" data-c="m" value="${esc(t.m)}" aria-label="Remplacé par" placeholder="gardé tel quel"><button type="button" data-x="${n}" aria-label="Retirer">✕</button></div>`).join('');
  b.querySelectorAll('input').forEach(i=>i.oninput=()=>{DX.ter[+i.dataset.n][i.dataset.c]=i.value;chg(true)});b.querySelectorAll('[data-x]').forEach(z=>z.onclick=()=>{DX.ter.splice(+z.dataset.x,1);ter();chg()});susp()}
 function chg(late){DX.terCh=true;anSave();const f=()=>{rT=null;if(!D.anon||!DX)return;rend(true);susp()};clearTimeout(rT);if(late)rT=setTimeout(f,220);else f()}
 function susp(){const a=anoT(src(),DX.ter),L=anSus(o.tr?trParse(a).filter(x=>x.h==null).map(x=>x.x).join('\n'):a,DX.ter),b=q('.susp');b.innerHTML=L.length?`<span data-noi18n>${L.slice(0,60).map((x,n)=>`<button type="button" class="sus" data-n="${n}">${esc(x.w)} · ${x.n}</button>`).join('')}</span>`:'<span class="hint">Rien de suspect trouvé. Relis quand même avant de partager.</span>';
  b.querySelectorAll('.sus').forEach(z=>z.onclick=()=>{DX.ter.push({t:L[+z.dataset.n].w,m:'[…]'});ter();chg()})}
 q('.plus').onclick=()=>{DX.ter.push({t:'',m:'[…]'});ter();const I=q('.ter').querySelectorAll('input');I[I.length-2].focus()};
 q('.ano0').onclick=()=>{anon(!D.anon);rend(true)};
 q('.cop').onclick=()=>sfCopy(txt(),'Version anonymisée copiée');
 q('.sav').onclick=async()=>{const n=`${TR(o.f)}-${S.date}.md`,t=txt();if(!window.showSaveFilePicker){download(n,t,'text/markdown');return}
  let h;try{h=await showSaveFilePicker({suggestedName:n,types:[{description:'Markdown',accept:{'text/markdown':['.md']}}]})}catch(e){if(e.name!='AbortError')download(n,t,'text/markdown');return}
  try{const w=await h.createWritable();await w.write(t);await w.close();toast('Version anonymisée enregistrée')}catch(e){toast(TXMSG.ecriture[0])}};
 /* état de la fenêtre → écran ; ne refait rien si le texte est déjà là */
 D.draw=()=>{const ok=DX&&DX.st=='ok',b=q('.docst');root.classList.toggle('off',!ok);b.classList.toggle('hide',!!ok);
  if(!ok){D.drawn=false;if(!DX||DX.st=='load'){b.innerHTML='<div class="hint">Lecture du fichier…</div>';return}docErr(b);return}
  if(D.anon&&DX.pid!==(S.pid??null)){ter();rend(true)}
  if(!D.drawn){D.drawn=true;const r=DX.c['b'+k];q('.mod').classList.toggle('hide',READONLY);if(r&&!READONLY){D.mode(true,r.x);D.bk=true;if((r.b||'')!==(DX.base[k]||''))D.bk='x';DX.base[k]=r.b||''}else{D.bk=false;D.mode(!src().trim()&&!READONLY)}docsNote()}
  if(o.tr&&!D.edit){if(!TP.length||TP.every(t=>!t.y)){TP=[];rail()}suit()}};
 D.wipe=()=>{clearTimeout(qT);clearTimeout(rT);D.edit=D.anon=D.drawn=D.busy=false;D.bk=false;D.fl='';U=[];H=[];TO=[];TP=[];dur=0;qi=0;if(o.tr){vue.innerHTML='';sai.value=''}else vue.edLoad('');q('.q').value='';q('.n').textContent='';q('.ter').innerHTML=q('.susp').innerHTML=q('.docst').innerHTML='';q('.anp').classList.add('hide');if(o.tr){PL.remove();q('.rpp').innerHTML='';q('.rpp').classList.add('hide');q('.bnd').innerHTML='';col=false;RB=''}q('.ano0').textContent='Anonymiser';vue.scrollTop=0};
 D.note=()=>{const m=[],n=q('.docn');if(DX&&DX.st=='ok'){if(D.edit&&D.bk)m.push(D.bk=='x'?'Modifications non enregistrées reprises. Ce texte a aussi changé ailleurs depuis : compare avant d\'enregistrer.':'Texte non enregistré repris.');
   if(DX.werr&&D.edit)m.push(TR(txSay(DX.werr))+'. '+TR('Ton texte est encore à l\'écran : copie-le avant de fermer.'));if(DX.note)m.push(DX.note);if(D.edit&&txState()=='demo')m.push('Carnet de démonstration : ce que tu écris ici n\'est pas gardé.')}
  n.classList.toggle('hide',!m.length);n.innerHTML=m.map(x=>`<span>${x}</span>`).join('')};
 return DOCS[k]=D}
const docsDraw=()=>{Object.values(DOCS).forEach(o=>{if(SF&&SF.tab==o.p)o.draw()})},docsNote=()=>Object.values(DOCS).forEach(o=>o.note());
/* appelé par SFTABS */
function docTab(k){if(!DX){dxLoad();return}DOCS[k].draw()}
/* rien à afficher : pourquoi, et quoi faire */
function docErr(b){const e=DX.err,k=TXMSG[e?.k]?e.k:'ecriture',M=TXMSG[k],B=[],tx=dxTx(),re=()=>{DX=null;dxLoad()};
 const dir=u=>async()=>{const id=SF.mode=='edit'?SF.e.id:null,tab=SF.tab;closeM(true);await connectDir(u);if(!DB||SF)return;if(id!=null)openPdEdit(id);else openM();if(SF){SF.tab=tab;sfRender()}};
 if(k=='dossier'||k=='perdu')B.push(['Choisir le dossier',dir(false),1]);if(k=='acces')B.push([PERMSTUCK?'Choisir le dossier':'Reconnecter le dossier',dir(!PERMSTUCK),1]);
 if(k=='cle')B.push(['Saisir ce mot de passe',()=>txUnlock(tx.id,e.o).then(ok=>{if(ok)re()}).catch(x=>toast(txSay(x))),1]);
 if(!['navigateur','dossier','perdu','acces','cle'].includes(k))B.push(['Réessayer',re,1]);
 if((k=='absent'||k=='illisible')&&!READONLY){if(DX.cop?.length){const m=DX.cop[0].match(TXB);B.push([`Reprendre la copie du ${dShort(m[2])}`,()=>txRestore(tx.id,DX.cop[0]).then(re,x=>toast(txSay(x)))])}
  B.push(['Écrire un nouveau texte',()=>{tx.a=txIds(tx);tx.id=txId();tx.r=tx.t=false;delete tx.b;if(SF.mode!='edit')sfFlush();else touch();re()}])}
 b.innerHTML=`<b>${M[0]}</b><p>${M[1]}</p><div>${B.map(([l,,p],i)=>`<button type="button" class="${p?'save':'btn2'}" data-i="${i}">${l}</button>`).join('')}</div>`;b.querySelectorAll('[data-i]').forEach(x=>x.onclick=B[+x.dataset.i][1])}
docMake('r','p4',{ok:'Enregistrer le résumé',f:'resume-anonymise',aide:"Colle le résumé en Markdown, ou écris-le ici. Enregistré, il passe en lecture seule."});
docMake('t','p5',{tr:1,ok:'Enregistrer le transcript',f:'transcript-anonymise',aide:"Colle le transcript de Transcrire, puis enregistre-le : il passe en lecture seule."});
