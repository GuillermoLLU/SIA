import { test } from 'node:test';
import assert from 'node:assert/strict';
import { conoceElOrigen, origenDe } from '../ayudantes-origen.js';
import { DE_SGA, DE_SISU } from './constantes.js';

test('el origen es SISU si la issue lo dice; si no, o sin decirlo, SGA', () => {
  assert.deepEqual([origenDe(DE_SISU), origenDe(DE_SGA), origenDe({})], ['SISU', 'SGA', 'SGA']);
});

test('conoce el origen quien lo tiene entre sus proyectos, sin mirar espacios ni mayúsculas, o quien no dice sus proyectos', () => {
  assert.deepEqual([conoceElOrigen(['SGA'], DE_SGA), conoceElOrigen([' sisu '], DE_SISU), conoceElOrigen(['sga ', 'X'], DE_SGA), conoceElOrigen(['X', 'sisu'], DE_SISU), conoceElOrigen(undefined, DE_SISU), conoceElOrigen(null, DE_SGA), conoceElOrigen('SGA', DE_SISU)], [true, true, true, true, true, true, true]);
});

test('no lo conoce quien tiene otros proyectos, ninguno, uno que solo lo contiene o uno que no es texto', () => {
  assert.deepEqual([conoceElOrigen(['SISU'], DE_SGA), conoceElOrigen([], DE_SGA), conoceElOrigen(['SGA2', 'S GA'], DE_SGA), conoceElOrigen([null, 7], DE_SGA)], [false, false, false, false]);
});
