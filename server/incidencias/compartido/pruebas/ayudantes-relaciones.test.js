import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  candidatasDe, dondeSeBusco, filtrosDeBusqueda, filtrosDelMetodo, grupoDe, hechaTexto, hijasDe, nombresDeCentros, notaDeAntecedentes, notaSinRecurrencia, opcionesDeBusqueda,
  pasosDe, periodoDe, planDelGrupo, recurrenciaDe, tarjetaDe,
} from '../ayudantes-relaciones.js';
import { ABIERTAS, HECHAS } from '../constantes.js';
import { relacionesDe } from './ayudantes.js';
import { DE_RELACIONES, ESTA } from './constantes.js';

const de = (id, cambios = {}) => ({ ...DE_RELACIONES, id, text: id, ...cambios });
const OTRAS = [
  ESTA,
  de('INC1', { reported: '2026-12-01 09:00' }),
  de('INC2', { reported: '2026-12-02 09:00', parent: 'INC1' }),
  de('INC6', { reported: '2026-12-04 09:00' }),
  de('INC3', { status: 'RESOLVED' }),
  de('INC4', { center: '100999' }),
  de('INC7', { sisu: true }),
];
const consulta = (pedido) => new URLSearchParams(pedido);
const ids = (lista) => lista.map((x) => x.id);

test('los filtros del método: en SGA, su centro y cualquier módulo; en SISU, su módulo y cualquier centro', () => {
  assert.deepEqual([filtrosDelMetodo(ESTA), filtrosDelMetodo(de('X', { sisu: true }))], [{ center: '100297', module: '', q: '' }, { center: '', module: 'PACKING', q: '' }]);
  assert.deepEqual(filtrosDelMetodo(de('X', { sisu: true, categorization: undefined, category: 'AYS BR › ECOM › ORDERS' })).module, 'ORDERS', 'de una foto de antes, de su categoría');
  assert.deepEqual(filtrosDelMetodo(de('X', { sisu: true, categorization: undefined, category: 'AYS BR' })).module, '');
});

test('lo pedido: sin centro ni módulo, los del método; con alguno, lo pedido (vacío: todos); las palabras, recortadas', () => {
  assert.deepEqual(filtrosDeBusqueda(ESTA, consulta('')), { center: '100297', module: '', q: '' });
  assert.deepEqual(filtrosDeBusqueda(ESTA, consulta('q= impresora ')), { center: '100297', module: '', q: 'impresora' });
  assert.deepEqual(filtrosDeBusqueda(ESTA, consulta('center= 100999 ')), { center: '100999', module: '', q: '' });
  assert.deepEqual(filtrosDeBusqueda(ESTA, consulta('module= PACKING ')), { center: '', module: 'PACKING', q: '' });
  assert.equal(filtrosDeBusqueda(ESTA, consulta(`q=${'x'.repeat(150)}`)).q.length, 100);
});

test('las candidatas: abiertas, del mismo origen y con los filtros, de la más antigua a la más nueva', () => {
  assert.deepEqual(ids(candidatasDe(ESTA, OTRAS, filtrosDelMetodo(ESTA), ABIERTAS)), ['INC1', 'INC2', 'INC6']);
  const sisu = de('S1', { sisu: true });
  assert.deepEqual(ids(candidatasDe(sisu, [sisu, de('S2', { sisu: true, center: '999999' }), de('S3', { sisu: true, categorization: { product: ['', '', 'ORDERS'] } }), ...OTRAS], filtrosDelMetodo(sisu), ABIERTAS)), ['S2', 'INC7'], 'en SISU da igual el centro');
  assert.deepEqual(ids(candidatasDe(ESTA, OTRAS, { center: '', module: 'PACKING', q: '' }, ABIERTAS)), ['INC1', 'INC2', 'INC4', 'INC6']);
  assert.deepEqual(ids(candidatasDe(ESTA, OTRAS, { center: '100297', module: 'ORDERS', q: '' }, ABIERTAS)), [], 'los dos a la vez');
  assert.deepEqual(ids(candidatasDe(ESTA, OTRAS, { center: '', module: '', q: '' }, HECHAS)), ['INC3'], 'en otros estados');
});

test('las palabras clave: todas, en el número, el resumen o lo que dice el centro, sin mayúsculas ni tildes', () => {
  const x = de('INC000028032463', { summary: '100998 Alta ECOM ZARA - No imprime etiquetas', text: 'No imprime etiquetas', notes: 'La impresora de expedición no responde' });
  const con = (q) => ids(candidatasDe(ESTA, [x, ...OTRAS], { center: '', module: '', q }, ABIERTAS));
  assert.deepEqual([con('IMPRESORA expedicion'), con('impresora picking'), con('28032463'), con('ALTA zara')], [['INC000028032463'], [], ['INC000028032463'], ['INC000028032463']]);
});

