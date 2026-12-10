// Thermosys - Test des icones de l'application installable (dist/manifest.json, dist/vercel.json, dist/index.html)
// Usage (depuis le dossier files) :  node tests\icones_regression.js
// Codes de sortie : 0 = tout est bon ; 1 = au moins une verification echoue.
var fs=require('fs'),path=require('path');
var racine=process.cwd(),dist=path.join(racine,'dist');
var ok=0,ko=0;
function chk(n,c){if(c){ok++;}else{ko++;console.log('ECHEC : '+n);}}
function rd(f){return fs.readFileSync(path.join(dist,f));}
function pngDim(buf){if(buf.length<24||buf.toString('latin1',1,4)!=='PNG')return null;return [buf.readUInt32BE(16),buf.readUInt32BE(20)];}
var man=null;try{man=JSON.parse(rd('manifest.json').toString('utf8'));}catch(e){}
chk('manifest.json lisible',!!man);
var vj=null;try{vj=JSON.parse(rd('vercel.json').toString('utf8'));}catch(e){}
chk('vercel.json lisible',!!vj);
var idx='';try{idx=rd('index.html').toString('utf8');}catch(e){}
if(man){
  chk('manifest : id defini',man.id==='/');
  chk('manifest : start_url',man.start_url==='/');
  var ic=man.icons||[];
  chk('manifest : au moins 3 icones',ic.length>=3);
  var anyOk=false,maskOk=false,sq=true;
  ic.forEach(function(i){
    var f=String(i.src||'').replace(/^\.?\//,'');
    var ex=fs.existsSync(path.join(dist,f));
    chk('icone presente dans dist : '+f,ex);
    if(!ex)return;
    var buf=rd(f);
    if(/\.png$/.test(f)){
      var d=pngDim(buf);chk('PNG valide : '+f,!!d);
      if(d){chk('PNG carre : '+f,d[0]===d[1]);chk('taille declaree = taille reelle : '+f,i.sizes===d[0]+'x'+d[1]);
        if(d[0]>=192&&(i.purpose||'any')==='any')anyOk=true;
        if(d[0]>=512&&i.purpose==='maskable')maskOk=true;}
    }else if(/\.svg$/.test(f)){chk('SVG valide : '+f,/<svg[\s>]/.test(buf.toString('utf8')));chk('type SVG : '+f,i.type==='image/svg+xml');}
  });
  chk('une icone PNG >= 192 px (usage normal)',anyOk);
  chk('une icone PNG maskable >= 512 px',maskOk);
}
if(vj){
  var srcs=(vj.builds||[]).map(function(b){return b.src;});
  ['icon-192.svg','icon-192.png','icon-512.png','icon-maskable-512.png','apple-touch-icon.png'].forEach(function(f){chk('vercel.json : '+f+' publie',srcs.indexOf(f)>=0);});
  chk('vercel.json : manifest toujours publie',srcs.indexOf('manifest.json')>=0);
  chk('vercel.json : index.html toujours publie',srcs.indexOf('index.html')>=0);
}
chk('index.html : apple-touch-icon en PNG',/<link rel="apple-touch-icon" href="apple-touch-icon\.png">/.test(idx));
chk('index.html : plus d\'apple-touch-icon en SVG',!/rel="apple-touch-icon" href="icon-192\.svg"/.test(idx));
chk('apple-touch-icon.png 180x180',(function(){try{var d=pngDim(rd('apple-touch-icon.png'));return d&&d[0]===180&&d[1]===180;}catch(e){return false;}})());
console.log(ko?('ECHEC : '+ko+' verification(s) en echec sur '+(ok+ko)):('OK : '+ok+' verifications'));
process.exit(ko?1:0);
