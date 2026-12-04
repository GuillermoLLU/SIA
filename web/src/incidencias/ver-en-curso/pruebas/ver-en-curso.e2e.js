import { test } from 'node:test';
import assert from 'node:assert/strict';
import { abrirSia } from '../../../ui/pruebas/ayudantes-e2e.js';
import { conMarca } from '../../../ui/pruebas/ayudantes-marcas.js';
import { E2E } from '../../../ui/pruebas/constantes.js';
import { conFoto, filas } from './ayudantes-e2e.js';
import { QUIEN_MIRA } from './constantes-e2e.js';

test('En curso: en la mesa, una fila por cada issue tuya en curso', E2E, async (t) => {
  const { pagina, errores } = await abrirSia(t, { usuario: QUIEN_MIRA, entorno: conFoto });
  await pagina.waitForSelector(conMarca('en-curso'));
  assert.deepEqual([await filas(pagina), errores], [['INC1'], []]);
});
