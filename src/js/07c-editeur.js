/* =========================================================
   ÉDITEUR EN DIRECT (4.4.0) : on écrit là où l'on voit la mise en forme.
   Une ligne de texte = un bloc .l ; data-k = p | h1 | h2 | h3 | li | hr, data-t = repliable, data-f = replié, data-i = retrait.
   Le texte stocké garde les conventions de la 4.2.0 (voir notesHTML) : # ## ###, ▸ ▾, -, ---, **gras**, retrait de 2 espaces.
   Rien n'est converti : une ligne non modifiée rend son texte d'origine au caractère près (EDRAW), et un texte non modifié est rendu tel quel.
   edSetup(el, {ph, onChange}) ; el.edLoad(texte) ; el.edValue() ; el.edAppend(lignes) ; el.edRO(vrai).
   ========================================================= */
const EDRAW=new WeakMap();
const edKids=ed=>[...ed.children].filter(x=>x.classList.contains('l'));
const edLvl=l=>Math.ceil(nInd(l)/2);
/* texte ⇄ morceaux [{t,b}] */
function edRuns(t){const R=[],re=/\*\*(.+?)\*\*/g;let p=0,m;while(m=re.exec(t)){if(m.index>p)R.push({t:t.slice(p,m.index),b:false});R.push({t:m[1],b:true});p=m.index+m[0].length}if(p<t.length)R.push({t:t.slice(p),b:false});return R}
function edRunsOf(d){const R=[],w=document.createTreeWalker(d,NodeFilter.SHOW_TEXT);let n;while(n=w.nextNode()){if(!n.data)continue;const x=n.parentNode.closest('b,strong'),b=!!x&&d.contains(x),z=R[R.length-1];if(z&&z.b===b)z.t+=n.data;else R.push({t:n.data,b})}return R}
const edLen=R=>R.reduce((s,r)=>s+r.t.length,0);
function edCut(R,a,z){const O=[];let p=0;R.forEach(r=>{const s=Math.max(a-p,0),e=Math.min(z-p,r.t.length);if(e>s)O.push({t:r.t.slice(s,e),b:r.b});p+=r.t.length});return O}
function edJoin(...L){const O=[];L.flat().forEach(r=>{const z=O[O.length-1];if(!r.t)return;if(z&&z.b===r.b)z.t+=r.t;else O.push({...r})});return O}
function edPut(d,R){R=edJoin(R);d.replaceChildren(...(R.length?R.map(r=>{const n=document.createTextNode(r.t);if(!r.b)return n;const b=document.createElement('b');b.append(n);return b}):[document.createElement('br')]))}
const edTxt=d=>d.dataset.k=='hr'?'':d.textContent;
function edSet(d,o){for(const k in o)d.dataset[k]=o[k];d.style.setProperty('--i',d.dataset.i)}
function edL(o,R){const d=document.createElement('div');d.className='l';edSet(d,{k:'p',t:0,f:0,i:0,...o});if(d.dataset.k=='hr')d.contentEditable='false';else edPut(d,R||[]);return d}
/* une ligne → texte (forme normale) */
function edCanon(d){const x=d.dataset;if(x.k=='hr')return '  '.repeat(+x.i)+'---';
 const s=edRunsOf(d).map(r=>r.b&&r.t.trim()?'**'+r.t+'**':r.t).join('').replace(/\s+$/,'');if(!s&&x.t!='1'&&x.k=='p')return '';
 return '  '.repeat(+x.i)+(x.t=='1'?(x.f=='1'?'▸ ':'▾ '):'')+(/^h/.test(x.k)?'#'.repeat(+x.k[1])+' ':x.k=='li'?'- ':'')+s}
