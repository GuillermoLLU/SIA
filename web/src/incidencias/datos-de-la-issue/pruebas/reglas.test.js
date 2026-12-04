import { test } from 'node:test';
import assert from 'node:assert/strict';
import { estadoDe } from '../ayudantes-reglas.js';

test('su estado: cómo se dice, desde su último cambio y, si está pendiente, a quién espera', () => {
  const cambios = [['2026-10-01 10:00', '', 'Assigned'], ['2026-10-02 09:30', 'Assigned', 'In Progress']];
  assert.deepEqual(estadoDe({ status: 'IN_PROGRESS', changes: cambios, reported: '2026-10-01 10:00' }), { nombre: 'En curso', desde: '2026-10-02 09:30', espera: '' });
  assert.deepEqual(estadoDe({ status: 'PENDING', reason: 'THIRD_PARTY_VENDOR_ACTION_REQD', changes: cambios, reported: '2026-10-01 10:00' }), { nombre: 'Pendiente', desde: '2026-10-02 09:30', espera: 'Proveedor' });
});

test('sin cambios cuenta desde que se creó; un estado o un motivo que no se conocen, tal cual o sin motivo; sin estado, una raya', () => {
  assert.deepEqual(estadoDe({ status: 'ASSIGNED', changes: [], reported: '2026-10-01 10:00' }), { nombre: 'Asignada', desde: '2026-10-01 10:00', espera: '' });
  assert.deepEqual(estadoDe({ status: 'Algo nuevo', reported: '2026-10-01 10:00' }), { nombre: 'Algo nuevo', desde: '2026-10-01 10:00', espera: '' });
  assert.deepEqual(estadoDe({ status: 'PENDING', reason: 'OTRO', reported: '2026-10-01 10:00' }).espera, '');
  assert.deepEqual(estadoDe({ reported: '2026-10-01 10:00' }).nombre, '—');
});