test('el nombre de cada centro: su almacén sin «AYS », el que más llevan sus incidencias', () => {
  const nombres = nombresDeCentros([
    de('A', { categorization: { product: ['AYS BR-SAO PAULO ECOM', '', ''] } }),
    de('B', { categorization: { product: ['AYS BR-SAO PAULO ECOM', '', ''] } }),
    de('C', { categorization: { product: ['AYS OTRO NOMBRE', '', ''] } }),
    de('D', { center: '100999', categorization: undefined, category: 'AYS PL-STRYKOW › ECOM' }),
    de('E', { center: '', categorization: { product: ['AYS SIN CODIGO', '', ''] } }),
    de('F', { center: '100888', categorization: { product: ['', '', ''] }, category: '' }),
    de('G', { center: '100555', categorization: { product: ['AYS MENOS', '', ''] } }),
    de('H', { center: '100555', categorization: { product: ['AYS MAS', '', ''] } }),
    de('I', { center: '100555', categorization: { product: ['AYS MAS', '', ''] } }),
  ]);
  assert.deepEqual([...nombres], [['100297', 'BR-SAO PAULO ECOM'], ['100999', 'PL-STRYKOW'], ['100555', 'MAS']]);
});

test('por qué se puede filtrar: los centros, con su nombre y por nombre, y los módulos, de las del mismo origen y de la propia issue', () => {
  const otra = de('INC8', { center: '100100', categorization: { product: ['AYS AA-PRIMERO', '', 'ORDERS'] } });
  const todas = [...OTRAS, otra, de('INC9', { center: '', categorization: { product: ['', '', ''] }, category: '' })];
  assert.deepEqual(opcionesDeBusqueda(ESTA, todas, nombresDeCentros(todas), ABIERTAS), {
    center: [{ code: '100100', name: 'AA-PRIMERO' }, { code: '100297', name: 'BR' }, { code: '100999', name: 'BR' }], module: ['ORDERS', 'PACKING'],
  });
  assert.deepEqual(opcionesDeBusqueda(ESTA, [otra], new Map(), ABIERTAS).center, [{ code: '100100', name: '100100' }, { code: '100297', name: '100297' }], 'sin nombre, su código');
});

test('una tarjeta: en breve, con el nombre de su centro, su módulo y su familia', () => {
  const tarjeta = tarjetaDe(ESTA, new Map([['100297', 'BR']]));
  assert.deepEqual(tarjeta(de('INC2', { parent: 'INC1', notes: 'largo' })), {
    id: 'INC2', center: '100297', text: 'INC2', priority: 'HIGH', status: 'ASSIGNED', reason: undefined, prio: undefined, sisu: false, reported: '2026-12-02 10:00', modified: undefined, resolved: '',
    centerName: 'BR', module: 'PACKING', parent: 'INC1', children: [], root: 'INC1', inFamily: false,
  });
  assert.deepEqual([tarjetaDe({ ...ESTA, parent: 'INC1' }, new Map())(de('INC1', { center: '1', children: ['INC2'] })), hijasDe({})].map((x) => x.centerName ?? x),
    ['', []], 'sin nombre del centro; de una foto de antes, sin hijas');
  assert.deepEqual(['root', 'inFamily', 'parent'].map((k) => tarjetaDe({ ...ESTA, parent: 'INC1' }, new Map())(de('INC1', { children: ['INC5'] }))[k]), ['INC1', true, null]);
});

test('grupo nuevo: ninguna tiene relaciones; la padre, la de mayor prioridad y, de esas, la más antigua', () => {
  const esta = de('INC5', { priority: 'HIGH', reported: '2026-12-03 10:00' });
  const a = de('INC1', { priority: 'MEDIUM', reported: '2026-11-01 09:00' });
  const b = de('INC2', { priority: 'HIGH', reported: '2026-12-01 09:00' });
  const plan = planDelGrupo(esta, [a, b], relacionesDe(), '');
  assert.deepEqual(plan, { kind: 'new', parent: 'INC2', defaultParent: 'INC2', links: [['INC5', 'INC2'], ['INC1', 'INC2']], note: 'Recurrencia: grupo nuevo de 3 incidencias. La padre es INC2; sus hijas, INC5, INC1.' });
  assert.equal(planDelGrupo(esta, [a, de('INC3', { priority: 'CRITICAL', reported: '2026-12-04 09:00' })], relacionesDe(), '').parent, 'INC3', 'la crítica, aunque sea la más nueva');
  assert.equal(planDelGrupo(de('INC9', { priority: 'RARA' }), [de('INC8', { priority: 'LOW' })], relacionesDe(), '').parent, 'INC8', 'una prioridad que no se conoce, la última');
  assert.equal(planDelGrupo(de('INC9', { reported: '2026-12-01 09:00' }), [de('INC8', { reported: '2026-12-01 09:00' })], relacionesDe(), '').parent, 'INC8', 'a igualdad, por número');
});

