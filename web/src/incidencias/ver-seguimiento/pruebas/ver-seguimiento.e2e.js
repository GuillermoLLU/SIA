import { test } from 'node:test';
import assert from 'node:assert/strict';
import { abrirSia } from '../../../ui/pruebas/ayudantes-e2e.js';
import { E2E } from '../../../ui/pruebas/constantes.js';
import { conFoto, conNotaPropia, desplegada } from './ayudantes-e2e.js';
import { QUIEN_SIGUE } from './constantes-e2e.js';

test('Seguimiento: las notas de Remedy y la propia, todo plegado y con Editar en la propia; una nota se despliega y se pliega con clic, Intro y espacio', E2E, async (t) => {
  const { pagina, errores } = await abrirSia(t, { usuario: QUIEN_SIGUE, entorno: (casa) => conNotaPropia(conFoto(casa)) });
  await pagina.click('[data-id="INC1"]');
  await pagina.click('[data-wtab="notes"]');
  await pagina.waitForSelector('[data-notes-list] [data-note-key="n7"]');
  const claves = await pagina.$$eval('[data-notes-list] [data-note-key]', (notas) => notas.map((nota) => nota.dataset.noteKey));
  assert.deepEqual([claves, await pagina.locator('[data-note-fold][aria-expanded="true"]').count(), await pagina.locator('[data-edit-note="n7"]').count()], [['r0', 'r1', 'n7'], 0, 1]);
  await pagina.click('[data-note-key="r0"] [data-note-fold]');
  assert.equal(await desplegada(pagina, 'r0'), 'true');
  await pagina.focus('[data-note-key="r0"] [data-note-fold]');
  await pagina.keyboard.press('Enter');
  assert.equal(await desplegada(pagina, 'r0'), 'false');
  await pagina.focus('[data-note-key="r0"] [data-note-fold]');
  await pagina.keyboard.press(' ');
  assert.deepEqual([await desplegada(pagina, 'r0'), errores], ['true', []]);
});
