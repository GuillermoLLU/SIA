import { test } from 'node:test';
import assert from 'node:assert/strict';
import { asentar } from '../../../ui/pruebas/ayudantes-dom.js';
import { anotarElFoco, apretar, avances, enEspera, enOrden, fallaLaRed, montarMetricas, pieza, pulsar, respondeCon } from './ayudantes.js';
import { FUERA_DE_LA_VPN, SIN_USUARIO } from './constantes.js';

test('fuera de la VPN: el aviso de la red tapa Métricas, sin capa de avance ni botón ocupado, con el foco en Reintentar', async (t) => {
  const { raiz, pedidas, sucesos, actualizar } = montarMetricas(t, { 'GET /api/metrics/ready': respondeCon(503, FUERA_DE_LA_VPN) });
  const foco = anotarElFoco(t);
  actualizar();
  await asentar();
  const reintentar = pieza('aviso-de-red-de-la-actualizacion').querySelector('[data-net-retry]');
  assert.deepEqual([pedidas.length, sucesos, Boolean(pieza('capa-de-la-actualizacion')), raiz.classList.contains('mt-updating'), pieza('pagina-de-metricas').inert, document.activeElement === reintentar, foco, raiz.lastElementChild === pieza('aviso-de-red-de-la-actualizacion')], [1, [], false, true, true, true, [{ preventScroll: true }], true]);
});

test('apretar en el fondo del aviso lo cierra y deja usar Métricas; apretar o pulsar dentro de la tarjeta, no', async (t) => {
  const { raiz, actualizar } = montarMetricas(t, { 'GET /api/metrics/ready': respondeCon(503, FUERA_DE_LA_VPN) });
  actualizar();
  await asentar();
  apretar(pieza('aviso-de-red-de-la-actualizacion').firstElementChild);
  pulsar(pieza('aviso-de-red-de-la-actualizacion').firstElementChild);
  assert.equal(Boolean(pieza('aviso-de-red-de-la-actualizacion')), true);
  apretar(pieza('aviso-de-red-de-la-actualizacion'));
  assert.deepEqual([Boolean(pieza('aviso-de-red-de-la-actualizacion')), raiz.classList.contains('mt-updating'), pieza('pagina-de-metricas').inert], [false, false, false]);
});

test('apretar dentro de la tarjeta y soltar en el fondo, como al seleccionar su texto y pasarse, no cierra el aviso', async (t) => {
  const { actualizar } = montarMetricas(t, { 'GET /api/metrics/ready': respondeCon(503, FUERA_DE_LA_VPN) });
  actualizar();
  await asentar();
  apretar(pieza('aviso-de-red-de-la-actualizacion').firstElementChild);
  pulsar(pieza('aviso-de-red-de-la-actualizacion'));
  assert.equal(Boolean(pieza('aviso-de-red-de-la-actualizacion')), true);
});

test('Reintentar se apaga y vuelve a comprobar; si sigue faltando, el aviso se sacude y se queda solo uno', async (t) => {
  const { pedidas, actualizar } = montarMetricas(t, { 'GET /api/metrics/ready': respondeCon(503, FUERA_DE_LA_VPN) });
  actualizar();
  await asentar();
  const boton = pieza('aviso-de-red-de-la-actualizacion').querySelector('[data-net-retry]');
  pulsar(boton);
  assert.deepEqual([boton.disabled, boton.textContent], [true, 'Comprobando…']);
  await asentar();
  assert.deepEqual([pedidas.length, document.querySelectorAll('[data-marca="aviso-de-red-de-la-actualizacion"]').length, pieza('aviso-de-red-de-la-actualizacion').firstElementChild.classList.contains('bad'), pieza('aviso-de-red-de-la-actualizacion').querySelector('[data-net-retry]').disabled], [2, 1, true, false]);
});

test('si al reintentar ya se llega, quita el aviso y actualiza con el mismo periodo', async (t) => {
  const { pedidas, sucesos, actualizar } = montarMetricas(t, { 'GET /api/metrics/ready': enOrden({ status: 503, body: FUERA_DE_LA_VPN }, { status: 200, body: { ok: true } }), 'POST /api/metrics/update': enEspera().respuesta, 'GET /api/metrics/progress': avances(null) });
  actualizar({ from: '2025-01-01', to: '2025-12-31' });
  await asentar();
  pulsar(pieza('aviso-de-red-de-la-actualizacion').querySelector('[data-net-retry]'));
  await asentar();
  assert.deepEqual([Boolean(pieza('aviso-de-red-de-la-actualizacion')), Boolean(pieza('capa-de-la-actualizacion')), sucesos, JSON.parse(pedidas[2].cuerpo)], [false, true, [['empezar']], { from: '2025-01-01', to: '2025-12-31' }]);
});

test('mientras reintenta, pedir la actualización otra vez no hace nada', async (t) => {
  const espera = enEspera();
  const { pedidas, actualizar } = montarMetricas(t, { 'GET /api/metrics/ready': [...respondeCon(503, FUERA_DE_LA_VPN), () => espera.cuando] });
  actualizar();
  await asentar();
  pulsar(pieza('aviso-de-red-de-la-actualizacion').querySelector('[data-net-retry]'));
  actualizar();
  await asentar();
  assert.equal(pedidas.length, 2);
});

test('si la actualización falla por la red del cliente: quita la capa, deja el botón libre y enseña el aviso de la red', async (t) => {
  const { sucesos, actualizar } = montarMetricas(t, { 'GET /api/metrics/ready': respondeCon(200, { ok: true }), 'POST /api/metrics/update': respondeCon(503, { error: 'Faltan los certificados.', code: 'certs' }), 'GET /api/metrics/progress': avances(null) });
  actualizar();
  await asentar();
  assert.deepEqual([sucesos, Boolean(pieza('capa-de-la-actualizacion')), Boolean(pieza('aviso-de-red-de-la-actualizacion')), pieza('pagina-de-metricas').inert], [[['empezar'], ['soltar']], false, true, true]);
});

test('otro fallo al comprobar: lo dice, sin aviso de la red ni capa, y quita el aviso que hubiera', async (t) => {
  const { raiz, sucesos, actualizar } = montarMetricas(t, { 'GET /api/metrics/ready': enOrden({ status: 503, body: FUERA_DE_LA_VPN }, { status: 400, body: { error: SIN_USUARIO } }) });
  actualizar();
  await asentar();
  pulsar(pieza('aviso-de-red-de-la-actualizacion').querySelector('[data-net-retry]'));
  await asentar();
  assert.deepEqual([sucesos, Boolean(pieza('aviso-de-red-de-la-actualizacion')), raiz.classList.contains('mt-updating'), pieza('pagina-de-metricas').inert], [[['aviso', SIN_USUARIO]], false, false, false]);
});

test('si no se llega al bridge al comprobar, lo dice, sin aviso de la red ni capa', async (t) => {
  const { sucesos, actualizar } = montarMetricas(t, { 'GET /api/metrics/ready': fallaLaRed() });
  actualizar();
  await asentar();
  assert.deepEqual([sucesos, Boolean(pieza('aviso-de-red-de-la-actualizacion')), Boolean(pieza('capa-de-la-actualizacion'))], [[['aviso', 'Failed to fetch']], false, false]);
});
