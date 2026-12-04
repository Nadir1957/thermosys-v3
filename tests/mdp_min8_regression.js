// Regression : mot de passe 8 caracteres minimum (FR/EN/ES) + Resend dans la politique de confidentialite.
// Usage : node tests\mdp_min8_regression.js [chemin\vers\index.html]
const fs = require('fs'), path = require('path');
const file = process.argv[2] || path.join(__dirname, '..', 'dist', 'index.html');
const base = fs.readFileSync(file, 'utf8');
const cnt = (h, s) => h.split(s).length - 1;
function verifs(h) {
  const r = [];
  const add = (nom, ok) => r.push([nom, !!ok]);
  add('aucune regle "length < 6" restante', cnt(h, 'length < 6') === 0);
  add('regle inscription : password.length < 8', cnt(h, 'password.length < 8') === 1);
  add('regle nouveau mot de passe : p1.length < 8', cnt(h, 'p1.length < 8') === 1);
  add('aucun texte "6 characters/caracteres/caractères" restant', cnt(h, '6 characters') + cnt(h, '6 caractères') + cnt(h, '6 caracteres') + cnt(h, 'mínimo 6') === 0);
  add('placeholders inscription + nouveau mot de passe (8 characters min.)', cnt(h, 'placeholder="Password (8 characters min.)"') === 1 && cnt(h, 'placeholder="New password (8 characters min.)"') === 1);
  add('messages FR/EN/ES 8 caracteres (3 de chaque)', cnt(h, 'at least 8 characters') === 3 && cnt(h, 'au moins 8 caractères') === 3 && cnt(h, 'al menos 8 caracteres') === 3);
  add('Resend dans la politique EN', cnt(h, '• Resend (e-mail sending service)') === 1);
  add('Resend dans la politique FR', cnt(h, '• Resend (service d\'envoi d\'e-mails)') === 1);
  add('Resend dans la politique ES', cnt(h, '• Resend (servicio de envío de correos)') === 1);
  return r;
}
let bad = 0;
for (const [n, ok] of verifs(base)) { console.log((ok ? 'OK   ' : 'ECHEC ') + n); if (!ok) bad++; }
// mutations : chacune doit etre detectee
const muts = [
  ['retour a 6 (inscription)', h => h.replace('password.length < 8', 'password.length < 6')],
  ['retour a 6 (nouveau mdp)', h => h.replace('p1.length < 8', 'p1.length < 6')],
  ['placeholder 6', h => h.replace('Password (8 characters min.)', 'Password (6 characters min.)')],
  ['message ES 6', h => h.replace('al menos 8 caracteres', 'al menos 6 caracteres')],
  ['Resend retire EN', h => h.replace('• Resend (e-mail sending service)', '• X')],
  ['Resend retire FR', h => h.replace('• Resend (service d\'envoi d\'e-mails)', '• X')],
  ['Resend retire ES', h => h.replace('• Resend (servicio de envío de correos)', '• X')]
];
let mk = 0;
for (const [n, f] of muts) {
  const m = f(base);
  if (m === base) { console.log('MUTATION INAPPLICABLE : ' + n); bad++; continue; }
  const detected = verifs(m).some(x => !x[1]);
  console.log((detected ? 'OK   ' : 'ECHEC ') + 'mutation detectee : ' + n);
  if (!detected) bad++; else mk++;
}
console.log(bad === 0 ? 'TOUT EST OK (' + muts.length + '/' + muts.length + ' mutations detectees)' : 'ECHEC : ' + bad + ' probleme(s)');
process.exit(bad === 0 ? 0 : 1);
