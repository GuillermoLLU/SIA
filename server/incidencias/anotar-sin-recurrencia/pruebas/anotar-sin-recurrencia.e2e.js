import { test } from 'node:test';
import assert from 'node:assert/strict';
import { E2E } from '../../../shared/pruebas/constantes.js';
import { issue } from '../../compartido/pruebas/ayudantes.js';
import { abrirConIncidencias } from '../../compartido/pruebas/ayudantes-e2e.js';
import { ANA, NOTA_NUEVA } from '../../compartido/pruebas/constantes.js';

test('sin recurrencia, la nota [RECURRENCIA] queda en la base y tocan los antecedentes', E2E, async (t) => {
  const { pedir, token, llamadas } = await abrirConIncidencias(t, { issues: [issue('INC1')], plataforma: { cogidas: [{ issue_id: 'INC1', user_id: ANA.id }] } });
  assert.deepEqual(await pedir('/issues/INC1/recurrence/none', { token, metodo: 'POST', cuerpo: {} }), { status: 200, body: { id: NOTA_NUEVA, remedy: false, next: 'search' } });
  assert.deepEqual(llamadas().at(-1), { funcion: 'platform_add_issue_note', argumentos: {
    p_issue: 'INC1', p_body: 'Sin recurrencia: no hay otras incidencias abiertas del mismo problema en el centro A (100537).', p_visibility: 'internal', p_tag: 'RECURRENCIA',
  } });
});
