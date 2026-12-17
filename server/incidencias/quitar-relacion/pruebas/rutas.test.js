import { test } from 'node:test';
import assert from 'node:assert/strict';
import { pedir } from '../../../shared/pruebas/ayudantes.js';
import { fotoCon, issue, plataformaFalsa, servirComo } from '../../compartido/pruebas/ayudantes.js';
import { rutaQuitarRelacion } from '../rutas.js';

const FOTO = [issue('INC1'), issue('INC2'), issue('INC3')];

const conLaBase = (respuestas) => plataformaFalsa({ platform_unlink_issues: null, platform_cut_remedy_link: null, platform_issue_backgrounds: [], ...respuestas });

const vecesDe = (...veces) => () => veces.shift();

test('una relación hecha en SIA se quita en la base y da la familia como queda, sin decir que es de Remedy', async (t) => {
  const platform = conLaBase({ platform_issue_links: vecesDe([{ parent_id: 'INC1', child_id: 'INC2' }, { parent_id: 'INC1', child_id: 'INC3' }], [{ parent_id: 'INC1', child_id: 'INC3' }]) });
  const url = await servirComo(t, rutaQuitarRelacion({ foto: fotoCon(t, FOTO), platform }));
  const { status, body } = await pedir(`${url}/INC1/links`, 'DELETE', { child: 'INC2' });
  assert.deepEqual([status, body.family.children.map(({ id }) => id), body.remedy], [200, ['INC3'], false]);
  assert.deepEqual(platform.llamadas.map(([, funcion, argumentos]) => [funcion, argumentos]), [['platform_issue_links', undefined], ['platform_unlink_issues', { p_issue: 'INC1', p_child: 'INC2' }], ['platform_issue_links', undefined], ['platform_issue_backgrounds', undefined]]);
});

test('una relación que viene de Remedy se anula en SIA, desde la hija o desde la padre, y dice que es de Remedy', async (t) => {
  const conRemedy = [issue('INC1', { related: 'INC2' }), issue('INC2'), issue('INC3')];
  const anulada = [{ parent_id: 'INC1', child_id: 'INC2', cut: true }];
  for (const desdeLa of ['INC2', 'INC1']) {
    const platform = conLaBase({ platform_issue_links: vecesDe([], anulada) });
    const url = await servirComo(t, rutaQuitarRelacion({ foto: fotoCon(t, conRemedy), platform }));
    assert.deepEqual([await pedir(`${url}/${desdeLa}/links`, 'DELETE', { child: 'INC2' }), platform.llamadas[1].slice(1)], [{ status: 200, body: { family: null, remedy: true } }, ['platform_cut_remedy_link', { p_issue: desdeLa, p_parent: 'INC1', p_child: 'INC2' }]]);
  }
});

test('sin más relaciones, sin familia', async (t) => {
  const url = await servirComo(t, rutaQuitarRelacion({ foto: fotoCon(t, FOTO), platform: conLaBase({ platform_issue_links: vecesDe([{ parent_id: 'INC1', child_id: 'INC2' }], []) }) }));
  assert.deepEqual(await pedir(`${url}/INC2/links`, 'DELETE', { child: 'INC2' }), { status: 200, body: { family: null, remedy: false } });
});

test('una relación que no hay, o que no es de la issue que se trata, no se quita: lo dice', async (t) => {
  const platform = conLaBase({ platform_issue_links: [{ parent_id: 'INC1', child_id: 'INC2' }] });
  const url = await servirComo(t, rutaQuitarRelacion({ foto: fotoCon(t, FOTO), platform }));
  const respuestas = [await pedir(`${url}/INC3/links`, 'DELETE', { child: 'INC2' }), await pedir(`${url}/INC1/links`, 'DELETE', { child: 'INC3' })];
  assert.deepEqual([respuestas, platform.llamadas.map(([, funcion]) => funcion)], [[{ status: 404, body: { error: 'Esa relación no existe.' } }, { status: 404, body: { error: 'Esa relación no existe.' } }], ['platform_issue_links', 'platform_issue_links']]);
});

for (const [caso, ruta, cuerpo, respuesta] of [
  ['una que no es una issue', 'abc', { child: 'INC2' }, { status: 404, body: { error: 'No existe.' } }],
  ['una que no está en la foto', 'INC9', { child: 'INC2' }, { status: 404, body: { error: 'Esa incidencia ya no está en la foto.' } }],
  ['sin hija', 'INC1', {}, { status: 400, body: { error: 'Esa relación no existe.' } }],
  ['un cuerpo vacío', 'INC1', 'null', { status: 400, body: { error: 'Esa relación no existe.' } }],
  ['una hija que no es un código', 'INC1', { child: 'INC2; drop' }, { status: 400, body: { error: 'Esa relación no existe.' } }],
  ['una hija que no es texto', 'INC1', { child: 2 }, { status: 400, body: { error: 'Esa relación no existe.' } }],
  ['un cuerpo que no es JSON', 'INC1', '{', { status: 400, body: { error: 'Lo enviado no es JSON válido.' } }],
]) {
  test(`${caso}: no llega a la base`, async (t) => {
    const platform = plataformaFalsa();
    const url = await servirComo(t, rutaQuitarRelacion({ foto: fotoCon(t, FOTO), platform }));
    assert.deepEqual([await pedir(`${url}/${ruta}/links`, 'DELETE', cuerpo), platform.llamadas], [respuesta, []]);
  });
}

test('si la base no la deja, dice por qué', async (t) => {
  const platform = conLaBase({ platform_issue_links: [{ parent_id: 'INC1', child_id: 'INC2' }], platform_unlink_issues: () => Promise.reject(Object.assign(new Error('Esa issue no es tuya.'), { status: 403 })) });
  const url = await servirComo(t, rutaQuitarRelacion({ foto: fotoCon(t, FOTO), platform }));
  assert.deepEqual(await pedir(`${url}/INC1/links`, 'DELETE', { child: 'INC2' }), { status: 403, body: { error: 'Esa issue no es tuya.' } });
});
