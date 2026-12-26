// Thermosys - en-tetes de securite de dist\vercel.json : Bluetooth retire des permissions, CSP prudente (frame-ancestors, base-uri, object-src, form-action).
// Usage (depuis files) : node tests\vercel_en_tetes_regression.js [dist\vercel.json]
'use strict';
var fs=require('fs'),path=require('path');
var f=process.argv[2]||path.join(__dirname,'..','dist','vercel.json');
var RAW=fs.readFileSync(f,'utf8');
function fails(raw){var r=[],j;
 try{j=JSON.parse(raw);}catch(e){return ['vercel.json illisible'];}
 var h=null;(j.routes||[]).forEach(function(x){if(x.headers&&x.headers['X-Content-Type-Options'])h=x.headers;});
 if(!h)return ['route des en-tetes absente'];
 if(h['X-Content-Type-Options']!=='nosniff')r.push('nosniff');
 if(h['X-Frame-Options']!=='SAMEORIGIN')r.push('X-Frame-Options');
 if(h['Referrer-Policy']!=='strict-origin-when-cross-origin')r.push('Referrer-Policy');
 if(h['Permissions-Policy']!=='camera=(self), microphone=(self), bluetooth=(), geolocation=(), payment=()')r.push('Permissions-Policy');
 if(h['Content-Security-Policy']!=="frame-ancestors 'self'; base-uri 'self'; object-src 'none'; form-action 'self'")r.push('Content-Security-Policy');
 var d=(j.routes||[]).filter(function(x){return x.dest==='/api/ocr.js';});
 if(d.length!==1||d[0].src!=='/api/ocr')r.push('route /api/ocr');
 var b=(j.builds||[]).filter(function(x){return x.src==='api/ocr.js'&&x.use==='@vercel/node';});
 if(b.length!==1)r.push('build api/ocr.js');
 if(!(j.routes||[]).some(function(x){return x.src==='(.*)'&&x.dest==='/index.html';}))r.push('route finale index.html');
 return r;}
var bad=fails(RAW);if(bad.length){console.log(bad.map(function(x){return 'ECHEC : '+x;}).join('\n'));process.exit(1);}
var MUT=[
 ['bluetooth reautorise',function(s){return s.replace('bluetooth=()','bluetooth=(self)');}],
 ['CSP retiree',function(s){return s.replace(/,"Content-Security-Policy":"[^"]*"/,'');}],
 ['frame-ancestors modifie',function(s){return s.replace("frame-ancestors 'self'","frame-ancestors *");}],
 ['object-src modifie',function(s){return s.replace("object-src 'none'","object-src *");}],
 ['nosniff retire',function(s){return s.replace('"X-Content-Type-Options":"nosniff",','');}],
 ['route ocr retiree',function(s){return s.replace('"dest":"/api/ocr.js"','"dest":"/x.js"');}],
 ['JSON casse',function(s){return s.slice(0,-5);}]
];
var miss=[];MUT.forEach(function(m){var s2=m[1](RAW);if(s2===RAW||fails(s2).length===0)miss.push(m[0]);});
if(miss.length){console.log('MUTATION NON DETECTEE : '+miss.join(', '));process.exit(1);}
console.log('vercel_en_tetes_regression : 9 verifications, '+MUT.length+' mutations detectees');
