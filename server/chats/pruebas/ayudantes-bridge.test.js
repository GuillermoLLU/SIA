import { test } from 'node:test';
import assert from 'node:assert/strict';
import { leer, porQueNo } from '../ayudantes-bridge.js';

for (const [raro, leido] of [['{"type":"say","text":"hola"}', { type: 'say', text: 'hola' }], ['{}', {}], ['{', {}], ['', {}], ['null', {}], ['[]', []]]) {
  test(`de «${raro}» lee ${JSON.stringify(leido)}`, () => assert.deepEqual(leer(Buffer.from(raro)), leido));
}

for (const raro of ['7', '"texto"', 'true']) {
  test(`«${raro}» no trae ningún tipo`, () => assert.equal(leer(Buffer.from(raro)).type, undefined));
}

test('sin sesión de Copilot, lleva a iniciarla', () => {
  assert.deepEqual(porQueNo(Object.assign(new Error('da igual'), { sinSesion: true })), { type: 'error', message: 'Copilot no tiene sesión iniciada. Entra con tu cuenta en Configuración → Proveedores IA.', auth: 'copilot' });
});

for (const [caso, error] of [['cualquiera', new Error('se ha cerrado')], ['con la sesión puesta', Object.assign(new Error('se ha cerrado'), { sinSesion: false })]]) {
  test(`un error ${caso} dice su motivo`, () => {
    assert.deepEqual(porQueNo(error), { type: 'error', message: 'Copilot no arrancó: se ha cerrado. Comprueba su sesión en Configuración → Proveedores IA y, si es una versión antigua, actualízalo con «copilot update».' });
  });
}

test('un error sin motivo se dice igual', () => assert.equal(porQueNo(new Error('')).message, 'Copilot no arrancó: . Comprueba su sesión en Configuración → Proveedores IA y, si es una versión antigua, actualízalo con «copilot update».'));
