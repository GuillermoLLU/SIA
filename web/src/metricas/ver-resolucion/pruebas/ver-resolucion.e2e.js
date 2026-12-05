import { test } from 'node:test';
import assert from 'node:assert/strict';
import { abrirSia } from '../../../ui/pruebas/ayudantes-e2e.js';
import { conMarca } from '../../../ui/pruebas/ayudantes-marcas.js';
import { E2E } from '../../../ui/pruebas/constantes.js';
import { cargarEnElBridge, filaDeTodas, tablas } from './ayudantes-e2e.js';
import { CSV_DE_RESOLUCION } from './constantes-e2e.js';

test('Resolución: en Servicio, cuánto tardan, mes a mes y en qué se va el tiempo de lo resuelto', E2E, async (t) => {
  const { pagina, errores } = await abrirSia(t);
  assert.equal(await cargarEnElBridge(pagina, CSV_DE_RESOLUCION), 200);
  await pagina.reload();
  await pagina.click('[data-face="servicio"]');
  await pagina.click('[data-tab="resolucion"]');
  await pagina.waitForSelector(conMarca('cuanto-tardan'));
  assert.deepEqual(await tablas(pagina), [1, 1, 1]);
  assert.match(await filaDeTodas(pagina), /^Todas las resueltas\s+3\s/);
  assert.deepEqual(errores, []);
});
