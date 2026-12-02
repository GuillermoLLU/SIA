import { test } from 'node:test';
import assert from 'node:assert/strict';
import { abrirSia } from '../../ui/pruebas/ayudantes-e2e.js';
import { conMarca } from '../../ui/pruebas/ayudantes-marcas.js';
import { E2E } from '../../ui/pruebas/constantes.js';
import { abrirChat, conCopilot, cerrarChat, cerrarDialogo, enOtraPestana, escribir, esperarA, mensajes, ordenar, preguntar } from './ayudantes-e2e.js';
import { ADIOS, DE_MAS, PLAN, QUIEN_CHATEA, QUIEN_CHATEA_Y_MIRA } from './constantes-copilot.js';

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

test('un mensaje de más no se envía: se dice y se queda escrito, en la portada y en el chat', E2E, async (t) => {
  const copilot = conCopilot();
  const { pagina } = await abrirSia(t, { usuario: QUIEN_CHATEA, entorno: copilot.entorno });
  await preguntar(pagina, DE_MAS);
  await cerrarDialogo(pagina);
  assert.equal((await pagina.inputValue(conMarca('preguntar'))).length, DE_MAS.length);
  copilot.arrancar();
  await preguntar(pagina, 'hola');
  await pagina.locator(conMarca('caja-del-chat')).waitFor();
  await escribir(pagina, DE_MAS);
  await cerrarDialogo(pagina);
  assert.deepEqual([(await pagina.inputValue(conMarca('caja-del-chat'))).length, await mensajes(pagina, 'sin-eco'), copilot.recibidos()], [DE_MAS.length, [], ['hola']]);
});

test('una pregunta larga llega entera', E2E, async (t) => {
  const copilot = conCopilot();
  const { pagina } = await abrirChat(t, copilot, 'c'.repeat(5000));
  await esperarA(async () => (await mensajes(pagina, 'mio')).length === 1);
  assert.deepEqual([await mensajes(pagina, 'sin-eco'), copilot.recibidos().map(({ length }) => length)], [[], [5000]]);
});

test('dos mensajes seguidos mientras propone un plan llegan juntos y se ven una vez', E2E, async (t) => {
  const copilot = conCopilot();
  const { pagina } = await abrirChat(t, copilot, PLAN);
  await pagina.locator(conMarca('aprobar-el-plan')).waitFor();
  await escribir(pagina, 'cambio uno');
  await escribir(pagina, 'cambio dos');
  await esperarA(async () => (await mensajes(pagina, 'mio')).length === 2);
  assert.deepEqual([await mensajes(pagina, 'mio'), await mensajes(pagina, 'sin-eco'), copilot.recibidos()], [[PLAN, 'cambio uno\ncambio dos'], [], [PLAN, 'cambio uno\ncambio dos']]);
});

test('cambiar de modelo escribiéndolo no deja mensaje; uno que no está se rechaza', E2E, async (t) => {
  const copilot = conCopilot();
  const { pagina } = await abrirChat(t, copilot, 'hola');
  await esperarA(async () => (await mensajes(pagina, 'mio')).length === 1);
  await escribir(pagina, '/model noexiste');
  await cerrarDialogo(pagina);
  await escribir(pagina, '/effort jaja');
  await cerrarDialogo(pagina);
  await escribir(pagina, '/model sol');
  await esperarA(() => copilot.modelos().length === 2);
  assert.deepEqual([copilot.modelos(), await mensajes(pagina, 'sin-eco'), copilot.recibidos()], [['auto', 'sol'], [], ['hola']]);
});

test('recargar mientras arranca deja el chat abierto, sin abrir otro', E2E, async (t) => {
  const copilot = conCopilot();
  const { pagina } = await abrirSia(t, { usuario: QUIEN_CHATEA, entorno: copilot.entorno });
  await preguntar(pagina, 'primera');
  await esperarA(() => copilot.lanzados() === 1);
  await pagina.reload();
  await pagina.locator(conMarca('caja-del-chat')).waitFor();
  await escribir(pagina, 'segunda');
  copilot.arrancar();
  await esperarA(() => copilot.recibidos().length === 2);
  assert.deepEqual([copilot.recibidos(), copilot.lanzados(), await pagina.locator(conMarca('preguntar')).isVisible()], [['primera', 'segunda'], 1, false]);
});

test('cerrar un chat mientras arranca lo cancela: al recargar no vuelve, y a Copilot no le llega nada', E2E, async (t) => {
  const copilot = conCopilot();
  const { pagina } = await abrirSia(t, { usuario: QUIEN_CHATEA, entorno: copilot.entorno });
  await preguntar(pagina, 'primera');
  await esperarA(() => copilot.lanzados() === 1);
  await pagina.reload();
  await pagina.locator(conMarca('caja-del-chat')).waitFor();
  await cerrarChat(pagina);
  await pagina.locator(conMarca('preguntar')).waitFor();
  await pagina.reload();
  await pagina.locator(conMarca('preguntar')).waitFor();
  copilot.arrancar();
  await preguntar(pagina, 'segunda');
  await esperarA(() => copilot.recibidos().length === 1);
  assert.deepEqual([copilot.recibidos(), copilot.vivos()], [['segunda'], 1]);
});

test('si otra pestaña toma un chat que arranca y lo cierra, la primera vuelve a su portada', E2E, async (t) => {
  const copilot = conCopilot();
  const { pagina } = await abrirSia(t, { usuario: QUIEN_CHATEA, entorno: copilot.entorno });
  await preguntar(pagina, 'primera');
  await esperarA(() => copilot.lanzados() === 1);
  const otra = await enOtraPestana(pagina);
  await otra.click(conMarca('traer-el-chat'));
  await pagina.locator(conMarca('traer-el-chat')).waitFor();
  await cerrarChat(otra);
  await pagina.locator(conMarca('traer-el-chat')).waitFor({ state: 'hidden' });
  assert.deepEqual([await pagina.isEnabled(conMarca('preguntar')), await otra.isEnabled(conMarca('preguntar'))], [true, true]);
});

test('un chat que arranca se puede traer de vuelta desde la otra pestaña', E2E, async (t) => {
  const copilot = conCopilot();
  const { pagina } = await abrirSia(t, { usuario: QUIEN_CHATEA, entorno: copilot.entorno });
  await preguntar(pagina, 'primera');
  await esperarA(() => copilot.lanzados() === 1);
  const otra = await enOtraPestana(pagina);
  await otra.click(conMarca('traer-el-chat'));
  await pagina.click(conMarca('traer-el-chat'));
  await otra.locator(conMarca('traer-el-chat')).waitFor();
  copilot.arrancar();
  await escribir(pagina, 'segunda');
  await esperarA(async () => (await mensajes(pagina, 'mio')).length === 2);
  assert.deepEqual([await mensajes(pagina, 'mio'), await mensajes(pagina, 'sin-eco'), copilot.recibidos()], [['primera', 'segunda'], [], ['primera', 'segunda']]);
});
