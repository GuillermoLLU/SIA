import { test } from 'node:test';
import assert from 'node:assert/strict';
import { esperaA, estadoDe, nombreDelEstado, pasosDelHistorial } from '../ayudantes-reglas.js';

test('el nombre de un estado, en los dos formatos de Remedy; uno que no se conoce, tal cual', () => {
  assert.deepEqual(['ASSIGNED', 'In Progress', 'Closed', 'Cancelled', 'Algo nuevo'].map(nombreDelEstado), ['Asignada', 'En curso', 'Cerrada', 'Cancelada', 'Algo nuevo']);
});

test('sin estado, vacío o ausente, no hay nombre que poner', () => {
  assert.deepEqual([nombreDelEstado(''), nombreDelEstado(undefined)], ['', undefined]);
});

const paso = (at, de, a) => ({ at, from: de, to: a });

test('a quién espera una Pendiente: proveedor externo o cliente, por su motivo como lo escribe Remedy o como en la consulta; otro, tal cual en minúsculas', () => assert.deepEqual(
  ['Third Party Vendor Action Reqd', 'ESCALATED_ACCORDING_TO_PROCEDURE', 'Supplier Delivery', 'Request SSGG', 'Purchase Order Approval', 'Infrastructure Change',
    'Client Action Required', 'CUSTOMER_FOLLOW_UP_REQUIRED', 'Local Site Action Required', 'LOCAL_SITE_ACTION_REQUIRED', 'Request Information', 'Otro Motivo', '', undefined].map(esperaA),
  ['proveedor externo', 'proveedor externo', 'proveedor externo', 'proveedor externo', 'proveedor externo', 'proveedor externo', 'cliente', 'cliente', 'cliente', 'cliente', 'cliente', 'otro motivo', '', ''],
));

test('cada paso: el estado y de quién; sin responsable, la cola; si Remedy no dice de quién, solo el estado; en Pendiente con motivo, a quién espera', () => assert.deepEqual(
  [{ status: 'Assigned', who: '' }, { status: 'In Progress', who: 'Ana' }, { status: 'Assigned', who: null }, { status: 'Assigned' }, { status: 'Pending', who: 'Javi', reason: 'Client Action Required' }, { status: 'PENDING', who: 'Javi', reason: '' }, { status: 'Assigned', who: 'Ana', reason: 'Client Action Required' }].map(estadoDe),
  ['Asignada (cola)', 'En curso (Ana)', 'Asignada', 'Asignada', 'Pendiente (cliente)', 'Pendiente (Javi)', 'Asignada (Ana)'],
));

test('el historial: cada paso de estado y de responsable, por orden', () => assert.deepEqual(pasosDelHistorial({
  status: 'IN_PROGRESS',
  history: [
    paso('2026-10-29 09:05', { status: 'Assigned', who: '', reason: '' }, { status: 'Assigned', who: 'Ana', reason: '' }),
    paso('2026-10-29 10:00', { status: 'Assigned', who: 'Ana', reason: '' }, { status: 'Pending', who: 'Ana', reason: 'Third Party Vendor Action Reqd' }),
  ],
}), [{ at: '2026-10-29 09:05', text: 'Asignada (cola) → Asignada (Ana)' }, { at: '2026-10-29 10:00', text: 'Asignada (Ana) → Pendiente (proveedor externo)' }]));

test('sin motivo en el historial, el último paso a Pendiente de una que sigue Pendiente usa el de ahora; si ya no lo está, o no es el último, no', () => {
  const aPendiente = paso('2026-10-29 10:00', { status: 'In Progress', who: 'Javi' }, { status: 'Pending', who: 'Javi', reason: '' });
  const pasos = (issue) => pasosDelHistorial(issue).map(({ text }) => text);
  assert.deepEqual(pasos({ status: 'PENDING', reason: 'CLIENT_ACTION_REQUIRED', history: [aPendiente] }), ['En curso (Javi) → Pendiente (cliente)']);
  assert.deepEqual(pasos({ status: 'IN_PROGRESS', reason: 'CLIENT_ACTION_REQUIRED', history: [aPendiente] }), ['En curso (Javi) → Pendiente (Javi)']);
  assert.deepEqual(pasos({ status: 'PENDING', reason: 'CLIENT_ACTION_REQUIRED', history: [aPendiente, paso('2026-10-29 11:00', { status: 'Pending', who: 'Javi' }, { status: 'Pending', who: 'Luis', reason: 'Request SSGG' })] }), ['En curso (Javi) → Pendiente (Javi)', 'Pendiente (Javi) → Pendiente (proveedor externo)']);
  assert.deepEqual(pasos({ status: 'PENDING', reason: 'CLIENT_ACTION_REQUIRED', history: [paso('2026-10-29 11:00', { status: 'Pending', who: 'Javi' }, { status: 'Pending', who: 'Luis', reason: 'Request SSGG' })] }), ['Pendiente (Javi) → Pendiente (proveedor externo)']);
});

test('sin historial (una foto de antes), los cambios de estado de siempre', () => assert.deepEqual(
  pasosDelHistorial({ history: [], changes: [['2026-10-29 09:05', '', 'ASSIGNED'], ['2026-10-29 10:00', 'Assigned', 'In Progress'], ['2026-10-29 11:00', 'Pending', 'Pending'], ['2026-10-29 12:00', 'Assigned', undefined]] }),
  [{ at: '2026-10-29 09:05', text: 'Asignada' }, { at: '2026-10-29 10:00', text: 'Asignada → En curso' }, { at: '2026-10-29 11:00', text: 'Pendiente' }, { at: '2026-10-29 12:00', text: 'Asignada → ' }],
));

test('sin la lista del historial, también los cambios de estado', () => assert.deepEqual(pasosDelHistorial({ changes: [['2026-10-29 09:05', '', 'ASSIGNED']] }), [{ at: '2026-10-29 09:05', text: 'Asignada' }]));
