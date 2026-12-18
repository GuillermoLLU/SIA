import { test } from 'node:test';
import assert from 'node:assert/strict';
import { camposDeResolver, categoriaDe, textoDe } from '../ayudantes-campos.js';

test('lo que llega: los cuatro textos, la categoría de cierre, el idioma y el paso; lo que falta, vacío, sin categoría, en español y en el paso 1', () => {
  assert.deepEqual(camposDeResolver({ note: 'n', what: 'w', how: 'h', prevent: 'p', category: 'bug', lang: 'en', step: '5' }), { note: 'n', what: 'w', how: 'h', prevent: 'p', category: 'bug', lang: 'en', step: 5 });
  assert.deepEqual(camposDeResolver({ note: null }), { note: '', what: '', how: '', prevent: '', category: '', lang: 'es', step: 1 });
  assert.deepEqual(camposDeResolver({ lang: null, step: null, category: '', extra: 'fuera' }), { note: '', what: '', how: '', prevent: '', category: '', lang: 'es', step: 1 });
});

test('la categoría de cierre es una de la lista, tal cual, o ninguna', () => {
  assert.deepEqual(['bug', 'operativa', 'usuarios', '', undefined].map((categoria) => categoriaDe(categoria)), ['bug', 'operativa', 'usuarios', '', '']);
});

for (const category of ['otra', 'BUG', 'Bug del sistema', ' bug', 'bug ', 7, 0, ['bug'], { id: 'bug' }, null, false]) {
  test(`la categoría ${JSON.stringify(category)} no está en la lista`, () => assert.throws(() => camposDeResolver({ category }), { status: 400, message: 'Esa categoría no está en la lista.' }));
}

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
