import { test } from 'node:test';
import assert from 'node:assert/strict';
import { conMarca } from '../../../ui/pruebas/ayudantes-marcas.js';
import { clicar, elegir, fichero, montar, volverALaVentana } from './ayudantes.js';
import { API_BASE, CARGADA, CON_CSV, NO_ES_CSV, SIN_COLUMNAS } from './constantes.js';

test('elegir un CSV lo carga: apaga las entradas mientras sube el fichero tal cual, avisa de cuántas issues trae y pone la mesa al día', async (t) => {
  let soltar;
  const pendiente = new Promise((listo) => { soltar = listo; });
  const m = montar(t, { respuesta: pendiente.then(() => CARGADA) });
  const csv = fichero();
  await elegir(m.entradas()[1], [csv]);
  assert.deepEqual([m.sucesos, m.entradas().map((e) => e.disabled)], [[['cargando']], [true, true]]);
  assert.deepEqual(m.llamadas, [{ url: `${API_BASE}/issues/csv?name=consulta.csv`, metodo: 'POST', cabeceras: CON_CSV, cuerpo: csv }]);
  soltar();
  await clicar(m.raiz.querySelector(conMarca('fuera')));
  assert.deepEqual([m.sucesos, m.entradas().map((e) => e.disabled)], [[['cargando'], ['aviso', 'Foto cargada: 3 incidencias.'], ['al día']], [false, false]]);
});

test('si el bridge no acepta el fichero, avisa del fallo con su motivo, pone la mesa al día y vuelve a encender las entradas', async (t) => {
  const m = montar(t, { respuesta: NO_ES_CSV });
  await elegir(m.entradas()[0], [fichero('consulta.txt')]);
  assert.deepEqual([m.sucesos, m.entradas().map((e) => e.disabled)], [[['cargando'], ['fallo', 'Elige un fichero .csv.'], ['al día']], [false, false]]);
});

test('un CSV vacío se envía igual y el bridge dice qué le falta', async (t) => {
  const m = montar(t, { respuesta: SIN_COLUMNAS });
  const vacio = fichero('consulta.csv', '');
  await elegir(m.entradas()[0], [vacio]);
  assert.deepEqual([m.llamadas.map(({ cuerpo }) => cuerpo.size), m.sucesos], [[0], [['cargando'], ['fallo', 'Ese CSV no es el de la consulta de incidencias: le falta INCIDENTNUMBER.'], ['al día']]]);
});

test('sin fichero elegido no carga nada, y un cambio en otra entrada de la mesa tampoco', async (t) => {
  const m = montar(t);
  await elegir(m.entradas()[0], []);
  await elegir(m.raiz.querySelector(conMarca('otra-entrada')), [fichero()]);
  assert.deepEqual([m.llamadas, m.sucesos], [[], []]);
});

test('mientras se elige el fichero la mesa sabe que no debe repintarse; al volver a la ventana o al elegirlo, ya no', async (t) => {
  const m = montar(t);
  const vistos = [m.carga.eligiendo()];
  await clicar(m.entradas()[0]);
  vistos.push(m.carga.eligiendo());
  await volverALaVentana();
  vistos.push(m.carga.eligiendo());
  await clicar(m.entradas()[1]);
  vistos.push(m.carga.eligiendo());
  await elegir(m.raiz.querySelector(conMarca('otra-entrada')), []);
  vistos.push(m.carga.eligiendo());
  await elegir(m.entradas()[1], []);
  vistos.push(m.carga.eligiendo());
  assert.deepEqual(vistos, [false, true, false, true, true, false]);
});

test('pulsar fuera de las entradas no es elegir; soltar deja de escuchar la mesa y la ventana', async (t) => {
  const m = montar(t);
  await clicar(m.raiz.querySelector(conMarca('fuera')));
  const fuera = m.carga.eligiendo();
  await clicar(m.entradas()[0]);
  m.carga.soltar();
  await volverALaVentana();
  await elegir(m.entradas()[0], [fichero()]);
  assert.deepEqual([fuera, m.carga.eligiendo(), m.llamadas, m.sucesos], [false, true, [], []]);
});
