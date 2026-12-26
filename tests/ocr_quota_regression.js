// Thermosys - OCR : quota journalier persistant par compte, requete validee, erreurs generiques, messages affiches par la page.
// Usage (depuis files) : node tests\ocr_quota_regression.js
'use strict';
var fs=require('fs');
function cnt(h,x){return h.split(x).length-1;}
function lire(p){return fs.readFileSync(p,'utf8').replace(/\r\n/g,'\n');}
var F=['api/ocr.js','dist/api/ocr.js'].filter(function(p){return fs.existsSync(p);});
if(F.length!==2){console.log('ECHEC : api/ocr.js et dist/api/ocr.js doivent exister tous les deux');process.exit(1);}
var A=lire(F[0]),B=lire(F[1]),I=lire('dist/index.html');
function failsOcr(s){var r=[];
 if(cnt(s,'THERMOSYS_OCR_QUOTA_V2')!==2)r.push('reperes du quota (2 attendus)');
 if(cnt(s,"supaRpc('consommer_quota_ocr', { p_max: DAILY_MAX }, token)")!==1)r.push('appel de la fonction de quota');
 if(cnt(s,"path: '/rest/v1/rpc/' + fn")!==1)r.push('chemin RPC');
 if(cnt(s,'if (row.is_admin !== true) {')!==1)r.push('exemption administrateur');
 if(cnt(s,'if (q.json === false)')!==1)r.push('refus quand le quota est atteint');
 if(cnt(s,"code: 'quota_user_daily'")!==1)r.push('code quota_user_daily');
 if(cnt(s,"typeof q.json !== 'boolean'")!==1)r.push('reponse du quota non booleenne refusee');
 if(cnt(s,"code: 'quota_unavailable'")!==2)r.push('echec ferme si le quota est indisponible');
 if(cnt(s,"typeof req.body !== 'object'")!==1)r.push('corps de requete verifie');
 if(cnt(s,"typeof rawImage !== 'string'")!==1)r.push('image verifiee comme texte');
 if(cnt(s,'const DAILY_MAX = (_dm >= 1 && _dm <= 5000) ? _dm : 100;')!==1)r.push('plafond par defaut 100');
 if(cnt(s,'error: error.message')!==0)r.push('message interne renvoye au client');
 if(cnt(s,'GEMINI_API_KEY manquante dans les variables Vercel')!==0)r.push('detail de configuration renvoye au client');
 if(cnt(s,"code: 'ocr_error'")!==1)r.push('erreur generique');
 var a=s.indexOf('if (rateLimited(uid))'),b=s.indexOf("supaRpc('consommer_quota_ocr'"),c=s.indexOf('const aiKey = process.env.GEMINI_API_KEY;'),d=s.indexOf('const base64Input =');
 if(!(a>0&&a<b&&c>0&&c<b&&b<d))r.push('ordre : limite courte, cle, quota, traitement image');
 return r;}
function failsIdx(h){var r=[];
 if(cnt(h,'resp.status === 429 || resp.status === 500 || resp.status === 503)')!==1)r.push('page : messages 500 et 503 affiches');
 if(cnt(h,'(resp.status === 400 || resp.status === 401')!==1)r.push('page : message 400 affiche');
 if(cnt(h,'resp.status === 413 || resp.status === 429)')!==0)r.push('page : ancienne liste restante');
 return r;}
var bad=[];
failsOcr(A).forEach(function(x){bad.push('api/ocr.js : '+x);});
if(A!==B)bad.push('api/ocr.js et dist/api/ocr.js differents');
failsIdx(I).forEach(function(x){bad.push(x);});
if(bad.length){console.log(bad.map(function(x){return 'ECHEC : '+x;}).join('\n'));process.exit(1);}
var MUT=[
 ['quota retire',function(s){return s.replace("supaRpc('consommer_quota_ocr', { p_max: DAILY_MAX }, token)","Promise.resolve({status:200,json:true})");}],
 ['refus retire',function(s){return s.replace('if (q.json === false)','if (false)');}],
 ['admin non exempte',function(s){return s.replace('if (row.is_admin !== true) {','if (true) {');}],
 ['echec ouvert',function(s){return s.replace("typeof q.json !== 'boolean'","false");}],
 ['corps non verifie',function(s){return s.replace("typeof req.body !== 'object'","false");}],
 ['message interne',function(s){return s.replace("code: 'ocr_error' });","code: 'ocr_error', detail: error.message });").replace("error: 'Erreur du service OCR, réessayez / OCR service error, try again / Error del servicio OCR, inténtelo de nuevo.'","error: error.message");}],
 ['plafond change',function(s){return s.replace(': 100;',': 100000;');}]
];
var miss=[];
MUT.forEach(function(m){var s2=m[1](A);if(s2===A||failsOcr(s2).length===0)miss.push(m[0]);});
var i2=I.replace('resp.status === 429 || resp.status === 500 || resp.status === 503)','resp.status === 429)');
if(i2===I||failsIdx(i2).length===0)miss.push('page : statuts');
if(miss.length){console.log('MUTATION NON DETECTEE : '+miss.join(', '));process.exit(1);}
console.log('ocr_quota_regression : '+(15+3)+' verifications, '+(MUT.length+1)+' mutations detectees');
