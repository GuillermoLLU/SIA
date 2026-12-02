import { test } from 'node:test';
import assert from 'node:assert/strict';
import { abrirSia } from '../../../ui/pruebas/ayudantes-e2e.js';
import { E2E } from '../../../ui/pruebas/constantes.js';
import { abrirLaboratorio, abrirSkill, aceptar, tarjetas, visibilidad } from './ayudantes-e2e.js';
import { BASE_CON_SKILLS, QUIEN_LLEVA_SKILLS, SALUDO_CON_UN_CHAT } from './constantes.js';

test('el Laboratorio enseña cada skill con su proyecto, la abre con su visibilidad y la publica en otro proyecto, sin que la pantalla reciba ningún token', E2E, async (t) => {
  const { pagina, pedir, errores } = await abrirSia(t, { usuario: QUIEN_LLEVA_SKILLS, base: BASE_CON_SKILLS });
  const recibido = [];
  pagina.on('response', async (respuesta) => { if (/\/api\/(skills|groups)/.test(respuesta.url())) recibido.push(await respuesta.text()); });
  await abrirLaboratorio(pagina);
  assert.deepEqual(await tarjetas(pagina), [['FAQ', 'SISU'], ['Jira', 'Común']]);
  await pagina.locator('#lab-cards .lab-card', { hasText: 'FAQ' }).click();
  await pagina.locator('#lab-work:not([hidden])').waitFor();
  assert.equal(await visibilidad(pagina), 'SISU');
  await pagina.click('#lab-scope-btn');
  await pagina.locator('#lab-scope [data-pick-opt]', { hasText: 'SGA' }).click();
  await pagina.click('#lab-publish');
  await pagina.locator('#dialog-body', { hasText: 'proyecto «SGA»' }).waitFor();
  await aceptar(pagina);
  await pagina.locator('#lab-state', { hasText: 'publicada ✓' }).waitFor();
  assert.deepEqual((await pedir('/skills')).map(({ id, scopeName }) => [id, scopeName]), [['faq', 'SGA'], ['jira', null]]);
  assert.equal(recibido.length > 0, true);
  assert.doesNotMatch(recibido.join(), /prj-/);
  assert.deepEqual(errores, []);
});

test('el dueño edita una común y volver lleva al catálogo, sobre la vista de la que se vino aunque se abriera otra desde el editor', E2E, async (t) => {
  const { pagina, errores } = await abrirSia(t, { usuario: { ...QUIEN_LLEVA_SKILLS, views: ['issues', 'metrics', 'lab'] }, base: BASE_CON_SKILLS });
  await pagina.click('#nav-metrics');
  await abrirLaboratorio(pagina);
  await abrirSkill(pagina, 'FAQ', 'faq');
  await abrirLaboratorio(pagina);
  await abrirSkill(pagina, 'Jira', 'jira');
  assert.equal(await pagina.isEnabled('#lab-publish'), true);
  await pagina.click('#lab-back');
  await pagina.locator('#lab-cards .lab-card', { hasText: 'Jira' }).waitFor();
  assert.deepEqual([await pagina.isVisible('#view-metrics'), errores], [true, []]);
});

test('«Actualizar» pone al día la paleta', E2E, async (t) => {
  const { pagina } = await abrirSia(t, { usuario: { ...QUIEN_LLEVA_SKILLS, views: ['chat', 'lab'] }, base: BASE_CON_SKILLS });
  await pagina.routeWebSocket(/\?a=/, (socket) => socket.send(JSON.stringify(SALUDO_CON_UN_CHAT)));
  await pagina.reload();
  await abrirLaboratorio(pagina);
  await pagina.click('#lab-refresh');
  await pagina.locator('#lab-status', { hasText: 'catálogo actualizado' }).waitFor();
  await pagina.keyboard.press('ControlOrMeta+k');
  await pagina.locator('#palette-list .skill-name').first().waitFor();
  assert.deepEqual((await pagina.locator('#palette-list .skill-name').allTextContents()).sort(), ['faq', 'jira']);
});

test('al cambiar los permisos, el catálogo se pone al día solo', E2E, async (t) => {
  const { pagina } = await abrirSia(t, { usuario: QUIEN_LLEVA_SKILLS, base: BASE_CON_SKILLS });
  await abrirLaboratorio(pagina);
  await pagina.route('**/api/admin/check', async (peticion) => {
    const respuesta = await peticion.fetch();
    const { base } = await respuesta.json();
    await peticion.fulfill({ json: { base: { ...base, perms: { ...base.perms, name: 'Otra' } } } });
  });
  const releidas = pagina.waitForRequest('**/api/skills');
  await pagina.evaluate(() => window.dispatchEvent(new Event('focus')));
  assert.equal((await releidas).method(), 'GET');
});
