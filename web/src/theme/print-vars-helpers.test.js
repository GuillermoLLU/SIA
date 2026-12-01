import test from 'node:test';
import assert from 'node:assert/strict';
import { lightVars } from './print-vars-helpers.js';

test('lightVars: siempre el tema claro, aunque se use el oscuro; un tema desconocido, el de partida', () => {
  assert.equal(lightVars('no-existe'), lightVars(undefined));
  assert.match(lightVars(undefined), /--text: /);
  assert.equal(lightVars('dark'), lightVars('light'));
});
