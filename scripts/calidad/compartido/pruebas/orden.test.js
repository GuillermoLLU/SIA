import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { ejecutarOrden } from '../orden.js';
import { proyectoCon } from './ayudantes.js';
import { ARGV } from './constantes.js';

test('devuelve el código de salida de la orden', async () => {
  assert.equal(await ejecutarOrden(ARGV, process.cwd(), () => ['-e', 'process.exit(3)']), 3);
});

test('construye la orden con las carpetas, sin node ni el script, y la carpeta de trabajo', async () => {
  const recibido = [];
  await ejecutarOrden(ARGV, '.', (carpetas, cwd) => {
    recibido.push(carpetas, cwd);
    return ['-e', ''];
  });
  assert.deepEqual(recibido, [['una', 'otra'], '.']);
});

test('lanza la orden en la carpeta de trabajo', async (t) => {
  const proyecto = proyectoCon(t, { ficheros: { marca: '' } });
  assert.equal(await ejecutarOrden(ARGV, proyecto, () => ['-e', "process.exit(require('node:fs').existsSync('marca') ? 4 : 5)"]), 4);
});

test('la orden escribe en la misma salida que quien la lanza', async () => {
  const salida = String(fs.fstatSync(1).ino);
  const orden = () => ['-e', "process.exit(require('node:fs').fstatSync(1).ino === Number(process.argv[1]) ? 6 : 7)", salida];
  assert.equal(await ejecutarOrden(ARGV, process.cwd(), orden), 6);
});

test('una orden sin código de salida cuenta como fallo', async () => {
  assert.equal(await ejecutarOrden(ARGV, process.cwd(), () => ['-e', "process.kill(process.pid, 'SIGKILL')"]), 1);
});

test('si no se puede construir la orden, lo dice y devuelve 2', async (t) => {
  const error = t.mock.method(console, 'error', () => {});
  const codigo = await ejecutarOrden(ARGV, process.cwd(), () => { throw new Error('La carpeta "x" no existe.'); });
  assert.equal(codigo, 2);
  assert.deepEqual(error.mock.calls.map((llamada) => llamada.arguments), [['La carpeta "x" no existe.']]);
});

test('las carpetas temporales de la orden se borran al acabar', async (t) => {
  const proyecto = proyectoCon(t);
  await ejecutarOrden(ARGV, proyecto, () => ['-e', "require('node:fs').writeFileSync('temporal', require('node:os').tmpdir())"]);
  const temporal = fs.readFileSync(path.join(proyecto, 'temporal'), 'utf8');
  assert.notEqual(temporal, os.tmpdir());
  assert.equal(fs.existsSync(temporal), false);
});

test('cortarla corta también lo que ha lanzado', async () => {
  const orden = ejecutarOrden(ARGV, process.cwd(), () => ['-e', 'setTimeout(() => {}, 60_000)']);
  process.emit('SIGTERM');
  assert.equal(await orden, 1);
});
