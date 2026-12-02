import { test } from 'node:test';
import assert from 'node:assert/strict';
import { conMarca } from '../../../ui/pruebas/ayudantes-marcas.js';
import { E2E } from '../../../ui/pruebas/constantes.js';
import { abrirChat } from '../../compartido/pruebas/ayudantes-e2e.js';

test('Enter envía lo escrito una vez y vacía la caja; Shift+Enter salta de línea; en blanco se rechaza', E2E, async (t) => {
  const { pagina, errores, dichos, hasta } = await abrirChat(t);
  const caja = pagina.locator(conMarca('caja-del-chat'));
  await caja.fill('   ');
  await caja.press('Enter');
  assert.equal(await pagina.isDisabled(conMarca('enviar')), true);
  assert.equal(await pagina.innerText(conMarca('problema-de-la-caja')), 'Escribe un mensaje o adjunta un fichero antes de enviar.');
  await caja.fill('uno');
  assert.equal(await pagina.isVisible(conMarca('problema-de-la-caja')), false);
  await caja.press('Shift+Enter');
  await caja.pressSequentially('dos 😀');
  await caja.press('Enter');
  await caja.press('Enter');
  await hasta(() => assert.deepEqual(dichos(), ['hola', 'uno\ndos 😀']));
  assert.equal(await caja.inputValue(), '');
  assert.deepEqual(errores, []);
});

test('Esc dos veces vacía la caja; una, no', E2E, async (t) => {
  const { pagina } = await abrirChat(t);
  const caja = pagina.locator(conMarca('caja-del-chat'));
  await caja.fill('a medias');
  await caja.press('Escape');
  await pagina.waitForTimeout(700);
  await caja.press('Escape');
  assert.equal(await caja.inputValue(), 'a medias');
  await caja.press('Escape');
  assert.equal(await caja.inputValue(), '');
});

test('mientras Copilot trabaja se puede detener, una vez', E2E, async (t) => {
  const { pagina, recibido, hasta } = await abrirChat(t);
  await pagina.dblclick(conMarca('detener'));
  await pagina.locator(conMarca('detener')).waitFor({ state: 'hidden' });
  await hasta(() => assert.equal(recibido().filter(({ method }) => method === 'session.abort').length, 1));
  assert.equal(await pagina.isVisible(conMarca('enviar')), true);
});
