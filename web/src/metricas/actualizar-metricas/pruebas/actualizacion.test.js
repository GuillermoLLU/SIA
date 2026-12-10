import { test } from 'node:test';
import assert from 'node:assert/strict';
import { asentar } from '../../../ui/pruebas/ayudantes-dom.js';
import { avances, clavesDe, enEspera, montarMetricas, pasar, pieza, respondeCon } from './ayudantes.js';
import { CUENTAS, DATOS, DATOS_SIN_JIRA, JIRA, MILES, NO_SE_LEEN, PERIODO, SIN_CAMBIOS, SIN_USUARIO } from './constantes.js';

test('primero comprueba que se llega a Snowflake; luego deja el botón ocupado, tapa Métricas con la capa y pide la actualización sin periodo', async (t) => {
  const espera = enEspera();
  const { raiz, pedidas, sucesos, actualizar } = montarMetricas(t, { 'GET /api/metrics/ready': respondeCon(200, { ok: true }), 'POST /api/metrics/update': espera.respuesta, 'GET /api/metrics/progress': avances(null) });
  actualizar();
  await asentar();
  assert.deepEqual(pedidas, [{ clave: 'GET /api/metrics/ready', cuerpo: undefined }, { clave: 'POST /api/metrics/update', cuerpo: undefined }]);
  assert.deepEqual([sucesos, raiz.classList.contains('mt-updating'), pieza('pagina-de-metricas').inert, pieza('globo-de-metricas').inert, pieza('cancelar-la-actualizacion').hidden, pieza('porcentaje-de-la-actualizacion').textContent], [[['empezar']], true, true, true, false, '0']);
});

test('con el periodo de la primera carga, lo manda al bridge', async (t) => {
  const { pedidas, actualizar } = montarMetricas(t, { 'GET /api/metrics/ready': respondeCon(200, { ok: true }), 'POST /api/metrics/update': enEspera().respuesta, 'GET /api/metrics/progress': avances(null) });
  actualizar(PERIODO);
  await asentar();
  assert.deepEqual(JSON.parse(pedidas[1].cuerpo), PERIODO);
});

test('mientras actualiza, pregunta el avance cada 400 ms y la capa enseña su fase, su detalle y sus pasos', async (t) => {
  const { pedidas, actualizar } = montarMetricas(t, { 'GET /api/metrics/ready': respondeCon(200, { ok: true }), 'POST /api/metrics/update': enEspera().respuesta, 'GET /api/metrics/progress': avances({ phase: 'download', done: 10, total: 100 }) });
  actualizar();
  await asentar();
  await pasar(t, 399);
  assert.equal(clavesDe(pedidas).includes('GET /api/metrics/progress'), false);
  await pasar(t, 1);
  await pasar(t, 200);
  assert.deepEqual([pieza('fase-de-la-actualizacion').textContent, pieza('detalle-de-la-actualizacion').textContent, [...pieza('pasos-de-la-actualizacion').children].map((li) => li.className)], ['Sincronizando nuevas y modificadas', '10 de 100 incidencias', ['mt-done', 'mt-done', 'mt-now', '', '']]);
});

test('al acabar: el 100 %, un momento después abre los datos nuevos, quita la capa, avisa con las cuentas y lo que dice Jira, y deja de preguntar el avance', async (t) => {
  const espera = enEspera();
  const { raiz, pedidas, sucesos, actualizar } = montarMetricas(t, { 'GET /api/metrics/ready': respondeCon(200, { ok: true }), 'POST /api/metrics/update': espera.respuesta, 'GET /api/metrics/progress': avances(null), 'GET /api/metrics': respondeCon(200, { data: DATOS }) });
  actualizar();
  await asentar();
  espera.soltar({ status: 200, body: { counts: CUENTAS } });
  await asentar();
  assert.deepEqual([pieza('porcentaje-de-la-actualizacion').textContent, pieza('fase-de-la-actualizacion').textContent, pieza('detalle-de-la-actualizacion').textContent, pieza('queda-de-la-actualizacion').textContent, sucesos], ['100', 'Traer los tickets de Jira', 'Abriendo las métricas con los datos nuevos…', 'Hecho', [['empezar']]]);
  await pasar(t, 449);
  assert.deepEqual(sucesos, [['empezar']]);
  await pasar(t, 1);
  assert.deepEqual([sucesos, Boolean(pieza('capa-de-la-actualizacion')), raiz.classList.contains('mt-updating'), pieza('pagina-de-metricas').inert], [[['empezar'], ['abrir', DATOS], ['aviso', `Informe actualizado: 2 nuevas y 1 actualizadas. Jira: ${JIRA}`]], false, false, false]);
  const preguntas = pedidas.length;
  await pasar(t, 2000);
  assert.equal(pedidas.length, preguntas);
});

