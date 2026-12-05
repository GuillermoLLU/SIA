import { test } from 'node:test';
import assert from 'node:assert/strict';
import { otroProtocolo } from '../protocolo.js';

for (const [saludo, otro] of [[{ protocolVersion: 3 }, null], [{ protocolVersion: '3' }, null], [{ protocolVersion: 2 }, 2], [{ protocolVersion: 4 }, 4], [{ protocolVersion: 0 }, 0], [{ protocolVersion: 'x' }, NaN], [{ protocolVersion: null }, null], [{}, null], [null, null], [undefined, null]]) {
  test(`con el saludo ${JSON.stringify(saludo)}, ${otro}`, () => assert.equal(otroProtocolo(saludo), otro));
}
