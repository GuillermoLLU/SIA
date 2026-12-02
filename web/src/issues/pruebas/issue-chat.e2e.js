import { test } from 'node:test';
import assert from 'node:assert/strict';
import { conMarca } from '../../ui/pruebas/ayudantes-marcas.js';
import { E2E } from '../../ui/pruebas/constantes.js';
import { abrirIssue, cerrarDialogo, enOtraPestana, escribir, iniciar } from './ayudantes-e2e.js';
import { PRESENTACION } from './constantes.js';
import { DE_MAS } from './constantes-copilot.js';

test('el chat de una issue arranca con sus datos, y al volver a ella sigue', E2E, async (t) => {
  const { pagina, errores, arrancar, hastaRecibir } = await iniciar(t);
  arrancar();
  await pagina.locator(conMarca('mensaje-mio')).waitFor();
  assert.deepEqual(await pagina.locator(conMarca('mensaje-mio')).allInnerTexts(), [PRESENTACION]);
  await pagina.click('[data-back]');
  await abrirIssue(pagina);
  await pagina.locator(conMarca('mensaje-mio')).waitFor();
  await escribir(pagina, 'dime más');
  await hastaRecibir([PRESENTACION, 'dime más']);
  assert.deepEqual(errores, []);
});

test('recargar mientras arranca vuelve a él, sin abrir otro', E2E, async (t) => {
  const { pagina, arrancar, hastaRecibir } = await iniciar(t);
  await pagina.reload();
  await abrirIssue(pagina);
  await pagina.locator(conMarca('caja-del-chat')).waitFor();
  await escribir(pagina, 'dime más');
  arrancar();
  await hastaRecibir([PRESENTACION, 'dime más']);
});

test('un mensaje de más o un modelo que no está se rechazan, y el chat sigue', E2E, async (t) => {
  const { pagina, arrancar, hastaRecibir } = await iniciar(t);
  arrancar();
  await pagina.locator(conMarca('mensaje-mio')).waitFor();
  await escribir(pagina, DE_MAS);
  await cerrarDialogo(pagina);
  assert.equal((await pagina.inputValue(conMarca('caja-del-chat'))).length, DE_MAS.length);
  await escribir(pagina, '/model noexiste');
  await cerrarDialogo(pagina);
  await escribir(pagina, 'dime más');
  await hastaRecibir([PRESENTACION, 'dime más']);
});

test('si otra pestaña toma el chat mientras arranca, la primera puede volver a él', E2E, async (t) => {
  const { pagina, arrancar, hastaRecibir } = await iniciar(t);
  const otra = await enOtraPestana(pagina);
  await otra.locator(conMarca('caja-del-chat')).waitFor();
  await pagina.click('[data-chat-again]');
  await pagina.locator(conMarca('caja-del-chat')).waitFor();
  arrancar();
  await escribir(pagina, 'dime más');
  await hastaRecibir([PRESENTACION, 'dime más']);
});
