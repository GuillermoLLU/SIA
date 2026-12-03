import { test } from 'node:test';
import assert from 'node:assert/strict';
import { abrirSia } from '../../../ui/pruebas/ayudantes-e2e.js';
import { conMarca } from '../../../ui/pruebas/ayudantes-marcas.js';
import { E2E } from '../../../ui/pruebas/constantes.js';
import { cambiosEnviados, conFotoYNota } from './ayudantes-e2e.js';
import { QUIEN_EDITA, TEXTO_E2E } from './constantes-e2e.js';

test('Editar la nota propia: vacía dice que falta; con texto, con doble clic, la guarda una sola vez y avisa; Escape cancela sin guardar', E2E, async (t) => {
  const { pagina, errores } = await abrirSia(t, { usuario: QUIEN_EDITA, entorno: conFotoYNota });
  await pagina.click('[data-id="INC1"]');
  await pagina.click('[data-wtab="notes"]');
  await pagina.click('[data-edit-note="n7"]');
  await pagina.fill(conMarca('nota-editada'), '');
  await pagina.click(conMarca('guardar-la-edicion'));
  await pagina.waitForSelector(`${conMarca('error-de-la-edicion')}:not([hidden])`);
  await pagina.fill(conMarca('nota-editada'), TEXTO_E2E);
  assert.equal(await pagina.isHidden(conMarca('error-de-la-edicion')), true);
  const enviados = cambiosEnviados(pagina);
  await pagina.dblclick(conMarca('guardar-la-edicion'));
  await pagina.waitForSelector(`${conMarca('aviso')}:not([hidden])`);
  await pagina.waitForSelector('[data-note-edit]', { state: 'detached' });
  await pagina.click('[data-edit-note="n7"]');
  await pagina.waitForSelector('[data-note-edit]');
  await pagina.keyboard.press('Escape');
  await pagina.waitForSelector('[data-note-edit]', { state: 'detached' });
  assert.deepEqual([enviados, errores], [[{ body: TEXTO_E2E }], []]);
});
