/* =========================================================
   TERMES D'ANONYMISATION (4.6.0) : modèle de Transcrire. Une entité = un masque et ses formes (« Bertrand », « Bébert » → [Manager]).
   Une seule source : p.anon, dans la fiche de la personne ; lue et modifiée par l'onglet Termes de la fiche et par le panneau Anonymiser
   du résumé et du transcript (même composant, anUI). Sans personne liée, les termes vivent dans SF.anon, le temps de la fenêtre.
   p.anon = {v:2, e:[{m, f:[formes], s?, c?, d}], i:[{t, d}], x:{clé: date}}
     m = masque ('' = gardé tel quel) ; s = majuscule seulement ; c = la personne elle-même ; d = dernière modification
     i = mots ignorés (plus jamais proposés) ; x = suppressions, pour la fusion de deux copies (clé d'une forme, ou ~clé d'un mot ignoré).
   Une forme n'est que dans une entité, accents, majuscules et traits d'union ignorés. Le nom de la personne est toujours présent :
   il ne se retire pas, il se garde tel quel en vidant son masque. Rien ne part hors du carnet, sauf l'export demandé.
   ========================================================= */

/* ---------- remplacement ----------
   une seule passe (un masque posé n'est jamais remplacé) ; e-mails, téléphones et liens d'abord, puis les formes, de la plus longue à la plus courte,
   mots entiers, sans tenir compte des accents ni des majuscules (sauf « majuscule seulement ») ; à égalité, l'écriture exacte l'emporte. */
const AW='\\p{L}\\p{M}\\p{N}_',AWT='\\p{L}\\p{M}\\p{N}',ANC=[['[Email]',`(?<![${AW}.+-])[${AW}.+-]+@[${AW}-]+(?:\\.[${AW}-]+)+(?![${AW}])`],
 ['[Téléphone]',`(?<![${AW}])(?:\\+33[\\s.-]?(?:\\(0\\)\\s?)?|0033[\\s.-]?|0)[1-9](?:[\\s.-]?\\d{2}){4}(?!\\d)`],['[URL]',`(?<![${AW}])(?:[hH][tT][tT][pP][sS]?://|[wW]{3}\\.)[^\\s<>\\])"']*[^\\s<>\\])"'.,;:!?…]`]];
