/* =========================================================
   TEXTES DE SÉANCE (4.5.0) : résumé et transcript, un fichier par séance dans /seances, à côté du carnet.
   Jamais dans coaching-data.json, ni dans un brouillon, ni dans le stockage du navigateur ; le nom du fichier est un identifiant au hasard.
   Saisie (ou brouillon) : tx = {id, r, t, b?, a?} : fichier, résumé présent, transcript présent, b = textes pas encore enregistrés ('r', 't', 'rt'), autres fichiers à réunir (fusion de deux copies).
   Fichier en clair : {format:TXF, v:1, id, carnet, maj, c:{r,rm,t,tm,br,bt,p}} ; p = repères du transcript [[secondes, nom]] ; br / bt = modification pas encore enregistrée {x,b,le}
   (b = date du texte dont elle part). Fichier chiffré : même en-tête, `cles` et `donnees` à la place de c. `cles` est celui du carnet :
   un fichier retrouvé seul s'ouvre avec le mot de passe ou la clé de secours.
   Écriture : createWritable écrit à côté puis remplace d'un coup ; l'ancien contenu survit à une écriture interrompue. On relit après écriture.
   Version précédente : /sauvegardes/seances (une par heure, KEEP jours). Suppression : registre supprimes.x ; le fichier part KEEP jours
   plus tard, jamais tant qu'une saisie ou un brouillon le cite. Un fichier que rien ne cite et qui n'est pas au registre n'est jamais effacé.
   ========================================================= */
const TXF='suivi-coaching-seance',TXFC='suivi-coaching-seance-chiffre',TXDIR='seances',TXN=/^(x[a-z0-9]{8,40})\.json$/,TXB=/^(x[a-z0-9]{8,40})_(\d{4}-\d{2}-\d{2})_.*\.json$/;
const txEmpty=()=>({r:'',rm:'',t:'',tm:'',br:null,bt:null,p:[]});
const txId=()=>'x'+[...crypto.getRandomValues(new Uint8Array(12))].map(b=>b.toString(16).padStart(2,'0')).join('');
const isTx=o=>!!o&&(o.format===TXF||o.format===TXFC);
class TxErr extends Error{constructor(k){super(k);this.k=k}}   /* k = dossier | acces | perdu | absent | illisible | cle | ailleurs | lecture | ecriture */
/* TXMEM : textes du carnet de démonstration, en mémoire seulement. TXW : modifications qui n'ont pas pu être écrites, scellées si le carnet est chiffré. */
const TXMEM=new Map(),TXW=new Map();let TXPLAIN=false,TXQ=Promise.resolve();
/* une opération à la fois, y compris entre deux onglets */
function txLock(f){const g=()=>navigator.locks?navigator.locks.request('cdc-textes',f):f();const p=TXQ.then(g,g);TXQ=p.catch(()=>{});return p}
/* où en est l'accès : ok | demo | navigateur | dossier | acces | perdu */
const txState=()=>DB?.demo?'demo':!FS_OK?'navigateur':!DIR?'dossier':NEEDPERM?(DIRLOST?'perdu':'acces'):'ok';
const txDir=async(mk,bk)=>{const d=bk?await DIR.getDirectoryHandle(BKDIR,{create:mk}):DIR;return d.getDirectoryHandle(TXDIR,{create:mk})};
async function txSeal(id,c,maj){const h={format:TXFC,v:1,id,carnet:DB?.id||'',maj};
 return JSON.stringify(DEKK&&!TXPLAIN?{...h,algo:ALGO,cles:ENV.cles,donnees:await aesEnc(DEKK,enc.encode(JSON.stringify(c)))}:{...h,format:TXF,c})}
