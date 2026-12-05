import { test } from 'node:test';
import assert from 'node:assert/strict';
import { conMarca } from '../../../ui/pruebas/ayudantes-marcas.js';
import { E2E } from '../../../ui/pruebas/constantes.js';
import { abrirChat, abrirPortada, conCortes, enOtraPestana, preguntar } from '../../compartido/pruebas/ayudantes-e2e.js';

test('el chat que se abre en una pestaña sale en la otra', E2E, async (t) => {
  const { pagina, errores } = await abrirPortada(t);
  const otra = await enOtraPestana(pagina);
  await otra.locator(conMarca('preguntar')).waitFor();
  await preguntar(pagina, 'hola');
  await pagina.locator(conMarca('mensaje-mio')).waitFor();
  await otra.locator(conMarca('traer-el-chat')).waitFor({ state: 'attached' });
  assert.deepEqual(errores, []);
});

test('el que se cierra en una se va de la otra', E2E, async (t) => {
  const { pagina } = await abrirChat(t);
  const otra = await enOtraPestana(pagina);
  await otra.locator(conMarca('traer-el-chat')).waitFor();
  await pagina.click(conMarca('nuevo-chat'));
  await pagina.click(conMarca('aceptar'));
  await otra.locator(conMarca('preguntar')).waitFor();
});

test('si se corta, vuelve a seguirlos', E2E, async (t) => {
  const { pagina } = await abrirPortada(t);
  const otra = await enOtraPestana(pagina);
  const { cortar, volver } = await conCortes(otra);
  await otra.locator(conMarca('preguntar')).waitFor();
  await cortar();
  volver();
  await preguntar(pagina, 'hola');
  await otra.locator(conMarca('traer-el-chat')).waitFor({ state: 'attached' });
});
