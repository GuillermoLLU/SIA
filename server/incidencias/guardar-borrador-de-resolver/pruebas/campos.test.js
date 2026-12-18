import { test } from 'node:test';
import assert from 'node:assert/strict';
import { camposDeResolver, motivoDe, textoDe } from '../ayudantes-campos.js';

test('lo que llega: los cuatro textos, la categoría de cierre, el motivo de no analizarla, la que propuso SIA y su porqué, el idioma y el paso; lo que falta, vacío, sin categoría ni motivo, en español y en el paso 1', () => {
  assert.deepEqual(camposDeResolver({ note: 'n', what: 'w', how: 'h', prevent: 'p', category: 'NO ANALIZADA', unanalyzed: 'sin-logs', suggested: 'BBDD', why: 'Cae el DB2.', lang: 'en', step: '5' }), { note: 'n', what: 'w', how: 'h', prevent: 'p', category: 'NO ANALIZADA', unanalyzed: 'sin-logs', suggested: 'BBDD', why: 'Cae el DB2.', lang: 'en', step: 5 });
  assert.deepEqual(camposDeResolver({ note: null }), { note: '', what: '', how: '', prevent: '', category: '', unanalyzed: '', suggested: '', why: '', lang: 'es', step: 1 });
  assert.deepEqual(camposDeResolver({ lang: null, step: null, category: '', unanalyzed: '', extra: 'fuera' }), { note: '', what: '', how: '', prevent: '', category: '', unanalyzed: '', suggested: '', why: '', lang: 'es', step: 1 });
});

test('la categoría de cierre llega como texto, tal cual, o ninguna: si es de la lista del ticket se mira con la issue', () => {
  assert.deepEqual(['BUG DEL SISTEMA', 'otra', ' x ', '', undefined, null].map((category) => camposDeResolver({ category }).category), ['BUG DEL SISTEMA', 'otra', ' x ', '', '', '']);
});

for (const category of [7, 0, ['BUG DEL SISTEMA'], { id: 'BBDD' }, false]) {
  test(`la categoría ${JSON.stringify(category)} no es un borrador válido`, () => assert.throws(() => camposDeResolver({ category }), { status: 400, message: 'El borrador no es válido.' }));
}

test('el motivo de no analizarla es uno de los dos, tal cual, o ninguno', () => {
  assert.deepEqual(['sin-logs', 'sin-trazas', '', undefined].map((motivo) => motivoDe(motivo)), ['sin-logs', 'sin-trazas', '', '']);
});

for (const unanalyzed of ['otro', 'SIN-LOGS', ' sin-logs', 'sin-logs ', 7, 0, ['sin-logs'], { id: 'sin-logs' }, null, false]) {
  test(`el motivo ${JSON.stringify(unanalyzed)} no está en la lista`, () => assert.throws(() => camposDeResolver({ unanalyzed }), { status: 400, message: 'Ese motivo no está en la lista.' }));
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

for (const campo of ['suggested', 'why']) {
  for (const valor of [7, ['BBDD'], false]) {
    test(`${campo} ${JSON.stringify(valor)} no es un borrador válido`, () => assert.throws(() => camposDeResolver({ [campo]: valor }), { status: 400, message: 'El borrador no es válido.' }));
  }
  test(`${campo} de más de 20.000 caracteres no vale`, () => assert.throws(() => camposDeResolver({ [campo]: 'x'.repeat(20_001) }), { status: 400, message: 'Un texto pasa de 20.000 caracteres.' }));
}
