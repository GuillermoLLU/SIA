import { test } from 'node:test';
import assert from 'node:assert/strict';
import { pedir } from '../../../shared/pruebas/ayudantes.js';
import { fotoCon, issue, plataformaFalsa, servirComo } from '../../compartido/pruebas/ayudantes.js';
import { rutaQuitarRelacion } from '../rutas.js';

const FOTO = [issue('INC1'), issue('INC2'), issue('INC3')];

test('quita la relación en la base y da la familia como queda', async (t) => {
  const platform = plataformaFalsa({ platform_unlink_issues: null, platform_issue_links: [{ parent_id: 'INC1', child_id: 'INC3' }], platform_issue_backgrounds: [] });
  const url = await servirComo(t, rutaQuitarRelacion({ foto: fotoCon(t, FOTO), platform }));
  const { status, body } = await pedir(`${url}/INC1/links`, 'DELETE', { child: 'INC2' });
  assert.deepEqual([status, body.family.children.map(({ id }) => id)], [200, ['INC3']]);
  assert.deepEqual(platform.llamadas, [['jwt-de-ana', 'platform_unlink_issues', { p_issue: 'INC1', p_child: 'INC2' }], ['jwt-de-ana', 'platform_issue_links', undefined], ['jwt-de-ana', 'platform_issue_backgrounds', undefined]]);
});

test('sin más relaciones, sin familia', async (t) => {
  const url = await servirComo(t, rutaQuitarRelacion({ foto: fotoCon(t, FOTO), platform: plataformaFalsa({ platform_issue_links: [], platform_issue_backgrounds: [] }) }));
  assert.deepEqual(await pedir(`${url}/INC2/links`, 'DELETE', { child: 'INC2' }), { status: 200, body: { family: null } });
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
  const platform = plataformaFalsa({ platform_unlink_issues: () => Promise.reject(Object.assign(new Error('Esa issue no es tuya.'), { status: 403 })) });
  const url = await servirComo(t, rutaQuitarRelacion({ foto: fotoCon(t, FOTO), platform }));
  assert.deepEqual(await pedir(`${url}/INC1/links`, 'DELETE', { child: 'INC2' }), { status: 403, body: { error: 'Esa issue no es tuya.' } });
});
