import { test } from 'node:test';
import assert from 'node:assert/strict';
import { conMarca } from '../../../ui/pruebas/ayudantes-marcas.js';
import { E2E } from '../../../ui/pruebas/constantes.js';
import { abrirChat, abrirPortada, conCortes, enOtraPestana, escribir, preguntar } from '../../compartido/pruebas/ayudantes-e2e.js';
import { SIN_ARRANCAR } from '../../compartido/pruebas/constantes.js';
import { abrirSinCopilot } from './ayudantes-e2e.js';
import { SIN_SESION, TERMINA } from './constantes.js';

test('la pregunta abre el chat y entra en su conversación', E2E, async (t) => {
  const larga = 'c'.repeat(5000);
  const { pagina, errores, dichos, hasta } = await abrirPortada(t);
  await preguntar(pagina, larga);
  await hasta(async () => assert.deepEqual([await pagina.locator(conMarca('mensaje-mio')).allInnerTexts(), dichos()], [[larga], [larga]]));
  assert.deepEqual(errores, []);
});

test('sin Copilot en el equipo, la portada se apaga y lo dice', E2E, async (t) => {
  const { pagina } = await abrirSinCopilot(t);
  await preguntar(pagina, 'hola');
  assert.equal(await pagina.innerText(conMarca('problema-de-la-portada')), 'Copilot no está instalado en este equipo.');
  assert.equal(await pagina.isDisabled(conMarca('preguntar')), true);
});

test('si Copilot no tiene sesión, lleva a iniciarla', E2E, async (t) => {
  const { pagina } = await abrirPortada(t, SIN_SESION);
  await preguntar(pagina, 'hola');
  await pagina.click(conMarca('aceptar'));
  await pagina.locator(conMarca('estado-de-copilot')).waitFor();
});

test('si Copilot no tiene sesión, vuelve a la portada', E2E, async (t) => {
  const { pagina, hasta } = await abrirPortada(t, SIN_SESION);
  await preguntar(pagina, 'hola');
  await pagina.locator(conMarca('caja-del-dialogo')).waitFor();
  await hasta(async () => assert.equal(await pagina.isEnabled(conMarca('preguntar')), true));
});

test('recargar mientras arranca deja el chat abierto, sin abrir otro', E2E, async (t) => {
  const { pagina, responder, lanzados, dichos, hasta } = await abrirPortada(t, SIN_ARRANCAR);
  await preguntar(pagina, 'primera');
  await hasta(() => assert.equal(lanzados().length, 1));
  await pagina.reload();
  await pagina.locator(conMarca('caja-del-chat')).waitFor();
  await escribir(pagina, 'segunda');
  responder({});
  await hasta(() => assert.deepEqual(dichos(), ['primera', 'segunda']));
  assert.equal(lanzados().length, 1);
});

test('lo escrito a medias sigue en su caja cuando otra pestaña toma el chat y se trae de vuelta', E2E, async (t) => {
  const { pagina } = await abrirChat(t);
  await pagina.fill(conMarca('caja-del-chat'), 'a medias');
  const otra = await enOtraPestana(pagina);
  await otra.click(conMarca('traer-el-chat'));
  await pagina.click(conMarca('traer-el-chat'));
  await pagina.locator(conMarca('mensaje-mio')).waitFor();
  assert.equal(await pagina.inputValue(conMarca('caja-del-chat')), 'a medias');
});

test('si se corta, se reengancha solo y lo escrito a medias sigue', E2E, async (t) => {
  const { pagina, dichos, hasta } = await abrirChat(t);
  const { cortar, volver } = await conCortes(pagina);
  await pagina.fill(conMarca('caja-del-chat'), 'a medias');
  await cortar();
  volver();
  await hasta(async () => {
    await pagina.press(conMarca('caja-del-chat'), 'Enter');
    assert.deepEqual(dichos(), ['hola', 'a medias']);
  });
});

test('terminado, se deja leer', E2E, async (t) => {
  const { pagina, decir, hasta } = await abrirChat(t);
  await decir(TERMINA);
  await hasta(async () => assert.equal(await pagina.isDisabled(conMarca('caja-del-chat')), true));
  assert.equal(await pagina.locator(conMarca('mensaje-mio')).count(), 2);
});

test('si se corta mientras arranca, al volver queda una sola conversación', E2E, async (t) => {
  const { pagina, responder, lanzados, dichos, hasta } = await abrirPortada(t, SIN_ARRANCAR);
  const { cortar, volver } = await conCortes(pagina);
  await preguntar(pagina, 'arrancando');
  await hasta(() => assert.equal(lanzados().length, 1));
  await cortar();
  volver();
  await pagina.locator(conMarca('caja-del-chat')).waitFor();
  responder({});
  await hasta(() => assert.deepEqual(dichos(), ['arrancando']));
  assert.deepEqual([await pagina.locator(conMarca('caja-del-chat')).count(), await pagina.isVisible(conMarca('preguntar'))], [1, false]);
});

test('si se corta mientras arranca, al arrancar deja de decir que se abre', E2E, async (t) => {
  const { pagina, responder, lanzados, dichos, hasta } = await abrirPortada(t, SIN_ARRANCAR);
  const { cortar, volver } = await conCortes(pagina);
  await preguntar(pagina, 'arrancando');
  await hasta(() => assert.equal(lanzados().length, 1));
  await cortar();
  volver();
  await hasta(async () => assert.equal(await pagina.innerText(conMarca('lo-que-hace')), 'Abriendo el chat…'));
  responder({});
  await hasta(() => assert.deepEqual(dichos(), ['arrancando']));
  await pagina.locator(conMarca('lo-que-hace')).waitFor({ state: 'hidden' });
});
