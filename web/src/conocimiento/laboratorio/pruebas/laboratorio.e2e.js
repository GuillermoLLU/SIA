import { test } from 'node:test';
import assert from 'node:assert/strict';
import { abrirSia } from '../../../ui/pruebas/ayudantes-e2e.js';
import { E2E } from '../../../ui/pruebas/constantes.js';
import { abrirLaboratorio, aceptar, lento, tarjetas, visibilidad } from './ayudantes-e2e.js';
import { BASE_CON_SKILLS, QUIEN_LLEVA_SKILLS, SKILL_MD_VACIO } from './constantes.js';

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
  await pagina.fill('#lab-textarea', '  ');
  await pagina.click('#lab-publish');
  await aceptar(pagina);
  await pagina.locator('#dialog-body', { hasText: SKILL_MD_VACIO }).waitFor();
  await aceptar(pagina);
  await pagina.fill('#lab-textarea', '---\ncommandLabel: FAQ\ncommandDescription: Usa "hola"\n---');
  await pagina.click('#lab-publish');
  await pagina.locator('#dialog-body', { hasText: 'proyecto «SGA»' }).waitFor();
  await aceptar(pagina);
  await pagina.locator('#lab-state', { hasText: 'publicada ✓' }).waitFor();
  assert.deepEqual((await pedir('/skills')).map(({ id, scopeName, description }) => [id, scopeName, description]), [['faq', 'SGA', 'Usa "hola"'], ['jira', null, '']]);
  assert.equal(recibido.length > 0, true);
  assert.doesNotMatch(recibido.join(), /prj-/);
  assert.deepEqual(errores, []);
});

test('un borrador nuevo se guarda, y volver mientras se publica espera: queda publicada una vez, sin borrador y sin errores', E2E, async (t) => {
  const { pagina, pedir, errores } = await abrirSia(t, { usuario: QUIEN_LLEVA_SKILLS, base: BASE_CON_SKILLS });
  await abrirLaboratorio(pagina);
  await pagina.click('#lab-cards .new');
  await pagina.fill('#dialog-body input', 'prisa');
  await aceptar(pagina);
  await pagina.click('#lab-save');
  await pagina.locator('#lab-state', { hasText: 'borrador guardado' }).waitFor();
  await lento(pagina, '**/api/skills/publish');
  await pagina.click('#lab-publish');
  await aceptar(pagina);
  await pagina.click('#lab-back');
  await pagina.locator('#lab-cards .lab-card', { hasText: 'prisa · v1.0.0' }).waitFor();
  assert.deepEqual([await pedir('/drafts'), (await pedir('/skills')).map(({ id }) => id), await pagina.isVisible('#dialog-overlay'), errores], [[], ['faq', 'jira', 'prisa'], false, []]);
});

test('abrir otra skill mientras se borra una no cierra su editor ni pierde lo escrito', E2E, async (t) => {
  const { pagina, pedir, errores } = await abrirSia(t, { usuario: QUIEN_LLEVA_SKILLS, base: BASE_CON_SKILLS });
  await abrirLaboratorio(pagina);
  await pagina.locator('#lab-cards .lab-card', { hasText: 'FAQ' }).click();
  await pagina.locator('#lab-work:not([hidden])').waitFor();
  await lento(pagina, '**/api/skills/faq');
  await pagina.click('#lab-delete');
  await aceptar(pagina);
  await pagina.click('#lab-back');
  await pagina.locator('#lab-cards .lab-card', { hasText: 'FAQ' }).waitFor({ state: 'detached' });
  await pagina.locator('#lab-cards .lab-card', { hasText: 'Jira' }).click();
  await pagina.locator('#lab-skill-id', { hasText: 'jira' }).waitFor();
  await pagina.fill('#lab-textarea', 'cambio mío');
  assert.deepEqual([await pagina.inputValue('#lab-textarea'), (await pedir('/skills')).map(({ id }) => id), errores], ['cambio mío', ['jira'], []]);
});
