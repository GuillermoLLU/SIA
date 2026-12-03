import { test } from 'node:test';
import assert from 'node:assert/strict';
import { E2E } from '../../../shared/pruebas/constantes.js';
import { issue } from '../../compartido/pruebas/ayudantes.js';
import { abrirConIncidencias } from '../../compartido/pruebas/ayudantes-e2e.js';
import { LUIS } from '../../compartido/pruebas/constantes.js';

test('asignar una issue desde el Backlog se lo pide a la base con su origen', E2E, async (t) => {
  const { pedir, token, llamadas } = await abrirConIncidencias(t, { issues: [issue('INC1')] });
  assert.deepEqual(await pedir('/backlog/INC1/assign', { token, metodo: 'POST', cuerpo: { to: LUIS.id } }), { status: 200, body: { ok: true } });
  assert.deepEqual(llamadas(), [{ funcion: 'platform_assign_issue', argumentos: { p_issue: 'INC1', p_to: LUIS.id, p_origin: 'SGA' } }]);
});
