import test from 'node:test';
import assert from 'node:assert/strict';
import { DONE, PERIODS, periodOf, backgroundOf, groupBackground, groupBackgroundNote, relatedBackgroundNote, noBackgroundNote } from './background.js';

const issue = (id, o = {}) => ({ id, center: '100297', text: id, priority: 'HIGH', status: 'ASSIGNED', sisu: false, reported: '2026-12-02 10:00', resolved: '',
  categorization: { product: ['AYS BR', 'ECOM', 'PACKING'], productName: '', operational: '' }, parent: '', children: [], ...o });
const ME = issue('INC5');
const POOL = [
  issue('INC1', { status: 'RESOLVED', resolved: '2026-11-20 10:00' }),
  issue('INC2', { status: 'CLOSED', resolved: '2026-12-01 10:00', parent: 'INC1' }),
  issue('INC3', { status: 'RESOLVED', resolved: '2026-11-25 10:00', center: '100999' }),
  issue('INC4', { status: 'CANCELLED', resolved: '2026-11-25 10:00' }),
  issue('INC6', { status: 'RESOLVED', resolved: '2026-11-28 10:00', sisu: true }),
];

test('los periodos: la última semana, el último mes o los últimos 3 meses; lo demás, el máximo', () => {
  assert.deepEqual(PERIODS, [7, 30, 90]);
  assert.deepEqual([periodOf('7'), periodOf(30), periodOf(365), periodOf(undefined)], [7, 30, 90, 90]);
  assert.deepEqual([...DONE], ['RESOLVED', 'CLOSED']);
});

test('buscar antecedentes: resueltas y cerradas del mismo origen con los filtros, de la que se resolvió más tarde a la primera', () => {
  const names = new Map([['100297', 'BR']]);
  const r = backgroundOf(ME, POOL, { center: '100297', module: '', q: '' }, 30, names);
  assert.deepEqual(r.candidates.map((c) => c.id), ['INC2', 'INC1'], 'sin la cancelada, la de otro centro ni la de SISU');
  assert.deepEqual([r.days, r.periods, r.method], [30, PERIODS, { center: '100297', module: '', q: '' }]);
  assert.deepEqual([r.candidates[0].status, r.candidates[0].resolved, r.candidates[0].centerName, r.candidates[0].parent], ['CLOSED', '2026-12-01 10:00', 'BR', 'INC1']);
  assert.deepEqual(r.options.center.map((c) => c.code), ['100999', '100297'], 'los centros de las resueltas y el suyo, por nombre (sin nombre, su código)');
  assert.deepEqual(backgroundOf(ME, POOL, { center: '', module: '', q: 'inc3' }, 90, names).candidates.map((c) => c.id), ['INC3']);
});

test('los antecedentes de su grupo: las del grupo resueltas o cerradas, sin ella ni las que no se saben', () => {
  const group = { parent: { id: 'INC1', status: 'RESOLVED' }, children: [{ id: 'INC5', status: 'RESOLVED' }, { id: 'INC2', status: 'IN_PROGRESS' }, { id: 'INC9', missing: true }, { id: 'INC7', status: 'CLOSED' }] };
  assert.deepEqual(groupBackground(group, 'INC5').map((n) => n.id), ['INC1', 'INC7']);
  assert.deepEqual(groupBackground(null, 'INC5'), []);
});

test('las notas [ANTECEDENTES]: los del grupo, los relacionados ahora y sin antecedentes con el periodo', () => {
  const found = [POOL[0], POOL[1]];
  assert.equal(groupBackgroundNote('INC1', found), 'Antecedentes del grupo de INC1: INC1 (resuelta el 20/11/2026), INC2 (cerrada el 01/12/2026).');
  assert.equal(relatedBackgroundNote(found, { kind: 'join', parent: 'INC1' }), 'Antecedentes: INC1 (resuelta el 20/11/2026), INC2 (cerrada el 01/12/2026). Relacionados en Remedy con el grupo de INC1.');
  assert.equal(relatedBackgroundNote([POOL[0]], { kind: 'new', parent: 'INC5' }), 'Antecedentes: INC1 (resuelta el 20/11/2026). Relacionados en Remedy en un grupo nuevo, con INC5 de padre.');
  assert.equal(noBackgroundNote(ME, 30, new Map([['100297', 'BR']])), 'Sin antecedentes: no hay incidencias resueltas o cerradas del mismo problema en el centro BR (100297) en el último mes.');
  assert.equal(noBackgroundNote(issue('S', { sisu: true }), 7), 'Sin antecedentes: no hay incidencias resueltas o cerradas del mismo problema en el módulo PACKING (SISU) en la última semana.');
  assert.match(noBackgroundNote(ME, 999), /en los últimos 3 meses\.$/);
});
