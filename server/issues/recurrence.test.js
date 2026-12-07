import test from 'node:test';
import assert from 'node:assert/strict';
import { moduleOf, methodFilters, searchFilters, matchesWords, centerNames, searchOptions, candidatesOf, rootOf, groupOf, groupPlan, defaultParent, noRecurrenceNote, recurrenceOf } from './recurrence.js';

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

test('los filtros del método: en SGA, su centro y cualquier módulo; en SISU, su módulo y cualquier centro', () => {
  assert.deepEqual(methodFilters(ME), { center: '100297', module: '', q: '' });
  assert.deepEqual(methodFilters(issue('X', { sisu: true })), { center: '', module: 'PACKING', q: '' });
  assert.equal(moduleOf({ category: 'AYS BR › ECOM › ORDERS' }), 'ORDERS', 'sin categorization, de category');
  assert.equal(moduleOf({}), '');
});

test('candidatas: abiertas, del mismo origen y del mismo centro o módulo, de la más antigua a la más nueva', () => {
  assert.deepEqual(candidatesOf(ME, ISSUES).map((c) => c.id), ['INC1', 'INC2', 'INC6']);
  const sisu = issue('S1', { sisu: true, reported: '2026-12-05 10:00' });
  const sisuMates = [issue('S2', { sisu: true, center: '999999' }), issue('S3', { sisu: true, categorization: { product: ['', '', 'ORDERS'] } })];
  assert.deepEqual(candidatesOf(sisu, [sisu, ...sisuMates, ...ISSUES]).map((c) => c.id), ['S2', 'INC7'], 'en SISU da igual el centro');
  assert.equal(candidatesOf(issue('X', { center: '' }), ISSUES).length, 5, 'sin centro, el filtro va vacío: todas las abiertas del mismo origen');
});

// Las relaciones que da Remedy: id → { parent, children }
const rels = (entries = {}) => new Map(Object.entries(entries).map(([id, r]) => [id, { parent: '', children: [], ...r }]));
const one = (id, o = {}) => issue(id, o);

test('grupo nuevo: ninguna tiene relaciones; la padre, la de mayor prioridad y, de esas, la más antigua; las demás, sus hijas', () => {
  const me = one('INC5', { priority: 'HIGH', reported: '2026-12-03 10:00' });
  const a = one('INC1', { priority: 'MEDIUM', reported: '2026-11-01 09:00' });   // la más antigua, pero de menos prioridad
  const b = one('INC2', { priority: 'HIGH', reported: '2026-12-01 09:00' });     // alta y más antigua que esta
  const plan = groupPlan(me, [a, b], rels());
  assert.deepEqual([plan.kind, plan.parent, plan.defaultParent, plan.links], ['new', 'INC2', 'INC2', [['INC5', 'INC2'], ['INC1', 'INC2']]]);
  assert.equal(plan.note, 'Recurrencia: grupo nuevo de 3 incidencias. La padre es INC2; sus hijas, INC5, INC1.');
  const crit = groupPlan(me, [a, one('INC3', { priority: 'CRITICAL', reported: '2026-12-04 09:00' })], rels());
  assert.equal(crit.parent, 'INC3', 'la crítica, aunque sea la más nueva');
  assert.equal(defaultParent([me, a]).id, 'INC5');
});

test('grupo nuevo: el técnico puede elegir otra padre, siempre del grupo', () => {
  const me = one('INC5', { priority: 'HIGH' });
  const a = one('INC1', { priority: 'LOW' });
  const plan = groupPlan(me, [a], rels(), { chosen: 'INC1' });
  assert.deepEqual([plan.parent, plan.defaultParent, plan.links], ['INC1', 'INC5', [['INC5', 'INC1']]]);
  assert.match(plan.note, /La padre es INC1; sus hijas, INC5\./);
  assert.match(groupPlan(me, [a], rels(), { chosen: 'INC9' }).problem, /INC9 no es de este grupo/);
  assert.match(groupPlan(me, [a], rels(), { chosen: 'INC5' }).note, /La padre es INC5 \(esta\)/);
});

