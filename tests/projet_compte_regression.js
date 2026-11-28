/* Test : PROJET > Enregistrer dans mon compte ; Mes projets > Projets complets (liste, ouverture, export). Usage (depuis files) : node tests/projet_compte_regression.js */
'use strict';
const fs=require('fs');
let ok=0,ko=0;const t=(n,c)=>{if(c){ok++;}else{ko++;console.log('ECHEC : '+n);}};
const F=['dist/index.html','index.html'].filter(p=>fs.existsSync(p));
t('au moins un index.html',F.length>=1);
const tick=async()=>{for(let i=0;i<12;i++)await new Promise(r=>setImmediate(r));};
function mod(s,id){const a=s.indexOf('<script id="'+id+'">')+('<script id="'+id+'">').length;return s.slice(a,s.indexOf('</script>',a));}
(async()=>{
for(const f of F){const s=fs.readFileSync(f,'utf8').replace(/\r\n/g,'\n');const n=f;
 /* ---- module PROJET ---- */
 const pcode=mod(s,'proj-module');
 function projEnv(o){
  const store=Object.assign({},o.ls||{}),toasts=[],inserts=[],asks=[],log=[];
  const ls={getItem:k=>(k in store?store[k]:null),setItem:(k,v)=>{store[k]=String(v);},removeItem:k=>{delete store[k];}};
  const els={pj_proj:{value:o.name||''},pj_cli:{value:'Client X'},pj_site:{value:''},pj_by:{value:''},pj_mods:{innerHTML:''}};
  const doc={readyState:'complete',getElementById:id=>els[id]||null,addEventListener(){},createElement:()=>({style:{},setAttribute(){},appendChild(){},set innerHTML(v){},get innerHTML(){return '';},querySelectorAll:()=>[]}),body:{appendChild(){}},querySelector:()=>null,querySelectorAll:()=>[]};
  const W={lang:'fr',thAsk:(m,yes,no)=>{asks.push(m);if(o.yes!==false)yes();else no();},location:{reload(){log.push('reload');}},
   showToast:(m,k)=>toasts.push(m)};
  const user=o.guest?null:{id:'user-aaaa-1111'};
  const sbo={auth:{getUser:()=>Promise.resolve({data:{user}})},from:()=>({insert:(row)=>{inserts.push(row);return Promise.resolve(o.insErr?{error:{message:'boom'}}:{});}})};
  const fn=new Function('window','document','localStorage','_sb','showToast','Event','DOMParser','setTimeout','setInterval',pcode);
  fn(W,doc,ls,sbo,W.showToast,function(){},function(){},()=>0,()=>0);
  return {W,store,toasts,inserts,asks,log};
 }
 t(n+' : boutons PROJET et fonctions presents',s.indexOf('onclick="pjCloudSave()"')>0&&typeof projEnv({}).W.pjCloudSave==='function'&&typeof projEnv({}).W.pjApplyBundle==='function');
 let e=projEnv({guest:true,ls:{thermosys_chpro_v1:'{"a":1}'}});await e.W.pjCloudSave();
 t(n+' : non connecte : message, rien enregistre',e.inserts.length===0&&e.toasts.some(x=>/Connexion requise/.test(x)));
 e=projEnv({});await e.W.pjCloudSave();
 t(n+' : aucun module utilise : rien enregistre',e.inserts.length===0&&e.toasts.some(x=>/Rien à enregistrer/.test(x)));
 e=projEnv({name:'Villa Dupont',ls:{thermosys_chpro_v1:'{"a":1}',thermosys_heat_v1:'{"b":2}'}});await e.W.pjCloudSave();await tick();
 const row=e.inserts[0];
 t(n+' : enregistre un projet complet (module projet, utilisateur, nom, modules utilises)',e.inserts.length===1&&row.module==='projet'&&row.user_id==='user-aaaa-1111'&&row.name==='Villa Dupont'&&row.data.kind==='project'&&row.data.app==='thermosys'&&row.data.data.thermosys_chpro_v1==='{"a":1}'&&row.data.data.thermosys_heat_v1==='{"b":2}'&&row.data.info.pj_cli==='Client X'&&e.toasts.some(x=>/enregistré dans votre compte/.test(x)));
 e=projEnv({ls:{thermosys_psy_v1:'{"c":3}'}});await e.W.pjCloudSave();
 t(n+' : nom par defaut si le champ Projet est vide',e.inserts[0]&&/^Projet /.test(e.inserts[0].name));
 e=projEnv({ls:{thermosys_psy_v1:'{"c":3}'},insErr:true});await e.W.pjCloudSave();
 t(n+' : erreur du serveur : message d erreur',e.toasts.some(x=>/^Erreur : boom/.test(x)));
 e=projEnv({});e.W.pjApplyBundle({app:'autre',kind:'project',data:{}});e.W.pjApplyBundle(null);e.W.pjApplyBundle({app:'thermosys',kind:'project',data:'x'});
 t(n+' : projet invalide refuse, aucune question, aucun rechargement',e.asks.length===0&&e.log.length===0&&e.toasts.filter(x=>/non reconnu/.test(x)).length===3);
 e=projEnv({ls:{thermosys_psy_v1:'ANCIEN',thermosys_elec_v1:'GARDE'}});
 e.W.pjApplyBundle({app:'thermosys',kind:'project',info:{pj_proj:'P'},data:{thermosys_psy_v1:'{"c":9}',thermosys_chpro_v1:{evil:1},thermosys_cold_v1:'{"x":1}'}});
 t(n+' : ouverture : question de confirmation puis rechargement',e.asks.length===1&&e.log[0]==='reload');
 t(n+' : ouverture : donnees restaurees, valeur non texte ignoree, module absent efface',e.store.thermosys_psy_v1==='{"c":9}'&&!('thermosys_chpro_v1' in e.store)&&!('thermosys_elec_v1' in e.store)&&e.store.thermosys_pjpend_cold==='{"x":1}'&&JSON.parse(e.store.thermosys_proj_v1).f.pj_proj==='P');
 e=projEnv({yes:false,ls:{thermosys_psy_v1:'ANCIEN'}});e.W.pjApplyBundle({app:'thermosys',kind:'project',data:{thermosys_psy_v1:'{"c":9}'}});
 t(n+' : refus de la question : rien modifie, pas de rechargement',e.store.thermosys_psy_v1==='ANCIEN'&&e.log.length===0);
 /* ---- Mes projets ---- */
 const mcode=mod(s,'projets-compte-module');
 function mpEnv(rows,bundle){
  const calls=[],toasts=[],applied=[],blobs=[],els={'home-projets-panel':{_h:'',firstChild:null,get innerHTML(){return this._h;},set innerHTML(v){this._h=v;this.firstChild=v?{}:null;}}};
  function q(){const st={f:{}};const o={select(c){st.sel=c;return o;},in(k,v){st.in=v;return o;},eq(k,v){st.f[k]=v;return o;},order(){return o;},delete(){st.del=true;return o;},
   maybeSingle(){calls.push(Object.assign({kind:'one'},st));return Promise.resolve({data:{data:st.f.id?bundle:{items:[]}}});},
   then(res,rej){calls.push(Object.assign({},st));return Promise.resolve({data:rows.map(x=>Object.assign({},x))}).then(res,rej);}};return o;}
  const sbo={auth:{getSession:()=>Promise.resolve({data:{session:{user:{id:'user-aaaa-1111'}}}})},from:q};
  const tabs=[];for(let i=0;i<13;i++)tabs.push({id:'tab'+i});
  const doc={readyState:'complete',getElementById:id=>els[id]||null,addEventListener(){},querySelectorAll:()=>tabs,createElement:()=>({click(){}}),body:{appendChild(){},removeChild(){}}};
  const W={lang:'fr',pjApplyBundle:(d)=>applied.push(d)};
  new Function('window','document','setInterval','setTimeout','clearTimeout','_sb','showToast','goPage','showTab','loadDevisFromCloud','loadReseauFromCloud','Blob','URL',mcode)(W,doc,()=>0,()=>0,()=>{},sbo,(m,k)=>toasts.push(m),()=>{},()=>{},()=>{},()=>{},function(p){blobs.push(p.join(''));},{createObjectURL:()=>'x',revokeObjectURL(){}});
  return {W,panel:els['home-projets-panel'],calls,toasts,applied,blobs};
 }
 const ID='11111111-aaaa-bbbb-cccc-0000000000';
 const rows=[{id:ID+'01',module:'devis',name:'DV-1',created_at:'2026-11-20T10:00:00Z'},{id:ID+'02',module:'projet',name:'Villa <b>Dupont</b>',created_at:'2026-11-21T10:00:00Z'},{id:ID+'03',module:'projet',name:'Hotel',created_at:'2026-11-22T10:00:00Z'}];
 const B={app:'thermosys',kind:'project',data:{thermosys_psy_v1:'{}'}};
 let m=mpEnv(rows,B);await tick();let h=m.panel.innerHTML;
 t(n+' : la liste demande aussi les projets complets',JSON.stringify(m.calls[0].in)==='["devis","reseau_hyd","projet"]'&&m.calls.every(c=>c.f.user_id==='user-aaaa-1111'));
 t(n+' : section Projets complets (2) apres Reseaux, avant Favoris',/Projets complets<\/span> <span class="mp-n">\(2\)/.test(h)&&h.indexOf('>Réseaux<')<h.indexOf('Projets complets')&&h.indexOf('Projets complets')<h.indexOf('Favoris du catalogue'));
 t(n+' : nom du projet complet echappe',h.indexOf('<b>Dupont</b>')<0&&h.indexOf('&lt;b&gt;Dupont&lt;/b&gt;')>0);
 t(n+' : 3 boutons Ouvrir (1 devis + 2 projets)',h.split('>Ouvrir<').length===4);
 await m.W.mpAct('open',ID+'02','projet');await tick();
 const oc=m.calls.filter(c=>c.kind==='one'&&c.f.id);
 t(n+' : ouvrir un projet complet : lecture ciblee (id et user_id) puis restauration',oc.length===1&&oc[0].f.id===ID+'02'&&oc[0].f.user_id==='user-aaaa-1111'&&m.applied.length===1&&m.applied[0]===B);
 m=mpEnv(rows,null);await tick();await m.W.mpAct('open',ID+'02','projet');await tick();
 t(n+' : projet illisible : message d erreur, aucune restauration',m.applied.length===0&&m.toasts.some(x=>/Erreur de chargement/.test(x)));
 m=mpEnv(rows,B);await tick();await m.W.mpAct('export','x','x');await tick();
 t(n+' : l export contient les projets complets',m.calls[m.calls.length-1].in.indexOf('projet')>=0);
 m=mpEnv(rows,B);await tick();m.W.lang='en';await m.W.__mesProjets.draw(true);
 t(n+' : version anglaise',m.panel.innerHTML.indexOf('>Full projects<')>0&&m.panel.innerHTML.indexOf('Save to my account')>0);
 const E=(function(){const W0={I18N3:{dict:{}}};new Function('window',mod(s,'lang-es-projets-compte'))(W0);const W1={I18N3:W0.I18N3};new Function('window',mod(s,'lang-es-projet-cloud'))(W1);return W0.I18N3.dict.es;})();
 t(n+' : traductions espagnoles (Full projects, bouton, aide)',E['Full projects']==='Proyectos completos'&&E['☁ Save to my account']==='☁ Guardar en mi cuenta'&&E['No saved full projects.']==='Ningún proyecto completo guardado.');
 t(n+' : AIDE bloc 30 mentionne PROJET (FR) et les limites a jour',s.indexOf('« Enregistrer dans mon compte » dans PROJET')>0&&s.indexOf('ESTIMATION HORAIRE n’est pas encore incluse dans les projets complets')>0&&s.indexOf('les autres modules ne le sont pas encore')<0);
}
console.log('projet_compte : '+ok+' OK, '+ko+' echec(s)');process.exit(ko?1:0);
})();
