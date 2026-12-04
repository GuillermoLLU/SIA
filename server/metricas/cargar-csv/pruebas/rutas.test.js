import { test } from 'node:test';
import assert from 'node:assert/strict';
import { abrirMetricas, servirRuta } from '../../compartido/pruebas/ayudantes.js';
import { INCIDENCIA } from '../../compartido/pruebas/constantes.js';
import { rutaCargarCsv } from '../rutas.js';
import { csvDe, subir } from './ayudantes.js';

test('un .csv de la consulta: cuentas y meta del informe', async (t) => {
  const { status, body } = await subir(await servirRuta(t, rutaCargarCsv(abrirMetricas(t))), 'consulta ñ.csv', csvDe(INCIDENCIA));
  assert.deepEqual([status, body.counts, body.meta.file], [200, { inserted: 1, updated: 0, unchanged: 0, kept: 0 }, 'consulta ñ.csv']);
});

for (const [caso, nombre] of [['otra extensión', 'issues.txt'], ['sin nombre', '']]) {
  test(`un fichero con ${caso}: 400 y no se lee`, async (t) => {
    const d = abrirMetricas(t);
    assert.deepEqual(await subir(await servirRuta(t, rutaCargarCsv(d)), nombre, csvDe(INCIDENCIA)), { status: 400, body: { error: 'Elige un fichero .csv.' } });
    assert.equal(d.repositorio.cuantas(), 0);
  });
}

test('sin el parámetro name: 400', async (t) => {
  const respuesta = await fetch(await servirRuta(t, rutaCargarCsv(abrirMetricas(t))), { method: 'POST', body: 'x' });
  assert.deepEqual([respuesta.status, await respuesta.json()], [400, { error: 'Elige un fichero .csv.' }]);
});

test('un CSV que no es el de la consulta: 400 con lo que le falta', async (t) => {
  const { status, body } = await subir(await servirRuta(t, rutaCargarCsv(abrirMetricas(t))), 'x.csv', 'a,b\n1,2\n');
  assert.deepEqual([status, body.error.startsWith('La consulta de incidencias no trae INCIDENTNUMBER')], [400, true]);
});

test('vacío: 400, no tiene filas', async (t) => {
  assert.deepEqual(await subir(await servirRuta(t, rutaCargarCsv(abrirMetricas(t))), 'x.csv', ''), { status: 400, body: { error: 'Ese CSV no tiene filas.' } });
});