const txNorm=c=>{const o={...txEmpty(),...(isObj(c)?c:{})};o.p=repClean(o.p);return o};
/* repères : une heure, un nom, dans l'ordre ; un seul par heure */
const repClean=L=>[...new Map((Array.isArray(L)?L:[]).filter(x=>Array.isArray(x)&&Number.isFinite(x[0])&&x[0]>=0&&typeof x[1]=='string'&&x[1].trim()).map(x=>[x[0],x[1].trim().slice(0,80)]))].sort((a,b)=>a[0]-b[0]);
async function txDec(k,o){try{return txNorm(JSON.parse(dec.decode(await aesDec(k,o.donnees))))}catch(e){return null}}
/* texte du fichier → {o: enveloppe, c: contenu} ; TxErr 'cle' : chiffré avec une autre clé */
async function txOpen(raw){let o;try{o=JSON.parse(raw)}catch(e){throw new TxErr('illisible')}if(!isTx(o))throw new TxErr('illisible');
 if(o.format===TXF){if(!isObj(o.c))throw new TxErr('illisible');return{o,c:txNorm(o.c)}}
 const c=DEKK?await txDec(DEKK,o):null;if(!c){const e=new TxErr('cle');e.o=o;throw e}return{o,c}}
/* lecture tombée pendant qu'un fichier est remplacé (enregistrement du carnet, autre fenêtre, synchronisation) : le navigateur la refuse un court instant ; on relit avant de conclure */
async function txTry(f){for(let i=0;;i++)try{return await f()}catch(e){if(e.name==='NotAllowedError'||e.name==='SecurityError'||e.k||i>=(e.name==='NotFoundError'?1:5))throw e;await new Promise(r=>setTimeout(r,40*(i+1)))}}
async function txRaw(id,bk){let t='';try{const d=await txDir(false,bk);t=await txTry(async()=>(await(await d.getFileHandle(id)).getFile()).text())}
 catch(e){if(e.name==='NotFoundError'){if(await dirLost(DIR))throw new TxErr('perdu');throw new TxErr('absent')}throw new TxErr(e.name==='NotAllowedError'||e.name==='SecurityError'?'acces':'illisible')}
 /* fichier créé mais jamais rempli (écriture interrompue) : comme s'il n'existait pas */if(!t.trim())throw new TxErr('absent');return t}
async function txPut(dir,name,txt){try{await writeFile(dir,name,txt)}catch(e){throw new TxErr(e.name==='NotAllowedError'?'acces':'ecriture')}
 let t=await readFile(dir,name);for(let i=0;t===null&&i<4;i++){await new Promise(r=>setTimeout(r,40*(i+1)));t=await readFile(dir,name)}if(t!==txt)throw new TxErr('ecriture')}
/* le carnet a pu être chiffré ou déchiffré dans une autre fenêtre : ne rien écrire dans un état périmé */
async function txCheck(){let h='';try{h=await txTry(async()=>(await(await DIR.getFileHandle(FILE)).getFile()).slice(0,200).text())}catch(e){if(e.name!=='NotFoundError')throw new TxErr('acces');if(await dirLost(DIR))throw new TxErr('perdu');return}
 if(h&&h.includes('"'+FMT+'"')!==!!DEKK)throw new TxErr('ailleurs')}
/* version précédente : une par heure ; force : une de plus, quoi qu'il arrive (conflit) */
async function txKeep(id,raw,force){const d=new Date(),b=await txDir(true,true),n=`${id}_${today()}_${pad(d.getHours())}h${force?pad(d.getMinutes())+pad(d.getSeconds()):''}.json`;
 if(!force){try{await b.getFileHandle(n);return}catch(e){}}await txPut(b,n,raw)}

/* ---------- lire, écrire ---------- */
const txMemGet=id=>txNorm(TXMEM.get(id)||DB.demo_textes?.[id]);
/* modifications restées en mémoire (dossier inaccessible, verrouillage) : remises par-dessus le fichier */
async function txStash(id,p){const o=TXW.get(id),s=JSON.stringify({...(o?await txUnstash(o):{}),...p});TXW.set(id,DEKK?await aesEnc(DEKK,enc.encode(s)):{s})}
async function txUnstash(o){try{return JSON.parse(o.s!=null?o.s:dec.decode(await aesDec(DEKK,o)))}catch(e){return{}}}
async function txLoad1(id){const w=TXW.get(id);let c;try{const x=await txOpen(await txRaw(id+'.json'));c=x.c;
  /* resté en clair dans un carnet chiffré (copié à la main, balayage interrompu) : rechiffré dès qu'on le lit */
  if(DEKK&&!TXPLAIN&&!READONLY&&x.o.format===TXF)try{await txCheck();await txPut(await txDir(true),id+'.json',await txSeal(id,c,x.o.maj))}catch(e){}}
  catch(e){if(!w||e.k!=='absent')throw e;c=txEmpty()}
 return w?{...c,...await txUnstash(w)}:c}
