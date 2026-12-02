import { test } from 'node:test';
import assert from 'node:assert/strict';
import { modeloDeInicio, modelosDe } from '../modelos.js';

for (const [caso, modelo, esperado] of [
  ['«auto»', { id: 'auto', name: 'Auto', billing: { multiplier: 3 }, provider: { id: 'copilot', label: 'GitHub Copilot' } }, { id: 'auto', label: 'Auto', hint: 'elige Copilot por ti', efforts: [], defaultEffort: null, provider: { id: 'copilot', label: 'GitHub Copilot' } }],
  ['uno que cuesta más', { id: 'sol', name: 'GPT Sol', supportedReasoningEfforts: ['low', 7], defaultReasoningEffort: 'low', billing: { multiplier: 3 } }, { id: 'sol', label: 'GPT Sol', hint: '×3', efforts: ['low', '7'], defaultEffort: 'low', provider: null }],
  ['uno que no cuesta', { id: 'sol', billing: { multiplier: 0 } }, { id: 'sol', label: 'sol', hint: '×0', efforts: [], defaultEffort: null, provider: null }],
  ['uno que cuesta lo normal', { id: 'sol', name: '', billing: { multiplier: 1 } }, { id: 'sol', label: 'sol', hint: '', efforts: [], defaultEffort: null, provider: null }],
  ['uno sin precio', { id: 7, billing: { multiplier: null }, supportedReasoningEfforts: 'low', defaultReasoningEffort: 5, provider: { id: 8 } }, { id: '7', label: '7', hint: '', efforts: [], defaultEffort: '5', provider: { id: '8', label: '8' } }],
  ['uno con el proveedor sin nombre', { id: 'sol', supportedReasoningEfforts: null, defaultReasoningEffort: '', provider: { id: 'acme', label: 9 } }, { id: 'sol', label: 'sol', hint: '', efforts: [], defaultEffort: null, provider: { id: 'acme', label: '9' } }],
  ['uno con el proveedor sin id', { id: 'sol', provider: { label: 'X' }, policy: { state: 'enabled' } }, { id: 'sol', label: 'sol', hint: '', efforts: [], defaultEffort: null, provider: null }],
]) {
  test(`el modelo ${caso}`, () => assert.deepEqual(modelosDe([modelo]), [esperado]));
}

for (const lista of [[], null, undefined, 'auto', [null], [{ name: 'sin id' }], [{ id: '' }], [{ id: 'x', policy: { state: 'disabled' } }]]) {
  test(`de ${JSON.stringify(lista)}, ninguno`, () => assert.deepEqual(modelosDe(lista), []));
}

for (const [ids, inicio] of [[['sol', 'auto'], 'auto'], [['sol', 'luna'], 'sol'], [['sol'], 'sol']]) {
  test(`de ${ids}, se empieza con ${inicio}`, () => assert.equal(modeloDeInicio(ids.map((id) => ({ id }))).id, inicio));
}

test('de dos «auto», el primero', () => assert.equal(modeloDeInicio([{ id: 'auto', label: 'uno' }, { id: 'auto', label: 'dos' }]).label, 'uno'));

test('sin modelos, ninguno', () => assert.equal(modeloDeInicio([]), null));
