import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { ejecutarOrden } from '../orden.js';
import { proyectoCon } from './ayudantes.js';
import { ARGV } from './constantes.js';

test('devuelve el código de salida de la orden', () => {
  assert.equal(ejecutarOrden(ARGV, process.cwd(), () => ['-e', 'process.exit(3)']), 3);
});

test('construye la orden con las carpetas, sin node ni el script, y la carpeta de trabajo', () => {
  const recibido = [];
  ejecutarOrden(ARGV, '.', (carpetas, cwd) => {
    recibido.push(carpetas, cwd);
    return ['-e', ''];
  });
  assert.deepEqual(recibido, [['una', 'otra'], '.']);
});

test('lanza la orden en la carpeta de trabajo', (t) => {
  const proyecto = proyectoCon(t, { ficheros: { marca: '' } });
  assert.equal(ejecutarOrden(ARGV, proyecto, () => ['-e', "process.exit(require('node:fs').existsSync('marca') ? 4 : 5)"]), 4);
});

test('la orden escribe en la misma salida que quien la lanza', () => {
  const salida = String(fs.fstatSync(1).ino);
  const orden = () => ['-e', "process.exit(require('node:fs').fstatSync(1).ino === Number(process.argv[1]) ? 6 : 7)", salida];
  assert.equal(ejecutarOrden(ARGV, process.cwd(), orden), 6);
});

test('una orden sin código de salida cuenta como fallo', () => {
  assert.equal(ejecutarOrden(ARGV, process.cwd(), () => ['-e', "process.kill(process.pid, 'SIGKILL')"]), 1);
});

test('si no se puede construir la orden, lo dice y devuelve 2', (t) => {
  const error = t.mock.method(console, 'error', () => {});
  const codigo = ejecutarOrden(ARGV, process.cwd(), () => { throw new Error('La carpeta "x" no existe.'); });
  assert.equal(codigo, 2);
  assert.deepEqual(error.mock.calls.map((llamada) => llamada.arguments), [['La carpeta "x" no existe.']]);
});