/* lit les textes d'une saisie ; réunit les fichiers de deux copies fusionnées : rien n'est écarté, deux textes différents se suivent */
function txLoad(tx){const st=txState();if(st==='demo')return Promise.resolve({c:txMemGet(tx.id),left:[]});if(st!=='ok')return Promise.reject(new TxErr(st));
 return txLock(async()=>{let c,miss=null;try{c=await txLoad1(tx.id)}catch(e){if(e.k!=='absent')throw e;miss=e;c=txEmpty()}
  const left=[],got=[];for(const id of tx.a||[]){try{const x=await txLoad1(id);got.push(id);miss=null;
    ['r','t'].forEach(k=>{const m=k+'m',b='b'+k;if(x[k].trim()&&x[k]!==c[k]){if(!c[k].trim()){c[k]=x[k];c[m]=x[m]}else if(!c[k].includes(x[k])){c[k]=c[k].replace(/\s+$/,'')+`\n\n# ${TR('Autre version')}${x[m]?' ('+isoDay(x[m])+')':''}\n\n`+x[k];c[m]=new Date().toISOString()}}
     if(x[b]&&!c[b])c[b]={...x[b],b:c[m]}});c.p=repClean([...x.p,...c.p])}catch(e){left.push(id)}}
  /* absent alors que la saisie annonce un texte : le dire ; absent et rien d'annoncé : une feuille vide */
  if(miss&&(tx.r||tx.t))throw miss;return{c,left,got}})}
/* p : champs à changer, ou fonction (contenu actuel) → champs, pour partir de ce qui est vraiment dans le fichier.
   modifie des champs d'un fichier : relit, compare, garde la version précédente, écrit, relit.
   o.base = {rm|tm: date connue} : si le texte a changé ailleurs entre-temps, TxErr 'conflit' (sauf o.force : l'autre version est gardée) */
function txWrite(id,p,o={}){const st=txState();if(st==='demo'){const c=txMemGet(id);TXMEM.set(id,{...c,...(typeof p=='function'?p(c):p)});return Promise.resolve()}
 if(READONLY)return Promise.reject(new TxErr('lecture'));if(st!=='ok')return Promise.reject(new TxErr(st));
 return txLock(async()=>{await txCheck();let raw=null,c=txEmpty();try{raw=await txRaw(id+'.json');c=(await txOpen(raw)).c}catch(e){if(e.k!=='absent')throw e}
  let cf=false;for(const m in o.base||{}){const k=m[0];if((c[m]||'')!==(o.base[m]||'')&&k in p&&c[k]!==p[k])cf=true}if(cf&&!o.force){const e=new TxErr('conflit');throw e}
  const w=TXW.get(id),z={...c,...(w?await txUnstash(w):{})},n={...z,...(typeof p=='function'?p(z):p)};if(raw&&(['r','t'].some(k=>c[k].trim()&&c[k]!==n[k])||c.p.length&&JSON.stringify(c.p)!==JSON.stringify(n.p)))await txKeep(id,raw,cf);
  await txPut(await txDir(true),id+'.json',await txSeal(id,n,new Date().toISOString()));TXW.delete(id)})}
/* fichier chiffré avec une autre clé : s'ouvre avec son propre mot de passe, puis rejoint la clé du carnet */
async function txUnlock(id,o){const r=await askSecret({title:'Texte chiffré autrement',text:"Ce fichier a été chiffré avec un autre mot de passe. Saisis celui qui était en vigueur à l'époque, ou la clé de secours.",cancelable:true,verify:(s,w)=>txUnwrap(o,s,w)});
 if(!r)return false;await txLock(async()=>{const d=await txDir(true);await txPut(d,id+'.json',await txSeal(id,r.r,o.maj||''))});return true}
