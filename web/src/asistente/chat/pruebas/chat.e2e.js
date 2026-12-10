import { test } from 'node:test';
import assert from 'node:assert/strict';
import { conMarca } from '../../../ui/pruebas/ayudantes-marcas.js';
import { E2E } from '../../../ui/pruebas/constantes.js';
import { abrirConCopilot } from '../../../ui/pruebas/ayudantes-e2e-copilot.js';
import { abrirChat, abrirPortada, conCortes, enOtraPestana, escribir, preguntar } from '../../compartido/pruebas/ayudantes-e2e.js';
import { SIN_ARRANCAR } from '../../compartido/pruebas/constantes.js';
import { cerrarChat, ordenar, vivos } from './ayudantes-e2e.js';
import { QUIEN_CHATEA_Y_MIRA, TERMINA } from './constantes.js';

test('una orden llega al chat en marcha', E2E, async (t) => {
  const { pagina, errores, dichos, hasta } = await abrirChat(t);
  await ordenar(pagina, 'a tiempo');
  await hasta(() => assert.match(dichos().at(-1), /a tiempo$/));
  assert.deepEqual(errores, []);
});

test('mientras arranca no admite órdenes', E2E, async (t) => {
  const { pagina } = await abrirPortada(t, SIN_ARRANCAR);
  await preguntar(pagina, 'hola');
  await ordenar(pagina, 'pronto');
  await pagina.locator(conMarca('problema-al-describir')).waitFor();
});

test('terminado no admite órdenes', E2E, async (t) => {
  const { pagina, decir, hasta } = await abrirChat(t);
  await decir(TERMINA);
  await hasta(async () => assert.equal(await pagina.isDisabled(conMarca('caja-del-chat')), true));
  await ordenar(pagina, 'tarde');
  await pagina.locator(conMarca('problema-al-describir')).waitFor();
});

test('cambiar de vista y volver mientras arranca no lo estropea', E2E, async (t) => {
  const { pagina, errores, responder, dichos, hasta } = await abrirConCopilot(t, { usuario: QUIEN_CHATEA_Y_MIRA, respuestas: SIN_ARRANCAR });
  await pagina.click(conMarca('ir-al-chat'));
  await preguntar(pagina, 'hola');
  await pagina.click(conMarca('ir-al-chat'));
  await pagina.locator(conMarca('vista-de-metricas')).waitFor();
  await pagina.click(conMarca('ir-al-chat'));
  responder({});
  await pagina.locator(conMarca('caja-del-chat')).waitFor();
  await hasta(() => assert.deepEqual(dichos(), ['hola']));
  assert.deepEqual(errores, []);
});

test('«Nuevo chat» cierra el chat y vuelve a la portada', E2E, async (t) => {
  const { pagina, lanzados, hasta } = await abrirChat(t);
  await cerrarChat(pagina);
  await pagina.locator(conMarca('preguntar')).waitFor();
  await hasta(() => assert.deepEqual(vivos(lanzados()), []));
});

test('cerrarlo mientras arranca lo cancela: al recargar no vuelve y a Copilot no le llega nada', E2E, async (t) => {
  const { pagina, responder, lanzados, dichos, hasta } = await abrirPortada(t, SIN_ARRANCAR);
  await preguntar(pagina, 'primera');
  await hasta(() => assert.equal(lanzados().length, 1));
  await pagina.reload();
  await pagina.locator(conMarca('caja-del-chat')).waitFor();
  await cerrarChat(pagina);
  await pagina.locator(conMarca('preguntar')).waitFor();
  await pagina.reload();
  await pagina.locator(conMarca('preguntar')).waitFor();
  responder({});
  await preguntar(pagina, 'segunda');
  await hasta(() => assert.deepEqual([dichos(), vivos(lanzados()).length], [['segunda'], 1]));
});

test('si otra pestaña toma un chat que arranca y lo cierra, la primera vuelve a su portada', E2E, async (t) => {
  const { pagina, lanzados, hasta } = await abrirPortada(t, SIN_ARRANCAR);
  await preguntar(pagina, 'primera');
  await hasta(() => assert.equal(lanzados().length, 1));
  const otra = await enOtraPestana(pagina);
  await otra.click(conMarca('traer-el-chat'));
  await pagina.locator(conMarca('traer-el-chat')).waitFor();
  await cerrarChat(otra);
  await hasta(async () => assert.deepEqual([await pagina.isEnabled(conMarca('preguntar')), await otra.isEnabled(conMarca('preguntar'))], [true, true]));
});

test('un chat que arranca se puede traer de vuelta desde la otra pestaña', E2E, async (t) => {
  const { pagina, responder, lanzados, dichos, hasta } = await abrirPortada(t, SIN_ARRANCAR);
  await preguntar(pagina, 'primera');
  await hasta(() => assert.equal(lanzados().length, 1));
  const otra = await enOtraPestana(pagina);
  await otra.click(conMarca('traer-el-chat'));
  await pagina.click(conMarca('traer-el-chat'));
  await otra.locator(conMarca('traer-el-chat')).waitFor();
  responder({});
  await escribir(pagina, 'segunda');
  await hasta(async () => assert.deepEqual([await pagina.locator(conMarca('mensaje-mio')).allInnerTexts(), dichos()], [['primera', 'segunda'], ['primera', 'segunda']]));
});

test('la portada que se queda sin conexión la recupera y deja preguntar', E2E, async (t) => {
  const { pagina, dichos, hasta } = await abrirPortada(t);
  const { cortar, volver } = await conCortes(pagina);
  await pagina.locator(conMarca('preguntar')).waitFor();
  await cortar();
  volver();
  await pagina.waitForTimeout(3500);
  await preguntar(pagina, 'hola');
  await hasta(() => assert.deepEqual(dichos(), ['hola']));
});

test('«Nuevo chat» sin conexión enseña la portada y dice que no la hay', E2E, async (t) => {
  const { pagina, hasta } = await abrirChat(t);
  const { cortar } = await conCortes(pagina);
  await pagina.locator(conMarca('mensaje-mio')).waitFor();
  await cortar();
  await cerrarChat(pagina);
  await hasta(async () => assert.equal(await pagina.innerText(conMarca('problema-de-la-portada')), 'Sin conexión con SIA: se vuelve a conectar sola.'));
});

test('el que se cierra sin conexión se cierra al volver: al recargar no sale', E2E, async (t) => {
  const { pagina, lanzados, hasta } = await abrirChat(t);
  const { cortar, volver } = await conCortes(pagina);
  await pagina.locator(conMarca('mensaje-mio')).waitFor();
  await cortar();
  await cerrarChat(pagina);
  volver();
  await hasta(() => assert.deepEqual(vivos(lanzados()), []));
  await pagina.reload();
  await pagina.locator(conMarca('preguntar')).waitFor();
});

test('si al cargar no hay conexión lo dice, y al volver deja preguntar', E2E, async (t) => {
  const { pagina, dichos, hasta } = await abrirPortada(t);
  const { cortar, volver } = await conCortes(pagina);
  await cortar();
  await pagina.reload();
  await pagina.locator(conMarca('problema-de-la-portada')).waitFor();
  volver();
  await pagina.locator(conMarca('problema-de-la-portada')).waitFor({ state: 'hidden', timeout: 15_000 });
  await preguntar(pagina, 'hola');
  await hasta(() => assert.deepEqual(dichos(), ['hola']));
});
