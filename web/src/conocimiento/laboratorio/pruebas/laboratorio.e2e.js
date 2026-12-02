import { test } from 'node:test';
import assert from 'node:assert/strict';
import { abrirSia } from '../../../ui/pruebas/ayudantes-e2e.js';
import { conMarca } from '../../../ui/pruebas/ayudantes-marcas.js';
import { E2E } from '../../../ui/pruebas/constantes.js';
import { abrirLaboratorio, abrirSkill, tarjetas } from './ayudantes-e2e.js';
import { BASE_CON_SKILLS, BOTON_DE_VISIBILIDAD, HUELLA_SGA, QUIEN_LLEVA_SKILLS } from './constantes.js';

test('el Laboratorio enseña cada skill con su proyecto, la abre con su visibilidad y la publica en otro proyecto, sin que la pantalla reciba ningún token', E2E, async (t) => {
  const { pagina, pedir, errores } = await abrirSia(t, { usuario: QUIEN_LLEVA_SKILLS, base: BASE_CON_SKILLS });
  const recibido = [];
  pagina.on('response', async (respuesta) => { if (/\/api\/(skills|groups)/.test(respuesta.url())) recibido.push(await respuesta.text()); });
  await abrirLaboratorio(pagina);
  assert.deepEqual(await tarjetas(pagina), [['faq', 'dataSISU'], ['jira', 'dataComún']]);
  await abrirSkill(pagina, 'faq');
  assert.equal(await pagina.textContent(BOTON_DE_VISIBILIDAD), 'SISU');
  await pagina.click(BOTON_DE_VISIBILIDAD);
  await pagina.click(`${conMarca('visibilidad')} [data-pick-opt="${HUELLA_SGA}"]`);
  await pagina.click(conMarca('publicar-skill'));
  const publicada = pagina.waitForResponse('**/api/skills/publish');
  await pagina.click(conMarca('aceptar'));
  await publicada;
  assert.deepEqual((await pedir('/skills')).map(({ id, scopeName }) => [id, scopeName]), [['faq', 'SGA'], ['jira', null]]);
  assert.equal(recibido.length > 0, true);
  assert.doesNotMatch(recibido.join(), /prj-/);
  assert.deepEqual(errores, []);
});

test('el dueño edita una común y volver lleva al catálogo, sobre la vista de la que se vino aunque se abriera otra desde el editor', E2E, async (t) => {
  const { pagina, errores } = await abrirSia(t, { usuario: { ...QUIEN_LLEVA_SKILLS, views: ['issues', 'metrics', 'lab'] }, base: BASE_CON_SKILLS });
  await pagina.click(conMarca('ir-a-metricas'));
  await abrirLaboratorio(pagina);
  await abrirSkill(pagina, 'faq');
  await abrirLaboratorio(pagina);
  await abrirSkill(pagina, 'jira');
  await pagina.locator(conMarca('editor-de-skill')).waitFor();
  assert.equal(await pagina.isEnabled(conMarca('publicar-skill')), true);
  await pagina.click(conMarca('volver-al-catalogo'));
  await pagina.locator('[data-skill="jira"]').waitFor();
  assert.deepEqual([await pagina.isVisible(conMarca('vista-de-metricas')), errores], [true, []]);
});