async function txUnwrap(o,s,w){const raw=await unwrap(w=='secours'?normRec(s):s,o.cles[w]),c=await txDec(await crypto.subtle.importKey('raw',raw,'AES-GCM',false,['decrypt']),o);if(!c)throw new Error('cle');return c}
/* copies gardées d'un texte, la plus récente d'abord */
async function txCopies(id){const L=[];try{for await(const[n]of(await txDir(false,true)).entries()){const m=n.match(TXB);if(m&&m[1]===id)L.push(n)}}catch(e){}return L.sort().reverse()}

/* ---------- références : saisies, brouillons, registre ---------- */
const txIds=tx=>isObj(tx)&&tx.id?[tx.id,...(tx.a||[])]:[];
const txAll=D=>new Set([...(D.entrees||[]).flatMap(e=>txIds(e.tx)),...(D.brouillons||[]).flatMap(b=>txIds(b.d?.tx))]);
function txDrop(D,tx,now){const S=D.supprimes;S.x=S.x||{};txIds(tx).forEach(i=>S.x[i]=now||new Date().toISOString())}
const txBack=tx=>txIds(tx).forEach(i=>delete DB.supprimes.x?.[i]);
/* personne supprimée : les textes de ses séances partent avec elle (les saisies restent, sans personne) */
function txPerDel(D,pid,now){let n=0;(D.entrees||[]).forEach(e=>{if(samePid(e.pid,pid)&&e.tx){if(e.tx.r||e.tx.t)n++;txDrop(D,e.tx,now);delete e.tx}});return n}
const txPerN=pid=>E().filter(e=>samePid(e.pid,pid)&&e.tx&&(e.tx.r||e.tx.t)).length;
function txMigrate(d){d.supprimes.x=isObj(d.supprimes.x)?d.supprimes.x:{};if(!d.demo)delete d.demo_textes;
 const fix=o=>{if(o.tx==null)return;const t=o.tx;if(!isObj(t)||!TXN.test(t.id+'.json')){delete o.tx;return}if(t.a&&!(Array.isArray(t.a)&&(t.a=t.a.filter(i=>TXN.test(i+'.json'))).length))delete t.a};
 d.entrees.forEach(fix);d.brouillons.forEach(b=>fix(b.d));
 d.personnes.forEach(p=>{if('anon' in p)p.anon=Array.isArray(p.anon)?p.anon.filter(x=>isObj(x)&&typeof x.t=='string').map(x=>({t:x.t,m:String(x.m??'')})):undefined;if(p.anon===undefined)delete p.anon})}
/* fusion : la référence suit la saisie quel que soit le côté le plus récent ; deux fichiers différents sont gardés tous les deux */
function txJoin(a,b){if(!isObj(a)||!a.id)return isObj(b)&&b.id?J1(b):undefined;if(!isObj(b)||!b.id)return J1(a);
 const o=[...new Set([...txIds(a),...txIds(b)])].filter(i=>i!==a.id),t={id:a.id,r:!!(a.r||b.r),t:!!(a.t||b.t)};if(o.length)t.a=o;return t}
function txMergeFix(R,x){R.entrees.forEach(e=>{if(!e.tx)return;const L=txIds(e.tx).filter(i=>!x[i]);if(!L.length){delete e.tx;return}e.tx.id=L[0];if(L.length>1)e.tx.a=L.slice(1);else delete e.tx.a})}

/* ---------- chiffrement : mettre tous les fichiers dans l'état du carnet ---------- */
/* chaque fichier est lu, réécrit d'un coup et relu ; interrompu, tout reste lisible et le drapeau prefs.textes_reprise relance au démarrage.
   Rend {n: réécrits, bad: illisibles avec la clé actuelle, stop: interrompu} */
