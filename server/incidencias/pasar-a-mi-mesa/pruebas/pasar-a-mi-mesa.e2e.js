import { test } from 'node:test';
import assert from 'node:assert/strict';
import { E2E } from '../../../shared/pruebas/constantes.js';
import { issue } from '../../compartido/pruebas/ayudantes.js';
import { abrirConIncidencias } from '../../compartido/pruebas/ayudantes-e2e.js';

test('pasar a mi mesa una issue de otra persona se lo pide a la base con su origen', E2E, async (t) => {
  const { pedir, token, llamadas } = await abrirConIncidencias(t, { issues: [issue('INC1', { sisu: true })] });
  assert.deepEqual(await pedir('/issues/INC1/take', { token, metodo: 'POST' }), { status: 200, body: { ok: true } });
  assert.deepEqual(llamadas(), [{ funcion: 'platform_take_issue', argumentos: { p_issue: 'INC1', p_origin: 'SISU' } }]);
});
