import { test } from 'node:test';
import assert from 'node:assert/strict';
import { aTiempo, diaDe, esperaDe, historico, hoy, media, porSemana, propias, semanaDe } from '../ayudantes-historico.js';
import { issue } from '../../compartido/pruebas/ayudantes.js';
import { movimiento } from './ayudantes.js';

test('hoy: las resueltas del día de mi mesa, por origen', () => assert.deepEqual(hoy([
  issue('A', { status: 'RESOLVED', resolved: '2026-10-04 10:00', sisu: true }),
  issue('B', { status: 'RESOLVED', resolved: '2026-10-04 09:00' }),
  issue('C', { status: 'RESOLVED', resolved: '2026-10-03 09:00' }),
  issue('D', { status: 'CLOSED', resolved: '2026-10-04 09:00' }),
  issue('E', { status: 'PENDING', resolved: '' }),
], '2026-10-04'), { resolved: 2, sga: 1, sisu: 1 }));

test('el día y el lunes de su semana', () => {
  assert.deepEqual([diaDe(new Date('2026-01-05T09:00:00')), diaDe(new Date('2026-12-31T23:59:00'))], ['2026-01-05', '2026-12-31']);
  assert.deepEqual([semanaDe(new Date('2026-10-05T10:00:00')), semanaDe(new Date('2026-10-06T10:00:00')), semanaDe(new Date('2026-10-04T10:00:00')), semanaDe(new Date('2026-10-11T23:00:00')), semanaDe(new Date('2026-03-01T10:00:00'))], ['2026-10-05', '2026-10-05', '2026-09-28', '2026-10-05', '2026-02-23']);
});

test('las que siguen siendo mías: cogidas o recibidas cuyo último movimiento es ese', () => assert.deepEqual(propias([
  movimiento('A', 'claimed', '2026-10-06T10:00:00'),
  movimiento('B', 'claimed', '2026-10-06T10:00:00'),
  movimiento('B', 'released', '2026-10-06T11:00:00'),
  movimiento('C', 'received', '2026-10-06T11:00:00'),
  movimiento('D', 'claimed', '2026-10-06T11:00:00'),
  movimiento('D', 'handed', '2026-10-06T11:30:00'),
  movimiento('E', 'released', '2026-10-06T11:00:00'),
  movimiento('E', 'claimed', '2026-10-06T12:00:00'),
]).map(({ issue_id }) => issue_id), ['A', 'C', 'E']));

test('por semana, las doce últimas, por origen; lo de fuera no cuenta', () => {
  const semanas = porSemana([movimiento('A', 'claimed', '2026-10-06T10:00:00'), movimiento('B', 'claimed', '2026-07-01T10:00:00'), movimiento('C', 'received', '2026-07-20T10:00:00'), movimiento('X', 'claimed', '2026-10-05T00:30:00')], new Map([['A', { sisu: true }], ['C', { sisu: false }]]), new Date('2026-10-06T12:00:00'));
  assert.deepEqual([semanas.length, semanas[0], semanas.at(-1)], [12, { week: '2026-07-20', sga: 1, sisu: 0 }, { week: '2026-10-05', sga: 1, sisu: 1 }]);
});

test('lo que se tardó en coger y su plazo de primera gestión', () => assert.deepEqual([
  esperaDe(movimiento('A', 'claimed', '2026-10-06T09:15:00'), issue('A', { priority: 'CRITICAL', reported: '2026-10-06 09:00' })),
  esperaDe(movimiento('A', 'claimed', '2026-10-06T11:00:00'), issue('A', { priority: 'HIGH', reported: '2026-10-06 09:00' })),
  esperaDe(movimiento('A', 'claimed', '2026-10-06T09:00:30'), issue('A', { reported: '2026-10-06 09:00' })),
], [{ minutos: 15, plazo: 15 }, { minutos: 120, plazo: 120 }, { minutos: 0.5, plazo: undefined }]));

test('la media, redondeada; sin valores, nada', () => assert.deepEqual([media([1, 2]), media([1, 1, 2]), media([]), media([0])], [2, 1, null, 0]));

test('a tiempo: el tanto por ciento de las que tienen plazo; sin ninguna, nada', () => assert.deepEqual([
  aTiempo([{ minutos: 15, plazo: 15 }, { minutos: 16, plazo: 15 }, { minutos: 500 }]),
  aTiempo([{ minutos: 1, plazo: 15 }, { minutos: 2, plazo: 15 }, { minutos: 30, plazo: 15 }]),
  aTiempo([{ minutos: 500 }]),
  aTiempo([]),
  aTiempo([{ minutos: 1, plazo: 15 }, { minutos: 20, plazo: 15 }, { minutos: 30, plazo: 15 }]),
], [50, 67, null, null, 33]));

test('el histórico medido en SIA, con las que siguen siendo mías', () => {
  const issues = [issue('INC1', { sisu: true, priority: 'HIGH', reported: '2026-10-06 09:00' }), issue('INC2', { priority: 'CRITICAL', reported: '2026-10-06 09:00' }), issue('INC3', { reported: '2026-09-01 09:00' }), issue('INC5', { sisu: true, priority: 'CRITICAL', reported: '2026-10-05 09:00' })];
  const visto = historico([
    movimiento('INC1', 'claimed', '2026-10-06T10:00:00'),
    movimiento('INC2', 'claimed', '2026-10-06T10:00:00'),
    movimiento('INC3', 'claimed', '2026-09-30T10:00:00'),
    movimiento('INC4', 'claimed', '2026-10-06T11:00:00'),
    movimiento('INC4', 'released', '2026-10-06T11:05:00'),
    movimiento('INC5', 'received', '2026-10-06T11:10:00'),
    movimiento('INC9', 'claimed', '2026-10-05T11:00:00'),
  ], issues, new Date('2026-10-06T12:00:00'));
  assert.deepEqual([visto.weeks.at(-1), visto.weeks.at(-2), visto.claimedToday, visto.perWeek, visto.onTimePct, visto.avgPickMin], [{ week: '2026-10-05', sga: 2, sisu: 2 }, { week: '2026-09-28', sga: 1, sisu: 0 }, 3, 0.4, 50, 13980]);
});

test('sin uso aún, vacío', () => assert.deepEqual(historico([], [], new Date('2026-10-06T12:00:00')), { weeks: porSemana([], new Map(), new Date('2026-10-06T12:00:00')), claimedToday: 0, perWeek: 0, onTimePct: null, avgPickMin: null }));

test('por semana, con un decimal, redondeado', () => assert.equal(historico(Array.from({ length: 7 }, (_, k) => movimiento(`INC${k}`, 'claimed', '2026-10-06T10:00:00')), [], new Date('2026-10-06T12:00:00')).perWeek, 0.6));
