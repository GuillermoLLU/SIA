import { test } from 'node:test';
import assert from 'node:assert/strict';
import { E2E } from '../../../shared/pruebas/constantes.js';
import { issue } from '../../compartido/pruebas/ayudantes.js';
import { abrirConIncidencias } from '../../compartido/pruebas/ayudantes-e2e.js';

test('el detalle de una incidencia de la foto; sin Remedy, la que no está no se encuentra', E2E, async (t) => {
  const { pedir, token } = await abrirConIncidencias(t, { issues: [issue('INC1')] });
  const { status, body } = await pedir('/issues/INC1/detail', { token });
  assert.deepEqual([status, body.issue.id, await pedir('/issues/INC9/detail', { token })], [200, 'INC1', { status: 404, body: { error: 'Esa incidencia no está en la foto ni en Remedy.' } }]);
});
