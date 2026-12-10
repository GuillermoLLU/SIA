import { test } from 'node:test';
import assert from 'node:assert/strict';
import { asentar } from '../../../ui/pruebas/ayudantes-dom.js';
import { CANCELADO, CANCELANDO, CANCELAR } from '../constantes.js';
import { avances, elegir, enEspera, fichero, hastaQueSeCorte, montarMetricas, pasar, pieza, pulsar, recargando, respondeCon, subidaQueSePuedeCortar } from './ayudantes.js';
import { CONTENIDO, CUENTAS, MEGA, NO_SE_LEEN, SIN_FILAS } from './constantes.js';

test('Cargar CSV cierra la ventana, tapa Métricas con la capa y sube el fichero tal cual, como CSV', async (t) => {
  const espera = enEspera();
  const { raiz, pedidas } = montarMetricas(t, { 'POST /api/metrics/csv': () => espera.cuando, 'GET /api/metrics/progress': avances() }, recargando);
  const archivo = fichero('consulta 1.csv', CONTENIDO);
  elegir(archivo);
  pulsar(pieza('cargar-el-csv'));
  await asentar();
  assert.deepEqual([Boolean(pieza('ventana-del-csv')), raiz.classList.contains('mt-updating'), pieza('pagina-de-metricas').inert, Boolean(pieza('capa-de-la-carga')), pieza('cancelar-la-carga').hidden], [false, true, true, true, false]);
  assert.deepEqual(pedidas, [{ clave: 'POST /api/metrics/csv?name=consulta%201.csv', cuerpo: archivo, tipo: 'text/csv' }]);
  assert.equal(pieza('porcentaje-de-la-carga').textContent, '0');
});

test('mientras sube, pregunta el avance cada 400 ms y la capa lo enseña, con la barra al ritmo del tiempo', async (t) => {
  const { pedidas } = montarMetricas(t, { 'POST /api/metrics/csv': () => enEspera().cuando, 'GET /api/metrics/progress': avances({ phase: 'download', done: 50 * MEGA, total: 100 * MEGA, unit: 'bytes' }) }, recargando);
  elegir(fichero('consulta.csv', CONTENIDO));
  pulsar(pieza('cargar-el-csv'));
  await pasar(t, 399);
  assert.equal(pedidas.length, 1);
  await pasar(t, 1);
  await pasar(t, 200);
  assert.deepEqual([pedidas[1].clave, pieza('detalle-de-la-carga').textContent, pieza('porcentaje-de-la-carga').textContent], ['GET /api/metrics/progress', '50 MB de 100 MB', '1']);
});

test('al pasar a recalcular ya no se puede cancelar', async (t) => {
  montarMetricas(t, { 'POST /api/metrics/csv': () => enEspera().cuando, 'GET /api/metrics/progress': avances({ phase: 'compute', done: 1, total: 2 }) }, recargando);
  elegir(fichero('consulta.csv', CONTENIDO));
  pulsar(pieza('cargar-el-csv'));
  await pasar(t, 400);
  await pasar(t, 200);
  assert.deepEqual([pieza('cancelar-la-carga').hidden, pieza('fase-de-la-carga').textContent], [true, 'Recalcular el informe']);
});

test('mientras sigue en la misma fase, su ritmo cuenta desde que empezó', async (t) => {
  montarMetricas(t, { 'POST /api/metrics/csv': () => enEspera().cuando, 'GET /api/metrics/progress': avances({ phase: 'compute', done: 10, total: 100 }, { phase: 'compute', done: 20, total: 100 }) }, recargando);
  elegir(fichero('consulta.csv', CONTENIDO));
  pulsar(pieza('cargar-el-csv'));
  await pasar(t, 400);
  await pasar(t, 400);
  await pasar(t, 1800);
  assert.equal(pieza('queda-de-la-carga').textContent, 'Casi está');
});

