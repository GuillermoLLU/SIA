import { test } from 'node:test';
import assert from 'node:assert/strict';
import { crearCandado } from '../candado.js';
import { rutaEstado } from '../estado.js';
import { pedir, servir } from '../../../shared/pruebas/ayudantes.js';
import { candadoConPin, configFalsa } from './ayudantes.js';

test('sin PIN: ni PIN ni candado echado, y el largo de la puerta', async (t) => {
  const url = await servir(t, rutaEstado(crearCandado(configFalsa())));
  assert.deepEqual(await pedir(url, 'GET'), { status: 200, body: { hasKey: false, locked: false, len: 4 } });
});

test('con PIN y echado', async (t) => {
  const { candado } = candadoConPin('1234', { echado: true });
  const url = await servir(t, rutaEstado(candado));
  assert.deepEqual(await pedir(url, 'GET'), { status: 200, body: { hasKey: true, locked: true, len: 4 } });
});

test('solo responde a GET', async (t) => {
  const url = await servir(t, rutaEstado(crearCandado(configFalsa())));
  assert.deepEqual(await pedir(url, 'POST'), { status: 404, body: { error: 'no encontrado' } });
});
