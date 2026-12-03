import { test } from 'node:test';
import assert from 'node:assert/strict';
import { abrirSia } from '../../../ui/pruebas/ayudantes-e2e.js';
import { conMarca } from '../../../ui/pruebas/ayudantes-marcas.js';
import { E2E } from '../../../ui/pruebas/constantes.js';
import { conFoto, cuantasEn } from './ayudantes-e2e.js';
import { DEL_CENTRO, ENLAZADAS, QUIEN_MIRA } from './constantes-e2e.js';

test('Las relacionadas de la issue: en su pestaña salen sus enlazadas de Remedy y las otras abiertas de su centro', E2E, async (t) => {
  const { pagina, errores } = await abrirSia(t, { usuario: QUIEN_MIRA, entorno: conFoto });
  await pagina.click('[data-list="doing"] [data-id="INC1"]');
  await pagina.click('[data-wtab="related"]');
  await pagina.waitForSelector(`[data-wpanel="related"]:not([hidden]) ${conMarca('del-mismo-centro')}`);
  assert.deepEqual([await cuantasEn(pagina, 'enlazadas'), await cuantasEn(pagina, 'del-mismo-centro'), errores], [ENLAZADAS, DEL_CENTRO, []]);
});
