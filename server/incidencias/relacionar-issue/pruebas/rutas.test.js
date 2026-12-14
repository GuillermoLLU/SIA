import { test } from 'node:test';
import assert from 'node:assert/strict';
import { pedir } from '../../../shared/pruebas/ayudantes.js';
import { fotoCon, issue, plataformaFalsa, servirComo } from '../../compartido/pruebas/ayudantes.js';
import { rutaRelacionarIssue } from '../rutas.js';

const FOTO = [issue('INC1', { reported: '2026-10-01 08:00' }), issue('INC2', { reported: '2026-10-02 08:00' })];

test('relaciona en la base con la padre que toca y da la familia como queda', async (t) => {
  const enlaces = [[], [{ parent_id: 'INC1', child_id: 'INC2' }]];
  const platform = plataformaFalsa({ platform_issue_links: () => enlaces.shift(), platform_link_issues: null });
  const url = await servirComo(t, rutaRelacionarIssue({ foto: fotoCon(t, FOTO), platform }));
  const { status, body } = await pedir(`${url}/INC2/links`, 'POST', { with: ' INC1 ' });
  assert.deepEqual([status, body.family.parent.id, body.family.children.map(({ id, source }) => [id, source])], [200, 'INC1', [['INC2', 'sia']]]);
  assert.deepEqual(platform.llamadas, [['jwt-de-ana', 'platform_issue_links', undefined], ['jwt-de-ana', 'platform_link_issues', { p_issue: 'INC2', p_parent: 'INC1', p_child: 'INC2' }], ['jwt-de-ana', 'platform_issue_links', undefined]]);
});

for (const [caso, ruta, cuerpo, respuesta] of [
  ['una que no es una issue', 'abc', { with: 'INC1' }, { status: 404, body: { error: 'No existe.' } }],
  ['una que no está en la foto', 'INC9', { with: 'INC1' }, { status: 404, body: { error: 'Esa incidencia ya no está en la foto.' } }],
  ['un cuerpo que no es JSON', 'INC2', '{', { status: 400, body: { error: 'Lo enviado no es JSON válido.' } }],
]) {
  test(`${caso}: no llega a la base`, async (t) => {
    const platform = plataformaFalsa();
    const url = await servirComo(t, rutaRelacionarIssue({ foto: fotoCon(t, FOTO), platform }));
    assert.deepEqual([await pedir(`${url}/${ruta}/links`, 'POST', cuerpo), platform.llamadas], [respuesta, []]);
  });
}

for (const [caso, cuerpo, error] of [
  ['un cuerpo vacío', 'null', 'Escribe el código de la incidencia.'],
  ['un código raro', { with: 'hola' }, 'El código es INC seguido de cifras.'],
]) {
  test(`${caso}: lo dice y no relaciona`, async (t) => {
    const platform = plataformaFalsa({ platform_issue_links: [] });
    const url = await servirComo(t, rutaRelacionarIssue({ foto: fotoCon(t, FOTO), platform }));
    assert.deepEqual([await pedir(`${url}/INC2/links`, 'POST', cuerpo), platform.llamadas.map(([, funcion]) => funcion)], [{ status: 400, body: { error } }, ['platform_issue_links']]);
  });
}

test('si la base no la deja, dice por qué', async (t) => {
  const platform = plataformaFalsa({ platform_issue_links: [], platform_link_issues: () => Promise.reject(Object.assign(new Error('Esa issue no es tuya.'), { status: 403 })) });
  const url = await servirComo(t, rutaRelacionarIssue({ foto: fotoCon(t, FOTO), platform }));
  assert.deepEqual(await pedir(`${url}/INC2/links`, 'POST', { with: 'INC1' }), { status: 403, body: { error: 'Esa issue no es tuya.' } });
});
