import { test } from 'node:test';
import assert from 'node:assert/strict';
import { pedir } from '../../../shared/pruebas/ayudantes.js';
import { fotoCon, issue, plataformaFalsa, servirComo } from '../../compartido/pruebas/ayudantes.js';
import { rutaAnotarAntecedentes } from '../rutas.js';

const FOTO = [issue('INC1', { module: 'EWMS' }), issue('INC2', { module: 'EWMS' }), issue('INC6', { module: 'EWMS', status: 'CLOSED', related: 'INC7', text: 'Sorter parado' }), issue('INC7', { module: 'EWMS', status: 'CLOSED' })];

test('en un grupo: la nota va a todas sus incidencias, el antecedente queda en su padre y da la familia con él', async (t) => {
  const antecedentes = [[], [{ owner_id: 'INC2', background_id: 'INC6' }]];
  const platform = plataformaFalsa({ platform_issue_links: [{ parent_id: 'INC2', child_id: 'INC1' }], platform_issue_claims: [], platform_issue_backgrounds: () => antecedentes.shift(), platform_record_background: null });
  const url = await servirComo(t, rutaAnotarAntecedentes({ foto: fotoCon(t, FOTO), platform }));
  const { status, body } = await pedir(`${url}/INC1/recurrence/background`, 'POST', { parents: ['INC6'] });
  assert.deepEqual([status, body.family.parent.id, body.family.backgrounds.map(({ id }) => id)], [200, 'INC2', ['INC6']]);
  assert.deepEqual(platform.llamadas.find(([, funcion]) => funcion === 'platform_record_background'), ['jwt-de-ana', 'platform_record_background', { p_issue: 'INC1', p_owner: 'INC2', p_members: ['INC2', 'INC1'], p_body: 'Antecedentes en Remedy: INC6 (Sorter parado).', p_backgrounds: ['INC6'] }]);
});

test('sola y sin marcar ninguna: la nota dice que no hay antecedentes y solo va a ella', async (t) => {
  const platform = plataformaFalsa({ platform_issue_links: [], platform_issue_claims: [], platform_issue_backgrounds: [], platform_record_background: null });
  const url = await servirComo(t, rutaAnotarAntecedentes({ foto: fotoCon(t, FOTO), platform }));
  assert.deepEqual(await pedir(`${url}/INC1/recurrence/background`, 'POST', { parents: [] }), { status: 200, body: { family: null } });
  assert.deepEqual(platform.llamadas.find(([, funcion]) => funcion === 'platform_record_background')[2], { p_issue: 'INC1', p_owner: 'INC1', p_members: ['INC1'], p_body: 'Sin antecedentes.', p_backgrounds: [] });
});

for (const [caso, cuerpo] of [['una abierta, que no es antecedente', { parents: ['INC2'] }], ['un cuerpo vacío', 'null']]) {
  test(`${caso}: lo dice y no anota`, async (t) => {
    const platform = plataformaFalsa({ platform_issue_links: [], platform_issue_claims: [], platform_issue_backgrounds: [] });
    const url = await servirComo(t, rutaAnotarAntecedentes({ foto: fotoCon(t, FOTO), platform }));
    assert.deepEqual([await pedir(`${url}/INC1/recurrence/background`, 'POST', cuerpo), platform.llamadas.map(([, funcion]) => funcion)], [{ status: 400, body: { error: 'Una de las marcadas ya no es un antecedente: vuelve a buscar.' } }, ['platform_issue_links', 'platform_issue_claims', 'platform_issue_backgrounds']]);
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

test('si la base no la deja, dice por qué', async (t) => {
  const platform = plataformaFalsa({ platform_issue_links: [], platform_issue_claims: [], platform_issue_backgrounds: [], platform_record_background: () => Promise.reject(Object.assign(new Error('Esa issue no es tuya.'), { status: 403 })) });
  const url = await servirComo(t, rutaAnotarAntecedentes({ foto: fotoCon(t, FOTO), platform }));
  assert.deepEqual(await pedir(`${url}/INC1/recurrence/background`, 'POST', { parents: [] }), { status: 403, body: { error: 'Esa issue no es tuya.' } });
});
