import { test } from 'node:test';
import assert from 'node:assert/strict';
import { setImmediate as asentar } from 'node:timers/promises';
import { crearEntrada } from '../entrada.js';
import { lanzadorFalso } from './ayudantes.js';
import { DICHO, EN_MARCHA } from './constantes.js';

const SIN_ENTRADA = { running: false, ok: false, error: null, url: null, code: null };

const conEntrada = () => {
  const { lanzar, procesos } = lanzadorFalso();
  const entradas = [];
  return { entrada: crearEntrada({ lanzar, alEntrar: () => entradas.push('dentro') }), procesos, entradas };
};

test('sin ninguna, no hay nada en marcha', () => {
  const { entrada } = conEntrada();
  assert.deepEqual([entrada.comoVa(), entrada.cancelar()], [SIN_ENTRADA, SIN_ENTRADA]);
});

test('arrancar lanza el login por código y da el código y la dirección', async () => {
  const { entrada, procesos } = conEntrada();
  const arranque = entrada.arrancar();
  procesos[0].stdout.emit('data', DICHO.slice(0, 70));
  procesos[0].stderr.emit('data', DICHO.slice(70));
  assert.deepEqual(await arranque, EN_MARCHA);
  assert.deepEqual([procesos[0].argumentos, entrada.comoVa()], [['login', '--device-code'], EN_MARCHA]);
});

test('arrancar con una en marcha da la misma', async () => {
  const { entrada, procesos } = conEntrada();
  const arranques = [entrada.arrancar(), entrada.arrancar()];
  procesos[0].stdout.emit('data', DICHO);
  assert.deepEqual(await Promise.all(arranques), [EN_MARCHA, EN_MARCHA]);
  assert.equal(procesos.length, 1);
});

test('al autorizar en la web ha entrado, y se avisa una vez', async () => {
  const { entrada, procesos, entradas } = conEntrada();
  const arranque = entrada.arrancar();
  procesos[0].stdout.emit('data', DICHO);
  await arranque;
  procesos[0].emit('exit', 0);
  procesos[0].emit('exit', 0);
  assert.deepEqual([entrada.comoVa(), entradas], [{ ...EN_MARCHA, running: false, ok: true }, ['dentro']]);
});

test('si el login falla se sabe el motivo, y no se avisa de que ha entrado', async () => {
  const { entrada, procesos, entradas } = conEntrada();
  const arranque = entrada.arrancar();
  procesos[0].stderr.emit('data', 'Error: the device code has expired\n');
  procesos[0].emit('exit', 1);
  assert.deepEqual(await arranque, { ...SIN_ENTRADA, error: 'Error: the device code has expired' });
  assert.deepEqual(entradas, []);
});

test('sin Copilot instalado lo dice', async () => {
  const { entrada, procesos } = conEntrada();
  const arranque = entrada.arrancar();
  procesos[0].stdin.emit('error', new Error('EPIPE'));
  procesos[0].emit('error', new Error('spawn copilot ENOENT'));
  assert.deepEqual(await arranque, { ...SIN_ENTRADA, error: 'Copilot no está instalado en este ordenador.' });
});

test('si no se puede ni lanzar lo dice', async () => {
  const entrada = crearEntrada({ lanzar: () => { throw new Error('spawn EINVAL'); }, alEntrar: () => {} });
  assert.deepEqual(await entrada.arrancar(), { ...SIN_ENTRADA, error: 'spawn EINVAL' });
});

test('cancelarla mata el login y queda cancelada aunque el proceso acabe después', async () => {
  const { entrada, procesos, entradas } = conEntrada();
  const arranque = entrada.arrancar();
  procesos[0].stdout.emit('data', DICHO);
  await arranque;
  const cancelada = { ...EN_MARCHA, running: false, error: 'Cancelado.' };
  assert.deepEqual([entrada.cancelar(), procesos[0].muertes], [cancelada, 1]);
  procesos[0].emit('exit', 0);
  assert.deepEqual([entrada.cancelar(), entradas], [cancelada, []]);
});

test('tras una que acabó se puede arrancar otra', async () => {
  const { entrada, procesos } = conEntrada();
  const una = entrada.arrancar();
  procesos[0].emit('exit', 1);
  await una;
  const otra = entrada.arrancar();
  procesos[1].stdout.emit('data', DICHO);
  assert.deepEqual(await otra, EN_MARCHA);
});

test('si Copilot no dice el código en 8 segundos, la deja y lo dice', async (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const { entrada, procesos } = conEntrada();
  const arranque = entrada.arrancar();
  await asentar();
  t.mock.timers.tick(7999);
  assert.equal(await Promise.race([arranque, asentar()]), undefined);
  t.mock.timers.tick(1);
  const sinCodigo = { ...SIN_ENTRADA, error: 'No se pudo arrancar el login.' };
  assert.deepEqual([await arranque, entrada.comoVa(), procesos[0].muertes], [sinCodigo, sinCodigo, 1]);
});

test('a los 15 minutos caduca', async (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const { entrada, procesos } = conEntrada();
  const arranque = entrada.arrancar();
  procesos[0].stdout.emit('data', DICHO);
  await arranque;
  t.mock.timers.tick(15 * 60_000 - 1);
  assert.equal(entrada.comoVa().running, true);
  t.mock.timers.tick(1);
  assert.deepEqual([entrada.comoVa(), procesos[0].muertes], [{ ...EN_MARCHA, running: false, error: 'Se acabó el tiempo para meter el código.' }, 1]);
});

test('lo dicho no crece sin límite', async () => {
  const { entrada, procesos } = conEntrada();
  const arranque = entrada.arrancar();
  procesos[0].stdout.emit('data', 'error viejo\n');
  procesos[0].stdout.emit('data', 'x'.repeat(20_000));
  procesos[0].emit('exit', 3);
  assert.equal((await arranque).error, 'El login terminó con código 3.');
});
