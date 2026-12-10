import { test } from 'node:test';
import assert from 'node:assert/strict';
import { rutaBorrarProyecto } from '../rutas.js';
import { pedir } from '../../../shared/pruebas/ayudantes.js';
import { baseDeTablasFalsa, servirConContexto } from '../../compartido/pruebas/ayudantes.js';
import { ABRE_TODO, NO_ABRE, SIN_ADMINISTRACION_EN_LA_CLAVE } from '../../compartido/pruebas/constantes.js';
import { IDS_EN_EL_LIMITE, IDS_NO_VALIDOS, NO_EXISTE, PASOS, TABLAS } from './constantes.js';

test('borra el proyecto y su token, nada más, y después avisa para rehacer las skills', async (t) => {
  const avisos = [];
  const { db, tablas } = baseDeTablasFalsa(t, structuredClone(TABLAS));
  const url = await servirConContexto(t, rutaBorrarProyecto(async () => { avisos.push(structuredClone(tablas.projects)); }), { db, perms: ABRE_TODO });
  assert.deepEqual(await pedir(`${url}/projects/1`, 'DELETE'), { status: 200, body: { ok: true } });
  assert.deepEqual([tablas.projects, tablas.access_groups, avisos], [[TABLAS.projects[1]], [TABLAS.access_groups[1]], [[TABLAS.projects[1]]]]);
});

test('un proyecto sin token: borra solo el proyecto', async (t) => {
  const { db, tablas } = baseDeTablasFalsa(t, { projects: [{ id: 5, name: 'Suelto' }], access_grants: [], access_groups: structuredClone(TABLAS.access_groups) });
  const url = await servirConContexto(t, rutaBorrarProyecto(async () => {}), { db, perms: ABRE_TODO });
  assert.deepEqual(await pedir(`${url}/projects/5`, 'DELETE'), { status: 200, body: { ok: true } });
  assert.deepEqual([tablas.projects, tablas.access_groups], [[], TABLAS.access_groups]);
});

for (const id of IDS_EN_EL_LIMITE) {
  test(`un id de ${id.length} cifras vale aunque no haya ese proyecto: ${id}`, async (t) => {
    const { db, tablas } = baseDeTablasFalsa(t, structuredClone(TABLAS));
    const url = await servirConContexto(t, rutaBorrarProyecto(async () => {}), { db, perms: ABRE_TODO });
    assert.deepEqual(await pedir(`${url}/projects/${id}`, 'DELETE'), { status: 200, body: { ok: true } });
    assert.deepEqual(tablas.projects, TABLAS.projects);
  });
}

for (const id of IDS_NO_VALIDOS) {
  test(`un id que no es de proyecto, 404 sin tocar la base ni avisar: ${id}`, async (t) => {
    const avisos = [];
    const { db, tablas } = baseDeTablasFalsa(t, structuredClone(TABLAS));
    const url = await servirConContexto(t, rutaBorrarProyecto(async () => { avisos.push('aviso'); }), { db, perms: ABRE_TODO });
    assert.deepEqual(await pedir(`${url}/projects/${id}`, 'DELETE'), { status: 404, body: { error: NO_EXISTE } });
    assert.deepEqual([tablas, avisos], [TABLAS, []]);
  });
}

for (const perms of [SIN_ADMINISTRACION_EN_LA_CLAVE, null]) {
  test(`si la clave de poder no abre la Administración, 403 sin tocar la base: ${JSON.stringify(perms)}`, async (t) => {
    const { db, tablas } = baseDeTablasFalsa(t, structuredClone(TABLAS));
    const url = await servirConContexto(t, rutaBorrarProyecto(async () => {}), { db, perms });
    assert.deepEqual(await pedir(`${url}/projects/1`, 'DELETE'), { status: 403, body: { error: NO_ABRE } });
    assert.deepEqual(tablas, TABLAS);
  });
}

for (const [metodo, tabla] of PASOS) {
  test(`si la base no deja ${metodo} ${tabla}, 503 con su motivo y sin avisar`, async (t) => {
    const avisos = [];
    const { db } = baseDeTablasFalsa(t, structuredClone(TABLAS), [[metodo, tabla]]);
    const url = await servirConContexto(t, rutaBorrarProyecto(async () => { avisos.push('aviso'); }), { db, perms: ABRE_TODO });
    assert.deepEqual(await pedir(`${url}/projects/1`, 'DELETE'), { status: 503, body: { error: `${metodo} ${tabla}: la base no deja` } });
    assert.deepEqual(avisos, []);
  });
}
