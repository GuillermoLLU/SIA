import { test } from 'node:test';
import assert from 'node:assert/strict';
import { issue } from '../../compartido/pruebas/ayudantes.js';
import { grupoDelEscalado } from '../ayudantes-grupo.js';

const AHORA = new Date('2026-10-28T12:00:00');
const RESUELTO = new Map([['ERA-1', { state: 'resolved' }]]);
const delEscalado = (id, cambios = {}) => issue(id, { vendorTicket: 'ERA-1', status: 'PENDING', ...cambios });

test('las demás abiertas con el mismo Jira, de quien sean, en el orden de la regla básica: las más antiguas de mayor prioridad primero', () => {
  const la = delEscalado('INC1');
  const issues = [
    la,
    delEscalado('INC2', { priority: 'LOW', reported: '2026-10-01 09:00', text: 'Baja' }),
    delEscalado('INC3', { priority: 'HIGH', reported: '2026-10-20 09:00', text: 'Alta reciente', assignee: 'Luis' }),
    delEscalado('INC4', { priority: 'HIGH', reported: '2026-10-05 09:00', text: 'Alta antigua', status: 'IN_PROGRESS' }),
    delEscalado('INC5', { status: 'RESOLVED' }),
    delEscalado('INC6', { vendorTicket: 'ERA-2' }),
    issue('INC7', { vendorTicket: '' }),
  ];
  assert.deepEqual(grupoDelEscalado(issues, la, RESUELTO, AHORA), { key: 'ERA-1', issues: [{ id: 'INC4', text: 'Alta antigua' }, { id: 'INC3', text: 'Alta reciente' }, { id: 'INC2', text: 'Baja' }] });
});

test('el Jira, el primero de su número de proveedor, aunque lleve más texto', () => {
  const la = delEscalado('INC1', { vendorTicket: 'Jira ERA-1 y ERA-9' });
  assert.deepEqual(grupoDelEscalado([la, delEscalado('INC2', { vendorTicket: 'ERA-1' })], la, RESUELTO, AHORA)?.issues.map(({ id }) => id), ['INC2']);
});

test('sin escalado, con él sin resolver (o sin saberse), o sin más que dependan de él, nada', () => {
  const la = delEscalado('INC1');
  const otra = delEscalado('INC2');
  assert.deepEqual([
    grupoDelEscalado([la, otra], issue('INC9', { vendorTicket: '' }), RESUELTO, AHORA),
    grupoDelEscalado([la, otra], la, new Map([['ERA-1', { state: 'open' }]]), AHORA),
    grupoDelEscalado([la, otra], la, new Map(), AHORA),
    grupoDelEscalado([la], la, RESUELTO, AHORA),
  ], [null, null, null, null]);
});
