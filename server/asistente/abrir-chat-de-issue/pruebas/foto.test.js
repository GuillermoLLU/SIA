import { test } from 'node:test';
import assert from 'node:assert/strict';
import { issueDe } from '../ayudantes-foto.js';
import { fotoEn } from './ayudantes.js';
import { FOTO_FIJA } from './constantes.js';

for (const [id, esperada] of [['INC1', 'INC1'], ['INC9', null], [null, null]]) {
  test(`buscar ${id} en la foto da ${esperada}`, () => assert.equal(issueDe(FOTO_FIJA, id)?.id ?? null, esperada));
}

for (const [caso, contenido] of [['está rota', '{'], ['no tiene issues', '{}']]) {
  test(`si la foto ${caso}, la issue no está`, (t) => assert.equal(issueDe(fotoEn(t, contenido), 'INC1'), null));
}

test('sin foto, la issue no está', () => assert.equal(issueDe('/no/existe/foto.json', 'INC1'), null));
