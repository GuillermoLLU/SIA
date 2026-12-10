import { test } from 'node:test';
import assert from 'node:assert/strict';
import { E2E } from '../../../shared/pruebas/constantes.js';
import { issue } from '../../compartido/pruebas/ayudantes.js';
import { abrirConIncidencias } from '../../compartido/pruebas/ayudantes-e2e.js';

test('el Backlog: lo que nadie tiene, en el orden en que la regla lo iría repartiendo', E2E, async (t) => {
  const reglas = [{ id: '44444444-4444-4444-8444-444444444444', name: 'Antiguas', criteria: ['age'], builtin: false }];
  const { pedir, token } = await abrirConIncidencias(t, { issues: [issue('INC1', { reported: '2026-10-03 10:00', prio: true }), issue('INC2', { reported: '2026-10-01 10:00' })], reglas });
  const { status, body } = await pedir(`/backlog?rule=${reglas[0].id}`, { token });
  assert.deepEqual([status, body.rule, body.issues.map(({ id }) => id)], [200, reglas[0].id, ['INC2', 'INC1']]);
});
