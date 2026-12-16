import { test } from 'node:test';
import assert from 'node:assert/strict';
import { cuando, cuandoFrenteA, cuandoIso, hace, quietud } from '../ayudantes-fechas.js';
import { AHORA } from './constantes.js';

test('cuándo, de una fecha de Remedy: el día y el mes y la hora; sin fecha, vacía o ausente, una raya', () => {
  assert.deepEqual([cuando('2026-10-04 11:44'), cuando('2026-01-02 03:04:59'), cuando(''), cuando(undefined)], ['04/10 11:44', '02/01 03:04', '—', '—']);
});

test('cuándo, de una cadena que no es una fecha de Remedy: troceada tal cual, porque las fechas las da el bridge ya en su formato', () => {
  assert.deepEqual([cuando('ayer'), cuando('2026-10-04')], ['/ ', '04/10 ']);
});

test('cuándo, de una fecha ISO: en hora local y siempre con dos cifras', () => {
  assert.deepEqual([cuandoIso('2026-01-05T08:07:00'), cuandoIso('2026-12-25T23:59:00')], ['05/01 08:07', '25/12 23:59']);
});

test('cuándo, de una ISO vacía, ausente o que no es una fecha: sin número', () => {
  assert.deepEqual([cuandoIso(''), cuandoIso(undefined), cuandoIso('ayer')], ['NaN/NaN NaN:NaN', 'NaN/NaN NaN:NaN', 'NaN/NaN NaN:NaN']);
});

test('cuánto hace: en minutos hasta la hora, en horas hasta el día y después en días; lo de después de ahora, cero', () => {
  const casos = ['2026-10-29 11:59', '2026-10-29 11:00:30', '2026-10-29 11:00', '2026-10-28 12:01', '2026-10-28 12:00', '2026-10-26 00:00', '2026-10-29 12:30'];
  assert.deepEqual(casos.map((s) => hace(s, AHORA)), ['1 min', '60 min', '1 h', '24 h', '1 d', '4 d', '0 min']);
});

test('cuánto hace se redondea al más cercano: en minutos, en horas y en días', () => {
  const casos = ['2026-10-29 11:59:45', '2026-10-29 11:59:15', '2026-10-29 10:50', '2026-10-29 10:10', '2026-10-28 07:12', '2026-10-27 16:48'];
  assert.deepEqual(casos.map((s) => hace(s, AHORA)), ['0 min', '1 min', '1 h', '2 h', '1 d', '2 d']);
});

test('cuánto hace, de una fecha vacía, que no lo es o con dos espacios: sin número; sin cadena, no se puede leer', () => {
  assert.deepEqual([hace('', AHORA), hace('ayer', AHORA), hace('2026-10-29  11:59', AHORA)], ['NaN d', 'NaN d', 'NaN d']);
  assert.throws(() => hace(undefined, AHORA), TypeError);
});

test('cuándo frente a hoy: HOY y la hora si es de hoy; si no, el día; si es de otro año, con el año; de Remedy o ISO', () => {
  assert.deepEqual([
    cuandoFrenteA('2026-10-29 01:05', AHORA),
    cuandoFrenteA('2026-10-28 23:30', AHORA),
    cuandoFrenteA('2025-12-31 09:08', AHORA),
    cuandoFrenteA('2026-01-02T03:04:00', AHORA),
    cuandoFrenteA('2026-10-29T08:01:00', AHORA),
  ], ['HOY 01:05', '28/10 23:30', '31/12/2025 09:08', '02/01 03:04', 'HOY 08:01']);
});

test('cuándo frente a hoy, de una fecha que no vale, vacía o con dos espacios: una raya', () => {
  assert.deepEqual([cuandoFrenteA('nunca', AHORA), cuandoFrenteA('', AHORA), cuandoFrenteA('2026-10-29  01:05', AHORA)], ['—', '—', '—']);
});

test('los días sin moverse: de 0 a 2 van bien, de 3 a 6 se alargan y desde 7 hay que mirarla; en singular solo uno; lo de después de ahora, cero', () => {
  const dias = ['2026-10-29 10:00', '2026-10-28 00:00', '2026-10-27 11:00', '2026-10-26 11:00', '2026-10-23 11:00', '2026-10-22 11:00', '2026-10-20 11:00', '2026-10-30 09:00'];
  assert.deepEqual(dias.map((modified) => quietud({ modified }, AHORA)), [
    { nivel: 'ok', texto: '0 días' }, { nivel: 'ok', texto: '1 día' }, { nivel: 'ok', texto: '2 días' }, { nivel: 'slow', texto: '3 días' },
    { nivel: 'slow', texto: '6 días' }, { nivel: 'late', texto: '7 días' }, { nivel: 'late', texto: '9 días' }, { nivel: 'ok', texto: '0 días' },
  ]);
});

test('los días sin moverse leen la fecha de Remedy con su «T»; sin fecha, vacía o que no lo es, no cuentan días y dan una raya', () => {
  assert.deepEqual(['2026-10-20  11:00', '', 'ayer'].map((modified) => quietud({ modified }, AHORA)), [{ nivel: 'ok', texto: '—' }, { nivel: 'ok', texto: '—' }, { nivel: 'ok', texto: '—' }]);
});
