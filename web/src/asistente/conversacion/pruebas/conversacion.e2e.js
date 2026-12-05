import { test } from 'node:test';
import assert from 'node:assert/strict';
import { conMarca } from '../../../ui/pruebas/ayudantes-marcas.js';
import { E2E } from '../../../ui/pruebas/constantes.js';
import { abrirChat, escribir } from '../../compartido/pruebas/ayudantes-e2e.js';
import { mensajes } from './ayudantes-e2e.js';
import { DE_LA_CUENTA, DE_MAS, PLAN, TERMINA } from './constantes.js';

test('lo enviado se ve una vez', E2E, async (t) => {
  const { pagina, errores, hasta } = await abrirChat(t);
  await escribir(pagina, 'dos');
  await hasta(async () => assert.deepEqual([await mensajes(pagina, 'mio'), await mensajes(pagina, 'sin-eco')], [['hola', 'dos'], []]));
  assert.deepEqual(errores, []);
});

test('un mensaje de más se rechaza y se queda escrito', E2E, async (t) => {
  const { pagina, dichos } = await abrirChat(t);
  await escribir(pagina, DE_MAS);
  await pagina.locator(conMarca('caja-del-dialogo')).waitFor();
  assert.deepEqual([(await pagina.inputValue(conMarca('caja-del-chat'))).length, await mensajes(pagina, 'sin-eco'), dichos()], [DE_MAS.length, [], ['hola']]);
});

test('un mensaje largo llega entero', E2E, async (t) => {
  const largo = 'c'.repeat(5000);
  const { pagina, dichos, hasta } = await abrirChat(t);
  await escribir(pagina, largo);
  await hasta(async () => assert.deepEqual([await mensajes(pagina, 'mio'), await mensajes(pagina, 'sin-eco'), dichos()], [['hola', largo], [], ['hola', largo]]));
});

test('dos mensajes seguidos mientras propone un plan llegan juntos y se ven una vez', E2E, async (t) => {
  const { pagina, decir, dichos, hasta } = await abrirChat(t);
  await decir(PLAN);
  await pagina.locator(conMarca('aprobar-el-plan')).waitFor();
  await escribir(pagina, 'cambio uno');
  await escribir(pagina, 'cambio dos');
  await hasta(async () => assert.equal((await mensajes(pagina, 'mio')).at(-1), 'cambio uno\ncambio dos'));
  assert.deepEqual([await mensajes(pagina, 'sin-eco'), dichos().at(-1)], [[], 'cambio uno\ncambio dos']);
});

test('cambiar de modelo escribiéndolo no deja mensaje', E2E, async (t) => {
  const { pagina, recibido, dichos, hasta } = await abrirChat(t, DE_LA_CUENTA);
  await escribir(pagina, '/model sol');
  await hasta(() => assert.ok(recibido().some(({ method, params }) => method === 'session.model.switchTo' && params.modelId === 'sol')));
  assert.deepEqual([await mensajes(pagina, 'sin-eco'), await mensajes(pagina, 'mio'), dichos()], [[], ['hola'], ['hola']]);
});

test('un modelo que no está se rechaza sin dejar mensaje', E2E, async (t) => {
  const { pagina, dichos } = await abrirChat(t, DE_LA_CUENTA);
  await escribir(pagina, '/model noexiste');
  await pagina.locator(conMarca('caja-del-dialogo')).waitFor();
  assert.deepEqual([await mensajes(pagina, 'sin-eco'), await mensajes(pagina, 'mio'), dichos()], [[], ['hola'], ['hola']]);
});

test('terminado el chat, la caja se apaga y lo dicho se puede leer', E2E, async (t) => {
  const { pagina, decir, hasta } = await abrirChat(t);
  await decir(TERMINA);
  await hasta(async () => assert.equal(await pagina.isDisabled(conMarca('caja-del-chat')), true));
  assert.deepEqual(await mensajes(pagina, 'mio'), ['hola', JSON.stringify(TERMINA)]);
});

test('el botón de las skills abre la paleta', E2E, async (t) => {
  const { pagina } = await abrirChat(t);
  await pagina.click(conMarca('pedir-skills'));
  await pagina.locator(conMarca('paleta')).waitFor();
});
