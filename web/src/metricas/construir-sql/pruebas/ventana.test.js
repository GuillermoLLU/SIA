import { test } from 'node:test';
import assert from 'node:assert/strict';
import { asentar } from '../../../ui/pruebas/ayudantes-dom.js';
import { conMarca } from '../../../ui/pruebas/ayudantes-marcas.js';
import { COPIADA, SIN_COPIAR } from '../constantes.js';
import { abrirLaConsulta, apretar, boton, conPortapapeles, pendiente, pieza, pulsar } from './ayudantes.js';
import { CONSULTA, MAL_PERIODO } from './constantes.js';

test('al abrir: la ventana con el foco y el periodo de este año hasta hoy, sin consulta, sin error y sin Copiar', (t) => {
  const { pedidas } = abrirLaConsulta(t, async () => ({ status: 200, body: { sql: CONSULTA } }));
  assert.deepEqual([document.querySelectorAll(conMarca('ventana-de-la-consulta')).length, document.activeElement === pieza('ventana-de-la-consulta')], [1, true]);
  assert.deepEqual([pieza('la-consulta').hidden, pieza('copiar-la-consulta').hidden, pieza('error-de-la-consulta').hidden, pedidas], [true, true, true, []]);
  assert.equal(boton('data-pick-day', 'to:3261600').classList.contains('mt-today'), true);
});

test('Construir pide la consulta del periodo con el botón apagado mientras va y la enseña con Copiar', async (t) => {
  const espera = pendiente();
  const { pedidas } = abrirLaConsulta(t, () => espera.cuando);
  pulsar(pieza('construir-la-consulta'), 1);
  await asentar();
  assert.deepEqual([pedidas, pieza('construir-la-consulta').disabled], [['?from=2026-01-01&to=2026-03-15'], true]);
  espera.soltar({ status: 200, body: { sql: CONSULTA } });
  await asentar();
  assert.deepEqual([pieza('la-consulta').textContent, pieza('la-consulta').hidden, pieza('copiar-la-consulta').hidden, pieza('error-de-la-consulta').hidden, pieza('construir-la-consulta').disabled], [CONSULTA, false, false, true, false]);
});

test('si el bridge no la construye, dice por qué, no enseña consulta y Construir vuelve a encenderse', async (t) => {
  abrirLaConsulta(t, async () => ({ status: 400, body: { error: MAL_PERIODO } }));
  pulsar(pieza('construir-la-consulta'), 1);
  await asentar();
  assert.deepEqual([pieza('error-de-la-consulta').textContent, pieza('error-de-la-consulta').hidden, pieza('la-consulta').hidden, pieza('copiar-la-consulta').hidden, pieza('construir-la-consulta').disabled], [MAL_PERIODO, false, true, true, false]);
});

test('con un doble clic en Construir se pide una sola vez, aunque la respuesta llegue antes del segundo clic', async (t) => {
  const { pedidas } = abrirLaConsulta(t, async () => ({ status: 200, body: { sql: CONSULTA } }));
  pulsar(pieza('construir-la-consulta'), 1);
  await asentar();
  pulsar(pieza('construir-la-consulta'), 2);
  await asentar();
  assert.deepEqual([pedidas.length, pieza('construir-la-consulta').disabled], [1, false]);
});

test('construir otra vez esconde el error de antes', async (t) => {
  const respuestas = [{ status: 400, body: { error: MAL_PERIODO } }, { status: 200, body: { sql: CONSULTA } }];
  abrirLaConsulta(t, async () => respuestas.shift());
  pulsar(pieza('construir-la-consulta'), 1);
  await asentar();
  pulsar(pieza('construir-la-consulta'), 1);
  await asentar();
  assert.deepEqual([pieza('error-de-la-consulta').hidden, pieza('la-consulta').hidden], [true, false]);
});

test('elegir un mes esconde la consulta, el error y Copiar, y la siguiente es la de ese periodo', async (t) => {
  const { pedidas } = abrirLaConsulta(t, async () => ({ status: 200, body: { sql: CONSULTA } }));
  pulsar(pieza('construir-la-consulta'), 1);
  await asentar();
  pulsar(boton('data-pick-month', 'from:73'), 1);
  assert.deepEqual([pieza('la-consulta').hidden, pieza('copiar-la-consulta').hidden, pieza('error-de-la-consulta').hidden], [true, true, true]);
  pulsar(pieza('construir-la-consulta'), 1);
  await asentar();
  assert.equal(pedidas[1], '?from=2026-02-01&to=2026-03-15');
});