test('si no llega el avance, la capa sigue con el último que llegó', async (t) => {
  montarMetricas(t, { 'POST /api/metrics/csv': () => enEspera().cuando, 'GET /api/metrics/progress': avances({ phase: 'download', done: 50 * MEGA, total: 100 * MEGA, unit: 'bytes' }, new TypeError('Failed to fetch')) }, recargando);
  elegir(fichero('consulta.csv', CONTENIDO));
  pulsar(pieza('cargar-el-csv'));
  await pasar(t, 400);
  await pasar(t, 400);
  await pasar(t, 200);
  assert.equal(pieza('detalle-de-la-carga').textContent, '50 MB de 100 MB');
});

test('la barra nunca vuelve atrás aunque el tiempo estimado crezca', async (t) => {
  montarMetricas(t, { 'POST /api/metrics/csv': () => enEspera().cuando, 'GET /api/metrics/progress': avances(null, { phase: 'download', done: 1, total: 100 * MEGA, unit: 'bytes' }) }, recargando);
  elegir(fichero('consulta.csv', CONTENIDO));
  pulsar(pieza('cargar-el-csv'));
  await pasar(t, 400);
  const antes = Number(pieza('porcentaje-de-la-carga').textContent);
  await pasar(t, 400);
  assert.equal(Number(pieza('porcentaje-de-la-carga').textContent) >= antes, true);
});

test('al acabar: el 100 %, un momento después abre los datos nuevos, avisa con las cuentas y quita la capa; deja de preguntar el avance', async (t) => {
  const espera = enEspera();
  const { raiz, pedidas, sucesos } = montarMetricas(t, { 'POST /api/metrics/csv': () => espera.cuando, 'GET /api/metrics/progress': avances() }, recargando);
  elegir(fichero('consulta.csv', CONTENIDO));
  pulsar(pieza('cargar-el-csv'));
  await asentar();
  espera.soltar({ status: 200, body: { meta: {}, counts: CUENTAS } });
  await asentar();
  assert.deepEqual([pieza('porcentaje-de-la-carga').textContent, pieza('detalle-de-la-carga').textContent, raiz.classList.contains('mt-updating'), sucesos], ['100', 'Abriendo las métricas con los datos nuevos…', false, []]);
  const alAcabar = pedidas.length;
  await pasar(t, 449);
  assert.deepEqual([sucesos, pedidas.length, pieza('porcentaje-de-la-carga').textContent], [[], alAcabar, '100']);
  await pasar(t, 1);
  assert.deepEqual(sucesos, [['cargar'], ['aviso', 'CSV cargado: 2 nuevas y 1 actualizadas.']]);
  const preguntas = pedidas.length;
  await pasar(t, 2000);
  assert.deepEqual([Boolean(pieza('capa-de-la-carga')), pieza('pagina-de-metricas').inert, pedidas.length], [false, false, preguntas]);
});

test('si el bridge no lo carga, dice por qué, quita la capa y deja usar Métricas; no abre nada', async (t) => {
  const { raiz, sucesos } = montarMetricas(t, { 'POST /api/metrics/csv': respondeCon(400, { error: SIN_FILAS }), 'GET /api/metrics/progress': avances() }, recargando);
  elegir(fichero('vacio.csv', ''));
  pulsar(pieza('cargar-el-csv'));
  await asentar();
  assert.deepEqual([sucesos, Boolean(pieza('capa-de-la-carga')), pieza('pagina-de-metricas').inert, raiz.classList.contains('mt-updating')], [[['aviso', SIN_FILAS]], false, false, false]);
});

