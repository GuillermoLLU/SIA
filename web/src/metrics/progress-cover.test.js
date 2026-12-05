import { test } from 'node:test';
import assert from 'node:assert/strict';
import { capaEnHora, de, pasosDe, pieza, pulsar } from './pruebas/ayudantes-capa.js';

test('la primera pintura: el 0 %, la primera fase con su detalle, sus pasos y Cancelar a la vista', (t) => {
  const capa = capaEnHora(t, 0, () => {});
  capa.tick();
  assert.deepEqual([capa.el.dataset.marca, de(capa, 'porcentaje-de-la-actualizacion'), de(capa, 'fase-de-la-actualizacion'), de(capa, 'queda-de-la-actualizacion'), de(capa, 'detalle-de-la-actualizacion'), pieza(capa, 'cancelar-la-actualizacion').hidden, pasosDe(capa)],
    ['capa-de-la-actualizacion', '0', 'Preparar el conector de Snowflake', 'Calculando cuánto queda…', 'Cargando el conector: la primera vez tras arrancar SIA puede tardar un poco.', false, ['mt-now', '', '', '', '']]);
});

test('al recalcular, se pone al día sobre la misma tarjeta: el porcentaje desde que se abre, la fase desde que llega, y sin Cancelar', (t) => {
  const capa = capaEnHora(t, 5000, () => {});
  capa.tick();
  const barra = pieza(capa, 'barra-de-la-actualizacion');
  capa.set({ phase: 'compute', done: 10, total: 100 });
  t.mock.timers.tick(2000);
  capa.tick();
  assert.deepEqual([pieza(capa, 'barra-de-la-actualizacion') === barra, de(capa, 'porcentaje-de-la-actualizacion'), barra.style.width, pieza(capa, 'tarjeta-de-la-actualizacion').getAttribute('aria-valuenow'), de(capa, 'fase-de-la-actualizacion'), de(capa, 'queda-de-la-actualizacion'), de(capa, 'detalle-de-la-actualizacion'), pieza(capa, 'cancelar-la-actualizacion').hidden, pasosDe(capa)],
    [true, '6', '6%', '6', 'Recalcular el informe', 'Quedan unos 30 s', '10 de 100 incidencias', true, ['mt-done', 'mt-done', 'mt-done', 'mt-now', '']]);
});

test('la barra no retrocede aunque lo que queda crezca, y un avance vacío no borra el último', (t) => {
  const capa = capaEnHora(t, 0, () => {});
  capa.set({ phase: 'compute', done: 50, total: 100 });
  t.mock.timers.tick(2000);
  capa.tick();
  assert.equal(de(capa, 'porcentaje-de-la-actualizacion'), '14');
  capa.set({ phase: 'compute', done: 50, total: 100000 });
  capa.set(null);
  t.mock.timers.tick(100);
  capa.tick();
  assert.deepEqual([de(capa, 'porcentaje-de-la-actualizacion'), de(capa, 'detalle-de-la-actualizacion')], ['14', '50 de 100.000 incidencias']);
});

test('Cancelar se apaga, dice «Cancelando…» y avisa; un clic en otra parte de la capa no', (t) => {
  const cancelaciones = [];
  const capa = capaEnHora(t, 0, () => cancelaciones.push('cancelar'));
  capa.tick();
  pulsar(pieza(capa, 'tarjeta-de-la-actualizacion'));
  assert.deepEqual(cancelaciones, []);
  const cancelar = pieza(capa, 'cancelar-la-actualizacion');
  pulsar(cancelar);
  assert.deepEqual([cancelar.disabled, cancelar.textContent, cancelaciones], [true, 'Cancelando…', ['cancelar']]);
});

test('al acabar: el 100 %, que abre los datos nuevos, hecho, y todos los pasos hechos menos el último', (t) => {
  const capa = capaEnHora(t, 0, () => {});
  capa.tick();
  capa.finish();
  assert.deepEqual([de(capa, 'porcentaje-de-la-actualizacion'), de(capa, 'detalle-de-la-actualizacion'), de(capa, 'queda-de-la-actualizacion'), de(capa, 'fase-de-la-actualizacion'), pasosDe(capa)],
    ['100', 'Abriendo las métricas con los datos nuevos…', 'Hecho', 'Traer los tickets de Jira', ['mt-done', 'mt-done', 'mt-done', 'mt-done', 'mt-now']]);
});
