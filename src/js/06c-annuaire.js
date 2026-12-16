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
