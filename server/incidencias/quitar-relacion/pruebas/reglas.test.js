import { test } from 'node:test';
import assert from 'node:assert/strict';
import { enlaceAQuitar, quitarEnLaBase } from '../reglas.js';

const ENLACES = [{ padre: 'INC1', hija: 'INC2', origen: 'remedy' }, { padre: 'INC1', hija: 'INC3', origen: 'sia' }];

test('la relación que se quita: la de esa hija, si la issue es su padre o ella misma; si no, ninguna', () => {
  assert.deepEqual([enlaceAQuitar('INC1', 'INC2', ENLACES), enlaceAQuitar('INC3', 'INC3', ENLACES), enlaceAQuitar('INC3', 'INC2', ENLACES), enlaceAQuitar('INC1', 'INC9', ENLACES), enlaceAQuitar('INC1', 'INC2', [])], [ENLACES[0], ENLACES[1], null, null, null]);
});

test('en la base: la de Remedy se anula, con la issue que se trata, su padre y su hija; la de SIA se borra', () => {
  assert.deepEqual([quitarEnLaBase('INC1', ENLACES[0]), quitarEnLaBase('INC2', ENLACES[0]), quitarEnLaBase('INC1', ENLACES[1])], [['platform_cut_remedy_link', { p_issue: 'INC1', p_parent: 'INC1', p_child: 'INC2' }], ['platform_cut_remedy_link', { p_issue: 'INC2', p_parent: 'INC1', p_child: 'INC2' }], ['platform_unlink_issues', { p_issue: 'INC1', p_child: 'INC3' }]]);
});
