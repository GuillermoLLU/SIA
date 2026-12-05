import { test } from 'node:test';
import assert from 'node:assert/strict';
import { crearCarga } from '../carga.js';

test('una carga a la vez: con una en marcha, la siguiente da 409 con el mensaje de quien la pide', () => {
  const carga = crearCarga();
  carga.ocupar('primera');
  assert.throws(() => carga.ocupar('Ya se está cargando.'), (e) => e.status === 409 && e.message === 'Ya se está cargando.');
  carga.soltar();
  assert.doesNotThrow(() => carga.ocupar('otra'));
});

test('el avance: lo último que se pone, el mismo objeto para irlo contando; al soltar, nada', () => {
  const carga = crearCarga();
  assert.equal(carga.avance(), null);
  const avance = carga.avanzar({ phase: 'download', done: 0, total: 2 });
  avance.done++;
  assert.deepEqual(carga.avance(), { phase: 'download', done: 1, total: 2 });
  carga.soltar();
  assert.equal(carga.avance(), null);
});

test('cancelar: solo mientras se permite; avisa por la señal y dice si había algo que cancelar', () => {
  const carga = crearCarga();
  assert.deepEqual(carga.cancelar(), { cancelled: false });
  const senal = carga.permitirCancelar();
  assert.deepEqual([carga.cancelar(), senal.aborted], [{ cancelled: true }, true]);
  carga.permitirCancelar();
  carga.impedirCancelar();
  assert.deepEqual(carga.cancelar(), { cancelled: false });
  carga.permitirCancelar();
  carga.soltar();
  assert.deepEqual(carga.cancelar(), { cancelled: false });
});
