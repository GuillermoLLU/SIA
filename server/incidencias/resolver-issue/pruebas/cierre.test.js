import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mensajeDeResolucion, notaDeRemedy, notasDelCierre, valoresDeResuelta } from '../ayudantes-cierre.js';
import { COMPLETO } from './constantes.js';

test('en Remedy, Resuelta con acción adicional innecesaria y la nota de cierre como resolución', () => {
  assert.deepEqual(valoresDeResuelta('  Se relanza \n'), { Status: 'Resolved', Status_Reason: 'No Further Action Required', Resolution: 'Se relanza' });
});

test('el mensaje al centro que llega, recortado, es el que vale', () => {
  assert.equal(mensajeDeResolucion(COMPLETO, '  Hola,\n\nYa está.\n '), 'Hola,\n\nYa está.');
  assert.equal(mensajeDeResolucion(COMPLETO, 'x'.repeat(20_000)).length, 20_000);
});

test('si no llega, o llega vacío, se compone en forma de carta con lo escrito en cada pregunta, sin las fichas de imagen', () => {
  const campos = { ...COMPLETO, what: ' Se paró [imagen1] la cola [imagen12]', how: 'Se relanzó\nla ola' };
  const esperado = 'Hola,\n\nQué ha ocurrido\nSe paró  la cola\n\nCómo se ha resuelto\nSe relanzó\nla ola\n\nQué se hará para que no se repita\nCorrección pedida\n\nGracias y un saludo,\n\nEquipo de soporte';
  assert.deepEqual([mensajeDeResolucion(campos, undefined), mensajeDeResolucion(campos, '  ')], [esperado, esperado]);
});

test('en inglés, si se eligió', () => {
  assert.equal(mensajeDeResolucion({ ...COMPLETO, lang: 'en' }), 'Hello,\n\nWhat happened\nSe paró\n\nHow it was solved\nSe relanzó\n\nWhat we will do to prevent it\nCorrección pedida\n\nThank you and best regards,\n\nSupport team');
});

for (const malo of [null, 7, ['x'], { texto: 'x' }, 'x'.repeat(20_001)]) {
  test(`el mensaje ${JSON.stringify(malo).slice(0, 20)} no vale`, () => assert.throws(() => mensajeDeResolucion(COMPLETO, malo), { status: 400, message: 'El mensaje al centro no es válido.' }));
}

test('al resolver se dejan la nota [RESOLUCION], interna, y el mensaje al centro, pública', () => {
  assert.deepEqual(notasDelCierre(' Se relanza ', 'Hola'), [
    { p_body: 'Se relanza', p_visibility: 'internal', p_tag: 'RESOLUCION' },
    { p_body: 'Hola', p_visibility: 'public', p_tag: null },
  ]);
});

test('cada nota, en Remedy: con su etiqueta delante si la tiene, y pública o interna', () => {
  assert.deepEqual(notasDelCierre('Se relanza', 'Hola').map(notaDeRemedy), [
    { 'Detailed Description': '[RESOLUCION] Se relanza', 'View Access': 'Internal' },
    { 'Detailed Description': 'Hola', 'View Access': 'Public' },
  ]);
});
