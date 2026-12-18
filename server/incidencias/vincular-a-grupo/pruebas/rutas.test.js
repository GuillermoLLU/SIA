import { test } from 'node:test';
import assert from 'node:assert/strict';
import { pedir } from '../../../shared/pruebas/ayudantes.js';
import { fotoCon, issue, plataformaFalsa, servirComo } from '../../compartido/pruebas/ayudantes.js';
import { ANA, LUIS } from '../../compartido/pruebas/constantes.js';
import { rutaVincularAGrupo } from '../rutas.js';

const FOTO = [issue('INC1', { module: 'EWMS' }), issue('INC2', { module: 'EWMS', related: 'INC3', vendorTicket: 'TEC: SGAEWMSAP-7', worklog: [{ text: '[ANTECEDENTES] Pasó en 2025' }] }), issue('INC3', { module: 'EWMS' }), issue('INC4', { module: 'EWMS' })];
const MIA = { issue_id: 'INC1', user_id: ANA.id, user_name: ANA.name };
const NOTAS = [
  ['jwt-de-ana', 'platform_add_issue_note', { p_issue: 'INC1', p_body: 'Recurrente con INC2 (PDA sin red), que está escalada en SGAEWMSAP-7.', p_visibility: 'internal', p_tag: 'RECURRENCIA' }],
  ['jwt-de-ana', 'platform_add_issue_note', { p_issue: 'INC1', p_body: 'Pasó en 2025', p_visibility: 'internal', p_tag: 'ANTECEDENTES' }],
];

test('con la padre de Luis: se la traspasa con su motivo, deja las notas y da la relación que falta en Remedy', async (t) => {
  const platform = plataformaFalsa({ platform_issue_claims: [MIA, { issue_id: 'INC2', user_id: LUIS.id, user_name: LUIS.name }], platform_issue_notes: [] });
  const url = await servirComo(t, rutaVincularAGrupo({ foto: fotoCon(t, FOTO), platform }));
  const { status, body } = await pedir(`${url}/INC1/recurrence/join`, 'POST', { parent: 'INC2' });
  assert.deepEqual([status, body.holder, body.parent, body.remedy, body.family], [200, LUIS.name, 'INC2', [{ parent: 'INC2', child: 'INC1' }], null]);
  assert.deepEqual(platform.llamadas.slice(1), [
    ['jwt-de-ana', 'platform_issue_notes', { p_issue: 'INC2' }],
    ['jwt-de-ana', 'platform_transfer_issue', { p_issue: 'INC1', p_to: LUIS.id, p_comment: 'Recurrencia: pasa con su padre INC2.', p_origin: 'SGA' }],
    ...NOTAS,
  ]);
});

test('con una padre que no tiene nadie: quien vincula se queda las dos', async (t) => {
  const platform = plataformaFalsa({ platform_issue_claims: [MIA], platform_issue_notes: [] });
  const url = await servirComo(t, rutaVincularAGrupo({ foto: fotoCon(t, FOTO), platform }));
  const { status, body } = await pedir(`${url}/INC1/recurrence/join`, 'POST', { parent: 'INC2' });
  assert.deepEqual([status, body.holder], [200, ANA.name]);
  assert.deepEqual(platform.llamadas.slice(2), [['jwt-de-ana', 'platform_claim_next_issue', { p_candidates: ['INC2'] }], ...NOTAS]);
});

test('una issue que no es suya: no la vincula', async (t) => {
  const platform = plataformaFalsa({ platform_issue_claims: [] });
  const url = await servirComo(t, rutaVincularAGrupo({ foto: fotoCon(t, FOTO), platform }));
  assert.deepEqual([await pedir(`${url}/INC1/recurrence/join`, 'POST', { parent: 'INC2' }), platform.llamadas.length], [{ status: 403, body: { error: 'Esa issue no es tuya.' } }, 1]);
});

test('una issue que ya está en una familia de Remedy: no la vincula', async (t) => {
  const platform = plataformaFalsa({ platform_issue_claims: [{ ...MIA, issue_id: 'INC3' }] });
  const url = await servirComo(t, rutaVincularAGrupo({ foto: fotoCon(t, FOTO), platform }));
  assert.deepEqual([await pedir(`${url}/INC3/recurrence/join`, 'POST', { parent: 'INC2' }), platform.llamadas.length], [{ status: 400, body: { error: 'Esa incidencia ya está en una familia.' } }, 1]);
});

for (const [caso, cuerpo] of [['una que no es padre', { parent: 'INC4' }], ['sin padre', {}], ['un cuerpo vacío', 'null'], ['una padre que no es texto', { parent: 2 }]]) {
  test(`${caso}: dice que no se puede vincular y no vincula`, async (t) => {
    const platform = plataformaFalsa({ platform_issue_claims: [MIA] });
    const url = await servirComo(t, rutaVincularAGrupo({ foto: fotoCon(t, FOTO), platform }));
    assert.deepEqual([await pedir(`${url}/INC1/recurrence/join`, 'POST', cuerpo), platform.llamadas.map(([, funcion]) => funcion)], [{ status: 400, body: { error: 'Esa padre ya no se puede vincular: vuelve a buscar.' } }, ['platform_issue_claims']]);
  });
}

for (const [caso, ruta, cuerpo, respuesta] of [
  ['una que no es una issue', 'abc', { parent: 'INC2' }, { status: 404, body: { error: 'No existe.' } }],
  ['una que no está en la foto', 'INC9', { parent: 'INC2' }, { status: 404, body: { error: 'Esa incidencia ya no está en la foto.' } }],
  ['un cuerpo que no es JSON', 'INC1', '{', { status: 400, body: { error: 'Lo enviado no es JSON válido.' } }],
]) {
  test(`${caso}: no llega a la base`, async (t) => {
    const platform = plataformaFalsa();
    const url = await servirComo(t, rutaVincularAGrupo({ foto: fotoCon(t, FOTO), platform }));
    assert.deepEqual([await pedir(`${url}/${ruta}/recurrence/join`, 'POST', cuerpo), platform.llamadas], [respuesta, []]);
  });
}

test('si la base no la deja, dice por qué', async (t) => {
  const platform = plataformaFalsa({ platform_issue_claims: [MIA], platform_issue_notes: [], platform_claim_next_issue: () => Promise.reject(Object.assign(new Error('Esa persona no tiene el conocimiento de SGA.'), { status: 403 })) });
  const url = await servirComo(t, rutaVincularAGrupo({ foto: fotoCon(t, FOTO), platform }));
  assert.deepEqual(await pedir(`${url}/INC1/recurrence/join`, 'POST', { parent: 'INC2' }), { status: 403, body: { error: 'Esa persona no tiene el conocimiento de SGA.' } });
});
