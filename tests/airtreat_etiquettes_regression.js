// Thermosys - TRAITEMENT D AIR : les etiquettes des points du diagramme psychrometrique (E, R, M, L, S, ADP...) ne se chevauchent plus (placement automatique)
// Usage : node tests\airtreat_etiquettes_regression.js [dist\index.html]
'use strict';
var fs=require('fs'),path=require('path');
var f=process.argv[2]||path.join(__dirname,'..','dist','index.html');
var H=fs.readFileSync(f,'utf8').replace(/\r\n/g,'\n');
function cnt(h,x){return h.split(x).length-1;}
var NEW="    var boxes = [], inBox = function (b) { return b.x0 >= ml && b.x1 <= W - mr && b.y0 >= mt && b.y1 <= H - mb; }, hitBox = function (a, b) { return a.x0 < b.x1 && a.x1 > b.x0 && a.y0 < b.y1 && a.y1 > b.y0; };\n    named.forEach(function (n) { boxes.push({ x0: x(n[1].T) - 4, x1: x(n[1].T) + 4, y0: y(n[1].W) - 4, y1: y(n[1].W) + 4 }); });\n    named.forEach(function (n) {\n      var p = n[1], px = x(p.T), py = y(p.W), lw = 7 * String(n[0]).length + 2, best = null, k, j, c, tx, ty, x0, bx, ok;\n      var cand = [[5, -4, 'start'], [5, 12, 'start'], [-5, -4, 'end'], [-5, 12, 'end'], [0, -9, 'middle'], [0, 17, 'middle'], [11, -13, 'start'], [11, 19, 'start'], [-11, -13, 'end'], [-11, 19, 'end']];\n      for (k = 0; k < cand.length && !best; k++) {\n        c = cand[k]; tx = px + c[0]; ty = py + c[1]; x0 = c[2] === 'start' ? tx : (c[2] === 'end' ? tx - lw : tx - lw / 2);\n        bx = { x0: x0, x1: x0 + lw, y0: ty - 9, y1: ty + 2 }; ok = inBox(bx);\n        for (j = 0; ok && j < boxes.length; j++) { if (hitBox(bx, boxes[j])) { ok = false; } }\n        if (ok) { best = { c: c, tx: tx, ty: ty, bx: bx }; }\n      }\n      if (!best) { best = { c: cand[0], tx: px + 5, ty: py - 4, bx: { x0: px + 5, x1: px + 5 + lw, y0: py - 13, y1: py - 2 } }; }\n      boxes.push(best.bx);\n      s += '<circle cx=\"' + px + '\" cy=\"' + py + '\" r=\"3.2\" fill=\"' + pal.pt + '\"/><text x=\"' + best.tx + '\" y=\"' + best.ty + '\" font-size=\"10\" font-weight=\"700\" fill=\"' + pal.pt + '\" text-anchor=\"' + best.c[2] + '\">' + n[0] + '</text>';\n    });";
var OLD="    named.forEach(function (n) { var p = n[1]; s += '<circle cx=\"' + x(p.T) + '\" cy=\"' + y(p.W) + '\" r=\"3.2\" fill=\"' + pal.pt + '\"/><text x=\"' + (x(p.T) + 5) + '\" y=\"' + (y(p.W) - 4) + '\" font-size=\"10\" font-weight=\"700\" fill=\"' + pal.pt + '\">' + n[0] + '</text>'; });";
function mod(h){var a=h.indexOf('<script id="airtreat-module">');return h.slice(a,h.indexOf('</script>',a));}
function fails(h){var r=[],m=mod(h);
 if(cnt(m,NEW)!==1)r.push('placement des etiquettes absent ou en double dans le module traitement d air');
 if(cnt(h,OLD)!==0)r.push('ancien placement fixe encore present');
 ['text-anchor="\' + best.c[2] + \'"','hitBox(bx, boxes[j])','inBox(bx)'].forEach(function(x){if(cnt(m,x)<1)r.push('element manquant : '+x);});
 return r;}
var b=fails(H);if(b.length){console.log(b.map(function(x){return 'ECHEC : '+x;}).join('\n'));process.exit(1);}
var s=[];
if(fails(H.replace(NEW,OLD)).length===0)s.push('retour ancien');
if(fails(H.split(NEW).join('')).length===0)s.push('suppression');
if(fails(H.replace(NEW,NEW.replace('hitBox(bx, boxes[j])','false'))).length===0)s.push('collision ignoree');
if(fails(H.replace(NEW,NEW.replace('ok = inBox(bx)','ok = true'))).length===0)s.push('cadre ignore');
if(s.length){console.log('MUTATION NON DETECTEE : '+s.join(', '));process.exit(1);}
console.log('airtreat_etiquettes_regression : 7 verifications, 4 mutations detectees');
