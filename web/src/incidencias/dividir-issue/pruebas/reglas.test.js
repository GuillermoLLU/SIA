import { test } from 'node:test';
import assert from 'node:assert/strict';
import { avisoDeDivision, faltaParaDividir } from '../ayudantes-reglas.js';
import { AVISO_INC1, COMPLETOS } from './constantes.js';

test('dividir pide las dos con título y con lo que dice el centro: completas, no falta nada', () => {
  assert.equal(faltaParaDividir(COMPLETOS), undefined);
  assert.equal(faltaParaDividir({ keepTitle: 'a', keepDesc: 'b', newTitle: 'c', newDesc: 'd' }), undefined);
});

test('si falta algo, dice lo primero que falta: la nueva, la original, el título de la original y el de la nueva', () => {
  assert.equal(faltaParaDividir({ ...COMPLETOS, newDesc: '' }), 'lo que dice el centro en la nueva');
  assert.equal(faltaParaDividir({ ...COMPLETOS, keepDesc: '' }), 'lo que dice el centro en la original');
  assert.equal(faltaParaDividir({ ...COMPLETOS, keepTitle: '' }), 'el título de la original');
  assert.equal(faltaParaDividir({ ...COMPLETOS, newTitle: '' }), 'el título de la nueva');
  assert.equal(faltaParaDividir({ keepTitle: '', keepDesc: '', newTitle: '', newDesc: '' }), 'lo que dice el centro en la nueva');
  assert.equal(faltaParaDividir({ ...COMPLETOS, keepDesc: '', keepTitle: '' }), 'lo que dice el centro en la original');
});

test('solo espacios o saltos de línea cuentan como vacío', () => {
  assert.equal(faltaParaDividir({ ...COMPLETOS, newDesc: '  \n\t ' }), 'lo que dice el centro en la nueva');
  assert.equal(faltaParaDividir({ ...COMPLETOS, newTitle: ' ' }), 'el título de la nueva');
  assert.equal(faltaParaDividir({ ...COMPLETOS, newTitle: ' x ' }), undefined);
});

test('el aviso al generar: de momento no sale hacia Remedy', () => {
  assert.equal(avisoDeDivision('INC1'), AVISO_INC1);
  assert.equal(avisoDeDivision(''), 'División de  preparada. De momento no sale hacia Remedy: cuando conectemos SIGLO, actualizará la original y creará la nueva.');
});
