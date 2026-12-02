import { test } from 'node:test';
import assert from 'node:assert/strict';
import { localItem, settleLocal } from '../conversation/thread.js';

for (const [enviados, eco, quedan] of [
  [['uno', 'dos'], 'dos', ['uno']],
  [['uno'], 'uno', []],
  [['  hola '], 'hola', []],
  [['hola'], ' hola\n', []],
  [['uno', 'dos', 'tres'], 'uno\ndos', ['tres']],
  [['uno', 'dos', 'tres'], 'dos\ntres', ['uno']],
  [['uno'], 'otro', ['uno']],
  [['uno'], '', ['uno']],
  [['uno'], undefined, ['uno']],
  [['undefined'], undefined, ['undefined']],
  [['7'], 7, []],
  [[], 'uno', []],
]) {
  test(`enviado ${JSON.stringify(enviados)}, con el eco ${JSON.stringify(eco)} quedan ${JSON.stringify(quedan)}`, () => {
    const locales = enviados.map((texto) => localItem(texto, 1000));
    assert.deepEqual(settleLocal(locales, [{ kind: 'user', id: 'u1', text: eco }], 2000).map(({ text }) => text), quedan);
  });
}
