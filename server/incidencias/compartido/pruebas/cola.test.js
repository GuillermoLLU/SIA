import { test } from 'node:test';
import assert from 'node:assert/strict';
import { cola } from '../cola.js';
import { lasAntiguas, lasDe, lasDeSga, lasDeSisu, lasPriorizadas, lasRecientes, porCriticidad, porMesDeAlta, tramoDelMes } from '../ayudantes-criterios.js';
import { CRITERIOS, REGLA_BASICA } from '../constantes-criterios.js';
import { issue } from './ayudantes.js';
import { AHORA_COLA } from './constantes.js';

test('libres: asignadas al grupo, sin responsable y sin coger en SIA', () => assert.deepEqual(cola([issue('a'), issue('b', { assignee: 'X' }), issue('c', { status: 'PENDING' }), issue('d')], new Set(['d']), AHORA_COLA, []), ['a']));

test('la regla básica: priorizadas del mes, del anterior, el mes por criticidad, el anterior por criticidad y lo de más atrás', () => {
  const issues = [
    issue('atras-critica', { priority: 'CRITICAL', reported: '2026-07-01 00:00' }),
    issue('sep-critica', { priority: 'CRITICAL', reported: '2026-09-20 00:00' }),
    issue('oct-baja', { priority: 'LOW' }),
    issue('oct-critica', { priority: 'CRITICAL' }),
    issue('sep-prio', { prio: true, priority: 'LOW', reported: '2026-09-05 00:00' }),
    issue('oct-prio', { prio: true, priority: 'LOW' }),
    issue('atras-prio', { prio: true, reported: '2026-06-01 00:00' }),
  ];
  assert.deepEqual(cola(issues, new Set(), AHORA_COLA, REGLA_BASICA.criteria), ['oct-prio', 'sep-prio', 'oct-critica', 'oct-baja', 'sep-critica', 'atras-prio', 'atras-critica']);
});

test('a igualdad en todo, la más antigua', () => assert.deepEqual(cola([issue('c', { reported: '2026-10-03 00:00' }), issue('a', { reported: '2026-10-01 00:00' }), issue('d', { reported: '2026-10-04 00:00' }), issue('b', { reported: '2026-10-02 00:00' })], new Set(), AHORA_COLA, ['prio']), ['a', 'b', 'c', 'd']));

test('el mes anterior también al cambiar de año', () => assert.deepEqual(cola([issue('nov', { reported: '2025-11-10 00:00' }), issue('dic', { reported: '2025-12-10 00:00' })], new Set(), new Date('2026-01-05T09:00:00'), ['month']), ['dic', 'nov']));

test('un criterio desconocido no cuenta', () => assert.deepEqual(cola([issue('oct', { reported: '2026-10-03 10:00' }), issue('sep', { reported: '2026-09-20 10:00' })], new Set(), AHORA_COLA, ['nope']), ['sep', 'oct']));

for (const [criterio, issues, orden] of [
  ['recent', [issue('viejo', { reported: '2026-07-01 10:00' }), issue('oct', { reported: '2026-10-03 10:00' }), issue('sep', { reported: '2026-09-20 10:00' })], ['sep', 'oct', 'viejo']],
  ['prio', [issue('a'), issue('b', { prio: true })], ['b', 'a']],
  ['month', [issue('viejo', { reported: '2026-07-01 10:00' }), issue('oct', { reported: '2026-10-03 10:00' }), issue('sep', { reported: '2026-09-20 10:00' })], ['oct', 'sep', 'viejo']],
  ['severity', [issue('rara', { priority: 'RARA' }), issue('baja', { priority: 'LOW' }), issue('crit', { priority: 'CRITICAL' }), issue('media'), issue('alta', { priority: 'HIGH' })], ['crit', 'alta', 'media', 'baja', 'rara']],
  ['critical', [issue('alta', { priority: 'HIGH' }), issue('crit', { priority: 'CRITICAL' })], ['crit', 'alta']],
  ['high', [issue('crit', { priority: 'CRITICAL' }), issue('alta', { priority: 'HIGH' })], ['alta', 'crit']],
  ['medium', [issue('crit', { priority: 'CRITICAL' }), issue('media', { priority: 'MEDIUM' })], ['media', 'crit']],
  ['low', [issue('crit', { priority: 'CRITICAL' }), issue('baja', { priority: 'LOW' })], ['baja', 'crit']],
  ['age', [issue('oct', { reported: '2026-10-03 10:00' }), issue('sep', { reported: '2026-09-20 10:00' })], ['sep', 'oct']],
  ['sisu', [issue('sga'), issue('sisu', { sisu: true })], ['sisu', 'sga']],
  ['sga', [issue('sisu', { sisu: true }), issue('sga')], ['sga', 'sisu']],
]) {
  test(`el criterio ${criterio} ordena lo suyo`, () => assert.deepEqual(cola(issues, new Set(), AHORA_COLA, [criterio]), orden));
}

