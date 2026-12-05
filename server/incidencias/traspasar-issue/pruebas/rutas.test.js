import { test } from 'node:test';
import assert from 'node:assert/strict';
import { pedir } from '../../../shared/pruebas/ayudantes.js';
import { fotoCon, issue, plataformaFalsa, servirComo } from '../../compartido/pruebas/ayudantes.js';
import { LUIS } from '../../compartido/pruebas/constantes.js';
import { rutaTraspasarIssue } from '../rutas.js';

test('la traspasa en la base al compañero, con el motivo limpio y el origen de la issue', async (t) => {
  const platform = plataformaFalsa();
  const url = await servirComo(t, rutaTraspasarIssue({ foto: fotoCon(t, [issue('INC1')]), platform }));
  assert.deepEqual(await pedir(`${url}/INC1/transfer`, 'POST', { to: LUIS.id, comment: '  Lleva dos llamadas.  ' }), { status: 200, body: { ok: true } });
  assert.deepEqual(platform.llamadas, [['jwt-de-ana', 'platform_transfer_issue', { p_issue: 'INC1', p_to: LUIS.id, p_comment: 'Lleva dos llamadas.', p_origin: 'SGA' }]]);
});

for (const [caso, ruta, cuerpo, respuesta] of [
  ['una que no es una issue', 'abc', { to: LUIS.id, comment: 'x' }, { status: 404, body: { error: 'No existe.' } }],
  ['sin compañero', 'INC1', { comment: 'x' }, { status: 400, body: { error: 'Elige a qué compañero traspasarla.' } }],
  ['sin motivo', 'INC1', { to: LUIS.id, comment: '   ' }, { status: 400, body: { error: 'Escribe el motivo del traspaso.' } }],
  ['con un cuerpo vacío', 'INC1', 'null', { status: 400, body: { error: 'Elige a qué compañero traspasarla.' } }],
  ['con un cuerpo que no es JSON', 'INC1', '{', { status: 400, body: { error: 'Lo enviado no es JSON válido.' } }],
]) {
  test(`${caso}, no llega a la base`, async (t) => {
    const platform = plataformaFalsa();
    const url = await servirComo(t, rutaTraspasarIssue({ foto: fotoCon(t, [issue('INC1')]), platform }));
    assert.deepEqual([await pedir(`${url}/${ruta}/transfer`, 'POST', cuerpo), platform.llamadas], [respuesta, []]);
  });
}

test('si la base no la deja, dice por qué', async (t) => {
  const url = await servirComo(t, rutaTraspasarIssue({ foto: fotoCon(t, []), platform: plataformaFalsa({ platform_transfer_issue: () => Promise.reject(Object.assign(new Error('Esa persona no está en Issues.'), { status: 404 })) }) }));
  assert.deepEqual(await pedir(`${url}/INC1/transfer`, 'POST', { to: LUIS.id, comment: 'x' }), { status: 404, body: { error: 'Esa persona no está en Issues.' } });
});
