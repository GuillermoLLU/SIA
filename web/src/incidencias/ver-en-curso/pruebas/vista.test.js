import { test } from 'node:test';
import assert from 'node:assert/strict';
import { enCursoHtml } from '../ver-en-curso.js';
import { idsDe, issue, varias } from './ayudantes-puras.js';
import { AHORA } from './constantes.js';

test('la columna: En curso con cuántas hay y una fila por issue, en el orden en que le llegan', () => {
  const html = enCursoHtml([issue({ id: 'B' }), issue({ id: 'A' })], AHORA);
  assert.match(html, /^<section class="iss-card iss-col" data-list="doing" data-marca="en-curso">\s*<div class="iss-card-h"><h3>En curso<\/h3><span>2<\/span><\/div>\s*<div class="iss-items"><button class="iss-item" data-id="B">[^]*<\/button><button class="iss-item" data-id="A">[^]*<\/button><\/div>\s*<\/section>$/);
  assert.deepEqual([idsDe(html), html.match(/<span class="iss-when">([^<]*)<\/span>/g)], [['B', 'A'], ['<span class="iss-when">hace 2 h</span>', '<span class="iss-when">hace 2 h</span>']]);
});

test('enseña como mucho doce, aunque cuente todas', () => {
  const html = enCursoHtml(varias(13), AHORA);
  assert.deepEqual([idsDe(html).length, html.match(/<h3>En curso<\/h3><span>(\d+)<\/span>/)[1], idsDe(enCursoHtml(varias(12), AHORA)).length], [12, '13', 12]);
});

test('sin ninguna en curso, lo dice y anima a coger la siguiente', () => {
  assert.match(enCursoHtml([], AHORA), /<h3>En curso<\/h3><span>0<\/span><\/div>\s*<div class="iss-items"><p class="iss-empty">Nada en curso\. Coge la siguiente\.<\/p><\/div>/);
});
