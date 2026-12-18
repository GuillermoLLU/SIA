import { test } from 'node:test';
import assert from 'node:assert/strict';
import { dentroDeSla, fueraDeSla, porVencimiento } from '../ayudantes-sla.js';
import { issue } from './ayudantes.js';
import { AHORA_COLA } from './constantes.js';

for (const [criticidad, aTiempo, vencida] of [
  ['CRITICAL', '2026-10-04 01:45', '2026-10-04 01:44'],
  ['HIGH', '2026-10-02 23:45', '2026-10-02 23:44'],
  ['MEDIUM', '2026-09-30 22:45', '2026-09-30 22:44'],
  ['LOW', '2026-09-30 22:45', '2026-09-30 22:44'],
  ['RARA', '2026-09-30 22:45', '2026-09-30 22:44'],
]) {
  test(`${criticidad}: dentro de SLA hasta el minuto antes de su plazo, fuera al cumplirlo`, () => {
    const antes = issue('a', { priority: criticidad, reported: aTiempo });
    const justo = issue('b', { priority: criticidad, reported: vencida });
    assert.deepEqual([dentroDeSla(antes, AHORA_COLA), fueraDeSla(antes, AHORA_COLA), dentroDeSla(justo, AHORA_COLA), fueraDeSla(justo, AHORA_COLA)], [true, false, false, true]);
  });
}

test('abierta ahora mismo, dentro; abierta en el futuro, también', () => assert.deepEqual([dentroDeSla(issue('a', { priority: 'CRITICAL', reported: '2026-10-04 11:44' }), AHORA_COLA), dentroDeSla(issue('a', { reported: '2027-01-01 00:00' }), AHORA_COLA)], [true, true]));

test('sin fecha de alta válida, fuera de SLA', () => assert.deepEqual([dentroDeSla(issue('a', { reported: '' }), AHORA_COLA), fueraDeSla(issue('a', { reported: 'ayer' }), AHORA_COLA)], [false, true]));

test('por vencimiento: la que vence antes va primero, aunque se abriera después', () => {
  const critica = issue('a', { priority: 'CRITICAL', reported: '2026-10-04 10:00' });
  const media = issue('b', { priority: 'MEDIUM', reported: '2026-10-02 10:00' });
  assert.deepEqual([Math.sign(porVencimiento(critica, media)), Math.sign(porVencimiento(media, critica)), porVencimiento(critica, critica)], [-1, 1, 0]);
});

test('por vencimiento, la diferencia en milisegundos de sus plazos', () => assert.equal(porVencimiento(issue('a', { priority: 'HIGH', reported: '2026-10-02 10:00' }), issue('b', { priority: 'CRITICAL', reported: '2026-10-03 12:00' })), 0));
