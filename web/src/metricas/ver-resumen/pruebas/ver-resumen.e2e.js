import { test } from 'node:test';
import assert from 'node:assert/strict';
import { abrirSia } from '../../../ui/pruebas/ayudantes-e2e.js';
import { conMarca } from '../../../ui/pruebas/ayudantes-marcas.js';
import { E2E } from '../../../ui/pruebas/constantes.js';
import { cargarEnElBridge, partes, totalDeLaCorona } from './ayudantes-e2e.js';
import { CSV_DEL_RESUMEN } from './constantes-e2e.js';

test('Resumen: en Servicio, la corona de lo abierto con su total y A vigilar', E2E, async (t) => {
  const { pagina, errores } = await abrirSia(t);
  assert.equal(await cargarEnElBridge(pagina, CSV_DEL_RESUMEN), 200);
  await pagina.reload();
  await pagina.click('[data-face="servicio"]');
  await pagina.click('[data-tab="resumen"]');
  await pagina.waitForSelector(conMarca('corona-del-resumen'));
  assert.deepEqual(await partes(pagina), [1, 1]);
  assert.match(await totalDeLaCorona(pagina), /^Incidencias\t1/);
  assert.deepEqual(errores, []);
});