const ANV={};{for(let i=0xC0;i<0x1F00;i++){if(i==0x250)i=0x1E00;const c=String.fromCharCode(i),b=c.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase();if(b.length==1&&/[a-z]/.test(b)&&b!==c.toLowerCase())ANV[b]=(ANV[b]||'')+c}}
const anKey=t=>pli(String(t).normalize('NFC').replace(/[\s\u2010\u2011-]+/g,' ').trim()).t,anEsc=c=>c.replace(/[.*+?^${}()|[\]\\\/]/g,'\\$&');
/* toutes les écritures d'une lettre ; up : majuscules seulement */
const anSet=(c,up)=>{const b=c.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase(),L=[...new Set([c,c.toLowerCase(),c.toUpperCase(),...(b.length==1?[b,b.toUpperCase()]:[]),...(ANV[b]||'')])].filter(x=>[...x].length==1&&(!up||x!==x.toLowerCase()));return L.length?`[${L.join('')}]`:anEsc(c)};
function anPat(t,s){const C=[...String(t).normalize('NFC').replace(/[\s\u2010\u2011-]+/g,' ').trim()];let r='';
 for(let i=0;i<C.length;i++){const c=C[i],up=!!s&&!i,d=(c+(C[i+1]||'')).toLowerCase(),l=c.toLowerCase();
  if(c==' ')r+='(?:\\s+|[-\\u2010\\u2011])';else if(/['’‘]/.test(c))r+="['’‘]";/* i18n-ok */
  else if(l=='œ'||d=='oe'){r+=up?'(?:O[eE]|Œ)':'(?:[oO][eE]|[œŒ])';if(l!='œ')i++}else if(l=='\u00e6'||d=='ae'){r+=up?'(?:A[eE]|\u00c6)':'(?:[aA][eE]|[\u00e6\u00c6])';if(l!='\u00e6')i++}/* i18n-ok */
  else r+=/\p{L}/u.test(c)?anSet(c,up):anEsc(c)}
 return r}
const anUp=s=>/^\P{Ll}/u.test(s),anAlt=L=>`(?<![${AWT}])(?:${L.join('|')})(?![${AWT}])`,ANR=new WeakMap();
function anRe(L){let r=L&&ANR.get(L);if(r)return r;
 const T=(L||[]).filter(x=>x.t.trim()&&x.m.trim()).map(x=>({k:anKey(x.t),t:x.t.trim().normalize('NFC'),m:x.m.trim(),s:x.s,n:x.n})).sort((a,b)=>b.t.length-a.t.length);
 r={T,re:new RegExp([...ANC.map(c=>`(${c[1]})`),...(T.length?[`(${anAlt(T.map(x=>anPat(x.t,x.s)))})`]:[])].join('|'),'gu')};if(L)ANR.set(L,r);return r}
/* L = liste à plat [{t: forme, m: masque, s?, n?: rang de l'entité}] ; cnt : Map où compter les remplacements par entité */
function anoT(s,L,cnt){s=String(s||'').normalize('NFC').replace(/^# Transcription brute - /,'# '+TR('Transcription anonymisée')+' - ');const{T,re}=anRe(L);
 return s.replace(re,(m,a,b,c)=>{if(a)return ANC[0][0];if(b)return TR(ANC[1][0]);if(c)return TR(ANC[2][0]);const k=anKey(m),u=anUp(m);
  const x=T.find(x=>x.t===m)||T.find(x=>x.k===k&&(!x.s||u))||T.find(x=>x.k===k);if(cnt&&x)cnt.set(x.n,(cnt.get(x.n)||0)+1);return x?x.m:'[…]'})}

/* ---------- noms propres peut-être oubliés ---------- */
const ANW=s=>new Set(s.split(' '));
/* mots courants qui portent souvent une majuscule sans être un nom propre */
const ANCOM=ANW('coach client cliente madame monsieur mme mesdames messieurs docteur professeur maitre lundi mardi mercredi jeudi vendredi samedi dimanche janvier fevrier mars avril mai juin juillet aout septembre octobre novembre decembre noel '
 +'bonjour salut merci oui non bon alors donc voila ouais ouai okay super bref enfin euh heu hein hum bah ben beh bof ouf tiens allez waouh bravo dommage attention pardon excuse parfait vraiment absolument exactement justement effectivement evidemment entendu juste tres bien mieux '
 +'elle nous vous ils elles cet cette ces mon ton son mes tes ses notre votre nos vos leur leurs lui dont que qui quoi quand comment pourquoi combien mais puis car aussi pourtant cependant toujours jamais souvent parfois maintenant demain hier matin midi soir nuit apres avant depuis pendant vers les des une aux par pour dans avec sur sous '/* i18n-ok */
 +'peut etre est suis sont etait ete ont avait fait faire faut veux veut peux dis dit fais regarde prends imagine laisse attends vois sais crois pense deux trois quatre cinq six sept huit neuf dix vingt trente cent quel quelle quels quelles chaque tout tous toute toutes rien personne aucun aucune autre autres plus moins encore deja ici seulement parce sinon ensuite surtout sans chez entre contre moi toi soi celui celle ceux cela chose '/* i18n-ok */
 +'monday tuesday wednesday thursday friday saturday sunday january february march april may june july august september october november december christmas yes hello thanks well okay the and but this that these those what when where who why how she they you your our their his her was were are have has had did does not let get got can could would should will just then there here one two three four five six seven eight nine ten nobody nothing everything something maybe because about after before from into with without only also still take tell look');
/* prénoms qui sont aussi des mots : proposés même s'ils sont souvent écrits en minuscules, en « majuscule seulement » */
const ANHOM=ANW('claire pierre rose marie marine charlotte madeleine victoire constance florence grace prudence olive blanche celeste aime aimee desire desiree ange jade perle violette capucine garance iris lys lilas dahlia hortense marguerite hermine colombe cerise prune clementine eglantine fleur flore reine aurore ambre opale fidele constant prosper clement modeste honore felicite patience noel pascal martin olivier jean marc romain germain dominique valentin sauveur dauphine franck france juste sage soleil loup lion lou mai margot basile renee gaspard mark will grant hope faith joy dawn');
const ANLIEU=/(?<![\p{L}])(?:rue|avenue|boulevard|bd|place|quai|parc de|jardin de|ville de|village de|cité de|lycée de|collège de|hôtel de|gare de|street|city of|town of)\s*$/iu;
/* une lettre d'écart (ajoutée, retirée ou changée) */
function anLev1(a,b){if(a===b||Math.abs(a.length-b.length)>1)return false;let i=0,j=a.length,k=b.length;while(i<j&&i<k&&a[i]===b[i])i++;while(j>i&&k>i&&a[j-1]===b[k-1]){j--;k--}return j-i<2&&k-i<2}
/* T = [{t: texte d'origine, w?: noms des intervenants}]. Rend {N: Map entité → occurrences, S: [{w, n, s: aussi vu en minuscules, l: lieu, p: forme connue qui s'écrit presque pareil, b: vu seulement en début de phrase, jamais en minuscules}]}.
   Un nom repéré une fois en cours de phrase est compté dans tous les textes. Un générateur : la page respire entre deux textes. */
function* anScanG(T,L,ign){const N=new Map(),C=new Map(),D=new Map(),low=new Map(),Q=[],W='\\p{Lu}[\\p{L}\\p{M}]{2,}(?:-\\p{Lu}[\\p{L}\\p{M}]+)*',RW=new RegExp(`(?<![${AWT}])${W}(?: ${W})*`,'gu');
 const hid=[...L.filter(x=>x.t.trim()&&!x.m.trim()).map(x=>x.t),...L.map(x=>x.m.trim()).filter(m=>m&&!/^\[[^\[\]\n]{1,60}\]$/.test(m)),...ign].filter(t=>/[\p{L}\p{N}]/u.test(t)).sort((a,b)=>b.length-a.length),RH=hid.length?new RegExp(anAlt(hid.map(t=>anPat(t))),'gu'):null,z=m=>'\u0001'.repeat(m.length);
 const cl=t=>{t=t.replace(/\[[^\[\]\n]{1,60}\]/g,z);return RH?t.replace(RH,z):t},no=k=>ANCOM.has(k)||k.split(' ').every(x=>ANCOM.has(x));
 const add=V=>{V=V.slice();while(V.length&&no(anKey(V[0])))V.shift();while(V.length&&no(anKey(V[V.length-1])))V.pop();if(!V.length)return;const k=V.map(anKey).join('|'),o=C.get(k);if(o)o.c++;else C.set(k,{w:V.join(' '),c:1,n:0,z:V.length})};
 for(const t of T){const b=cl(anoT(t.t,L,N));
  for(const m of b.matchAll(RW)){const p=b.slice(Math.max(0,m.index-24),m.index),q=p.replace(/[ \t\u00a0\u202f«»“”"(*#▾▸•–—-]+$/,''),V=m[0].split(' ');Q.push([V.map(anKey),ANLIEU.test(p)]);
   if(!q||/[.!?:\n…]$/.test(q)||/[«“"]\s*$/.test(p)){D.set(anKey(V[0]),V[0]);if(V.length>1)add(V.slice(1))}else add(V)}
  const U=new Map();for(const m of b.matchAll(new RegExp(`(?<![${AWT}])\\p{Ll}[\\p{L}\\p{M}]{2,}`,'gu')))U.set(m[0],(U.get(m[0])||0)+1);for(const[w,n]of U){const k=anKey(w);low.set(k,(low.get(k)||0)+n)}
  /* le nom d'un intervenant n'est jamais un début de phrase */
  for(const w of t.w||[]){if(TRK.test(pli(w).t))continue;const V=(cl(anoT(w,L)).match(new RegExp(W,'gu'))||[]);if(V.length){add(V);Q.push([V.map(anKey),false])}}
  yield}
 const F=L.filter(x=>x.m.trim()).flatMap(x=>anKey(x.t).split(' ').filter(k=>k.length>4).map(k=>[k,x.t])),near=k=>k.length>4?F.find(f=>anLev1(f[0],k))?.[1]:undefined;
 for(const[k,w]of D)if(!C.has(k)&&!no(k)&&!low.get(k))C.set(k,{w,c:1,n:0,z:1,b:near(k)===undefined});
 for(const[k,o]of C){if(o.z>1)continue;const n=low.get(k)||0;if(n>o.c&&!ANHOM.has(k)){C.delete(k);continue}o.s=n>0;o.p=near(k)}
 const mx=Math.max(1,...[...C.values()].map(o=>o.z));
 /* les plus longs d'abord : « Conseil » ne compte pas une deuxième fois ce que « Nova Conseil » a déjà pris */
 for(const[V,li]of Q)for(let i=0;i<V.length;){let j=Math.min(mx,V.length-i),o;for(;j>0&&!(o=C.get(V.slice(i,i+j).join('|')));j--);if(o){o.n++;if(!i&&li)o.l=true}i+=j||1}
 return{N,S:[...C.values()].filter(o=>o.n).sort((a,b)=>!!a.b-!!b.b||(b.p!==undefined)-(a.p!==undefined)||b.n-a.n||byName(a.w,b.w))}}
const anScan=(T,L,ign)=>{const g=anScanG(T,L,ign||[]);for(;;){const r=g.next();if(r.done)return r.value}};
const anSus=(s,L,ign)=>anScan([{t:s}],L||[],ign).S.filter(x=>!x.b);
/* transcript → texte et intervenants ; les horodatages n'y sont plus */
const anDoc=t=>{const P=trParse(t);return{t:P.map(x=>x.h!=null?x.h:x.x).join('\n'),w:[...new Set(P.map(x=>x.w).filter(Boolean))]}};

/* ---------- modèle ---------- */
const anGen=m=>!/[\p{L}\p{N}]/u.test(m)||/^\W*x+\W*$/i.test(m);/* masque passe-partout, « […] » : ne désigne personne en particulier */
const anForms=v=>{const S=new Set();return(Array.isArray(v)?v:String(v??'').split(/[,;\n]/)).map(f=>String(f??'').replace(/\s+/g,' ').trim()).filter(f=>{const k=anKey(f);return k&&!S.has(k)&&S.add(k)})};
/* n'importe quelle valeur → modèle valide ; liste de la 4.5.0 [{t,m}] : une entité par masque (« […] » et masque vide : une par terme). Rend null si rien à garder */
function anNorm(a){let E=[],I=[],X={};const s=v=>typeof v=='string'?v:'';
 if(Array.isArray(a)){for(const x of a){if(!isObj(x)||typeof x.t!='string')continue;/* un ancien terme pouvait contenir une virgule : gardé d'un bloc */const f=anForms([x.t]),m=String(x.m??'').trim();if(!f.length)continue;
   const h=!m||anGen(m)?null:E.find(e=>e.m.toLowerCase()===m.toLowerCase());if(h)h.f.push(...f);else E.push({m,f,d:''})}}
 else if(isObj(a)){E=(Array.isArray(a.e)?a.e:[]).filter(e=>isObj(e)&&Array.isArray(e.f)).map(e=>({m:s(e.m).trim(),f:anForms(e.f.filter(x=>typeof x=='string')),...(e.s?{s:1}:{}),...(e.c?{c:1}:{}),d:s(e.d)}));
  I=(Array.isArray(a.i)?a.i:[]).filter(x=>isObj(x)&&typeof x.t=='string'&&anKey(x.t)).map(x=>({t:x.t.trim(),d:s(x.d)}));if(isObj(a.x))for(const k in a.x)if(typeof a.x[k]=='string')X[k]=a.x[k]}
 else return null;
 /* une forme dans deux entités : la première la garde, sauf si elle la laissait en clair et que l'autre la masque */
 const own=new Map();E.forEach(e=>e.f.forEach(f=>{const k=anKey(f),o=own.get(k);if(!o||(!o.m&&e.m))own.set(k,e)}));E.forEach(e=>e.f=anForms(e.f).filter(f=>own.get(anKey(f))===e));E=E.filter(e=>e.f.length);
 const S=new Set();I=I.filter(x=>{const k=anKey(x.t);return!own.has(k)&&!S.has(k)&&S.add(k)});
 return{v:2,e:E,i:I,x:X}}
/* appelé par migrate() : sans perte, et sans effet la deuxième fois */
function anMigrate(p){if(!('anon' in p))return;const a=anNorm(p.anon);if(a)p.anon=a;else delete p.anon}
const anHas=(A,k)=>A.e.find(e=>e.f.some(f=>anKey(f)===k));
/* prénom et nom de la personne : toujours présents dans ses termes (une initiale seule ne désigne personne) */
const anNoms=h=>{if(h.id==null||!h.nom||h.nom==='Sans nom')return[];const[a,...z]=h.nom.trim().split(/\s+/);return[a,z.join(' ')].filter(x=>(x.match(/\p{L}/gu)||[]).length>1)};
/* termes à jour d'un porteur (personne, ou SF sans personne) : une copie, à modifier par anEdit */
function anOf(h){const A=anNorm(J1(h?.anon??null))||{v:2,e:[],i:[],x:{}};if(!h)return A;const N=anNoms(h),miss=N.filter(n=>!anHas(A,anKey(n)));
 if(miss.length){let c=A.e.find(e=>e.c);if(!c)A.e.unshift(c={m:'[Client]',f:[],c:1,d:''});c.f.push(...miss);if(N.length>1&&miss.length==N.length&&!anHas(A,anKey(N.join(' '))))c.f.push(N.join(' '));A.i=A.i.filter(x=>!anHas(A,anKey(x.t)))}
 return A}
const anFlat=A=>A.e.flatMap((e,n)=>e.f.map(t=>({t,m:e.m,n,...(e.s?{s:1}:{})})));
const anWho=()=>S.pid!=null?pById(S.pid)||SF:SF;
/* liste à plat pour anoT : ce que lisent le résumé, le transcript et l'onglet Textes */
const anTerms=(h=anWho())=>anFlat(anOf(h));
/* seule porte d'écriture : f modifie la copie ; suppressions et dates sont tenues ici. Rend faux si rien n'a changé ou en lecture seule */
function anEdit(h,f){if(!h)return false;if(READONLY){toast(TXMSG.lecture[0]);return false}const A=anOf(h),av=J1(A),now=new Date().toISOString(),ks=L=>new Set(L.map(anKey));
 f(A);A.e=A.e.filter(e=>(e.f=anForms(e.f)).length);const K=ks(A.e.flatMap(e=>e.f));A.i=A.i.filter(x=>!K.has(anKey(x.t)));
 const nd=({d,...e})=>JSON.stringify(e);if(JSON.stringify([A.e.map(nd),A.i.map(x=>x.t)])===JSON.stringify([av.e.map(nd),av.i.map(x=>x.t)]))return false;
 const O=new Set(av.e.map(nd)),OI=ks(av.i.map(x=>x.t)),KI=ks(A.i.map(x=>x.t));A.e.forEach(e=>{if(!O.has(nd(e)))e.d=now});A.i.forEach(x=>{if(!OI.has(anKey(x.t)))x.d=now});
 ks(av.e.flatMap(e=>e.f)).forEach(k=>{if(!K.has(k))A.x[k]=now});K.forEach(k=>delete A.x[k]);OI.forEach(k=>{if(!KI.has(k))A.x['~'+k]=now});KI.forEach(k=>delete A.x['~'+k]);
 h.anon=A;if(h!==SF){h.maj=now;touch()}return true}
/* revient à l'état av ; ce qui a été ajouté entre-temps (autre fenêtre, autre panneau) reste */
function anUndo(h,av,ap){return anEdit(h,A=>{const K=new Set([...av.e,...ap.e].flatMap(e=>e.f).map(anKey)),KI=new Set([...av.i,...ap.i].map(x=>anKey(x.t))),plus=A.e.map(e=>({...e,f:e.f.filter(f=>!K.has(anKey(f)))})).filter(e=>e.f.length),pi=A.i.filter(x=>!KI.has(anKey(x.t)));A.e=[...J1(av.e),...plus];A.i=[...J1(av.i),...pi]})}

/* ---------- fusion de deux copies : union, comme merge_json de Transcrire ----------
   Une forme ne disparaît que si elle a été supprimée exprès après la dernière modification de son entité dans l'autre copie.
   Masque ou option changés des deux côtés : le plus récent ; même date : celui qui masque. */
function anMerge(a,b){const N=anNorm(a),O=anNorm(b);if(!N||!O)return N||O;const X={...N.x};for(const k in O.x)if(!(X[k]>O.x[k]))X[k]=O.x[k];
 const viv=M=>M.e.map(e=>({...e,f:e.f.filter(f=>!(X[anKey(f)]>e.d))})).filter(e=>e.f.length),R={v:2,e:viv(N),i:[],x:X},win=(e,h)=>e.d>h.d||e.d===h.d&&!h.m&&!!e.m;
 for(const e of viv(O)){let h=R.e.find(r=>r.f.some(f=>e.f.some(g=>anKey(g)===anKey(f))));
  if(h){if(win(e,h)){h.m=e.m;h.d=e.d;if(e.s)h.s=1;else delete h.s}if(e.c)h.c=1}
  else{h=!e.m||anGen(e.m)?null:R.e.find(r=>r.m.toLowerCase()===e.m.toLowerCase());if(!h){R.e.push(J1(e));continue}if(!e.s)delete h.s;if(e.d>h.d)h.d=e.d}
  for(const f of e.f){const o=anHas(R,anKey(f));if(o===h)continue;if(o){if(!(e.d>o.d))continue;o.f=o.f.filter(g=>anKey(g)!==anKey(f))}h.f.push(f)}
  R.e=R.e.filter(r=>r.f.length)}
 const S=new Set();for(const x of[...N.i,...O.i]){const k=anKey(x.t);if(S.has(k)||anHas(R,k)||X['~'+k]>x.d)continue;S.add(k);R.i.push({...x})}
 R.e.forEach(e=>e.f.forEach(f=>delete X[anKey(f)]));return R}
/* appelé par mergeDB : les termes de chaque personne, quelle que soit la fiche la plus récente */
function anMergeFix(R,N,O,remap){const g=(D,id)=>(D.personnes||[]).find(x=>String(x.id)===String(id));
 (O.personnes||[]).forEach(p=>{if(!p.anon)return;const id=remap[p.id]!=null?remap[p.id]:p.id,r=g(R,id),n=g(N,id);if(r&&n){const m=anMerge(n.anon,p.anon);if(m)r.anon=m}})}

/* ---------- masques proposés ---------- */
const anRoles=()=>LANG==='en'?['Manager','Colleague','Team member','Partner','Child','Parent','Friend','Company','Place','Project']:['Manager','Collègue','Collaborateur','Conjoint·e','Enfant','Parent','Ami·e','Entreprise','Lieu','Projet'];/* i18n-ok : masques, dans la langue du carnet */
/* un masque libre : [Collègue], puis [Collègue 2] ; « Personne » et « Lieu » se numérotent dès le premier, comme dans Transcrire */
function anFree(A,b,num){const U=new Set(A.e.map(e=>e.m.toLowerCase()));let m=`[${b}${num?' 1':''}]`;for(let n=2;U.has(m.toLowerCase());n++)m=`[${b} ${n}]`;return m}
const anNew=(A,l)=>LANG==='en'?anFree(A,l?'Place':'Person',true):anFree(A,l?'Lieu':'Personne',true);/* i18n-ok : masques */

/* ---------- reprendre, sortir : liste collée et JSON de Transcrire ---------- */
/* une ligne par personne : « Bertrand, Bébert = [Manager] » ; sans « = », le masque est proposé. Rend {e, i, qui} ou null */
function anParse(t){t=String(t||'').replace(/^\ufeff/,'').trim();
 if(t[0]=='{'){let d;try{d=JSON.parse(t)}catch(x){return null}if(!isObj(d))return null;const i=(Array.isArray(d.ignores)?d.ignores:[]).filter(x=>typeof x=='string'),qui=String(d.prenom||d.client||'').trim();
  if(Array.isArray(d.entites))return{e:d.entites.filter(e=>isObj(e)&&Array.isArray(e.formes)).map(e=>({m:String(e.masque??'').trim(),f:anForms(e.formes),...(e.casse_stricte?{s:1}:{}),...(e.role==='client'?{c:1}:{})})).filter(e=>e.f.length),i,qui};
  if(isObj(d.remplacements)){const st=new Set((Array.isArray(d.casse_stricte)?d.casse_stricte:[]).map(anKey)),A=anNorm(Object.entries(d.remplacements).map(([t,m])=>({t,m})));A.e.forEach(e=>{if(e.f.every(f=>st.has(anKey(f))))e.s=1;if(qui&&e.f.some(f=>anKey(f)===anKey(qui)))e.c=1});return{e:A.e,i,qui}}
  return null}
 return{e:t.split(/\r?\n/).map(l=>{const m=l.replace(/^\s*[-*•]\s+/,'').match(/^(.*?)\s*(?:=>|->|→|=|\t)\s*(.*)$/);return{m:m?m[2].trim():null,f:anForms(m?m[1]:l.replace(/^\s*[-*•]\s+/,''))}}).filter(e=>e.f.length),i:[],qui:''}}
/* ajoute sans rien retirer ; un masque déjà choisi ici reste. Rend {n: formes ajoutées, k: déjà connues} */
function anAdd(A,P,h){let n=0,k=0;const nm=anNoms(h||{}).map(anKey);
 for(const e of P.e){let o=(e.c&&A.e.find(x=>x.c||x.f.some(f=>nm.includes(anKey(f)))))||A.e.find(x=>x.f.some(f=>e.f.some(g=>anKey(g)===anKey(f)))),neuf=false;
  if(o){if(!o.m&&e.m)o.m=e.m}else if(e.m&&!anGen(e.m)&&(o=A.e.find(x=>x.m.toLowerCase()===e.m.toLowerCase()))){if(!e.s)delete o.s}else{o={m:e.m??anNew(A),f:[],...(e.s?{s:1}:{}),d:''};neuf=true}
  for(const f of e.f){if(anHas(A,anKey(f))||o.f.some(g=>anKey(g)===anKey(f)))k++;else{o.f.push(f);n++}}if(neuf&&o.f.length)A.e.push(o)}
 for(const t of P.i){const q=anKey(t);if(q&&!anHas(A,q)&&!A.i.some(x=>anKey(x.t)===q)){A.i.push({t:t.trim(),d:''});n++}}return{n,k}}
/* format 2 de Transcrire : une entité par masque, une par forme quand le masque est vide */
function anJson(h,N){const A=anOf(h),nm=anNoms(h),pr=nm[0]||String(h.nom||'').trim(),L=[];
 const cli=e=>!!pr&&e.f.some(f=>anKey(f)===anKey(pr));
 A.e.map((e,n)=>[e,n]).sort((a,b)=>cli(b[0])-cli(a[0])).forEach(([e,n])=>{const cl=cli(e),z={casse_stricte:!!e.s,occurrences:N?.get(n)||0};if(!e.m&&!cl){e.f.forEach(f=>L.push({masque:'',formes:[f],...z}));return}
  if(cl){L.unshift({role:'client',masque:'[Client]',formes:[pr,...e.f.filter(f=>anKey(f)!==anKey(pr))],...z});return}
  const o=L.find(x=>x.masque.toLowerCase()===e.m.toLowerCase());if(o){o.formes.push(...e.f);if(!z.casse_stricte)o.casse_stricte=false;o.occurrences+=z.occurrences}else L.push({masque:e.m,formes:[...e.f],...z})});
 return{format:2,id:null,prenom:pr,libelle:pr,entites:L,ignores:A.i.map(x=>x.t)}}

/* ---------- le composant : table des termes, « À vérifier », mots ignorés ----------
   o = {h: porteur, T: textes à examiner ou null, chg: après une modification, full: onglet de la fiche} ; rend {draw, scan, flush, wipe, N}.
   La table n'est redessinée que si ses lignes changent : le champ où l'on écrit garde le curseur. */
const ANUI=new Set(),anFlush=()=>ANUI.forEach(u=>u.flush());
document.addEventListener('visibilitychange',()=>{if(document.visibilityState=='hidden')anFlush()});
addEventListener('beforeunload',ev=>{anFlush();if(DB&&!DB.demo&&$('status').classList.contains('busy')){ev.preventDefault();ev.returnValue=''}});
function anUI(host,o){host.classList.add('ant');host.classList.toggle('full',!!o.full);
 host.innerHTML=`<div class="ant1"><div class="anh0"><span>Formes, séparées par des virgules</span><span></span><span>Remplacé par</span><span></span><span title="Majuscule seulement : « rose » reste, « Rose » est masqué">Aa</span><span>Vu</span><span></span></div><div class="anl"></div><button type="button" class="lk plus">+ Ajouter un terme</button></div>
 <div class="ant2"><div class="lab anv">À vérifier <span class="lab0">· noms propres peut-être oubliés</span></div><div class="susp"></div><details class="ign hide"><summary>Mots ignorés <small></small></summary><div></div></details></div>`;
 const q=s=>host.querySelector(s),B=q('.anl'),Z=q('.susp');let K=[],nw=false,run=0,R=null,tT=null,dn=false,late=[],vus=60;
 const A=()=>anOf(o.h()),val=v=>v.join(', '),row=n=>[...B.children].find(r=>r.dataset.n==n),of=(M,n)=>K[n]&&M.e.find(e=>e.f.some(f=>K[n].includes(anKey(f))));
 /* un clic commencé va jusqu'au bout avant qu'on redessine sous lui */
 host.addEventListener('pointerdown',()=>dn=true);const up=()=>{if(!dn)return;dn=false;const L=late;late=[];if(L.length)setTimeout(()=>{if(B.childElementCount)L.forEach(f=>f())})};addEventListener('pointerup',up);addEventListener('pointercancel',up);
 const soon=f=>{if(dn)late.push(f);else f()},later=f=>setTimeout(()=>{if(B.childElementCount)soon(f)});/* le champ suivant a pris le curseur : draw() le lui rend */
 const opts=(M,n,first)=>{const g=M.e.map((e,i)=>[e,i]).filter(([e,i])=>i!==n);return`<option value="">${first}</option><optgroup label="${esc(TR(n==null?'Nouveau masque':'Masques proposés'))}">${[anNew(M),...anRoles().map(r=>anFree(M,r))].map(m=>`<option value="${esc('m'+m)}">${esc(m)}</option>`).join('')}</optgroup>${g.length?`<optgroup label="${esc(TR(n==null?'Ajouter à':'Regrouper avec'))}">${g.map(([e,i])=>`<option value="e${i}">${esc((e.m||TR('gardé tel quel'))+' · '+e.f[0])}</option>`).join('')}</optgroup>`:''}`};
 const line=(e,n)=>`<div class="anr" data-n="${n}"><input class="fin anf" value="${esc(val(e.f))}" aria-label="Formes, séparées par des virgules" placeholder="Bertrand, Bébert" autocomplete="off" spellcheck="false"><span class="anz">→</span><input class="fin anm" value="${esc(e.m)}" aria-label="Remplacé par" placeholder="gardé tel quel" autocomplete="off" spellcheck="false"><select class="ang" aria-label="Choisir un masque ou regrouper" title="Choisir un masque ou regrouper" data-noi18n></select><button type="button" class="ans" aria-pressed="${!!e.s}" aria-label="Majuscule seulement" title="Majuscule seulement : « rose » reste, « Rose » est masqué">Aa</button><span class="avu" data-noi18n></span><button type="button" class="anx" aria-label="Retirer" title="Retirer">✕</button><div class="anw" role="status"></div></div>`;
 /* ce qui suit une modification sans toucher aux lignes */
 function sync(M=A()){K=M.e.map(e=>e.f.map(anKey));const nm=anNoms(o.h()||{}).map(anKey);
  M.e.forEach((e,n)=>{const r=row(n);if(!r)return;const f=r.querySelector('.anf'),m=r.querySelector('.anm'),ac=document.activeElement,me=K[n].some(k=>nm.includes(k));if(f!==ac)f.value=val(e.f);if(m!==ac)m.value=e.m;f.dataset.v=val(e.f);m.dataset.v=e.m;f.title=val(e.f);
   r.querySelector('.ans').setAttribute('aria-pressed',!!e.s);r.querySelector('.anx').classList.toggle('hide',me||READONLY);r.querySelector('.ang').innerHTML=opts(M,n,'');
   const c=R&&R.N?R.N.get(n)||0:null;r.querySelector('.avu').textContent=c==null?'':c?c+'×':'–';r.classList.toggle('zero',c===0);
   if(!r.dataset.w){const d=e.m&&!anGen(e.m)?M.e.findIndex((x,i)=>i!==n&&x.m.toLowerCase()===e.m.toLowerCase()):-1,w=r.querySelector('.anw');
    w.innerHTML=!e.m&&me?'<span>Son nom restera lisible.</span>':d>=0&&d<n?`<span>Même masque que</span> <span data-noi18n>${esc(M.e[d].f[0])}</span>. <button type="button" class="lk" data-g="${d}">Regrouper</button>`:'';}});
  const I=q('.ign');I.classList.toggle('hide',!M.i.length);I.querySelector('small').textContent=M.i.length||'';I.querySelector('div').innerHTML=M.i.map((x,n)=>`<button type="button" class="igb" data-i="${n}" title="Ne plus ignorer" ${READONLY?'disabled':''}><span data-noi18n>${esc(x.t)}</span> ↺</button>`).join('')}
 function draw(){const M=A(),ac=document.activeElement,r0=ac&&B.contains(ac)?ac.closest('.anr'):null,F=r0&&{n:r0.dataset.n,c:ac.className.split(' ').pop(),v:ac.value,s:ac.selectionStart,e:ac.selectionEnd,nv:ac.dataset.v},N0=nw&&row('new')?['.anf','.anm'].map(c=>row('new').querySelector(c).value):['',''];
  B.innerHTML=M.e.map(line).join('')+(nw?line({f:[],m:''},'new'):'');if(nw){const r=row('new');r.querySelector('.anf').value=N0[0];r.querySelector('.anm').value=N0[1];r.querySelector('.anm').placeholder=anNew(M);r.querySelector('.ang').innerHTML=opts(M,-1,'')}
  if(READONLY)B.querySelectorAll('input,select,button').forEach(x=>x.disabled=true);q('.plus').classList.toggle('hide',READONLY);sync(M);
  if(F){const n=F.to??(F.n=='new'&&!nw?M.e.length-1:F.n),x=row(n)?.querySelector('.'+F.c);if(x){x.focus();if('value' in x&&F.s!=null){x.value=F.v;try{x.setSelectionRange(F.s,F.e)}catch(e){}}}}}
 const same=()=>B.querySelectorAll('.anr:not([data-n="new"])').length===A().e.length;
 function after(){if(same())sync();else later(draw);o.chg?.();clearTimeout(tT);tT=setTimeout(scan,150)}
 /* modification avec « Annuler » */
 const act=(f,msg)=>{flush();const h=o.h(),av=A();if(!anEdit(h,f)){sync();return false}const ap=A();if(R)R.N=null;if(msg)toast(msg,'Annuler',()=>{if(anUndo(h,av,ap)){soon(draw);o.chg?.();scan()}});draw();o.chg?.();clearTimeout(tT);tT=setTimeout(scan);/* après suspects() */return true};
 /* enregistre une ligne ; live : pendant la frappe (rien n'est retiré). Une forme déjà prise reste où elle est : on le dit, avec le moyen de la déplacer */
 function put(r,live){const n=r.dataset.n,fi=r.querySelector('.anf'),mi=r.querySelector('.anm'),h=o.h();if(!h||READONLY)return;const F=anForms(fi.value),m=mi.value.replace(/\s+/g,' ').trim();
  if(n!='new'&&fi.value===fi.dataset.v&&mi.value===mi.dataset.v)return;if(!F.length&&(live||n=='new'))return;
  const M=A(),e=n=='new'?null:of(M,+n);if(n!='new'&&!e){soon(draw);return}
  const pris=F.map(f=>[f,anHas(M,anKey(f))]).filter(([f,x])=>x&&x!==e),L=F.filter(f=>!pris.some(p=>p[0]===f));let done=false;
  if(n=='new'){if(L.length){nw=false;done=anEdit(h,Y=>Y.e.push({m:m||anNew(Y),f:L,...(r.querySelector('.ans').getAttribute('aria-pressed')=='true'?{s:1}:{})}))}}
  else done=anEdit(h,Y=>{const y=of(Y,+n);if(L.length||!pris.length)y.f=L;y.m=m});
  const w=r.querySelector('.anw');if(pris.length){r.dataset.w=1;const x=pris[0][1];w.innerHTML=`<span data-noi18n>« ${esc(pris[0][0])} »</span> <span>est déjà remplacé par</span> <span data-noi18n>${esc(x.m||TR('gardé tel quel'))}</span>. <button type="button" class="lk" data-mv="${esc(pris[0][0])}">Déplacer ici</button>${e||L.length?`<button type="button" class="lk" data-rg="${esc(pris[0][0])}">Regrouper</button>`:''}`}else delete r.dataset.w;
  if(done){if(pris.length&&n=='new'){const t=w.innerHTML;later(()=>{draw();const z=row(A().e.length-1);if(z){z.dataset.w=1;z.querySelector('.anw').innerHTML=t}});o.chg?.();scan()}else after()}else if(!pris.length&&!live)sync()}
 function flush(){B.querySelectorAll('.anr').forEach(r=>put(r))}
 B.addEventListener('input',e=>{const r=e.target.closest('.anr');if(!r||e.target.tagName!='INPUT')return;clearTimeout(r.t);r.t=setTimeout(()=>{if(r.isConnected)put(r,true)},700)});
 B.addEventListener('change',e=>{const r=e.target.closest('.anr'),t=e.target;if(!r)return;if(t.tagName=='INPUT'){clearTimeout(r.t);put(r);return}const v=t.value,n=r.dataset.n;t.value='';if(!v)return;
  if(v[0]=='m'){r.querySelector('.anm').value=v.slice(1);put(r);return}
  if(n=='new'){const F=anForms(r.querySelector('.anf').value);if(!F.length)return;nw=false;r.querySelector('.anf').value='';act(M=>{const d=M.e[+v.slice(1)];F.forEach(f=>{if(!anHas(M,anKey(f)))d.f.push(f)})},'Termes regroupés');return}
  grp(+n,+v.slice(1))});
 /* la ligne n rejoint l'entité d : son masque devient celui de d */
 const grp=(n,d)=>act(M=>{const a=M.e[n],b=M.e[d];if(!a||!b||a===b)return;b.f.push(...a.f);if(!a.s)delete b.s;if(a.c)b.c=1;M.e.splice(n,1)},'Termes regroupés');
 B.addEventListener('click',e=>{const b=e.target.closest('button'),r=b?.closest('.anr');if(!r)return;const n=r.dataset.n;
  if(b.matches('.ans')){const v=b.getAttribute('aria-pressed')!='true';if(n=='new'){b.setAttribute('aria-pressed',v);return}flush();if(anEdit(o.h(),M=>{const y=of(M,+n);if(v)y.s=1;else delete y.s}))after();return}
  if(b.matches('.anx')){if(n=='new'){nw=false;draw();return}if(act(M=>{const y=of(M,+n);M.e.splice(M.e.indexOf(y),1)},'Terme retiré'))(row(Math.min(+n,K.length-1))?.querySelector('.anf')||q('.plus')).focus();return}
  if(b.dataset.g!=null){grp(+n,+b.dataset.g);return}
  const w=b.dataset.mv??b.dataset.rg;if(w!=null){const k=anKey(w),F=anForms(r.querySelector('.anf').value),m=r.querySelector('.anm').value.trim(),mv=b.dataset.mv!=null;delete r.dataset.w;nw=nw&&n!='new';
   act(M=>{const x=anHas(M,k);let y=n=='new'?null:of(M,+n);if(!x||x===y)return;if(mv){x.f=x.f.filter(f=>anKey(f)!==k);if(y)y.f.push(w);else M.e.push({m:m||anNew(M),f:[w]})}else if(y){x.f.push(...y.f);if(!y.s)delete x.s;if(y.c)x.c=1;M.e.splice(M.e.indexOf(y),1)}},mv?'Terme déplacé':'Termes regroupés')}});
 q('.plus').onclick=()=>{flush();nw=true;draw();row('new').querySelector('.anf').focus()};
 /* à vérifier */
 function suspects(){const M=A(),S=R?R.S:null;let h;if(!S)h=`<span class="hint">${o.T()?'Recherche…':'Aucun texte à examiner.'}</span>`;
  else{const li=(x,n)=>`<div class="anq" data-n="${n}"><button type="button" class="sus" ${READONLY?'disabled':''} title="Masquer"><span data-noi18n>${esc(x.w)} · ${x.n}</span></button>${READONLY?'':`<select class="fin anc" aria-label="Masquer comme…" data-noi18n>${opts(M,null,esc(TR('Masquer comme…')))}</select><button type="button" class="lk ig">Ignorer</button>`}${x.p!==undefined?`<small><span>S'écrit presque comme</span> <span data-noi18n>${esc(x.p)}</span></small>`:''}</div>`,G=S.map((x,n)=>[x,n]),m=G.filter(([x])=>!x.b),d=G.filter(([x])=>x.b);
   h=(m.length?m.slice(0,vus).map(a=>li(...a)).join('')+(m.length>vus?`<button type="button" class="lk pl">Afficher les ${m.length-vus} autres</button>`:''):'<span class="hint">Rien de suspect trouvé. Relis quand même avant de partager.</span>')
    +(d.length?`<details class="sdeb"${Z.querySelector('.sdeb')?.open?' open':''}><summary>Vus seulement en début de phrase <small>${d.length}</small></summary>${d.slice(0,200).map(a=>li(...a)).join('')}</details>`:'')}
  if(Z.innerHTML!==h&&Z.dataset.h!==h){Z.dataset.h=h;Z.innerHTML=h}}
 const next=n=>{const L=[...Z.querySelectorAll('.anq')].filter(x=>x.offsetParent);(L[Math.min(n,L.length-1)]?.querySelector('.sus')||q('.plus')).focus()};
 const sus=(n,f,msg)=>{const x=R?.S[n];if(!x)return;if(act(M=>f(M,x),msg)){R.S.splice(n,1);suspects();next(n)}};
 const masque=(M,x,m)=>M.e.push({m,f:[x.w],...(x.s?{s:1}:{})});
 Z.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.matches('.pl')){vus+=200;suspects();return}const n=+b.closest('.anq').dataset.n;
  if(b.matches('.ig'))sus(n,(M,x)=>M.i.push({t:x.w,d:''}),'Mot ignoré');else sus(n,(M,x)=>masque(M,x,anNew(M,x.l)),'Terme masqué')});
 Z.addEventListener('change',e=>{const v=e.target.value,n=+e.target.closest('.anq').dataset.n;if(!v)return;/* un mot aussi écrit en minuscules, ajouté à une entité : l'option de l'entité décide */
  sus(n,(M,x)=>v[0]=='m'?masque(M,x,v.slice(1)):M.e[+v.slice(1)]?.f.push(x.w),'Terme masqué')});
 q('.ign').addEventListener('click',e=>{const b=e.target.closest('.igb');if(b)act(M=>M.i.splice(+b.dataset.i,1),'Mot de nouveau signalé')});
 /* compte et cherche, sans figer la page */
 async function scan(){clearTimeout(tT);const t=++run,T=o.T();if(!T){R=null;soon(()=>{sync();suspects()});return}const M=A(),g=anScanG(T,anFlat(M),M.i.map(x=>x.t));let t0=performance.now(),r;
  while(!(r=g.next()).done)if(performance.now()-t0>30){await new Promise(z=>setTimeout(z));if(t!==run)return;t0=performance.now()}
  if(t!==run)return;R=r.value;soon(()=>{if(t!==run)return;if(same())sync();else draw();suspects()})}
 const U={draw(){if(o.h()){draw();suspects()}},scan,flush(){if(B.childElementCount&&o.h())flush()},reset(){R=null;vus=60},N:()=>R?.N,wipe(){run++;clearTimeout(tT);late=[];nw=false;R=null;K=[];vus=60;B.innerHTML=Z.innerHTML='';delete Z.dataset.h;q('.ign div').innerHTML='';q('.ign').open=false;q('.ign').classList.add('hide')},act};
 ANUI.add(U);return U}

/* ---------- onglet Termes de la fiche ----------
   TE = {pid, T: textes de toutes ses séances | null, bad: séances illisibles} ; les textes ne restent en mémoire que l'onglet ouvert. */
let TE=null,TEU=null;
const teOn=p=>!!p.anon||pEntries(p.id).some(e=>SUIVI(e.type))||!!ptEn(p.id).length;
function teUI(){if(TEU)return;const r=$('pfTe');r.innerHTML=`<div class="hint teh"></div><div class="tet"></div><div class="tef"><button type="button" class="btn2 tec">Coller une liste</button><button type="button" class="btn2 tei">Importer des termes</button><button type="button" class="btn2 tee">Exporter la table</button><input type="file" accept=".json,application/json" class="hide"></div>
 <div class="tel hide"><label class="pflab">Une personne ou un lieu par ligne<textarea class="fin" rows="6" spellcheck="false" placeholder="Bertrand, Bébert = [Manager]"></textarea></label><div class="hint">Les formes séparées par des virgules, puis « = » et le masque. Sans « = », un masque est proposé.</div><div class="teb"><button type="button" class="btn2 ten">Annuler</button><button type="button" class="save tea">Ajouter</button></div></div>`;
 const q=s=>r.querySelector(s),h=()=>TE&&pById(TE.pid),pop=v=>{q('.tel').classList.toggle('hide',!v);if(v)q('.tel textarea').focus();else q('.tel textarea').value=''};
 TEU=anUI(q('.tet'),{full:1,h,T:()=>TE?.T||null});
 const add=P=>{let r0=null;TEU.act(M=>{r0=anAdd(M,P,h())},'Termes ajoutés');if(r0&&!r0.n)toast('Tous ces termes sont déjà là')};
 q('.tec').onclick=()=>pop(q('.tel').classList.contains('hide'));q('.ten').onclick=()=>{pop(false);q('.tec').focus()};
 q('.tea').onclick=()=>{const P=anParse(q('.tel textarea').value);if(!P||!P.e.length&&!P.i.length){toast('Aucun terme reconnu dans cette liste');return}pop(false);add(P)};
 q('.tei').onclick=()=>q('input[type=file]').click();
 q('input[type=file]').onchange=async e=>{const f=e.target.files[0],pid=TE?.pid;e.target.value='';if(!f)return;let P=null;try{P=anParse(await f.text())}catch(x){}if(!TE||TE.pid!==pid)return;if(!P||!P.e.length&&!P.i.length){toast('Fichier JSON non reconnu');return}
  const p=h(),ok=!P.qui||anNoms(p).some(n=>anKey(n)===anKey(P.qui))||anKey(p.nom)===anKey(P.qui);if(ok){add(P);return}
  askBox({t:"Ce fichier est celui d'une autre personne ?",h:`<span>Il porte le prénom</span> <b data-noi18n>${esc(P.qui)}</b><span>, et tu es dans la fiche de</span> <b data-noi18n>${esc(p.nom)}</b>.`,ok:'Ajouter quand même',no:'Revenir'},()=>{if(TE&&TE.pid===pid)add(P)})};
 q('.tee').onclick=()=>{anFlush();const p=h(),t=JSON.stringify(anJson(p,TEU.N()),null,2)+'\n';
  askBox({t:'Exporter la table des termes ?',h:'<b>Ce fichier donne la clé : il dit quel vrai nom se cache derrière chaque masque.</b><br><span>Il est écrit en clair, même si ton carnet est chiffré. Range-le dans un endroit protégé, ne l\'envoie jamais avec un texte anonymisé, et efface-le dès que tu n\'en as plus besoin.</span>',ok:'Exporter en clair',no:'Annuler'},async()=>{
   const n=`${TR('termes')}-${today()}.json`;if(!window.showSaveFilePicker){download(n,t,'application/json');return}let f;try{f=await showSaveFilePicker({suggestedName:n,types:[{description:'JSON',accept:{'application/json':['.json']}}]})}catch(e){if(e.name!='AbortError')download(n,t,'application/json');return}
   try{const w=await f.createWritable();await w.write(t);await w.close();toast('Table exportée en clair')}catch(e){toast(TXMSG.ecriture[0])}})}}
async function teOpen(){teUI();const pid=PFID,r=$('pfTe'),q=s=>r.querySelector(s),st=txState(),p=pById(pid);if(!TE||TE.pid!==pid){teClose();TE={pid,T:null,bad:0}}const V=TE,k=V.k=(V.k||0)+1,L=ptEn(pid);
 q('.tec').classList.toggle('hide',READONLY);q('.tei').classList.toggle('hide',READONLY);
 const say=x=>{const n=V.T?L.length-V.bad:0;q('.teh').innerHTML=`<span>Les noms à masquer dans tous ses résumés et transcripts. Le panneau « Anonymiser » de ses séances utilise les mêmes termes.</span> ${x||(V.T?`<span>${n>1?`Recherche faite dans ses ${n} séances.`:n?'Recherche faite dans sa séance.':'Aucun texte pour l\'instant : les noms oubliés seront cherchés ici.'}</span>`:'')}${V.bad?` <b>${V.bad>1?`${V.bad} séances n'ont pas pu être lues : leurs noms manquent ici.`:'Une séance n\'a pas pu être lue : ses noms manquent ici.'}</b>`:''}`};
 const bad=L.length&&st!='ok'&&st!='demo';say(bad?`<b>${TXMSG[st][0]}.</b>`:!V.T&&L.length?'<span>Lecture des fichiers…</span>':'');TEU.draw();if(bad){V.T=null;TEU.scan();return}
 const T=[];let ko=0;for(const e of L){try{const c=(await txLoad(e.tx)).c,t=(e.com||'').split('\n')[0];if(c.r.trim())T.push({t:c.r});if(c.t.trim())T.push(anDoc(c.t));T.push({t:[t,...c.p.map(x=>x[1])].join('\n')})}catch(x){ko++}if(TE!==V||V.k!==k)return}
 V.T=T;V.bad=ko;say();TEU.scan()}
function teClose(){if(!TEU){TE=null;return}TEU.flush();TE=null;TEU.wipe();const t=$('pfTe').querySelector('.tel');t.classList.add('hide');t.querySelector('textarea').value=''}
