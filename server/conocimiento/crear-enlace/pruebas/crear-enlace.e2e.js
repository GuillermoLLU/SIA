import { test } from 'node:test';
import assert from 'node:assert/strict';
import { abrirBridge } from '../../../shared/pruebas/ayudantes-e2e.js';
import { E2E } from '../../../shared/pruebas/constantes.js';
import { BASE_CON_ENLACES, QUIEN_ENLAZA } from '../../compartido/pruebas/constantes.js';
import { NUEVO, SIN_ACCESO_AL_CONOCIMIENTO, TITULO_REPETIDO } from './constantes.js';

test('POST /api/links crea el enlace en un proyecto visible y sale en la lista; otra vez el mismo título, 409; en un proyecto que no ve, 403', E2E, async (t) => {
  const { pedir, token } = await abrirBridge(t, QUIEN_ENLAZA, { base: BASE_CON_ENLACES });
  const { status, body: creado } = await pedir('/links', { token, metodo: 'POST', cuerpo: NUEVO });
  assert.deepEqual([status, creado.title, creado.url], [200, 'Portal', 'https://portal.test']);
  assert.deepEqual((await pedir('/links', { token })).body.map(({ title }) => title), ['Jira', 'Portal']);
  assert.deepEqual(await pedir('/links', { token, metodo: 'POST', cuerpo: NUEVO }), { status: 409, body: { error: TITULO_REPETIDO } });
  assert.deepEqual(await pedir('/links', { token, metodo: 'POST', cuerpo: { ...NUEVO, project_id: 3 } }), { status: 403, body: { error: SIN_ACCESO_AL_CONOCIMIENTO } });
});
