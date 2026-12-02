import { test } from 'node:test';
import assert from 'node:assert/strict';
import { conMarca } from '../../../ui/pruebas/ayudantes-marcas.js';
import { E2E } from '../../../ui/pruebas/constantes.js';
import { abrirPortada, preguntar } from '../../compartido/pruebas/ayudantes-e2e.js';
import { SIN_ARRANCAR } from '../../compartido/pruebas/constantes.js';
import { DE_MAS } from './constantes.js';

test('saluda por el nombre', E2E, async (t) => {
  const { pagina, errores } = await abrirPortada(t);
  assert.equal(await pagina.innerText(conMarca('saludo')), 'Hola, Lola.');
  assert.deepEqual(errores, []);
});

test('en blanco no pregunta, y lo dice hasta que se escribe', E2E, async (t) => {
  const { pagina, lanzados } = await abrirPortada(t);
  await preguntar(pagina, '  ');
  assert.equal(await pagina.innerText(conMarca('problema-de-la-portada')), 'Escribe una pregunta antes de enviarla.');
  await pagina.fill(conMarca('preguntar'), 'hola');
  await pagina.locator(conMarca('problema-de-la-portada')).waitFor({ state: 'hidden' });
  assert.deepEqual(lanzados(), []);
});

test('una pregunta de más no se envía y se queda escrita', E2E, async (t) => {
  const { pagina, lanzados } = await abrirPortada(t);
  await preguntar(pagina, DE_MAS);
  await pagina.locator(conMarca('caja-del-dialogo')).waitFor();
  assert.deepEqual([(await pagina.inputValue(conMarca('preguntar'))).length, lanzados()], [DE_MAS.length, []]);
});

test('Enter dos veces pregunta una', E2E, async (t) => {
  const { pagina, lanzados, hasta } = await abrirPortada(t, SIN_ARRANCAR);
  await preguntar(pagina, 'hola');
  await pagina.keyboard.press('Enter');
  await hasta(() => assert.equal(lanzados().length, 1));
});

test('mientras arranca, lo dice', E2E, async (t) => {
  const { pagina } = await abrirPortada(t, SIN_ARRANCAR);
  await preguntar(pagina, 'hola');
  await pagina.locator(conMarca('iniciando-agente')).waitFor();
});
