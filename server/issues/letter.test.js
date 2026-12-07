import test from 'node:test';
import assert from 'node:assert/strict';
import { langOf, letter } from './letter.js';

test('el idioma de la nota de apertura: español si lo parece; si no, inglés', () => {
  for (const t of ['Buenos días, no imprime las etiquetas en el puesto 3', 'La RF se queda colgada al confirmar el bulto', '¿Podéis revisar el pedido?', 'Error en packing: no se puede cerrar la caja']) assert.equal(langOf(t), 'es', t);
  for (const t of ['Hello, the printer is not working since this morning', 'We have an error when closing the box', 'RFID reader stuck', '', null]) assert.equal(langOf(t), 'en', String(t));
});

test('la carta: saludo, el cuerpo, la despedida y el equipo, en su idioma', () => {
  assert.equal(letter('es', 'Lo que sea.'), ['Hola,', '', 'Lo que sea.', '', 'Gracias y un saludo,', '', 'Equipo de soporte'].join('\n'));
  assert.equal(letter('en', 'Whatever.'), ['Hello,', '', 'Whatever.', '', 'Thank you and best regards,', '', 'Support team'].join('\n'));
});
