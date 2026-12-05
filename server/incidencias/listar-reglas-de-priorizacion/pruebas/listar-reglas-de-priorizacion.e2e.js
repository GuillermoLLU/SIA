import { test } from 'node:test';
import assert from 'node:assert/strict';
import { E2E } from '../../../shared/pruebas/constantes.js';
import { abrirConIncidencias } from '../../compartido/pruebas/ayudantes-e2e.js';

test('Priorización: los criterios que se pueden usar y las reglas del equipo, con la básica primero', E2E, async (t) => {
  const { pedir, token } = await abrirConIncidencias(t, { reglas: [{ id: '44444444-4444-4444-8444-444444444444', name: 'Antiguas', criteria: ['age'], builtin: false }] });
  const { status, body } = await pedir('/backlog/rules', { token });
  assert.deepEqual([status, body.criteria.map(({ id }) => id).at(-1), body.rules.map(({ label }) => label)], [200, 'sga', ['Regla básica', 'Antiguas']]);
});
