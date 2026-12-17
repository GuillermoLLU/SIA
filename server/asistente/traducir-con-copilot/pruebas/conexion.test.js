import { test } from 'node:test';
import assert from 'node:assert/strict';
import { leer, procesoFalso } from '../../compartido/pruebas/ayudantes.js';
import { trama } from '../../compartido/tramas.js';
import { crearConexion } from '../conexion.js';
import { CERRADO, NO_SE_ATIENDE, SIN_MOTIVO } from '../constantes.js';

const conectar = () => {
  const proceso = procesoFalso();
  const avisos = [];
  const conexion = crearConexion(proceso, (aviso) => avisos.push(aviso));
  const llega = (mensaje) => proceso.stdout.emit('data', trama(mensaje));
  return { proceso, avisos, conexion, llega };
};

test('pide con un id nuevo cada vez, con sus parámetros o vacíos, y da la respuesta de su id', async () => {
  const { proceso, conexion, llega } = conectar();
  const primera = conexion.pedir('connect');
  const segunda = conexion.pedir('session.send', { prompt: 'ñ' });
  llega({ id: 2, result: { ok: 2 } });
  llega({ id: 1, result: { ok: 1 } });
  assert.deepEqual([await primera, await segunda, leer(proceso.escrito)], [{ ok: 1 }, { ok: 2 }, [{ jsonrpc: '2.0', id: 1, method: 'connect', params: {} }, { jsonrpc: '2.0', id: 2, method: 'session.send', params: { prompt: 'ñ' } }]]);
});

test('un error de Copilot rechaza con su mensaje o, sin él, con el genérico', async () => {
  const { conexion, llega } = conectar();
  const con = conexion.pedir('a');
  const sin = conexion.pedir('b');
  llega({ id: 1, error: { message: 'no puedo' } });
  llega({ id: 2, error: {} });
  await assert.rejects(con, { message: 'no puedo' });
  await assert.rejects(sin, { message: SIN_MOTIVO });
});

test('una respuesta a un id que no se pidió no rompe nada', async () => {
  const { conexion, llega } = conectar();
  const pedida = conexion.pedir('a');
  llega({ id: 9, result: 'otra' });
  llega({ id: 1, result: 'suya' });
  assert.equal(await pedida, 'suya');
});

test('lo que avisa Copilot va a quien escucha, con sus parámetros como objeto', () => {
  const { avisos, llega } = conectar();
  llega({ method: 'session.event', params: { event: { type: 'session.idle' } } });
  llega({ method: 'otro' });
  assert.deepEqual(avisos, [{ jsonrpc: '2.0', method: 'session.event', params: { event: { type: 'session.idle' } } }, { jsonrpc: '2.0', method: 'otro', params: {} }]);
});

test('lo que pide Copilot (un permiso, una pregunta) se niega y no llega a quien escucha', () => {
  const { proceso, avisos, llega } = conectar();
  llega({ id: 70, method: 'permission.request', params: { kind: 'shell' } });
  assert.deepEqual([leer(proceso.escrito), avisos], [[{ jsonrpc: '2.0', id: 70, error: NO_SE_ATIENDE }], []]);
});

for (const [suceso, argumentos] of [['exit', [0]], ['error', [new Error('ENOENT')]]]) {
  test(`al cerrarse Copilot (${suceso}), lo pedido y lo que se pida después fallan, y se sabe que está cerrado`, async () => {
    const { proceso, conexion } = conectar();
    const antes = conexion.pedir('a');
    proceso.emit(suceso, ...argumentos);
    await assert.rejects(antes, { message: CERRADO });
    await assert.rejects(conexion.pedir('b'), { message: CERRADO });
    assert.deepEqual([await conexion.cerrado, proceso.escrito.length], [undefined, 1]);
  });
}

test('un fallo al escribirle a Copilot no tumba el bridge', () => {
  const { proceso } = conectar();
  assert.doesNotThrow(() => proceso.stdin.emit('error', new Error('EPIPE')));
});
