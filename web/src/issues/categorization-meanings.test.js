import test from 'node:test';
import assert from 'node:assert/strict';
import { operationalMeaning, operationalGroups, OPERATIONAL_KINDS, LEVEL_HINTS } from './categorization-meanings.js';

test('las categorías del conocimiento: 22 de incidencia y 7 de petición, cada una con su criterio', () => {
  assert.deepEqual(OPERATIONAL_KINDS.map((k) => [k.label, Object.keys(k.items).length]), [['Incidencia', 22], ['Petición', 7]]);
  assert.ok(OPERATIONAL_KINDS.every((k) => Object.values(k.items).every((hint) => hint.length > 10)));
  assert.deepEqual([LEVEL_HINTS.product.length, LEVEL_HINTS.operational.length], [4, 3]);
});

test('operationalMeaning: sin distinguir mayúsculas, tildes ni el «de»; TECAD, retirada; una desconocida, null', () => {
  assert.equal(operationalMeaning('BUG DEL SISTEMA').kind, 'Incidencia');
  assert.equal(operationalMeaning('Integración sistemas').hint, operationalMeaning('INTEGRACION DE SISTEMAS').hint);
  assert.equal(operationalMeaning('usuarios').kind, 'Petición');
  assert.equal(operationalMeaning('TECAD').retired, true);
  assert.equal(operationalMeaning('BBDD').retired, false);
  assert.equal(operationalMeaning('INVENTADA'), null);
});

test('operationalGroups: por tipo y en el orden en que llegan, sin grupos vacíos; las desconocidas, en Otras', () => {
  const groups = operationalGroups(['USUARIOS', 'BBDD', 'RARA', 'TECAD']);
  assert.deepEqual(groups.map((g) => [g.label, g.options.map((o) => o.value)]), [['Incidencia', ['BBDD', 'TECAD']], ['Petición', ['USUARIOS']], ['Otras', ['RARA']]]);
  assert.equal(groups[0].options[1].disabled, true);
  assert.deepEqual(groups[2].options[0], { value: 'RARA', label: 'RARA', hint: undefined, disabled: false });
  assert.deepEqual(operationalGroups([]), []);
});
