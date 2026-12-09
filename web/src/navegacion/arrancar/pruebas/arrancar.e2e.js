import { test } from 'node:test';
import assert from 'node:assert/strict';
import { abrirSia } from '../../../ui/pruebas/ayudantes-e2e.js';
import { E2E } from '../../../ui/pruebas/constantes.js';
import { DE_TODO } from './constantes-e2e.js';

test('abriendo en la mesa, las barras entran ya, sin esperar a la portada del Chat', E2E, async (t) => {
  const { pagina, errores } = await abrirSia(t, { usuario: DE_TODO });
  await pagina.waitForFunction(() => document.body.classList.contains('ready') && !document.body.classList.contains('booting'));
  assert.deepEqual(errores, []);
});
