import { test } from 'node:test';
import assert from 'node:assert/strict';
import { abrirSia } from '../../../ui/pruebas/ayudantes-e2e.js';
import { conMarca } from '../../../ui/pruebas/ayudantes-marcas.js';
import { E2E } from '../../../ui/pruebas/constantes.js';
import { cargarEnElBridge, comparacion } from './ayudantes-e2e.js';
import { CSV_DE_PERIODOS } from './constantes-e2e.js';

test('comparar periodos: con el «+» de las fechas, arriba, el periodo frente al otro', E2E, async (t) => {
  const { pagina, errores } = await abrirSia(t);
  assert.equal(await cargarEnElBridge(pagina, CSV_DE_PERIODOS), 200);
  await pagina.reload();
  await pagina.click('[data-face="servicio"]');
  await pagina.click('[data-period-add]');
  await pagina.waitForSelector(conMarca('frente-a-otro-periodo'));
  assert.match(await comparacion(pagina), / frente a /i);
  assert.deepEqual(errores, []);
});