async function txSweep(plain){const K=DEKK,R={n:0,bad:0,stop:false};if(txState()!=='ok'){R.stop=true;return R}
 for(const bk of plain?[false]:[false,true]){let d;try{d=await txDir(false,bk)}catch(e){if(e.name==='NotFoundError')continue;R.stop=true;return R}
  const L=[];try{for await(const[n]of d.entries())if((bk?TXB:TXN).test(n))L.push(n)}catch(e){R.stop=true;return R}
  for(const n of L){if(DEKK!==K||!DB){R.stop=true;return R}
   try{await txLock(async()=>{if(DEKK!==K)throw new TxErr('stop');const raw=await txRaw(n,bk);let o;try{o=JSON.parse(raw)}catch(e){throw new TxErr('illisible')}if(!isTx(o))return;
     const e=o.format===TXFC;if(plain||!K){if(!e)return;const c=(await txOpen(raw)).c;await txPut(d,n,JSON.stringify({format:TXF,v:1,id:o.id,carnet:o.carnet,maj:o.maj,c}))}
     else if(!e)await txPut(d,n,await txSeal(o.id,txNorm(o.c),o.maj));
     else{if(JSON.stringify(o.cles)===JSON.stringify(ENV.cles))return;await txOpen(raw);o.cles=ENV.cles;await txPut(d,n,JSON.stringify(o))}
     R.n++})}
   catch(e){if(e.k==='cle'||e.k==='illisible')R.bad++;else if(e.k!=='absent'){R.stop=true;return R}}}}
 return R}
const txFlag=()=>{DB.prefs.textes_reprise=new Date().toISOString();touch()};
/* après activation, changement de mot de passe ou de clé de secours ; et au démarrage si c'était resté en plan */
async function txResume(){if(!DB?.prefs?.textes_reprise||DB.demo||READONLY||txState()!=='ok')return null;const R=await txSweep(false);if(!R.stop&&DB){delete DB.prefs.textes_reprise;touch()}return R}
/* avant de désactiver : tous les textes en clair, sinon on ne touche pas au carnet (rend faux, et rechiffre ce qui a été ouvert) */
async function txClearAll(){if(!txAll(DB).size&&txState()!=='ok')return true;if(txState()!=='ok')return false;txFlag();clearTimeout(saveT);await persist();
 TXPLAIN=true;const R=await txSweep(true);if(R.stop){TXPLAIN=false;await txResume();return false}return true}

/* ---------- ménage ---------- */
async function txPurge(){if(!DB||DB.demo||READONLY||txState()!=='ok')return 0;const lim=Date.now()-KEEP*86400e3,X=DB.supprimes.x||{},use=txAll(DB);let k=0;
 return txLock(async()=>{try{const d=await txDir(false),L=[];for await(const[n]of d.entries()){const m=n.match(TXN);if(m&&X[m[1]]&&Date.parse(X[m[1]])<lim&&!use.has(m[1]))L.push(n)}for(const n of L){await d.removeEntry(n);k++}}catch(e){}
  try{const d=await txDir(false,true),L=[];for await(const[n]of d.entries()){const m=n.match(TXB);if(m&&Date.parse(m[2])<lim)L.push(n)}for(const n of L)await d.removeEntry(n)}catch(e){}return k})}
const txBoot=async()=>{try{for(const id of [...TXW.keys()])await txWrite(id,{});await txResume();await txPurge()}catch(e){}};
/* remet une copie gardée à la place d'un fichier absent ou illisible (l'illisible est gardé avec les copies) */
const txRestore=(id,n)=>txLock(async()=>{await txCheck();const c=(await txOpen(await txRaw(n,true))).c;let raw=null;try{raw=await txRaw(id+'.json')}catch(e){if(e.k!=='absent')throw e}
 if(raw)await txKeep(id,raw,true);await txPut(await txDir(true),id+'.json',await txSeal(id,c,new Date().toISOString()))});
/* le carnet change de dossier : ses textes le suivent ; ce qui existe déjà à l'arrivée n'est jamais remplacé. Rend le nombre de textes qui manquent */
async function txMove(from,to){const need=DB?txAll(DB):new Set();if(!need.size||!from)return need.size;try{if(await from.isSameEntry(to))return 0}catch(e){}let miss=0;
 for(const bk of [false,true]){let A,B;try{A=bk?await(await from.getDirectoryHandle(BKDIR)).getDirectoryHandle(TXDIR):await from.getDirectoryHandle(TXDIR)}catch(e){A=null}
  const L=[];if(A)try{for await(const[n]of A.entries())if((bk?TXB:TXN).test(n))L.push(n)}catch(e){}
  if(L.length||!bk){B=bk?await(await to.getDirectoryHandle(BKDIR,{create:true})).getDirectoryHandle(TXDIR,{create:true}):await to.getDirectoryHandle(TXDIR,{create:true})}
  for(const n of L){try{await B.getFileHandle(n);continue}catch(e){}const t=await readFile(A,n);try{if(t==null)throw 0;await txPut(B,n,t)}catch(e){}}
  if(!bk)for(const id of need){try{await B.getFileHandle(id+'.json')}catch(e){miss++}}}
 return miss}
