import { test } from 'node:test';
import assert from 'node:assert/strict';
import { E2E } from '../../../shared/pruebas/constantes.js';
import { issue } from '../../compartido/pruebas/ayudantes.js';
import { abrirConIncidencias } from '../../compartido/pruebas/ayudantes-e2e.js';
import { LUIS } from '../../compartido/pruebas/constantes.js';

test('traspasar una issue a un compañero, con su motivo, se lo pide a la base', E2E, async (t) => {
  const { pedir, token, llamadas } = await abrirConIncidencias(t, { issues: [issue('INC1')] });
  assert.deepEqual(await pedir('/issues/INC1/transfer', { token, metodo: 'POST', cuerpo: { to: LUIS.id, comment: 'Es de su centro.' } }), { status: 200, body: { ok: true } });
  assert.deepEqual(llamadas(), [{ funcion: 'platform_transfer_issue', argumentos: { p_issue: 'INC1', p_to: LUIS.id, p_comment: 'Es de su centro.', p_origin: 'SGA' } }]);
});
