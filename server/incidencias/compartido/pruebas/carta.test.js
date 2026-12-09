import { test } from 'node:test';
import assert from 'node:assert/strict';
import { carta, idiomaDe } from '../ayudantes-carta.js';
import { conEtiqueta } from '../ayudantes-etiquetas.js';

test('idiomaDe: español si lo parece (sus palabras o sus letras propias); si no, inglés', () => {
  assert.equal(idiomaDe('Buenos días, la impresora no imprime desde ayer'), 'es');
  assert.equal(idiomaDe('The printer is not working since yesterday, please check'), 'en');
  assert.equal(idiomaDe('¿PDA?'), 'es', 'sus letras propias');
  assert.equal(idiomaDe('the error en la PDA'), 'es', 'a la par, español');
  assert.equal(idiomaDe('the issue with the error en PDA'), 'en', 'más inglesas');
  assert.deepEqual([idiomaDe(''), idiomaDe(null), idiomaDe('PDA 123')], ['en', 'en', 'en'], 'sin palabras conocidas, inglés');
});

test('carta: «Hola,», el cuerpo, «Gracias y un saludo,» y la firma, en su idioma', () => {
  assert.equal(carta('es', 'Cuerpo.'), 'Hola,\n\nCuerpo.\n\nGracias y un saludo,\n\nEquipo de soporte');
  assert.equal(carta('en', 'Body.'), 'Hello,\n\nBody.\n\nThank you and best regards,\n\nSupport team');
});

test('conEtiqueta: la añade al final sin tocar las demás; si ya la tiene, igual', () => {
  assert.equal(conEtiqueta('SIGLO_TIP_SOL=1; PRIO', 'ITD'), 'SIGLO_TIP_SOL=1;PRIO;ITD');
  assert.equal(conEtiqueta('', 'ITD'), 'ITD');
  assert.equal(conEtiqueta(null, 'ITD'), 'ITD');
  assert.equal(conEtiqueta('ITD=1;PRIO', 'ITD'), 'ITD=1;PRIO', 'con valor también cuenta');
});
