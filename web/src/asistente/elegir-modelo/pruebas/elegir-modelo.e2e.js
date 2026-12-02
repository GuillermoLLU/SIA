import { test } from 'node:test';
import assert from 'node:assert/strict';
import { conMarca } from '../../../ui/pruebas/ayudantes-marcas.js';
import { E2E } from '../../../ui/pruebas/constantes.js';
import { abrirChat } from '../../compartido/pruebas/ayudantes-e2e.js';
import { DE_LA_CUENTA } from './constantes.js';

test('se elige el modelo y, si admite, el esfuerzo; Escape y pulsar fuera cierran el menú', E2E, async (t) => {
  const { pagina, errores, recibido, hasta } = await abrirChat(t, DE_LA_CUENTA);
  const opciones = pagina.locator(conMarca('opcion-del-menu'));
  assert.equal(await pagina.isVisible(conMarca('elegir-esfuerzo')), false);
  await pagina.click(conMarca('elegir-modelo'));
  await pagina.keyboard.press('Escape');
  await opciones.nth(0).waitFor({ state: 'hidden' });
  await pagina.click(conMarca('elegir-modelo'));
  await opciones.nth(1).click();
  await hasta(() => assert.ok(recibido().some(({ method, params }) => method === 'session.model.switchTo' && params.modelId === 'sol')));
  await pagina.click(conMarca('elegir-esfuerzo'));
  await pagina.click(conMarca('caja-del-chat'));
  await opciones.nth(0).waitFor({ state: 'hidden' });
  await pagina.click(conMarca('elegir-esfuerzo'));
  await opciones.nth(1).click();
  await hasta(() => assert.ok(recibido().some(({ method, params }) => method === 'session.model.setReasoningEffort' && params.reasoningEffort === 'high')));
  await hasta(async () => assert.deepEqual([await pagina.innerText(conMarca('modelo-elegido')), await pagina.innerText(conMarca('esfuerzo-elegido'))], ['GPT Sol', 'Alto']));
  assert.deepEqual(errores, []);
});
