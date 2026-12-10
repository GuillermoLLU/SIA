import { test } from 'node:test';
import assert from 'node:assert/strict';
import { avisoDeLlamada, cifrasDe, esTelefono, faltaParaGuardar, notaDeLlamada } from '../ayudantes-reglas.js';
import { FALTA_EL_TELEFONO, FALTA_LO_HABLADO, MIN_CIFRAS, NO_ES_UN_TELEFONO } from '../constantes.js';

test('las cifras de un texto son solo sus dígitos', () => {
  assert.deepEqual([cifrasDe('INC 0000-2768 a'), cifrasDe(''), cifrasDe('abc')], ['00002768', '', '']);
});

test('un teléfono necesita al menos cinco cifras y puede llevar prefijo, espacios, paréntesis, guiones, puntos o extensión', () => {
  for (const vale of ['12345', ' +90 212 555 0143 ', '05379549605', '49890x3', '+52 (221) 410-9146', '600.111.222', '1 2-3 4.5']) assert.equal(esTelefono(vale), true, vale);
  for (const noVale of ['', '   ', '1234', '1 - 2', '12-34', 'llamar', '+34 6OO 111', '600 111 222 ext', '🙂12345', '-12345']) assert.equal(esTelefono(noVale), false, noVale);
  assert.equal(MIN_CIFRAS, 5);
});

test('para guardar falta primero el teléfono, luego lo que se habló, y después que el teléfono valga', () => {
  assert.equal(faltaParaGuardar({ phone: '', comment: '' }), FALTA_EL_TELEFONO);
  assert.equal(faltaParaGuardar({ phone: ' \n ', comment: 'Hola' }), FALTA_EL_TELEFONO);
  assert.equal(faltaParaGuardar({ phone: 'abc', comment: '' }), FALTA_LO_HABLADO);
  assert.equal(faltaParaGuardar({ phone: '600111222', comment: ' \t ' }), FALTA_LO_HABLADO);
  assert.equal(faltaParaGuardar({ phone: '1234', comment: 'Hola' }), NO_ES_UN_TELEFONO);
  assert.equal(faltaParaGuardar({ phone: '12345', comment: 'Hola' }), undefined);
  assert.deepEqual([FALTA_EL_TELEFONO, FALTA_LO_HABLADO, NO_ES_UN_TELEFONO], ['Falta: el teléfono.', 'Falta: lo que se habló.', 'Ese teléfono no parece un número.']);
});

test('la nota de la llamada lleva el teléfono delante de lo que se habló, sin espacios a los lados, como llamada atendida e interna', () => {
  assert.deepEqual(notaDeLlamada({ phone: ' +34 600 111 222 ', comment: ' Reinician la PDA. ' }), { body: '+34 600 111 222 Reinician la PDA.', tag: 'CALLOK', visibility: 'internal' });
});

test('el aviso dice en qué issue queda y que aún no llega a Remedy', () => {
  assert.equal(avisoDeLlamada('INC1'), 'Llamada registrada en el Seguimiento de INC1. Aún no llega a Remedy: irá por SIGLO cuando lo conectemos.');
});
