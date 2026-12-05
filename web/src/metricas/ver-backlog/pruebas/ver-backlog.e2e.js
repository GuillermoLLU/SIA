import { test } from 'node:test';
import assert from 'node:assert/strict';
import { abrirSia } from '../../../ui/pruebas/ayudantes-e2e.js';
import { conMarca } from '../../../ui/pruebas/ayudantes-marcas.js';
import { E2E } from '../../../ui/pruebas/constantes.js';
import { cargarEnElBridge, filasDeQuienTieneQue, partes } from './ayudantes-e2e.js';
import { CSV_DEL_BACKLOG } from './constantes-e2e.js';

test('Backlog: en Servicio, la corona, los meses con algo abierto y quién tiene qué, con el total', E2E, async (t) => {
  const { pagina, errores } = await abrirSia(t);
  assert.equal(await cargarEnElBridge(pagina, CSV_DEL_BACKLOG), 200);
  await pagina.reload();
  await pagina.click('[data-face="servicio"]');
  await pagina.click('[data-tab="backlog"]');
  await pagina.waitForSelector(conMarca('quien-tiene-que'));
  assert.deepEqual(await partes(pagina), [1, 1, 1]);
  const filas = await filasDeQuienTieneQue(pagina);
  assert.equal(filas.length, 1);
  assert.match(filas[0], /^total\t1\t/i);
  assert.deepEqual(errores, []);
});
