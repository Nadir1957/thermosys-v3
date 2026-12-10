// Thermosys - Test du favicon (dist/favicon.ico) : le navigateur le demande toujours ; il doit exister et etre publie par vercel.json
// Usage (depuis le dossier files) :  node tests\favicon_regression.js
// Codes de sortie : 0 = tout est bon ; 1 = au moins une verification echoue.
var fs=require('fs'),path=require('path');
var dist=path.join(process.cwd(),'dist'),ok=0,ko=0;
function chk(n,c){if(c){ok++;}else{ko++;console.log('ECHEC : '+n);}}
var b=null;try{b=fs.readFileSync(path.join(dist,'favicon.ico'));}catch(e){}
chk('favicon.ico present',!!b);
if(b){
  chk('en-tete ICO valide (0,0,1,0)',b.length>22&&b.readUInt16LE(0)===0&&b.readUInt16LE(2)===1);
  var n=b.length>5?b.readUInt16LE(4):0;
  chk('au moins 3 tailles',n>=3);
  var complet=b.length>=6+16*n;chk('table des images complete',complet);
  var tailles=[];if(complet)for(var i=0;i<n;i++){var w=b[6+16*i]||256;tailles.push(w);}
  chk('tailles 16, 32 et 48',[16,32,48].every(function(t){return tailles.indexOf(t)>=0;}));
  var fin=complet;if(complet)for(var j=0;j<n;j++){var sz=b.readUInt32LE(6+16*j+8),off=b.readUInt32LE(6+16*j+12);if(off+sz>b.length)fin=false;}
  chk('images contenues dans le fichier',fin);
}
var vj=null;try{vj=JSON.parse(fs.readFileSync(path.join(dist,'vercel.json'),'utf8'));}catch(e){}
chk('vercel.json lisible',!!vj);
if(vj){var s=(vj.builds||[]).map(function(x){return x.src;});chk('vercel.json : favicon.ico publie',s.indexOf('favicon.ico')>=0);chk('vercel.json : index.html toujours publie',s.indexOf('index.html')>=0);}
console.log(ko?('ECHEC : '+ko+' verification(s) en echec sur '+(ok+ko)):('OK : '+ok+' verifications'));
process.exit(ko?1:0);
