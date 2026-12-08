import { test } from 'node:test';
import assert from 'node:assert/strict';
import { camposDeResolver, textoDe } from '../ayudantes-campos.js';

test('lo que llega: los cuatro textos, el idioma y el paso; lo que falta, vacío, en español y en el paso 1; lo demás, fuera', () => {
  assert.deepEqual(camposDeResolver({ note: 'n', what: 'w', how: 'h', prevent: 'p', lang: 'en', step: '5' }), { note: 'n', what: 'w', how: 'h', prevent: 'p', lang: 'en', step: 5 });
  assert.deepEqual(camposDeResolver({ note: null }), { note: '', what: '', how: '', prevent: '', lang: 'es', step: 1 });
  assert.deepEqual(camposDeResolver({ lang: null, step: null, category: 'bug', extra: 'fuera' }), { note: '', what: '', how: '', prevent: '', lang: 'es', step: 1 });
});

for (const cuerpo of [null, [], 'texto', 7, { note: 5 }, { note: 0 }, { how: false }, { what: ['x'] }, { step: 0 }, { step: 6 }, { step: 'dos' }, { step: 1.5 }]) {
  test(`${JSON.stringify(cuerpo)} no es un borrador válido`, () => assert.throws(() => camposDeResolver(cuerpo), { status: 400, message: 'El borrador no es válido.' }));
}

for (const lang of ['fr', '', 'ES']) {
  test(`el idioma «${lang}» no está`, () => assert.throws(() => camposDeResolver({ lang }), { status: 400, message: 'Ese idioma no está.' }));
}

test('un texto de hasta 20.000 caracteres vale; con uno más, no', () => {
  assert.equal(textoDe('x'.repeat(20_000)).length, 20_000);
  assert.throws(() => camposDeResolver({ prevent: 'x'.repeat(20_001) }), { status: 400, message: 'Un texto pasa de 20.000 caracteres.' });
});
