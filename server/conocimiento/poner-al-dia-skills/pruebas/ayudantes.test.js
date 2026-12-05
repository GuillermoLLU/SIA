import { test } from 'node:test';
import assert from 'node:assert/strict';
import { haPasado } from '../ayudantes.js';

for (const [ultima, ahora, ha] of [
  [1_000, 61_001, true],
  [1_000, 61_000, false],
  [1_000, 1_000, false],
  [61_000, 1_000, false],
  [0, 60_001, true],
  [undefined, 60_001, true],
  [undefined, 60_000, false],
]) {
  test(`más de un minuto desde la última: de ${ultima} a ${ahora}, ${ha}`, () => {
    assert.equal(haPasado(ultima, ahora), ha);
  });
}
