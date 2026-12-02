import { test } from 'node:test';
import assert from 'node:assert/strict';
import { destaparPantalla, taparPantalla } from '../tapar.js';
import { conDom } from '../../../ui/pruebas/ayudantes-dom.js';

test('tapar pone la puerta con su contenido encima de la app, que queda inerte y oculta', (t) => {
  conDom(t);
  const { app, el } = taparPantalla('<p>dentro</p>');
  assert.equal(app, document.querySelector('.app'));
  assert.equal(app.inert, true);
  assert.equal(document.body.classList.contains('locked'), true);
  assert.equal(el.className, 'lock-gate');
  assert.equal(el.innerHTML, '<p>dentro</p>');
  assert.equal(el.parentElement, document.body);
});

test('destapar quita la puerta y devuelve la app', (t) => {
  conDom(t);
  const puerta = taparPantalla('<p>dentro</p>');
  destaparPantalla(puerta);
  assert.equal(document.querySelector('.lock-gate'), null);
  assert.equal(puerta.app.inert, false);
  assert.equal(document.body.classList.contains('locked'), false);
});
