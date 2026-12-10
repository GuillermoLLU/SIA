import { test } from 'node:test';
import assert from 'node:assert/strict';
import { conMarca } from '../../../ui/pruebas/ayudantes-marcas.js';
import { enviar, error, escribir, montar } from './ayudantes.js';
import { AVISO_INC1 } from './constantes.js';

test('abrir pinta la ventana con la original y la nueva, el foco al principio de lo que dice el centro en la original y sin error', (t) => {
  const { raiz, f } = montar(t);
  const original = f().elements.keepDesc;
  assert.deepEqual([raiz.querySelectorAll(conMarca('ventana-de-dividir')).length, document.activeElement, original.selectionStart, original.selectionEnd, error(f())], [1, original, 0, 0, null]);
  assert.deepEqual([f().elements.keepTitle.value, f().elements.newTitle.value, f().elements.newDesc.value], ['Etiquetas <en blanco> y voz', 'Etiquetas <en blanco> y voz', '']);
});

test('enviar con un campo vacío o solo con espacios dice cuál falta y no cierra: cada uno de los cuatro', (t) => {
  const { f, avisos, cierres } = montar(t);
  escribir(f(), 'newDesc', 'Dos: el picking por voz');
  escribir(f(), 'keepTitle', '   ');
  enviar(f());
  assert.equal(error(f()), 'Falta: el título de la original.');
  escribir(f(), 'keepTitle', 'Etiquetas');
  escribir(f(), 'keepDesc', '\n');
  enviar(f());
  assert.equal(error(f()), 'Falta: lo que dice el centro en la original.');
  escribir(f(), 'keepDesc', 'Uno');
  escribir(f(), 'newTitle', '');
  enviar(f());
  assert.equal(error(f()), 'Falta: el título de la nueva.');
  escribir(f(), 'newTitle', 'Voz');
  escribir(f(), 'newDesc', '\t ');
  enviar(f());
  assert.deepEqual([error(f()), avisos, cierres], ['Falta: lo que dice el centro en la nueva.', [], []]);
});

test('enviar con algo vacío no cierra: dice lo primero que falta, y escribir lo esconde', (t) => {
  const { f, avisos, cierres } = montar(t);
  const evento = enviar(f());
  assert.deepEqual([evento.defaultPrevented, error(f()), avisos, cierres], [true, 'Falta: lo que dice el centro en la nueva.', [], []]);
  escribir(f(), 'newTitle', '');
  assert.equal(error(f()), null);
  enviar(f());
  assert.equal(error(f()), 'Falta: lo que dice el centro en la nueva.');
});

test('con todo, generar cierra la ventana y avisa una sola vez aunque se envíe dos veces', (t) => {
  const { raiz, f, avisos, cierres } = montar(t);
  escribir(f(), 'newDesc', 'Dos: el picking por voz');
  const formulario = f();
  const evento = enviar(formulario);
  enviar(formulario);
  assert.deepEqual([evento.defaultPrevented, avisos, cierres.length, raiz.querySelector(conMarca('ventana-de-dividir'))], [true, [AVISO_INC1], 1, null]);
});

test('lo que se escribe o se envía fuera de la ventana de dividir no lo toca', (t) => {
  const { raiz, f, avisos } = montar(t);
  enviar(f());
  const otro = raiz.querySelector('[name="otro"]');
  otro.value = 'x';
  otro.dispatchEvent(new window.Event('input', { bubbles: true }));
  const evento = enviar(raiz.querySelector('[data-act-form="otra"]'));
  assert.deepEqual([error(f()), evento.defaultPrevented, avisos], ['Falta: lo que dice el centro en la nueva.', false, []]);
});

test('cerrar dos veces no falla: la segunda ya no tiene nada que soltar', (t) => {
  const { divisor, raiz } = montar(t);
  divisor.cerrar();
  divisor.cerrar();
  assert.equal(raiz.querySelectorAll(conMarca('ventana-de-dividir')).length, 1);
});
