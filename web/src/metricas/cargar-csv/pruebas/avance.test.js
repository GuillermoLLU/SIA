import { test } from 'node:test';
import assert from 'node:assert/strict';
import { avanceDe, tarjetaHtml } from '../ayudantes-avance.js';
import { estimar, quedaTexto } from '../ayudantes-estimacion.js';
import { MEGA } from './constantes.js';

test('sin total al leer, quedan las fases de detrás; con cifras y su ritmo asentado, lo que falta a ese ritmo', () => {
  assert.deepEqual(estimar({}, 0), { s: 35, known: true });
  assert.deepEqual(estimar({ phase: 'download', done: 50 * MEGA, total: 100 * MEGA, unit: 'bytes' }, 10000), { s: 45, known: true });
  assert.deepEqual(estimar({ phase: 'compute', done: 10, total: 100 }, 2000), { s: 18, known: true });
});

test('con el ritmo aún sin asentar, lo habitual de la fase; al recalcular sin cifras, se sabe; al leer, no', () => {
  assert.deepEqual(estimar({ phase: 'download', done: 50 * MEGA, total: 100 * MEGA }, 1999), { s: 38.001, known: false });
  assert.deepEqual(estimar({ phase: 'compute' }, 1000), { s: 34, known: true });
  assert.deepEqual(estimar({ phase: 'compute' }, 60000), { s: 5.25, known: true });
});

test('lo que queda, en palabras: casi, segundos de cinco en cinco, un minuto o varios', () => {
  assert.deepEqual([9.9, 10, 59, 60, 89, 90, 150].map(quedaTexto), ['Casi está', 'Quedan unos 10 s', 'Quedan unos 60 s', 'Queda un minuto, más o menos', 'Queda un minuto, más o menos', 'Quedan unos 2 min', 'Quedan unos 3 min']);
});

test('sin avance aún, la primera fase y su detalle de siempre', () => {
  assert.deepEqual(avanceDe(null, { elapsed: 0, phaseMs: 0 }), { phase: 0, percent: 0, detail: 'Sin cambios desde la última actualización.', left: 'Quedan unos 35 s' });
});

test('leyendo, los MB leídos de los que tiene el fichero, o solo los leídos si no se sabe el tamaño', () => {
  assert.deepEqual(avanceDe({ phase: 'download', done: 50 * MEGA, total: 100 * MEGA, unit: 'bytes' }, { elapsed: 10000, phaseMs: 10000 }), { phase: 0, percent: 18, detail: '50 MB de 100 MB', left: 'Quedan unos 45 s' });
  assert.equal(avanceDe({ phase: 'download', done: 3 * MEGA, unit: 'bytes' }, { elapsed: 1000, phaseMs: 1000 }).detail, '3 MB leídos');
});

test('recalculando, cuántas de cuántas incidencias; sin cifras aún, que se prepara', () => {
  assert.deepEqual(avanceDe({ phase: 'compute', done: 1234, total: 5000 }, { elapsed: 4000, phaseMs: 3000 }), { phase: 1, percent: 30, detail: '1234 de 5000 incidencias', left: 'Casi está' });
  assert.deepEqual(avanceDe({ phase: 'compute' }, { elapsed: 1000, phaseMs: 1000 }), { phase: 1, percent: 2, detail: 'Preparando…', left: 'Quedan unos 35 s' });
  assert.equal(avanceDe({ phase: 'compute', total: 7 }, { elapsed: 1000, phaseMs: 1000 }).detail, '0 de 7 incidencias');
});

test('leyendo con tamaño y sin ritmo aún, se calcula cuánto queda', () => {
  assert.equal(avanceDe({ phase: 'download', done: 0, total: 100, unit: 'bytes' }, { elapsed: 500, phaseMs: 500 }).left, 'Calculando cuánto queda…');
});

test('el porcentaje nunca llega a 100 mientras trabaja', () => {
  assert.equal(avanceDe({ phase: 'compute', done: 99, total: 100 }, { elapsed: 1e9, phaseMs: 1e9 }).percent, 99);
  assert.equal(avanceDe({ phase: 'compute', done: 100, total: 100 }, { elapsed: 5000, phaseMs: 5000 }).percent, 99);
});

test('la tarjeta: el porcentaje, la fase con lo que queda, el detalle y los pasos hechos, el de ahora y los que faltan', () => {
  const h = tarjetaHtml({ phase: 1, percent: 42, detail: '<5 de 9>', left: 'Casi está' });
  assert.match(h, /aria-valuenow="42" aria-label="Actualizando las métricas"/);
  assert.match(h, /<p class="mt-load-eyebrow">Actualizando las métricas<\/p>/);
  assert.match(h, /<div class="mt-load-figure"><b data-marca="porcentaje-de-la-carga">42<\/b><span>%<\/span><\/div>/);
  assert.match(h, /<i style="width:42%"><\/i>/);
  assert.match(h, /<div class="mt-load-now"><b data-marca="fase-de-la-carga">Recalcular el informe<\/b><span data-marca="queda-de-la-carga">Casi está<\/span><\/div>/);
  assert.match(h, /<p class="mt-load-detail" data-marca="detalle-de-la-carga">&lt;5 de 9&gt;<\/p>/);
  assert.match(h, /<li class="mt-done"><i><\/i>Leer el CSV y guardar sus incidencias<\/li><li class="mt-now"><i><\/i>Recalcular el informe<\/li>/);
  assert.match(tarjetaHtml({ phase: 0, percent: 1, detail: '', left: '' }), /<li class="mt-now"><i><\/i>Leer el CSV y guardar sus incidencias<\/li><li class=""><i><\/i>Recalcular el informe<\/li>/);
  assert.match(h, /<p class="mt-load-note">Mientras tanto, las métricas no se pueden usar: al acabar se abren con los datos nuevos.<\/p>/);
});
