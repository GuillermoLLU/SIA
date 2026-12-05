import { test } from 'node:test';
import assert from 'node:assert/strict';
import { E2E } from '../../../shared/pruebas/constantes.js';
import { abrirConMetricas } from '../../compartido/pruebas/ayudantes-e2e.js';

test('el SQL de un periodo para copiar a Snowflake; un periodo que no vale, 400', E2E, async (t) => {
  const { pedir, token } = await abrirConMetricas(t);
  const { status, body } = await pedir('/metrics/sql?from=2026-03-01&to=2026-03-31', { token });
  assert.deepEqual([status, body.sql.includes("REPORTEDDATE < TO_TIMESTAMP_NTZ('2026-04-01 00:00:00.000'")], [200, true]);
  assert.equal((await pedir('/metrics/sql?from=2026-03-31&to=2026-03-01', { token })).status, 400);
});
