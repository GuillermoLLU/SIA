import { test } from 'node:test';
import assert from 'node:assert/strict';
import { abrirBridge } from '../../../shared/pruebas/ayudantes-e2e.js';
import { E2E } from '../../../shared/pruebas/constantes.js';
import { BASE_CON_ENLACES, ENLACES, QUIEN_ENLAZA } from '../../compartido/pruebas/constantes.js';

test('GET /api/links da los enlaces de los proyectos que abren los tokens de quien entra, y no los de otros', E2E, async (t) => {
  const { pedir, token } = await abrirBridge(t, QUIEN_ENLAZA, { base: BASE_CON_ENLACES });
  assert.deepEqual(await pedir('/links', { token }), { status: 200, body: [ENLACES[0]] });
});
