import { test } from 'node:test';
import assert from 'node:assert/strict';
import { motivoDe } from '../motivo.js';

for (const [mensaje, motivo] of [['spawn copilot ENOENT', 'Copilot no está instalado en este ordenador.'], ['ENOENT: no such file', 'Copilot no está instalado en este ordenador.'], ['', ''], ['a', 'a'], ['x'.repeat(300), 'x'.repeat(300)], ['x'.repeat(301), 'x'.repeat(300)]]) {
  test(`«${mensaje.slice(0, 30)}» (${mensaje.length}) se dice «${motivo.slice(0, 30)}»`, () => assert.equal(motivoDe(new Error(mensaje)), motivo));
}
