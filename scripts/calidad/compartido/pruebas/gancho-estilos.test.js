import { test } from 'node:test';
import assert from 'node:assert/strict';
import { load } from '../gancho-estilos.js';

test('una hoja de estilos se carga como un módulo vacío, sin seguir la cadena', () => {
  const siguiente = () => assert.fail('no debe seguir');
  assert.deepEqual(load('file:///proyecto/vista.css', {}, siguiente), { format: 'module', source: '', shortCircuit: true });
});

test('el resto sigue la cadena de carga tal cual', () => {
  const contexto = { format: 'module' };
  const recibido = [];
  const siguiente = (...argumentos) => { recibido.push(argumentos); return 'cargado'; };
  assert.equal(load('file:///proyecto/vista.js', contexto, siguiente), 'cargado');
  assert.deepEqual(recibido, [['file:///proyecto/vista.js', contexto]]);
});

test('solo cuenta la extensión del final', () => {
  const siguiente = () => 'cargado';
  assert.equal(load('file:///proyecto/a.css.js', {}, siguiente), 'cargado');
});
