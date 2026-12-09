import { test } from 'node:test';
import assert from 'node:assert/strict';
import { pintar } from './ayudantes.js';
import { ABIERTAS, ELEGIDOS, EMPRESAS, MUCHOS_TIPOS, NINGUNA, SIN_OTRO } from './constantes.js';
import * as S from './constantes-salidas.js';

const pintadas = (...casos) => casos.map(([opciones, ui]) => { const v = pintar(opciones, ui); return [v.html, v.pedidas]; });

test('un lado: el selector de SISU y SGA con el horario, las cifras, el tiempo medio por incidencia, la corona, la antigüedad, la prioridad, la categorización y el producto', () => {
  assert.deepEqual(pintadas([{}], [{ vista: 'tecnicas' }]), [S.SALIDA_UN_LADO, S.SALIDA_CON_LA_MEDIANA]);
});

test('SISU frente a SGA: cada gráfica una vez por sistema y las cifras de los dos, con el color del que va mejor; también con la mediana', () => {
  assert.deepEqual(pintadas([{}, { ssCmp: true }], [{ vista: 'tecnicas' }, { ssCmp: true }]), [S.SALIDA_SISU_FRENTE_A_SGA, S.SALIDA_SISU_FRENTE_A_SGA_CON_LA_MEDIANA]);
});

test('comparando empresas: un lado por empresa; pedir SISU frente a SGA no cambia nada', () => {
  assert.deepEqual(pintadas([{ lados: EMPRESAS }], [{ lados: EMPRESAS }, { ssCmp: true }]), [S.SALIDA_EMPRESAS, S.SALIDA_EMPRESAS_PIDIENDO_SISTEMAS]);
});

test('con filtros elegidos: las cifras que filtran, marcadas; con lo abierto elegido, el IDMTTR', () => {
  assert.deepEqual(pintadas([{ filtros: ELEGIDOS }], [{ filtros: ABIERTAS }]), [S.SALIDA_ELEGIDOS, S.SALIDA_ABIERTAS]);
});

test('sin nada en Pendiente por otro motivo, la corona no lo enseña; con más tipos de los que caben, los 12 que más', () => {
  assert.deepEqual(pintadas([{ filas: SIN_OTRO }], [{ filas: MUCHOS_TIPOS }]), [S.SALIDA_SIN_OTRO, S.SALIDA_MUCHOS_TIPOS]);
});

test('sin filas: sin incidencias en la corona, sin datos en las barras y las cifras con raya; también comparando', () => {
  assert.deepEqual(pintadas([{ filas: NINGUNA }], [{ filas: NINGUNA }, { ssCmp: true }]), [S.SALIDA_SIN_FILAS, S.SALIDA_SIN_FILAS_COMPARANDO]);
});