/* « Importer un JSON » : une copie de texte (dossier seances ou sauvegardes/seances) revient dans sa saisie */
async function txImport(o){if(!DB){toast("Ouvre d'abord ton carnet, puis importe ce texte");return}const e=E().find(x=>txIds(x.tx).includes(o.id));
 if(!e){toast('Aucune saisie de ce carnet ne correspond à ce texte');return}if(txState()!=='ok'){toast(TXMSG[txState()]?.[0]||'Dossier inaccessible');return}
 let c;try{c=(await txOpen(JSON.stringify(o))).c}catch(x){if(x.k!=='cle'){toast('Fichier JSON non reconnu');return}const r=await askSecret({title:'Texte chiffré autrement',text:"Ce fichier a été chiffré avec un autre mot de passe. Saisis celui qui était en vigueur à l'époque, ou la clé de secours.",cancelable:true,verify:(s,w)=>txUnwrap(o,s,w)});if(!r)return;c=r.r}
 askBox({t:'Reprendre cette copie ?',h:`<b>${esc(TM[e.type]?.l||e.type)} · ${dShort(e.date)}</b>${e.pid!=null?' · <span data-noi18n>'+esc(pname(e.pid))+'</span>':''}<br><span>Son résumé et son transcript reviennent à l'état de cette copie. La version actuelle est gardée dans les sauvegardes.</span>`,ok:'Reprendre'},async()=>{
  const now=new Date().toISOString();try{await txWrite(e.tx.id,{r:c.r,rm:now,t:c.t,tm:now},{base:{rm:'?',tm:'?'},force:true});e.tx.r=!!c.r.trim();e.tx.t=!!c.t.trim();txBack(e.tx);touch();toast('Texte repris')}catch(x){toast(txSay(x))}})}

/* ---------- ce qu'on dit quand ce n'est pas possible ---------- */
const TXMSG={navigateur:["Ce navigateur ne peut pas garder de résumé ni de transcript","Ils sont rangés dans un fichier à part, à côté de ton carnet, et ce navigateur ne sait pas écrire dans un dossier. Ouvre ton carnet dans Chrome ou Edge, sur ordinateur. Le reste de la saisie fonctionne ici normalement."],
 dossier:['Choisis d\'abord un dossier pour ton carnet','Les résumés et les transcripts sont rangés dans un fichier à part, à côté du carnet, jamais dans le navigateur. Sans dossier, ils ne peuvent pas être gardés.'],
 acces:['Le dossier de ton carnet n\'est pas accessible','Le navigateur attend ton autorisation. Reconnecte le dossier pour lire et écrire les textes de cette séance.'],
 perdu:['Le dossier de ton carnet est introuvable','Il a peut-être été renommé ou déplacé. Choisis-le à son nouvel emplacement.'],
 absent:['Le fichier de cette séance est introuvable','Le carnet annonce un texte, mais son fichier n\'est pas dans le sous-dossier « seances ». S\'il vient d\'un autre ordinateur, attends la fin de la synchronisation, ou recopie ce sous-dossier à côté du carnet.'],
 illisible:['Le fichier de cette séance est illisible','Il n\'a pas été modifié. Il est peut-être en cours de synchronisation, ou abîmé.'],
 cle:['Ce texte est chiffré avec un autre mot de passe','Il date d\'une période où le carnet avait un autre chiffrement. Il s\'ouvre avec le mot de passe de l\'époque, ou avec la clé de secours.'],
 ailleurs:['Le chiffrement du carnet a changé dans une autre fenêtre','Rien n\'a été écrit. Copie ton texte si besoin, puis recharge cette page.'],
 lecture:['Lecture seule','Cette version de l\'application est périmée. Recharge-la (Ctrl+F5).'],ecriture:['Écriture du fichier impossible','Ton texte est toujours à l\'écran, rien n\'est perdu. Vérifie la place disponible et le dossier, puis réessaie.']};
const txSay=e=>(TXMSG[e?.k]||TXMSG.ecriture)[0];
