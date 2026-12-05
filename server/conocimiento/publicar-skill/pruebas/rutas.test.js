import { test } from 'node:test';
import assert from 'node:assert/strict';
import { pedir } from '../../../shared/pruebas/ayudantes.js';
import { ABRE_TODO, BASE_CON_SKILLS, BASE_DE_QUIEN_LLAMA, HUELLA_SGA, ID_MAL, NO_LABORATORIO, SKILLS, SOLO_LAB, SOLO_LECTURA } from '../../compartido/pruebas/constantes.js';
import { ficherosDe, laSkill, montar } from './ayudantes.js';
import { COMUN_SIN_PERMISO, COMUNES, CUERPOS_SIN_FICHEROS, EN_EL_LIMITE, FICHERO_MAL, FICHEROS_MAL, FUERA_DEL_LIMITE, HUELLA_AJENA, IDS_QUE_NO_VALEN, IDS_QUE_VALEN, MD, RUTA_MAL, RUTAS_QUE_NO_VALEN, RUTAS_QUE_VALEN, SIN_FICHEROS, SIN_SKILL_MD, SKILL_MD_VACIO, TOKEN_SGA, VACIOS, VISIBILIDAD_NO_VALIDA, VISIBILIDADES_QUE_NO_VALEN } from './constantes.js';

test('publica una nueva en uno de sus proyectos, con el token que da su huella, y sincroniza', async (t) => {
  t.mock.timers.enable({ apis: ['Date'], now: new Date('2026-12-02T10:00:00.000Z') });
  const { url, tablas, sincronizadas } = await montar(t, SOLO_LAB);
  const files = [MD, { path: 'phases/01.md', content: 'p' }];
  assert.deepEqual(await pedir(url, 'POST', { id: 'nueva', files, scope: HUELLA_SGA }), { status: 200, body: { ok: true, id: 'nueva', files: 2 } });
  assert.deepEqual(laSkill(tablas, 'nueva'), { id: 'nueva', label: 'Nueva', description: '', category: '', version: '1.0.0', enabled: true, scope: TOKEN_SGA, updated_at: '2026-12-02T10:00:00.000Z' });
  assert.deepEqual([ficherosDe(tablas, 'nueva'), sincronizadas], [files, [BASE_DE_QUIEN_LLAMA]]);
});

test('publicar sobre una suya cambia lo que cambia, quita lo que sobra y no toca las demás', async (t) => {
  const { url, tablas } = await montar(t, SOLO_LAB);
  assert.equal((await pedir(url, 'POST', { id: 'faq', files: [MD], scope: HUELLA_SGA })).status, 200);
  assert.deepEqual([ficherosDe(tablas, 'faq'), ficherosDe(tablas, 'jira').length, laSkill(tablas, 'faq').label, tablas.skills.length], [[MD], 1, 'Nueva', 3]);
});

test('publicar dos veces lo mismo deja lo mismo', async (t) => {
  const { url, tablas } = await montar(t, SOLO_LAB);
  await pedir(url, 'POST', { id: 'nueva', files: [MD], scope: HUELLA_SGA });
  await pedir(url, 'POST', { id: 'nueva', files: [MD], scope: HUELLA_SGA });
  assert.deepEqual([tablas.skills.length, ficherosDe(tablas, 'nueva')], [4, [MD]]);
});

for (const scope of COMUNES) {
  test(`una común no la publica quien no es el dueño: ${JSON.stringify(scope)}`, async (t) => {
    const { url, tablas, sincronizadas } = await montar(t, SOLO_LAB);
    assert.deepEqual(await pedir(url, 'POST', { id: 'nueva', files: [MD], scope }), { status: 403, body: { error: COMUN_SIN_PERMISO } });
    assert.deepEqual([tablas.skills, sincronizadas], [SKILLS, []]);
  });

  test(`el dueño publica una común: ${JSON.stringify(scope)}`, async (t) => {
    const { url, tablas } = await montar(t, ABRE_TODO);
    assert.equal((await pedir(url, 'POST', { id: 'nueva', files: [MD], scope })).status, 200);
    assert.equal(laSkill(tablas, 'nueva').scope, null);
  });
}

test('quien no es el dueño no se queda con una común poniéndole su proyecto', async (t) => {
  const { url, tablas } = await montar(t, SOLO_LAB);
  assert.deepEqual(await pedir(url, 'POST', { id: 'jira', files: [MD], scope: HUELLA_SGA }), { status: 403, body: { error: COMUN_SIN_PERMISO } });
  assert.deepEqual(tablas.skills, SKILLS);
});

test('el dueño sí puede poner una común en un proyecto', async (t) => {
  const { url, tablas } = await montar(t, ABRE_TODO);
  assert.equal((await pedir(url, 'POST', { id: 'jira', files: [MD], scope: HUELLA_SGA })).status, 200);
  assert.equal(laSkill(tablas, 'jira').scope, TOKEN_SGA);
});

for (const perms of [SOLO_LAB, ABRE_TODO]) {
  for (const scope of [HUELLA_AJENA, ...VISIBILIDADES_QUE_NO_VALEN]) {
    test(`una visibilidad que no es de sus proyectos se rechaza, también el propio token: ${perms.name} ${JSON.stringify(scope).slice(0, 14)}`, async (t) => {
      const { url, tablas } = await montar(t, perms);
      assert.deepEqual(await pedir(url, 'POST', { id: 'nueva', files: [MD], scope }), { status: 400, body: { error: VISIBILIDAD_NO_VALIDA } });
      assert.deepEqual(tablas.skills, SKILLS);
    });
  }
}

