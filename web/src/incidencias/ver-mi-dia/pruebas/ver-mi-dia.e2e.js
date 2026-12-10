import { test } from 'node:test';
import assert from 'node:assert/strict';
import { abrirSia } from '../../../ui/pruebas/ayudantes-e2e.js';
import { conMarca } from '../../../ui/pruebas/ayudantes-marcas.js';
import { E2E } from '../../../ui/pruebas/constantes.js';
import { conFoto, loQueLleva } from './ayudantes-e2e.js';
import { QUIEN_MIRA } from './constantes-e2e.js';

test('Mi día: en la mesa, la tarjeta Hoy con la fecha de los datos y el botón de coger la siguiente', E2E, async (t) => {
  const { pagina, errores } = await abrirSia(t, { usuario: QUIEN_MIRA, entorno: conFoto });
  await pagina.waitForSelector(conMarca('mi-dia'));
  assert.deepEqual([await loQueLleva(pagina), errores], [[true, true], []]);
});
