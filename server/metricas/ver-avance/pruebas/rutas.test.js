import { test } from 'node:test';
import assert from 'node:assert/strict';
import { pedir } from '../../../shared/pruebas/ayudantes.js';
import { crearCarga } from '../../compartido/carga.js';
import { servirRuta } from '../../compartido/pruebas/ayudantes.js';
import { rutaVerAvance } from '../rutas.js';

test('sin nada en marcha: progress null', async (t) => {
  assert.deepEqual(await pedir(await servirRuta(t, rutaVerAvance(crearCarga())), 'GET'), { status: 200, body: { progress: null } });
});

test('con una carga en marcha: por dónde va', async (t) => {
  const carga = crearCarga();
  carga.avanzar({ phase: 'download', done: 3, total: 10 });
  assert.deepEqual(await pedir(await servirRuta(t, rutaVerAvance(carga)), 'GET'), { status: 200, body: { progress: { phase: 'download', done: 3, total: 10 } } });
});
