import { test } from 'node:test';
import assert from 'node:assert/strict';
import { E2E } from '../../../shared/pruebas/constantes.js';
import { abrirConIncidencias } from '../../compartido/pruebas/ayudantes-e2e.js';

test('devolver una issue a la cola se lo pide a la base', E2E, async (t) => {
  const { pedir, token, llamadas } = await abrirConIncidencias(t);
  assert.deepEqual(await pedir('/issues/INC1/release', { token, metodo: 'POST' }), { status: 200, body: { ok: true } });
  assert.deepEqual(llamadas(), [{ funcion: 'platform_release_issue', argumentos: { p_issue: 'INC1' } }]);
});