test('grupo nuevo: el técnico puede elegir otra padre, siempre del grupo', () => {
  const esta = de('INC5', { priority: 'HIGH' });
  const a = de('INC1', { priority: 'LOW' });
  const plan = planDelGrupo(esta, [a], relacionesDe(), 'INC1');
  assert.deepEqual([plan.parent, plan.defaultParent, plan.links, plan.note], ['INC1', 'INC5', [['INC5', 'INC1']], 'Recurrencia: grupo nuevo de 2 incidencias. La padre es INC1; sus hijas, INC5.']);
  assert.deepEqual(planDelGrupo(esta, [a], relacionesDe(), 'INC9'), { problem: 'INC9 no es de este grupo.' });
  assert.match(planDelGrupo(esta, [a], relacionesDe(), 'INC5').note, /La padre es INC5 \(esta\); sus hijas, INC1\./);
});

test('unirse: si una ya es de un grupo en Remedy, las demás se unen a él con su padre', () => {
  const esta = de('INC5', { priority: 'CRITICAL' });
  const plan = planDelGrupo(esta, [de('INC2')], relacionesDe({ INC2: { parent: 'INC1' } }), '');
  assert.deepEqual(plan, { kind: 'join', parent: 'INC1', defaultParent: 'INC1', links: [['INC5', 'INC1']], note: 'Recurrencia: se une al grupo de INC1.' });
  const conLaPadre = planDelGrupo(esta, [de('INC1'), de('INC6')], relacionesDe({ INC1: { children: ['INC2'] } }), 'INC1');
  assert.deepEqual([conLaPadre.links, conLaPadre.note], [[['INC5', 'INC1'], ['INC6', 'INC1']], 'Recurrencia: se une al grupo de INC1 (INC6).']);
  const yaEsDeUno = planDelGrupo(de('INC5'), [de('INC7')], relacionesDe({ INC5: { parent: 'INC1' } }), '');
  assert.deepEqual([yaEsDeUno.links, yaEsDeUno.note], [[['INC7', 'INC1']], 'Recurrencia: se le unen al grupo de INC1 (INC7).']);
  assert.deepEqual(planDelGrupo(esta, [de('INC2')], relacionesDe({ INC2: { parent: 'INC1' } }), 'INC5'), { problem: 'El grupo ya tiene padre: INC1.' });
});

test('no se puede: de dos grupos distintos, o ya todas del mismo grupo', () => {
  assert.deepEqual(planDelGrupo(de('INC5'), [de('INC2'), de('INC3')], relacionesDe({ INC2: { parent: 'INC1' }, INC3: { children: ['INC9'] } }), ''),
    { problem: 'Son de grupos distintos (los de INC1 y INC3): Remedy no deja que una padre sea hija de otra. Relaciona con un solo grupo.' });
  assert.deepEqual(planDelGrupo(de('INC5'), [de('INC2')], relacionesDe({ INC5: { parent: 'INC1' }, INC2: { parent: 'INC1' } }), ''), { problem: 'Ya son todas del grupo de INC1.' });
});

test('dónde se buscó y la nota de sin recurrencia: el centro con su nombre, o el módulo en SISU', () => {
  assert.deepEqual([dondeSeBusco(ESTA, new Map([['100297', 'BR']])), dondeSeBusco(ESTA, new Map()), dondeSeBusco(de('S', { sisu: true }), new Map())],
    ['en el centro BR (100297)', 'en el centro 100297', 'en el módulo PACKING (SISU)']);
  assert.equal(notaSinRecurrencia(ESTA, new Map()), 'Sin recurrencia: no hay otras incidencias abiertas del mismo problema en el centro 100297.');
});

