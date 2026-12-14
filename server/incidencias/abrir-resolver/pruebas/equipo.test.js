import { test } from 'node:test';
import assert from 'node:assert/strict';
import { alMinutoLocal, conLasDelEquipo, delEquipo } from '../ayudantes-equipo.js';
import { DEL_EQUIPO, NOTAS_DE_TRABAJO } from './constantes.js';

test('el instante de la base, al minuto y en la hora de este ordenador, como las de Remedy', () => {
  assert.deepEqual([new Date(2026, 9, 28, 11, 20, 59), new Date(2026, 0, 1, 0, 0), new Date(2026, 11, 31, 23, 59, 59, 999)].map((d) => alMinutoLocal(d.toISOString())), ['2026-10-28 11:20', '2026-01-01 00:00', '2026-12-31 23:59']);
  assert.equal(alMinutoLocal('no es una fecha'), 'Invalid Date');
});

test('una nota del equipo se lee como una de Remedy: su minuto, quién y su etiqueta delante', () => {
  assert.deepEqual(delEquipo(DEL_EQUIPO), { at: '2026-10-28 11:20', who: 'LUIS', text: '[DIAGNOSTICO] Se cayó el servicio de colas' });
  assert.equal(delEquipo({ ...DEL_EQUIPO, author_name: null }).who, '');
});

test('las del equipo entran entre las de Remedy por su hora', () => {
  const temprana = { ...DEL_EQUIPO, created_at: new Date(2026, 9, 28, 10, 5).toISOString() };
  assert.deepEqual(conLasDelEquipo(NOTAS_DE_TRABAJO, [DEL_EQUIPO, temprana]).map(({ at, who }) => `${at} ${who}`), [
    '2026-10-28 10:00 ANA', '2026-10-28 10:05 LUIS', '2026-10-28 10:10 ANA', '2026-10-28 10:20 ANA', '2026-10-28 10:30 ANA', '2026-10-28 11:00 ANA', '2026-10-28 11:05 ANA', '2026-10-28 11:20 LUIS', '2026-10-28 11:30 REMEDY',
  ]);
});

test('solo cuentan las internas y las públicas con etiqueta; sin notas de Remedy, solo las del equipo', () => {
  const filas = [DEL_EQUIPO, { ...DEL_EQUIPO, visibility: 'public', tag: 'RECURRENCIA' }, { ...DEL_EQUIPO, visibility: 'private' }, { ...DEL_EQUIPO, tag: null }, { ...DEL_EQUIPO, visibility: 'otra' }];
  assert.deepEqual(conLasDelEquipo(undefined, filas).map(({ text }) => text), ['[DIAGNOSTICO] Se cayó el servicio de colas', '[RECURRENCIA] Se cayó el servicio de colas']);
  assert.deepEqual(conLasDelEquipo(NOTAS_DE_TRABAJO, []), NOTAS_DE_TRABAJO);
  assert.deepEqual(conLasDelEquipo(undefined, []), []);
});