test('Cancelar se apaga, corta la subida en el navegador, se lo pide al bridge y avisa de que no ha entrado nada', async (t) => {
  const { pedidas, sucesos } = montarMetricas(t, { 'POST /api/metrics/csv': hastaQueSeCorte, 'POST /api/metrics/cancel': respondeCon(200, { cancelled: true }), 'GET /api/metrics/progress': avances() }, recargando);
  elegir(fichero('consulta.csv', CONTENIDO));
  pulsar(pieza('cargar-el-csv'));
  await asentar();
  const boton = pieza('cancelar-la-carga');
  pulsar(boton);
  assert.deepEqual([boton.disabled, boton.textContent], [true, CANCELANDO]);
  await asentar();
  assert.deepEqual([pedidas.map((p) => p.clave).includes('POST /api/metrics/cancel'), sucesos, Boolean(pieza('capa-de-la-carga'))], [true, [['aviso', CANCELADO]], false]);
});

test('si el bridge ya no puede cancelar, la subida sigue: Cancelar vuelve a estar a mano y al acabar avisa de lo cargado, no de cancelado', async (t) => {
  const espera = enEspera();
  const { sucesos } = montarMetricas(t, { 'POST /api/metrics/csv': subidaQueSePuedeCortar(espera), 'POST /api/metrics/cancel': respondeCon(200, { cancelled: false }), 'GET /api/metrics/progress': avances() }, recargando);
  elegir(fichero('consulta.csv', CONTENIDO));
  pulsar(pieza('cargar-el-csv'));
  await asentar();
  const boton = pieza('cancelar-la-carga');
  pulsar(boton);
  await asentar();
  assert.deepEqual([boton.disabled, boton.textContent, sucesos], [false, CANCELAR, []]);
  espera.soltar({ status: 200, body: { meta: {}, counts: CUENTAS } });
  await asentar();
  await pasar(t, 450);
  assert.deepEqual(sucesos, [['cargar'], ['aviso', 'CSV cargado: 2 nuevas y 1 actualizadas.']]);
});

test('si no se llega al bridge para cancelar, la subida sigue y Cancelar vuelve a estar a mano', async (t) => {
  const espera = enEspera();
  const { sucesos } = montarMetricas(t, { 'POST /api/metrics/csv': subidaQueSePuedeCortar(espera), 'POST /api/metrics/cancel': async () => { throw new TypeError('Failed to fetch'); }, 'GET /api/metrics/progress': avances() }, recargando);
  elegir(fichero('consulta.csv', CONTENIDO));
  pulsar(pieza('cargar-el-csv'));
  await asentar();
  const boton = pieza('cancelar-la-carga');
  pulsar(boton);
  await asentar();
  assert.deepEqual([boton.disabled, boton.textContent, sucesos, Boolean(pieza('capa-de-la-carga'))], [false, CANCELAR, [], true]);
  espera.soltar({ status: 200, body: { meta: {}, counts: CUENTAS } });
  await asentar();
  await pasar(t, 450);
  assert.deepEqual(sucesos, [['cargar'], ['aviso', 'CSV cargado: 2 nuevas y 1 actualizadas.']]);
});

test('un clic en la capa que no es Cancelar no cancela', async (t) => {
  const { pedidas } = montarMetricas(t, { 'POST /api/metrics/csv': () => enEspera().cuando, 'GET /api/metrics/progress': avances() }, recargando);
  elegir(fichero('consulta.csv', CONTENIDO));
  pulsar(pieza('cargar-el-csv'));
  await asentar();
  pulsar(pieza('capa-de-la-carga'));
  await asentar();
  assert.deepEqual([pedidas.length, pieza('cancelar-la-carga').disabled], [1, false]);
});

test('si no se pueden leer los datos nuevos, lo dice y quita la capa', async (t) => {
  const { sucesos } = montarMetricas(t, { 'POST /api/metrics/csv': respondeCon(200, { meta: {}, counts: CUENTAS }), 'GET /api/metrics/progress': avances() }, async () => { throw new Error(NO_SE_LEEN); });
  elegir(fichero('consulta.csv', CONTENIDO));
  pulsar(pieza('cargar-el-csv'));
  await asentar();
  await pasar(t, 450);
  assert.deepEqual([sucesos, Boolean(pieza('capa-de-la-carga')), pieza('pagina-de-metricas').inert], [[['aviso', NO_SE_LEEN]], false, false]);
});
