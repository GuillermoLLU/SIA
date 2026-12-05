import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mensajeDe } from '../mensaje.js';
import { EN_WINDOWS, PNG } from './constantes.js';

test('lo escrito va en cola', () => {
  assert.deepEqual(mensajeDe({ sessionId: 's', enTurno: false }, 'hola', null, []), { sessionId: 's', prompt: 'hola', mode: 'enqueue' });
});

test('con un turno en marcha, entra en él', () => assert.equal(mensajeDe({ sessionId: 's', enTurno: true }, 'hola', null, []).mode, 'immediate'));

test('lo que se ve puede ser otra cosa', () => {
  assert.deepEqual(mensajeDe({ sessionId: 's', enTurno: false }, 'datos', 'Vamos con INC1', []), { sessionId: 's', prompt: 'datos', mode: 'enqueue', displayPrompt: 'Vamos con INC1' });
});

test('una imagen va dentro, sin su ruta en lo que lee Copilot', () => {
  assert.deepEqual(mensajeDe({ sessionId: 's', enTurno: false }, `mira ${PNG.ruta} y ${PNG.ruta}`, null, [PNG]), {
    sessionId: 's',
    prompt: 'mira [imagen adjunta: 1-foto.png] y [imagen adjunta: 1-foto.png]',
    mode: 'enqueue',
    displayPrompt: `mira ${PNG.ruta} y ${PNG.ruta}`,
    attachments: [{ type: 'blob', data: 'UE5HIQ==', mimeType: 'image/png', displayName: '1-foto.png' }],
  });
});

test('una imagen y lo que se ve aparte', () => assert.equal(mensajeDe({ sessionId: 's' }, PNG.ruta, 'visto', [PNG]).displayPrompt, 'visto'));

for (const visible of ['', null, undefined]) {
  test(`si lo que se ve es ${JSON.stringify(visible)}, lo escrito`, () => assert.equal(mensajeDe({ sessionId: 's' }, PNG.ruta, visible, [PNG]).displayPrompt, PNG.ruta));
}

test('varias imágenes, también de Windows', () => {
  const { prompt, attachments } = mensajeDe({ sessionId: 's' }, `${PNG.ruta}\n${EN_WINDOWS.ruta}`, null, [PNG, EN_WINDOWS]);
  assert.equal(prompt, '[imagen adjunta: 1-foto.png]\n[imagen adjunta: 2-foto.JPG]');
  assert.deepEqual(attachments.map(({ mimeType, displayName }) => [mimeType, displayName]), [['image/png', '1-foto.png'], ['image/jpeg', '2-foto.JPG']]);
});

test('un nombre con $& se escribe tal cual', () => {
  assert.equal(mensajeDe({ sessionId: 's' }, '/a/$&.png', null, [{ ruta: '/a/$&.png', datos: Buffer.from('x') }]).prompt, '[imagen adjunta: $&.png]');
});

for (const [extension, mimeType] of [['png', 'image/png'], ['jpg', 'image/jpeg'], ['jpeg', 'image/jpeg'], ['gif', 'image/gif'], ['webp', 'image/webp']]) {
  test(`una imagen .${extension} es ${mimeType}`, () => {
    assert.equal(mensajeDe({ sessionId: 's' }, '', null, [{ ruta: `/a.${extension}`, datos: Buffer.from('x') }]).attachments[0].mimeType, mimeType);
  });
}
