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
 d.influence=I}
/* après la fusion section par section (m3) : rien ne revient de ce qui a été supprimé ; compteurs et éléments comptés en XP au plus haut */
function infMergeFix(R,A,B,sup){const all=[...(A?.items||[]),...(B?.items||[])].filter(isObj);
 R.items=(Array.isArray(R.items)?R.items:[]).filter(x=>isObj(x)&&!sup[String(x.id)]);
 R.items.forEach(x=>{const S=all.filter(y=>String(y.id)===String(x.id));
  x.vu=Math.max(0,...S.map(y=>+y.vu||0));x.rac=Math.max(0,...S.map(y=>+y.rac||0));
  const rd=S.map(y=>y.racd||'').sort().pop();if(rd)x.racd=rd;
  x.xpEl=[...new Set(S.flatMap(y=>Array.isArray(y.xpEl)?y.xpEl.map(String):[]))]});
 R.der=(Array.isArray(R.der)?R.der:[]).map(String).filter((v,i,a)=>a.indexOf(v)===i).slice(-5)}
