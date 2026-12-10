import { test } from 'node:test';
import assert from 'node:assert/strict';
import { instante, movimiento, nota, porOrden, seguimiento } from '../ayudantes-seguimiento.js';
import { MOVIMIENTOS, NOTAS } from './constantes.js';

test('movimientos y notas en una sola lista, por tiempo; el motivo del traspaso va dentro de su movimiento', () => assert.deepEqual(seguimiento(MOVIMIENTOS, NOTAS).map(({ at, type, text }) => [at.slice(11, 16), type, text]), [['08:00', 'claimed', undefined], ['09:00', 'transferred', 'Lleva dos llamadas.'], ['10:00', 'note', 'El centro confirma.'], ['11:00', 'released', undefined]]));

test('un movimiento, con quién, de quién y a quién', () => {
  assert.deepEqual(movimiento(MOVIMIENTOS[1]), { at: '2026-10-29T09:00:00+00:00', type: 'transferred', by: 'Ana', from: 'Ana', to: 'Luis' });
  assert.deepEqual(movimiento({ action: 'claimed', happened_at: 'x' }), { at: 'x', type: 'claimed', by: null, from: null, to: null });
});

test('una nota, con su visibilidad, su etiqueta y si se editó', () => {
  assert.deepEqual(nota({ ...NOTAS[1], visibility: 'private', tag: 'CALLKO' }), { at: '2026-10-29T10:00:00+00:00', type: 'note', id: 8, kind: 'note', by: 'Luis', byId: 'u2', text: 'El centro confirma.', edited: '2026-10-29T10:30:00+00:00', visibility: 'private', tag: 'CALLKO' });
  assert.deepEqual(nota({ id: 1, body: 'x', created_at: 'y' }), { at: 'y', type: 'note', id: 1, kind: 'note', by: null, byId: null, text: 'x', edited: null, visibility: 'internal', tag: null });
});

test('el instante de quién y cuándo, sin importar el formato de la hora', () => assert.equal(instante({ by: 'Ana', at: '2026-10-29T09:00:00+00:00' }), instante({ by: 'Ana', at: '2026-10-29T09:00:00.000Z' })));

test('por orden de tiempo, y a igualdad, como estaban', () => assert.deepEqual([porOrden({ at: 'a' }, { at: 'b' }), porOrden({ at: 'b' }, { at: 'a' }), porOrden({ at: 'a' }, { at: 'a' })], [-1, 1, 0]));

test('un motivo sin su movimiento (otra hora u otra persona) se queda como nota', () => {
  const entradas = seguimiento(MOVIMIENTOS, [{ ...NOTAS[0], author_name: 'Luis' }]);
  assert.deepEqual([entradas.filter(({ type }) => type === 'note').length, entradas.find(({ type }) => type === 'transferred').text], [1, undefined]);
});

test('dos traspasos de la misma persona en el mismo instante: el primero lleva el primer motivo y el otro queda como nota', () => {
  const traspaso = MOVIMIENTOS[1];
  const entradas = seguimiento([traspaso, { ...traspaso, to_name: 'Eva' }], [{ ...NOTAS[0], id: 1, body: 'uno' }, { ...NOTAS[0], id: 2, body: 'dos' }]);
  assert.deepEqual(entradas.map(({ type, text }) => [type, text]), [['transferred', 'uno'], ['transferred', undefined], ['note', 'dos']]);
  assert.equal(traspaso.text, undefined);
});

test('sin nada, nada', () => assert.deepEqual(seguimiento([], []), []));

test('los nombres vacíos se quedan vacíos', () => {
  assert.deepEqual(movimiento({ action: 'claimed', actor_name: '', from_name: '', to_name: '', happened_at: 'x' }), { at: 'x', type: 'claimed', by: '', from: '', to: '' });
  assert.deepEqual(nota({ id: 1, author_name: '', author_id: '', body: 'x', created_at: 'y', edited_at: '', tag: '' }), { at: 'y', type: 'note', id: 1, kind: 'note', by: '', byId: '', text: 'x', edited: '', visibility: 'internal', tag: '' });
});

test('un motivo de otra hora, aunque sea de la misma persona, se queda como nota', () => {
  const entradas = seguimiento(MOVIMIENTOS, [{ ...NOTAS[0], created_at: '2026-10-29T09:00:01.000Z' }]);
  assert.deepEqual([entradas.filter(({ type }) => type === 'note').length, entradas.find(({ type }) => type === 'transferred').text], [1, undefined]);
});

test('solo un traspaso lleva su motivo, no otro movimiento del mismo instante', () => {
  const entradas = seguimiento([{ ...MOVIMIENTOS[0], happened_at: '2026-10-29T09:00:00Z' }], [NOTAS[0]]);
  assert.deepEqual(entradas.map(({ type, text }) => [type, text]), [['note', 'Lleva dos llamadas.'], ['claimed', undefined]]);
});
