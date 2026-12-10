import { test } from 'node:test';
import assert from 'node:assert/strict';
import { avanceDe, tarjetaHtml } from '../ayudantes-avance.js';
import { estimar } from '../ayudantes-estimacion.js';
import { FASES } from '../constantes.js';

test('las fases: preparar el conector, conectar, traer, recalcular y los tickets de Jira', () => {
  assert.deepEqual(FASES.map((x) => x.id), ['prepare', 'connect', 'download', 'compute', 'jira']);
});

test('sin avance aún, la primera fase con su detalle, el 0 % y sin saber cuánto queda', () => {
  assert.deepEqual(avanceDe(null, { elapsed: 0, faseMs: 0 }), { phase: 0, percent: 0, detail: 'Cargando el conector: la primera vez tras arrancar SIA puede tardar un poco.', left: 'Calculando cuánto queda…' });
});

test('preparar y conectar no dan cifras: la barra avanza con lo habitual y, si tarda mucho, sigue sin llegar al final', () => {
  assert.deepEqual([2000, 4000, 20000, 30000].map((ms) => avanceDe({ phase: 'prepare', done: 0, total: 0 }, { elapsed: ms, faseMs: ms }).percent), [3, 6, 24, 33]);
  assert.equal(avanceDe({ phase: 'connect', done: 0, total: 0 }, { elapsed: 8000, faseMs: 1000 }).detail, 'Si se abre el navegador, entra con tu cuenta de Inditex.');
});

test('traer: sin ninguna aún o en sus dos primeros segundos no hay ritmo; luego, lo que falta a su ritmo más lo habitual del recálculo y Jira', () => {
  assert.deepEqual(estimar({ phase: 'download', done: 0, total: 3000 }, 5000), { s: 50, known: false });
  assert.deepEqual(estimar({ phase: 'download', done: 10, total: 3000 }, 1999), { s: 53.001, known: false });
  assert.deepEqual(estimar({ phase: 'download', done: 1000, total: 3000 }, 20000), { s: 85, known: true });
});

test('traer sin nada que traer: solo el recálculo y Jira, y lo dice', () => {
  assert.deepEqual(estimar({ phase: 'download', done: 0, total: 0 }, 3000), { s: 45, known: true });
  assert.equal(avanceDe({ phase: 'download', done: 0, total: 0 }, { elapsed: 0, faseMs: 0 }).detail, 'Sin cambios desde la última actualización.');
});

test('recalcular: a su ritmo desde los dos segundos justos; hasta tenerlo, lo habitual menos lo que lleva, nunca menos de un poco', () => {
  assert.deepEqual(estimar({ phase: 'compute', done: 10, total: 100 }, 2000), { s: 28, known: true });
  assert.deepEqual(estimar({ phase: 'compute', done: 0, total: 85000 }, 1000), { s: 44, known: true });
  assert.deepEqual(estimar({ phase: 'compute', done: 0, total: 85000 }, 60000), { s: 15.25, known: true });
});

test('Jira no cuenta a su ritmo: lo habitual menos lo que lleva, nunca menos de un poco', () => {
  assert.deepEqual(estimar({ phase: 'jira', done: 999, total: 1000 }, 40000), { s: 1.5, known: false });
});

test('el caso de la captura (2095 de 3048 a los 107 s): lo que de verdad queda', () => {
  assert.deepEqual(avanceDe({ phase: 'download', done: 2095, total: 3048 }, { elapsed: 107000, faseMs: 100000 }), { phase: 2, percent: 54, detail: '2095 de 3048 incidencias', left: 'Quedan unos 2 min' });
});

test('Jira cuenta tickets; el resto, incidencias, con los miles separados', () => {
  assert.equal(avanceDe({ phase: 'jira', done: 200, total: 900 }, { elapsed: 60000, faseMs: 1000 }).detail, '200 de 900 tickets');
  assert.equal(avanceDe({ phase: 'compute', done: 12345, total: 85000 }, { elapsed: 1000, faseMs: 1000 }).detail, '12.345 de 85.000 incidencias');
});

test('sin cifras aún, el detalle dice que se prepara; con total y ninguna hecha, cuenta desde cero', () => {
  assert.equal(avanceDe({ phase: 'compute' }, { elapsed: 0, faseMs: 0 }).detail, 'Preparando…');
  assert.equal(avanceDe({ phase: 'compute', total: 100 }, { elapsed: 0, faseMs: 0 }).detail, '0 de 100 incidencias');
});

test('el porcentaje es de tiempo y nunca llega a 100 hasta acabar', () => {
  assert.equal(avanceDe({ phase: 'compute', done: 42500, total: 85000 }, { elapsed: 45000, faseMs: 15000 }).percent, 64);
  assert.equal(avanceDe({ phase: 'jira', done: 999, total: 1000 }, { elapsed: 80000, faseMs: 40000 }).percent, 98);
});

test('la tarjeta: el porcentaje, la barra, la fase con lo que queda, el detalle escapado y los pasos hechos, el de ahora y los que faltan', () => {
  const html = tarjetaHtml({ phase: 2, percent: 19, detail: '<15 de 30>', left: 'Quedan unos 40 s' });
  assert.match(html, /aria-valuenow="19" aria-label="Actualizando las métricas"/);
  assert.match(html, /<b data-marca="porcentaje-de-la-actualizacion">19<\/b><span>%<\/span>/);
  assert.match(html, /style="width:19%"/);
  assert.match(html, /<b data-marca="fase-de-la-actualizacion">Sincronizando nuevas y modificadas<\/b><span data-marca="queda-de-la-actualizacion">Quedan unos 40 s<\/span>/);
  assert.match(html, /data-marca="detalle-de-la-actualizacion">&lt;15 de 30&gt;<\/p>/);
  assert.deepEqual([...html.matchAll(/<li class="([^"]*)"><i><\/i>([^<]*)<\/li>/g)].map((x) => [x[1], x[2]]), [['mt-done', 'Preparar el conector de Snowflake'], ['mt-done', 'Conectar con Snowflake'], ['mt-now', 'Sincronizando nuevas y modificadas'], ['', 'Recalcular el informe'], ['', 'Traer los tickets de Jira']]);
});
