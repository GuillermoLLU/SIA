import { test } from 'node:test';
import assert from 'node:assert/strict';
import { rutaCrearProyecto } from '../rutas.js';
import { pedir } from '../../../shared/pruebas/ayudantes.js';
import { baseDeTablasFalsa, servirConContexto } from '../../compartido/pruebas/ayudantes.js';
import { ABRE_TODO, NO_ABRE, SIN_ADMINISTRACION_EN_LA_CLAVE } from '../../compartido/pruebas/constantes.js';
import { CON_SGA, NO_VALIDOS, PARECIDOS, PASOS, REPETIDOS, SIN_NOMBRE, TOKEN, VALIDOS, YA_EXISTE } from './constantes.js';

for (const [nombre, guardado] of VALIDOS) {
  test(`crea el proyecto con su token, su acceso y su contexto inicial, sin espacios alrededor: ${nombre.length} caracteres`, async (t) => {
    const { db, tablas } = baseDeTablasFalsa(t);
    const url = await servirConContexto(t, rutaCrearProyecto, { db, perms: ABRE_TODO });
    const respuesta = await pedir(`${url}/projects`, 'POST', { name: nombre });
    const [proyecto] = tablas.projects;
    const [{ token }] = tablas.access_groups;
    assert.deepEqual(respuesta, { status: 200, body: { id: proyecto.id, name: guardado, entries: 0 } });
    assert.match(token, TOKEN);
    assert.deepEqual(tablas, {
      projects: [{ id: proyecto.id, name: guardado, description: `Conocimiento de ${guardado}` }],
      access_groups: [{ id: tablas.access_groups[0].id, token, name: guardado }],
      access_grants: [{ id: tablas.access_grants[0].id, token, project_id: proyecto.id }],
      contexts: [{ id: tablas.contexts[0].id, project_id: proyecto.id, name: guardado, description: `Contexto inicial de ${guardado}` }],
    });
  });
}

test('cada proyecto lleva un token distinto', async (t) => {
  const { db, tablas } = baseDeTablasFalsa(t);
  const url = await servirConContexto(t, rutaCrearProyecto, { db, perms: ABRE_TODO });
  await pedir(`${url}/projects`, 'POST', { name: 'SGA' });
  await pedir(`${url}/projects`, 'POST', { name: 'SISU' });
  assert.notEqual(tablas.access_groups[0].token, tablas.access_groups[1].token);
});

for (const cuerpo of NO_VALIDOS) {
  test(`sin un nombre de 1 a 80 caracteres, 400 sin tocar la base: ${JSON.stringify(cuerpo)?.slice(0, 40)}`, async (t) => {
    const { db, tablas } = baseDeTablasFalsa(t);
    const url = await servirConContexto(t, rutaCrearProyecto, { db, perms: ABRE_TODO });
    assert.deepEqual(await pedir(`${url}/projects`, 'POST', cuerpo), { status: 400, body: { error: SIN_NOMBRE } });
    assert.deepEqual(tablas, {});
  });
}

test('lo que no es JSON, 400 con su motivo', async (t) => {
  const { db } = baseDeTablasFalsa(t);
  const url = await servirConContexto(t, rutaCrearProyecto, { db, perms: ABRE_TODO });
  assert.deepEqual(await pedir(`${url}/projects`, 'POST', '{nombre'), { status: 400, body: { error: 'Lo enviado no es JSON válido.' } });
});

for (const perms of [SIN_ADMINISTRACION_EN_LA_CLAVE, null]) {
  test(`si la clave de poder no abre la Administración, 403 sin tocar la base: ${JSON.stringify(perms)}`, async (t) => {
    const { db, tablas } = baseDeTablasFalsa(t);
    const url = await servirConContexto(t, rutaCrearProyecto, { db, perms });
    assert.deepEqual(await pedir(`${url}/projects`, 'POST', { name: 'SGA' }), { status: 403, body: { error: NO_ABRE } });
    assert.deepEqual(tablas, {});
  });
}

for (const nombre of REPETIDOS) {
  test(`un nombre que ya tiene otro proyecto, aunque cambien las mayúsculas, 409 sin crear nada: ${JSON.stringify(nombre)}`, async (t) => {
    const { db, tablas } = baseDeTablasFalsa(t, structuredClone(CON_SGA));
    const url = await servirConContexto(t, rutaCrearProyecto, { db, perms: ABRE_TODO });
    assert.deepEqual(await pedir(`${url}/projects`, 'POST', { name: nombre }), { status: 409, body: { error: YA_EXISTE } });
    assert.deepEqual(tablas, CON_SGA);
  });
}

for (const nombre of PARECIDOS) {
  test(`un nombre parecido pero distinto se crea: ${nombre}`, async (t) => {
    const { db, tablas } = baseDeTablasFalsa(t, structuredClone(CON_SGA));
    const url = await servirConContexto(t, rutaCrearProyecto, { db, perms: ABRE_TODO });
    assert.equal((await pedir(`${url}/projects`, 'POST', { name: nombre })).status, 200);
    assert.deepEqual(tablas.projects.map(({ name }) => name), ['SGA', nombre]);
  });
}

test('si la base no deja leer los proyectos que hay, 503 con su motivo y nada creado', async (t) => {
  const { db, tablas } = baseDeTablasFalsa(t, structuredClone(CON_SGA), [['GET', 'projects']]);
  const url = await servirConContexto(t, rutaCrearProyecto, { db, perms: ABRE_TODO });
  assert.deepEqual(await pedir(`${url}/projects`, 'POST', { name: 'SISU' }), { status: 503, body: { error: 'GET projects: la base no deja' } });
  assert.deepEqual(tablas, CON_SGA);
});

test('si la base no deja crear el proyecto, 503 con su motivo y nada creado', async (t) => {
  const { db, tablas } = baseDeTablasFalsa(t, {}, [['POST', 'projects']]);
  const url = await servirConContexto(t, rutaCrearProyecto, { db, perms: ABRE_TODO });
  assert.deepEqual(await pedir(`${url}/projects`, 'POST', { name: 'SGA' }), { status: 503, body: { error: 'POST projects: la base no deja' } });
  assert.deepEqual(tablas, { projects: [] });
});

for (const paso of PASOS) {
  test(`si falla ${paso}, 503 con su motivo y no quedan ni el proyecto ni su token`, async (t) => {
    const { db, tablas } = baseDeTablasFalsa(t, {}, [['POST', paso]]);
    const url = await servirConContexto(t, rutaCrearProyecto, { db, perms: ABRE_TODO });
    assert.deepEqual(await pedir(`${url}/projects`, 'POST', { name: 'SGA' }), { status: 503, body: { error: `POST ${paso}: la base no deja` } });
    assert.deepEqual([tablas.projects, tablas.access_groups], [[], []]);
  });
}
