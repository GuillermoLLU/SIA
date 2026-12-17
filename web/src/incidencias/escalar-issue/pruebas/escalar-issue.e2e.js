import { test } from 'node:test';
import assert from 'node:assert/strict';
import { abrirSia } from '../../../ui/pruebas/ayudantes-e2e.js';
import { conMarca } from '../../../ui/pruebas/ayudantes-marcas.js';
import { E2E } from '../../../ui/pruebas/constantes.js';
import { abrirEscalar, conFoto, contarEnvios, esperarCoincidencias, peticionesQueCambian } from './ayudantes-e2e.js';
import { COMENTARIO_E2E, FOTO, FOTO_SIN_ANALISIS, MOTIVO_E2E, QUIEN_ESCALA } from './constantes-e2e.js';

test('Escalar una issue mía de la mesa a un equipo de desarrollo: destino, motivo y lo que pide; con doble clic se escala una sola vez y el borrador desaparece', E2E, async (t) => {
  const { pagina, pedir, errores } = await abrirSia(t, { usuario: QUIEN_ESCALA, entorno: conFoto(FOTO) });
  await abrirEscalar(pagina);
  await esperarCoincidencias(pagina);
  await pagina.click('[data-step-next]');
  await pagina.click('[data-step-next]');
  await pagina.locator(conMarca('aviso-de-lo-que-falta')).waitFor();
  assert.equal(await pagina.getAttribute('[data-act-form="escalate"]', 'data-step'), '2');
  await pagina.click(`${conMarca('destino')}:has([name="dest"][value="sisupac"])`);
  await pagina.click('[data-step-next]');
  await pagina.fill('[data-ed="reason"]', MOTIVO_E2E);
  await pagina.click('[data-step-next]');
  for (const minimo of await pagina.$$('[data-min]')) await minimo.check({ force: true });
  await pagina.click('[data-step-next]');
  await pagina.waitForSelector('[data-confirm-send]:not([hidden])', { timeout: 15_000 });
  const enviados = contarEnvios(pagina);
  await pagina.dblclick('[data-confirm-send]');
  await pagina.waitForSelector('[data-esc-close]:not([hidden])', { timeout: 15_000 });
  assert.deepEqual(enviados.map(({ mode, dest, reason }) => ({ mode, dest, reason })), [{ mode: 'escalate', dest: 'sisupac', reason: MOTIVO_E2E }]);
  assert.equal((await pedir('/issues/INC1/escalate')).draft, null);
  await pagina.click('[data-esc-close]');
  await pagina.waitForSelector('[data-act-form="escalate"]', { state: 'detached' });
  assert.deepEqual(errores, []);
});

test('Unir una issue mía a un ticket ya escalado que se escribe: el ticket se reconoce, se pide el comentario y, con doble clic, se une una sola vez', E2E, async (t) => {
  const { pagina, errores } = await abrirSia(t, { usuario: QUIEN_ESCALA, entorno: conFoto(FOTO) });
  await abrirEscalar(pagina);
  await esperarCoincidencias(pagina);
  await pagina.fill('[name="linkedOther"]', 'tec: sisupac-77');
  await pagina.locator(`[data-esc-linked] ${conMarca('ticket-reconocido')}`).waitFor();
  await pagina.click('[data-step-next]');
  await pagina.locator(`${conMarca('dialogo')}:not([hidden])`).waitFor();
  await pagina.click(conMarca('aceptar'));
  await pagina.fill('[name="comment"]', COMENTARIO_E2E);
  const enviados = contarEnvios(pagina);
  await pagina.dblclick('[data-confirm-send]');
  await pagina.waitForSelector('[data-esc-close]:not([hidden])', { timeout: 15_000 });
  assert.deepEqual(enviados.map(({ mode, linked, linkedOther, comment }) => ({ mode, linked, linkedOther, comment })), [{ mode: 'link', linked: 'other', linkedOther: 'tec: sisupac-77', comment: COMENTARIO_E2E }]);
  assert.deepEqual(errores, []);
});

test('Escalar sin el análisis escrito en Remedy: sale el aviso con la nota que falta y no deja empezar', E2E, async (t) => {
  const { pagina, errores } = await abrirSia(t, { usuario: QUIEN_ESCALA, entorno: conFoto(FOTO_SIN_ANALISIS) });
  await abrirEscalar(pagina);
  await pagina.waitForSelector('[data-escalate-chat]');
  assert.equal(await pagina.locator('[data-act-form="escalate"]').count(), 0);
  assert.deepEqual([await pagina.locator(conMarca('nota-que-falta')).count(), await pagina.locator(conMarca('nota-escrita')).count()], [1, 3]);
  assert.deepEqual(errores, []);
});

test('Cerrar Escalar con Escape mientras busca escalados: la ventana se va y «Escalar» se puede volver a abrir', E2E, async (t) => {
  const { pagina, errores } = await abrirSia(t, { usuario: QUIEN_ESCALA, entorno: conFoto(FOTO) });
  await abrirEscalar(pagina);
  await pagina.waitForSelector(conMarca('buscando-escalados'));
  await pagina.keyboard.press('Escape');
  await pagina.waitForSelector('[data-act-form="escalate"]', { state: 'detached' });
  await pagina.waitForSelector('[data-act="escalate"]:not([disabled])', { timeout: 5_000 });
  await pagina.click('[data-act="escalate"]');
  await esperarCoincidencias(pagina);
  assert.deepEqual(errores, []);
});

test('Escalado por fuera: desde el primer paso abre su panel; apretar dentro y soltar fuera no cierra; con plataforma y enlace, con doble clic, cierra y avisa sin escalar', E2E, async (t) => {
  const { pagina, errores } = await abrirSia(t, { usuario: QUIEN_ESCALA, entorno: conFoto(FOTO) });
  await abrirEscalar(pagina);
  await esperarCoincidencias(pagina);
  await pagina.click(conMarca('abrir-escalado-por-fuera'));
  await pagina.waitForSelector(`${conMarca('plataforma-del-escalado-por-fuera')}:visible`);
  await pagina.fill(conMarca('plataforma-del-escalado-por-fuera'), 'Correo a Teleco');
  await pagina.fill(conMarca('enlace-del-escalado-por-fuera'), 'https://jira.test/browse/TEC-1');
  const nota = await pagina.locator(conMarca('nota-del-escalado-por-fuera')).boundingBox();
  await pagina.mouse.move(nota.x + 10, nota.y + 10);
  await pagina.mouse.down();
  await pagina.mouse.move(5, 5);
  await pagina.mouse.up();
  assert.equal(await pagina.inputValue(conMarca('plataforma-del-escalado-por-fuera')), 'Correo a Teleco');
  const cambios = peticionesQueCambian(pagina);
  await pagina.dblclick(conMarca('registrar-el-escalado-por-fuera'));
  await pagina.waitForSelector('[data-act-form="escalate"]', { state: 'detached' });
  await pagina.waitForSelector(`${conMarca('aviso')}:not([hidden])`);
  assert.deepEqual([cambios, errores], [[], []]);
});
