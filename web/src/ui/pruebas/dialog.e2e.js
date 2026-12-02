import { test } from 'node:test';
import assert from 'node:assert/strict';
import { abrirSia } from './pruebas/ayudantes-e2e.js';
import { E2E } from './pruebas/constantes.js';
import { BASE_CON_SKILL_Y_ENLACE, QUIEN_VE_SKILLS_Y_ENLACES } from './pruebas/constantes-dialogo.js';

test('un diálogo nuevo no pisa al abierto: espera con la pantalla tapada, así que otro clic no abre nada más', E2E, async (t) => {
  const { pagina, errores } = await abrirSia(t, { usuario: QUIEN_VE_SKILLS_Y_ENLACES, base: BASE_CON_SKILL_Y_ENLACE });
  const retenida = Promise.withResolvers();
  await pagina.route('**/api/skills/jira', async (peticion) => {
    await retenida.promise;
    await peticion.abort();
  });
  await pagina.click('.top-ini');
  await pagina.click('button.settings-box[data-pane="skills"]');
  await pagina.locator('#lab-cards .lab-card', { hasText: 'Jira' }).click();
  await pagina.click('[data-act="edit"][data-i="0"]');
  const { x, y, width, height } = await pagina.locator('#link-f-delete').boundingBox();
  await pagina.click('#link-f-delete');
  const fallada = pagina.waitForEvent('requestfailed');
  retenida.resolve();
  await fallada;
  assert.equal(await pagina.textContent('#dialog-title'), 'Eliminar enlace');
  await pagina.click('#dialog-actions .lab-btn:not(.primary)');
  assert.equal(await pagina.isVisible('#dialog-overlay'), true);
  await pagina.mouse.dblclick(x + width / 2, y + height / 2);
  await pagina.locator('#dialog-title:visible', { hasText: 'No se pudo abrir la skill' }).waitFor();
  await pagina.click('#dialog-actions .primary');
  assert.deepEqual([await pagina.isVisible('#dialog-overlay'), errores], [false, []]);
});
