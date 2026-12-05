import { test } from 'node:test';
import assert from 'node:assert/strict';
import { abrirSia } from '../../../ui/pruebas/ayudantes-e2e.js';
import { conMarca } from '../../../ui/pruebas/ayudantes-marcas.js';
import { E2E } from '../../../ui/pruebas/constantes.js';
import { cargarEnElBridge, filaDeTodas, tablas } from './ayudantes-e2e.js';
import { CSV_DE_SLAS } from './constantes-e2e.js';

test('SLAs: en Servicio, cuándo pasan a En curso y mes a mes de lo recibido, sin el selector de abiertas ahora', E2E, async (t) => {
  const { pagina, errores } = await abrirSia(t);
  assert.equal(await cargarEnElBridge(pagina, CSV_DE_SLAS), 200);
  await pagina.reload();
  await pagina.click('[data-face="servicio"]');
  await pagina.click('[data-tab="slaq"]');
  await pagina.waitForSelector(conMarca('cuando-pasan-a-en-curso'));
  assert.deepEqual(await tablas(pagina), [1, 1, 0]);
  assert.match(await filaDeTodas(pagina), /^Todas\s+3\s/);
  assert.deepEqual(errores, []);
});
