import { test } from 'node:test';
import assert from 'node:assert/strict';
import { pedir } from '../../../shared/pruebas/ayudantes.js';
import { fotoCon, issue, plataformaFalsa, servirComo } from '../../compartido/pruebas/ayudantes.js';
import { LUIS } from '../../compartido/pruebas/constantes.js';
import { rutaTraspasarVarias } from '../rutas.js';
import { esperarA, lenta, pedirYCortar } from './ayudantes.js';
import { MOTIVO } from './constantes.js';

const servirCon = (t, platform, issues = [issue('INC1'), issue('INC2', { sisu: true })]) => servirComo(t, rutaTraspasarVarias({ foto: fotoCon(t, issues), platform }));

test('traspasa cada una en la base, una vez y en orden, con el motivo limpio y el origen de la que está en la foto', async (t) => {
  const platform = plataformaFalsa();
  const url = await servirCon(t, platform);
  assert.deepEqual(await pedir(`${url}/transfer`, 'POST', { ids: ['INC1', 'INC2', 'INC1', 'INC9'], to: LUIS.id, comment: `  ${MOTIVO}  ` }), { status: 200, body: { results: [{ id: 'INC1' }, { id: 'INC2' }, { id: 'INC9' }] } });
  assert.deepEqual(platform.llamadas, [
    ['jwt-de-ana', 'platform_transfer_issue', { p_issue: 'INC1', p_to: LUIS.id, p_comment: MOTIVO, p_origin: 'SGA' }],
    ['jwt-de-ana', 'platform_transfer_issue', { p_issue: 'INC2', p_to: LUIS.id, p_comment: MOTIVO, p_origin: 'SISU' }],
    ['jwt-de-ana', 'platform_transfer_issue', { p_issue: 'INC9', p_to: LUIS.id, p_comment: MOTIVO }],
  ]);
});

test('si la base no deja traspasar alguna, sigue con las demás y dice el motivo de esa', async (t) => {
  const platform = plataformaFalsa({ platform_transfer_issue: ({ p_issue: id }) => (id === 'INC2' ? Promise.reject(new Error('Esa persona no tiene el conocimiento de SISU.')) : null) });
  const url = await servirCon(t, platform);
  assert.deepEqual(await pedir(`${url}/transfer`, 'POST', { ids: ['INC1', 'INC2'], to: LUIS.id, comment: MOTIVO }), { status: 200, body: { results: [{ id: 'INC1' }, { id: 'INC2', error: 'Esa persona no tiene el conocimiento de SISU.' }] } });
});

test('si quien pide se va a mitad (recarga la página), las traspasa todas igualmente', async (t) => {
  const platform = plataformaFalsa({ platform_transfer_issue: lenta(null) });
  const url = await servirCon(t, platform);
  const corte = await pedirYCortar(`${url}/transfer`, { ids: ['INC1', 'INC2', 'INC3'], to: LUIS.id, comment: MOTIVO }, () => platform.llamadas.length === 1);
  await esperarA(() => platform.llamadas.length === 3);
  assert.deepEqual([corte, platform.llamadas.map(([, , { p_issue: id }]) => id)], ['AbortError', ['INC1', 'INC2', 'INC3']]);
});

for (const [caso, cuerpo, respuesta] of [
  ['sin issues', { ids: [], to: LUIS.id, comment: 'x' }, { status: 400, body: { error: 'Marca al menos una issue.' } }],
  ['con algo que no es una issue', { ids: ['INC1', 'abc'], to: LUIS.id, comment: 'x' }, { status: 400, body: { error: 'Alguna de las marcadas no es una issue.' } }],
  ['sin compañero', { ids: ['INC1'], comment: 'x' }, { status: 400, body: { error: 'Elige a qué compañero traspasarlas.' } }],
  ['sin motivo', { ids: ['INC1'], to: LUIS.id, comment: '  ' }, { status: 400, body: { error: 'Escribe el motivo del traspaso.' } }],
  ['con un cuerpo vacío', 'null', { status: 400, body: { error: 'Marca al menos una issue.' } }],
  ['con un cuerpo que no es JSON', '{', { status: 400, body: { error: 'Lo enviado no es JSON válido.' } }],
]) {
  test(`${caso}, no llega a la base`, async (t) => {
    const platform = plataformaFalsa();
    const url = await servirCon(t, platform);
    assert.deepEqual([await pedir(`${url}/transfer`, 'POST', cuerpo), platform.llamadas], [respuesta, []]);
  });
}
