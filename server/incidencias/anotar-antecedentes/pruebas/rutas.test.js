import { test } from 'node:test';
import assert from 'node:assert/strict';
import { pedir } from '../../../shared/pruebas/ayudantes.js';
import { fotoCon, issue, plataformaFalsa, servirComo } from '../../compartido/pruebas/ayudantes.js';
import { rutaAnotarAntecedentes } from '../rutas.js';

const FOTO = [issue('INC1', { module: 'EWMS' }), issue('INC6', { module: 'EWMS', status: 'CLOSED', related: 'INC7', text: 'Sorter parado' }), issue('INC7', { module: 'EWMS', status: 'CLOSED' })];

test('deja la nota de antecedentes con las padres cerradas marcadas y da su id', async (t) => {
  const platform = plataformaFalsa({ platform_issue_links: [], platform_issue_claims: [], platform_add_issue_note: 9 });
  const url = await servirComo(t, rutaAnotarAntecedentes({ foto: fotoCon(t, FOTO), platform }));
  assert.deepEqual(await pedir(`${url}/INC1/recurrence/background`, 'POST', { parents: ['INC6'] }), { status: 200, body: { id: 9 } });
  assert.deepEqual(platform.llamadas.at(-1), ['jwt-de-ana', 'platform_add_issue_note', { p_issue: 'INC1', p_body: 'Antecedentes en Remedy: INC6 (Sorter parado).', p_visibility: 'internal', p_tag: 'ANTECEDENTES' }]);
});

test('sin marcar ninguna, deja que no hay antecedentes', async (t) => {
  const platform = plataformaFalsa({ platform_issue_links: [], platform_issue_claims: [], platform_add_issue_note: 9 });
  const url = await servirComo(t, rutaAnotarAntecedentes({ foto: fotoCon(t, FOTO), platform }));
  await pedir(`${url}/INC1/recurrence/background`, 'POST', { parents: [] });
  assert.equal(platform.llamadas.at(-1)[2].p_body, 'Sin antecedentes.');
});

for (const [caso, cuerpo] of [['una que no es antecedente', { parents: ['INC7'] }], ['un cuerpo vacío', 'null']]) {
  test(`${caso}: lo dice y no anota`, async (t) => {
    const platform = plataformaFalsa({ platform_issue_links: [], platform_issue_claims: [] });
    const url = await servirComo(t, rutaAnotarAntecedentes({ foto: fotoCon(t, FOTO), platform }));
    assert.deepEqual([await pedir(`${url}/INC1/recurrence/background`, 'POST', cuerpo), platform.llamadas.map(([, funcion]) => funcion)], [{ status: 400, body: { error: 'Una de las marcadas ya no es un antecedente: vuelve a buscar.' } }, ['platform_issue_links', 'platform_issue_claims']]);
  });
}

for (const [caso, ruta, cuerpo, respuesta] of [
  ['una que no es una issue', 'abc', {}, { status: 404, body: { error: 'No existe.' } }],
  ['una que no está en la foto', 'INC9', {}, { status: 404, body: { error: 'Esa incidencia ya no está en la foto.' } }],
  ['un cuerpo que no es JSON', 'INC1', '{', { status: 400, body: { error: 'Lo enviado no es JSON válido.' } }],
]) {
  test(`${caso}: no llega a la base`, async (t) => {
    const platform = plataformaFalsa();
    const url = await servirComo(t, rutaAnotarAntecedentes({ foto: fotoCon(t, FOTO), platform }));
    assert.deepEqual([await pedir(`${url}/${ruta}/recurrence/background`, 'POST', cuerpo), platform.llamadas], [respuesta, []]);
  });
}
