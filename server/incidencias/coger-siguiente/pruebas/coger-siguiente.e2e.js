import { test } from 'node:test';
import assert from 'node:assert/strict';
import { E2E } from '../../../shared/pruebas/constantes.js';
import { issue } from '../../compartido/pruebas/ayudantes.js';
import { abrirConIncidencias } from '../../compartido/pruebas/ayudantes-e2e.js';

test('«Asignar siguiente issue» se lleva la primera de la cola en el orden de la regla básica', E2E, async (t) => {
  const { pedir, token, llamadas } = await abrirConIncidencias(t, { issues: [issue('INC1'), issue('INC2', { prio: true }), issue('INC3', { status: 'PENDING' })] });
  assert.deepEqual(await pedir('/issues/next', { token, metodo: 'POST' }), { status: 200, body: { id: 'INC2' } });
  assert.deepEqual(llamadas().at(-1), { funcion: 'platform_claim_next_issue', argumentos: { p_candidates: ['INC2', 'INC1'] } });
});
