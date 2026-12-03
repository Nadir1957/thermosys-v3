// Regression : inscription avec confirmation par e-mail (ecran "Consultez votre boite mail", FR/EN/ES).
// Usage : node tests\inscription_confirmation_regression.js [chemin\vers\index.html]
const fs = require('fs'), path = require('path'), vm = require('vm');
const file = process.argv[2] || path.join(__dirname, '..', 'dist', 'index.html');
const raw = fs.readFileSync(file, 'utf8').replace(/\r\n/g, '\n');
const cnt = (s, a) => s.split(a).length - 1;

function extractSignUp(h) { const a = h.indexOf('async function authSignUp(){'); const b = h.indexOf('\nasync function authSignOut(){', a); return (a < 0 || b < 0) ? '' : h.slice(a, b); }
function extractScript(h) { const a = h.indexOf('<script id="auth-mailsent-i18n">'); if (a < 0) return ''; const b = h.indexOf('</script>', a); return h.slice(a + '<script id="auth-mailsent-i18n">'.length, b); }
async function runSignUp(h, result, over) {
  const src = extractSignUp(h); if (!src) throw new Error('authSignUp introuvable');
  const calls = { panels: [], checks: 0, errors: [] };
  const els = { authEmailSignup: { value: 'a@b.co' }, authPasswordSignup: { value: (over && over.pw) || 'secret12' }, authConsentSignup: { checked: !(over && over.noConsent) }, authSignUpBtn: { disabled: false, textContent: '' } };
  const ctx = { document: { getElementById: id => els[id] || null }, authHideError() {}, authShowError: (id, m) => calls.errors.push(m), authShowPanel: p => calls.panels.push(p), authCheckState: async () => { calls.checks++; }, _sb: { auth: { signUp: async () => result } }, window: {} };
  vm.createContext(ctx); vm.runInContext(src + ';this.fn=authSignUp;', ctx); await ctx.fn(); return calls;
}
function runI18n(h, lang) {
  const sc = extractScript(h); if (!sc) throw new Error('script i18n absent');
  const el = {}; ['authMailSentTitle', 'authMailSentTxt', 'authMailSentBackBtn'].forEach(i => el[i] = { textContent: '' });
  const ctx = { document: { getElementById: id => el[id] || null }, window: { authLang: () => lang }, setInterval() {} };
  vm.createContext(ctx); vm.runInContext(sc, ctx); return { t: el.authMailSentTitle.textContent, x: el.authMailSentTxt.textContent, b: el.authMailSentBackBtn.textContent };
}
async function checks(h) {
  const f = []; const t = (c, n) => { if (!c) f.push(n); };
  t(cnt(h, 'id="authMailSent"') === 1, 'panneau authMailSent present une fois');
  t(cnt(h, 'id="authMailSentTitle"') === 1 && cnt(h, 'id="authMailSentTxt"') === 1 && cnt(h, 'id="authMailSentBackBtn"') === 1, 'trois elements du panneau');
  t(/id="authMailSentBackBtn"/.test(h) && /onclick="authShowLogin\(\)"[^>]*id="authMailSentBackBtn"/.test(h), 'bouton retour a la connexion');
  const a = h.indexOf('function authShowPanel(id){'); const lst = a < 0 ? '' : h.slice(a, h.indexOf('\n}\n', a));
  t(lst.indexOf("'authMailSent'") > 0 && lst.indexOf("'authPending'") > 0 && lst.indexOf("'authLoginForm'") > 0, 'authShowPanel connait le panneau');
  try {
    const sess = { data: { user: { id: 'u1' }, session: { access_token: 'x' } }, error: null };
    const nos = { data: { user: { id: 'u1' }, session: null }, error: null };
    let c = await runSignUp(h, nos); t(c.panels.length === 1 && c.panels[0] === 'authMailSent' && c.checks === 0 && c.errors.length === 0, 'sans session : ecran "Consultez votre boite mail", pas de verification de compte');
    c = await runSignUp(h, sess); t(c.panels.length === 0 && c.checks === 1 && c.errors.length === 0, 'avec session (comportement actuel) : inchange');
    c = await runSignUp(h, { data: { user: null, session: null }, error: { message: 'User already registered' } }); t(c.errors.length === 1 && c.panels.length === 0 && c.checks === 0, 'erreur : message d\'erreur, pas d\'ecran de confirmation');
    c = await runSignUp(h, nos, { noConsent: true }); t(c.errors.length === 1 && c.panels.length === 0, 'conditions non cochees : refus inchange');
    c = await runSignUp(h, nos, { pw: '123' }); t(c.errors.length === 1 && c.panels.length === 0, 'mot de passe trop court : refus inchange');
  } catch (e) { f.push('execution authSignUp : ' + e.message); }
  try {
    const fr = runI18n(h, 'fr'), en = runI18n(h, 'en'), es = runI18n(h, 'es');
    t(/boîte mail/.test(fr.t) && /confirmation/.test(fr.x) && /indésirables/.test(fr.x) && /connexion/.test(fr.b), 'texte francais');
    t(/Check your email/.test(en.t) && /confirmation/.test(en.x) && /spam/.test(en.x) && /login/.test(en.b), 'texte anglais');
    t(/correo electrónico/.test(es.t) && /confirmación/.test(es.x) && /no deseado/.test(es.x) && /inicio de sesión/.test(es.b), 'texte espagnol');
    t(fr.t !== en.t && en.t !== es.t && fr.x !== en.x && en.x !== es.x, 'trois langues distinctes');
  } catch (e) { f.push('script i18n : ' + e.message); }
  return f;
}
(async () => {
  const bad = []; const base = await checks(raw); base.forEach(n => bad.push('ECHEC : ' + n));
  const muts = [
    ['abandon de la redirection vers l\'ecran', h => h.replace("authShowPanel('authMailSent'); return; }", '}')],
    ['condition inversee (session)', h => h.replace('!res.data.session', 'res.data.session')],
    ['panneau retire de la liste', h => h.replace("'authPending','authMailSent',", "'authPending',")],
    ['panneau HTML renomme', h => h.replace('id="authMailSent" style', 'id="authMailSentX" style')],
    ['script de traduction retire', h => h.replace('<script id="auth-mailsent-i18n">', '<script id="x-i18n">')],
    ['texte espagnol vide', h => h.replace('Revise su correo electr\\u00f3nico', '')]
  ];
  let killed = 0;
  if (!bad.length) for (const [n, fn] of muts) {
    const m = fn(raw); if (m === raw) { bad.push('mutation inapplicable : ' + n); continue; }
    let fails; try { fails = await checks(m); } catch (e) { fails = ['exception']; }
    if (fails.length) killed++; else bad.push('mutation survivante : ' + n);
  }
  if (bad.length) { console.log(bad.join('\n')); console.log('inscription_confirmation : ECHEC'); process.exit(1); }
  console.log('inscription_confirmation : ' + (13) + ' verifications OK, ' + killed + '/' + muts.length + ' mutations detectees, 0 echec(s)');
})();
