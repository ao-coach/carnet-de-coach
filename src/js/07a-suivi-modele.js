/* =========================================================
   MODÈLE DU SUIVI (4.4.0) : engagements à quatre états avec journal, modélisation globale, « Ce qui a changé », brouillons
   Engagement (DB.suivi, k = eng) : st = nondem | cours | termine | abandonne ; moi:true si c'est le coach qui s'engage ;
   j = [{eid,d,st,c,maj}], une ligne par saisie : l'état de l'engagement est celui de la ligne la plus récente.
   DB.globales = [{id,pid,eid,d,t,maj}] : versions de la modélisation globale d'une personne, l'actuelle est la dernière écrite.
   DB.brouillons = [{id,k,pid,eid,type,maj,d}] ; k = new | edit | prep. Ils vivent dans le carnet : chiffrés s'il l'est,
   jamais comptés dans les heures ni les XP (ils ne sont pas dans DB.entrees).
   Champs d'une saisie : focus, plan, chg (« Ce qui a changé »), foc = [{t,r,c,k}] (retour sur les focus : 0 pas tenu, 1 en partie, 2 tenu).
   ========================================================= */
const ENGST=[['nondem','Non démarré'],['cours','En cours'],['termine','Terminé'],['abandonne','Abandonné']],ENGL=Object.fromEntries(ENGST);
const engShut=st=>st=='termine'||st=='abandonne';
const suIsOpen=x=>x.k=='eng'?!engShut(x.st):x.st=='ouvert';
const engKey=l=>l.eid!=null?'e:'+l.eid:'i:'+(l.id||'');
const engSort=(a,b)=>String(a.d||'').localeCompare(String(b.d||''))||(+a.eid||0)-(+b.eid||0)||String(a.maj||'').localeCompare(String(b.maj||''));
/* l'état, la date et la saisie de clôture suivent la dernière ligne du journal */
function engSync(x){if(!Array.isArray(x.j)||!x.j.length)return x;x.j.sort(engSort);const l=x.j[x.j.length-1];x.st=l.st;
 if(engShut(l.st)){x.clos=l.d;if(l.eid!=null)x.cid=l.eid;else delete x.cid}else{delete x.clos;delete x.cid}return x}
/* date réelle d'une ligne : celle de sa saisie, si elle a été changée depuis */
const engD=l=>{const e=l.eid!=null?E().find(y=>String(y.id)===String(l.eid)):null;return e?e.date:l.d||''};
const engLine=(x,eid)=>eid==null?null:(x.j||[]).find(l=>l.eid!=null&&String(l.eid)===String(eid));
/* état connu avant une saisie donnée (date, identifiant) : lignes plus anciennes seulement */
function engAt(x,date,eid){const J=x.j||[];if(!J.length)return x.st;
 const L=J.map(l=>({...l,d:engD(l)})).filter(l=>(eid==null||String(l.eid)!==String(eid))&&(l.d<date||(l.d===date&&(eid==null||(+l.eid||0)<+eid)))).sort(engSort);
 return L.length?L[L.length-1].st:'nondem'}
/* engagements à revoir dans une saisie : pris avant elle et encore ouverts à ce moment-là, ou déjà suivis par elle */
const engFor=(pid,date,eid)=>SU().filter(x=>x.k=='eng'&&samePid(x.pid,pid)&&(eid==null||String(x.eid)!==String(eid))&&(engLine(x,eid)||((x.le||'')<=date&&!engShut(engAt(x,date,eid)))))
 .sort((a,b)=>(a.le||'').localeCompare(b.le||'')||String(a.id).localeCompare(String(b.id)));
/* écrit la ligne de la saisie e, et elle seule */
function engPut(x,e,st,c,now){x.j=Array.isArray(x.j)?x.j:[];const l=engLine(x,e.id),v={eid:e.id,d:e.date,st,c:String(c||'').trim(),maj:now};
 if(l)Object.assign(l,v);else x.j.push(v);x.j.forEach(y=>{y.d=engD(y)||y.d});engSync(x);x.maj=now}
/* fusion : lignes renumérotées avec les saisies, puis réunies (la plus récente gagne pour une même saisie) */
function engRemap(x,er){if(x.k=='eng'&&Array.isArray(x.j))x.j=x.j.map(l=>l.eid!=null&&er[String(l.eid)]!=null?{...l,eid:er[String(l.eid)]}:{...l});return x}
function engUnion(A,B){const U={},I=new Map((A||[]).map(x=>[String(x.id),x]));
 (B||[]).forEach(b=>{const a=I.get(String(b.id));if(!a||a.k!='eng')return;const m=new Map();
  [...(a.j||[]),...(b.j||[])].forEach(l=>{const k=engKey(l),o=m.get(k);if(!o||String(l.maj||'')>String(o.maj||''))m.set(k,{...l})});U[String(b.id)]=[...m.values()]});return U}
