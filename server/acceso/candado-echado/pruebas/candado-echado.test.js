import { test } from 'node:test';
import assert from 'node:assert/strict';
import { candadoEchado } from '../candado-echado.js';

test('con el candado echado, la ruta queda tapada: 423 «pantalla bloqueada»', () => {
  assert.deepEqual(candadoEchado({ locked: () => true }), { status: 423, body: { error: 'pantalla bloqueada', locked: true } });
});

test('con el candado quitado, no tapa nada', () => {
  assert.equal(candadoEchado({ locked: () => false }), null);
});
