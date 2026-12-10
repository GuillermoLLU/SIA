import { test } from 'node:test';
import assert from 'node:assert/strict';
import { abrirSia } from '../../../ui/pruebas/ayudantes-e2e.js';
import { conMarca } from '../../../ui/pruebas/ayudantes-marcas.js';
import { E2E } from '../../../ui/pruebas/constantes.js';
import { cargarEnElBridge, leyenda } from './ayudantes-e2e.js';
import { CSV_DE_ENTRANTES } from './constantes-e2e.js';

test('Entrantes: en Servicio, lo que entra frente a lo atendido y, frente a todo lo atendido, lo del backlog', E2E, async (t) => {
  const { pagina, errores } = await abrirSia(t);
  assert.equal(await cargarEnElBridge(pagina, CSV_DE_ENTRANTES), 200);
  await pagina.reload();
  await pagina.click('[data-face="servicio"]');
  await pagina.click('[data-tab="entrada"]');
  await pagina.waitForSelector(conMarca('leyenda-de-lo-atendido'));
  assert.match(await leyenda(pagina), /En el periodo: 3 entrantes/);
  await pagina.click('[data-evo="flowAll"]');
  await pagina.waitForSelector(`${conMarca('leyenda-de-lo-atendido')} [data-flk="bkl"]`);
  assert.deepEqual(errores, []);
});
