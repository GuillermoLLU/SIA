import { test } from 'node:test';
import assert from 'node:assert/strict';
import { rutaListarProyectos } from '../rutas.js';
import { pedir } from '../../../shared/pruebas/ayudantes.js';
import { baseDeTablasFalsa, servirConContexto } from '../../compartido/pruebas/ayudantes.js';
import { ABRE_TODO, NO_ABRE, SIN_ADMINISTRACION_EN_LA_CLAVE } from '../../compartido/pruebas/constantes.js';
import { unaPagina } from './ayudantes.js';
import { PROYECTOS, TABLAS } from './constantes.js';

test('lista los proyectos de la base por nombre, con cuántas entradas tiene cada uno', async (t) => {
  const { db } = baseDeTablasFalsa(t, structuredClone(TABLAS));
  const url = await servirConContexto(t, rutaListarProyectos(unaPagina), { db, perms: ABRE_TODO });
  assert.deepEqual(await pedir(`${url}/projects`, 'GET'), { status: 200, body: PROYECTOS });
});

test('una base sin proyectos da la lista vacía', async (t) => {
  const { db } = baseDeTablasFalsa(t);
  const url = await servirConContexto(t, rutaListarProyectos(unaPagina), { db, perms: ABRE_TODO });
  assert.deepEqual(await pedir(`${url}/projects`, 'GET'), { status: 200, body: [] });
});

for (const perms of [SIN_ADMINISTRACION_EN_LA_CLAVE, null]) {
  test(`si la clave de poder no abre la Administración, 403: ${JSON.stringify(perms)}`, async (t) => {
    const { db } = baseDeTablasFalsa(t, structuredClone(TABLAS));
    const url = await servirConContexto(t, rutaListarProyectos(unaPagina), { db, perms });
    assert.deepEqual(await pedir(`${url}/projects`, 'GET'), { status: 403, body: { error: NO_ABRE } });
  });
}

for (const tabla of ['projects', 'contexts', 'context_entries']) {
  test(`si la base no deja leer ${tabla}, 503 con su motivo`, async (t) => {
    const { db } = baseDeTablasFalsa(t, structuredClone(TABLAS), [['GET', tabla]]);
    const url = await servirConContexto(t, rutaListarProyectos(unaPagina), { db, perms: ABRE_TODO });
    assert.deepEqual(await pedir(`${url}/projects`, 'GET'), { status: 503, body: { error: `GET ${tabla}: la base no deja` } });
  });
}
