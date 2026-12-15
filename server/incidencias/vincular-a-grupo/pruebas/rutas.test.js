import { test } from 'node:test';
import assert from 'node:assert/strict';
import { pedir } from '../../../shared/pruebas/ayudantes.js';
import { fotoCon, issue, plataformaFalsa, servirComo } from '../../compartido/pruebas/ayudantes.js';
import { rutaVincularAGrupo } from '../rutas.js';

const FOTO = [issue('INC1', { module: 'EWMS' }), issue('INC2', { module: 'EWMS', related: 'INC3', vendorTicket: 'TEC: SGAEWMSAP-7', worklog: [{ text: '[ANTECEDENTES] Pasó en 2025' }] }), issue('INC3', { module: 'EWMS' }), issue('INC4', { module: 'EWMS' })];

test('vincula con la padre elegida, con sus notas y los orígenes, y da quién la tiene y la familia', async (t) => {
  const enlaces = [[], [{ parent_id: 'INC2', child_id: 'INC1' }]];
  const platform = plataformaFalsa({ platform_issue_links: () => enlaces.shift(), platform_issue_claims: [], platform_issue_notes: [], platform_join_recurrence: 'Luis', platform_issue_backgrounds: [] });
  const url = await servirComo(t, rutaVincularAGrupo({ foto: fotoCon(t, FOTO), platform }));
  const { status, body } = await pedir(`${url}/INC1/recurrence/join`, 'POST', { parent: 'INC2' });
  assert.deepEqual([status, body.holder, body.parent, body.family.children.map(({ id, source }) => [id, source])], [200, 'Luis', 'INC2', [['INC3', 'remedy'], ['INC1', 'sia']]]);
  assert.deepEqual(platform.llamadas.slice(2), [
    ['jwt-de-ana', 'platform_issue_notes', { p_issue: 'INC2' }],
    ['jwt-de-ana', 'platform_join_recurrence', { p_issue: 'INC1', p_parent: 'INC2', p_recurrence: 'Recurrente con INC2 (PDA sin red), que está escalada en SGAEWMSAP-7.', p_background: 'Pasó en 2025', p_origins: { INC1: 'SGA', INC2: 'SGA' } }],
    ['jwt-de-ana', 'platform_issue_links', undefined],
    ['jwt-de-ana', 'platform_issue_backgrounds', undefined],
  ]);
});

for (const [caso, cuerpo] of [['una que no es padre', { parent: 'INC4' }], ['sin padre', {}], ['un cuerpo vacío', 'null'], ['una padre que no es texto', { parent: 2 }]]) {
  test(`${caso}: dice que no se puede vincular y no vincula`, async (t) => {
    const platform = plataformaFalsa({ platform_issue_links: [], platform_issue_claims: [] });
    const url = await servirComo(t, rutaVincularAGrupo({ foto: fotoCon(t, FOTO), platform }));
    assert.deepEqual([await pedir(`${url}/INC1/recurrence/join`, 'POST', cuerpo), platform.llamadas.map(([, funcion]) => funcion)], [{ status: 400, body: { error: 'Esa padre ya no se puede vincular: vuelve a buscar.' } }, ['platform_issue_links', 'platform_issue_claims']]);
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
  const platform = plataformaFalsa({ platform_issue_links: [], platform_issue_claims: [], platform_issue_notes: [], platform_join_recurrence: () => Promise.reject(Object.assign(new Error('Esa issue no es tuya.'), { status: 403 })) });
  const url = await servirComo(t, rutaVincularAGrupo({ foto: fotoCon(t, FOTO), platform }));
  assert.deepEqual(await pedir(`${url}/INC1/recurrence/join`, 'POST', { parent: 'INC2' }), { status: 403, body: { error: 'Esa issue no es tuya.' } });
});
