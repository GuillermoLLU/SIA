import { test } from 'node:test';
import assert from 'node:assert/strict';
import { conMarca } from '../../../ui/pruebas/ayudantes-marcas.js';
import { E2E } from '../../../ui/pruebas/constantes.js';
import { abrirChat } from '../../compartido/pruebas/ayudantes-e2e.js';
import { opciones } from './ayudantes-e2e.js';
import { CON_ESFUERZO, DE_LA_CUENTA } from './constantes.js';

test('el modelo elegido llega a Copilot y se ve', E2E, async (t) => {
  const { pagina, errores, recibido, hasta } = await abrirChat(t, DE_LA_CUENTA);
  await pagina.click(conMarca('elegir-modelo'));
  await opciones(pagina).nth(1).click();
  await hasta(() => assert.ok(recibido().some(({ method, params }) => method === 'session.model.switchTo' && params.modelId === 'sol')));
  await hasta(async () => assert.equal(await pagina.innerText(conMarca('modelo-elegido')), 'GPT Sol'));
  assert.deepEqual(errores, []);
});

test('el esfuerzo elegido llega a Copilot y se ve', E2E, async (t) => {
  const { pagina, recibido, hasta } = await abrirChat(t, CON_ESFUERZO);
  await pagina.click(conMarca('elegir-esfuerzo'));
  await opciones(pagina).nth(1).click();
  await hasta(() => assert.ok(recibido().some(({ method, params }) => method === 'session.model.setReasoningEffort' && params.reasoningEffort === 'high')));
  await hasta(async () => assert.equal(await pagina.innerText(conMarca('esfuerzo-elegido')), 'Alto'));
});

test('un modelo sin esfuerzos no los deja elegir', E2E, async (t) => {
  const { pagina } = await abrirChat(t, DE_LA_CUENTA);
  await pagina.locator(conMarca('elegir-modelo')).waitFor();
  assert.equal(await pagina.isVisible(conMarca('elegir-esfuerzo')), false);
});

test('Escape cierra el menú', E2E, async (t) => {
  const { pagina } = await abrirChat(t, DE_LA_CUENTA);
  await pagina.click(conMarca('elegir-modelo'));
  await pagina.keyboard.press('Escape');
  await opciones(pagina).nth(0).waitFor({ state: 'hidden' });
});

test('pulsar fuera cierra el menú', E2E, async (t) => {
  const { pagina } = await abrirChat(t, DE_LA_CUENTA);
  await pagina.click(conMarca('elegir-modelo'));
  await pagina.click(conMarca('caja-del-chat'));
  await opciones(pagina).nth(0).waitFor({ state: 'hidden' });
});
