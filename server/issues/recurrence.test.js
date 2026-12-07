import test from 'node:test';
import assert from 'node:assert/strict';
import { moduleOf, recurrenceRule, searchRule, searchOptions, candidatesOf, rootOf, relationPlan, noRecurrenceNote, recurrenceOf } from './recurrence.js';

const issue = (id, o = {}) => ({ id, center: '100297', text: id, priority: 'HIGH', status: 'ASSIGNED', sisu: false, reported: '2026-12-02 10:00',
  categorization: { product: ['AYS BR', 'ECOM', 'PACKING'], productName: '', operational: '' }, parent: '', children: [], ...o });

const ME = issue('INC5', { reported: '2026-12-03 10:00' });
const ISSUES = [
  ME,
  issue('INC1', { reported: '2026-12-01 09:00' }),                                   // la más antigua del centro
  issue('INC2', { reported: '2026-12-02 09:00', parent: 'INC1' }),                   // hija de INC1
  issue('INC6', { reported: '2026-12-04 09:00' }),                                   // más nueva, sin padre
  issue('INC3', { status: 'RESOLVED' }),                                             // resuelta: no cuenta
  issue('INC4', { center: '100999' }),                                               // otro centro
  issue('INC7', { sisu: true }),                                                     // SISU: otro origen
];

test('la regla: en SGA, el mismo centro; en SISU, el mismo módulo (el nivel 3 de producto)', () => {
  assert.deepEqual(recurrenceRule(ME), { by: 'center', value: '100297' });
  assert.deepEqual(recurrenceRule(issue('X', { sisu: true })), { by: 'module', value: 'PACKING' });
  assert.equal(moduleOf({ category: 'AYS BR › ECOM › ORDERS' }), 'ORDERS', 'sin categorization, de category');
  assert.equal(moduleOf({}), '');
});

test('candidatas: abiertas, del mismo origen y del mismo centro o módulo, de la más antigua a la más nueva', () => {
  assert.deepEqual(candidatesOf(ME, ISSUES).map((c) => c.id), ['INC1', 'INC2', 'INC6']);
  const sisu = issue('S1', { sisu: true, reported: '2026-12-05 10:00' });
  const sisuMates = [issue('S2', { sisu: true, center: '999999' }), issue('S3', { sisu: true, categorization: { product: ['', '', 'ORDERS'] } })];
  assert.deepEqual(candidatesOf(sisu, [sisu, ...sisuMates, ...ISSUES]).map((c) => c.id), ['S2', 'INC7'], 'en SISU da igual el centro');
  assert.deepEqual(candidatesOf(issue('X', { center: '' }), ISSUES), [], 'sin centro no se busca');
});

test('relationPlan: una familia con la que nació primero de padre; las demás, sus hijas', () => {
  const [inc1, inc2, inc6] = candidatesOf(ME, ISSUES);
  assert.equal(rootOf(inc2), 'INC1');
  assert.deepEqual(relationPlan(ME, [inc1], ISSUES), { parent: 'INC1', links: [['INC5', 'INC1']], note: 'Relacionada en Remedy con INC1. La padre es INC1.' });
  assert.deepEqual(relationPlan(ME, [inc2], ISSUES).links, [['INC5', 'INC1']], 'con una hija, se va a su padre');
  assert.deepEqual(relationPlan(ME, [inc6], ISSUES), { parent: 'INC5', links: [['INC6', 'INC5']], note: 'Relacionada en Remedy con INC6. La padre es esta, la primera que nació.' }, 'una más nueva pasa a ser hija de esta');
  assert.deepEqual(relationPlan(ME, [inc1, inc6], ISSUES).links, [['INC5', 'INC1'], ['INC6', 'INC1']], 'varias de una vez');
  assert.deepEqual(relationPlan(ME, [inc1, inc2], ISSUES).links, [['INC5', 'INC1']], 'la misma familia, una sola vez');
});

