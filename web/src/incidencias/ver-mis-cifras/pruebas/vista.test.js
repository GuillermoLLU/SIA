import { test } from 'node:test';
import assert from 'node:assert/strict';
import { cifrasHtml } from '../ver-mis-cifras.js';
import { cifrasDe, historico } from './ayudantes-puras.js';

test('las cinco cifras, en orden, cada una con su nombre, su valor y su explicación, también al pasar el ratón', () => {
  assert.deepEqual(cifrasDe(cifrasHtml(historico(), 7)), [
    ['cogidas-por-semana', 'media de las últimas 2 semanas', 'Cogidas por semana', '4.5', 'media de las últimas 2 semanas'],
    ['cogidas-a-tiempo', 'críticas en 15 min, altas en 2 h', 'Cogidas a tiempo', '80 %', 'críticas en 15 min, altas en 2 h'],
    ['tiempo-en-coger', 'desde que entra la issue', 'Tiempo medio en coger', '2 h', 'desde que entra la issue'],
    ['tiempo-de-resolucion', 'cuando se resuelva desde SIA', 'Tiempo típico de resolución', '—', 'cuando se resuelva desde SIA'],
    ['cola', 'sin coger, de lo que puedes llevar', 'Cola', '7', 'sin coger, de lo que puedes llevar'],
  ]);
  assert.match(cifrasHtml(historico(), 7), /^<div class="iss-kpis" data-marca="mis-cifras">\s*<div class="iss-kpi"[^]*<\/div>\s*<\/div>$/);
});

test('sin nada medido: cero por semana, rayas en lo que no se mide, ninguna semana y la cola vacía', () => {
  const cifras = cifrasDe(cifrasHtml(historico({ perWeek: 0, onTimePct: null, avgPickMin: null, weeks: [] }), 0));
  assert.deepEqual(cifras.map((c) => c[3]), ['0', '—', '—', '—', '0']);
  assert.equal(cifras[0][1], 'media de las últimas 0 semanas');
});

test('muchas semanas y una cola grande van tal cual', () => {
  const cifras = cifrasDe(cifrasHtml(historico({ weeks: Array(52).fill({ sga: 0, sisu: 0 }), perWeek: 1234 }), 99999));
  assert.deepEqual([cifras[0][1], cifras[0][3], cifras[4][3]], ['media de las últimas 52 semanas', '1234', '99999']);
});

test('lo que viene del bridge se escapa al pintarlo', () => {
  assert.deepEqual(cifrasDe(cifrasHtml(historico({ perWeek: '<b>' }), '"1"')).map((c) => c[3]).filter((v, i) => i === 0 || i === 4), ['&lt;b&gt;', '&quot;1&quot;']);
});
