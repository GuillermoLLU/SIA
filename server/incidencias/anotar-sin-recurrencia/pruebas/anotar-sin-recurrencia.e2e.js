import { test } from 'node:test';
import assert from 'node:assert/strict';
import { E2E } from '../../../shared/pruebas/constantes.js';
import { abrirConIncidencias } from '../../compartido/pruebas/ayudantes-e2e.js';
import { NOTA_NUEVA } from '../../compartido/pruebas/constantes.js';

test('sin recurrencia, queda su nota de recurrencia en la base', E2E, async (t) => {
  const { pedir, token, llamadas } = await abrirConIncidencias(t);
  assert.deepEqual(await pedir('/issues/INC1/recurrence/none', { token, metodo: 'POST', cuerpo: {} }), { status: 200, body: { id: NOTA_NUEVA } });
  assert.deepEqual(llamadas(), [{ funcion: 'platform_add_issue_note', argumentos: { p_issue: 'INC1', p_body: 'No se ha encontrado recurrencia en Remedy.', p_visibility: 'internal', p_tag: 'RECURRENCIA' } }]);
});
