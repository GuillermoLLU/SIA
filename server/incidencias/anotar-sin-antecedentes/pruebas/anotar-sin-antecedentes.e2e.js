import { test } from 'node:test';
import assert from 'node:assert/strict';
import { E2E } from '../../../shared/pruebas/constantes.js';
import { issue } from '../../compartido/pruebas/ayudantes.js';
import { abrirConIncidencias } from '../../compartido/pruebas/ayudantes-e2e.js';
import { ANA, NOTA_NUEVA } from '../../compartido/pruebas/constantes.js';

test('hecha la recurrencia en SIA, sin antecedentes deja su nota [ANTECEDENTES] en la base', E2E, async (t) => {
  const notas = [{ issue_id: 'INC1', tag: 'RECURRENCIA', body: 'Sin recurrencia', visibility: 'internal', author_name: 'Ana', created_at: '2026-10-03T10:00:00Z', edited_at: null }];
  const { pedir, token, llamadas } = await abrirConIncidencias(t, { issues: [issue('INC1')], plataforma: { cogidas: [{ issue_id: 'INC1', user_id: ANA.id }], notas } });
  assert.deepEqual(await pedir('/issues/INC1/background/none', { token, metodo: 'POST', cuerpo: { days: 7 } }), { status: 200, body: { id: NOTA_NUEVA, remedy: false } });
  assert.deepEqual(llamadas().at(-1), { funcion: 'platform_add_issue_note', argumentos: {
    p_issue: 'INC1', p_body: 'Sin antecedentes: no hay incidencias resueltas o cerradas del mismo problema en el centro A (100537) en la última semana.', p_visibility: 'internal', p_tag: 'ANTECEDENTES',
  } });
});
