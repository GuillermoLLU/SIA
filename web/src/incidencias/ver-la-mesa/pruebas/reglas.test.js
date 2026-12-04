import { test } from 'node:test';
import assert from 'node:assert/strict';
import { deCuandoEs, enCursoDe, hayQueRepintar, pendientesDe, resueltasDe } from '../ayudantes-reglas.js';
import { idsDe } from './ayudantes-puras.js';
import { AHORA, MESA } from './constantes.js';

test('en curso: las asignadas y en curso, de la que más tiempo lleva a la que menos', () => {
  assert.deepEqual(idsDe(enCursoDe(MESA)), ['C1', 'C2']);
});

test('pendientes: las que esperan a un tercero, de la que más tiempo lleva sin moverse a la que menos', () => {
  assert.deepEqual(idsDe(pendientesDe(MESA)), ['P1', 'P2', 'P3']);
});

test('resueltas: de la última a la primera', () => {
  assert.deepEqual(idsDe(resueltasDe(MESA)), ['R2', 'R1']);
});

test('una mesa vacía no tiene ninguna en ninguna lista, y lo que no está en ninguna no sale', () => {
  assert.deepEqual([enCursoDe([]), pendientesDe([]), resueltasDe([]), [enCursoDe, pendientesDe, resueltasDe].flatMap((de) => idsDe(de(MESA))).includes('X1')], [[], [], [], false]);
});

test('repartir no toca la mesa que le dan', () => {
  const mesa = [...MESA];
  [enCursoDe, pendientesDe, resueltasDe].forEach((de) => de(mesa));
  assert.deepEqual(idsDe(mesa), idsDe(MESA));
});

test('hay que repintar si cambian los datos o el minuto; igual y en el mismo minuto, no', () => {
  const otroMinuto = new Date('2026-10-29T12:01:00');
  const mismoMinuto = new Date('2026-10-29T12:00:59');
  assert.deepEqual([hayQueRepintar({ a: 1 }, { a: 1 }, mismoMinuto, AHORA), hayQueRepintar({ a: 2 }, { a: 1 }, mismoMinuto, AHORA), hayQueRepintar({ a: 1 }, { a: 1 }, otroMinuto, AHORA)], [false, true, true]);
});

test('de cuándo son los datos: el día y la hora; al día si son de hoy, y si no, sin actualizar', () => {
  assert.deepEqual([deCuandoEs('2026-10-29T08:05:00', AHORA), deCuandoEs('2026-10-28T23:59:00', AHORA)], [{ date: '29/10 08:05', stale: false }, { date: '28/10 23:59', stale: true }]);
});
