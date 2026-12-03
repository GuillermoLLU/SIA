import { test } from 'node:test';
import assert from 'node:assert/strict';
import { cuando, cuandoFrenteAHoy, cuandoIso, lasMias, quietud, sinResolver } from '../ayudantes-reglas.js';
import { AHORA } from './constantes.js';

test('cuándo, de una fecha de Remedy: el día y el mes y la hora', () => {
  assert.equal(cuando('2026-10-04 11:44'), '04/10 11:44');
});

test('cuándo, de una fecha ISO: en hora local, siempre con dos cifras', () => {
  assert.deepEqual([cuandoIso('2026-01-05T08:07:00'), cuandoIso('2026-12-25T23:59:00')], ['05/01 08:07', '25/12 23:59']);
});

test('cuándo frente a hoy: HOY y la hora si es de hoy; si no, el día; si es de otro año, con el año', () => {
  assert.deepEqual([
    cuandoFrenteAHoy('2026-10-29T01:05:00', AHORA),
    cuandoFrenteAHoy('2026-10-28T23:30:00', AHORA),
    cuandoFrenteAHoy('2025-12-31T09:08:00', AHORA),
    cuandoFrenteAHoy('2026-01-02T03:04:00', AHORA),
  ], ['HOY 01:05', '28/10 23:30', '31/12/2025 09:08', '02/01 03:04']);
});

test('los días sin moverse: de 0 a 2 van bien, de 3 a 6 se alargan y desde 7 hay que mirarla; en singular solo uno', () => {
  const dias = ['2026-10-29 10:00', '2026-10-28 00:00', '2026-10-27 11:00', '2026-10-26 11:00', '2026-10-23 11:00', '2026-10-22 11:00', '2026-10-20 11:00'];
  assert.deepEqual(dias.map((modified) => quietud({ modified }, AHORA)), [
    { nivel: 'ok', texto: '0 días' }, { nivel: 'ok', texto: '1 día' }, { nivel: 'ok', texto: '2 días' }, { nivel: 'slow', texto: '3 días' },
    { nivel: 'slow', texto: '6 días' }, { nivel: 'late', texto: '7 días' }, { nivel: 'late', texto: '9 días' },
  ]);
});

test('una modificada después de ahora cuenta como cero días', () => {
  assert.deepEqual(quietud({ modified: '2026-10-30 09:00' }, AHORA), { nivel: 'ok', texto: '0 días' });
});

test('las mías llevan el Jira de su escalado, sin las de Jira resuelto y en su orden', () => {
  const mias = [{ id: 'a' }, { id: 'b' }, { id: 'c' }, { id: 'd' }];
  const escalados = [{ id: 'b', jira: { state: 'open' } }, { id: 'c', jira: { state: 'resolved' } }, { id: 'd', jira: { state: 'discarded' } }, { id: 'z', jira: { state: 'open' } }];
  assert.deepEqual(lasMias(mias, escalados), [{ id: 'a' }, { id: 'b', jira: { state: 'open' } }, { id: 'd', jira: { state: 'discarded' } }]);
});

test('sin pendientes ni escalados no sale ninguna', () => {
  assert.deepEqual([lasMias([], []), sinResolver([])], [[], []]);
});

test('los del equipo, sin los de Jira resuelto y en su orden', () => {
  const escalados = [{ id: 'a', jira: { state: 'open' } }, { id: 'b', jira: { state: 'resolved' } }, { id: 'c', jira: { state: 'discarded' } }];
  assert.deepEqual(sinResolver(escalados).map(({ id }) => id), ['a', 'c']);
});

test('la fecha de Remedy se lee con su «T»: con dos espacios ya no es una fecha y no cuenta días', () => {
  assert.deepEqual(quietud({ modified: '2026-10-20  11:00' }, AHORA), { nivel: 'ok', texto: 'NaN días' });
});
