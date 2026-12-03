import { test } from 'node:test';
import assert from 'node:assert/strict';
import { avisoDeLlamada, esTelefono, faltaParaLlamar, notaDeLlamada, telefonoPropuesto } from '../ayudantes-reglas.js';
import { FALTA_EL_TELEFONO, FALTA_LO_HABLADO } from '../constantes.js';
import { AVISO_ATENDIDA, AVISO_SIN_RESPUESTA, CON_CONTACTO, ENTRADAS, SIN_TELEFONO } from './constantes.js';

test('un teléfono: cinco cifras o más, con prefijo, espacios, paréntesis, guiones o extensión, sin contar los espacios de los lados', () => {
  for (const bueno of ['+90 212 555 0143', '05379549605', '49890x3', '+52 (221) 410-9146', '12345', '  12345  ', '600 000 000 x 12']) assert.equal(esTelefono(bueno), true, bueno);
  for (const malo of ['', '   ', '1234', '123', 'llamar', '+34 6OO', '12345a', 'a12345', '+-12345', '12345 x']) assert.equal(esTelefono(malo), false, malo);
});

test('un teléfono necesita al menos cinco cifras, no solo cinco caracteres: los espacios, puntos, guiones y paréntesis no cuentan', () => {
  for (const malo of ['1 . 2', '12 34', '1-2-3-4', '(1) 2 3 4', '1 2 3 4']) assert.equal(esTelefono(malo), false, malo);
  for (const bueno of ['12 345', '1-2-3-4-5', '1 2 3 4 5', '123 4x5']) assert.equal(esTelefono(bueno), true, bueno);
  assert.equal(faltaParaLlamar({ phone: '1 . 2', comment: 'Hablado.' }, true), FALTA_EL_TELEFONO);
});

test('el teléfono propuesto: el de la última llamada que lo lleva, solo de las notas de llamada', () => {
  assert.deepEqual(telefonoPropuesto(ENTRADAS, CON_CONTACTO), { phone: '+90 212 555 0199', from: 'last' });
  assert.deepEqual(telefonoPropuesto(ENTRADAS.slice(0, 1), ''), { phone: '+90 212 555 0143', from: 'last' });
  assert.deepEqual(telefonoPropuesto([{ kind: 'note', tag: 'CALLOK', text: '  49890x3 Buzón' }], ''), { phone: '49890x3', from: 'last' });
});

test('sin llamada con teléfono, el de contacto que deja el centro (sin mayúsculas ni dos puntos); si no, ninguno', () => {
  assert.deepEqual(telefonoPropuesto(SIN_TELEFONO, CON_CONTACTO), { phone: '05379549605', from: 'contact' });
  assert.deepEqual(telefonoPropuesto([], 'contact phone 600 000 000 y más'), { phone: '600 000 000', from: 'contact' });
  assert.deepEqual(telefonoPropuesto(ENTRADAS.slice(2), 'Sin teléfono.'), { phone: '', from: null });
  assert.deepEqual(telefonoPropuesto([], ''), { phone: '', from: null });
  assert.deepEqual(telefonoPropuesto([], undefined), { phone: '', from: null });
  assert.deepEqual(telefonoPropuesto([], null), { phone: '', from: null });
  assert.deepEqual(telefonoPropuesto([], 'Contact Phone: 1234'), { phone: '', from: null });
});

test('qué falta: sin un teléfono que valga, el teléfono; atendida, además, lo que se habló; sin respuesta basta el teléfono', () => {
  assert.equal(faltaParaLlamar({ phone: '+34 600 000 000', comment: 'Confirma.' }, true), undefined);
  assert.equal(faltaParaLlamar({ phone: '+34 600 000 000', comment: '' }, false), undefined);
  assert.equal(faltaParaLlamar({ phone: '+34 600 000 000', comment: ' \n\t' }, true), FALTA_LO_HABLADO);
  assert.equal(faltaParaLlamar({ phone: '+34 600 000 000', comment: '' }, true), FALTA_LO_HABLADO);
  assert.equal(faltaParaLlamar({ phone: '', comment: 'Confirma.' }, true), FALTA_EL_TELEFONO);
  assert.equal(faltaParaLlamar({ phone: '1234', comment: '' }, false), FALTA_EL_TELEFONO);
  assert.equal(faltaParaLlamar({ phone: 'llamar', comment: '' }, true), FALTA_EL_TELEFONO);
  assert.equal(FALTA_EL_TELEFONO, 'Falta: el teléfono, con al menos cinco cifras.');
  assert.equal(FALTA_LO_HABLADO, 'Falta: lo que se habló.');
});

test('la nota: interna, con su etiqueta de llamada y el teléfono delante; sin respuesta y sin nada más, el intento', () => {
  assert.deepEqual(notaDeLlamada({ phone: ' +34 600 000 000 ', comment: ' Confirma que ya escanean. ' }, true), { body: '+34 600 000 000 Confirma que ya escanean.', tag: 'CALLOK', visibility: 'internal' });
  assert.deepEqual(notaDeLlamada({ phone: '+34 600 000 000', comment: '' }, false), { body: '+34 600 000 000 Intentamos contactar con el centro y no responden.', tag: 'CALLKO', visibility: 'internal' });
  assert.deepEqual(notaDeLlamada({ phone: '+34 600 000 000', comment: 'Buzón de voz, dejo mensaje.' }, false), { body: '+34 600 000 000 Buzón de voz, dejo mensaje.', tag: 'CALLKO', visibility: 'internal' });
  assert.deepEqual(notaDeLlamada({ phone: '12345', comment: '  ' }, true), { body: '12345', tag: 'CALLOK', visibility: 'internal' });
});

test('el aviso: llamada registrada o intento, y que aún no llega a Remedy', () => {
  assert.equal(avisoDeLlamada(true), AVISO_ATENDIDA);
  assert.equal(avisoDeLlamada(false), AVISO_SIN_RESPUESTA);
});
