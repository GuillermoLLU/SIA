import { test } from 'node:test';
import assert from 'node:assert/strict';
import { rutaListarSkills } from '../rutas.js';
import { pedir } from '../../../shared/pruebas/ayudantes.js';
import { baseDeTablasFalsa, servirConContexto } from '../../compartido/pruebas/ayudantes.js';
import { ABRE_TODO, BASE_CON_SKILLS, BASE_DE_QUIEN_LLAMA, HUELLA_SGA, SKILLS, SOLO_LAB } from '../../compartido/pruebas/constantes.js';
import { HUELLA_AJENA } from './constantes.js';

for (const perms of [SOLO_LAB, null]) {
  test(`sin ser el dueño, solo las de sus proyectos, con su huella y su nombre y sin su token: ${JSON.stringify(perms)}`, async (t) => {
    const { db } = baseDeTablasFalsa(t, BASE_CON_SKILLS.tablas);
    const url = await servirConContexto(t, rutaListarSkills, { db, base: BASE_DE_QUIEN_LLAMA, perms });
    assert.deepEqual(await pedir(`${url}/skills`, 'GET'), { status: 200, body: [{ ...SKILLS[1], scope: HUELLA_SGA, scopeName: 'SGA' }] });
  });
}

test('el dueño, todas por id: las comunes sin proyecto y las de un proyecto que ya no está, sin nombre', async (t) => {
  const { db } = baseDeTablasFalsa(t, { ...BASE_CON_SKILLS.tablas, access_groups: BASE_CON_SKILLS.tablas.access_groups.slice(2) });
  const url = await servirConContexto(t, rutaListarSkills, { db, base: BASE_DE_QUIEN_LLAMA, perms: ABRE_TODO });
  const { status, body } = await pedir(`${url}/skills`, 'GET');
  assert.deepEqual([status, body.map(({ id, scope, scopeName }) => [id, scope, scopeName])], [200, [['ajena', HUELLA_AJENA, null], ['faq', HUELLA_SGA, 'SGA'], ['jira', null, null]]]);
});

for (const tabla of ['skills', 'access_groups']) {
  test(`si la base no deja leer ${tabla}, 503 con su motivo`, async (t) => {
    const { db } = baseDeTablasFalsa(t, BASE_CON_SKILLS.tablas, [['GET', tabla]]);
    const url = await servirConContexto(t, rutaListarSkills, { db, base: BASE_DE_QUIEN_LLAMA, perms: SOLO_LAB });
    assert.deepEqual(await pedir(`${url}/skills`, 'GET'), { status: 503, body: { error: `GET ${tabla}: la base no deja` } });
  });
}
