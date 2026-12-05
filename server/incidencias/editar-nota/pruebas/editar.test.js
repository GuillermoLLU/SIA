import { test } from 'node:test';
import assert from 'node:assert/strict';
import { plataformaFalsa } from '../../compartido/pruebas/ayudantes.js';
import { QUIEN } from '../../compartido/pruebas/constantes.js';
import { editarNota } from '../ayudantes-editar.js';
import { guardarDespacio, notasDe } from './ayudantes.js';

test('edita la propia dentro de su plazo, con el texto limpio', async () => {
  const platform = plataformaFalsa({ platform_issue_notes: notasDe(), platform_edit_issue_note: null });
  assert.equal(await editarNota(platform, QUIEN, 'INC1', 4, '  Corregida.  '), null);
  assert.deepEqual(platform.llamadas, [['jwt-de-ana', 'platform_issue_notes', { p_issue: 'INC1' }], ['jwt-de-ana', 'platform_edit_issue_note', { p_note: 4, p_body: 'Corregida.' }]]);
});

for (const [nota, problema] of [[5, 'Una nota solo se puede editar durante las 24 horas siguientes a escribirla.'], [6, 'Solo puedes editar tus propias notas.'], [8, 'Esa nota ya no existe.']]) {
  test(`la nota ${nota} no se edita: ${problema}`, async () => {
    const platform = plataformaFalsa({ platform_issue_notes: notasDe() });
    assert.deepEqual([await editarNota(platform, QUIEN, 'INC1', nota, 'x'), platform.llamadas.length], [problema, 1]);
  });
}

test('acaba cuando la base ha guardado la edición', async () => {
  const guardadas = [];
  await editarNota(plataformaFalsa({ platform_issue_notes: notasDe(), platform_edit_issue_note: guardarDespacio(guardadas) }), QUIEN, 'INC1', 4, 'x');
  assert.deepEqual(guardadas, [{ p_note: 4, p_body: 'x' }]);
});
