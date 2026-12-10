import { test } from 'node:test';
import assert from 'node:assert/strict';
import { destinoDe } from '../ayudantes.js';
import { ATIENDEN } from './constantes.js';

for (const [type, abierto, destino] of [['start', null, 'socket'], ['start', {}, 'socket'], ['say', {}, 'chat'], ['say', null, null], ['otro', {}, null], ['otro', null, null], ['', {}, null], [7, {}, null], [undefined, {}, null], ['constructor', {}, null]]) {
  test(`${JSON.stringify(type)} ${abierto ? 'con' : 'sin'} chat va a ${destino}`, () => assert.equal(destinoDe(ATIENDEN, { abierto }, type), destino));
}
