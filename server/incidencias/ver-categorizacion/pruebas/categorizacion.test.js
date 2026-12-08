import { test } from 'node:test';
import assert from 'node:assert/strict';
import { conNombreSimulado } from '../../compartido/ayudantes-categorizacion.js';
import { issue } from '../../compartido/pruebas/ayudantes.js';
import { CATALOGO, PRODUCTO, RESUMEN } from '../../compartido/pruebas/constantes.js';
import { categorizacionDe } from '../ayudantes.js';

test('el título y la base del resumen, cuánto cabe de título, el tipo de ticket, si se edita y su catálogo', () => {
  assert.deepEqual(categorizacionDe(issue('INC1', { summary: `${RESUMEN} - Fallo PDA`, serviceType: 'User Service Restoration' }), CATALOGO, true), {
    title: 'Fallo PDA', base: RESUMEN, titleMax: 100 - RESUMEN.length - 3, serviceType: 'User Service Restoration', editable: true,
    catalog: { product: conNombreSimulado(PRODUCTO), operational: [['BUG DEL SISTEMA'], ['DATOS MAESTROS']] },
  });
});

test('una petición de servicio, solo con las operacionales de petición; sin tipo ni título, vacíos', () => {
  const peticion = categorizacionDe(issue('INC1', { summary: RESUMEN, serviceType: 'User Service Request' }), CATALOGO, false);
  const sinTipo = categorizacionDe(issue('INC1', { summary: RESUMEN }), CATALOGO, false);
  assert.deepEqual([peticion.catalog.operational, peticion.title, peticion.editable, sinTipo.serviceType], [[['USUARIOS'], ['TAREA PROGRAMADA']], '', false, '']);
});
