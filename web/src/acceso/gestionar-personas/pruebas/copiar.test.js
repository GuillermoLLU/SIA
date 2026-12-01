import { test } from 'node:test';
import assert from 'node:assert/strict';
import { copiar } from '../ayudantes-copiar.js';
import { conDom } from '../../compartido/pruebas/ayudantes-dom.js';
import { conPortapapeles } from './ayudantes.js';

test('copiar al portapapeles lo dice', async (t) => {
  conDom(t);
  const copiado = [];
  conPortapapeles(t, async (texto) => copiado.push(texto));
  const avisos = [];
  await copiar('hola', null, (texto) => avisos.push(texto));
  assert.deepEqual([copiado, avisos], [['hola'], ['Copiado']]);
});

test('sin portapapeles, selecciona el campo, si lo hay, y pide copiarlo a mano', async (t) => {
  conDom(t, '<input id="campo" value="secreto">');
  conPortapapeles(t, async () => { throw new Error('sin permiso'); });
  const campo = document.getElementById('campo');
  const seleccionado = t.mock.method(campo, 'select');
  const avisos = [];
  await copiar('secreto', campo, (texto) => avisos.push(texto));
  await copiar('los dos', null, (texto) => avisos.push(texto));
  assert.equal(seleccionado.mock.callCount(), 1);
  assert.deepEqual(avisos, ['Selecciónalo y cópialo con ⌘C', 'Selecciónalo y cópialo con ⌘C']);
});
