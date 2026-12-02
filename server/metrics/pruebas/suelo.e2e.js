import { test } from 'node:test';
import assert from 'node:assert/strict';
import { abrirBridge } from './ayudantes-e2e.js';
import { fila } from './ayudantes.js';
import { E2E } from './constantes.js';

const A = fila({ INCIDENTNUMBER: 'INC000000000001', REPORTEDDATE: '2025-01-02 09:00:00.000', LASTMODIFIEDDATE: '2025-01-02 10:00:00.000' });
const B = fila({ INCIDENTNUMBER: 'INC000000000002', REPORTEDDATE: '2025-03-10 09:00:00.000', LASTMODIFIEDDATE: '2025-03-10 10:00:00.000' });
const C = fila({ INCIDENTNUMBER: 'INC000000000003', REPORTEDDATE: '2025-02-01 09:00:00.000', LASTMODIFIEDDATE: '2025-02-01 10:00:00.000', ASSIGNEDGROUP: 'OTRO GRUPO' });

test('una incidencia antigua que entra en el grupo llega aunque la más antigua guardada haya salido de él', E2E, async (t) => {
  const { pedir, cambiar } = await abrirBridge(t, { filas: [A, B, C] });
  const actualizar = async () => (await pedir('/metrics/update', { metodo: 'POST' })).body.counts;

  assert.deepEqual(await actualizar(), { inserted: 2, updated: 0, unchanged: 0, kept: 0 });

  cambiar({ filas: [{ ...A, ASSIGNEDGROUP: 'OTRO GRUPO', LASTMODIFIEDDATE: '2025-06-01 10:00:00.000' }, B, C] });
  assert.deepEqual(await actualizar(), { inserted: 0, updated: 0, unchanged: 1, kept: 0 });

  cambiar({ filas: [{ ...A, ASSIGNEDGROUP: 'OTRO GRUPO', LASTMODIFIEDDATE: '2025-06-01 10:00:00.000' }, B, { ...C, ASSIGNEDGROUP: A.ASSIGNEDGROUP, LASTMODIFIEDDATE: '2025-07-01 10:00:00.000' }] });
  assert.deepEqual(await actualizar(), { inserted: 1, updated: 0, unchanged: 1, kept: 0 });

  const { body } = await pedir('/metrics');
  assert.equal(body.data.meta.start, 2025);
});
