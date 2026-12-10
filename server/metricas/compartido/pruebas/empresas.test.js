import { test } from 'node:test';
import assert from 'node:assert/strict';
import { loginsOf, companyOf } from '../empresas.js';
import { COMPANY } from '../constantes-empresas.js';
import { counts } from './ayudantes-calculo.js';

test('usuario de cada persona: el que empieza como su nombre, sin cuentas de sistema', () => {
  const m = loginsOf(new Map([
    ['ÁNGEL RUIZ PEREZ', counts({ 'robot.siglo': 50, OTROUSER: 9, ANGELRP: 2 })],
    ['MARTA GIL', counts({ LUCASM: 8, PACOV: 1 })],
    ['LUIS SANZ', counts({ ITX784_LOGISTIC_SUPPORT: 40, PACOV: 8 })],
    ['PEPE RIOS', counts({ LUCASM: 3, PACOV: 2 })],
    ['', counts({ NADIE: 9 })],
  ]));
  assert.deepEqual([...m], [['ANGELRP', 'ÁNGEL RUIZ PEREZ'], ['LUCASM', 'MARTA GIL']]);
});

test('empresa: sin responsable fuera; Indra por su usuario; el resto, T-Systems', () => {
  assert.equal(companyOf('', []), COMPANY.OUT);
  assert.equal(companyOf('X', ['RICARDOEB']), COMPANY.INDRA);
  assert.equal(companyOf('X', ['OTRO', 'RICARDOEB']), COMPANY.INDRA);
  assert.equal(companyOf('X', ['JOSEMFGOR']), COMPANY.OUT);
  assert.equal(companyOf('X', []), COMPANY.OTHER);
});

test('las cuentas ITX no son el usuario de nadie, aunque sean las que más resuelven', () => {
  assert.deepEqual(loginsOf(new Map([['ANA LOPEZ', counts({ ITX999: 10 })]])), new Map());
});

test('sin el nombre en el usuario, cinco resoluciones que son la mayoría bastan; cuatro, no', () => {
  assert.deepEqual(loginsOf(new Map([['ANA LOPEZ', counts({ XYZ1: 5 })]])), new Map([['XYZ1', 'ANA LOPEZ']]));
  assert.deepEqual(loginsOf(new Map([['ANA LOPEZ', counts({ XYZ1: 4 })]])), new Map());
});
