import { test } from 'node:test';
import assert from 'node:assert/strict';
import { echoOf } from '../conversation/ayudantes-thread.js';

for (const [sent, echo, hallado] of [
  [['uno'], 'uno', [0, 1]],
  [['uno', 'dos'], 'uno', [0, 1]],
  [['uno', 'dos'], 'dos', [1, 2]],
  [['uno', 'dos', 'tres'], 'dos\ntres', [1, 3]],
  [['uno', 'dos', 'tres'], 'uno\ndos', [0, 2]],
  [['uno', 'dos', 'tres'], 'uno\ndos\ntres', [0, 3]],
  [['uno', 'uno'], 'uno', [0, 1]],
  [['uno', 'dos', 'tres'], 'uno\ntres', [0, 0]],
  [['uno', 'dos'], 'unodos', [0, 0]],
  [['uno'], 'otro', [0, 0]],
  [['uno'], '', [0, 0]],
  [[], 'uno', [0, 0]],
  [[], '', [0, 0]],
]) {
  test(`de ${JSON.stringify(sent)}, el eco «${echo.replaceAll('\n', '·')}» es de ${hallado}`, () => {
    const { desde, hasta } = echoOf(sent, echo);
    assert.deepEqual([desde, hasta], hallado);
  });
}
