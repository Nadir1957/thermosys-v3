// Thermosys - pays par defaut : liste TEWI sans confusion entre pays a valeur identique, montants du devis dans la devise du pays (18/12/2026).
// Usage : node tests\pays_defaut_regression.js [dist\index.html]
'use strict';
var fs=require('fs'),path=require('path');
var f=process.argv[2]||path.join(__dirname,'..','dist','index.html');
var H=fs.readFileSync(f,'utf8').replace(/\r\n/g,'\n');
function cnt(h,x){return h.split(x).length-1;}
var ED=[["    var cur=sel.value;\n    var lg=gridLang();\n    sel.innerHTML=\"\";", "    var cur=sel.value,ci=sel.selectedIndex;\n    var lg=gridLang();\n    sel.innerHTML=\"\";"], ["      for(var oi=0;oi<opts.length;oi++){if(opts[oi].value===cur){opts[oi].selected=true;break;}}", "      if(ci>=0&&ci<opts.length&&opts[ci].value===cur){opts[ci].selected=true;}else{for(var oj=0;oj<opts.length;oj++){if(opts[oj].value===cur){opts[oj].selected=true;break;}}}"], ["    return getCountryElec(country).sym;", "    var ce = getCountryElec(country);\n    return ce.cur || ce.sym;"], ["  var d = deviseSymbols[cur] || deviseSymbols['DA'];\n  var str = Math.round(n)", "  var d = deviseSymbols[cur] || (cur ? { sym: cur, sep: ' ', after: true } : deviseSymbols['DA']);\n  var str = Math.round(n)"], ["  var d = deviseSymbols[cur] || deviseSymbols['DA'];\n  // Update PU label", "  var d = deviseSymbols[cur] || (cur ? { sym: cur, sep: ' ', after: true } : deviseSymbols['DA']);\n  // Update PU label"], ["var d=(typeof deviseSymbols!=='undefined'&&deviseSymbols[cur])||deviseSymbols['DA'];", "var d=(typeof deviseSymbols!=='undefined'&&deviseSymbols[cur])||(cur?{sym:cur,sep:' ',after:true}:deviseSymbols['DA']);"], ["function apply(cc){\n var sc=$('scopCountry'); if(!has(sc,cc)) return false;", "function fillDev(){ if(fillDev.d) return; try{ var dv=document.getElementById('dv'+'Devise'); if(!dv||typeof countryElec==='undefined') return; var seen={}; Object.keys(countryElec).forEach(function(k){ var c=countryElec[k].cur||countryElec[k].sym; if(c==='DA') c='DZD'; if(c&&/^[A-Z]{3}$/.test(c)&&!has(dv,c)) seen[c]=1; }); Object.keys(seen).sort().forEach(function(c){ var o=document.createElement('option'); o.value=c; o.textContent=c; dv.appendChild(o); }); fillDev.d=1; }catch(e){} }\nfunction apply(cc){\n fillDev();\n var sc=$('scopCountry'); if(!has(sc,cc)) return false;"], ["function build(){\n if($('profilePays')) return true;", "function build(){\n fillDev();\n if($('profilePays')) return true;"]];
var NOM=['liste TEWI : memorisation de l index','liste TEWI : restauration par index puis par valeur','devise du devis : code ISO du pays (getCurrency)','montant du devis : devise inconnue affichee par son code (fmtMoney)','libelles du devis : devise inconnue (updateDevise)','montant du devis : devise inconnue (module devis-46)','liste des devises complete (fillDev)','liste des devises remplie au demarrage'];
function fails(h){var r=[];
 ED.forEach(function(e,i){ if(cnt(h,e[1])!==1) r.push(NOM[i]+' : correction absente ou en double'); if(cnt(h,e[0])!==0) r.push(NOM[i]+' : ancien texte encore present'); });
 if(cnt(h,'\'Africa/Algiers\':\'DZ\'')!==1) r.push('fuseau Alger modifie');
 var a0=h.indexOf('<script id="country-profile">'),b0=h.indexOf('</script>',a0); if(h.slice(a0,b0).indexOf('navigator.language')>=0) r.push('deduction du pays par la langue du navigateur : interdite (decision du projet)');
 if(cnt(h,'\'Africa/Lagos\':\'NG\'')!==0) r.push('fuseau partage Africa/Lagos : ne doit pas etre detecte automatiquement');
 return r;}
var b=fails(H);if(b.length){console.log(b.map(function(x){return 'ECHEC : '+x;}).join('\n'));process.exit(1);}
var MUT=ED.map(function(e,i){return ['retour a l ancien texte : '+NOM[i],function(h){return h.replace(e[1],e[0]);}];});
var s=[];MUT.forEach(function(m){var h2=m[1](H);if(h2===H||fails(h2).length===0)s.push(m[0]);});
if(s.length){console.log('MUTATION NON DETECTEE : '+s.join(' ; '));process.exit(1);}
console.log('pays_defaut_regression : verifications OK, '+MUT.length+' mutations detectees');
