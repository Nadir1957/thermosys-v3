/* Test : ecrans de bienvenue et de connexion : selecteur FR/EN/ES et mention "trilingue". Usage (depuis files) : node tests/ecran_langues_regression.js */
'use strict';
const fs=require('fs');
let ok=0,ko=0;const t=(n,c)=>{if(c){ok++;}else{ko++;console.log('ECHEC : '+n);}};
const F=['dist/index.html','index.html'].filter(p=>fs.existsSync(p));
t('au moins un index.html',F.length>=1);
F.forEach(function(f){const s=fs.readFileSync(f,'utf8').replace(/\r\n/g,'\n');const n=f;
 t(n+' : un selecteur sur la page de bienvenue et un sur la connexion',s.split('id="langsel-landing"').length===2&&s.split('id="langsel-auth"').length===2);
 ['langsel-landing','langsel-auth'].forEach(function(id){const i=s.indexOf('id="'+id+'"');const e=s.indexOf('</div>',i);const b=s.slice(i,e);
  t(n+' : '+id+' : trois boutons FR EN ES relies a I18N3.set',['fr','en','es'].every(c=>b.indexOf("I18N3.set('"+c+"')")>0&&b.indexOf('>'+c.toUpperCase()+'</button>')>0)&&b.indexOf('data-notr="1"')>0);});
 t(n+' : le selecteur est dans la page de bienvenue puis dans la connexion',s.indexOf('<div id="landingPage"')<s.indexOf('id="langsel-landing"')&&s.indexOf('id="langsel-landing"')<s.indexOf('<div id="authGate"')&&s.indexOf('<div id="authGate"')<s.indexOf('id="langsel-auth"'));
 t(n+' : plus de mention bilingue dans les textes FR/EN de bienvenue',s.indexOf('seul outil bilingue')<0&&s.indexOf("fr:'Bilingue français/anglais'")<0&&s.indexOf("en:'Professional HVAC engineering calculations, in one trilingual tool.")>0&&s.indexOf("en:'Trilingual French/English/Spanish'")>0);
 t(n+' : la traduction anglaise utilise la valeur en quand elle existe',s.indexOf("var t=(l==='en')?(r.en||k):(r[l]||k);")>0);
 t(n+' : texte espagnol existant conserve',s.indexOf("es:'Trilingüe francés/inglés/español'")>0);
});
console.log('ecran_langues : '+ok+' OK, '+ko+' echec(s)');process.exit(ko?1:0);
