import { test } from 'node:test';
import assert from 'node:assert/strict';
import { deLaMesa, escaladoDe } from '../ayudantes-reglas.js';
import { DE_LA_MESA, ESCALADO, ISSUE, MESA } from './constantes.js';

test('el escalado que se reasigna es el del equipo con ese id', () => {
  assert.equal(escaladoDe('INC7', MESA, ISSUE), ESCALADO);
});

test('si no está entre los del equipo, es la propia issue con quien la cogió en SIA, si no quien la lleva en Remedy y, sin nadie, vacío', () => {
  assert.deepEqual([escaladoDe('INC1', MESA, ISSUE), escaladoDe('INC1', MESA, { ...ISSUE, claimedBy: null }), escaladoDe('INC1', MESA, { id: 'INC1' })], [
    { ...ISSUE, owner: 'Lola' }, { ...ISSUE, claimedBy: null, owner: 'Ana' }, { id: 'INC1', owner: '' },
  ]);
});

test('la issue de la mesa que se traspasa desde Seguimiento es la de ese id; si no está, ninguna', () => {
  assert.deepEqual([deLaMesa('INC5', MESA), deLaMesa('INC9', MESA)], [DE_LA_MESA, undefined]);
});
