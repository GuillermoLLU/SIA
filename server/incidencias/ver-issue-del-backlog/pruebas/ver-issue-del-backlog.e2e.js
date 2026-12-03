import { test } from 'node:test';
import assert from 'node:assert/strict';
import { E2E } from '../../../shared/pruebas/constantes.js';
import { issue } from '../../compartido/pruebas/ayudantes.js';
import { abrirConIncidencias } from '../../compartido/pruebas/ayudantes-e2e.js';

test('desde el Backlog se abre una issue entera, sin nadie que la tenga', E2E, async (t) => {
  const { pedir, token } = await abrirConIncidencias(t, { issues: [issue('INC1', { notes: 'El SKU no carga' })] });
  const { status, body } = await pedir('/backlog/INC1', { token });
  assert.deepEqual([status, body.issue.notes, body.claimedBy], [200, 'El SKU no carga', null]);
});
