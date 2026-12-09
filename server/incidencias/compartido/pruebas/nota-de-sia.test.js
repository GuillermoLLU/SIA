import { test } from 'node:test';
import assert from 'node:assert/strict';
import { dejarNota, dejarNotaDeSia } from '../nota-de-sia.js';
import { plataformaFalsa } from './ayudantes.js';
import { NOTA_NUEVA } from './constantes.js';

const piezas = (anotar) => ({ platform: plataformaFalsa({ platform_add_issue_note: NOTA_NUEVA }), enRemedy: { anotar } });

test('una nota de SIA: en la base y, como nota de trabajo interna con su etiqueta, en Remedy', async () => {
  const anotadas = [];
  const p = piezas(async (id, valores) => anotadas.push([id, valores]) > 0);
  assert.deepEqual(await dejarNotaDeSia(p, 'jwt', 'INC1', 'RECURRENCIA', 'Texto'), { id: NOTA_NUEVA, remedy: true });
  assert.deepEqual([p.platform.llamadas, anotadas], [[['jwt', 'platform_add_issue_note', { p_issue: 'INC1', p_body: 'Texto', p_visibility: 'internal', p_tag: 'RECURRENCIA' }]], [['INC1', { 'Detailed Description': '[RECURRENCIA] Texto', 'View Access': 'Internal' }]]]);
});

test('si Remedy no la acepta, se queda en SIA y se avisa', async () => {
  assert.deepEqual(await dejarNotaDeSia(piezas(() => Promise.reject(new Error('no'))), 'jwt', 'INC1', 'ANTECEDENTES', 'Texto'), { id: NOTA_NUEVA, remedy: false, warning: 'Nota guardada en SIA, pero no en Remedy: no' });
});

test('un aviso al centro: público y sin etiqueta, en la base y en Remedy', async () => {
  const anotadas = [];
  const p = piezas(async (id, valores) => anotadas.push([id, valores]) > 0);
  assert.deepEqual(await dejarNota(p, 'jwt', 'INC1', { texto: 'Hola', visibilidad: 'public' }), { id: NOTA_NUEVA, remedy: true });
  assert.deepEqual([p.platform.llamadas[0][2], anotadas[0][1]], [{ p_issue: 'INC1', p_body: 'Hola', p_visibility: 'public', p_tag: null }, { 'Detailed Description': 'Hola', 'View Access': 'Public' }]);
});