test('tras elegir en un lado, ese lado enseña el mes elegido', (t) => {
  abrirLaConsulta(t, async () => ({ status: 200, body: { sql: CONSULTA } }));
  pulsar(boton('data-pick-month', 'to:73'), 1);
  assert.deepEqual([Boolean(boton('data-pick-day', 'to:3201120')), Boolean(boton('data-pick-day', 'to:3241440'))], [true, false]);
});

test('cambiar el periodo esconde el error de la consulta anterior', async (t) => {
  abrirLaConsulta(t, async () => ({ status: 400, body: { error: MAL_PERIODO } }));
  pulsar(pieza('construir-la-consulta'), 1);
  await asentar();
  pulsar(boton('data-pick-month', 'from:73'), 1);
  assert.equal(pieza('error-de-la-consulta').hidden, true);
});

test('el segundo clic de un doble clic en un mes elige ese mes entero', async (t) => {
  const { pedidas } = abrirLaConsulta(t, async () => ({ status: 200, body: { sql: CONSULTA } }));
  pulsar(boton('data-pick-month', 'to:73'), 2);
  pulsar(pieza('construir-la-consulta'), 1);
  await asentar();
  assert.equal(pedidas[0], '?from=2026-02-01&to=2026-02-28');
});

test('elegir un día fija ese extremo y el panel lo enseña', async (t) => {
  const { pedidas } = abrirLaConsulta(t, async () => ({ status: 200, body: { sql: CONSULTA } }));
  pulsar(boton('data-pick-day', 'to:3241440'), 1);
  pulsar(pieza('construir-la-consulta'), 1);
  await asentar();
  assert.deepEqual([pedidas[0], boton('data-pick-day', 'to:3241440').classList.contains('mt-edge')], ['?from=2026-01-01&to=2026-03-01', true]);
});

test('cambiar de año enseña el otro año sin tocar el periodo ni la consulta', async (t) => {
  const { pedidas } = abrirLaConsulta(t, async () => ({ status: 200, body: { sql: CONSULTA } }));
  pulsar(pieza('construir-la-consulta'), 1);
  await asentar();
  pulsar(boton('data-year', 'from:-1'), 1);
  assert.deepEqual([Boolean(boton('data-pick-month', 'from:60')), pieza('la-consulta').hidden], [true, false]);
  pulsar(pieza('construir-la-consulta'), 1);
  await asentar();
  assert.equal(pedidas[1], '?from=2026-01-01&to=2026-03-15');
});

test('un clic en el panel fuera de sus botones no cambia nada', async (t) => {
  const { pedidas } = abrirLaConsulta(t, async () => ({ status: 200, body: { sql: CONSULTA } }));
  pulsar(pieza('periodo-de-la-consulta'), 1);
  pulsar(pieza('construir-la-consulta'), 1);
  await asentar();
  assert.equal(pedidas[0], '?from=2026-01-01&to=2026-03-15');
});

test('Copiar copia la consulta y avisa; el segundo clic de un doble clic no copia otra vez', async (t) => {
  const copiadas = [];
  conPortapapeles(t, async (texto) => { copiadas.push(texto); });
  const { avisos } = abrirLaConsulta(t, async () => ({ status: 200, body: { sql: CONSULTA } }));
  pulsar(pieza('construir-la-consulta'), 1);
  await asentar();
  pulsar(pieza('copiar-la-consulta'), 1);
  pulsar(pieza('copiar-la-consulta'), 2);
  await asentar();
  assert.deepEqual([copiadas, avisos], [[CONSULTA], [COPIADA]]);
});

test('si el portapapeles no deja copiar, dice cómo hacerlo', async (t) => {
  conPortapapeles(t, async () => { throw new Error('denegado'); });
  const { avisos } = abrirLaConsulta(t, async () => ({ status: 200, body: { sql: CONSULTA } }));
  pulsar(pieza('construir-la-consulta'), 1);
  await asentar();
  pulsar(pieza('copiar-la-consulta'), 1);
  await asentar();
  assert.deepEqual(avisos, [SIN_COPIAR]);
});

test('apretar dentro de la ventana no la cierra; apretar en el fondo, sí', (t) => {
  abrirLaConsulta(t, async () => ({ status: 200, body: { sql: CONSULTA } }));
  const ventana = pieza('ventana-de-la-consulta');
  apretar(ventana);
  assert.equal(ventana.isConnected, true);
  apretar(ventana.parentElement);
  assert.equal(ventana.isConnected, false);
});
