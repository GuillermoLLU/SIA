import { test } from 'node:test';
import assert from 'node:assert/strict';
import { camposDe, esconderError, mostrarError } from '../ayudantes-ventana.js';
import { montar } from './ayudantes.js';

test('mostrar un error pone su texto, sin interpretarlo, en el aviso de la ventana y lo enseña', (t) => {
  const { f, aviso } = montar(t);
  mostrarError(f, 'Falta: <b>el motivo</b>.');
  assert.deepEqual([aviso.textContent, aviso.children.length, aviso.hidden], ['Falta: <b>el motivo</b>.', 0, false]);
});

test('mostrar un error vacío deja el aviso a la vista y sin texto', (t) => {
  const { f, aviso } = montar(t);
  mostrarError(f, '');
  assert.deepEqual([aviso.textContent, aviso.hidden], ['', false]);
});

test('esconder el error lo quita de la vista, aunque ya estuviera escondido', (t) => {
  const { f, aviso } = montar(t);
  mostrarError(f, 'Falló.');
  esconderError(f);
  const tras = aviso.hidden;
  esconderError(f);
  assert.deepEqual([tras, aviso.hidden], [true, true]);
});

test('los campos de una ventana son lo escrito en cada uno, por su nombre y sin recortar; sin campos, ninguno', (t) => {
  const { f, vacia } = montar(t);
  assert.deepEqual([camposDe(f), camposDe(vacia)], [{ motivo: 'Sin red', comment: ' Lleva dos días ' }, {}]);
});
