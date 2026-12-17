import { test } from 'node:test';
import assert from 'node:assert/strict';
import { E2E } from '../../../shared/pruebas/constantes.js';
import { issue } from '../../compartido/pruebas/ayudantes.js';
import { abrirConIncidencias } from '../../compartido/pruebas/ayudantes-e2e.js';

test('quitar el antecedente de una issue sola la deja sin él en la base y sin familia', E2E, async (t) => {
  const { pedir, token, llamadas } = await abrirConIncidencias(t, { issues: [issue('INC4'), issue('INC6', { status: 'CLOSED' })], plataforma: { antecedentes: [{ owner_id: 'INC4', background_id: 'INC6' }] } });
  const quitado = await pedir('/issues/INC4/backgrounds', { token, metodo: 'DELETE', cuerpo: { background: 'INC6' } });
  assert.deepEqual([quitado, llamadas().find(({ funcion }) => funcion === 'platform_remove_background').argumentos], [{ status: 200, body: { family: null } }, { p_issue: 'INC4', p_owner: 'INC4', p_members: ['INC4'], p_background: 'INC6' }]);
});
