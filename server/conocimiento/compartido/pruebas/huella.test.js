import { test } from 'node:test';
import assert from 'node:assert/strict';
import { huella } from '../huella.js';

for (const [token, esperada] of [
  ['token-sga', 'ddbe7c2b9a9675b66921edd4d3eb8d1bd6fc64781cb697a97cbe257f279de170'],
  ['', 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855'],
  ['ñ😀', 'd0aed7027fa2ae43f164f1ec4e3f6f6fa7ef17078afcd06dd077cd8f5d43e7e7'],
]) {
  test(`la huella de un token es su SHA-256: ${JSON.stringify(token)}`, () => {
    assert.equal(huella(token), esperada);
  });
}

for (const token of [undefined, null, 5, {}]) {
  test(`un token que no es un texto no tiene huella: ${JSON.stringify(token)}`, () => {
    assert.throws(() => huella(token), { code: 'ERR_INVALID_ARG_TYPE' });
  });
}
