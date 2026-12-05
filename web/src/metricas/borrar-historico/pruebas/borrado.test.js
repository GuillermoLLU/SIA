import { test } from 'node:test';
import assert from 'node:assert/strict';
import { asentar } from '../../../ui/pruebas/ayudantes-dom.js';
import { AVISO } from '../constantes.js';
import { avances, confirmar, enEspera, montarMetricas, pasar, pieza, pulsar, respondeCon } from './ayudantes.js';
import { EN_MARCHA } from './constantes.js';

test('mientras borra, pregunta el avance cada 400 ms y la capa lo enseña, con el ritmo desde que llega el primero', async (t) => {
  const espera = enEspera();
  const { pedidas } = montarMetricas(t, { 'POST /api/metrics/clear': () => espera.cuando, 'GET /api/metrics/progress': avances({ phase: 'clear', done: 10, total: 100 }) });
  confirmar(true);
  pulsar(pieza('eliminar-el-historico'));
  await asentar();
  await pasar(t, 399);
  assert.equal(pedidas.filter((clave) => clave === 'GET /api/metrics/progress').length, 0);
  await pasar(t, 1);
  await pasar(t, 2000);
  assert.equal(pedidas.filter((clave) => clave === 'GET /api/metrics/progress').length, 6);
  assert.equal(pieza('queda-del-borrado').textContent, 'Quedan unos 20 s');
});

test('si no llega el avance, la capa sigue con el último que llegó', async (t) => {
  const espera = enEspera();
  montarMetricas(t, { 'POST /api/metrics/clear': () => espera.cuando, 'GET /api/metrics/progress': avances({ phase: 'clear', done: 10, total: 100 }, new TypeError('Failed to fetch')) });
  confirmar(true);
  pulsar(pieza('eliminar-el-historico'));
  await asentar();
  await pasar(t, 400);
  await pasar(t, 2000);
  await pasar(t, 200);
  assert.equal(pieza('queda-del-borrado').textContent, 'Quedan unos 20 s');
});

test('al acabar: vacía Métricas, avisa, quita la capa y deja de preguntar el avance', async (t) => {
  const espera = enEspera();
  const { raiz, pedidas, sucesos } = montarMetricas(t, { 'POST /api/metrics/clear': () => espera.cuando, 'GET /api/metrics/progress': avances() });
  confirmar(true);
  pulsar(pieza('eliminar-el-historico'));
  await asentar();
  espera.soltar({ status: 200, body: { cleared: true } });
  await asentar();
  assert.deepEqual([sucesos, Boolean(pieza('capa-del-borrado')), raiz.classList.contains('mt-updating'), pieza('pagina-de-metricas').inert], [[['vaciar'], ['aviso', AVISO]], false, false, false]);
  const preguntas = pedidas.length;
  await pasar(t, 2000);
  assert.equal(pedidas.length, preguntas);
});

test('si el bridge no borra, dice por qué, quita la capa y deja usar Métricas sin vaciarla', async (t) => {
  const { raiz, sucesos } = montarMetricas(t, { 'POST /api/metrics/clear': respondeCon(409, { error: EN_MARCHA }), 'GET /api/metrics/progress': avances() });
  confirmar(true);
  pulsar(pieza('eliminar-el-historico'));
  await asentar();
  assert.deepEqual([sucesos, Boolean(pieza('capa-del-borrado')), raiz.classList.contains('mt-updating'), pieza('pagina-de-metricas').inert], [[['aviso', EN_MARCHA]], false, false, false]);
});
