import { test } from 'node:test';
import assert from 'node:assert/strict';
import { pedir } from '../../../shared/pruebas/ayudantes.js';
import { plataformaFalsa, servirComo } from '../../compartido/pruebas/ayudantes.js';
import { rutaAnotarVarias } from '../rutas.js';
import { esperarA, lenta, pedirYCortar } from './ayudantes.js';
import { NOTA } from './constantes.js';

test('deja la nota interna, sin espacios alrededor, en cada una, una vez y en orden', async (t) => {
  const platform = plataformaFalsa({ platform_add_issue_note: 'n1' });
  const url = await servirComo(t, rutaAnotarVarias(platform));
  assert.deepEqual(await pedir(`${url}/notes`, 'POST', { ids: ['INC1', 'INC2', 'INC1'], body: `  ${NOTA}  ` }), { status: 200, body: { results: [{ id: 'INC1' }, { id: 'INC2' }] } });
  assert.deepEqual(platform.llamadas, [
    ['jwt-de-ana', 'platform_add_issue_note', { p_issue: 'INC1', p_body: NOTA, p_visibility: 'internal', p_tag: null }],
    ['jwt-de-ana', 'platform_add_issue_note', { p_issue: 'INC2', p_body: NOTA, p_visibility: 'internal', p_tag: null }],
  ]);
});

test('si la base no deja anotar alguna, sigue con las demás y dice el motivo de esa', async (t) => {
  const platform = plataformaFalsa({ platform_add_issue_note: ({ p_issue: id }) => (id === 'INC1' ? Promise.reject(new Error('Solo puedes anotar tus incidencias.')) : 'n2') });
  const url = await servirComo(t, rutaAnotarVarias(platform));
  assert.deepEqual(await pedir(`${url}/notes`, 'POST', { ids: ['INC1', 'INC2'], body: NOTA }), { status: 200, body: { results: [{ id: 'INC1', error: 'Solo puedes anotar tus incidencias.' }, { id: 'INC2' }] } });
});

test('si quien pide se va a mitad (recarga la página), las anota todas igualmente', async (t) => {
  const platform = plataformaFalsa({ platform_add_issue_note: lenta('n1') });
  const url = await servirComo(t, rutaAnotarVarias(platform));
  const corte = await pedirYCortar(`${url}/notes`, { ids: ['INC1', 'INC2', 'INC3'], body: NOTA }, () => platform.llamadas.length === 1);
  await esperarA(() => platform.llamadas.length === 3);
  assert.deepEqual([corte, platform.llamadas.map(([, , { p_issue: id }]) => id)], ['AbortError', ['INC1', 'INC2', 'INC3']]);
});

for (const [caso, cuerpo, respuesta] of [
  ['sin issues', { ids: [], body: 'x' }, { status: 400, body: { error: 'Marca al menos una issue.' } }],
  ['con algo que no es una issue', { ids: ['abc'], body: 'x' }, { status: 400, body: { error: 'Alguna de las marcadas no es una issue.' } }],
  ['sin nota', { ids: ['INC1'], body: '  ' }, { status: 400, body: { error: 'Escribe la nota.' } }],
  ['con un cuerpo vacío', 'null', { status: 400, body: { error: 'Marca al menos una issue.' } }],
  ['con un cuerpo que no es JSON', '{', { status: 400, body: { error: 'Lo enviado no es JSON válido.' } }],
]) {
  test(`${caso}, no llega a la base`, async (t) => {
    const platform = plataformaFalsa();
    const url = await servirComo(t, rutaAnotarVarias(platform));
    assert.deepEqual([await pedir(`${url}/notes`, 'POST', cuerpo), platform.llamadas], [respuesta, []]);
  });
}
