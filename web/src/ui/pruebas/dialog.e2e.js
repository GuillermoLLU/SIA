import { test } from 'node:test';
import assert from 'node:assert/strict';
import { abrirSia } from './ayudantes-e2e.js';
import { conMarca } from './ayudantes-marcas.js';
import { E2E } from './constantes.js';
import { abrirSkills } from './ayudantes-dialogo-e2e.js';
import { BASE_CON_SKILL, QUIEN_VE_SKILLS } from './constantes-dialogo.js';

test('un diálogo que sigue a otro espera con la pantalla tapada: un segundo Enter seguido no lo responde', E2E, async (t) => {
  const { pagina, errores } = await abrirSia(t, { usuario: QUIEN_VE_SKILLS, base: BASE_CON_SKILL });
  await abrirSkills(pagina);
  await pagina.click('[data-skill="jira"]');
  await pagina.fill(conMarca('contenido-del-fichero'), 'cambio');
  await abrirSkills(pagina);
  await pagina.click(conMarca('crear-skill'));
  await pagina.fill(conMarca('respuesta'), 'otra');
  await pagina.keyboard.press('Enter');
  assert.deepEqual([await pagina.isVisible(conMarca('dialogo')), await pagina.isVisible(conMarca('caja-del-dialogo'))], [true, false]);
  await pagina.keyboard.press('Enter');
  await pagina.locator(conMarca('cancelar')).waitFor();
  assert.equal(await pagina.locator(conMarca('respuesta')).count(), 0);
  await pagina.click(conMarca('cancelar'));
  assert.deepEqual([await pagina.isVisible(conMarca('dialogo')), errores], [false, []]);
});
