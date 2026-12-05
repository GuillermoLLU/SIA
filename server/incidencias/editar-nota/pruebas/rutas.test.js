import { test } from 'node:test';
import assert from 'node:assert/strict';
import { pedir } from '../../../shared/pruebas/ayudantes.js';
import { plataformaFalsa, servirComo } from '../../compartido/pruebas/ayudantes.js';
import { rutaEditarNota } from '../rutas.js';
import { notasDe } from './ayudantes.js';

test('edita la propia dentro de su plazo, con el texto limpio', async (t) => {
  t.mock.timers.enable({ apis: ['Date'], now: new Date('2026-10-29T12:00:00Z') });
  const platform = plataformaFalsa({ platform_issue_notes: notasDe(), platform_edit_issue_note: null });
  const url = await servirComo(t, rutaEditarNota(platform));
  assert.deepEqual(await pedir(`${url}/INC1/notes/5`, 'PUT', { body: '  Corregida.  ' }), { status: 200, body: { ok: true } });
  assert.deepEqual(platform.llamadas, [['jwt-de-ana', 'platform_issue_notes', { p_issue: 'INC1' }], ['jwt-de-ana', 'platform_edit_issue_note', { p_note: 5, p_body: 'Corregida.' }]]);
});

for (const [caso, nota, error] of [['la de otro', '6', 'Solo puedes editar tus propias notas.'], ['una pasadas 24 horas', '7', 'Una nota solo se puede editar durante las 24 horas siguientes a escribirla.'], ['una que ya no está', '8', 'Esa nota ya no existe.']]) {
  test(`${caso} no se edita`, async (t) => {
    t.mock.timers.enable({ apis: ['Date'], now: new Date('2026-10-29T12:00:00Z') });
    const platform = plataformaFalsa({ platform_issue_notes: notasDe() });
    const url = await servirComo(t, rutaEditarNota(platform));
    assert.deepEqual(await pedir(`${url}/INC1/notes/${nota}`, 'PUT', { body: 'x' }), { status: 403, body: { error } });
    assert.equal(platform.llamadas.length, 1);
  });
}

for (const [caso, ruta, cuerpo, respuesta] of [
  ['una que no es una issue', 'x/notes/5', { body: 'x' }, { status: 404, body: { error: 'No existe.' } }],
  ['la nota 0', 'INC1/notes/0', { body: 'x' }, { status: 404, body: { error: 'Esa nota no existe.' } }],
  ['una nota que no es un número', 'INC1/notes/abc', { body: 'x' }, { status: 404, body: { error: 'Esa nota no existe.' } }],
  ['sin texto', 'INC1/notes/5', { body: '   ' }, { status: 400, body: { error: 'Escribe la nota.' } }],
  ['con un cuerpo vacío', 'INC1/notes/5', 'null', { status: 400, body: { error: 'Escribe la nota.' } }],
  ['con un cuerpo que no es JSON', 'INC1/notes/5', '{', { status: 400, body: { error: 'Lo enviado no es JSON válido.' } }],
]) {
  test(`${caso}, no llega a la base`, async (t) => {
    const platform = plataformaFalsa();
    const url = await servirComo(t, rutaEditarNota(platform));
    assert.deepEqual([await pedir(`${url}/${ruta}`, 'PUT', cuerpo), platform.llamadas], [respuesta, []]);
  });
}

test('si la base no responde, lo dice', async (t) => {
  const url = await servirComo(t, rutaEditarNota(plataformaFalsa({ platform_issue_notes: () => Promise.reject(Object.assign(new Error('Sin conexión.'), { status: 503 })) })));
  assert.deepEqual(await pedir(`${url}/INC1/notes/5`, 'PUT', { body: 'x' }), { status: 503, body: { error: 'Sin conexión.' } });
});
