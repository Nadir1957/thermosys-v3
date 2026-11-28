/* Test : connexion, lien "Mot de passe oublie ?" : lien, panneau, envoi de l'e-mail de reinitialisation, messages FR/EN/ES. Usage (depuis files) : node tests/mot_de_passe_oublie_regression.js */
'use strict';
const fs=require('fs');
let ok=0,ko=0;const t=(n,c)=>{if(c){ok++;}else{ko++;console.log('ECHEC : '+n);}};
const F=['dist/index.html','index.html'].filter(p=>fs.existsSync(p));
t('au moins un index.html',F.length>=1);
const tick=async()=>{for(let i=0;i<12;i++)await new Promise(r=>setImmediate(r));};
(async()=>{
for(const f of F){const s=fs.readFileSync(f,'utf8').replace(/\r\n/g,'\n');const n=f;
 t(n+' : un seul panneau, un seul lien, un seul module',s.split('id="authForgot"').length===2&&s.split('id="authForgotLink"').length===2&&s.split('<script id="auth-forgot-module">').length===2);
 const iLog=s.indexOf('id="authLoginForm"'),iLnk=s.indexOf('id="authForgotLink"'),iSign=s.indexOf('<div id="authSignupForm"');
 t(n+' : le lien est dans le formulaire de connexion',iLog>0&&iLnk>iLog&&iLnk<iSign);
 t(n+' : le panneau fait partie des panneaux de connexion',s.indexOf("'authRecovery','authForgot'].forEach")>0);
 const a=s.indexOf('<script id="auth-forgot-module">')+'<script id="auth-forgot-module">'.length,code=s.slice(a,s.indexOf('</script>',a));
 function env(o){
  o=o||{};const panels=[],calls=[],els={};
  const mk=()=>({textContent:'',value:'',placeholder:'',disabled:false,style:{}});
  ['authForgotLink','authForgotTitle','authForgotTxt','authForgotBack','authForgotBtn','authEmailForgot','authForgotMsg','authEmail'].forEach(i=>els[i]=mk());
  els.authEmail.value=o.loginEmail||'';
  const W={authLang:()=>o.lang||'fr',location:{hostname:o.host||'thermosys-v3.vercel.app',origin:'https://'+(o.host||'thermosys-v3.vercel.app')}};
  const sbo=o.nosb?undefined:{auth:{resetPasswordForEmail:(e,opt)=>{calls.push({e,opt});return o.reject?Promise.reject(new Error('x')):Promise.resolve(o.error?{error:{status:429}}:{data:{}});}}};
  new Function('window','document','authShowPanel','_sb','setInterval',code)(W,{getElementById:id=>els[id]||null},(p)=>panels.push(p),sbo,()=>0);
  return {W,els,panels,calls};
 }
 let e=env({loginEmail:'a@b.dz'});e.W.authShowForgot();
 t(n+' : ouvrir le panneau : affiche le panneau et reprend l e-mail saisi',e.panels[0]==='authForgot'&&e.els.authEmailForgot.value==='a@b.dz'&&e.els.authForgotLink.textContent==='Mot de passe oublié ?');
 e=env({});e.els.authEmailForgot.value='pas-un-email';await e.W.authSendReset();
 t(n+' : e-mail invalide : message, rien envoye',e.calls.length===0&&e.els.authForgotMsg.textContent==='Saisissez une adresse e-mail valide.'&&e.els.authForgotMsg.style.display==='block');
 e=env({});e.els.authEmailForgot.value='  user@mail.com ';await e.W.authSendReset();await tick();
 t(n+' : envoi : e-mail nettoye, adresse de retour = le site',e.calls.length===1&&e.calls[0].e==='user@mail.com'&&e.calls[0].opt.redirectTo==='https://thermosys-v3.vercel.app'&&e.els.authForgotMsg.textContent.indexOf('Si un compte existe')===0&&e.els.authForgotBtn.disabled===false);
 e=env({host:'localhost'});e.els.authEmailForgot.value='user@mail.com';await e.W.authSendReset();
 t(n+' : hors du site officiel : pas d adresse de retour imposee',e.calls.length===1&&!('redirectTo' in e.calls[0].opt));
 e=env({});e.els.authEmailForgot.value='user@mail.com';await e.W.authSendReset();await e.W.authSendReset();
 t(n+' : 2e clic dans les 30 s : un seul envoi, message d attente',e.calls.length===1&&e.els.authForgotMsg.textContent.indexOf('Patientez 30 secondes')>0);
 e=env({error:true});e.els.authEmailForgot.value='user@mail.com';await e.W.authSendReset();
 t(n+' : erreur du serveur : message d erreur en rouge',e.els.authForgotMsg.textContent.indexOf('Envoi impossible')===0&&e.els.authForgotMsg.style.color==='#ff6b6b');
 e=env({reject:true});e.els.authEmailForgot.value='user@mail.com';await e.W.authSendReset();
 t(n+' : echec reseau : message d erreur, bouton reactive',e.els.authForgotMsg.textContent.indexOf('Envoi impossible')===0&&e.els.authForgotBtn.disabled===false);
 e=env({nosb:true});e.els.authEmailForgot.value='user@mail.com';await e.W.authSendReset();
 t(n+' : pas de connexion Supabase : message d erreur, pas de plantage',e.els.authForgotMsg.textContent.indexOf('Envoi impossible')===0);
 e=env({lang:'en'});e.W.authShowForgot();
 t(n+' : anglais',e.els.authForgotLink.textContent==='Forgot password?'&&e.els.authForgotBtn.textContent==='Send the link'&&e.els.authEmailForgot.placeholder==='Email');
 e=env({lang:'es'});e.W.authShowForgot();e.els.authEmailForgot.value='user@mail.com';await e.W.authSendReset();
 t(n+' : espagnol',e.els.authForgotLink.textContent==='¿Olvidó su contraseña?'&&e.els.authForgotBtn.textContent==='Enviar el enlace'&&e.els.authForgotMsg.textContent.indexOf('Si existe una cuenta')===0);
 t(n+' : le message ne revele pas si le compte existe',code.indexOf('not found')<0&&code.indexOf('introuvable')<0&&/ok:'Si un compte existe/.test(code));
}
console.log('mot_de_passe_oublie : '+ok+' OK, '+ko+' echec(s)');process.exit(ko?1:0);
})();
