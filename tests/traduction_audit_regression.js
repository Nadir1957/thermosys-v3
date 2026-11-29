/* Test : traductions complementaires FR/EN/ES (module lang-audit-fix). Usage (depuis files) : node tests/traduction_audit_regression.js */
'use strict';
const fs=require('fs');
let ok=0,ko=0;const t=(n,c)=>{if(c){ok++;}else{ko++;console.log('ECHEC : '+n);}};
const F=['dist/index.html','index.html'].filter(p=>fs.existsSync(p));
t('au moins un index.html',F.length>=1);
for(const f of F){
  const s=fs.readFileSync(f,'utf8').replace(/\r\n/g,'\n');
  const a=s.indexOf('<script id="lang-audit-fix">');
  t(f+' : module present',a>0);
  if(a<0) continue;
  const code=s.slice(a+'<script id="lang-audit-fix">'.length,s.indexOf('</script>',a));
  function load(lang,ov){
    const win={lang:lang,I18N3:{dict:{es:{}},ov:function(){return !!ov;}}};
    const doc={body:null,addEventListener:function(){}};
    new Function('window','document','setInterval','setTimeout','MutationObserver',code)(win,doc,function(){return 0;},function(){return 0;},undefined);
    return win;
  }
  const en=load('en',false),fr=load('fr',false),es=load('en',true);
  const A=en.__taFixApi,B=fr.__taFixApi;
  t(f+' : API',!!A&&!!B);
  t(f+' : mode EN',A.mode()==='en'&&B.mode()==='fr'&&es.__taFixApi.mode()==='es');
  t(f+' : suffixe pays EN',A.trText('DIN 18232 — Allemagne','en')==='DIN 18232 — Germany');
  t(f+' : suffixe pays EN (Inde)',A.trText('NBC 2016 — Inde','en')==='NBC 2016 — India');
  t(f+' : pays seul EN',A.trText('Sénégal','en')==='Senegal'&&A.trText("Côte d'Ivoire",'en')==='Ivory Coast');
  t(f+' : pays avec drapeau',A.trText('Sénégal 🇸🇳','en')==='Senegal 🇸🇳');
  t(f+' : ville',A.trText('Alger','en')==='Algiers');
  t(f+' : norme EN',A.trText('EU GMP Annexe 1 (2022) §4.14, §4.29, §4.30, tableau 1','en')==='EU GMP Annex 1 (2022) §4.14, §4.29, §4.30, table 1');
  t(f+' : texte mixte EN',A.trText('✓ Tout cocher / Check all','en')==='✓ Check all');
  t(f+' : clapet EN',A.trText('Clapet d’air (pas vanne d’eau) — 24VAC — 2-10V — 10 Nm','en')==='Air damper (not a water valve) — 24VAC — 2-10V — 10 Nm');
  t(f+' : texte inconnu inchange',A.trText('Texte quelconque inconnu','en')===null);
  t(f+' : PDF FR date',B.pdfFix('11/29/2026 8:29:02 PM')==='29/11/2026 20:29:02'&&B.pdfFix('12/03/2026 12:05:09 AM')==='03/12/2026 00:05:09');
  t(f+' : PDF FR RE2020',B.pdfFix('Auditor / Stamp')==='Auditeur / Cachet'&&B.pdfFix('[!] NON-COMPLIANT — SEE DETAILS ABOVE')==='[!] NON CONFORME — VOIR DÉTAILS CI-DESSUS');
  t(f+' : PDF EN date inchangee',A.pdfFix('11/29/2026 8:29:02 PM')==='11/29/2026 8:29:02 PM');
  t(f+' : PDF EN pays',A.pdfFix('Alger')==='Algiers');
  const E=es.I18N3.dict.es;
  t(f+' : ES validation',E['Water at 20 °C: density']==='Agua a 20 °C: densidad');
  t(f+' : ES RE2020 PDF',E['Auditor / Stamp']==='Auditor / Sello'&&E['Result']==='Resultado');
  t(f+' : ES SCOP PDF',E['EQUIPMENT PARAMETERS']==='PARÁMETROS DEL EQUIPO'&&E['Country:']==='País:');
  t(f+' : ES TEWI PDF',E['KEY INDICATORS']==='INDICADORES CLAVE'&&E['End of life']==='Fin de vida');
  t(f+' : ES desenfumage',E['DIN 18232 — Allemagne']===undefined&&E['Allemagne']==='Alemania'&&E['Industriel (RGIE)']==='Industrial (RGIE)');
  t(f+' : ES clapet',E['Air damper, rotary — 100-240VAC — On/off / 3-point — 20 Nm'].indexOf('Compuerta de aire')===0);
  t(f+' : ES bouton Lire',E['Lire']==='Reproducir');
}
console.log('traduction_audit_regression : '+ok+' OK, '+ko+' echec(s)');
process.exit(ko?1:0);
