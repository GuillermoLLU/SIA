import { test } from 'node:test';
import assert from 'node:assert/strict';
import { rutaVerSkill } from '../rutas.js';
import { pedir } from '../../../shared/pruebas/ayudantes.js';
import { baseDeTablasFalsa, servirConContexto } from '../../compartido/pruebas/ayudantes.js';
import { BASE_CON_SKILLS, HUELLA_SGA, ID_MAL, IDS_DE_SKILL_EN_EL_LIMITE, IDS_DE_SKILL_NO_VALIDOS, SKILLS } from '../../compartido/pruebas/constantes.js';
import { FICHEROS_DE_FAQ, NO_ENCONTRADA } from './constantes.js';

test('da la skill con la huella de su proyecto y solo sus ficheros, por ruta y con su contenido tal cual', async (t) => {
  const { db } = baseDeTablasFalsa(t, { skills: SKILLS, skill_files: BASE_CON_SKILLS.tablas.skill_files.toReversed() });
  const url = await servirConContexto(t, rutaVerSkill, { db });
  assert.deepEqual(await pedir(`${url}/skills/faq`, 'GET'), { status: 200, body: { ...SKILLS[1], scope: HUELLA_SGA, files: FICHEROS_DE_FAQ } });
});

test('una común no tiene proyecto', async (t) => {
  const { db } = baseDeTablasFalsa(t, BASE_CON_SKILLS.tablas);
  const url = await servirConContexto(t, rutaVerSkill, { db });
  assert.equal((await pedir(`${url}/skills/jira`, 'GET')).body.scope, null);
});

for (const id of IDS_DE_SKILL_EN_EL_LIMITE) {
  test(`un id en el límite que no está, 404: ${id}`, async (t) => {
    const { db } = baseDeTablasFalsa(t, { ...BASE_CON_SKILLS.tablas, skills: [] });
    const url = await servirConContexto(t, rutaVerSkill, { db });
    assert.deepEqual(await pedir(`${url}/skills/${id}`, 'GET'), { status: 404, body: { error: NO_ENCONTRADA } });
  });
}

for (const id of IDS_DE_SKILL_NO_VALIDOS) {
  test(`un id que no vale, 400: ${id}`, async (t) => {
    const { db } = baseDeTablasFalsa(t, BASE_CON_SKILLS.tablas);
    const url = await servirConContexto(t, rutaVerSkill, { db });
    assert.deepEqual(await pedir(`${url}/skills/${id}`, 'GET'), { status: 400, body: { error: ID_MAL } });
  });
}

for (const tabla of ['skills', 'skill_files']) {
  test(`si la base no deja leer ${tabla}, 503 con su motivo`, async (t) => {
    const { db } = baseDeTablasFalsa(t, BASE_CON_SKILLS.tablas, [['GET', `${tabla}?`]]);
    const url = await servirConContexto(t, rutaVerSkill, { db });
    assert.deepEqual(await pedir(`${url}/skills/faq`, 'GET'), { status: 503, body: { error: `GET ${tabla}?: la base no deja` } });
  });
}
