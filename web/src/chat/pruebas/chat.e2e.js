import { test } from 'node:test';
import assert from 'node:assert/strict';
import { abrirSia } from '../../ui/pruebas/ayudantes-e2e.js';
import { conMarca } from '../../ui/pruebas/ayudantes-marcas.js';
import { E2E } from '../../ui/pruebas/constantes.js';
import { conCopilot, esperarA, ordenar, preguntar } from './ayudantes-e2e.js';
import { ADIOS, QUIEN_CHATEA, QUIEN_CHATEA_Y_MIRA } from './constantes-copilot.js';

test('un chat no recibe las órdenes que se le mandan mientras arranca; en marcha, sí; terminado, ya no', E2E, async (t) => {
  const copilot = conCopilot();
  const { pagina, errores } = await abrirSia(t, { usuario: QUIEN_CHATEA, entorno: copilot.entorno });
  await preguntar(pagina, 'hola');
  await ordenar(pagina, 'pronto');
  await pagina.locator(conMarca('problema-al-describir')).waitFor();
  await pagina.keyboard.press('Escape');
  copilot.arrancar();
  await pagina.locator(conMarca('caja-del-chat')).waitFor();
  await ordenar(pagina, 'a tiempo');
  await esperarA(() => copilot.recibidos().length === 2);
  await pagina.fill(conMarca('caja-del-chat'), ADIOS);
  await pagina.press(conMarca('caja-del-chat'), 'Enter');
  await esperarA(() => pagina.locator(conMarca('caja-del-chat')).isDisabled());
  await ordenar(pagina, 'tarde');
  await pagina.locator(conMarca('problema-al-describir')).waitFor();
  assert.deepEqual(copilot.recibidos().map((texto) => texto.slice(-8)), ['hola', 'a tiempo', ADIOS]);
  assert.deepEqual(errores, []);
});

test('cambiar de vista y volver mientras un chat arranca no lo estropea', E2E, async (t) => {
  const copilot = conCopilot();
  const { pagina, errores } = await abrirSia(t, { usuario: QUIEN_CHATEA_Y_MIRA, entorno: copilot.entorno });
  await pagina.click(conMarca('ir-al-chat'));
  await preguntar(pagina, 'hola');
  await pagina.click(conMarca('ir-al-chat'));
  await pagina.locator(conMarca('vista-de-metricas')).waitFor();
  await pagina.click(conMarca('ir-al-chat'));
  copilot.arrancar();
  await pagina.locator(conMarca('caja-del-chat')).waitFor();
  await esperarA(() => copilot.recibidos().length === 1);
  assert.deepEqual(errores, []);
});
