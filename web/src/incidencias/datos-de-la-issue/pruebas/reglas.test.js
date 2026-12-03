import { test } from 'node:test';
import assert from 'node:assert/strict';
import { cuando, cuandoIso, estadoDe, hace } from '../ayudantes-reglas.js';
import { AHORA } from './constantes.js';

test('cuándo, de una fecha de Remedy: el día y el mes y la hora; sin fecha, una raya', () => {
  assert.deepEqual([cuando('2026-10-04 11:44'), cuando(''), cuando(undefined)], ['04/10 11:44', '—', '—']);
});

test('cuándo, de una fecha ISO: en hora local, siempre con dos cifras', () => {
  assert.deepEqual([cuandoIso('2026-01-05T08:07:00'), cuandoIso('2026-12-25T23:59:00')], ['05/01 08:07', '25/12 23:59']);
});

test('cuánto hace: en minutos hasta la hora, en horas hasta el día y después en días; lo de después de ahora, cero', () => {
  const casos = ['2026-10-29 11:59', '2026-10-29 11:00:30', '2026-10-29 11:00', '2026-10-28 12:01', '2026-10-28 12:00', '2026-10-26 00:00', '2026-10-29 12:30'];
  assert.deepEqual(casos.map((s) => hace(s, AHORA)), ['1 min', '60 min', '1 h', '24 h', '1 d', '4 d', '0 min']);
});

test('cuánto hace se redondea al más cercano: en minutos, en horas y en días', () => {
  const casos = ['2026-10-29 11:59:45', '2026-10-29 11:59:15', '2026-10-29 10:50', '2026-10-29 10:10', '2026-10-28 07:12', '2026-10-27 16:48'];
  assert.deepEqual(casos.map((s) => hace(s, AHORA)), ['0 min', '1 min', '1 h', '2 h', '1 d', '2 d']);
});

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

test('la fecha de Remedy se lee con su «T»: con dos espacios ya no es una fecha', () => {
  assert.equal(hace('2026-10-29  11:59', AHORA), 'NaN d');
});
