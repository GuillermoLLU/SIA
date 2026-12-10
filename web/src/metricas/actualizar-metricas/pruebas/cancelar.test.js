import { test } from 'node:test';
import assert from 'node:assert/strict';
import { asentar } from '../../../ui/pruebas/ayudantes-dom.js';
import { avances, clavesDe, enEspera, fallaLaRed, montarMetricas, pasar, pieza, pulsar, respondeCon } from './ayudantes.js';
import { CANCELADO } from './constantes.js';

test('Cancelar se apaga y se lo pide al bridge; si cancela, la actualización acaba diciendo que no ha entrado nada', async (t) => {
  const espera = enEspera();
  const { pedidas, sucesos, actualizar } = montarMetricas(t, { 'GET /api/metrics/ready': respondeCon(200, { ok: true }), 'POST /api/metrics/update': espera.respuesta, 'GET /api/metrics/progress': avances(null), 'POST /api/metrics/cancel': respondeCon(200, { cancelled: true }) });
  actualizar();
  await asentar();
  const boton = pieza('cancelar-la-actualizacion');
  pulsar(boton);
  assert.deepEqual([boton.disabled, boton.textContent], [true, 'Cancelando…']);
  await asentar();
  assert.deepEqual([clavesDe(pedidas).includes('POST /api/metrics/cancel'), boton.disabled, boton.textContent], [true, true, 'Cancelando…']);
  espera.soltar({ status: 409, body: { error: CANCELADO } });
  await asentar();
  assert.deepEqual([sucesos, Boolean(pieza('capa-de-la-actualizacion'))], [[['empezar'], ['soltar'], ['aviso', CANCELADO]], false]);
});

test('si el bridge ya no puede cancelar, Cancelar vuelve a estar a mano y la actualización sigue', async (t) => {
  const { sucesos, actualizar } = montarMetricas(t, { 'GET /api/metrics/ready': respondeCon(200, { ok: true }), 'POST /api/metrics/update': enEspera().respuesta, 'GET /api/metrics/progress': avances(null), 'POST /api/metrics/cancel': respondeCon(200, { cancelled: false }) });
  actualizar();
  await asentar();
  const boton = pieza('cancelar-la-actualizacion');
  pulsar(boton);
  await asentar();
  assert.deepEqual([boton.disabled, boton.textContent, sucesos, Boolean(pieza('capa-de-la-actualizacion'))], [false, 'Cancelar', [['empezar']], true]);
});

test('si no se llega al bridge para cancelar, Cancelar vuelve a estar a mano', async (t) => {
  const { actualizar } = montarMetricas(t, { 'GET /api/metrics/ready': respondeCon(200, { ok: true }), 'POST /api/metrics/update': enEspera().respuesta, 'GET /api/metrics/progress': avances(null), 'POST /api/metrics/cancel': fallaLaRed() });
  actualizar();
  await asentar();
  const boton = pieza('cancelar-la-actualizacion');
  pulsar(boton);
  await asentar();
  assert.deepEqual([boton.disabled, boton.textContent], [false, 'Cancelar']);
});

test('al recalcular ya no se puede cancelar', async (t) => {
  const { actualizar } = montarMetricas(t, { 'GET /api/metrics/ready': respondeCon(200, { ok: true }), 'POST /api/metrics/update': enEspera().respuesta, 'GET /api/metrics/progress': avances({ phase: 'compute', done: 1, total: 2 }) });
  actualizar();
  await asentar();
  await pasar(t, 400);
  await pasar(t, 200);
  assert.deepEqual([pieza('cancelar-la-actualizacion').hidden, pieza('fase-de-la-actualizacion').textContent], [true, 'Recalcular el informe']);
});

test('un clic en la capa que no es Cancelar no cancela', async (t) => {
  const { pedidas, actualizar } = montarMetricas(t, { 'GET /api/metrics/ready': respondeCon(200, { ok: true }), 'POST /api/metrics/update': enEspera().respuesta, 'GET /api/metrics/progress': avances(null) });
  actualizar();
  await asentar();
  pulsar(pieza('capa-de-la-actualizacion'));
  await asentar();
  assert.deepEqual([pedidas.length, pieza('cancelar-la-actualizacion').disabled], [2, false]);
});
