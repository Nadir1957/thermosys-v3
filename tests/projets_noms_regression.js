/* Test : Mes projets (compte) : client et heure affiches a cote du nom, repli si la lecture du client echoue. Usage (depuis files) : node tests/projets_noms_regression.js */
'use strict';
const fs=require('fs');
let ok=0,ko=0;const t=(n,c)=>{if(c){ok++;}else{ko++;console.log('ECHEC : '+n);}};
const F=['dist/index.html','index.html'].filter(p=>fs.existsSync(p));
t('au moins un index.html',F.length>=1);
const tick=async()=>{for(let i=0;i<12;i++)await new Promise(r=>setImmediate(r));};
(async()=>{
for(const f of F){const s=fs.readFileSync(f,'utf8').replace(/\r\n/g,'\n');const n=f;
 const a=s.indexOf('<script id="projets-compte-module">')+'<script id="projets-compte-module">'.length,b=s.indexOf('</script>',a);const code=s.slice(a,b);
 function run(rows,failFirst){
  const calls=[];const panel={_h:'',firstChild:null,get innerHTML(){return this._h;},set innerHTML(v){this._h=v;this.firstChild=v?{}:null;}};
  function q(){const st={};const o={select(c){st.sel=c;return o;},in(){return o;},eq(){return o;},order(){return o;},maybeSingle(){return Promise.resolve({data:{data:{items:[]}}});},delete(){return o;},
   then(res,rej){calls.push(st.sel);const r=(failFirst&&st.sel.indexOf('client:')>=0)?{error:{message:'x'}}:{data:rows.map(x=>Object.assign({},x))};return Promise.resolve(r).then(res,rej);}};return o;}
  const sbo={auth:{getSession:()=>Promise.resolve({data:{session:{user:{id:'user-aaaa-1111'}}}})},from:q};
  const els={'home-projets-panel':panel};const tabs=[];for(let i=0;i<13;i++)tabs.push({id:'tab'+i});
  const doc={readyState:'complete',getElementById:id=>els[id]||null,addEventListener(){},querySelectorAll:()=>tabs,createElement:()=>({click(){}}),body:{appendChild(){},removeChild(){}}};
  new Function('window','document','setInterval','setTimeout','clearTimeout','_sb','showToast','goPage','showTab','loadDevisFromCloud','loadReseauFromCloud','Blob','URL',code)({lang:'fr'},doc,()=>0,(f)=>0,()=>{},sbo,()=>{},()=>{},()=>{},()=>{},()=>{},function(){},{createObjectURL:()=>'x',revokeObjectURL(){}});
  return {panel,calls};
 }
 const R=[{id:'11111111-aaaa-bbbb-cccc-000000000001',module:'devis',name:'DV-2026-001',client:'Martin <i>SARL</i>',created_at:'2026-11-28T10:05:00Z'},
  {id:'11111111-aaaa-bbbb-cccc-000000000002',module:'devis',name:'DV-2026-001',client:'Durand',created_at:'2026-11-28T11:30:00Z'},
  {id:'11111111-aaaa-bbbb-cccc-000000000003',module:'devis',name:'Dupont',client:'Dupont',created_at:'2026-11-27T09:00:00Z'},
  {id:'11111111-aaaa-bbbb-cccc-000000000004',module:'reseau_hyd',name:'Reseau 1',client:null,created_at:'2026-11-26T09:00:00Z'}];
 let e=run(R,false);await tick();let h=e.panel.innerHTML;
 t(n+' : la lecture demande le client',e.calls[0]==='id,module,name,created_at,client:data->>client');
 t(n+' : client affiche a cote du nom',h.indexOf('· Durand')>0&&h.indexOf('· Martin')>0);
 t(n+' : client echappe (aucun HTML injecte)',h.indexOf('<i>SARL</i>')<0&&h.indexOf('&lt;i&gt;SARL&lt;/i&gt;')>0);
 t(n+' : client identique au nom : pas de doublon',h.indexOf('· Dupont')<0&&h.indexOf('Dupont')>0);
 t(n+' : reseau sans client : rien de plus que le nom',h.indexOf('· null')<0&&h.indexOf('Reseau 1')>0);
 t(n+' : heure affichee apres la date',/\d{1,2}[\/.\-]\d{1,2}[\/.\-]\d{2,4}\s\d{1,2}[:h]\d{2}/.test(h.replace(/<[^>]+>/g,'|').replace(/\|+/g,'|').split('|').join(' ')));
 e=run(R,true);await tick();h=e.panel.innerHTML;
 t(n+' : si la lecture du client echoue : repli sans client, la liste s affiche quand meme',e.calls[0].indexOf('client:')>0&&e.calls[1]==='id,module,name,created_at'&&h.indexOf('DV-2026-001')>0&&h.indexOf('Erreur de chargement')<0);
}
console.log('projets_noms : '+ok+' OK, '+ko+' echec(s)');process.exit(ko?1:0);
})();
