import { test } from 'node:test';
import assert from 'node:assert/strict';
import { avanceDe, tarjetaHtml } from '../ayudantes-avance.js';
import { CALCULANDO } from '../../compartido/constantes.js';

test('sin avance aún: el 0 % y calculando cuánto queda', () => {
  assert.deepEqual(avanceDe(null, { elapsed: 0, faseMs: 0 }), { percent: 0, left: CALCULANDO });
});

test('sin avance aún, al rato: lo que suele tardar menos lo que lleva, sin saber cuánto queda', () => {
  assert.deepEqual(avanceDe(null, { elapsed: 3000, faseMs: 3000 }), { percent: 60, left: CALCULANDO });
});

test('con su ritmo: el porcentaje es lo que lleva frente a lo que lleva más lo que queda', () => {
  assert.deepEqual(avanceDe({ phase: 'clear', done: 10, total: 100 }, { elapsed: 2000, faseMs: 2000 }), { percent: 10, left: 'Quedan unos 20 s' });
});

test('el porcentaje se redondea hacia abajo', () => {
  assert.equal(avanceDe({ phase: 'clear', done: 10, total: 100 }, { elapsed: 3000, faseMs: 2000 }).percent, 14);
});

test('nunca llega al 100 % mientras borra', () => {
  assert.equal(avanceDe({ phase: 'clear', done: 100, total: 100 }, { elapsed: 5000, faseMs: 5000 }).percent, 99);
});

test('la tarjeta: el porcentaje, la barra, la fase con lo que queda, el detalle vacío y su paso en curso', () => {
  const html = tarjetaHtml({ percent: 19, left: 'Quedan unos 40 s' });
  assert.match(html, /aria-valuenow="19"/);
  assert.match(html, /data-marca="porcentaje-del-borrado">19</);
  assert.match(html, /width:19%/);
  assert.match(html, /data-marca="fase-del-borrado">Borrar lo guardado en este ordenador</);
  assert.match(html, /data-marca="queda-del-borrado">Quedan unos 40 s</);
  assert.match(html, /data-marca="detalle-del-borrado"></);
  assert.match(html, /<li class="mt-now"><i><\/i>Borrar lo guardado en este ordenador<\/li>/);
});
