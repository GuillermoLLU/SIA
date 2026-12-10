import { test } from 'node:test';
import assert from 'node:assert/strict';
import { portadaHtml } from '../ayudantes-vista.js';

test('la portada saluda, escapado, y lleva el campo', () => {
  assert.match(portadaHtml('<b> Lola'), /data-marca="saludo">Hola, &lt;b&gt;\.<\/h1>[^]*<textarea name="ask" data-marca="preguntar"/);
});
