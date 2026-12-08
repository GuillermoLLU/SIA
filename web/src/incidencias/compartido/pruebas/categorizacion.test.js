import { test } from 'node:test';
import assert from 'node:assert/strict';
import { significadoDe } from '../ayudantes-categorizacion.js';

test('lo que significa una categoría operacional, con su tipo', () => {
  assert.deepEqual([significadoDe('BUG DEL SISTEMA').tipo, significadoDe('USUARIOS').tipo, significadoDe('TEC').pista], ['Incidencia', 'Petición', 'Falta o error en la información que se necesita recibir de TEC.']);
});

test('se reconoce sin tildes, en minúsculas, con espacios de más y sin el «de»', () => {
  const integracion = significadoDe('INTEGRACION DE SISTEMAS');
  assert.deepEqual(['Integración  sistemas ', ' integración de sistemas', 'INTEGRACION SISTEMAS'].map((valor) => significadoDe(valor)), [integracion, integracion, integracion]);
  assert.ok(integracion);
});

test('TECAD está retirada; las demás, no; una que no se conoce, nada', () => {
  assert.deepEqual([significadoDe('TECAD').retirada, significadoDe('TEC').retirada, significadoDe('INVENTADA'), significadoDe('DELICIAS')], [true, false, null, null]);
});
