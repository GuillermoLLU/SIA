import { test } from 'node:test';
import assert from 'node:assert/strict';
import { E2E } from '../../../shared/pruebas/constantes.js';
import { abrirConIncidencias } from '../../compartido/pruebas/ayudantes-e2e.js';
import { LUIS } from '../../compartido/pruebas/constantes.js';
import { ISSUES_DE_BUSCAR } from './constantes.js';

test('al llamar un centro, se encuentra su issue por el final de su número aunque la tenga otro', E2E, async (t) => {
  const { pedir, token } = await abrirConIncidencias(t, { issues: ISSUES_DE_BUSCAR, plataforma: { cogidas: [{ issue_id: 'INC000027680016', user_id: LUIS.id, user_name: LUIS.name }] } });
  const { status, body } = await pedir('/issues/search?q=0016', { token });
  assert.deepEqual([status, body.results.map(({ id, holder }) => [id, holder])], [200, [['INC000027680016', LUIS.name]]]);
});
