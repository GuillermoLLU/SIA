import { test } from 'node:test';
import assert from 'node:assert/strict';
import { issue } from '../../compartido/pruebas/ayudantes.js';
import { buscarIssues, rango, sinCeros } from '../ayudantes.js';
import { ISSUES_DE_BUSCAR } from './constantes.js';

test('sin ceros delante', () => assert.deepEqual([sinCeros('000270'), sinCeros('270'), sinCeros('000'), sinCeros('')], ['270', '270', '', '']));

for (const [id, cifras, puesto] of [['INC000027680016', '27680016', 0], ['INC000027680016', '000027680016', 0], ['INC000027680016', '0016', 1], ['INC000027680016', '2768', 2], ['INC000027680016', '9999', -1], ['INC0016', '16', 0]]) {
  test(`${cifras} en ${id}: puesto ${puesto}`, () => assert.equal(rango(id, cifras), puesto));
}

for (const [texto, ids] of [
  ['INC000027680016', ['INC000027680016']],
  ['27680016', ['INC000027680016']],
  ['0016', ['INC000027680016']],
  ['2768', ['INC000027680016', 'INC000012768000', 'INC000027680871']],
  ['inc 2768-0871', ['INC000027680871']],
  ['276', []],
  ['', []],
  ['abcd', []],
]) {
  test(`buscar «${texto}» da ${JSON.stringify(ids)}`, () => assert.deepEqual(buscarIssues(ISSUES_DE_BUSCAR, [], texto).map(({ id }) => id), ids));
}

test('en breve, con quién la tiene en SIA, o nadie', () => {
  const [cogida, libre] = [buscarIssues(ISSUES_DE_BUSCAR, [{ issue_id: 'INC000027680016', user_name: 'Luis' }], '27680016')[0], buscarIssues(ISSUES_DE_BUSCAR, [{ issue_id: 'INC000027680871', user_name: '' }], '27680871')[0]];
  assert.deepEqual([cogida.holder, cogida.notes, libre.holder], ['Luis', undefined, null]);
});

test('como mucho ocho, y con cuatro cifras ya busca', () => {
  const muchas = Array.from({ length: 9 }, (_, k) => issue(`INC00009999${k}`, { modified: `2026-11-0${k + 1} 10:00` }));
  assert.deepEqual(buscarIssues(muchas, [], '9999').map(({ id }) => id), muchas.slice(1).reverse().map(({ id }) => id));
});
