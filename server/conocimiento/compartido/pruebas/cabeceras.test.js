import { test } from 'node:test';
import assert from 'node:assert/strict';
import { siaHeaders } from '../cabeceras.js';

for (const [tokens, clave, cabeceras] of [
  [[], '', {}],
  [undefined, undefined, {}],
  [['t1', 't2'], '', { 'x-sia-tokens': 't1,t2' }],
  [[], 'pk', { 'x-sia-power': 'pk' }],
  [['t1'], 'pk', { 'x-sia-tokens': 't1', 'x-sia-power': 'pk' }],
  [['con espacio', 'con,coma'], 'ñ', {}],
  [[' t1 '], ' pk ', { 'x-sia-tokens': 't1', 'x-sia-power': 'pk' }],
]) {
  test(`cada cabecera, solo si tiene valor: ${JSON.stringify([tokens, clave])}`, () => {
    assert.deepEqual(siaHeaders(tokens, clave), cabeceras);
  });
}