test('la ficha sale de la cabecera de SKILL.md, no de la de otro fichero', async (t) => {
  const { url, tablas } = await montar(t, SOLO_LAB);
  await pedir(url, 'POST', { id: 'nueva', files: [{ path: 'a.md', content: '---\nname: no\n---' }, { path: 'SKILL.md', content: '---\nname: Nombre\ncategory: data\nenabled: false\n---' }], scope: HUELLA_SGA });
  const { label, category, enabled, scope, updated_at: cuando } = laSkill(tablas, 'nueva');
  assert.deepEqual([label, category, enabled, scope, typeof cuando], ['Nombre', 'data', false, TOKEN_SGA, 'string']);
});

for (const id of IDS_QUE_VALEN) {
  test(`un id en el límite vale: ${id}`, async (t) => {
    const { url } = await montar(t, SOLO_LAB);
    assert.deepEqual(await pedir(url, 'POST', { id, files: [MD], scope: HUELLA_SGA }), { status: 200, body: { ok: true, id, files: 1 } });
  });
}

for (const ruta of RUTAS_QUE_VALEN) {
  test(`una ruta que vale se publica tal cual: ${ruta}`, async (t) => {
    const { url, tablas } = await montar(t, SOLO_LAB);
    await pedir(url, 'POST', { id: 'nueva', files: [MD, { path: ruta, content: 'x' }], scope: HUELLA_SGA });
    assert.deepEqual(ficherosDe(tablas, 'nueva'), [MD, { path: ruta, content: 'x' }]);
  });
}

for (const [i, ficheros] of EN_EL_LIMITE.entries()) {
  test(`en el límite se publica: ${i}`, async (t) => {
    const { url, tablas } = await montar(t, SOLO_LAB);
    assert.equal((await pedir(url, 'POST', { id: 'nueva', files: [MD, ...ficheros], scope: HUELLA_SGA })).status, 200);
    assert.equal(ficherosDe(tablas, 'nueva').length, ficheros.length + 1);
  });
}

for (const [cuerpo, motivo] of [
  ...FUERA_DEL_LIMITE.map(([ficheros, error]) => [{ id: 'faq', files: ficheros, scope: HUELLA_SGA }, error]),
  ...RUTAS_QUE_NO_VALEN.map((ruta) => [{ id: 'faq', files: [MD, { path: ruta, content: 'x' }], scope: HUELLA_SGA }, RUTA_MAL]),
  ...CUERPOS_SIN_FICHEROS.map((otro) => [{ id: 'faq', scope: HUELLA_SGA, ...otro }, SIN_FICHEROS]),
  ...FICHEROS_MAL.map((ficheros) => [{ id: 'faq', files: ficheros, scope: HUELLA_SGA }, FICHERO_MAL]),
  ...IDS_QUE_NO_VALEN.map((id) => [{ id, files: [MD], scope: HUELLA_SGA }, ID_MAL]),
  ...[null, 5, [], '"texto"', true].map((otro) => [otro, ID_MAL]),
  [{ id: 'faq', files: [{ path: 'skill.md', content: 'x' }], scope: HUELLA_SGA }, SIN_SKILL_MD],
  ...VACIOS.map((content) => [{ id: 'faq', files: [{ path: 'a.md', content: 'x' }, { path: 'SKILL.md', content }], scope: HUELLA_SGA }, SKILL_MD_VACIO]),
]) {
  test(`no publica nada y dice por qué: ${JSON.stringify(cuerpo).slice(0, 70)} → ${motivo}`, async (t) => {
    const { url, tablas, sincronizadas } = await montar(t, SOLO_LAB);
    assert.deepEqual(await pedir(url, 'POST', cuerpo), { status: 400, body: { error: motivo } });
    assert.deepEqual([tablas.skills, tablas.skill_files, sincronizadas], [SKILLS, BASE_CON_SKILLS.tablas.skill_files, []]);
  });
}

for (const perms of [SOLO_LECTURA, null]) {
  test(`sin el Laboratorio en la clave de poder, 403 y nada publicado: ${JSON.stringify(perms)}`, async (t) => {
    const { url, tablas } = await montar(t, perms);
    assert.deepEqual(await pedir(url, 'POST', { id: 'nueva', files: [MD], scope: HUELLA_SGA }), { status: 403, body: { error: NO_LABORATORIO } });
    assert.deepEqual(tablas.skills, SKILLS);
  });
}

for (const [metodo, tabla] of [['GET', 'skills'], ['POST', 'skills'], ['POST', 'skill_files'], ['GET', 'skill_files'], ['DELETE', 'skill_files']]) {
  test(`si la base no deja ${metodo} ${tabla}, 503 con su motivo, sin sincronizar y sin que se pierda ningún fichero`, async (t) => {
    const { url, tablas, sincronizadas } = await montar(t, SOLO_LAB, [[metodo, `${tabla}${metodo === 'POST' && tabla === 'skills' ? '' : '?'}`]]);
    const { status, body } = await pedir(url, 'POST', { id: 'faq', files: [MD], scope: HUELLA_SGA });
    assert.deepEqual([status, /la base no deja$/.test(body.error), sincronizadas], [503, true, []]);
    assert.equal(tablas.skill_files.filter((fichero) => fichero.skill_id === 'faq').length >= 1, true);
    assert.equal(tablas.skill_files.some((fichero) => fichero.path === 'phases/01.md'), true);
  });
}

test('lo que no es JSON, 400 con su motivo', async (t) => {
  const { url } = await montar(t, SOLO_LAB);
  assert.deepEqual(await pedir(url, 'POST', 'no es json'), { status: 400, body: { error: 'Lo enviado no es JSON válido.' } });
});
