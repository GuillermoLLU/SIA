import { test } from 'node:test';
import assert from 'node:assert/strict';
import { elegidas } from '../elegidas.js';
import { SKILLS } from './constantes.js';

for (const [pedidas, quedan] of [[[], ['a', 'b', 'c']], [['b'], ['b']], [['c', 'a'], ['a', 'c']], [['b', 'b'], ['b']], [['a', 'b', 'c'], ['a', 'b', 'c']]]) {
  test(`pidiendo ${JSON.stringify(pedidas)} quedan ${quedan.join(', ')}`, () => {
    assert.deepEqual(elegidas(pedidas, SKILLS).map(({ id }) => id), quedan);
  });
}

for (const [pedidas, ajena] of [[['x'], 'x'], [['a', 'x'], 'x'], [['x', 'y'], 'x'], [[''], ''], [['../a'], '../a'], [['A'], 'A']]) {
  test(`pidiendo ${JSON.stringify(pedidas)} dice la que no hay`, () => {
    assert.throws(() => elegidas(pedidas, SKILLS), { message: `no hay ninguna skill «${ajena}» en skills/common` });
  });
}

test('sin skills y sin pedir ninguna no queda ninguna', () => {
  assert.deepEqual(elegidas([], []), []);
});
