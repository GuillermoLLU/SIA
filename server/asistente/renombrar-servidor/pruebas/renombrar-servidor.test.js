import { test } from 'node:test';
import assert from 'node:assert/strict';
import { renombrarServidor } from '../renombrar-servidor.js';

for (const [texto, renombrado] of [
  ['usa ITX-knowledge y ITX-knowledge', 'usa knowledge y knowledge'],
  ['ITX-knowledge', 'knowledge'],
  ['usa knowledge', 'usa knowledge'],
  ['itx-knowledge', 'itx-knowledge'],
  ['ITX-knowledg', 'ITX-knowledg'],
  ['', ''],
]) {
  test(`«${texto}» queda «${renombrado}»`, () => assert.equal(renombrarServidor(texto), renombrado));
}
