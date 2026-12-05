import { test } from 'node:test';
import assert from 'node:assert/strict';
import { resueltasHtml } from '../ver-resueltas.js';
import { idsDe, issue, varias } from './ayudantes-puras.js';

test('la columna: Resueltas recientes con cuántas hay y una fila por issue, en el orden en que le llegan', () => {
  const html = resueltasHtml([issue({ id: 'B' }), issue({ id: 'A' })]);
  assert.match(html, /^<section class="iss-card iss-col" data-list="resolved" data-marca="resueltas">\s*<div class="iss-card-h"><h3>Resueltas recientes<\/h3><span>2<\/span><\/div>\s*<div class="iss-items"><button class="iss-item" data-id="B">[^]*<\/button><button class="iss-item" data-id="A">[^]*<\/button><\/div>\s*<\/section>$/);
  assert.deepEqual(idsDe(html), ['B', 'A']);
});

test('enseña como mucho doce, aunque cuente todas', () => {
  const html = resueltasHtml(varias(13));
  assert.deepEqual([idsDe(html).length, html.match(/<h3>Resueltas recientes<\/h3><span>(\d+)<\/span>/)[1], idsDe(resueltasHtml(varias(12))).length], [12, '13', 12]);
});

test('sin ninguna resuelta, lo dice', () => {
  assert.match(resueltasHtml([]), /<h3>Resueltas recientes<\/h3><span>0<\/span><\/div>\s*<div class="iss-items"><p class="iss-empty">Aún no hay resueltas\.<\/p><\/div>/);
});
