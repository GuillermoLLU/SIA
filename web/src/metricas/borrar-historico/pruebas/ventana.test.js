import { test } from 'node:test';
import assert from 'node:assert/strict';
import { asentar } from '../../../ui/pruebas/ayudantes-dom.js';
import { CONFIRMADO, SIN_CONFIRMAR } from '../constantes.js';
import { apretar, avances, confirmar, enEspera, montarMetricas, pieza, pulsar } from './ayudantes.js';

test('al abrir: la ventana con el foco, Eliminar histórico apagado y la pista de encender el interruptor', (t) => {
  montarMetricas(t, {});
  assert.deepEqual([document.activeElement === pieza('ventana-del-borrado'), pieza('eliminar-el-historico').disabled, pieza('pista-del-borrado').textContent], [true, true, SIN_CONFIRMAR]);
});

test('encender el interruptor enciende Eliminar histórico y lo dice; apagarlo lo vuelve a apagar', (t) => {
  montarMetricas(t, {});
  confirmar(true);
  assert.deepEqual([pieza('eliminar-el-historico').disabled, pieza('pista-del-borrado').textContent], [false, CONFIRMADO]);
  confirmar(false);
  assert.deepEqual([pieza('eliminar-el-historico').disabled, pieza('pista-del-borrado').textContent], [true, SIN_CONFIRMAR]);
});

test('Eliminar histórico cierra la ventana, sube Métricas arriba del todo, la tapa con la capa y pide el borrado al bridge', async (t) => {
  const espera = enEspera();
  const { raiz, pedidas } = montarMetricas(t, { 'POST /api/metrics/clear': () => espera.cuando, 'GET /api/metrics/progress': avances() });
  raiz.scrollTop = 50;
  confirmar(true);
  pulsar(pieza('eliminar-el-historico'));
  await asentar();
  assert.deepEqual([Boolean(pieza('ventana-del-borrado')), raiz.classList.contains('mt-updating'), pieza('pagina-de-metricas').inert, Boolean(pieza('capa-del-borrado')), pedidas], [false, true, true, true, ['POST /api/metrics/clear']]);
  assert.deepEqual([pieza('porcentaje-del-borrado').textContent, raiz.scrollTop], ['0', 0]);
});

test('con dos clics seguidos en Eliminar histórico se borra una sola vez', async (t) => {
  const espera = enEspera();
  const { pedidas } = montarMetricas(t, { 'POST /api/metrics/clear': () => espera.cuando, 'GET /api/metrics/progress': avances() });
  confirmar(true);
  const eliminar = pieza('eliminar-el-historico');
  pulsar(eliminar);
  pulsar(eliminar);
  await asentar();
  assert.deepEqual(pedidas, ['POST /api/metrics/clear']);
});

test('la × cierra la ventana sin borrar nada', (t) => {
  const { pedidas } = montarMetricas(t, {});
  pulsar(pieza('cerrar-la-ventana-del-borrado'));
  assert.deepEqual([Boolean(pieza('ventana-del-borrado')), pedidas], [false, []]);
});

test('Cancelar cierra la ventana sin borrar nada, aunque el interruptor esté encendido', (t) => {
  const { pedidas } = montarMetricas(t, {});
  confirmar(true);
  pulsar(pieza('cancelar-el-borrado'));
  assert.deepEqual([Boolean(pieza('ventana-del-borrado')), pedidas], [false, []]);
});

test('apretar dentro y soltar fuera no la cierra; apretar en el fondo, sí', (t) => {
  montarMetricas(t, {});
  const ventana = pieza('ventana-del-borrado');
  apretar(ventana);
  assert.equal(ventana.isConnected, true);
  apretar(ventana.parentElement);
  assert.equal(ventana.isConnected, false);
});
