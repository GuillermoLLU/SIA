import { test } from 'node:test';
import assert from 'node:assert/strict';
import { rutaBorrarEnlace } from '../rutas.js';
import { pedir } from '../../../shared/pruebas/ayudantes.js';
import { baseDeTablasFalsa, servirConContexto } from '../../compartido/pruebas/ayudantes.js';
import { ABRE_TODO, ENLACES, NO_EDITA, SOLO_LECTURA, VISIBLES } from '../../compartido/pruebas/constantes.js';
import { CON_ID_LARGO, IDS_NO_VALIDOS, NO_EXISTE, SIN_ACCESO_AL_ENLACE } from './constantes.js';

test('borra ese enlace y ninguno más', async (t) => {
  const { db, tablas } = baseDeTablasFalsa(t, { project_links: structuredClone(ENLACES) });
  const url = await servirConContexto(t, rutaBorrarEnlace, { db, perms: ABRE_TODO, projects: VISIBLES });
  assert.deepEqual(await pedir(`${url}/1`, 'DELETE'), { status: 200, body: { ok: true } });
  assert.deepEqual(tablas.project_links, [ENLACES[1], ENLACES[2]]);
});

test('un id de varias cifras vale', async (t) => {
  const { db, tablas } = baseDeTablasFalsa(t, { project_links: structuredClone(CON_ID_LARGO) });
  const url = await servirConContexto(t, rutaBorrarEnlace, { db, perms: ABRE_TODO, projects: VISIBLES });
  assert.deepEqual(await pedir(`${url}/12`, 'DELETE'), { status: 200, body: { ok: true } });
  assert.deepEqual(tablas.project_links, []);
});

for (const [id, perms, fallos, respuesta] of [
  ['99', ABRE_TODO, [], { status: 404, body: { error: NO_EXISTE } }],
  ['2', ABRE_TODO, [], { status: 403, body: { error: SIN_ACCESO_AL_ENLACE } }],
  ['1', SOLO_LECTURA, [], { status: 403, body: { error: NO_EDITA } }],
  ['1', null, [], { status: 403, body: { error: NO_EDITA } }],
  ['1', ABRE_TODO, [['GET', 'project_links']], { status: 503, body: { error: 'GET project_links: la base no deja' } }],
  ['1', ABRE_TODO, [['DELETE', 'project_links']], { status: 503, body: { error: 'DELETE project_links: la base no deja' } }],
  ...IDS_NO_VALIDOS.map((otro) => [otro, ABRE_TODO, [], { status: 404, body: { error: NO_EXISTE } }]),
]) {
  test(`no borra nada: ${id} ${JSON.stringify(perms)} ${JSON.stringify(fallos)} → ${respuesta.status}`, async (t) => {
    const { db, tablas } = baseDeTablasFalsa(t, { project_links: structuredClone(ENLACES) }, fallos);
    const url = await servirConContexto(t, rutaBorrarEnlace, { db, perms, projects: VISIBLES });
    assert.deepEqual(await pedir(`${url}/${id}`, 'DELETE'), respuesta);
    assert.deepEqual(tablas.project_links, ENLACES);
  });
}