test('su grupo para el grafo, desde la padre o desde una hija; la que no está en la foto, solo su número; sin grupo, null', () => {
  const padre = de('INC1', { children: ['INC2', 'INC8'] });
  const hija = de('INC2', { parent: 'INC1' });
  const hermana = de('INC3', { parent: 'INC1' });
  const todas = [padre, hija, hermana, ESTA];
  const nombres = new Map([['100297', 'BR']]);
  const desdeLaHija = grupoDe(hija, todas, nombres);
  assert.deepEqual([desdeLaHija.parent.id, ids(desdeLaHija.children), desdeLaHija.children[1], desdeLaHija.parent.centerName, desdeLaHija.parent.module, desdeLaHija.parent.notes],
    ['INC1', ['INC2', 'INC8', 'INC3'], { id: 'INC8', missing: true }, 'BR', 'PACKING', undefined]);
  assert.deepEqual(ids(grupoDe(padre, todas, nombres).children), ['INC2', 'INC8', 'INC3']);
  assert.equal(grupoDe(ESTA, todas, nombres), null);
  const huerfana = grupoDe(de('INC7', { parent: 'INC0' }), todas, new Map());
  assert.deepEqual([huerfana.parent, ids(huerfana.children), huerfana.children[0].centerName], [{ id: 'INC0', missing: true }, ['INC7'], '']);
  assert.equal(grupoDe({ ...hija, text: 'con sus notas' }, todas, nombres).children[0].text, 'con sus notas', 'la propia, la que se le da');
});

test('la recurrencia: los filtros, los del método, su centro, su familia, su grupo, las candidatas con la suya y la nota', () => {
  const r = recurrenciaDe(ESTA, OTRAS);
  assert.deepEqual([r.filters, r.method, r.centerName, r.parent, r.children, r.group, r.options.module], [filtrosDelMetodo(ESTA), filtrosDelMetodo(ESTA), 'BR', null, [], null, ['PACKING']]);
  assert.deepEqual(r.candidates.map((c) => [c.id, c.root, c.inFamily]), [['INC1', 'INC1', false], ['INC2', 'INC1', false], ['INC6', 'INC6', false]]);
  assert.equal(r.note, 'Sin recurrencia: no hay otras incidencias abiertas del mismo problema en el centro BR (100297).');
  const hija = recurrenciaDe({ ...ESTA, parent: 'INC1' }, OTRAS, { center: '100999', module: '', q: '' });
  assert.deepEqual([hija.filters.center, ids(hija.candidates), hija.parent, hija.group.parent.id, hija.centerName], ['100999', ['INC4'], 'INC1', 'INC1', 'BR']);
  assert.equal(recurrenciaDe(de('X', { center: '1' }), []).centerName, '');
});

test('los pasos: la recurrencia, relacionada o con su nota; los antecedentes, con la suya y su texto', () => {
  const nota = (text) => ({ at: '2026-12-02 10:00', who: 'Ana', text });
  assert.deepEqual([pasosDe(ESTA), pasosDe({ ...ESTA, parent: 'INC1' }).recurrence, pasosDe({ ...ESTA, children: ['INC2'] }).recurrence, pasosDe({ ...ESTA, children: undefined }).recurrence],
    [{ recurrence: false, background: false, backgroundNote: null }, true, true, false]);
  assert.deepEqual(pasosDe({ ...ESTA, worklog: [nota('[RECURRENCIA] Sin recurrencia'), nota('[ANTECEDENTES] Los del grupo')] }), { recurrence: true, background: true, backgroundNote: 'Los del grupo' });
});

test('el periodo: la última semana, el último mes o los últimos 3 meses; lo demás, el máximo', () => {
  assert.deepEqual([periodoDe('7'), periodoDe(30), periodoDe('90'), periodoDe(365), periodoDe(null), periodoDe('x')], [7, 30, 90, 90, 90, 90]);
});

test('las resueltas en una nota y la nota de los antecedentes relacionados ahora', () => {
  const resuelta = de('INC1', { status: 'RESOLVED', resolved: '2026-11-20 10:00' });
  const cerrada = de('INC2', { status: 'CLOSED', resolved: '2026-12-01 10:00' });
  assert.deepEqual([hechaTexto(resuelta), hechaTexto(cerrada), hechaTexto(de('INC3', { status: 'RESOLVED' }))], ['INC1 (resuelta el 20/11/2026)', 'INC2 (cerrada el 01/12/2026)', 'INC3 (resuelta)']);
  assert.equal(notaDeAntecedentes([resuelta, cerrada], { kind: 'join', parent: 'INC1' }), 'Antecedentes: INC1 (resuelta el 20/11/2026), INC2 (cerrada el 01/12/2026). Relacionados en Remedy con el grupo de INC1.');
  assert.equal(notaDeAntecedentes([resuelta], { kind: 'new', parent: 'INC5' }), 'Antecedentes: INC1 (resuelta el 20/11/2026). Relacionados en Remedy en un grupo nuevo, con INC5 de padre.');
});
