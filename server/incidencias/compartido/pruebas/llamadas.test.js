import { test } from 'node:test';
import assert from 'node:assert/strict';
import { enOrden } from '../en-orden.js';
import { notaInterna, pasosParaPasar, quienTiene, titularDe } from '../llamadas.js';
import { plataformaFalsa } from './ayudantes.js';

const YO = 'yo';
const COGIDAS = [{ issue_id: 'INC1', user_id: 'luis', user_name: 'Luis' }];

test('una nota interna con su etiqueta, para la base', () => {
  assert.deepEqual(notaInterna('INC1', 'ACT', 'Corrección'), ['platform_add_issue_note', { p_issue: 'INC1', p_body: 'Corrección', p_visibility: 'internal', p_tag: 'ACT' }]);
});

test('quién tiene una issue en SIA: su cogida y su id, o nadie', () => {
  assert.deepEqual([titularDe(COGIDAS, 'INC1'), titularDe(COGIDAS, 'INC2'), quienTiene(COGIDAS, 'INC1'), quienTiene(COGIDAS, 'INC2')], [COGIDAS[0], null, 'luis', null]);
});

test('si ya la tiene a quien va, nada que hacer', () => {
  assert.deepEqual([pasosParaPasar('INC1', { a: YO, yo: YO, tiene: YO }), pasosParaPasar('INC1', { a: 'luis', yo: YO, tiene: 'luis' })], [[], []]);
});

test('para quien llama: la libre se coge y la de otro se pasa a su mesa', () => {
  assert.deepEqual([pasosParaPasar('INC1', { a: YO, yo: YO, tiene: null, origen: 'SGA' }), pasosParaPasar('INC1', { a: YO, yo: YO, tiene: 'ana', origen: 'SGA' })], [
    [['platform_claim_next_issue', { p_candidates: ['INC1'] }]],
    [['platform_take_issue', { p_issue: 'INC1', p_origin: 'SGA' }]],
  ]);
});

test('para otra persona: se traspasa con su motivo y, si no es de quien llama, antes se coge', () => {
  const traspaso = ['platform_transfer_issue', { p_issue: 'INC1', p_to: 'luis', p_comment: 'Recurrencia', p_origin: 'SISU' }];
  assert.deepEqual([
    pasosParaPasar('INC1', { a: 'luis', yo: YO, tiene: YO, motivo: 'Recurrencia', origen: 'SISU' }),
    pasosParaPasar('INC1', { a: 'luis', yo: YO, tiene: null, motivo: 'Recurrencia', origen: 'SISU' }),
    pasosParaPasar('INC1', { a: 'luis', yo: YO, tiene: 'ana', motivo: 'Recurrencia', origen: 'SISU' }),
  ], [[traspaso], [['platform_claim_next_issue', { p_candidates: ['INC1'] }], traspaso], [['platform_take_issue', { p_issue: 'INC1', p_origin: 'SISU' }], traspaso]]);
});

test('en orden: cada llamada con el JWT de quien llama, una detrás de otra', async () => {
  const platform = plataformaFalsa();
  await enOrden(platform, 'jwt', [['f1', { a: 1 }], ['f2', { b: 2 }]]);
  assert.deepEqual(platform.llamadas, [['jwt', 'f1', { a: 1 }], ['jwt', 'f2', { b: 2 }]]);
});

test('en orden: si una falla, para ahí y da el error', async () => {
  const platform = plataformaFalsa({ f1: () => Promise.reject(new Error('No.')) });
  await assert.rejects(enOrden(platform, 'jwt', [['f1'], ['f2']]), /No\./);
  assert.deepEqual(platform.llamadas.map(([, funcion]) => funcion), ['f1']);
});