/* anciens états : ouvert → non démarré, fait → terminé, abandonne → abandonné ; la clôture devient la première ligne du journal */
function suMigrate44(d){
 d.suivi.forEach(x=>{if(x.k!='eng')return;x.st={ouvert:'nondem',fait:'termine'}[x.st]||x.st;if(!ENGL[x.st])x.st='nondem';
  if(!Array.isArray(x.j)){x.j=[];if(engShut(x.st))x.j.push({...(x.cid!=null?{eid:x.cid}:{id:'clos'}),d:x.clos||x.le||'',st:x.st,c:'',maj:x.maj||''})}});
 ['g','b'].forEach(k=>{if(!isObj(d.supprimes[k]))d.supprimes[k]={}});
 d.globales=Array.isArray(d.globales)?d.globales.filter(x=>isObj(x)&&x.id!=null&&typeof x.t=='string'):[];
 d.brouillons=Array.isArray(d.brouillons)?d.brouillons.filter(x=>isObj(x)&&x.id!=null&&isObj(x.d)&&!(x.k=='edit'&&d.supprimes.e[String(x.eid)])):[]}
/* brouillon venu d'une autre copie : personnes renumérotées */
function brRemap(b,rm){if(!isObj(b.d))return b;const D=b.d=JSON.parse(JSON.stringify(b.d));if(D.pid!=null&&rm[D.pid]!=null)D.pid=rm[D.pid];
 if(isObj(D.pers))D.pers=Object.fromEntries(Object.entries(D.pers).map(([k,v])=>[rm[k]!=null?String(rm[k]):k,v]));return b}
/* personne supprimée : ses modélisations globales et ses brouillons partent aussi (registres supprimes.g et supprimes.b) */
function suPerDel44(D,pid,now){const S=D.supprimes;
 [['globales','g'],['brouillons','b']].forEach(([l,k])=>{if(!Array.isArray(D[l]))return;S[k]=S[k]||{};
  D[l]=D[l].filter(x=>{if(!samePid(x.pid,pid)){if(x.d?.pers)delete x.d.pers[String(pid)];return true}
   S[k][String(x.id)]=S[k][String(x.id)]||now||new Date().toISOString();if(k=='b'&&now)txDrop(D,x.d?.tx,now);return false})})}

/* ---------- modélisation globale ---------- */
const globOf=pid=>(DB.globales||[]).filter(v=>samePid(v.pid,pid)).sort((a,b)=>(a.d||'').localeCompare(b.d||'')||String(a.maj||'').localeCompare(String(b.maj||'')));
const globCur=pid=>globOf(pid).reduce((m,v)=>!m||String(v.maj||'')>String(m.maj||'')?v:m,null);
const foldless=t=>String(t||'').replace(/\r/g,'').replace(/^([ \t]*)▾/gm,'$1▸').replace(/\s+$/,'');
/* une version par saisie, seulement si le texte a changé (replier ou déplier ne compte pas) ; un texte remplacé reste toujours dans les versions */
function globSave(pid,e,t,now){const cur=globCur(pid);if(cur?cur.t===t:!String(t||'').trim())return null;DB.globales=DB.globales||[];
 if(cur&&foldless(cur.t)===foldless(t)){cur.t=t;cur.maj=now;return cur}
 if(cur&&e&&cur.eid!=null&&String(cur.eid)===String(e.id)){cur.t=t;cur.d=e.date;cur.maj=now;return cur}
 const v={id:'g'+suId(),pid,eid:e?e.id:null,d:e?e.date:today(),t,maj:now};DB.globales.push(v);return v}
/* une saisie rouverte ne modifie la version actuelle que si elle en est l'origine, ou si c'est la dernière saisie suivie de la personne */
function globEditable(pid,e){if(!e)return true;const c=globCur(pid);if(c&&c.eid!=null&&String(c.eid)===String(e.id))return true;
 const L=suEntries(pid),l=L[L.length-1];return !!l&&String(l.id)===String(e.id)&&(!c||(c.d||'')<=e.date)}
/* version telle qu'elle était à la saisie e */
function globAt(pid,e){const L=globOf(pid),o=L.filter(v=>v.eid!=null&&String(v.eid)===String(e.id));if(o.length)return o[o.length-1];
 const b=L.filter(v=>(v.d||'')<=e.date);return b.length?b[b.length-1]:null}

/* ---------- « Ce qui a changé », saisie après saisie ---------- */
const chgOf=(pid,eid)=>E().filter(e=>samePid(e.pid,pid)&&hasTxt(e.chg)&&(eid==null||String(e.id)!==String(eid))).sort(byDate);

/* ---------- brouillons ---------- */
const BRS=()=>DB.brouillons||(DB.brouillons=[]);
const brGet=id=>id==null?null:BRS().find(b=>String(b.id)===String(id))||null;
function brDel(id){if(id==null)return;const i=BRS().findIndex(b=>String(b.id)===String(id));if(i<0)return;BRS().splice(i,1);
 DB.supprimes.b=DB.supprimes.b||{};DB.supprimes.b[String(id)]=new Date().toISOString()}
const brLast=f=>BRS().filter(f).sort((a,b)=>String(b.maj||'').localeCompare(String(a.maj||'')))[0]||null;
const prepOfP=pid=>brLast(b=>b.k=='prep'&&samePid(b.pid,pid));
