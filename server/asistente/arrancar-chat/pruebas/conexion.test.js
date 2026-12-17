import { test } from 'node:test';
import assert from 'node:assert/strict';
import { leer } from '../../compartido/pruebas/ayudantes.js';
import { conConexion } from './ayudantes.js';

test('pide con su id y da la respuesta a ese id', async () => {
  const { proceso, conexion, llega } = conConexion();
  const [una, otra] = [conexion.pedir('connect'), conexion.pedir('session.send', { prompt: 'ñ' })];
  assert.deepEqual(leer(proceso.escrito), [{ jsonrpc: '2.0', id: 1, method: 'connect', params: {} }, { jsonrpc: '2.0', id: 2, method: 'session.send', params: { prompt: 'ñ' } }]);
  llega({ id: 2, result: 'dos' });
  llega({ id: 1, result: 'uno' });
  assert.deepEqual(await Promise.all([una, otra]), ['uno', 'dos']);
});

for (const [error, motivo] of [[{ message: 'no existe' }, 'no existe'], [{}, 'error de Copilot'], [{ message: '' }, 'error de Copilot']]) {
  test(`un error ${JSON.stringify(error)} rechaza con «${motivo}»`, async () => {
    const { conexion, llega } = conConexion();
    const peticion = conexion.pedir('connect');
    llega({ id: 1, error });
    await assert.rejects(peticion, { message: motivo });
  });
}

test('lo que no se pidió y lo repetido no cuentan', async () => {
  const { conexion, llegados, llega } = conConexion();
  const peticion = conexion.pedir('connect');
  llega({ id: 7, result: 'otra' });
  llega({ id: 8, error: { message: 'otra' } });
  llega({ id: 1, result: 'bien' });
  llega({ id: 1, result: 'repetida' });
  assert.deepEqual([await peticion, llegados], ['bien', []]);
});

for (const [mensaje, llegado] of [[{ id: 70, method: 'userInput.request', params: { a: 1 } }, { jsonrpc: '2.0', id: 70, method: 'userInput.request', params: { a: 1 } }], [{ method: 'session.event' }, { jsonrpc: '2.0', method: 'session.event', params: {} }], [{ method: 'x', params: null }, { jsonrpc: '2.0', method: 'x', params: {} }]]) {
  test(`lo que pide o avisa Copilot (${JSON.stringify(mensaje)}) llega`, () => {
    const { llegados, llega } = conConexion();
    llega(mensaje);
    assert.deepEqual(llegados, [llegado]);
  });
}

test('contesta y niega a lo que pide', () => {
  const { proceso, conexion } = conConexion();
  conexion.responder(70, { answer: 'Verde' });
  conexion.negar(71, 'no');
  conexion.negar(72, 'no se atiende', -32601);
  assert.deepEqual(leer(proceso.escrito), [{ jsonrpc: '2.0', id: 70, result: { answer: 'Verde' } }, { jsonrpc: '2.0', id: 71, error: { code: -32000, message: 'no' } }, { jsonrpc: '2.0', id: 72, error: { code: -32601, message: 'no se atiende' } }]);
});

for (const [suceso, dato] of [['exit', 1], ['error', new Error('spawn ENOENT')]]) {
  test(`si Copilot se va (${suceso}), lo pendiente y lo que se pida después falla, y queda cerrado`, async () => {
    const { proceso, conexion } = conConexion();
    const pendientes = [conexion.pedir('connect'), conexion.pedir('ping')];
    proceso.emit(suceso, dato);
    for (const peticion of [...pendientes, conexion.pedir('connect')]) await assert.rejects(peticion, { message: 'Copilot se ha cerrado' });
    await conexion.cerrado;
    assert.equal(proceso.escrito.length, 2);
  });
}
