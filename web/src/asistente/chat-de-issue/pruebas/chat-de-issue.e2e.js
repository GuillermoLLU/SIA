import { test } from 'node:test';
import assert from 'node:assert/strict';
import { conMarca } from '../../../ui/pruebas/ayudantes-marcas.js';
import { E2E } from '../../../ui/pruebas/constantes.js';
import { conCortes, escribir } from '../../compartido/pruebas/ayudantes-e2e.js';
import { SIN_ARRANCAR } from '../../compartido/pruebas/constantes.js';
import { abrir, abrirIssue, iniciar, issueEnOtraPestana } from './ayudantes-e2e.js';
import { DE_MAS, PRESENTACION } from './constantes.js';

test('arranca con los datos de la issue, una vez aunque se pulse dos', E2E, async (t) => {
  const { pagina, errores, lanzados, hasta } = await abrir(t);
  await pagina.dblclick(conMarca('iniciar-resolucion'));
  await pagina.locator(conMarca('mensaje-mio')).waitFor();
  await hasta(async () => assert.deepEqual([await pagina.locator(conMarca('mensaje-mio')).allInnerTexts(), lanzados().length], [[PRESENTACION], 1]));
  assert.deepEqual(errores, []);
});

test('al salir de la issue y volver, sigue', E2E, async (t) => {
  const { pagina, dichos, hasta } = await iniciar(t);
  await pagina.locator(conMarca('mensaje-mio')).waitFor();
  await pagina.click('[data-back]');
  await abrirIssue(pagina);
  await pagina.locator(conMarca('mensaje-mio')).waitFor();
  await escribir(pagina, 'dime más');
  await hasta(() => assert.deepEqual(dichos(), [PRESENTACION, 'dime más']));
});

test('recargar mientras arranca vuelve a él, sin abrir otro', E2E, async (t) => {
  const { pagina, responder, lanzados, dichos, hasta } = await iniciar(t, SIN_ARRANCAR);
  await pagina.reload();
  await abrirIssue(pagina);
  await pagina.locator(conMarca('caja-del-chat')).waitFor();
  await escribir(pagina, 'dime más');
  responder({});
  await hasta(() => assert.deepEqual([dichos(), lanzados().length], [[PRESENTACION, 'dime más'], 1]));
});

test('un mensaje de más se rechaza y se queda escrito', E2E, async (t) => {
  const { pagina } = await iniciar(t);
  await pagina.locator(conMarca('mensaje-mio')).waitFor();
  await escribir(pagina, DE_MAS);
  await pagina.locator(conMarca('caja-del-dialogo')).waitFor();
  assert.equal((await pagina.inputValue(conMarca('caja-del-chat'))).length, DE_MAS.length);
});

test('si otra pestaña toma el chat mientras arranca, la primera puede volver a él', E2E, async (t) => {
  const { pagina, responder, dichos, hasta } = await iniciar(t, SIN_ARRANCAR);
  const otra = await issueEnOtraPestana(pagina);
  await otra.locator(conMarca('caja-del-chat')).waitFor();
  await pagina.click(conMarca('iniciar-otra'));
  await pagina.locator(conMarca('caja-del-chat')).waitFor();
  responder({});
  await escribir(pagina, 'dime más');
  await hasta(() => assert.deepEqual(dichos(), [PRESENTACION, 'dime más']));
});

test('sin el conocimiento de su origen, el botón se apaga y lo dice', E2E, async (t) => {
  const { pagina, lanzados } = await abrir(t);
  await pagina.route('**/api/access/projects', (ruta) => ruta.fulfill({ json: [] }));
  await pagina.click(conMarca('iniciar-resolucion'));
  assert.equal(await pagina.innerText(conMarca('problema-del-chat-de-la-issue')), 'No tienes acceso al conocimiento de SGA.');
  assert.deepEqual([await pagina.isDisabled(conMarca('iniciar-resolucion')), lanzados()], [true, []]);
});

test('si no cargan los proyectos, el botón se apaga y lo dice', E2E, async (t) => {
  const { pagina } = await abrir(t);
  await pagina.route('**/api/access/projects', (ruta) => ruta.abort());
  await pagina.click(conMarca('iniciar-resolucion'));
  assert.equal(await pagina.innerText(conMarca('problema-del-chat-de-la-issue')), 'No se pudieron cargar los proyectos de conocimiento.');
});

test('si se corta con la conversación a la vista, lo dice en ella', E2E, async (t) => {
  const { pagina } = await iniciar(t);
  const { cortar } = await conCortes(pagina);
  await abrirIssue(pagina);
  await pagina.locator(conMarca('mensaje-mio')).waitFor();
  await cortar();
  assert.equal(await pagina.innerText(conMarca('mensaje-de-copilot')), 'Sin conexión con SIA: vuelve a abrir la issue.');
});

test('pulsar dos veces «Iniciar otra» abre una sola conversación', E2E, async (t) => {
  const { pagina } = await iniciar(t, SIN_ARRANCAR);
  const otra = await issueEnOtraPestana(pagina);
  await otra.locator(conMarca('caja-del-chat')).waitFor();
  await pagina.dblclick(conMarca('iniciar-otra'));
  await pagina.locator(conMarca('caja-del-chat')).waitFor();
  await pagina.waitForTimeout(500);
  assert.equal(await pagina.locator(conMarca('caja-del-chat')).count(), 1);
});
