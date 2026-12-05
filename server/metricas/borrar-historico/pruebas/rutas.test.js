import { test } from 'node:test';
import assert from 'node:assert/strict';
import { pedir } from '../../../shared/pruebas/ayudantes.js';
import { abrirMetricas, servirRuta } from '../../compartido/pruebas/ayudantes.js';
import { rutaBorrarHistorico } from '../rutas.js';

test('borra lo guardado en este ordenador', async (t) => {
  assert.deepEqual(await pedir(await servirRuta(t, rutaBorrarHistorico(abrirMetricas(t))), 'POST'), { status: 200, body: { cleared: true } });
});

test('con una carga en marcha: 409', async (t) => {
  const d = abrirMetricas(t);
  d.carga.ocupar('otra');
  assert.deepEqual(await pedir(await servirRuta(t, rutaBorrarHistorico(d)), 'POST'), { status: 409, body: { error: 'Hay una carga en marcha: espera a que termine.' } });
});
