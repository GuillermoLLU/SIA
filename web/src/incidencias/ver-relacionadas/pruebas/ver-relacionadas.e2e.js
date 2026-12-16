import { test } from 'node:test';
import assert from 'node:assert/strict';
import { abrirSia } from '../../../ui/pruebas/ayudantes-e2e.js';
import { conMarca } from '../../../ui/pruebas/ayudantes-marcas.js';
import { E2E } from '../../../ui/pruebas/constantes.js';
import { conFoto, nodosDe } from './ayudantes-e2e.js';
import { HIJA_EN_LA_FOTO, HIJAS, QUIEN_MIRA } from './constantes-e2e.js';

test('Las relacionadas de la issue: en su pestaña sale su familia, ella de padre con sus hijas de Remedy colgando', E2E, async (t) => {
  const { pagina, errores } = await abrirSia(t, { usuario: QUIEN_MIRA, entorno: conFoto });
  await pagina.click('[data-list="doing"] [data-id="INC1"]');
  await pagina.click('[data-wtab="related"]');
  await pagina.waitForSelector(`[data-wpanel="related"]:not([hidden]) ${conMarca('arbol')}`);
  assert.deepEqual([await nodosDe(pagina), await pagina.locator('[data-act="recurrence"]').count(), errores], [{ padre: ['INC1'], hijas: HIJAS, actual: ['INC1'] }, 0, []]);
});

test('Las relacionadas de la issue: doble clic en otra incidencia del grafo la abre', E2E, async (t) => {
  const { pagina, errores } = await abrirSia(t, { usuario: QUIEN_MIRA, entorno: conFoto });
  await pagina.click('[data-list="doing"] [data-id="INC1"]');
  await pagina.click('[data-wtab="related"]');
  await pagina.dblclick(`[data-abrir="${HIJA_EN_LA_FOTO}"]`);
  await pagina.click('[data-wtab="related"]');
  await pagina.waitForSelector(`[data-wpanel="related"]:not([hidden]) ${conMarca('familia')}[data-issue="${HIJA_EN_LA_FOTO}"]`);
  assert.deepEqual([await nodosDe(pagina), errores], [{ padre: ['INC1'], hijas: HIJAS, actual: [HIJA_EN_LA_FOTO] }, []]);
});
