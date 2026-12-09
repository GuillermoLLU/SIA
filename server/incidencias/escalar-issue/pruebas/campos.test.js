import { test } from 'node:test';
import assert from 'node:assert/strict';
import { camposDeEscalar, textoDe } from '../ayudantes-campos.js';

test('lo que escribe el técnico: el modo, sus textos y el paso; lo que falta, vacío, escalar y el paso 1', () => {
  assert.deepEqual(camposDeEscalar({ dest: 'era', step: '6', mins: 'form,logs', extra: 'x' }), { mode: 'escalate', dest: 'era', destOther: '', linked: '', linkedOther: '', reason: '', jiraPriority: '', sent: '', mins: 'form,logs', comment: '', target: '', jiraFound: '', level: '', step: 6 });
  assert.deepEqual(camposDeEscalar({ mode: 'link', linked: null, step: null }), { mode: 'link', dest: '', destOther: '', linked: '', linkedOther: '', reason: '', jiraPriority: '', sent: '', mins: '', comment: '', target: '', jiraFound: '', level: '', step: 1 });
  assert.equal(camposDeEscalar({ mode: null }).mode, 'escalate');
});

for (const cuerpo of [null, [], 'texto', { mode: 'otro' }, { mode: '' }, { reason: 0 }, { step: '7' }, { step: 0 }, { reason: 7 }, { mins: ['form'] }]) {
  test(`${JSON.stringify(cuerpo)} no es un borrador válido`, () => assert.throws(() => camposDeEscalar(cuerpo), { status: 400, message: 'El borrador no es válido.' }));
}

test('un texto de hasta 20.000 caracteres vale; con uno más, no', () => {
  assert.equal(textoDe('x'.repeat(20_000)).length, 20_000);
  assert.throws(() => camposDeEscalar({ comment: 'x'.repeat(20_001) }), { status: 400, message: 'Un texto pasa de 20.000 caracteres.' });
});
