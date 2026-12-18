import { test } from 'node:test';
import assert from 'node:assert/strict';
import { pideSalir } from '../ayudantes.js';

for (const [leido, pide] of [['salir\n', true], ['salir', true], ['  salir  \r\n', true], ['hola\nsalir\n', true], ['', false], ['sal', false], ['salirx\n', false], ['no salir\n', false], ['SALIR\n', false]]) {
  test(`${JSON.stringify(leido)}: ${pide ? 'pide' : 'no pide'} salir`, () => assert.equal(pideSalir(leido), pide));
}
