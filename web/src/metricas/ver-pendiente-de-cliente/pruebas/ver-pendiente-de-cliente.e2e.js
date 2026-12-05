import { test } from 'node:test';
import assert from 'node:assert/strict';
import { abrirSia } from '../../../ui/pruebas/ayudantes-e2e.js';
import { conMarca } from '../../../ui/pruebas/ayudantes-marcas.js';
import { E2E } from '../../../ui/pruebas/constantes.js';
import { cargarEnElBridge, filtrado, filtrados, modulos } from './ayudantes-e2e.js';
import { CSV_DE_PENDIENTES } from './constantes-e2e.js';

test('Pendiente de cliente: por módulo, lo que espera al cliente; un doble clic en «Sin reclamar» filtra la sábana una vez, y Quitar filtro lo quita', E2E, async (t) => {
  const { pagina, errores } = await abrirSia(t);
  assert.equal(await cargarEnElBridge(pagina, CSV_DE_PENDIENTES), 200);
  await pagina.reload();
  await pagina.click('[data-face="tecnicas"]');
  await pagina.click('[data-tab="cliente"]');
  await pagina.waitForSelector(conMarca('pendientes-por-mo'));
  assert.deepEqual((await modulos(pagina)).sort(), [['EWMS', '1'], ['PACKING', '1']]);
  await pagina.dblclick('[data-cli-f="quiet"]');
  await pagina.waitForSelector(conMarca('sabana-filtrada'));
  assert.match(await filtrado(pagina), /^Filtrado: 2 de 2, sin reclamar más de 24 h/);
  await pagina.click(`${conMarca('sabana-filtrada')} [data-cli-f=""]`);
  await pagina.waitForSelector(conMarca('sabana-filtrada'), { state: 'detached' });
  assert.deepEqual([await filtrados(pagina), errores], [0, []]);
});
