import { test } from 'node:test';
import assert from 'node:assert/strict';
import { HOJA_VACIA, REGISTRO } from '../constantes.js';
import { ganchosConM1, siguienteResuelve } from './ayudantes.js';
import { FUENTE_M1, MARCA_M1, URL_M1 } from './constantes.js';

test('sin quien importa, deja la dirección como está', () => {
  assert.deepEqual(ganchosConM1().resolve('./a.js', {}, siguienteResuelve('file:///p/a.js')), { url: 'file:///p/a.js', format: 'module' });
});

test('si quien importa no lleva marca, deja la dirección como está', () => {
  assert.deepEqual(ganchosConM1().resolve('./a.js', { parentURL: 'file:///p/t.js' }, siguienteResuelve('file:///p/a.js')), { url: 'file:///p/a.js', format: 'module' });
});

test('la marca de quien importa pasa a lo que importa del proyecto', () => {
  assert.deepEqual(ganchosConM1().resolve('./a.js', { parentURL: `file:///p/t.js?${MARCA_M1}` }, siguienteResuelve('file:///p/a.js')), { url: `file:///p/a.js?${MARCA_M1}`, format: 'module' });
});

for (const url of ['node:fs', 'data:text/javascript,file:', 'file:///p/node_modules/x/a.js']) {
  test(`lo que no es del proyecto no lleva marca: ${url}`, () => {
    assert.deepEqual(ganchosConM1().resolve('x', { parentURL: `file:///p/t.js?${MARCA_M1}` }, siguienteResuelve(url)), { url, format: 'module' });
  });
}

test('una unitaria con marca apunta sus casos en el registro en vez de lanzarlos', () => {
  assert.deepEqual(ganchosConM1().resolve('node:test', { parentURL: `file:///p/t.js?${MARCA_M1}` }, siguienteResuelve('node:test')), { url: `${REGISTRO}?${MARCA_M1}`, format: 'module', shortCircuit: true });
});

test('el registro toma de node:test el de verdad, para dar su mock', () => {
  assert.deepEqual(ganchosConM1().resolve('node:test', { parentURL: `${REGISTRO}?${MARCA_M1}` }, siguienteResuelve('node:test')), { url: 'node:test', format: 'module' });
});

test('el fichero mutado se carga con su cambio', () => {
  assert.deepEqual(ganchosConM1().load(`${URL_M1}?${MARCA_M1}`, {}, () => 'original'), { format: 'module', source: FUENTE_M1, shortCircuit: true });
});

for (const url of [URL_M1, `${URL_M1}?mutante=otra`, `file:///p/otro.js?${MARCA_M1}`, 'node:fs']) {
  test(`lo demás se carga como está: ${url}`, () => {
    assert.equal(ganchosConM1().load(url, {}, () => 'original'), 'original');
  });
}

for (const url of ['file:///p/estilos.css', `file:///p/estilos.css?${MARCA_M1}`]) {
  test(`una hoja de estilos se carga vacía, como en las unitarias: ${url}`, () => {
    assert.equal(ganchosConM1().load(url, {}, () => 'original'), HOJA_VACIA);
  });
}

test('lo que solo lleva .css en su nombre no es una hoja de estilos', () => {
  assert.equal(ganchosConM1().load('file:///p/estilos.css.js', {}, () => 'original'), 'original');
});