const edLine=d=>{const c=edCanon(d),r=EDRAW.get(d);return r&&r.c===c&&r.i===d.dataset.i?r.s:c};
const edText=ed=>edKids(ed).map(edLine).join('\n');
/* texte → lignes */
function edParse(txt){const L=String(txt||'').replace(/\r/g,'').split('\n');return L.map((l,n)=>{const t0=l.trim(),o={i:Math.min(12,edLvl(l))};let t=l.replace(/^[ \t]+/,''),d,m;
  if(!t0){const s=L.slice(n+1).find(x=>x.trim());o.i=s?Math.min(12,edLvl(s)):0;d=edL(o)}
  else if(/^-{3,}$/.test(t0))d=edL({...o,k:'hr'});
  else{if(m=t.match(/^([▸▾])\s*(.*)$/)){o.t=1;o.f=m[1]=='▸'?1:0;t=m[2]}
   if(m=t.match(/^(#{1,3})\s+(.*)$/)){o.k='h'+m[1].length;t=m[2]}else if(!o.t&&(m=t.match(/^[-•]\s+(.*)$/))){o.k='li';t=m[1]}
   d=edL(o,edRuns(t))}
  EDRAW.set(d,{c:edCanon(d),i:d.dataset.i,s:l});return d})}
/* lignes masquées par un repliable replié (mêmes règles que notesHTML) ; repère du champ vide */
function edFold(ed){let cut=null;const K=edKids(ed);for(const d of K){const x=d.dataset,i=+x.i;
  if(cut){const end=cut.n?((x.k=='hr'||(/^h/.test(x.k)&&+x.k[1]<=cut.n))&&i<=cut.i):i<=cut.i;if(end)cut=null}
  d.classList.toggle('cache',!!cut);if(!cut&&x.t=='1'&&x.f=='1')cut={i,n:/^h/.test(x.k)?+x.k[1]:0}}
 const F=K[0];ed.classList.toggle('vide',K.length==1&&F.dataset.k=='p'&&F.dataset.t!='1'&&!F.textContent.trim());if(F&&F.dataset.ph!==(ed.dataset.ph||''))F.dataset.ph=ed.dataset.ph||''}
const edEmpty=d=>d.dataset.k=='p'&&d.dataset.t!='1'&&!d.textContent.trim();
/* sélection : {a,ao,z,zo} en lignes et caractères */
function edPos(ed,n,o){if(n===ed){const K=ed.children;if(!K.length)return null;if(o>=K.length){const d=K[K.length-1];return{d,o:edTxt(d).length}}return{d:K[o],o:0}}
 let d=n;while(d&&d.parentNode!==ed)d=d.parentNode;if(!d||d.nodeType!=1)return null;if(d.dataset.k=='hr')return{d,o:0};
 const r=document.createRange();r.selectNodeContents(d);try{r.setEnd(n,o)}catch(e){return{d,o:0}}return{d,o:r.toString().length}}
function edSel(ed){const s=getSelection();if(!s.rangeCount)return null;const r=s.getRangeAt(0);if(!ed.contains(r.startContainer)||!ed.contains(r.endContainer))return null;
 const a=edPos(ed,r.startContainer,r.startOffset),z=edPos(ed,r.endContainer,r.endOffset);return a&&z?{a:a.d,ao:a.o,z:z.d,zo:z.o,flat:a.d===z.d&&a.o===z.o}:null}
function edAt(d,o){const w=document.createTreeWalker(d,NodeFilter.SHOW_TEXT);let n,c=o,l=null;while(n=w.nextNode()){if(c<=n.length)return[n,c];c-=n.length;l=n}return l?[l,l.length]:[d,0]}
function edCaret(d,o,d2,o2){if(!d)return;const r=document.createRange(),[n,p]=edAt(d,o||0);r.setStart(n,p);if(d2){const[m,q]=edAt(d2,o2);r.setEnd(m,q)}else r.collapse(true);const s=getSelection();s.removeAllRanges();s.addRange(r)}
const edPrev=d=>{let p=d.previousElementSibling;while(p&&p.classList.contains('cache'))p=p.previousElementSibling;return p};
const edRange=(a,z)=>{const L=[a];let d=a;while(d!==z&&(d=d.nextElementSibling))L.push(d);return L};
/* efface la sélection sans rien laisser au navigateur ; keep : garde une ligne vide pour écrire à la place */
function edDel(ed,keep){const s=edSel(ed);if(!s||s.flat)return;let{a,ao,z,zo}=s;
 const hid=x=>x.classList.contains('cache');
 /* des lignes entières : elles partent ; ce qui est caché sous un titre replié pris seul est gardé, et devient visible */
 if(a!==z&&zo==0&&ao==0){const L=edRange(a,z).slice(0,-1),V=L.filter(x=>!hid(x));
  if(!keep){if(V.length==1&&a.dataset.f=='1')a.remove();else L.forEach(x=>x.remove());edCaret(z,0);return}
  z=V[V.length-1]||a;zo=edTxt(z).length}
 /* tout est sélectionné : ce qui est caché à la fin part aussi */
 if(ao==0&&a===ed.firstElementChild&&zo==edTxt(z).length&&a!==z){let n=z.nextElementSibling;while(n&&hid(n))n=n.nextElementSibling;if(!n&&z!==ed.lastElementChild){z=ed.lastElementChild;zo=edTxt(z).length}
  if(!z.nextElementSibling&&!keep){const n2=edL({});ed.replaceChildren(n2);edCaret(n2,0);return}}
 if(a===z){if(a.dataset.k=='hr')return;const R=edRunsOf(a);edPut(a,[...edCut(R,0,ao),...edCut(R,zo,1e9)]);edCaret(a,ao);return}
 const head=a.dataset.k=='hr'?[]:edCut(edRunsOf(a),0,ao),tail=z.dataset.k=='hr'?[]:edCut(edRunsOf(z),zo,1e9),L=edRange(a,z);
 if(a.dataset.k=='hr'||(!edLen(head)&&edLen(tail)&&!keep)){const n=edL(z.dataset.k=='hr'?{i:a.dataset.i}:{k:z.dataset.k,t:z.dataset.t,f:z.dataset.f,i:z.dataset.i},tail);a.before(n);L.forEach(x=>x.remove());edCaret(n,0);return}
 edPut(a,[...head,...tail]);L.slice(1).forEach(x=>x.remove());edCaret(a,ao)}
/* insère un texte sans retour à la ligne au point d'insertion */
function edIns(ed,t){const s=edSel(ed);if(!s)return;let{a,ao}=s;if(a.dataset.k=='hr'){const n=edL({i:a.dataset.i});a.after(n);a=n;ao=0}
 const R=edRunsOf(a),L=edCut(R,0,ao),b=L.length?L[L.length-1].b:false;edPut(a,[...L,{t,b},...edCut(R,ao,1e9)]);edCaret(a,ao+t.length)}
/* collage : première ligne à la suite, dernière ligne devant la fin de la ligne coupée ; le retrait s'ajoute à celui de la ligne */
function edPaste(ed,t){t=String(t||'').replace(/\r\n?/g,'\n');edDel(ed,true);if(!t.includes('\n')){edIns(ed,t);return}
 const s=edSel(ed);if(!s)return;const d=s.a,R=d.dataset.k=='hr'?[]:edRunsOf(d),head=edCut(R,0,s.ao),tail=edCut(R,s.ao,1e9);
 const N=edParse(t),mi=Math.min(...N.filter(x=>!edEmpty(x)).map(x=>+x.dataset.i),99);
 N.forEach(x=>edSet(x,{i:Math.min(12,Math.max(0,+x.dataset.i-(mi==99?0:mi))+ +d.dataset.i)}));
 let first=N[0];d.after(...N);
 if(d.dataset.k!='hr'){if(!edLen(head)&&edEmpty(edL({k:d.dataset.k,t:d.dataset.t})))d.remove();
  else if(first.dataset.k=='p'&&first.dataset.t!='1'){edPut(d,[...head,...edRunsOf(first)]);first.remove();if(N.length==1)N[0]=d}else edPut(d,head)}
 let z=N[N.length-1];if(z.dataset.k=='hr'){const n=edL({i:z.dataset.i});z.after(n);z=n}
 const o=edTxt(z).length;if(edLen(tail))edPut(z,[...edRunsOf(z),...tail]);edCaret(z,o)}
/* copie : même texte que celui du carnet, et une version mise en forme pour les autres logiciels */
function edCopy(ed,ev){const s=edSel(ed);if(!s||s.flat)return false;let t;
 if(s.a===s.z)t=edCut(edRunsOf(s.a),s.ao,s.zo).map(r=>r.t).join('');
 else t=edRange(s.a,s.z).map(d=>{if(d!==s.a&&d!==s.z)return edLine(d);if(d.dataset.k=='hr')return d===s.z&&s.zo==0?'':'---';
   const R=edRunsOf(d),x=d===s.a?edCut(R,s.ao,1e9):edCut(R,0,s.zo);if(d===s.a&&s.ao>0)return x.map(r=>r.b?'**'+r.t+'**':r.t).join('');if(d===s.z&&!s.zo)return '';
   return edCanon(edL({k:d.dataset.k,t:d.dataset.t,f:d.dataset.f,i:d.dataset.i},x))}).join('\n');
 ev.clipboardData.setData('text/plain',t);ev.clipboardData.setData('text/html',notesHTML(t));ev.preventDefault();return true}
/* Entrée */
function edEnter(ed){edDel(ed,true);const s=edSel(ed);if(!s)return;const e=s.a,y=e.dataset,o=s.ao;
 if(y.k=='hr'){const n=edL({i:y.i});e.after(n);edCaret(n,0);return}
 const T=e.textContent;
 if(!T.trim()&&(y.k!='p'||y.t=='1')){edSet(e,{k:'p',t:0,f:0});edPut(e,[]);edCaret(e,0);return}
 if(!T.trim()&&+y.i>0){edSet(e,{i:+y.i-1});edCaret(e,0);return}
 if(o==0&&T.trim()){e.before(edL({i:y.i}));edCaret(e,0);return}
 const R=edRunsOf(e),n=edL({i:+y.i+(y.t=='1'&&y.f!='1'&&y.k=='p'?1:0),k:y.k=='li'?'li':'p'},edCut(R,o,1e9));edPut(e,edCut(R,0,o));
 /* titre repliable replié : il s'ouvre, la nouvelle ligne est la première de son contenu */
 if(y.t=='1'&&y.f=='1'&&y.k!='p')edSet(e,{f:0});
 let a=e;if(y.t=='1'&&y.f=='1')while(a.nextElementSibling&&a.nextElementSibling.classList.contains('cache'))a=a.nextElementSibling;
 a.after(n);edCaret(n,0)}
/* Retour arrière en début de ligne : d'abord la mise en forme, puis le retrait, puis la fusion avec la ligne du dessus */
function edBack(ed,d){const x=d.dataset;if(x.k=='hr'){const p=edPrev(d)||d.nextElementSibling;d.remove();if(p)edCaret(p,edTxt(p).length);return}
 if(x.t=='1')edSet(d,{t:0,f:0});else if(x.k!='p')edSet(d,{k:'p'});else if(+x.i>0)edSet(d,{i:+x.i-1});
 else{const p=edPrev(d);if(!p)return;if(p.dataset.k=='hr'){p.remove();edCaret(d,0);return}const n=edTxt(p).length;if(edTxt(d).length)edPut(p,[...edRunsOf(p),...edRunsOf(d)]);d.remove();edCaret(p,n);return}
 edCaret(d,0)}
/* Suppr en fin de ligne : la ligne du dessous remonte ; un repliable replié s'ouvre d'abord */
function edFwd(ed,d){const n=d.nextElementSibling;if(!n)return;if(n.classList.contains('cache')){edSet(d,{f:0});return}
 const o=edTxt(d).length;if(n.dataset.k!='hr'&&edTxt(n).length)edPut(d,[...edRunsOf(d),...edRunsOf(n)]);n.remove();edCaret(d,o)}
function edBold(ed){let s=edSel(ed),co=null;if(!s)return;if(s.flat){const t=edTxt(s.a);let a=s.ao,z=s.ao;while(a>0&&/[\p{L}\p{N}'’-]/u.test(t[a-1]))a--;while(z<t.length&&/[\p{L}\p{N}'’-]/u.test(t[z]))z++;
  /* au bord d'un mot ou sur du vide : le gras vaut pour ce qui sera tapé ensuite */
  const o=ed.edOut&&ed.edOut.d===s.a&&ed.edOut.o===s.ao?ed.edOut:null;
  if(o||a==z||z==s.ao||a==s.ao){const c=edCut(edRunsOf(s.a),Math.max(0,s.ao-1),s.ao)[0],on=o?o.b:!!(s.ao&&c&&c.b);ed.edOut={d:s.a,o:s.ao,b:!on};return}
  co=s.ao;s={a:s.a,ao:a,z:s.a,zo:z}}
 const L=edRange(s.a,s.z).filter(d=>d.dataset.k!='hr').map(d=>{const R=edRunsOf(d);return{d,R,a:d===s.a?s.ao:0,z:d===s.z?s.zo:edLen(R)}}),all=L.every(x=>edCut(x.R,x.a,x.z).every(r=>r.b||!r.t.trim()));
 L.forEach(x=>edPut(x.d,[...edCut(x.R,0,x.a),...edCut(x.R,x.a,x.z).map(r=>({t:r.t,b:!all})),...edCut(x.R,x.z,1e9)]));if(co!=null)edCaret(s.a,co);else edCaret(s.a,s.ao,s.z,s.zo)}
/* remet d'aplomb ce que le navigateur a pu changer (saisie composée, correcteur, clavier tactile) */
function edClean(ed){const s=edSel(ed);let bad=false;[...ed.childNodes].forEach(n=>{
  if(n.nodeType==3){if(!n.data)return n.remove();const d=edL({},[{t:n.data,b:false}]);n.replaceWith(d);bad=d}
  else if(n.nodeType!=1)n.remove();
  else if(!n.classList.contains('l')||!n.dataset.k){const d=edL({},edRunsOf(n));n.replaceWith(d);bad=d}
  else if(n.dataset.k!='hr'&&n.querySelector('div,span,font,i,u,p')){const o=s&&s.a===n?s.ao:null;edPut(n,edRunsOf(n));if(o!=null)edCaret(n,o)}});
 if(!ed.children.length){const d=edL({});ed.append(d);bad=d}if(bad&&ed===document.activeElement)edCaret(bad,edTxt(bad).length)}
/* conventions tapées en début de ligne ; **gras** à la fermeture */
function edAuto(ed,push){const s=edSel(ed);if(!s||!s.flat||s.a.dataset.k=='hr')return;const d=s.a,x=d.dataset,o=s.ao,b=edTxt(d).slice(0,o);let m;
 const eat=(n,set)=>{push();const R=edRunsOf(d);edPut(d,edCut(R,n,1e9));edSet(d,set);edCaret(d,Math.max(0,o-n))};
 if((m=b.match(/^(#{1,3})[ \u00a0]$/))&&x.k=='p')return eat(m[0].length,{k:'h'+m[1].length});
 if(/^[>▸][ \u00a0]$/.test(b)&&x.t!='1')return eat(2,{t:1,f:0,k:x.k=='li'?'p':x.k});
 if(/^[-•][ \u00a0]$/.test(b)&&x.t!='1'&&x.k=='p')return eat(2,{k:'li'});
 if(edTxt(d)==='---'&&o==3&&x.k=='p'&&x.t!='1'){push();d.before(edL({k:'hr',i:x.i}));edPut(d,[]);edCaret(d,0);ed.edSep=d;return}
 if(m=b.match(/\*\*([^*\s](?:[^*]*[^*\s])?)\*\*$/)){push();const R=edRunsOf(d),a=o-m[0].length;edPut(d,[...edCut(R,0,a),{t:m[1],b:true},...edCut(R,o,1e9)]);
  /* la suite se tape en texte normal (voir beforeinput) */
  edCaret(d,a+m[1].length);ed.edOut={d,o:a+m[1].length,b:false}}}
function edTool(ed,a){let s=edSel(ed);if(!s){ed.focus();const z=ed.lastElementChild;edCaret(z,edTxt(z).length);s=edSel(ed);if(!s)return}ed.edPush(1);
 const L=edRange(s.a,s.z).filter(d=>!(d===s.z&&d!==s.a&&s.zo==0)),x=s.a.dataset,E=L.filter(d=>d.dataset.k!='hr');
 if(/^(h[123]|p)$/.test(a))E.forEach(d=>edSet(d,a=='p'?{k:'p',t:0,f:0}:{k:a}));
 else if(a=='t')edSet(s.a,x.k=='hr'?{}:{t:x.t=='1'?0:1,f:0,k:x.k=='li'?'p':x.k});
 else if(a=='l'){const on=E.every(d=>d.dataset.k=='li');E.forEach(d=>edSet(d,{k:on?'p':'li',t:0,f:0}))}
 else if(a=='b')edBold(ed);
 else if(a=='s'){const h=edL({k:'hr'}),n=edL({});let z=s.z;while(z.nextElementSibling&&z.nextElementSibling.classList.contains('cache'))z=z.nextElementSibling;z.after(h,n);edCaret(n,0)}
 else if(a=='f')edFoldAll(ed);
 ed.edChg()}
function edFoldAll(ed){const T=edKids(ed).filter(l=>l.dataset.t=='1'),o=T.some(l=>l.dataset.f!='1');T.forEach(l=>edSet(l,{f:o?1:0}))}
function edSetup(ed,o={}){ed.contentEditable='true';ed.spellcheck=true;ed.classList.add('ed');ed.setAttribute('role','textbox');ed.setAttribute('aria-multiline','true');
 let U=[],R=[],last=0,src='',src0='',comp=false,ro=false;
 const snap=()=>{const s=edSel(ed);return{t:edText(ed),n:s?[...ed.children].indexOf(s.a):0,o:s?s.ao:0}};
 const push=f=>{const n=Date.now();if(!f&&n-last<700)return;last=n;const s=snap();if(!U.length||U[U.length-1].t!==s.t)U.push(s);if(U.length>300)U.shift();R=[]};
 const step=(A,B)=>{const c=snap();let s=A.pop();while(s&&s.t===c.t)s=A.pop();if(!s)return;B.push(c);ed.replaceChildren(...edParse(s.t));edCaret(ed.children[Math.min(s.n,ed.children.length-1)],s.o);last=0;chg()};
 const chg=()=>{edFold(ed);if(!ro&&o.onChange)o.onChange()};
 ed.edPush=push;ed.edChg=chg;
 ed.edLoad=(t,undo)=>{if(o.ph)ed.dataset.ph=TR(o.ph);if(undo)push(1);else{U=[];R=[];last=0}ed.replaceChildren(...edParse(t));if(!undo){src=String(t||'');src0=edText(ed)}edFold(ed)};
 ed.edValue=()=>{const t=edText(ed);return t===src0?src:t};
 ed.edAppend=t=>{push(1);const N=edParse(t),z=ed.lastElementChild;if(z&&edEmpty(z))z.remove();ed.append(...N);chg();ed.scrollTop=1e6};
 ed.edRO=v=>{ro=!!v;ed.contentEditable=v?'false':'true';ed.classList.toggle('ro',!!v);if(v)ed.tabIndex=0;else ed.removeAttribute('tabindex');ed.setAttribute('aria-readonly',!!v)};
 ed.edLoad('');
 ed.addEventListener('beforeinput',ev=>{if(ro)return ev.preventDefault();const t=ev.inputType||'';if(comp||ev.isComposing||t=='insertCompositionText'){return}
  if(t=='historyUndo'){ev.preventDefault();step(U,R);return}if(t=='historyRedo'){ev.preventDefault();step(R,U);return}
  if(/^format/.test(t)){ev.preventDefault();if(t=='formatBold'){push(1);edBold(ed);chg()}return}
  if(t=='insertFromDrop'||t=='deleteByDrag'||t=='insertFromPaste'){ev.preventDefault();return}
  const s=edSel(ed);if(!s)return;
  const sp=ed.edSep;ed.edSep=null;
  if(t=='insertParagraph'||t=='insertLineBreak'){ev.preventDefault();if(sp&&sp===s.a&&!sp.textContent.trim())return;/* « --- » a déjà ouvert la ligne suivante */push(1);edEnter(ed);chg();edShow();return}
  if(/^delete/.test(t)){
   if(!s.flat){ev.preventDefault();push(1);edDel(ed);chg();return}
   if(/Backward$/.test(t)&&s.ao==0||s.a.dataset.k=='hr'){ev.preventDefault();push(1);edBack(ed,s.a);chg();return}
   if(/Forward$/.test(t)&&s.ao==edTxt(s.a).length){ev.preventDefault();push(1);edFwd(ed,s.a);chg();return}
   push();return}
  if(t=='insertText'&&ev.data!=null&&(s.a!==s.z||s.a.dataset.k=='hr')){ev.preventDefault();push(1);edDel(ed,true);edIns(ed,ev.data);edAuto(ed,()=>push(1));chg();return}
  if(t=='insertText'&&ed.edOut&&ev.data!=null&&s.flat&&ed.edOut.d===s.a&&ed.edOut.o===s.ao){ev.preventDefault();push(false);const R=edRunsOf(s.a),b=ed.edOut.b;
   edPut(s.a,[...edCut(R,0,s.ao),{t:ev.data,b},...edCut(R,s.ao,1e9)]);edCaret(s.a,s.ao+ev.data.length);ed.edOut={d:s.a,o:s.ao+ev.data.length,b};edAuto(ed,()=>push(1));chg();return}
  ed.edOut=null;push(!s.flat)});
 ed.addEventListener('input',ev=>{if(comp||ev.isComposing)return;edClean(ed);if(ev.inputType=='insertText')edAuto(ed,()=>push(1));chg()});
 ed.addEventListener('compositionstart',()=>{push(1);const s=edSel(ed);if(s&&s.a!==s.z)edDel(ed,true);comp=true});
 ed.addEventListener('compositionend',()=>{comp=false;setTimeout(()=>{edClean(ed);edAuto(ed,()=>push(1));chg()},0)});
 const edShow=()=>{const s=edSel(ed);if(s)s.a.scrollIntoView({block:'nearest'})};
 ed.addEventListener('keydown',ev=>{const c=ev.ctrlKey||ev.metaKey,k=ev.key.toLowerCase();if(ev.isComposing)return;
  if(ev.key=='Escape'&&document.activeElement===ed&&!ro){ev.preventDefault();ev.stopPropagation();ed.blur();const b=ed.closest('.bloc');if(b){b.tabIndex=-1;b.focus({preventScroll:true})}return}
  if(ro)return;
  if(c&&!ev.altKey&&k=='z'){ev.preventDefault();ev.shiftKey?step(R,U):step(U,R);return}if(c&&!ev.altKey&&k=='y'){ev.preventDefault();step(R,U);return}
  if(c&&!ev.altKey&&k=='b'){ev.preventDefault();push(1);edBold(ed);chg();return}
  const s=edSel(ed);if(!s)return;
  if(c&&ev.key=='Enter'){ev.preventDefault();if(s.a.dataset.t=='1'){push(1);edSet(s.a,{f:s.a.dataset.f=='1'?0:1});chg()}return}
  if(ev.key=='Tab'&&!c&&!ev.altKey){ev.preventDefault();push(1);const L=edRange(s.a,s.z).filter(d=>!(d===s.z&&d!==s.a&&s.zo==0)),z=L[L.length-1];
   /* le contenu d'un repliable replié suit son titre */
   if(z.dataset.t=='1'&&z.dataset.f=='1'&&z.dataset.k=='p'){let n=z.nextElementSibling;while(n&&n.classList.contains('cache')){L.push(n);n=n.nextElementSibling}}
   if(ev.shiftKey||Math.max(...L.map(l=>+l.dataset.i))<12)L.forEach(l=>edSet(l,{i:Math.max(0,+l.dataset.i+(ev.shiftKey?-1:1))}));chg()}});
 ed.addEventListener('mousedown',ev=>{const d=ev.target.closest('.l');
  if(!d){const z=ed.lastElementChild;if(!ro&&z&&z.dataset.k=='hr'&&ev.clientY>z.getBoundingClientRect().bottom){ev.preventDefault();const n=edL({});ed.append(n);edFold(ed);ed.focus();edCaret(n,0)}return}
  if(d.dataset.t=='1'&&ev.clientX<d.getBoundingClientRect().left+(+d.dataset.i)*22+20){ev.preventDefault();if(!ro)push(1);edSet(d,{f:d.dataset.f=='1'?0:1});chg();return}
  if(d.dataset.k=='hr'&&!ro){ev.preventDefault();let n=d.nextElementSibling;if(!d.previousElementSibling){n=edL({});d.before(n)}else if(!n||n.dataset.k=='hr'){n=edL({});d.after(n)}edFold(ed);ed.focus();edCaret(n,0)}});
 ed.addEventListener('copy',ev=>{edCopy(ed,ev)});
 ed.addEventListener('cut',ev=>{if(ro)return;if(edCopy(ed,ev)){push(1);edDel(ed);chg()}});
 ed.addEventListener('paste',ev=>{ev.preventDefault();if(ro)return;push(1);edPaste(ed,ev.clipboardData.getData('text/plain'));chg();edShow()});
 ed.addEventListener('dragstart',ev=>ev.preventDefault());ed.addEventListener('drop',ev=>ev.preventDefault());
 return ed}
/* barre d'outils d'un éditeur */
const EDTOOLS=[['h1','H1','Grand titre : # puis espace'],['h2','H2','Titre moyen : ## puis espace'],['h3','H3','Petit titre : ### puis espace'],['p','Normal','Texte normal'],['t','▸ Repliable','Repliable : > puis espace ; son contenu se met en retrait avec Tab ; Ctrl+Entrée le replie'],['l','• Liste','Liste : - puis espace'],['b','<b>G</b>','Gras : Ctrl+B'],['s','―','Séparateur : ---'],['f','⇅','Tout replier ou déplier']];
function edBar(box,ed){box.innerHTML=EDTOOLS.map(([k,l,t])=>`<button type="button" data-o="${k}" title="${t}">${l}</button>`).join('');
 box.querySelectorAll('button').forEach(b=>{b.onmousedown=e=>e.preventDefault();b.onclick=()=>edTool(ed,b.dataset.o)});ed.edBox=box}
document.addEventListener('selectionchange',()=>{const n=getSelection().anchorNode,e=n&&(n.nodeType==1?n:n.parentNode)?.closest?.('.ed');
 document.querySelectorAll(/* i18n-ok */'.outils button.on').forEach(b=>b.classList.remove('on'));if(!e||!e.edBox||!e.isContentEditable)return;const s=edSel(e);if(!s)return;
 ['k','t'].forEach(k=>{const v=k=='k'?{li:'l',hr:'s'}[s.a.dataset.k]||s.a.dataset.k:s.a.dataset.t=='1'?'t':'';const b=v&&e.edBox.querySelector(`[data-o="${v}"]`);if(b)b.classList.add('on')})});
