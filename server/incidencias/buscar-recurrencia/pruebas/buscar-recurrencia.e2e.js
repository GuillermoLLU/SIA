import { test } from 'node:test';
import assert from 'node:assert/strict';
import { E2E } from '../../../shared/pruebas/constantes.js';
import { issue } from '../../compartido/pruebas/ayudantes.js';
import { abrirConIncidencias } from '../../compartido/pruebas/ayudantes-e2e.js';

test('buscar la recurrencia de una issue da las abiertas de su centro, sin Remedy', E2E, async (t) => {
  const { pedir, token } = await abrirConIncidencias(t, { issues: [issue('INC1'), issue('INC2'), issue('INC3', { center: '999' })] });
  const { status, body } = await pedir('/issues/INC1/recurrence', { token });
  assert.deepEqual([status, body.filters, body.candidates.map(({ id }) => id)], [200, { center: '100537', module: '', q: '' }, ['INC2']]);
});