test('unirse: si una ya es de un grupo en Remedy, las demás se unen a él con su padre', () => {
  const me = one('INC5', { priority: 'CRITICAL' });
  const child = one('INC2');
  const plan = groupPlan(me, [child], rels({ INC2: { parent: 'INC1' }, INC1: { children: ['INC2'] } }));
  assert.deepEqual([plan.kind, plan.parent, plan.links], ['join', 'INC1', [['INC5', 'INC1']]], 'aunque esta sea crítica: el grupo ya tiene padre');
  assert.equal(plan.note, 'Recurrencia: se une al grupo de INC1.');
  const parentPicked = groupPlan(me, [one('INC1'), one('INC6')], rels({ INC1: { children: ['INC2'] } }));
  assert.deepEqual(parentPicked.links, [['INC5', 'INC1'], ['INC6', 'INC1']], 'elegir la padre de un grupo');
  assert.equal(parentPicked.note, 'Recurrencia: se une al grupo de INC1 (INC6).');
  const mineIsGroup = groupPlan(one('INC5'), [one('INC7')], rels({ INC5: { parent: 'INC1' } }));
  assert.deepEqual([mineIsGroup.parent, mineIsGroup.links, mineIsGroup.note], ['INC1', [['INC7', 'INC1']], 'Recurrencia: se le unen al grupo de INC1 (INC7).'], 'esta ya es de un grupo: la elegida se une');
  assert.match(groupPlan(me, [child], rels({ INC2: { parent: 'INC1' } }), { chosen: 'INC5' }).problem, /El grupo ya tiene padre: INC1/);
});

test('no se puede: de dos grupos distintos, o ya todas del mismo grupo', () => {
  const me = one('INC5');
  assert.match(groupPlan(me, [one('INC2'), one('INC3')], rels({ INC2: { parent: 'INC1' }, INC3: { children: ['INC9'] } })).problem,
    /Son de grupos distintos \(los de INC1 y INC3\)/);
  assert.match(groupPlan(me, [one('INC2')], rels({ INC5: { parent: 'INC1' }, INC2: { parent: 'INC1' } })).problem, /Ya son todas del grupo de INC1/);
});

test('la pestaña: los filtros del método, la familia en Remedy, las candidatas con la suya y la nota de sin recurrencia', () => {
  const r = recurrenceOf({ ...ME, children: [] }, ISSUES);
  assert.deepEqual([r.filters, r.method, r.centerName, r.parent, r.children], [{ center: '100297', module: '', q: '' }, { center: '100297', module: '', q: '' }, 'BR', null, []]);
  assert.deepEqual(r.candidates.map((c) => [c.id, c.root, c.inFamily]), [['INC1', 'INC1', false], ['INC2', 'INC1', false], ['INC6', 'INC6', false]]);
  assert.deepEqual(recurrenceOf({ ...ME, parent: 'INC1' }, ISSUES).candidates.map((c) => c.inFamily), [true, true, false], 'de su misma familia');
  assert.deepEqual([r.candidates[0].text, r.candidates[0].centerName, r.candidates[0].module], ['INC1', 'BR', 'PACKING']);
  assert.equal(r.candidates[0].notes, undefined, 'en breve');
  assert.equal(r.note, 'Sin recurrencia: no hay otras incidencias abiertas del mismo problema en el centro BR (100297).');
  assert.equal(noRecurrenceNote(issue('S', { sisu: true })), 'Sin recurrencia: no hay otras incidencias abiertas del mismo problema en el módulo PACKING (SISU).');
  assert.equal(noRecurrenceNote(ME), 'Sin recurrencia: no hay otras incidencias abiertas del mismo problema en el centro 100297.', 'sin nombres, el código');
});

test('los filtros: sin ninguno, los del método; con alguno, los pedidos (vacío: todos)', () => {
  assert.deepEqual(searchFilters(ME), { center: '100297', module: '', q: '' });
  assert.deepEqual(searchFilters(ME, { center: null, module: null, q: ' impresora ' }), { center: '100297', module: '', q: 'impresora' });
  assert.deepEqual(searchFilters(ME, { center: ' 100999 ', module: null }), { center: '100999', module: '', q: '' });
  assert.deepEqual(searchFilters(ME, { center: '', module: 'PACKING' }), { center: '', module: 'PACKING', q: '' });
  assert.deepEqual(candidatesOf(ME, ISSUES, { center: '100999', module: '' }).map((c) => c.id), ['INC4']);
  assert.deepEqual(candidatesOf(ME, ISSUES, { center: '', module: 'PACKING' }).map((c) => c.id), ['INC1', 'INC2', 'INC4', 'INC6'], 'del mismo módulo, de cualquier centro del mismo origen');
  assert.deepEqual(candidatesOf(ME, ISSUES, { center: '100297', module: 'ORDERS' }).map((c) => c.id), [], 'los dos a la vez');
  assert.deepEqual(candidatesOf(ME, ISSUES, { center: '', module: '' }).map((c) => c.id), ['INC1', 'INC2', 'INC4', 'INC6'], 'sin filtros, todas las del mismo origen');
});

