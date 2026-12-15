import { test } from 'node:test';
import assert from 'node:assert/strict';
import { abrirSia } from '../../../ui/pruebas/ayudantes-e2e.js';
import { conMarca } from '../../../ui/pruebas/ayudantes-marcas.js';
import { E2E } from '../../../ui/pruebas/constantes.js';
import { conFoto, cuantasEn, nodosDe } from './ayudantes-e2e.js';
import { DEL_CENTRO, HIJAS, QUIEN_MIRA } from './constantes-e2e.js';

test('Las relacionadas de la issue: en su pestaña sale su familia, ella de padre con sus hijas de Remedy colgando, y las otras abiertas de su centro', E2E, async (t) => {
  const { pagina, errores } = await abrirSia(t, { usuario: QUIEN_MIRA, entorno: conFoto });
  await pagina.click('[data-list="doing"] [data-id="INC1"]');
  await pagina.click('[data-wtab="related"]');
  await pagina.waitForSelector(`[data-wpanel="related"]:not([hidden]) ${conMarca('del-mismo-centro')}`);
  assert.deepEqual([await nodosDe(pagina), await cuantasEn(pagina, 'del-mismo-centro'), await pagina.locator('[data-act="recurrence"]').count(), errores], [{ padre: ['INC1'], hijas: HIJAS, actual: ['INC1'] }, DEL_CENTRO, 0, []]);
});
