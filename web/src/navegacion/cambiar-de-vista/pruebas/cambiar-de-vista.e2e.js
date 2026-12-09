import { test } from 'node:test';
import assert from 'node:assert/strict';
import { abrirSia } from '../../../ui/pruebas/ayudantes-e2e.js';
import { conMarca } from '../../../ui/pruebas/ayudantes-marcas.js';
import { E2E } from '../../../ui/pruebas/constantes.js';
import { DE_TODO } from './constantes-e2e.js';

test('se abre en la mesa; al Chat, sin dock, y su botón lleva de vuelta a la mesa', E2E, async (t) => {
  const { pagina, errores } = await abrirSia(t, { usuario: DE_TODO });
  await pagina.waitForSelector(conMarca('vista-de-la-mesa'), { state: 'visible' });
  await pagina.click(conMarca('ir-al-chat'));
  await pagina.waitForSelector(conMarca('vista-del-chat'), { state: 'visible' });
  const enElChat = [await pagina.evaluate(() => document.body.classList.contains('in-chat')), await pagina.isHidden(conMarca('vista-de-la-mesa'))];
  await pagina.click(conMarca('ir-al-chat'));
  await pagina.waitForSelector(conMarca('vista-de-la-mesa'), { state: 'visible' });
  assert.deepEqual([enElChat, await pagina.evaluate(() => document.body.classList.contains('in-chat'))], [[true, true], false]);
  assert.deepEqual(errores, []);
});
