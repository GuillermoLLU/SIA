import { test } from 'node:test';
import assert from 'node:assert/strict';
import { callReady, callNote } from './call.js';
import { callOf, isPhone } from './notes.js';

test('un teléfono: cinco cifras o más, con prefijo, espacios o extensión', () => {
  for (const ok of ['+90 212 555 0143', '05379549605', '49890x3', '+52 (221) 410-9146']) assert.equal(isPhone(ok), true, ok);
  for (const ko of ['', '123', 'llamar', '+34 6OO']) assert.equal(isPhone(ko), false, ko);
});

test('qué se puede guardar: atendida, con teléfono y lo hablado; sin respuesta, con el teléfono', () => {
  assert.deepEqual(callReady({ phone: '+34 600 000 000', comment: 'Confirma que ya va.' }), { answered: true, noAnswer: true });
  assert.deepEqual(callReady({ phone: '+34 600 000 000', comment: '  ' }), { answered: false, noAnswer: true });
  assert.deepEqual(callReady({ phone: '12', comment: 'algo' }), { answered: false, noAnswer: false });
  assert.deepEqual(callReady(), { answered: false, noAnswer: false });
});

test('la nota que la registra: interna, con su etiqueta de llamada y el teléfono delante (Seguimiento la pinta como llamada)', () => {
  const ok = callNote({ phone: ' +34 600 000 000 ', comment: ' Confirma que ya escanean. ', answered: true });
  assert.deepEqual(ok, { body: '+34 600 000 000 Confirma que ya escanean.', tag: 'CALLOK', visibility: 'internal' });
  const ko = callNote({ phone: '+34 600 000 000', answered: false });
  assert.deepEqual(ko, { body: '+34 600 000 000 Intentamos contactar con el centro y no responden.', tag: 'CALLKO', visibility: 'internal' }, 'sin respuesta: lo que escribiría el técnico');
  assert.equal(callNote({ phone: '+34 600 000 000', comment: 'Buzón de voz, dejo mensaje.', answered: false }).body, '+34 600 000 000 Buzón de voz, dejo mensaje.');
  assert.deepEqual(callOf({ kind: 'note', text: ok.body, tag: ok.tag }), { answered: true, phone: '+34 600 000 000', said: 'Confirma que ya escanean.' });
  assert.deepEqual(callOf({ kind: 'note', text: ko.body, tag: ko.tag }), { answered: false, phone: '+34 600 000 000', said: 'Intentamos contactar con el centro y no responden.' });
});
