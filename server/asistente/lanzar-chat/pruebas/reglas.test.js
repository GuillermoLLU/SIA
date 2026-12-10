import { test } from 'node:test';
import assert from 'node:assert/strict';
import { abiertoNuevo, elegir, modoDe, porQueNo } from '../ayudantes.js';
import { metaDe } from '../ayudantes-salidas.js';

for (const [conocimiento, modo] of [['demand', 'demand'], ['auto', 'auto'], ['../x', 'auto'], ['', 'auto'], [null, 'auto'], [undefined, 'auto'], [7, 'auto']]) {
  test(`el modo de ${JSON.stringify(conocimiento)} es ${modo}`, () => assert.equal(modoDe(conocimiento), modo));
}

for (const [visibles, pedidos, elegidos] of [[[1, 2, 3], [2, 9], [2]], [[1, 2], [2, 1], [1, 2]], [[1, 2], [], [1, 2]], [[1, 2], null, [1, 2]], [[1, 2], '1', [1, 2]], [[1, 2], [9], []], [[], [1], []], [[], [], []]]) {
  test(`de ${JSON.stringify(visibles)}, pidiendo ${JSON.stringify(pedidos)}, ${JSON.stringify(elegidos)}`, () => assert.deepEqual(elegir(visibles, pedidos), elegidos));
}

test('sin sesión de Copilot lleva a iniciarla', () => {
  assert.deepEqual(porQueNo(Object.assign(new Error('da igual'), { sinSesion: true })), { type: 'error', message: 'Copilot no tiene sesión iniciada. Entra con tu cuenta en Configuración → Proveedores IA.', auth: 'copilot' });
});

for (const [motivo, error] of [['se ha cerrado', new Error('se ha cerrado')], ['', new Error('')], ['x', Object.assign(new Error('x'), { sinSesion: false })]]) {
  test(`un error «${motivo}» dice su motivo`, () => {
    assert.deepEqual(porQueNo(error), { type: 'error', message: `Copilot no arrancó: ${motivo}. Comprueba su sesión en Configuración → Proveedores IA y, si es una versión antigua, actualízalo con «copilot update».` });
  });
}

for (const [issue, meta] of [['INC1', { knowledge: 'auto', starting: true, issue: 'INC1' }], [null, { knowledge: 'auto', starting: true }]]) {
  test(`un chat nuevo con la issue ${issue}`, () => {
    const { corte, ...abierto } = abiertoNuevo({ id: 's1', modo: 'auto', issue });
    assert.deepEqual([abierto, corte.signal.aborted], [{ id: 's1', chat: null, listo: null, ws: null, meta }, false]);
  });
}

test('su modelo, para quien lo mira', () => {
  assert.deepEqual(metaDe({ meta: { knowledge: 'auto', issue: 'INC1', model: 'sol', effort: 'high', modelVia: 'Luna', models: [1] } }), { type: 'meta', model: 'sol', effort: 'high', modelVia: 'Luna', models: [1] });
});
