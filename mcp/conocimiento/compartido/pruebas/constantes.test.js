import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ID } from '../constantes.js';

for (const id of [1, 70, Number.MAX_SAFE_INTEGER]) {
  test(`el id ${id} vale`, () => assert.equal(ID.parse(id), id));
}

for (const id of [0, -1, 1.5, Number.MAX_SAFE_INTEGER + 1, '70', 'a', '', null, undefined, NaN, Infinity]) {
  test(`el id ${JSON.stringify(id)} (${typeof id}) no vale`, () => assert.equal(ID.safeParse(id).success, false));
}
