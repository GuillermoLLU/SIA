import { test } from 'node:test';
import assert from 'node:assert/strict';
import { leerFoto } from '../ayudantes-foto.js';
import { ficheroCon } from './ayudantes.js';
import { FOTO } from './constantes.js';

test('leer la foto: la da entera; si no hay fichero, nada; si no es JSON, falla', async (t) => {
  assert.deepEqual(await leerFoto(ficheroCon(t, JSON.stringify(FOTO))), FOTO);
  assert.equal(await leerFoto(ficheroCon(t)), null);
  await assert.rejects(leerFoto(ficheroCon(t, '{roto')), SyntaxError);
});
