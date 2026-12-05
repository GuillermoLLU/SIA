import { test } from 'node:test';
import assert from 'node:assert/strict';
import { abrirBridge } from '../../../shared/pruebas/ayudantes-e2e.js';
import { E2E } from '../../../shared/pruebas/constantes.js';
import { BASE_CON_ENLACES, ENLACES, QUIEN_ENLAZA } from '../../compartido/pruebas/constantes.js';
import { NO_EXISTE, SIN_ACCESO_AL_ENLACE } from './constantes.js';

test('PUT /api/links/:id cambia el enlace y se ve en la lista; uno de un proyecto que no ve, 403; un id que no es de enlace, 404', E2E, async (t) => {
  const { pedir, token } = await abrirBridge(t, QUIEN_ENLAZA, { base: BASE_CON_ENLACES });
  const { status, body } = await pedir('/links/1', { token, metodo: 'PUT', cuerpo: { title: 'Jira del equipo' } });
  assert.deepEqual([status, body.title, body.notes], [200, 'Jira del equipo', ENLACES[0].notes]);
  assert.deepEqual((await pedir('/links', { token })).body.map(({ title }) => title), ['Jira del equipo']);
  assert.deepEqual(await pedir('/links/2', { token, metodo: 'PUT', cuerpo: { title: 'Mío' } }), { status: 403, body: { error: SIN_ACCESO_AL_ENLACE } });
  assert.deepEqual(await pedir('/links/uno', { token, metodo: 'PUT', cuerpo: { title: 'Mío' } }), { status: 404, body: { error: NO_EXISTE } });
});
