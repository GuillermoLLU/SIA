import { test } from 'node:test';
import assert from 'node:assert/strict';
import { abrirSia } from '../../../ui/pruebas/ayudantes-e2e.js';
import { conMarca } from '../../../ui/pruebas/ayudantes-marcas.js';
import { E2E } from '../../../ui/pruebas/constantes.js';
import { cifras, conFoto } from './ayudantes-e2e.js';
import { QUIEN_MIRA } from './constantes-e2e.js';

test('Mis cifras: arriba de la mesa, las cinco, en su orden', E2E, async (t) => {
  const { pagina, errores } = await abrirSia(t, { usuario: QUIEN_MIRA, entorno: conFoto });
  await pagina.waitForSelector(conMarca('mis-cifras'));
  assert.deepEqual([await cifras(pagina), errores], [['cogidas-por-semana', 'cogidas-a-tiempo', 'tiempo-en-coger', 'tiempo-de-resolucion', 'cola'], []]);
});
