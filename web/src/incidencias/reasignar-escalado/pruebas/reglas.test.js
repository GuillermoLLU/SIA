import { test } from 'node:test';
import assert from 'node:assert/strict';
import { avisoDeMiMesa, avisoDePrueba, candidatos, conoceElOrigen, faltaParaReasignar, origenDe } from '../ayudantes-reglas.js';
import { COMPANEROS, ESCALADO, ESCALADO_SISU, YO } from './constantes.js';

test('el origen de un escalado: SISU o, si no, SGA', () => {
  assert.deepEqual([origenDe(ESCALADO_SISU), origenDe(ESCALADO), origenDe({})], ['SISU', 'SGA', 'SGA']);
});

test('quién conoce el origen: el que lo tiene entre sus grupos, sin mayúsculas ni espacios de más; sin lista de grupos, cualquiera', () => {
  assert.equal(conoceElOrigen([' sga '], ESCALADO), true);
  assert.equal(conoceElOrigen(['X', 'SISU'], ESCALADO_SISU), true);
  assert.equal(conoceElOrigen(['SISU', 'S GA'], ESCALADO), false);
  assert.equal(conoceElOrigen([], ESCALADO), false);
  assert.equal(conoceElOrigen(undefined, ESCALADO), true);
});

test('a quién se puede reasignar: primero yo («a mí»), si conozco su origen y no soy quien lo lleva; después, los compañeros que lo conocen, sin quien lo lleva', () => {
  assert.deepEqual(candidatos(YO, ESCALADO, COMPANEROS), [{ id: 'u-yo', name: 'Lola (a mí)' }, COMPANEROS[0], COMPANEROS[3]]);
  assert.deepEqual(candidatos({ ...YO, name: 'Pepe' }, ESCALADO, COMPANEROS), [COMPANEROS[0], COMPANEROS[3]]);
  assert.deepEqual(candidatos({ ...YO, groups: ['SISU'] }, ESCALADO, COMPANEROS), [COMPANEROS[0], COMPANEROS[3]]);
  assert.deepEqual(candidatos({ id: 'u-yo', name: 'Lola' }, ESCALADO_SISU, COMPANEROS), [{ id: 'u-yo', name: 'Lola (a mí)' }, COMPANEROS[3]]);
  assert.deepEqual(candidatos({ ...YO, groups: [] }, ESCALADO, []), []);
});

test('qué falta: el compañero y el motivo, sin contar los espacios', () => {
  assert.equal(faltaParaReasignar({ to: 'u1', comment: 'Lo lleva él' }), undefined);
  assert.equal(faltaParaReasignar({ to: '', comment: 'x' }), 'Compañero');
  assert.equal(faltaParaReasignar({ to: '  ', comment: 'x' }), 'Compañero');
  assert.equal(faltaParaReasignar({ to: 'u1', comment: '' }), 'Motivo');
  assert.equal(faltaParaReasignar({ to: 'u1', comment: ' \n' }), 'Motivo');
  assert.equal(faltaParaReasignar({ to: '', comment: '' }), 'Compañero');
});

test('los avisos: de prueba a otra persona y, a mí, que ya está en mi mesa', () => {
  assert.equal(avisoDePrueba('Ana'), 'Reasignar a Ana: preparado, pero aún no se mueve (de prueba).');
  assert.equal(avisoDeMiMesa('INC9'), 'INC9 ya está en tu mesa.');
});
