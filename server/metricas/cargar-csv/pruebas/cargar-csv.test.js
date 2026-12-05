import { test } from 'node:test';
import assert from 'node:assert/strict';
import { COLUMNAS_OBLIGATORIAS } from '../../compartido/constantes.js';
import { abrirMetricas } from '../../compartido/pruebas/ayudantes.js';
import { INCIDENCIA } from '../../compartido/pruebas/constantes.js';
import { cargarCsv } from '../cargar-csv.js';
import { abrirMirandoElAvance, csvDe, trozosDe, trozosQueCancelanAlAcabar, trozosQueCuentan } from './ayudantes.js';

test('una foto a mano pasa por las reglas de siempre; lo más reciente guardado no se pisa', async (t) => {
  const d = abrirMetricas(t);
  const primera = await cargarCsv(d, trozosDe(csvDe(INCIDENCIA)), 'issues.csv', 0);
  assert.deepEqual([primera.counts, primera.meta.file], [{ inserted: 1, updated: 0, unchanged: 0, kept: 0 }, 'issues.csv']);
  const antigua = { ...INCIDENCIA, STATUS: 'ASSIGNED', LASTMODIFIEDDATE: '2026-02-01 11:00:00.000' };
  assert.deepEqual((await cargarCsv(d, trozosDe(csvDe(antigua)), 'antiguo.csv', 0)).counts, { inserted: 0, updated: 0, unchanged: 0, kept: 1 });
  assert.deepEqual([d.repositorio.cuantas(), (await d.copia.leer()).meta.file], [1, 'antiguo.csv']);
});

test('el avance: lo leído en bytes de lo que mide el fichero, y luego el cálculo; al acabar, nada', async (t) => {
  const d = abrirMetricas(t), vistos = [], texto = csvDe(INCIDENCIA);
  const trozos = (async function* () { vistos.push({ ...d.carga.avance() }); yield texto; vistos.push({ ...d.carga.avance() }); })();
  await cargarCsv(d, trozos, 'issues.csv', Buffer.byteLength(texto));
  const total = Buffer.byteLength(texto);
  assert.deepEqual(vistos, [{ phase: 'download', done: 0, total, unit: 'bytes' }, { phase: 'download', done: total, total, unit: 'bytes' }]);
  assert.equal(d.carga.avance(), null);
});

test('rechaza lo que no es la consulta o no tiene filas, lo apunta y no deja nada a medias', async (t) => {
  const lineas = [], d = abrirMetricas(t, { registrar: (l) => lineas.push(l) });
  await assert.rejects(cargarCsv(d, trozosDe('a,b\n1,2\n'), 'x.csv', 0), (e) => e.status === 400);
  await assert.rejects(cargarCsv(d, trozosDe(`${COLUMNAS_OBLIGATORIAS.join(',')}\n`), 'vacio.csv', 0), (e) => e.status === 400 && e.message === 'Ese CSV no tiene filas.');
  assert.deepEqual([d.repositorio.cuantas(), lineas[1]], [0, '[sia] la carga del CSV «vacio.csv» no ha entrado: Ese CSV no tiene filas.']);
});

test('un CSV solo con incidencias de otros grupos no es un error, pero no guarda nada y sin datos del grupo no hay informe', async (t) => {
  const d = abrirMetricas(t);
  await assert.rejects(cargarCsv(d, trozosDe(csvDe({ ...INCIDENCIA, ASSIGNEDGROUP: 'OTRO' })), 'otro.csv', 0), (e) => e.status === 400 && /No hay incidencias del grupo/.test(e.message));
  assert.equal(d.repositorio.cuantas(), 0);
});

test('con otra carga en marcha: 409 y no lee nada', async (t) => {
  const d = abrirMetricas(t);
  d.carga.ocupar('otra');
  await assert.rejects(cargarCsv(d, trozosDe(csvDe(INCIDENCIA)), 'issues.csv', 0), (e) => e.status === 409 && e.message === 'Ya se está cargando: espera a que termine.');
  assert.equal(d.repositorio.cuantas(), 0);
});

test('cancelar a mitad de la lectura: no entra nada', async (t) => {
  const d = abrirMetricas(t);
  const trozos = (async function* () { yield csvDe(INCIDENCIA); d.carga.cancelar(); yield ''; })();
  await assert.rejects(cargarCsv(d, trozos, 'issues.csv', 0), (e) => e.cancelled === true && e.status === 409 && e.message === 'Cancelado: no ha entrado nada nuevo.');
  assert.deepEqual([d.repositorio.cuantas(), d.carga.avance()], [0, null]);
});

test('cancelar mientras espera el último trozo: no entra nada aunque ya los haya leído todos', async (t) => {
  const d = abrirMetricas(t);
  await assert.rejects(cargarCsv(d, trozosQueCancelanAlAcabar(d.carga, csvDe(INCIDENCIA)), 'issues.csv', 0), (e) => e.cancelled === true && e.status === 409);
  assert.deepEqual([d.repositorio.cuantas(), d.carga.avance()], [0, null]);
});

test('al cancelar deja de leer: no pide más trozos que el que ya venía', async (t) => {
  const d = abrirMetricas(t), trozos = trozosQueCuentan(d.carga, csvDe(INCIDENCIA));
  await assert.rejects(cargarCsv(d, trozos.lista, 'issues.csv', 0), (e) => e.cancelled === true);
  assert.equal(trozos.pedidos, 2);
});

test('mientras calcula, el avance cuenta lo que entra en el informe frente a todas las del grupo', async (t) => {
  const d = abrirMirandoElAvance(t);
  await cargarCsv(d, trozosDe(csvDe(INCIDENCIA)), 'issues.csv', 0);
  assert.deepEqual(d.vistos.filter((avance) => avance.phase === 'compute').at(-1), { phase: 'compute', done: 1, total: 1 });
});
