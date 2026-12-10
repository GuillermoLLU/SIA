import { test } from 'node:test';
import assert from 'node:assert/strict';
import { scryptSync } from 'node:crypto';
import { coincide, esPin, pinGuardable, tienePin } from '../pin.js';
import { NO_PINES, SAL } from './constantes.js';

test('un PIN son 4 dígitos: del 0000 al 9999', () => {
  for (const pin of ['0000', '1234', '9999']) assert.equal(esPin(pin), true, pin);
});

for (const valor of NO_PINES) {
  test(`no es un PIN: ${JSON.stringify(valor)}`, () => {
    assert.equal(esPin(valor), false);
  });
}

test('se guarda la derivada con su sal, nunca el PIN en claro', () => {
  const guardado = pinGuardable('1234', SAL);
  assert.deepEqual(Object.keys(guardado), ['salt', 'hash', 'len']);
  assert.equal(guardado.salt, SAL);
  assert.equal(guardado.len, 4);
  assert.match(guardado.hash, /^[0-9a-f]{64}$/);
  assert.doesNotMatch(guardado.hash, /1234/);
  assert.equal(pinGuardable('1234', SAL).hash, guardado.hash);
  assert.notEqual(pinGuardable('1234', 'ffeeddccbbaa99887766554433221100').hash, guardado.hash);
});

test('la derivada es la de siempre: scrypt de 32 bytes con la sal en hexadecimal, y los PIN ya guardados siguen valiendo', () => {
  const deSiempre = scryptSync('1234', Buffer.from(SAL, 'hex'), 32).toString('hex');
  assert.equal(pinGuardable('1234', SAL).hash, deSiempre);
  assert.equal(coincide({ salt: SAL, hash: deSiempre, len: 4 }, '1234'), true);
});

test('hay PIN solo con derivada, sal y el largo de la puerta', () => {
  assert.equal(tienePin(pinGuardable('1234', SAL)), true);
  assert.equal(tienePin(pinGuardable('123456', SAL)), false);
  assert.equal(tienePin({ ...pinGuardable('1234', SAL), hash: '' }), false);
  assert.equal(tienePin({ ...pinGuardable('1234', SAL), salt: '' }), false);
  assert.equal(tienePin({}), false);
});

test('coincide solo el PIN guardado', () => {
  const guardado = pinGuardable('1234', SAL);
  assert.equal(coincide(guardado, '1234'), true);
  assert.equal(coincide(guardado, '1235'), false);
});

test('sin PIN guardado no coincide nada', () => {
  assert.equal(coincide({}, '1234'), false);
});

test('una derivada estropeada no coincide ni rompe la comparación', () => {
  assert.equal(coincide({ ...pinGuardable('1234', SAL), hash: 'abcd' }, '1234'), false);
});
