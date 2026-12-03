import { test } from 'node:test';
import assert from 'node:assert/strict';
import { pedir } from '../../../shared/pruebas/ayudantes.js';
import { fotoCon, issue, plataformaFalsa, servirComo } from '../../compartido/pruebas/ayudantes.js';
import { LUIS } from '../../compartido/pruebas/constantes.js';
import { rutaAsignarIssue } from '../rutas.js';

test('la asigna en la base a esa persona, con el origen de la issue', async (t) => {
  const platform = plataformaFalsa();
  const url = await servirComo(t, rutaAsignarIssue({ foto: fotoCon(t, [issue('INC1', { sisu: true })]), platform }));
  assert.deepEqual([await pedir(`${url}/INC1/assign`, 'POST', { to: LUIS.id }), platform.llamadas], [{ status: 200, body: { ok: true } }, [['jwt-de-ana', 'platform_assign_issue', { p_issue: 'INC1', p_to: LUIS.id, p_origin: 'SISU' }]]]);
});

for (const [caso, ruta, cuerpo, respuesta] of [
  ['una que no es una issue', 'x', { to: LUIS.id }, { status: 404, body: { error: 'No existe.' } }],
  ['sin a quién', 'INC1', { to: 'nadie' }, { status: 400, body: { error: 'Elige a quién asignarla.' } }],
  ['con un cuerpo vacío', 'INC1', 'null', { status: 400, body: { error: 'Elige a quién asignarla.' } }],
  ['con un cuerpo que no es JSON', 'INC1', '{', { status: 400, body: { error: 'Lo enviado no es JSON válido.' } }],
]) {
  test(`${caso}, no llega a la base`, async (t) => {
    const platform = plataformaFalsa();
    const url = await servirComo(t, rutaAsignarIssue({ foto: fotoCon(t, []), platform }));
    assert.deepEqual([await pedir(`${url}/${ruta}/assign`, 'POST', cuerpo), platform.llamadas], [respuesta, []]);
  });
}

test('si la base no la deja, dice por qué', async (t) => {
  const url = await servirComo(t, rutaAsignarIssue({ foto: fotoCon(t, []), platform: plataformaFalsa({ platform_assign_issue: () => Promise.reject(Object.assign(new Error('Esa persona no conoce SGA.'), { status: 403 })) }) }));
  assert.deepEqual(await pedir(`${url}/INC1/assign`, 'POST', { to: LUIS.id }), { status: 403, body: { error: 'Esa persona no conoce SGA.' } });
});
