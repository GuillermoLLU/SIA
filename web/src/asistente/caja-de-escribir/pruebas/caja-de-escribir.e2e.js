import { test } from 'node:test';
import assert from 'node:assert/strict';
import { conMarca } from '../../../ui/pruebas/ayudantes-marcas.js';
import { E2E } from '../../../ui/pruebas/constantes.js';
import { abrirChat } from '../../compartido/pruebas/ayudantes-e2e.js';

test('Enter envía lo escrito una vez y vacía la caja', E2E, async (t) => {
  const { pagina, errores, dichos, hasta } = await abrirChat(t);
  const caja = pagina.locator(conMarca('caja-del-chat'));
  await caja.fill('uno 😀');
  await caja.press('Enter');
  await caja.press('Enter');
  await hasta(() => assert.deepEqual(dichos(), ['hola', 'uno 😀']));
  assert.equal(await caja.inputValue(), '');
  assert.deepEqual(errores, []);
});

test('Shift+Enter salta de línea', E2E, async (t) => {
  const { pagina } = await abrirChat(t);
  const caja = pagina.locator(conMarca('caja-del-chat'));
  await caja.fill('uno');
  await caja.press('Shift+Enter');
  await caja.pressSequentially('dos');
  assert.equal(await caja.inputValue(), 'uno\ndos');
});

test('en blanco no se envía, y lo dice hasta que se escribe', E2E, async (t) => {
  const { pagina, dichos } = await abrirChat(t);
  const caja = pagina.locator(conMarca('caja-del-chat'));
  const problema = pagina.locator(conMarca('problema-de-la-caja'));
  await caja.fill('   ');
  await caja.press('Enter');
  assert.equal(await problema.innerText(), 'Escribe un mensaje o adjunta un fichero antes de enviar.');
  await caja.fill('uno');
  await problema.waitFor({ state: 'hidden' });
  assert.deepEqual(dichos(), ['hola']);
});

test('Esc dos veces seguidas vacía la caja', E2E, async (t) => {
  const { pagina } = await abrirChat(t);
  const caja = pagina.locator(conMarca('caja-del-chat'));
  await caja.fill('a medias');
  await caja.press('Escape');
  await caja.press('Escape');
  assert.equal(await caja.inputValue(), '');
});

test('Esc dos veces separadas no vacía la caja', E2E, async (t) => {
  const { pagina } = await abrirChat(t);
  const caja = pagina.locator(conMarca('caja-del-chat'));
  await caja.fill('a medias');
  await caja.press('Escape');
  await pagina.waitForTimeout(700);
  await caja.press('Escape');
  assert.equal(await caja.inputValue(), 'a medias');
});

test('mientras Copilot trabaja se puede detener, una vez', E2E, async (t) => {
  const { pagina, recibido, hasta } = await abrirChat(t);
  await pagina.dblclick(conMarca('detener'));
  await pagina.locator(conMarca('detener')).waitFor({ state: 'hidden' });
  await hasta(() => assert.equal(recibido().filter(({ method }) => method === 'session.abort').length, 1));
});