test('sin cambios, lo dice; sin nada de Jira, no lo nombra', async (t) => {
  const { sucesos, actualizar } = montarMetricas(t, { 'GET /api/metrics/ready': respondeCon(200, { ok: true }), 'POST /api/metrics/update': respondeCon(200, { counts: SIN_CAMBIOS }), 'GET /api/metrics/progress': avances(null), 'GET /api/metrics': respondeCon(200, { data: DATOS_SIN_JIRA }) });
  actualizar();
  await asentar();
  await pasar(t, 450);
  assert.deepEqual(sucesos.at(-1), ['aviso', 'Informe actualizado: sin cambios desde la última vez.']);
});

test('si la base sigue vacía, abre Métricas sin datos y lo dice sin fallar', async (t) => {
  const { sucesos, actualizar } = montarMetricas(t, { 'GET /api/metrics/ready': respondeCon(200, { ok: true }), 'POST /api/metrics/update': respondeCon(200, { counts: SIN_CAMBIOS }), 'GET /api/metrics/progress': avances(null), 'GET /api/metrics': respondeCon(200, { data: null }) });
  actualizar(PERIODO);
  await asentar();
  await pasar(t, 450);
  assert.deepEqual(sucesos, [['empezar'], ['abrir', null], ['aviso', 'Informe actualizado: sin cambios desde la última vez.']]);
});

test('las cuentas van con los miles separados', async (t) => {
  const { sucesos, actualizar } = montarMetricas(t, { 'GET /api/metrics/ready': respondeCon(200, { ok: true }), 'POST /api/metrics/update': respondeCon(200, { counts: MILES }), 'GET /api/metrics/progress': avances(null), 'GET /api/metrics': respondeCon(200, { data: DATOS_SIN_JIRA }) });
  actualizar();
  await asentar();
  await pasar(t, 450);
  assert.deepEqual(sucesos.at(-1), ['aviso', 'Informe actualizado: 1234 nuevas y 56.789 actualizadas.']);
});

test('mientras está en curso, pedirla otra vez no hace nada; al acabar, sí', async (t) => {
  const { pedidas, actualizar } = montarMetricas(t, { 'GET /api/metrics/ready': respondeCon(200, { ok: true }), 'POST /api/metrics/update': respondeCon(200, { counts: SIN_CAMBIOS }), 'GET /api/metrics/progress': avances(null), 'GET /api/metrics': respondeCon(200, { data: DATOS }) });
  actualizar();
  actualizar();
  await asentar();
  await pasar(t, 450);
  assert.deepEqual(clavesDe(pedidas), ['GET /api/metrics/ready', 'POST /api/metrics/update', 'GET /api/metrics']);
  actualizar();
  await asentar();
  assert.equal(clavesDe(pedidas).filter((clave) => clave === 'GET /api/metrics/ready').length, 2);
});

test('si el bridge no actualiza: quita la capa, deja el botón libre y dice por qué', async (t) => {
  const { raiz, sucesos, actualizar } = montarMetricas(t, { 'GET /api/metrics/ready': respondeCon(200, { ok: true }), 'POST /api/metrics/update': respondeCon(400, { error: SIN_USUARIO }), 'GET /api/metrics/progress': avances(null) });
  actualizar();
  await asentar();
  assert.deepEqual([sucesos, Boolean(pieza('capa-de-la-actualizacion')), raiz.classList.contains('mt-updating'), pieza('pagina-de-metricas').inert], [[['empezar'], ['soltar'], ['aviso', SIN_USUARIO]], false, false, false]);
});

test('si no se pueden leer los datos nuevos, quita la capa, deja el botón libre y lo dice', async (t) => {
  const { sucesos, actualizar } = montarMetricas(t, { 'GET /api/metrics/ready': respondeCon(200, { ok: true }), 'POST /api/metrics/update': respondeCon(200, { counts: CUENTAS }), 'GET /api/metrics/progress': avances(null), 'GET /api/metrics': respondeCon(500, { error: NO_SE_LEEN }) });
  actualizar();
  await asentar();
  assert.deepEqual([sucesos, Boolean(pieza('capa-de-la-actualizacion'))], [[['empezar'], ['soltar'], ['aviso', NO_SE_LEEN]], false]);
});
