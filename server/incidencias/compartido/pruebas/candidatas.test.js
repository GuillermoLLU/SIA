import { test } from 'node:test';
import assert from 'node:assert/strict';
import { candidatasDe } from '../candidatas.js';
import { delMismoModulo, ficha } from '../ayudantes-candidatas.js';
import { issue } from './ayudantes.js';

const NUEVA = issue('INC1', { module: 'EWMS', center: '100' });
const FOTO = [
  NUEVA,
  issue('INC2', { module: 'EWMS', related: 'INC3', vendorTicket: 'TEC: SGAEWMSAP-4410', status: 'PENDING' }),
  issue('INC3', { module: 'EWMS' }),
  issue('INC4', { module: 'EWMS', status: 'IN_PROGRESS' }),
  issue('INC5', { module: 'EWMS', status: 'RESOLVED' }),
  issue('INC6', { module: 'EWMS', status: 'CLOSED', center: '100', related: 'INC7' }),
  issue('INC7', { module: 'EWMS', status: 'CLOSED', center: '100' }),
  issue('INC8', { module: 'EWMS', status: 'CLOSED', center: '200', related: 'INC9' }),
  issue('INC10', { module: 'OTRO', related: 'INC11' }),
  issue('INC11', { module: 'OTRO' }),
  issue('INC12', { module: 'EWMS', status: 'CLOSED' }),
];

test('del mismo módulo: otra con el mismo nivel 3; sin módulo, ninguna', () => {
  assert.deepEqual([delMismoModulo(NUEVA)(issue('INC2', { module: 'EWMS' })), delMismoModulo(NUEVA)(issue('INC2', { module: 'OTRO' })), delMismoModulo(NUEVA)(NUEVA), delMismoModulo(issue('INC1', { module: '' }))(issue('INC2', { module: '' })), delMismoModulo(issue('INC1', {}))(issue('INC2', {}))], [true, false, false, false, false]);
});

test('la ficha de una candidata: lo suyo con sus notas, cuántas hijas tiene, su Jira y quién la tiene', () => {
  const enlaces = [{ padre: 'INC2', hija: 'INC3' }, { padre: 'INC2', hija: 'INC4' }];
  assert.deepEqual(ficha(FOTO[1], enlaces, [{ issue_id: 'INC2', user_name: 'Luis' }]), { id: 'INC2', status: 'PENDING', center: '100537', text: 'PDA sin red', notes: 'No va', priority: 'MEDIUM', reported: '2026-10-02 10:00', children: 2, jira: 'SGAEWMSAP-4410', holder: 'Luis' });
  assert.deepEqual([ficha(NUEVA, [], []).children, ficha(NUEVA, [], []).jira, ficha(NUEVA, [], [{ issue_id: 'INC9', user_name: 'Luis' }]).holder], [0, null, null]);
});

test('las candidatas: padres abiertas de cualquier módulo y centro, y del mismo módulo, sueltas abiertas y todas las cerradas, de cualquier centro y estén o no en un grupo', () => {
  const { parents, loose, history } = candidatasDe(NUEVA, FOTO, [{ parent_id: 'INC4', child_id: 'INC13' }], []);
  assert.deepEqual([parents.map(({ id, children }) => [id, children]), loose.map(({ id }) => id), history.map(({ id }) => id)], [[['INC2', 1], ['INC4', 1], ['INC10', 1]], [], ['INC6', 'INC7', 'INC8', 'INC12']]);
});

test('una suelta abierta del mismo módulo es candidata a grupo; resuelta o en familia, no', () => {
  assert.deepEqual(candidatasDe(NUEVA, FOTO, [], []).loose.map(({ id }) => id), ['INC4']);
});

test('sin foto ni relaciones, ninguna candidata', () => {
  assert.deepEqual(candidatasDe(NUEVA, [], [], []), { parents: [], loose: [], history: [], group: null });
});

test('sin módulo, solo las padres abiertas; y nunca ella misma', () => {
  const sinModulo = candidatasDe(issue('INC1', { module: '' }), FOTO, [], []);
  assert.deepEqual([sinModulo.parents.map(({ id }) => id), sinModulo.loose, sinModulo.history, candidatasDe(FOTO[1], FOTO, [], []).parents.map(({ id }) => id)], [['INC2', 'INC10'], [], [], ['INC10']]);
});

test('el grupo de la issue: la ficha de su padre, sea ella la padre o una hija; sin familia o con la padre fuera de la foto, ninguno', () => {
  const delSia = [{ parent_id: 'INC1', child_id: 'INC4' }];
  assert.deepEqual([
    candidatasDe(FOTO[2], FOTO, [], []).group?.id,
    candidatasDe(NUEVA, FOTO, delSia, []).group?.children,
    candidatasDe(FOTO[3], FOTO, delSia, []).group?.id,
    candidatasDe(NUEVA, FOTO, [], []).group,
    candidatasDe(FOTO[2], FOTO.slice(2), [], []).group,
    candidatasDe(issue('INC13'), FOTO, [{ parent_id: 'INC4', child_id: 'INC13' }], [{ issue_id: 'INC4', user_name: 'Luis' }]).group?.holder,
  ], ['INC2', 1, 'INC1', null, null, 'Luis']);
});