test('relationPlan: ya de la misma familia, o una padre con hijas que tendría que ser hija, no se relaciona nada', () => {
  const [inc1] = candidatesOf(ME, ISSUES);
  assert.match(relationPlan({ ...ME, parent: 'INC1' }, [inc1], ISSUES).problem, /Ya están relacionadas: son todas de la familia de INC1/);
  // INC6, más nueva que esta y con hijas: tendría que pasar a hija de esta
  const inc6 = issue('INC6', { reported: '2026-12-04 09:00', children: ['INC9'] });
  const withInc6 = [...ISSUES.filter((i) => i.id !== 'INC6'), inc6];
  assert.deepEqual(relationPlan(ME, [inc6], withInc6), { problem: 'INC6 es la padre de INC9 y INC5 nació antes: Remedy no deja que una padre sea hija de otra.' });
  // esta, con hijas, e INC1, más antigua: esta tendría que pasar a hija de INC1
  const me = { ...ME, children: ['INC8'] };
  assert.match(relationPlan(me, [inc1], [me, ...ISSUES.slice(1)]).problem, /^INC5 es la padre de INC8 y INC1 nació antes/);
});

test('relationPlan: una padre que no está en la foto cuenta como la más antigua', () => {
  const orphanChild = issue('INC10', { reported: '2026-11-01 09:00', parent: 'INC0' });
  assert.deepEqual(relationPlan(ME, [orphanChild], [...ISSUES, orphanChild]), { parent: 'INC0', links: [['INC5', 'INC0']], note: 'Relacionada en Remedy con INC10. La padre es INC0.' });
});

test('la pestaña: la regla, la familia en Remedy, las candidatas con la suya y la nota de sin recurrencia', () => {
  const r = recurrenceOf({ ...ME, children: [] }, ISSUES);
  assert.deepEqual([r.by, r.value, r.parent, r.children], ['center', '100297', null, []]);
  assert.deepEqual(r.candidates.map((c) => [c.id, c.root, c.inFamily]), [['INC1', 'INC1', false], ['INC2', 'INC1', false], ['INC6', 'INC6', false]]);
  assert.deepEqual(recurrenceOf({ ...ME, parent: 'INC1' }, ISSUES).candidates.map((c) => c.inFamily), [true, true, false], 'de su misma familia');
  assert.equal(r.candidates[0].text, 'INC1');
  assert.equal(r.candidates[0].notes, undefined, 'en breve');
  assert.equal(r.note, 'Sin recurrencia: no hay otras incidencias abiertas del mismo problema en el centro 100297.');
  assert.equal(noRecurrenceNote(issue('S', { sisu: true })), 'Sin recurrencia: no hay otras incidencias abiertas del mismo problema en el módulo PACKING (SISU).');
});

test('buscar por el otro criterio o por otro valor; sin valor, el de la propia issue; un criterio que no vale, el del método', () => {
  assert.deepEqual(searchRule(ME, { by: 'module' }), { by: 'module', value: 'PACKING' });
  assert.deepEqual(searchRule(ME, { by: 'center', value: ' 100999 ' }), { by: 'center', value: '100999' });
  assert.deepEqual(searchRule(ME, { by: 'otro', value: 'x' }), { by: 'center', value: '100297' });
  assert.deepEqual(searchRule(ME), recurrenceRule(ME));
  assert.deepEqual(candidatesOf(ME, ISSUES, { by: 'center', value: '100999' }).map((c) => c.id), ['INC4']);
  assert.deepEqual(candidatesOf(ME, ISSUES, { by: 'module', value: 'PACKING' }).map((c) => c.id), ['INC1', 'INC2', 'INC4', 'INC6'], 'del mismo módulo, de cualquier centro del mismo origen');
});

test('searchOptions: los centros y los módulos de las abiertas del mismo origen y los de la propia issue', () => {
  const opts = searchOptions(ME, [...ISSUES, issue('INC8', { categorization: { product: ['', '', 'ORDERS'] } })]);
  assert.deepEqual(opts, { center: ['100297', '100999'], module: ['ORDERS', 'PACKING'] });
});

test('recurrenceOf con otro criterio: lo buscado, el del método aparte y la nota de sin recurrencia, la del método', () => {
  const r = recurrenceOf(ME, ISSUES, { by: 'center', value: '100999' });
  assert.deepEqual([r.by, r.value, r.method], ['center', '100999', { by: 'center', value: '100297' }]);
  assert.deepEqual(r.candidates.map((c) => c.id), ['INC4']);
  assert.match(r.note, /en el centro 100297/);
  assert.deepEqual(r.options.center, ['100297', '100999']);
});