test('el primer criterio manda y el siguiente desempata', () => assert.deepEqual(cola([issue('alta', { priority: 'HIGH' }), issue('prio-baja', { prio: true, priority: 'LOW' }), issue('prio-alta', { prio: true, priority: 'HIGH' })], new Set(), AHORA_COLA, ['prio', 'severity']), ['prio-alta', 'prio-baja', 'alta']));

test('el catálogo de criterios y la regla básica', () => {
  assert.deepEqual(CRITERIOS.map(({ id, label }) => [id, label]), [['recent', 'Mes en curso o anterior, antes que lo atrasado'], ['prio', 'Priorizadas por negocio'], ['month', 'Mes de alta: en curso, anterior, más atrás'], ['severity', 'Criticidad, de mayor a menor'], ['critical', 'Críticas primero'], ['high', 'Altas primero'], ['medium', 'Medias primero'], ['low', 'Bajas primero'], ['age', 'Más antiguas primero'], ['sisu', 'SISU primero'], ['sga', 'SGA primero']]);
  assert.deepEqual(REGLA_BASICA, { id: 'basic', label: 'Regla básica', criteria: ['recent', 'prio', 'month', 'severity', 'age'], builtin: true });
});

test('por antigüedad antes que por prioridad de negocio', () => assert.deepEqual(cola([issue('nueva-prio', { prio: true, reported: '2026-10-03 00:00' }), issue('vieja', { reported: '2026-10-01 00:00' })], new Set(), AHORA_COLA, ['age', 'prio']), ['vieja', 'nueva-prio']));

test('el tramo del mes de alta: el en curso, el anterior y lo de más atrás', () => assert.deepEqual([tramoDelMes(issue('a', { reported: '2026-10-31 23:59' }), AHORA_COLA), tramoDelMes(issue('a', { reported: '2026-09-01 00:00' }), AHORA_COLA), tramoDelMes(issue('a', { reported: '2026-08-31 23:59' }), AHORA_COLA), tramoDelMes(issue('a', { reported: '2026-12-01 00:00' }), new Date('2027-01-01T00:00:00'))], [0, 1, 2, 1]));

for (const [nombre, comparar, primera, segunda, diferencia] of [
  ['lo reciente', lasRecientes, issue('a', { reported: '2026-07-01 00:00' }), issue('b', { reported: '2026-09-01 00:00' }), 1],
  ['lo priorizado', lasPriorizadas, issue('a'), issue('b', { prio: true }), 1],
  ['el mes de alta', porMesDeAlta, issue('a', { reported: '2026-07-01 00:00' }), issue('b'), 2],
  ['la criticidad', porCriticidad, issue('a', { priority: 'LOW' }), issue('b', { priority: 'CRITICAL' }), 3],
  ['una criticidad desconocida', porCriticidad, issue('a', { priority: 'RARA' }), issue('b', { priority: 'LOW' }), 1],
  ['las altas', lasDe('HIGH'), issue('a', { priority: 'LOW' }), issue('b', { priority: 'HIGH' }), 1],
  ['lo antiguo', lasAntiguas, issue('a', { reported: '2026-10-02 00:00' }), issue('b', { reported: '2026-10-01 00:00' }), 1],
  ['SISU', lasDeSisu, issue('a'), issue('b', { sisu: true }), 1],
  ['SGA', lasDeSga, issue('a', { sisu: true }), issue('b'), 1],
]) {
  test(`por ${nombre}, la segunda va antes, y al revés no`, () => assert.deepEqual([comparar(primera, segunda, AHORA_COLA), comparar(segunda, primera, AHORA_COLA), comparar(primera, primera, AHORA_COLA)], [diferencia, -diferencia, 0]));
}
