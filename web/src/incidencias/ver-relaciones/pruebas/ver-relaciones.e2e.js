import { test } from 'node:test';
import assert from 'node:assert/strict';
import { abrirSia } from '../../../ui/pruebas/ayudantes-e2e.js';
import { conMarca } from '../../../ui/pruebas/ayudantes-marcas.js';
import { E2E } from '../../../ui/pruebas/constantes.js';
import { conFoto } from './ayudantes-e2e.js';
import { QUIEN_MIRA } from './constantes-e2e.js';

test('Relaciones: en una de mi mesa, cómo va la recurrencia, los antecedentes y «Buscar relaciones»', E2E, async (t) => {
  const { pagina, errores } = await abrirSia(t, { usuario: QUIEN_MIRA, entorno: conFoto });
  await pagina.click('[data-list="doing"] [data-id="INC1"]');
  await pagina.click('[data-wtab="related"]');
  await pagina.waitForSelector(conMarca('familia'));
  assert.deepEqual([await pagina.isVisible(conMarca('buscar-relaciones')), await pagina.isVisible(conMarca('grupo')), errores], [true, false, []]);
});