test('el nombre de cada centro: su almacén sin «AYS », el que más llevan sus incidencias', () => {
  const names = centerNames([
    issue('A', { categorization: { product: ['AYS BR-SAO PAULO ECOM', '', ''] } }),
    issue('B', { categorization: { product: ['AYS BR-SAO PAULO ECOM', '', ''] } }),
    issue('C', { categorization: { product: ['AYS OTRO NOMBRE', '', ''] } }),
    issue('D', { center: '100999', categorization: undefined, category: 'AYS PL-STRYKOW › ECOM' }),
    issue('E', { center: '', categorization: { product: ['AYS SIN CODIGO', '', ''] } }),
  ]);
  assert.deepEqual([...names], [['100297', 'BR-SAO PAULO ECOM'], ['100999', 'PL-STRYKOW']]);
});

test('searchOptions: los centros, con su nombre y por nombre, y los módulos de las abiertas del mismo origen y de la propia issue', () => {
  const pl = issue('INC8', { center: '100100', categorization: { product: ['AYS AA-PRIMERO', '', 'ORDERS'] } });
  const opts = searchOptions(ME, [...ISSUES, pl]);
  assert.deepEqual(opts, { center: [{ code: '100100', name: 'AA-PRIMERO' }, { code: '100297', name: 'BR' }, { code: '100999', name: 'BR' }], module: ['ORDERS', 'PACKING'] });
});

test('recurrenceOf con otros filtros: lo buscado, los del método aparte y la nota de sin recurrencia, la del método', () => {
  const r = recurrenceOf(ME, ISSUES, { center: '100999', module: '' });
  assert.deepEqual([r.filters, r.method], [{ center: '100999', module: '' }, { center: '100297', module: '', q: '' }]);
  assert.deepEqual(r.candidates.map((c) => c.id), ['INC4']);
  assert.match(r.note, /en el centro BR \(100297\)/);
});

test('palabras clave: todas, en el número, el resumen o lo que dice el centro, sin mayúsculas ni tildes', () => {
  const x = { id: 'INC000028032463', summary: '100998 Alta ECOM ZARA - No imprime etiquetas', text: 'ECOM ZARA - No imprime etiquetas', notes: 'La impresora de expedición no responde' };
  assert.equal(matchesWords(x, 'imprime'), true);
  assert.equal(matchesWords(x, 'IMPRESORA expedicion'), true, 'sin tildes ni mayúsculas, y las dos');
  assert.equal(matchesWords(x, 'impresora picking'), false, 'tienen que estar todas');
  assert.equal(matchesWords(x, '28032463'), true, 'el número');
  assert.equal(matchesWords(x, ''), true);
  const withWords = (q) => candidatesOf(ME, [...ISSUES, issue('INC9', { reported: '2026-12-01 08:00', notes: 'La impresora no responde' })], { center: '100297', module: '', q }).map((c) => c.id);
  assert.deepEqual(withWords('impresora'), ['INC9']);
  assert.deepEqual(withWords(''), ['INC9', 'INC1', 'INC2', 'INC6']);
});

test('groupOf: el grupo para el grafo, desde la padre o desde una hija; sin grupo, null', () => {
  const parent = issue('INC1', { children: ['INC2', 'INC8'] });
  const child = issue('INC2', { parent: 'INC1' });
  const sibling = issue('INC3', { parent: 'INC1' });   // la foto la sabe hija, aunque la padre no la diga
  const all = [parent, child, sibling, ME];
  const fromChild = groupOf(child, all);
  assert.deepEqual([fromChild.parent.id, fromChild.children.map((c) => c.id)], ['INC1', ['INC2', 'INC8', 'INC3']]);
  assert.deepEqual(fromChild.children[1], { id: 'INC8', missing: true }, 'una que no está en la foto, solo su número');
  assert.deepEqual([fromChild.parent.centerName, fromChild.parent.module], ['BR', 'PACKING']);
  assert.deepEqual(groupOf(parent, all).children.map((c) => c.id), ['INC2', 'INC8', 'INC3']);
  assert.equal(groupOf(ME, all), null);
  const orphan = groupOf(issue('INC7', { parent: 'INC0' }), all);
  assert.deepEqual([orphan.parent, orphan.children.map((c) => c.id)], [{ id: 'INC0', missing: true }, ['INC7']], 'la padre fuera de la foto');
});
