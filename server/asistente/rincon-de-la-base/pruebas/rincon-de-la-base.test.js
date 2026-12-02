import { test } from 'node:test';
import assert from 'node:assert/strict';
import { crearRinconDeLaBase } from '../rincon-de-la-base.js';

for (const [base, rincon] of [[{ id: 'p-1' }, '/workspace/bases/p-1'], [null, '/workspace'], [undefined, '/workspace']]) {
  test(`con la base ${JSON.stringify(base)}, ${rincon}`, () => {
    assert.equal(crearRinconDeLaBase({ workspace: '/workspace', bases: '/workspace/bases' })(base), rincon);
  });
}
