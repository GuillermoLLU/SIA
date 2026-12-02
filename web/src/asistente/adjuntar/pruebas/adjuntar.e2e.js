import { test } from 'node:test';
import assert from 'node:assert/strict';
import { conMarca } from '../../../ui/pruebas/ayudantes-marcas.js';
import { E2E } from '../../../ui/pruebas/constantes.js';
import { abrirChat, abrirPortada, escribir } from '../../compartido/pruebas/ayudantes-e2e.js';
import { arrastrar, elegir, fichas, pegar, retenerSubidas, soltarSubidas } from './ayudantes-e2e.js';
import { FOTO, NOTAS, RUTAS, VACIO } from './constantes.js';

test('lo elegido con el clip entra en la caja y sus rutas van con el mensaje', E2E, async (t) => {
  const { pagina, errores, dichos, hasta } = await abrirChat(t);
  await elegir(pagina, [FOTO]);
  await fichas(pagina).nth(0).waitFor();
  await elegir(pagina, [NOTAS]);
  await fichas(pagina).nth(1).waitFor();
  await escribir(pagina, 'mira');
  await hasta(() => assert.match(dichos().at(-1), RUTAS));
  assert.equal(await fichas(pagina).count(), 0);
  assert.deepEqual(errores, []);
});

test('un fichero vacío se rechaza con su motivo', E2E, async (t) => {
  const { pagina } = await abrirChat(t);
  await elegir(pagina, [VACIO]);
  await pagina.locator(conMarca('caja-del-dialogo')).waitFor();
  assert.equal(await fichas(pagina).count(), 0);
});

test('lo que se arrastra entra en la caja al soltarlo', E2E, async (t) => {
  const { pagina } = await abrirChat(t);
  await arrastrar(pagina, 'dragenter', conMarca('conversacion'));
  await pagina.locator(conMarca('soltar-para-adjuntar')).waitFor();
  await arrastrar(pagina, 'drop', conMarca('conversacion'));
  await pagina.locator(conMarca('soltar-para-adjuntar')).waitFor({ state: 'hidden' });
  await fichas(pagina).waitFor();
});

test('lo que se pega entra en la caja', E2E, async (t) => {
  const { pagina } = await abrirChat(t);
  await pegar(pagina);
  await fichas(pagina).waitFor();
});

test('pulsar dos veces el clip pide los ficheros una', E2E, async (t) => {
  const { pagina } = await abrirChat(t);
  const pedidas = [];
  pagina.on('filechooser', (selector) => pedidas.push(selector));
  await pagina.dblclick(conMarca('adjuntar'));
  await pagina.waitForTimeout(500);
  assert.equal(pedidas.length, 1);
});

test('lo que se sube cuando se cierra su chat no llega a otro', E2E, async (t) => {
  const { pagina, hasta } = await abrirChat(t);
  const subidas = await retenerSubidas(pagina);
  await elegir(pagina, [NOTAS]);
  await hasta(() => assert.equal(subidas.length, 1));
  await pagina.click(conMarca('nuevo-chat'));
  await pagina.click(conMarca('aceptar'));
  await pagina.fill(conMarca('preguntar'), 'otro');
  await pagina.press(conMarca('preguntar'), 'Enter');
  await pagina.locator(conMarca('mensaje-mio')).waitFor();
  await soltarSubidas(pagina, subidas);
  assert.equal(await fichas(pagina).count(), 0);
});

test('sin un chat abierto no se adjunta, y lo dice', E2E, async (t) => {
  const { pagina } = await abrirPortada(t);
  await arrastrar(pagina, 'drop', conMarca('preguntar'));
  await pagina.locator(conMarca('caja-del-dialogo')).waitFor();
  assert.equal(await fichas(pagina).count(), 0);
});
