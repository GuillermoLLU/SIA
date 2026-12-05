import { test } from 'node:test';
import assert from 'node:assert/strict';
import { pedir } from '../../../shared/pruebas/ayudantes.js';
import { crearCarga } from '../../compartido/carga.js';
import { servirRuta } from '../../compartido/pruebas/ayudantes.js';
import { rutaCancelarCarga } from '../rutas.js';

test('sin nada que cancelar: cancelled false', async (t) => {
  assert.deepEqual(await pedir(await servirRuta(t, rutaCancelarCarga(crearCarga())), 'POST'), { status: 200, body: { cancelled: false } });
});

test('con una descarga que se puede cancelar: la cancela una vez', async (t) => {
  const carga = crearCarga(), senal = carga.permitirCancelar(), url = await servirRuta(t, rutaCancelarCarga(carga));
  assert.deepEqual([await pedir(url, 'POST'), senal.aborted], [{ status: 200, body: { cancelled: true } }, true]);
});
