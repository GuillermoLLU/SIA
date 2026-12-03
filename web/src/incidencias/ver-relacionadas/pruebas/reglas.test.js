import { test } from 'node:test';
import assert from 'node:assert/strict';
import { cuandoIso, enlazadas, hace } from '../ayudantes-reglas.js';
import { AHORA } from './constantes.js';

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

test('las enlazadas en Remedy: una por cada «|», sin los espacios de alrededor', () => {
  assert.deepEqual([enlazadas('INC1 | INC2|  INC3 '), enlazadas('INC1'), enlazadas('INC1||')], [['INC1', 'INC2', 'INC3'], ['INC1'], ['INC1', '', '']]);
});

test('una cadena que no es una fecha sale sin número: las fechas las da el bridge ya en su formato', () => {
  assert.deepEqual([hace('ayer', AHORA), cuandoIso('ayer')], ['NaN d', 'NaN/NaN NaN:NaN']);
});

test('sin enlazadas que partir, una sola vacía', () => {
  assert.deepEqual(enlazadas(''), ['']);
});

test('la fecha de Remedy se lee con su «T»: con dos espacios ya no es una fecha', () => {
  assert.equal(hace('2026-10-29  11:59', AHORA), 'NaN d');
});

test('sin fecha, vacía o ausente: cuánto hace no da número y sin la cadena no se puede leer; cuándo, tampoco', () => {
  assert.equal(hace('', AHORA), 'NaN d');
  assert.throws(() => hace(undefined, AHORA), TypeError);
  assert.deepEqual([cuandoIso(''), cuandoIso(undefined)], ['NaN/NaN NaN:NaN', 'NaN/NaN NaN:NaN']);
});
