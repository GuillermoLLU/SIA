import { test } from 'node:test';
import assert from 'node:assert/strict';
import { abrirSia } from '../../../ui/pruebas/ayudantes-e2e.js';
import { conMarca } from '../../../ui/pruebas/ayudantes-marcas.js';
import { E2E } from '../../../ui/pruebas/constantes.js';
import { DE_TODO, DE_UNA } from './constantes-e2e.js';

test('el dock lleva a cada vista y marca la suya', E2E, async (t) => {
  const { pagina, errores } = await abrirSia(t, { usuario: DE_TODO });
  await pagina.click(conMarca('ir-al-backlog'));
  await pagina.waitForSelector(conMarca('vista-del-backlog'), { state: 'visible' });
  const activo = await pagina.locator(conMarca('ir-al-backlog')).evaluate((boton) => boton.classList.contains('active'));
  await pagina.click(conMarca('ir-a-metricas'));
  await pagina.waitForSelector(conMarca('vista-de-metricas'), { state: 'visible' });
  assert.deepEqual([activo, await pagina.isHidden(conMarca('vista-del-backlog'))], [true, true]);
  assert.deepEqual(errores, []);
});

test('con una sola vista no hay dock', E2E, async (t) => {
  const { pagina, errores } = await abrirSia(t, { usuario: DE_UNA });
  await pagina.waitForSelector(conMarca('vista-de-metricas'), { state: 'visible' });
  assert.equal(await pagina.evaluate(() => document.body.classList.contains('no-dock')), true);
  assert.deepEqual(errores, []);
});
