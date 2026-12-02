import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ordenDe } from '../ayudantes.js';

for (const [texto, orden] of [
  ['/model gpt-6.1-sol', { que: 'model', cual: 'gpt-6.1-sol' }],
  [' /effort   high \n', { que: 'effort', cual: 'high' }],
  ['/model\tacme/llama', { que: 'model', cual: 'acme/llama' }],
  ['/modelsol', null],
  ['/compact', null],
  ['/model', null],
  ['/model ', null],
  ['/model uno dos', null],
  ['/modelo raro', null],
  ['hola /model x', null],
  ['//model x', null],
  ['/MODEL x', null],
  ['', null],
]) {
  test(`la orden de ${JSON.stringify(texto)}`, () => assert.deepEqual(ordenDe(texto), orden));
}
