import { test } from 'node:test';
import assert from 'node:assert/strict';
import { issue } from '../../compartido/pruebas/ayudantes.js';
import { ANA } from '../../compartido/pruebas/constantes.js';
import { mesaDe } from '../ayudantes-suyas.js';

test('mi mesa: responsable en Remedy o cogida en SIA por mí', () => {
  const issues = [issue('INC1', { assignee: 'ANA LOPEZ GARCIA' }), issue('INC2'), issue('INC3')];
  const cogidas = [{ issue_id: 'INC2', user_id: ANA.id }, { issue_id: 'INC3', user_id: 'otra' }];
  assert.deepEqual(mesaDe(issues, ANA, cogidas, []).map((suya) => Object.keys(suya).filter((clave) => ['claimed', 'transferred'].includes(clave)).map((clave) => [clave, suya[clave]])), [[['claimed', false]], [['claimed', true]]]);
  assert.deepEqual(mesaDe(issues, ANA, cogidas, []).map(({ id }) => id), ['INC1', 'INC2']);
});

test('mi mesa: lo que me han traspasado lleva de quién viene, cuándo y por qué', () => {
  const traspasos = [{ issue_id: 'INC2', from_name: 'Luis', happened_at: '2026-10-29T10:00:00+00:00', reason: 'Es de tu centro.' }];
  const mesa = mesaDe([issue('INC1'), issue('INC2')], ANA, [{ issue_id: 'INC1', user_id: ANA.id }, { issue_id: 'INC2', user_id: ANA.id }], traspasos);
  assert.deepEqual(mesa.map(({ transferred }) => transferred), [undefined, { from: 'Luis', at: '2026-10-29T10:00:00+00:00', reason: 'Es de tu centro.' }]);
});
