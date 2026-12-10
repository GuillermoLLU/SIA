import { test } from 'node:test';
import assert from 'node:assert/strict';
import { tecla } from '../../../ui/pruebas/ayudantes-dom.js';
import { NO_ES_CSV } from '../constantes.js';
import { apretar, arrastrar, elegir, fichero, montarMetricas, pieza, pulsar, recargando } from './ayudantes.js';
import { CONTENIDO } from './constantes.js';

test('al abrir: la ventana con el foco, Cargar CSV apagado y sin error', (t) => {
  montarMetricas(t, {}, recargando);
  assert.deepEqual([document.activeElement === pieza('ventana-del-csv'), pieza('cargar-el-csv').disabled, pieza('error-del-csv').hidden], [true, true, true]);
});

test('elegir un CSV enciende Cargar CSV y enseña su nombre', (t) => {
  montarMetricas(t, {}, recargando);
  elegir(fichero('consulta.csv', CONTENIDO));
  assert.deepEqual([pieza('cargar-el-csv').disabled, pieza('nombre-del-csv').textContent, pieza('error-del-csv').hidden], [false, 'consulta.csv', true]);
});

test('un fichero que no es CSV dice que se elija un .csv y apaga Cargar CSV; elegir uno bueno quita el error', (t) => {
  montarMetricas(t, {}, recargando);
  elegir(fichero('consulta.csv', CONTENIDO));
  elegir(fichero('consulta.txt', CONTENIDO));
  assert.deepEqual([pieza('error-del-csv').textContent, pieza('error-del-csv').hidden, pieza('cargar-el-csv').disabled], [NO_ES_CSV, false, true]);
  elegir(fichero('otra.CSV', CONTENIDO));
  assert.deepEqual([pieza('error-del-csv').hidden, pieza('cargar-el-csv').disabled], [true, false]);
});

test('un nombre de más de 200 caracteres no vale, como en el bridge', (t) => {
  montarMetricas(t, {}, recargando);
  elegir(fichero(`${'a'.repeat(197)}.csv`, CONTENIDO));
  assert.deepEqual([pieza('error-del-csv').hidden, pieza('cargar-el-csv').disabled], [false, true]);
});

test('cerrar el selector sin elegir nada no cambia nada y quita el error', (t) => {
  montarMetricas(t, {}, recargando);
  elegir(fichero('consulta.txt', CONTENIDO));
  elegir(null);
  assert.deepEqual([pieza('error-del-csv').hidden, pieza('cargar-el-csv').disabled, pieza('nombre-del-csv').textContent], [true, true, 'Arrastra aquí el CSV']);
});

test('arrastrar encima marca la zona; salir la desmarca; soltar el CSV lo elige', (t) => {
  montarMetricas(t, {}, recargando);
  const encima = arrastrar('dragover', []);
  assert.deepEqual([encima.defaultPrevented, pieza('elegir-el-csv').classList.contains('mt-drop-on')], [true, true]);
  arrastrar('dragleave', []);
  assert.equal(pieza('elegir-el-csv').classList.contains('mt-drop-on'), false);
  arrastrar('dragover', []);
  const soltado = arrastrar('drop', [fichero('consulta.csv', CONTENIDO)]);
  assert.deepEqual([soltado.defaultPrevented, pieza('elegir-el-csv').classList.contains('mt-drop-on'), pieza('nombre-del-csv').textContent, pieza('cargar-el-csv').disabled], [true, false, 'consulta.csv', false]);
});

test('soltar algo que no es un fichero no elige nada', (t) => {
  montarMetricas(t, {}, recargando);
  arrastrar('drop', []);
  assert.deepEqual([pieza('cargar-el-csv').disabled, pieza('error-del-csv').hidden], [true, true]);
});

test('con el teclado, Intro o espacio en la zona abren el selector; otra tecla, no', (t) => {
  montarMetricas(t, {}, recargando);
  const abierto = t.mock.method(pieza('fichero-del-csv'), 'click', () => {});
  const intro = tecla(pieza('elegir-el-csv'), 'Enter');
  const espacio = tecla(pieza('elegir-el-csv'), ' ');
  const otra = tecla(pieza('elegir-el-csv'), 'a');
  assert.deepEqual([abierto.mock.callCount(), intro.defaultPrevented, espacio.defaultPrevented, otra.defaultPrevented], [2, true, true, false]);
});

test('la × cierra la ventana', (t) => {
  montarMetricas(t, {}, recargando);
  const ventana = pieza('ventana-del-csv');
  pulsar(pieza('cerrar-la-ventana-del-csv'));
  assert.equal(ventana.isConnected, false);
});

test('Cancelar cierra la ventana sin subir nada', (t) => {
  const { pedidas } = montarMetricas(t, {}, recargando);
  const ventana = pieza('ventana-del-csv');
  elegir(fichero('consulta.csv', CONTENIDO));
  pulsar(pieza('cancelar-la-ventana-del-csv'));
  assert.deepEqual([ventana.isConnected, pedidas], [false, []]);
});

test('un clic dentro de la ventana que no es para cerrar no la cierra', (t) => {
  montarMetricas(t, {}, recargando);
  pulsar(pieza('ventana-del-csv'));
  assert.equal(pieza('ventana-del-csv').isConnected, true);
});

test('apretar dentro y soltar fuera no la cierra; apretar en el fondo, sí', (t) => {
  montarMetricas(t, {}, recargando);
  const ventana = pieza('ventana-del-csv');
  apretar(ventana);
  assert.equal(ventana.isConnected, true);
  apretar(ventana.parentElement);
  assert.equal(ventana.isConnected, false);
});
