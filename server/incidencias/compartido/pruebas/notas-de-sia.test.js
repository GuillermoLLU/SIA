import { test } from 'node:test';
import assert from 'node:assert/strict';
import { comoNotaDeRemedy, esDelMetodo } from '../ayudantes-notas-de-sia.js';
import { juntarNotas } from '../notas-de-sia.js';

const nota = (cambios = {}) => ({ tag: 'RECURRENCIA', body: 'Grupo de INC2', visibility: 'internal', author_name: 'Elena', created_at: '2026-12-16T09:05:30.000Z', ...cambios });

for (const [caso, cambios, cuenta] of [
  ['una del método interna', {}, true],
  ['una del método pública', { visibility: 'public' }, true],
  ['una del método con la etiqueta con tilde', { tag: 'ANÁLISIS' }, true],
  ['una privada', { visibility: 'private' }, false],
  ['una sin etiqueta', { tag: null }, false],
  ['una con la etiqueta vacía', { tag: '' }, false],
  ['una con una etiqueta que no es del método', { tag: 'CALLOK' }, false],
]) {
  test(`${caso}: ${cuenta ? 'cuenta' : 'no cuenta'} como nota del método`, () => assert.equal(esDelMetodo(nota(cambios)), cuenta));
}

test('una nota de SIA, como una de Remedy: al minuto en hora de Madrid, su autor y su texto con la etiqueta', () => {
  assert.deepEqual([comoNotaDeRemedy(nota()), comoNotaDeRemedy(nota({ created_at: '2026-07-01T22:59:00.000Z', body: '' }))], [
    { at: '2026-12-16 10:05', who: 'Elena', text: '[RECURRENCIA] Grupo de INC2' },
    { at: '2026-07-02 00:59', who: 'Elena', text: '[RECURRENCIA] ' },
  ]);
});

test('las de Remedy y las del método de SIA, juntas y por hora; las demás de SIA se quedan fuera', () => {
  const remedy = [{ at: '2026-12-16 09:00', who: 'ANA', text: '[ANALISIS] Primero' }, { at: '2026-12-16 11:00', who: 'ANA', text: 'Suelta' }];
  assert.deepEqual(juntarNotas(remedy, [nota(), nota({ tag: 'CALLOK' }), nota({ tag: 'ANTECEDENTES', created_at: '2026-12-16T07:30:00.000Z', body: 'Sin antecedentes.' })]), [
    { at: '2026-12-16 08:30', who: 'Elena', text: '[ANTECEDENTES] Sin antecedentes.' },
    { at: '2026-12-16 09:00', who: 'ANA', text: '[ANALISIS] Primero' },
    { at: '2026-12-16 10:05', who: 'Elena', text: '[RECURRENCIA] Grupo de INC2' },
    { at: '2026-12-16 11:00', who: 'ANA', text: 'Suelta' },
  ]);
});

test('sin notas en ninguno de los dos, ninguna; con solo unas, esas', () => {
  assert.deepEqual([juntarNotas([], []), juntarNotas([], [nota()]).length, juntarNotas([{ at: '2026-12-16 09:00', who: 'ANA', text: 'x' }], []).length], [[], 1, 1]);
});
