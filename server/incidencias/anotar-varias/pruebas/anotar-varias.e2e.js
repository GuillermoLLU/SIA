import { test } from 'node:test';
import assert from 'node:assert/strict';
import { E2E } from '../../../shared/pruebas/constantes.js';
import { issue } from '../../compartido/pruebas/ayudantes.js';
import { abrirConIncidencias } from '../../compartido/pruebas/ayudantes-e2e.js';
import { NOTA } from './constantes.js';

test('anotar varias issues deja la misma nota interna en cada una y dice cómo ha ido cada una', E2E, async (t) => {
  const { pedir, token, llamadas } = await abrirConIncidencias(t, { issues: [issue('INC1'), issue('INC2')] });
  assert.deepEqual(await pedir('/issues/notes', { token, metodo: 'POST', cuerpo: { ids: ['INC1', 'INC2'], body: NOTA } }), { status: 200, body: { results: [{ id: 'INC1' }, { id: 'INC2' }] } });
  assert.deepEqual(llamadas(), [
    { funcion: 'platform_add_issue_note', argumentos: { p_issue: 'INC1', p_body: NOTA, p_visibility: 'internal', p_tag: null } },
    { funcion: 'platform_add_issue_note', argumentos: { p_issue: 'INC2', p_body: NOTA, p_visibility: 'internal', p_tag: null } },
  ]);
});
