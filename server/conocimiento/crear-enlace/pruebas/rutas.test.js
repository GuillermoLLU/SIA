import { test } from 'node:test';
import assert from 'node:assert/strict';
import { rutaCrearEnlace } from '../rutas.js';
import { pedir } from '../../../shared/pruebas/ayudantes.js';
import { baseDeTablasFalsa, servirConContexto } from '../../compartido/pruebas/ayudantes.js';
import { ABRE_TODO, ENLACES, NO_EDITA, SOLO_LECTURA, VISIBLES } from '../../compartido/pruebas/constantes.js';
import { NO_VALIDOS, NUEVO, REPETIDOS, SIN_ACCESO, SIN_ACCESO_AL_CONOCIMIENTO, TITULO_REPETIDO, VALIDOS } from './constantes.js';

test('crea el enlace en el proyecto, sin espacios alrededor del título ni de la URL, y lo devuelve', async (t) => {
  const { db, tablas } = baseDeTablasFalsa(t, { project_links: structuredClone(ENLACES) });
  const url = await servirConContexto(t, rutaCrearEnlace, { db, perms: ABRE_TODO, projects: VISIBLES });
  const { status, body } = await pedir(`${url}/`, 'POST', NUEVO);
  assert.deepEqual([status, body], [200, { id: body.id, project_id: 1, title: 'Portal', url: 'https://portal.test', image: null, notes: null }]);
  assert.deepEqual(tablas.project_links.at(-1), body);
});

for (const [cuerpo, guardado] of VALIDOS) {
  test(`acepta lo que está en el límite: ${JSON.stringify(guardado).slice(0, 50)}`, async (t) => {
    const { db } = baseDeTablasFalsa(t, { project_links: [] });
    const url = await servirConContexto(t, rutaCrearEnlace, { db, perms: ABRE_TODO, projects: VISIBLES });
    const { status, body } = await pedir(`${url}/`, 'POST', cuerpo);
    assert.deepEqual([status, body], [200, { id: body.id, project_id: 1, title: 'Portal', url: 'https://portal.test', image: null, notes: null, ...guardado }]);
  });
}

for (const [cuerpo, motivo] of NO_VALIDOS) {
  test(`rechaza con su motivo y sin crear nada: ${motivo} (${JSON.stringify(cuerpo).slice(0, 40)})`, async (t) => {
    const { db, tablas } = baseDeTablasFalsa(t, { project_links: [] });
    const url = await servirConContexto(t, rutaCrearEnlace, { db, perms: ABRE_TODO, projects: VISIBLES });
    assert.deepEqual(await pedir(`${url}/`, 'POST', cuerpo), { status: 400, body: { error: motivo } });
    assert.deepEqual(tablas.project_links, []);
  });
}

for (const proyecto of SIN_ACCESO) {
  test(`en un proyecto que no ve quien llama, 403: ${JSON.stringify(proyecto)}`, async (t) => {
    const { db, tablas } = baseDeTablasFalsa(t, { project_links: [] });
    const url = await servirConContexto(t, rutaCrearEnlace, { db, perms: ABRE_TODO, projects: VISIBLES });
    assert.deepEqual(await pedir(`${url}/`, 'POST', { ...NUEVO, project_id: proyecto }), { status: 403, body: { error: SIN_ACCESO_AL_CONOCIMIENTO } });
    assert.deepEqual(tablas.project_links, []);
  });
}

for (const perms of [SOLO_LECTURA, null]) {
  test(`si la clave de poder no deja editar enlaces, 403: ${JSON.stringify(perms)}`, async (t) => {
    const { db, tablas } = baseDeTablasFalsa(t, { project_links: [] });
    const url = await servirConContexto(t, rutaCrearEnlace, { db, perms, projects: VISIBLES });
    assert.deepEqual(await pedir(`${url}/`, 'POST', NUEVO), { status: 403, body: { error: NO_EDITA } });
    assert.deepEqual(tablas.project_links, []);
  });
}

for (const titulo of REPETIDOS) {
  test(`un título que ya tiene otro enlace del mismo proyecto, aunque cambien las mayúsculas, 409: ${JSON.stringify(titulo)}`, async (t) => {
    const { db, tablas } = baseDeTablasFalsa(t, { project_links: structuredClone(ENLACES) });
    const url = await servirConContexto(t, rutaCrearEnlace, { db, perms: ABRE_TODO, projects: VISIBLES });
    assert.deepEqual(await pedir(`${url}/`, 'POST', { ...NUEVO, title: titulo }), { status: 409, body: { error: TITULO_REPETIDO } });
    assert.deepEqual(tablas.project_links, ENLACES);
  });
}

test('el mismo título en otro proyecto sí se crea', async (t) => {
  const { db } = baseDeTablasFalsa(t, { project_links: structuredClone(ENLACES) });
  const url = await servirConContexto(t, rutaCrearEnlace, { db, perms: ABRE_TODO, projects: VISIBLES });
  assert.equal((await pedir(`${url}/`, 'POST', { ...NUEVO, project_id: 2, title: 'Jira' })).status, 200);
});

for (const [metodo, motivo] of [['GET', 'GET project_links: la base no deja'], ['POST', 'POST project_links: la base no deja']]) {
  test(`si la base no deja ${metodo === 'GET' ? 'leer los enlaces' : 'crearlo'}, 503 con su motivo`, async (t) => {
    const { db } = baseDeTablasFalsa(t, { project_links: [] }, [[metodo, 'project_links']]);
    const url = await servirConContexto(t, rutaCrearEnlace, { db, perms: ABRE_TODO, projects: VISIBLES });
    assert.deepEqual(await pedir(`${url}/`, 'POST', NUEVO), { status: 503, body: { error: motivo } });
  });
}

test('lo que no es JSON, 400 con su motivo', async (t) => {
  const { db } = baseDeTablasFalsa(t, { project_links: [] });
  const url = await servirConContexto(t, rutaCrearEnlace, { db, perms: ABRE_TODO, projects: VISIBLES });
  assert.deepEqual(await pedir(`${url}/`, 'POST', '{enlace'), { status: 400, body: { error: 'Lo enviado no es JSON válido.' } });
});

test('un cuerpo nulo es un enlace sin proyecto', async (t) => {
  const { db } = baseDeTablasFalsa(t, { project_links: [] });
  const url = await servirConContexto(t, rutaCrearEnlace, { db, perms: ABRE_TODO, projects: VISIBLES });
  assert.deepEqual(await pedir(`${url}/`, 'POST', 'null'), { status: 403, body: { error: SIN_ACCESO_AL_CONOCIMIENTO } });
});
