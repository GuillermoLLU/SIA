import { test } from 'node:test';
import assert from 'node:assert/strict';
import { deUnSistema, selectorDeSistemas, sistemasComparados } from '../ayudantes-sistemas.js';
import { modeloDeSistemas } from './ayudantes-sistemas.js';
import { SELECTOR_COMPARANDO, SELECTOR_CON_SGA, SELECTOR_CON_SGA_COMPARANDO, SELECTOR_DE_LOS_DOS } from './constantes-sistemas.js';

test('SISU y SGA se comparan solo si se pide y no se están comparando lados', () => {
  assert.deepEqual([sistemasComparados(modeloDeSistemas(false), { ssCmp: true }), sistemasComparados(modeloDeSistemas(true), { ssCmp: true }), sistemasComparados(modeloDeSistemas(false), {})], [true, false, false]);
});

test('lo de un sistema', () => {
  assert.deepEqual([deUnSistema(modeloDeSistemas(false), [1, 2, 3, 4], 0), deUnSistema(modeloDeSistemas(false), [1, 2, 3, 4], 1)], [[2, 4], [1, 3]]);
});

test('el selector: los dos encendidos sin filtro; con uno elegido, ese enciende y su clic vuelve a los dos; comparando, el clic deja de comparar', () => {
  assert.deepEqual([
    selectorDeSistemas(modeloDeSistemas(false), {}), selectorDeSistemas(modeloDeSistemas(false, [1]), {}),
    selectorDeSistemas(modeloDeSistemas(false), { ssCmp: true }), selectorDeSistemas(modeloDeSistemas(false, [1]), { ssCmp: true }),
  ], [SELECTOR_DE_LOS_DOS, SELECTOR_CON_SGA, SELECTOR_COMPARANDO, SELECTOR_CON_SGA_COMPARANDO]);
});
