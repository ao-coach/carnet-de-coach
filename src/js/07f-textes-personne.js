/* =========================================================
   ONGLET TEXTES DE LA FICHE PERSONNE (4.5.0) : tous ses résumés ou tous ses transcripts, à la suite.
   Liste des séances à gauche, recherche dans toutes, copie d'un coup. Lecture seule : « Ouvrir » mène à la saisie.
   PT = {pid, L:[{e, c|err, U}], H: occurrences, …} ; les textes ne restent en mémoire que fiche ouverte. Les séances sont dessinées
   à l'approche de l'écran : cinquante transcripts ne font pas cinquante mille lignes d'un coup.
   ========================================================= */
let PT=null,PTK='r',PTD=false;/* PTK : résumés (r) ou transcripts (t) ; PTD : récentes d'abord */
const PTBL='.nl,li,summary,.nh1,.nh2,.nh3',ptEn=pid=>pEntries(pid).filter(e=>e.tx&&(e.tx.r||e.tx.t));
(()=>{const root=$('pfTx'),q=s=>root.querySelector(s);let qT=null,auto=0,run=0,sig='';
 root.innerHTML=`<div class="docst hide"></div><div class="tb tv"><input class="fin q" type="search" placeholder="Rechercher dans toutes ses séances…" title="Sans tenir compte des accents ni des majuscules" autocomplete="off"><span class="n" aria-live="polite"></span><button type="button" class="btn2 up" aria-label="Occurrence précédente">↑</button><button type="button" class="btn2 dn" aria-label="Occurrence suivante">↓</button>
 <div class="ptseg"><button type="button" data-k="r"><span>Résumés</span><i></i></button><button type="button" data-k="t"><span>Transcripts</span><i></i></button></div><span style="flex:1"></span><button type="button" class="btn2 ano0" aria-pressed="false">Anonymiser</button><button type="button" class="save ptc"></button></div>
 <div class="docn hide"><span>Noms et coordonnées masqués avec les termes de sa fiche. Relis avant de partager.</span> <button type="button" class="lk ptt">Compléter les termes</button></div>
 <select class="fin ptm" aria-label="Aller à une séance" data-noi18n></select>
 <div class="trw"><nav class="ptl" aria-label="Séances"><div class="pth"><label><input type="checkbox" class="pta"> <span>À copier</span></label><button type="button" class="lk pto"></button></div><div class="pti"></div></nav><div class="tr ptv" tabindex="0"></div></div>`;
 const vue=q('.ptv'),per=()=>pById(PT.pid),txt=(s,k=PTK)=>s.c?.[k]||'',has=(s,k=PTK)=>!!txt(s,k).trim(),ti=s=>{const t=(s.e.com||'').split('\n')[0].trim();return PT.ano?anoT(t,PT.ter):t},
  dn=d=>d.split('-').reverse().join('/'),ty=s=>TR(TM[s.e.type]?.l||s.e.type),
  /* texte prêt à lire et à chercher : u = morceaux, dans l'ordre de l'écran ; f = les mêmes, sans accents */
  U=(s,k=PTK)=>{const z=k+(PT.ano?'a':'');if(s.U[z])return s.U[z];const t=PT.ano?anoT(txt(s,k),PT.ter):txt(s,k),o={t};
   if(k=='t'){const T=trParse(t);o.html=trRows(T);o.u=T.map(x=>x.h!=null?x.h:x.x);o.h=o.u.reduce((a,x)=>a+Math.ceil((x.length+1)/95)*26+11,40)}
   else{const d=document.createElement('div');o.html=d.innerHTML=notesHTML(t);o.u=[...d.querySelectorAll(PTBL)].map(x=>x.textContent);o.h=o.u.length*26+40}return s.U[z]=o},
  F=o=>o.f||(o.f=o.u.map(pli)),secs=()=>vue.children;
 const io=new IntersectionObserver(L=>{if(PT)L.forEach(x=>{if(x.isIntersecting)fill(+x.target.dataset.i)})},{root:vue,rootMargin:'700px 0px'});
 /* dessine une séance ; au-dessus de l'écran, le texte affiché ne bouge pas */
 function fill(i){const S=secs()[i],b=S?.querySelector('.ptb');if(!b||S.dataset.ok)return;S.dataset.ok=1;const s=PT.L[i],h=S.offsetHeight,up=S.offsetTop+h<=vue.scrollTop+2;b.style.minHeight='';
  if(s.err){const M=TXMSG[s.err.k]||TXMSG.ecriture;b.innerHTML=`<div class="docn"><b>${M[0]}</b><span>${M[1]}</span></div>`}
  else if(!has(s))b.innerHTML=`<p class="ptz">${PTK=='r'?'Pas de résumé pour cette séance.':'Pas de transcript pour cette séance.'}</p>`;
  else{b.innerHTML=`<div data-noi18n>${U(s).html}</div>`;if(PTK=='t')repHeads(b,s.c.p,n=>PT.ano?anoT(n,PT.ter):n);if(PT.ano)b.querySelectorAll(PTK=='t'?'.u':PTBL).forEach(el=>{const R=[...el.textContent.matchAll(/\[[^\[\]\n]{1,60}\]/g)].map(m=>[m.index,m.index+m[0].length]);if(R.length)wrapR(el,R,()=>{const e=document.createElement('span');e.className='an';return e})});mark(i)}
  if(up){auto=Date.now();vue.scrollTop+=S.offsetHeight-h}}
 function draw(keep){const L=PT.L;io.disconnect();vue.innerHTML=L.map((s,i)=>`<section class="pts" data-i="${i}"><header><span class="ptd"><span data-noi18n>${dn(s.e.date)}</span> · <span>${esc(TM[s.e.type]?.l||s.e.type)}</span></span><b data-noi18n>${esc(ti(s))}</b><button type="button" class="btn2" data-o="${i}">Ouvrir</button></header><div class="ptb"></div></section>`).join('');
  [...secs()].forEach((S,i)=>{const s=L[i];S.querySelector('.ptb').style.minHeight=(has(s)?(s.U[PTK]?.h||Math.ceil(txt(s).length/70)*26+40):70)+'px'});
  vue.querySelectorAll('[data-o]').forEach(b=>b.onclick=()=>{const e=L[+b.dataset.o].e;openPdEdit(e.id);if(SF){SF.tab=PTK=='r'?'p4':'p5';sfRender()}});
  if(L.length)go(Math.min(PT.cur,L.length-1),keep||0);[...secs()].forEach(S=>io.observe(S))}
 /* va à la séance i ; d = décalage dans la séance */
 function go(i,d=0){fill(i);auto=Date.now();vue.scrollTop=secs()[i].offsetTop+d;now(i);list()}
 function now(i){PT.cur=i;PT.id=PT.L[i]?.e.id}
 function list(){const L=PT.L,P=q('.pti'),y=P.scrollTop,rp=PTK=='t'&&L[PT.cur]?.c?.p||[];
  P.innerHTML=L.map((s,i)=>`<div class="ptr${i==PT.cur?' on':''}${has(s)?'':' non'}"><input type="checkbox" data-c="${i}" aria-label="À copier" ${has(s)&&!PT.off.has(s.e.id)?'checked':''} ${has(s)?'':'disabled'}><button type="button" data-g="${i}"${i==PT.cur?' aria-current="true"':''}><b data-noi18n>${esc(ti(s)||ty(s))}</b><span><span data-noi18n>${dn(s.e.date)}</span> · <span>${s.err?'illisible':has(s)?esc(TM[s.e.type]?.l||s.e.type):PTK=='r'?'pas de résumé':'pas de transcript'}</span></span>${PT.N?.[PTK][i]?`<i>${PT.N[PTK][i]}</i>`:''}</button></div>${i==PT.cur&&rp.length?`<div class="ptp">${rp.map(([v,n])=>`<button type="button" data-v="${v}"><span class="rh" data-noi18n>${hms(v)}</span> <span data-noi18n>${esc(PT.ano?anoT(n,PT.ter):n)}</span></button>`).join('')}</div>`:''}`).join('');
  P.scrollTop=y;const on=P.querySelector('.on');if(on&&(on.offsetTop<P.scrollTop||on.offsetTop+on.offsetHeight>P.scrollTop+P.clientHeight))P.scrollTop=on.offsetTop-40;
  P.querySelectorAll('[data-g]').forEach(b=>b.onclick=()=>go(+b.dataset.g));P.querySelectorAll('[data-c]').forEach(b=>b.onchange=()=>{const id=L[+b.dataset.c].e.id;b.checked?PT.off.delete(id):PT.off.add(id);foot()});
  P.querySelectorAll('[data-v]').forEach(b=>b.onclick=()=>{const S=secs()[PT.cur];fill(PT.cur);const H=[...S.querySelectorAll('.rep')].find(x=>x.dataset.r===b.dataset.v);if(H){auto=Date.now();vue.scrollTop=H.offsetTop-S.querySelector('header').offsetHeight-8}});
  const M=q('.ptm');M.innerHTML=L.map((s,i)=>`<option value="${i}"${i==PT.cur?' selected':''}>${dn(s.e.date)} · ${esc(ti(s)||ty(s))}${PT.N?.[PTK][i]?` (${PT.N[PTK][i]})`:''}</option>`).join('');foot()}
 const sel=()=>PT.L.filter(s=>has(s)&&!PT.off.has(s.e.id));
 function foot(){const n=sel().length,m=PT.L.filter(s=>has(s)).length,a=q('.pta'),b=q('.ptc');a.checked=!!n&&n==m;a.indeterminate=n>0&&n<m;a.disabled=!m;b.disabled=!n;b.textContent=!n?'Rien à copier':PTK=='r'?(n>1?`Copier les ${n} résumés`:'Copier le résumé'):n>1?`Copier les ${n} transcripts`:'Copier le transcript';
  q('.pto').textContent=PTD?'Récentes d\'abord':'Anciennes d\'abord';root.querySelectorAll('.ptseg button').forEach(x=>{const k=x.dataset.k,c=PT.N?PT.N[k].reduce((a,v)=>a+v,0):0;x.classList.toggle('on',k==PTK);x.setAttribute('aria-pressed',k==PTK);x.querySelector('i').textContent=c||''})}
 /* recherche : dans tous les textes, sans attendre qu'ils soient dessinés */
 const val=()=>pli(q('.q').value.trim()).t;
 async function find(stay){const v=val(),t=++run,P=PT;if(v.length<2){P.N=null;P.H=[];P.v='';marks();list();cnt();return}
  const N={r:[],t:[]},H=[];let t0=performance.now();for(const k of['r','t'])for(let i=0;i<P.L.length;i++){const s=P.L[i];let n=0;if(has(s,k))F(U(s,k)).forEach((f,u)=>{const R=pliFind(f,v);n+=R.length;if(k==PTK&&R.length)H.push({i,u,R})});N[k][i]=n;
   if(performance.now()-t0>40){await new Promise(r=>setTimeout(r));if(t!==run||PT!==P)return;t0=performance.now()}}
  P.N=N;P.v=v;P.H=H.flatMap(h=>h.R.map((r,j)=>({i:h.i,u:h.u,j})));P.G=H;let b=0;H.forEach(h=>{h.b=b;b+=h.R.length});marks();if(!stay||P.qi>=P.H.length)P.qi=0;list();if(P.H.length&&!stay)see(0);else cnt()}
 function marks(){[...secs()].forEach((S,i)=>{if(!S.dataset.ok)return;const M=new Set();S.querySelectorAll('mark').forEach(m=>{M.add(m.parentNode);m.replaceWith(...m.childNodes)});M.forEach(p=>p.normalize());mark(i)})}
 function mark(i){const G=PT.H?.length?PT.G.filter(h=>h.i==i):[];if(!G.length)return;const E=secs()[i].querySelectorAll(PTK=='t'?'.u':PTBL);G.forEach(h=>E[h.u]&&wrapR(E[h.u],h.R,j=>{const m=document.createElement('mark');m.dataset.m=h.b+j;return m}))}
 function cnt(){q('.n').textContent=val().length>1?(PT.H?.length?`${PT.qi+1} sur ${PT.H.length}`:'Aucun résultat'):''}
 function see(d){const H=PT.H;if(!H?.length){cnt();return}vue.querySelectorAll('mark.c').forEach(m=>m.classList.remove('c'));PT.qi=((PT.qi+d)%H.length+H.length)%H.length;const i=H[PT.qi].i;fill(i);const M=vue.querySelectorAll(`mark[data-m="${PT.qi}"]`);if(!M.length){cnt();return}M.forEach(m=>m.classList.add('c'));
  for(let x=M[0].closest('details');x&&vue.contains(x);x=x.parentElement.closest('details'))x.open=true;
  const r=M[0].getBoundingClientRect(),z=vue.getBoundingClientRect();auto=Date.now();if(r.top<z.top+54||r.bottom>z.bottom-20)vue.scrollTop+=(r.top-z.top-z.height/3)*(vue.offsetHeight/z.height||1);/* la fenêtre qui s'ouvre est encore à 98 % : sur un long texte, l'écart compterait */if(PT.cur!=i){now(i);list()}cnt()}
 vue.addEventListener('scroll',()=>{if(!PT||Date.now()-auto<250)return;const y=vue.scrollTop+60,S=secs();let a=0;for(let i=0;i<S.length&&S[i].offsetTop<=y;i++)a=i;if(a!=PT.cur){now(a);list()}},{passive:true});
 q('.q').oninput=()=>{clearTimeout(qT);qT=setTimeout(()=>{qT=null;if(PT?.L)find()},160)};q('.q').onkeydown=e=>{if(e.key!='Enter'||!PT?.L)return;e.preventDefault();if(val()!==PT.v){clearTimeout(qT);qT=null;find()}else see(e.shiftKey?-1:1)};q('.up').onclick=()=>see(-1);q('.dn').onclick=()=>see(1);
 q('.ptm').onchange=e=>go(+e.target.value);q('.pta').onchange=e=>{PT.L.forEach(s=>e.target.checked?PT.off.delete(s.e.id):PT.off.add(s.e.id));list()};
 q('.pto').onclick=()=>{PTD=!PTD;PT.L.reverse();PT.cur=PT.L.length-1-PT.cur;PT.N=null;draw();find(true)};
 root.querySelectorAll('.ptseg button').forEach(b=>b.onclick=()=>{if(PTK==b.dataset.k)return;PTK=b.dataset.k;PT.H=[];PT.qi=0;draw();find(true)});
 q('.ano0').onclick=()=>{PT.ano=!PT.ano;PT.ter=anTerms(per());ano();PT.H=[];draw(vue.scrollTop-secs()[PT.cur].offsetTop);find(true)};
 function ano(){const b=q('.ano0');b.textContent=PT.ano?"Revoir l'original":'Anonymiser';b.setAttribute('aria-pressed',!!PT.ano);root.querySelectorAll(':scope>.docn').forEach(x=>x.classList.toggle('hide',!PT.ano))}
 q('.ptt').onclick=()=>pfTab('ter');
 q('.ptc').onclick=()=>{const S=sel(),n=S.length;if(!n)return;sfCopy(S.map(s=>`# ${[dn(s.e.date),ty(s),ti(s)].filter(Boolean).join(' · ')}\n\n${(PT.ano?U(s).t:txt(s)).trim()}`).join('\n\n\n'),PTK=='r'?(n>1?`${n} résumés copiés`:'Résumé copié'):n>1?`${n} transcripts copiés`:'Transcript copié')};
 /* ouvre ou rafraîchit l'onglet ; la place dans le texte est gardée */
 ptOpen=async()=>{const pid=PFID;if(!PT||PT.pid!==pid){ptClose();PT={pid,L:null,H:[],off:new Set(),cur:0,qi:0,ano:false}}const P=PT,st=txState(),b=q('.docst'),bad=st!='ok'&&st!='demo',d=P.L&&secs()[P.cur]?vue.scrollTop-secs()[P.cur].offsetTop:0,tk=P.tk=(P.tk||0)+1;
  const E1=ptEn(pid);if(PTD)E1.reverse();root.classList.toggle('off',bad||!P.L);b.classList.toggle('hide',!bad&&!!P.L);
  if(bad){const M=TXMSG[st],B=st=='navigateur'?'':`<div><button type="button" class="save">${st=='acces'&&!PERMSTUCK?'Reconnecter le dossier':'Choisir le dossier'}</button></div>`;b.innerHTML=`<b>${M[0]}</b><p>${M[1]}</p>${B}`;if(B)b.querySelector('.save').onclick=async()=>{const u=st=='acces'&&!PERMSTUCK;closeFiche();await connectDir(u);if(DB&&pById(pid))openFiche(pid,'txt')};return}
  if(!P.L)b.innerHTML='<div class="hint">Lecture des fichiers…</div>';
  const L=[];for(const e of E1){try{L.push({e,c:(await txLoad(e.tx)).c,U:{}})}catch(x){L.push({e,err:x,U:{}})}if(PT!==P||P.tk!==tk)return}
  /* rien n'a changé : ne rien redessiner */
  const g=JSON.stringify(L.map(s=>[s.e.id,s.e.com,s.e.date,s.e.type,s.err?.k,s.c?.rm,s.c?.tm,s.c?.p,s.c?.r.length,s.c?.t.length]))+JSON.stringify(P.ano?anTerms(per()):0);if(P.L&&g===sig&&vue.children.length)return;sig=g;
  const nw=!P.L,o=P.id!=null?L.findIndex(s=>s.e.id===P.id):-1;P.L=L;if(P.ano)P.ter=anTerms(per());P.cur=o>=0?o:0;if(nw&&!L.some(s=>has(s)))PTK=PTK=='r'?'t':'r';root.classList.remove('off');b.classList.add('hide');P.H=[];ano();draw(o>=0?d:0);find(true)};
 ptClose=()=>{run++;clearTimeout(qT);qT=null;PT=null;sig='';io.disconnect();vue.innerHTML=q('.pti').innerHTML=q('.ptm').innerHTML=q('.docst').innerHTML='';q('.q').value='';q('.n').textContent=''}})();
var ptOpen,ptClose;
