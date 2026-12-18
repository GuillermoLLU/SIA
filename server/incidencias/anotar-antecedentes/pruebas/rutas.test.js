import { test } from 'node:test';
import assert from 'node:assert/strict';
import { pedir } from '../../../shared/pruebas/ayudantes.js';
import { fotoCon, issue, plataformaFalsa, servirComo } from '../../compartido/pruebas/ayudantes.js';
import { ANA } from '../../compartido/pruebas/constantes.js';
import { rutaAnotarAntecedentes } from '../rutas.js';

const FOTO = [issue('INC1', { module: 'EWMS' }), issue('INC2', { module: 'EWMS', related: 'INC1' }), issue('INC3', { module: 'EWMS' }), issue('INC6', { module: 'EWMS', status: 'CLOSED', related: 'INC7', text: 'Sorter parado' }), issue('INC7', { module: 'EWMS', status: 'CLOSED' })];
const MIAS = ['INC1', 'INC3'].map((id) => ({ issue_id: id, user_id: ANA.id, user_name: ANA.name }));
const nota = (id, texto) => ['jwt-de-ana', 'platform_add_issue_note', { p_issue: id, p_body: texto, p_visibility: 'internal', p_tag: 'ANTECEDENTES' }];

test('en un grupo de Remedy: la nota va a todas sus incidencias y da la familia', async (t) => {
  const platform = plataformaFalsa({ platform_issue_claims: MIAS });
  const url = await servirComo(t, rutaAnotarAntecedentes({ foto: fotoCon(t, FOTO), platform }));
  const { status, body } = await pedir(`${url}/INC1/recurrence/background`, 'POST', { parents: ['INC6'] });
  assert.deepEqual([status, body.family.parent.id], [200, 'INC2']);
  assert.deepEqual(platform.llamadas.slice(1), [nota('INC2', 'Antecedentes en Remedy: INC6 (Sorter parado).'), nota('INC1', 'Antecedentes en Remedy: INC6 (Sorter parado).')]);
});

test('sola y sin marcar ninguna: la nota dice que no hay antecedentes y solo va a ella', async (t) => {
  const platform = plataformaFalsa({ platform_issue_claims: MIAS });
  const url = await servirComo(t, rutaAnotarAntecedentes({ foto: fotoCon(t, FOTO), platform }));
  assert.deepEqual(await pedir(`${url}/INC3/recurrence/background`, 'POST', { parents: [] }), { status: 200, body: { family: null } });
  assert.deepEqual(platform.llamadas.slice(1), [nota('INC3', 'Sin antecedentes.')]);
});

test('una issue que no es suya: no anota', async (t) => {
  const platform = plataformaFalsa({ platform_issue_claims: [] });
  const url = await servirComo(t, rutaAnotarAntecedentes({ foto: fotoCon(t, FOTO), platform }));
  assert.deepEqual([await pedir(`${url}/INC1/recurrence/background`, 'POST', { parents: [] }), platform.llamadas.length], [{ status: 403, body: { error: 'Esa issue no es tuya.' } }, 1]);
});

for (const [caso, cuerpo] of [['una abierta, que no es antecedente', { parents: ['INC2'] }], ['un cuerpo vacío', 'null']]) {
  test(`${caso}: lo dice y no anota`, async (t) => {
    const platform = plataformaFalsa({ platform_issue_claims: MIAS });
    const url = await servirComo(t, rutaAnotarAntecedentes({ foto: fotoCon(t, FOTO), platform }));
    assert.deepEqual([await pedir(`${url}/INC1/recurrence/background`, 'POST', cuerpo), platform.llamadas.map(([, funcion]) => funcion)], [{ status: 400, body: { error: 'Una de las marcadas ya no es un antecedente: vuelve a buscar.' } }, ['platform_issue_claims']]);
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
  const platform = plataformaFalsa({ platform_issue_claims: MIAS, platform_add_issue_note: () => Promise.reject(Object.assign(new Error('La nota necesita texto, hasta 4.000 caracteres.'), { status: 400 })) });
  const url = await servirComo(t, rutaAnotarAntecedentes({ foto: fotoCon(t, FOTO), platform }));
  assert.deepEqual(await pedir(`${url}/INC1/recurrence/background`, 'POST', { parents: [] }), { status: 400, body: { error: 'La nota necesita texto, hasta 4.000 caracteres.' } });
});
