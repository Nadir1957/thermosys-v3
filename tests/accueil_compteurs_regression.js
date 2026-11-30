// Test de non-regression : compteurs de l'accueil
const fs = require('fs'), path = require('path'); let ok = 0, ko = 0;
function t(n, c){ if (c) ok++; else { ko++; console.log('ECHEC : ' + n); } }
const h = fs.readFileSync(path.join(__dirname, '..', 'dist/index.html'), 'utf8');
t('compteur equipements = 78', h.indexOf('id="t_sc_prod">Equipements</div><div class="sc-v">78</div>') >= 0);
t('compteur constructeurs = 37', h.indexOf('id="t_sc_brands">Constructeurs</div><div class="sc-v">37</div>') >= 0);
t('plus de 80 / 38 sur les tuiles', h.indexOf('id="t_sc_prod">Equipements</div><div class="sc-v">80</div>') < 0 && h.indexOf('id="t_sc_brands">Constructeurs</div><div class="sc-v">38</div>') < 0);
console.log('accueil_compteurs_regression : ' + ok + ' OK, ' + ko + ' echec(s)'); process.exit(ko ? 1 : 0);
