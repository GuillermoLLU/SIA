import { test } from 'node:test';
import assert from 'node:assert/strict';
import { lanzadorFalso } from '../../compartido/pruebas/ayudantes.js';
import { crearPreguntarUnaVez } from '../preguntar-una-vez.js';

const preguntando = (texto = 'una pregunta') => {
  const copilot = lanzadorFalso();
  const respuesta = crearPreguntarUnaVez(copilot.lanzar)(texto);
  return { respuesta, proceso: copilot.procesos[0] };
};

test('lanza Copilot en modo de una sola respuesta, sin herramientas ni servidores, le pasa la pregunta por la entrada y da lo que contesta, sin espacios alrededor', async () => {
  const { respuesta, proceso } = preguntando('¿Qué categoría?');
  proceso.stdout.emit('data', Buffer.from('  BBDD\n'));
  proceso.stdout.emit('data', Buffer.from('Porque cae el DB2.\n'));
  proceso.emit('close', 0);
  assert.deepEqual([await respuesta, proceso.argumentos, proceso.escrito], ['BBDD\nPorque cae el DB2.', ['-s', '--no-auto-update', '--no-custom-instructions', '--disable-builtin-mcps', '--available-tools'], ['¿Qué categoría?']]);
});

test('una respuesta vacía se da vacía; una de más de 20.000 caracteres, cortada', async () => {
  const vacia = preguntando();
  vacia.proceso.emit('close', 0);
  const larga = preguntando();
  larga.proceso.stdout.emit('data', Buffer.from('x'.repeat(20_001)));
  larga.proceso.emit('close', 0);
  assert.deepEqual([await vacia.respuesta, (await larga.respuesta).length], ['', 20_000]);
});

for (const [caso, fallo] of [
  ['acaba con error', (proceso) => proceso.emit('close', 1)],
  ['no se puede lanzar', (proceso) => proceso.emit('error', new Error('ENOENT'))],
  ['no deja escribirle', (proceso) => proceso.stdin.emit('error', new Error('EPIPE'))],
]) {
  test(`si Copilot ${caso}, no hay respuesta`, async () => {
    const { respuesta, proceso } = preguntando();
    fallo(proceso);
    await assert.rejects(respuesta, { message: 'Copilot no ha respondido.' });
  });
}

test('si en un minuto no contesta, se cierra y no hay respuesta', async (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const { respuesta, proceso } = preguntando();
  t.mock.timers.tick(59_999);
  assert.equal(proceso.muertes, 0);
  t.mock.timers.tick(1);
  proceso.emit('close', null);
  assert.equal(proceso.muertes, 1);
  await assert.rejects(respuesta, { message: 'Copilot no ha respondido.' });
});

test('al contestar a tiempo, deja de esperar', async (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const { respuesta, proceso } = preguntando();
  proceso.emit('close', 0);
  await respuesta;
  t.mock.timers.tick(60_000);
  assert.equal(proceso.muertes, 0);
});
