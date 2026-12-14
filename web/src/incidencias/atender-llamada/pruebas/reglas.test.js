import { test } from 'node:test';
import assert from 'node:assert/strict';
import { avisoAlGuardar, cifrasDe, escaladaA, esTelefono, faltaParaGuardar, loQueFalta, notaDeLlamada } from '../ayudantes-reglas.js';
import { FALTA_EL_TELEFONO, FALTA_LO_HABLADO, MIN_CIFRAS, NO_ES_UN_TELEFONO } from '../constantes.js';

test('las cifras de un texto son solo sus dígitos', () => {
  assert.deepEqual([cifrasDe('INC 0000-2768 a'), cifrasDe(''), cifrasDe('abc')], ['00002768', '', '']);
});

test('un teléfono necesita al menos cinco cifras y puede llevar prefijo, espacios, paréntesis, guiones, puntos o extensión', () => {
  for (const vale of ['12345', ' +90 212 555 0143 ', '05379549605', '49890x3', '+52 (221) 410-9146', '600.111.222', '1 2-3 4.5']) assert.equal(esTelefono(vale), true, vale);
  for (const noVale of ['', '   ', '1234', '1 - 2', '12-34', 'llamar', '+34 6OO 111', '600 111 222 ext', '🙂12345', '-12345']) assert.equal(esTelefono(noVale), false, noVale);
  assert.equal(MIN_CIFRAS, 5);
});

test('lo que falta para guardar es el teléfono y después lo que se habló, sin contar los espacios; con los dos, nada', () => {
  assert.deepEqual([
    loQueFalta({ phone: '600111222', comment: 'Hola' }),
    loQueFalta({ phone: '', comment: '' }),
    loQueFalta({ phone: ' \n ', comment: 'Hola' }),
    loQueFalta({ phone: '600111222', comment: ' \t ' }),
    loQueFalta({ phone: 'abc', comment: 'x'.repeat(4001) }),
  ], ['', FALTA_EL_TELEFONO, FALTA_EL_TELEFONO, FALTA_LO_HABLADO, '']);
  assert.deepEqual([FALTA_EL_TELEFONO, FALTA_LO_HABLADO], ['Falta: el teléfono.', 'Falta: lo que se habló.']);
});

test('al guardar, el teléfono tiene que valer', () => {
  assert.deepEqual([faltaParaGuardar({ phone: '1234' }), faltaParaGuardar({ phone: 'abc' }), faltaParaGuardar({ phone: '12345' })], [NO_ES_UN_TELEFONO, NO_ES_UN_TELEFONO, undefined]);
  assert.equal(NO_ES_UN_TELEFONO, 'Ese teléfono no parece un número.');
});

test('la nota de la llamada lleva el teléfono delante de lo que se habló, sin espacios a los lados, como llamada atendida e interna', () => {
  assert.deepEqual(notaDeLlamada({ phone: ' +34 600 111 222 ', comment: ' Reinician la PDA. ' }), { body: '+34 600 111 222 Reinician la PDA.', tag: 'CALLOK', visibility: 'internal' });
});

test('el aviso dice en qué issue queda y que aún no llega a Remedy; si cambió la criticidad, que su cambio está pendiente en Remedy', () => {
  const llamada = 'Llamada registrada en el Seguimiento de INC1. Aún no llega a Remedy: irá por SIGLO cuando lo conectemos.';
  assert.deepEqual([avisoAlGuardar('INC1', 'HIGH', 'HIGH'), avisoAlGuardar('INC1', 'HIGH', 'CRITICAL'), avisoAlGuardar('INC1', 'LOW', 'MEDIUM'), avisoAlGuardar('INC1', '', ''), avisoAlGuardar('INC1', '', 'HIGH')], [
    llamada,
    `${llamada} Pendiente cambiar la criticidad a Crítica en Remedy: aún no está integrado.`,
    `${llamada} Pendiente cambiar la criticidad a Media en Remedy: aún no está integrado.`,
    llamada,
    `${llamada} Pendiente cambiar la criticidad a Alta en Remedy: aún no está integrado.`,
  ]);
});

test('a quién está escalada: al tercero del motivo; si el motivo no es de un tercero, el motivo; si no hay motivo o es Escalada a secas, solo Escalada', () => {
  assert.deepEqual([
    escaladaA({ reason: 'THIRD_PARTY_VENDOR_ACTION_REQD' }),
    escaladaA({ reason: 'CLIENT_ACTION_REQUIRED' }),
    escaladaA({ reason: 'REQUEST_SSGG' }),
    escaladaA({ reason: 'LOCAL_SITE_ACTION_REQUIRED' }),
    escaladaA({ reason: 'BAD_ASSIGNMENT' }),
    escaladaA({ reason: 'ESCALATED_ACCORDING_TO_PROCEDURE' }),
    escaladaA({ reason: '' }),
    escaladaA({}),
    escaladaA({ reason: 'RARO' }),
  ], ['Escalada a Proveedor', 'Escalada a Cliente', 'Escalada a SSGG', 'Escalada a Centro', 'Escalada · Mal asignada', 'Escalada', 'Escalada', 'Escalada', 'Escalada']);
});
