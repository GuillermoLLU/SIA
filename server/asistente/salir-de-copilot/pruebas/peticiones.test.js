import { test } from 'node:test';
import assert from 'node:assert/strict';
import { procesoFalso } from '../../compartido/pruebas/ayudantes.js';
import { crearPeticiones } from '../peticiones.js';
import { linea } from '../lineas.js';
import { leer } from './ayudantes.js';

test('manda el método con su id y da la respuesta a ese id', async () => {
  const proceso = procesoFalso();
  const pedir = crearPeticiones(proceso);
  const [una, otra] = [pedir('initialize', { a: 1 }), pedir('logout', {})];
  assert.deepEqual(leer(proceso.escrito), [{ jsonrpc: '2.0', id: 1, method: 'initialize', params: { a: 1 } }, { jsonrpc: '2.0', id: 2, method: 'logout', params: {} }]);
  proceso.stdout.emit('data', linea({ id: 2, result: 'dos' }));
  proceso.stdout.emit('data', linea({ id: 1, result: 'uno' }));
  assert.deepEqual(await Promise.all([una, otra]), ['uno', 'dos']);
});

for (const [error, motivo] of [[{ message: 'no existe' }, 'no existe'], [{}, 'error de Copilot'], [{ message: '' }, 'error de Copilot']]) {
  test(`un error ${JSON.stringify(error)} rechaza con «${motivo}»`, async () => {
    const proceso = procesoFalso();
    const peticion = crearPeticiones(proceso)('initialize', {});
    proceso.stdout.emit('data', linea({ id: 1, error }));
    await assert.rejects(peticion, { message: motivo });
  });
}

test('lo que pide Copilot, lo que no se pidió y lo repetido no cuentan', async () => {
  const proceso = procesoFalso();
  const peticion = crearPeticiones(proceso)('initialize', {});
  proceso.stdout.emit('data', linea({ id: 1, method: 'session.event', result: 'evento' }));
  proceso.stdout.emit('data', linea({ id: 7, result: 'otra' }));
  proceso.stdout.emit('data', linea({ id: 8, error: { message: 'otra' } }));
  proceso.stdout.emit('data', linea({ id: 1, result: 'bien' }));
  proceso.stdout.emit('data', linea({ id: 1, result: 'repetida' }));
  assert.equal(await peticion, 'bien');
});

test('si Copilot se cierra, lo pendiente falla', async () => {
  const proceso = procesoFalso();
  const pedir = crearPeticiones(proceso);
  const pendientes = [pedir('initialize', { a: 1 }), pedir('logout', {})];
  proceso.stdin.emit('error', new Error('EPIPE'));
  proceso.emit('exit', 1);
  for (const pendiente of pendientes) await assert.rejects(pendiente, { message: 'Copilot se ha cerrado.' });
});

test('lo que se pide después de un fallo falla por él, sin escribir', async () => {
  const proceso = procesoFalso();
  const pedir = crearPeticiones(proceso);
  proceso.emit('error', new Error('spawn copilot ENOENT'));
  proceso.emit('exit', 1);
  await assert.rejects(pedir('initialize', { a: 1 }), { message: 'spawn copilot ENOENT' });
  assert.deepEqual(proceso.escrito, []);
});
