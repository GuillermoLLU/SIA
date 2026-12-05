import { test } from 'node:test';
import assert from 'node:assert/strict';
import { lightVars } from '../print-vars-helpers.js';
import { THEMES } from '../themes.js';

test('lightVars: siempre el tema claro, aunque se use el oscuro; un tema desconocido o ausente, el de partida', () => {
  assert.equal(lightVars('dark'), lightVars('light'));
  assert.equal(lightVars('no-existe'), lightVars(undefined));
  assert.equal(lightVars(''), lightVars(undefined));
});

test('lightVars: cada variable del tema claro, «nombre: valor», separadas por «; »', () => {
  const light = THEMES.find((t) => !t.dark);
  const out = lightVars('light');
  assert.ok(out.startsWith(`--bg: ${light.ui.bg}; --surface: ${light.ui.surface}; `));
  assert.ok(out.endsWith(`--series2: ${light.ui.series2}`));
  assert.equal(out.split('; ').length, 12);
});
