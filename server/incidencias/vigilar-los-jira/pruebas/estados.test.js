import { test } from 'node:test';
import assert from 'node:assert/strict';
import { conJira, estadoDe, estadosDe } from '../ayudantes.js';

test('hay Jira con su URL y su token; si falta alguno, no', () => assert.deepEqual(
  [conJira({ baseUrl: 'https://jira', token: 't' }), conJira({ baseUrl: 'https://jira', token: '' }), conJira({ baseUrl: '', token: 't' })],
  [true, false, false],
));

for (const [caso, ticket, estado] of [
  ['con fecha de resolución, resuelto a esa hora', { status: 'Validación', resolved: '2026-11-17 08:00:59' }, { state: 'resolved', at: '2026-11-17 08:00', status: 'Validación' }],
  ['sin fecha, pero con un estado terminado, resuelto', { status: ' Cerrada ', resolved: '' }, { state: 'resolved', status: ' Cerrada ' }],
  ['descartado, aunque tenga fecha', { status: 'Descartado', resolved: '2026-11-17 08:00:00' }, { state: 'discarded', at: '2026-11-17 08:00', status: 'Descartado' }],
  ['cancelado y sin fecha, descartado', { status: 'Cancelled', resolved: '' }, { state: 'discarded', status: 'Cancelled' }],
  ['en curso, abierto', { status: 'En curso', resolved: '' }, { state: 'open', status: 'En curso' }],
  ['un estado que solo empieza como uno terminado, abierto', { status: 'Done pending review', resolved: '' }, { state: 'open', status: 'Done pending review' }],
  ['un estado que solo acaba como uno terminado, abierto', { status: 'Not done', resolved: '' }, { state: 'open', status: 'Not done' }],
]) {
  test(`un Jira ${caso}`, () => assert.deepEqual(estadoDe(ticket), estado));
}

test('el estado de cada clave; las que Jira no conoce, abiertas', () => assert.deepEqual(
  [...estadosDe(['A-1', 'A-2'], [{ key: 'A-1', status: 'Done', resolved: '' }, { key: 'B-9', status: 'Done', resolved: '' }])],
  [['A-1', { state: 'resolved', status: 'Done' }], ['A-2', { state: 'open' }]],
));
